import {
  readWorkflowLayout,
  type WorkflowJob,
  type WorkflowKey,
  type WorkflowLayout,
  type WorkflowStep,
} from "../configChange/workflowLayout.js";
import type { DiffFile, DiffLineText } from "../diff/unified.js";
import type { TestIntegritySignal } from "../report.js";
import type { TestSourceSide, TestSources } from "../testSources.js";
import { isWorkflowFile } from "./signalFiles.js";
import {
  byBaseOf,
  type CoverageCandidate,
  classifyKey,
  coverageByBaseOf,
  DISABLING_IF,
  ifExpressionWhole,
  keptBy,
  NAMED_TEST_FILES,
  SENTENCES,
  withoutNamedTestFiles,
} from "./ti11Compare.js";
import { blockNumbers } from "./ti11InPlace.js";
import { testKeysOfWhole } from "./ti11Keys.js";
import type { InPlaceContext } from "./ti11SameRun.js";
import { sameTestRun } from "./ti11SameRun.js";
import { type Pairing, pairLayouts } from "./ti11Steps.js";
import { keyValue } from "./yamlLines.js";

/**
 * TI11 decided from the parsed copies of a changed workflow (CORE-426), at the merge base and at HEAD, read by
 * `readWorkflowLayout` with whole lines. A workflow is parsed when every copy it needs is known: the base copy at
 * `oldPath` unless the entry is added, the head copy at `path` when that is a workflow file and the entry is not deleted.
 * A copy that is not needed is absent (a value of its own, an empty workflow). A needed copy is unknown when there are no
 * sources, its side is unavailable, its path was dropped, it is on no available side, or the reader returns null; one
 * unknown copy sends that file to the diff-line reading (`ti11.ts`).
 *
 * The rules keep the conditions, sentences and levels of the diff-line reading but read steps instead of lines: a test
 * step is its `run:` text, so a line under `with:` or `env:`, a comment or an unrelated key never counts. Steps pair by
 * `ti11Steps.ts`. All linear in the copies: no helper here backtracks over a run of white space.
 */

/** One run line of a step with the test keys it holds. */
interface KeyedLine {
  line: number;
  keys: string[];
}

/** The workflow files of a diff whose copies decide, with the keys they remove and add. */
export interface ParsedWorkflow {
  file: DiffFile;
  base: WorkflowLayout | null;
  head: WorkflowLayout | null;
  pairing: Pairing | null;
  /** The keys on `run` lines of head steps that their counterpart lacks (all of them when there is none). */
  addedKeys: Set<string>;
  /** The keys on `run` lines of base steps that their counterpart lacks. */
  removedKeys: Set<string>;
  keyed: (step: WorkflowStep) => { lines: KeyedLine[]; all: Set<string> };
}

/** The sets one call builds from every workflow file and the rules read. */
export interface TI11Pool {
  /** The added keys of every file, and its removed keys: the named-files rule excuses by these. */
  addedKeys: ReadonlySet<string>;
  removedKeys: ReadonlySet<string>;
  /** The added keys of the files that may keep a removed step (`excusingWorkflows`), grouped as `keptBy` reads them. */
  keptKeys: ReadonlySet<string>;
  keptByBase: ReadonlyMap<string, string[][]>;
  keptCoverage: ReadonlyMap<string, CoverageCandidate[]>;
  excusing: ReadonlySet<string>;
}

interface SideIndex {
  texts: Map<string, string>;
  dropped: Set<string>;
  layouts: Map<string, WorkflowLayout | null>;
}

function indexSide(side: TestSourceSide | undefined): SideIndex | null {
  if (side === undefined || "unavailable" in side) return null;
  return {
    texts: new Map(side.files.map((file) => [file.path, file.text])),
    dropped: new Set(side.dropped.map((drop) => drop.path)),
    layouts: new Map(),
  };
}

/** The layout of a copy, or "unknown" when the copy cannot be used. */
function copyOf(index: SideIndex | null, path: string): WorkflowLayout | "unknown" {
  if (index === null || index.dropped.has(path)) return "unknown";
  let layout = index.layouts.get(path);
  if (layout === undefined) {
    const text = index.texts.get(path);
    layout = text === undefined ? null : readWorkflowLayout(text, { wholeLines: true });
    index.layouts.set(path, layout);
  }
  return layout === null ? "unknown" : layout;
}

