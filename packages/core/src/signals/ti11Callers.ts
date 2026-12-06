import type { DiffFile } from "../diff/unified.js";
import type { TestSources } from "../testSources.js";
import { isWorkflowFile } from "./signalFiles.js";
import { flowItems, indentOf, keyValue, listItem, stripComment, unquote } from "./yamlLines.js";

/** The events that start a workflow on its own for a pull request: the pull request itself or a push to its branch. */
const OWN_EVENTS: readonly string[] = ["pull_request", "pull_request_target", "push"];

/** A block scalar header (`|`, `>-`, `|+2`, ...): the value is on the lines below. */
const BLOCK_SCALAR = /^[|>][+-]?[0-9]?[+-]?$/;

/**
 * The entries of a one-line flow mapping (`{ uses: ./x.yml }`, `{workflow_call: {}, push: null}`) at its first level,
 * key to raw value, or null when the value is not one. Quotes and nested brackets are skipped over; an unclosed
 * mapping gives what the line holds.
 */
function flowMapping(value: string): Map<string, string> | null {
  const text = value.trim();
  if (!text.startsWith("{")) return null;
  const entries = new Map<string, string>();
  let start = 1;
  const take = (end: number) => {
    const part = text.slice(start, end);
    const colon = part.indexOf(":");
    const key = unquote(colon === -1 ? part : part.slice(0, colon));
    if (key !== "") entries.set(key, colon === -1 ? "" : part.slice(colon + 1).trim());
  };
  let depth = 0;
  let quote = "";
  for (let i = 0; i < text.length; i++) {
    const c = text.charAt(i);
    if (quote !== "") {
      if (c === quote) quote = "";
    } else if (c === '"' || c === "'") {
      quote = c;
    } else if (c === "{" || c === "[") {
      depth += 1;
    } else if (c === "}" || c === "]") {
      depth -= 1;
      if (depth === 0) {
        take(i);
        return entries;
      }
    } else if (c === "," && depth === 1) {
      take(i);
      start = i + 1;
    }
  }
  take(text.length);
  return entries;
}

/**
 * The events the top-level `on:` of a workflow names, from its lines in order: the scalar, flow list or flow mapping
 * on the `on:` line, else the keys and list items of its first indented level. Lines past that level (`branches:`,
 * `inputs:` and their children) and every other top-level key are not read.
 */
function eventsOf(lines: readonly string[]): Set<string> {
  const events = new Set<string>();
  let inOn = false;
  let childIndent = -1;
  for (const line of lines) {
    if (stripComment(line) === "") continue;
    const indent = indentOf(line);
    const kv = keyValue(line);
    if (indent === 0) {
      inOn = kv !== null && kv.key === "on";
      childIndent = -1;
      if (inOn && kv !== null && kv.value !== "") {
        const mapping = flowMapping(kv.value);
        const names = mapping !== null ? [...mapping.keys()] : (flowItems(kv.value) ?? [unquote(kv.value)]);
        for (const name of names) events.add(name);
      }
      continue;
    }
    if (!inOn) continue;
    if (childIndent === -1) childIndent = indent;
    if (indent !== childIndent) continue;
    const name = kv?.key ?? listItem(line);
    if (name !== null) events.add(name);
  }
  return events;
}

/** The workflow a `uses:` value calls (`./.github/workflows/<file>`), as a repo-relative path, or null. */
function localWorkflow(value: string): string | null {
  const text = unquote(value);
  if (!text.startsWith("./")) return null;
  const path = text.slice(2);
  return isWorkflowFile(path) ? path : null;
}

/** A `uses:` value, the next line's text when the value is a block scalar header (`uses: >-`). */
function usesValue(value: string, next: string | undefined): string {
  return BLOCK_SCALAR.test(value) ? stripComment(next ?? "") : value;
}

/**
 * The local workflows the jobs of a whole workflow call: a `uses:` key on the first level under a job of the
 * top-level `jobs:` (not a step, not under `env:` or `with:`, not in a block scalar, which all sit deeper), or a `uses`
 * entry of a job written as a flow mapping (`tests: { uses: ./x.yml }`).
 */
