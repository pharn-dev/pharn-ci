import type { DiffFile } from "../diff/unified.js";
import type { TestSources } from "../testSources.js";
import { isWorkflowFile } from "./signalFiles.js";
import { flowItems, indentOf, keyValue, listItem, stripComment, unquote } from "./yamlLines.js";

/** The events that start a workflow on its own for a pull request: the pull request itself or a push to its branch. */
const OWN_EVENTS: readonly string[] = ["pull_request", "pull_request_target", "push"];

/**
 * The events the top-level `on:` of a workflow names, from its lines in order: the scalar or flow list on the `on:`
 * line, else the keys and list items of its first indented level. Lines past that level (`branches:`, `inputs:` and
 * their children) and every other top-level key are not read.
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
        for (const name of flowItems(kv.value) ?? [unquote(kv.value)]) events.add(name);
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

/** The workflow a `uses: ./.github/workflows/<file>` line calls, as a repo-relative path, or null. */
function calledWorkflow(line: string): string | null {
  const kv = keyValue(line);
  if (kv === null || kv.key !== "uses") return null;
  const value = unquote(kv.value);
  if (!value.startsWith("./")) return null;
  const path = value.slice(2);
  return isWorkflowFile(path) ? path : null;
}

const addedTexts = (file: DiffFile): string[] =>
  (file.hunks ?? []).flatMap((hunk) => hunk.added.map((entry) => entry.text));

/**
 * The changed workflow files whose added test steps may keep a test step removed from another file (CORE-400
 * follow-up 5b). A local reusable workflow, one whose `on:` names `workflow_call` and none of `OWN_EVENTS`, runs only
 * when a job calls it, so it is left out unless a job calls it with `uses: ./.github/workflows/<file>` in a workflow
 * TI11 can read: the head copy of a changed workflow the sources hold, or an added line of the diff. A call from the
 * file itself does not count. A file whose head copy the sources do not hold is judged on its added lines: an added
 * file shows its whole `on:`, a modified one that does not show it is not a reusable workflow here. Every other
 * workflow is in the set. The cost is linear in the head copies and the diff.
 */
export function excusingWorkflows(files: readonly DiffFile[], sources: TestSources | undefined): Set<string> {
  const heads = new Map<string, string[]>();
  const head = sources?.head;
  if (head !== undefined && !("unavailable" in head)) {
    for (const file of head.files) if (isWorkflowFile(file.path)) heads.set(file.path, file.text.split("\n"));
  }
  const called = new Set<string>();
  const readCalls = (caller: string, lines: readonly string[]) => {
    for (const line of lines) {
      const callee = calledWorkflow(line);
      if (callee !== null && callee !== caller) called.add(callee);
    }
  };
  for (const [path, lines] of heads) readCalls(path, lines);
  for (const file of files) readCalls(file.path, addedTexts(file));

  const excusing = new Set<string>();
  for (const file of files) {
    const events = eventsOf(heads.get(file.path) ?? addedTexts(file));
    const reusable = events.has("workflow_call") && !OWN_EVENTS.some((event) => events.has(event));
    if (!reusable || called.has(file.path)) excusing.add(file.path);
  }
  return excusing;
}