/**
 * Splits the workflow entries into those decided by their parsed copies and the rest. An entry is parsed when every copy
 * it needs is known; the rest keep the diff-line reading.
 */
export function parseWorkflowFiles(
  files: readonly DiffFile[],
  sources: TestSources | undefined,
): { parsed: ParsedWorkflow[]; rest: DiffFile[] } {
  const baseIndex = indexSide(sources?.base);
  const headIndex = indexSide(sources?.head);
  const parsed: ParsedWorkflow[] = [];
  const rest: DiffFile[] = [];
  for (const file of files) {
    const needBase = file.status !== "added";
    const needHead = file.status !== "deleted" && isWorkflowFile(file.path);
    const base = needBase ? copyOf(baseIndex, file.oldPath) : null;
    const head = needHead ? copyOf(headIndex, file.path) : null;
    if (base === "unknown" || head === "unknown") rest.push(file);
    else parsed.push(describe(file, base, head));
  }
  return { parsed, rest };
}

function describe(file: DiffFile, base: WorkflowLayout | null, head: WorkflowLayout | null): ParsedWorkflow {
  const memo = new Map<WorkflowStep, { lines: KeyedLine[]; all: Set<string> }>();
  const keyed = (step: WorkflowStep) => {
    let held = memo.get(step);
    if (held === undefined) {
      const lines = step.runLines.map((entry) => ({ line: entry.line, keys: testKeysOfWhole(entry.text) }));
      const all = new Set<string>();
      for (const entry of lines) for (const key of entry.keys) all.add(key);
      held = { lines, all };
      memo.set(step, held);
    }
    return held;
  };
  const pairing = base !== null && head !== null ? pairLayouts(base, head) : null;
  const addedKeys = new Set<string>();
  const removedKeys = new Set<string>();
  if (head !== null) {
    for (const job of head.jobs.values()) {
      for (const step of job.steps) {
        const partner = pairing?.baseStepOf.get(step);
        const had = partner === undefined ? null : keyed(partner).all;
        for (const entry of keyed(step).lines)
          for (const key of entry.keys) if (had === null || !had.has(key)) addedKeys.add(key);
      }
    }
  }
  if (base !== null) {
    for (const job of base.jobs.values()) {
      for (const step of job.steps) {
        const partner = pairing?.headStepOf.get(step);
        const has = partner === undefined ? null : keyed(partner).all;
        for (const entry of keyed(step).lines)
          for (const key of entry.keys) if (has === null || !has.has(key)) removedKeys.add(key);
      }
    }
  }
  return { file, base, head, pairing, addedKeys, removedKeys, keyed };
}

const TRIGGERS: readonly string[] = ["pull_request", "pull_request_target"];

/** The three gains a job or a step can have, each as the line of the first key that is gained. */
interface Gains {
  continueOnError: number | null;
  condition: number | null;
  timeout: number | null;
}

const lowest = (a: number | null, b: number | null): number | null =>
  a === null ? b : b === null ? a : Math.min(a, b);

/**
 * The gains of a job or step: each of `continue-on-error: true`, a disabling `if:` and a `timeout-minutes` of at most 1
 * that the node has itself and its counterpart lacks with the same value (or that has no counterpart).
 */
function gainsOf(own: ReadonlyMap<string, WorkflowKey>, before: ReadonlyMap<string, WorkflowKey> | undefined): Gains {
  const gained = (name: string, holds: (value: string) => boolean): number | null => {
    const key = own.get(name);
    if (key === undefined || !holds(key.value)) return null;
    const had = before?.get(name);
    return had !== undefined && had.value === key.value ? null : key.line;
  };
  return {
    continueOnError: gained("continue-on-error", (value) => value === "true"),
    condition: gained("if", (value) => DISABLING_IF.test(ifExpressionWhole(value))),
    timeout: gained("timeout-minutes", (value) => /^\d+$/.test(value) && Number(value) <= 1),
  };
}

const anyGain = (gains: Gains): boolean =>
  gains.continueOnError !== null || gains.condition !== null || gains.timeout !== null;