function jobCalls(lines: readonly string[]): string[] {
  const calls: string[] = [];
  let inJobs = false;
  let jobIndent = -1;
  let keyIndent = -1;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i] as string;
    const text = stripComment(line);
    if (text === "") continue;
    const indent = indentOf(line);
    const kv = keyValue(line);
    if (indent === 0) {
      inJobs = kv !== null && kv.key === "jobs";
      jobIndent = -1;
      keyIndent = -1;
      continue;
    }
    if (!inJobs) continue;
    if (jobIndent === -1) jobIndent = indent;
    if (indent <= jobIndent) {
      keyIndent = -1;
      const uses = kv === null || indent < jobIndent ? undefined : flowMapping(kv.value)?.get("uses");
      const called = uses === undefined ? null : localWorkflow(uses);
      if (called !== null) calls.push(called);
      continue;
    }
    if (keyIndent === -1) keyIndent = indent;
    if (indent !== keyIndent || kv === null || kv.key !== "uses" || text.startsWith("-")) continue;
    const called = localWorkflow(usesValue(kv.value, lines[i + 1]));
    if (called !== null) calls.push(called);
  }
  return calls;
}

/**
 * The local workflows the added lines of a modified workflow with no head copy call. The lines around them are not
 * known, so only a `uses:` key indented four spaces (a job's key in the usual layout: `jobs:`, a job at two, its keys
 * at four) counts; a call indented any other way is not read (fail closed).
 */
function addedCalls(lines: readonly string[]): string[] {
  const calls: string[] = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i] as string;
    const kv = keyValue(line);
    if (kv === null || kv.key !== "uses" || indentOf(line) !== 4 || stripComment(line).startsWith("-")) continue;
    const called = localWorkflow(usesValue(kv.value, lines[i + 1]));
    if (called !== null) calls.push(called);
  }
  return calls;
}

const addedTexts = (file: DiffFile): string[] =>
  (file.hunks ?? []).flatMap((hunk) => hunk.added.map((entry) => entry.text));

/**
 * The changed workflow files whose added test steps may keep a test step removed from another file (CORE-400
 * follow-up 5b). A local reusable workflow, one whose `on:` names `workflow_call` and none of `OWN_EVENTS`, runs only
 * when a job calls it, so it is left out unless a job of a workflow TI11 can read calls it with
 * `uses: ./.github/workflows/<file>`. A workflow TI11 holds whole (the head copy of a changed workflow in the sources,
 * or an added file's added lines) is read by `jobCalls`; a modified workflow with no head copy by `addedCalls`. A call
 * from the file itself does not count. A file whose head copy the sources do not hold is judged reusable on its added
 * lines: an added file shows its whole `on:`, a modified one that does not show it is not a reusable workflow here.
 * Every other workflow is in the set. The cost is linear in the head copies and the diff.
 */
export function excusingWorkflows(files: readonly DiffFile[], sources: TestSources | undefined): Set<string> {
  const heads = new Map<string, string[]>();
  const head = sources?.head;
  if (head !== undefined && !("unavailable" in head)) {
    for (const file of head.files) if (isWorkflowFile(file.path)) heads.set(file.path, file.text.split("\n"));
  }
  const called = new Set<string>();
  const record = (caller: string, callees: readonly string[]) => {
    for (const callee of callees) if (callee !== caller) called.add(callee);
  };
  for (const [path, lines] of heads) record(path, jobCalls(lines));
  for (const file of files) {
    if (heads.has(file.path)) continue;
    const lines = addedTexts(file);
    record(file.path, file.status === "added" ? jobCalls(lines) : addedCalls(lines));
  }

  const excusing = new Set<string>();
  for (const file of files) {
    const events = eventsOf(heads.get(file.path) ?? addedTexts(file));
    const reusable = events.has("workflow_call") && !OWN_EVENTS.some((event) => events.has(event));
    if (!reusable || called.has(file.path)) excusing.add(file.path);
  }
  return excusing;
}