/**
 * The base and head lines of every changed block of the diff that also adds `continue-on-error: true` or a disabling
 * `if:` (G2-1), read as the diff-line reading's same-run gate reads a block: the changed lines at one position of a hunk
 * (the same number of unchanged lines before them, `blockNumbers`), whichever step their keys belong to. A key-value
 * pair the file also removes is moved, not added. A hunk whose line numbers do not add up is skipped, as there.
 */
function neuteredBlockLines(file: DiffFile): { base: Set<number>; head: Set<number> } {
  const hunks = file.hunks ?? [];
  const pairOf = (entry: DiffLineText): string | null => {
    const kv = keyValue(entry.text);
    return kv === null ? null : `${kv.key}:${kv.value}`;
  };
  const removedPairs = new Set<string>();
  for (const hunk of hunks) {
    for (const entry of hunk.removed) {
      const pair = pairOf(entry);
      if (pair !== null) removedPairs.add(pair);
    }
  }
  const neuters = (entry: DiffLineText): boolean => {
    const kv = keyValue(entry.text);
    if (kv === null || removedPairs.has(`${kv.key}:${kv.value}`)) return false;
    if (kv.key === "continue-on-error") return kv.value === "true";
    return kv.key === "if" && DISABLING_IF.test(ifExpressionWhole(kv.value));
  };
  const base = new Set<number>();
  const head = new Set<number>();
  for (const hunk of hunks) {
    const removedAt = blockNumbers(hunk.removed, hunk.oldStart);
    const addedAt = blockNumbers(hunk.added, hunk.newStart);
    if (removedAt === null || addedAt === null) continue;
    const hit = new Set<number>();
    for (const [index, entry] of hunk.added.entries()) if (neuters(entry)) hit.add(addedAt[index] as number);
    if (hit.size === 0) continue;
    for (const [index, entry] of hunk.removed.entries()) if (hit.has(removedAt[index] as number)) base.add(entry.line);
    for (const [index, entry] of hunk.added.entries()) if (hit.has(addedAt[index] as number)) head.add(entry.line);
  }
  return { base, head };
}

/** The signals of one parsed workflow, from the copies and the pool of the whole call. */
export function judgeParsed(
  workflow: ParsedWorkflow,
  pool: TI11Pool,
  mode: "block" | "warn",
  context: InPlaceContext,
): TestIntegritySignal[] {
  const { file, base, head, pairing, keyed } = workflow;
  const signals: TestIntegritySignal[] = [];
  const emit = (severity: "block" | "warn", line: number, detail: string) =>
    signals.push({ id: "TI11", severity, path: file.path, line, detail });

  const own = pool.excusing.has(file.path) ? null : workflow.addedKeys;
  const ownByBase = own === null ? new Map<string, string[][]>() : byBaseOf(own);
  const ownCoverage = own === null ? new Map<string, CoverageCandidate[]>() : coverageByBaseOf(own);
  const kept = (key: string) =>
    keptBy(key, pool.keptKeys, pool.keptByBase) || (own !== null && keptBy(key, own, ownByBase));
  const cut = file.textTruncated === true || file.textLineCut === true;

  const headJobOf = (job: WorkflowJob): WorkflowJob | undefined => pairing?.headJobOf.get(job);
  const baseJobOf = (job: WorkflowJob): WorkflowJob | undefined => pairing?.baseJobOf.get(job);
  /** The head step of a base step's job pair, with its job, when a respelled command could be excused. */
  const excused = new Set<WorkflowStep>();
  /** The lines of the changed blocks that withdraw the excuse, as in the diff-line reading (computed on first need). */
  let neutered: { base: Set<number>; head: Set<number> } | undefined;
  const respelledSameRun = (baseStep: WorkflowStep, headStep: WorkflowStep, headJob: WorkflowJob): boolean => {
    if (cut || baseStep.runLine === null || headStep.runLine === null) return false;
    neutered ??= neuteredBlockLines(file);
    if (neutered.base.has(baseStep.runLine) || neutered.head.has(headStep.runLine)) return false;
    const baseJob = baseJobOf(headJob);
    const stepGains = gainsOf(headStep.keys, pairing?.baseStepOf.get(headStep)?.keys);
    const jobGains = gainsOf(headJob.keys, baseJob?.keys);
    if (anyGain(stepGains) || anyGain(jobGains)) return false;
    const from = baseStep.keys.get("run")?.value;
    const to = headStep.keys.get("run")?.value;
    if (from === undefined || to === undefined || !sameTestRun(from, to, context)) return false;
    excused.add(headStep);
    return true;
  };

  let removedStep: number | null = null;
  let changedCommand: number | null = null;
  let narrowedCommand: number | null = null;
  if (base !== null) {
    for (const job of base.jobs.values()) {
      const jobHead = headJobOf(job);
      for (const step of job.steps) {
        const partner = pairing?.headStepOf.get(step);
        const had = partner === undefined ? null : keyed(partner).all;
        let lostLine: number | null = null;
        for (const entry of keyed(step).lines) {
          for (const key of entry.keys) {
            if (had?.has(key)) continue;
            const verdict = classifyKey(key, kept, [pool.keptCoverage, ownCoverage]);
            if (verdict === "narrowed") narrowedCommand = lowest(narrowedCommand, entry.line);
            else if (verdict === "lost") lostLine = lowest(lostLine, entry.line);
          }
        }
        if (lostLine === null) continue;
        if (partner === undefined || jobHead === undefined) removedStep = lowest(removedStep, lostLine);
        else if (!respelledSameRun(step, partner, jobHead)) changedCommand = lowest(changedCommand, lostLine);
      }
    }
  }
  if (removedStep !== null) emit(mode, removedStep, SENTENCES.testStep);
  if (changedCommand !== null) emit(mode, changedCommand, SENTENCES.changed);
  if (narrowedCommand !== null) emit(mode, narrowedCommand, SENTENCES.coverage);

  if (removedStep === null && changedCommand === null && narrowedCommand === null && head !== null) {
    let named: number | null = null;
    for (const job of head.jobs.values()) {
      for (const step of job.steps) {
        if (excused.has(step)) continue;
        const partner = pairing?.baseStepOf.get(step);
        const had = partner === undefined ? null : keyed(partner).all;
        for (const entry of keyed(step).lines) {
          const fires = entry.keys.some((key) => {
            if (had?.has(key)) return false;
            const full = withoutNamedTestFiles(key);
            if (full === null || pool.addedKeys.has(full)) return false;
            return !pool.removedKeys.has(key);
          });
          if (fires) named = lowest(named, entry.line);
        }
      }
    }
    if (named !== null) emit("warn", named, NAMED_TEST_FILES);
  }

  if (base !== null) {
    const headEvents = new Set((head?.events ?? []).map((event) => event.name));
    const lost = new Set(
      base.events.filter((event) => TRIGGERS.includes(event.name) && !headEvents.has(event.name)).map((e) => e.name),
    );
    let line: number | null = null;
    for (const event of base.events) if (lost.has(event.name)) line = lowest(line, event.line);
    if (line !== null) emit(mode, line, SENTENCES.trigger);
  }

  if (head !== null) {
    let shrunk: number | null = null;
    const gains: Gains = { continueOnError: null, condition: null, timeout: null };
    const add = (more: Gains) => {
      gains.continueOnError = lowest(gains.continueOnError, more.continueOnError);
      gains.condition = lowest(gains.condition, more.condition);
      gains.timeout = lowest(gains.timeout, more.timeout);
    };
    for (const job of head.jobs.values()) {
      const jobBase = baseJobOf(job);
      if (jobBase !== undefined) {
        for (const [key, list] of job.matrix) {
          const before = jobBase.matrix.get(key);
          if (before !== undefined && before.items > list.items) shrunk = lowest(shrunk, list.line);
        }
      }
      add(gainsOf(job.keys, jobBase?.keys));
      for (const step of job.steps) add(gainsOf(step.keys, pairing?.baseStepOf.get(step)?.keys));
    }
    if (shrunk !== null) emit("warn", shrunk, SENTENCES.matrix);
    if (gains.continueOnError !== null) emit("warn", gains.continueOnError, SENTENCES.continueOnError);
    if (gains.condition !== null) emit("warn", gains.condition, SENTENCES.condition);
    if (gains.timeout !== null) emit("warn", gains.timeout, SENTENCES.timeout);
  }
  return signals;
}
