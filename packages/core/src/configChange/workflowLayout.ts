import { runsTestCommand } from "../signals/ti11.js";
import { isBlockScalarHeader } from "../signals/ti11InPlace.js";
import { readWorkflowFilters } from "../signals/workflowFilters.js";
import { indentOf, keyValue, listItem, scalarText, stripComment } from "../signals/yamlLines.js";
import { copyLines } from "./diffCopies.js";

// A linear, fail-closed reader of one workflow copy for the level of CONFIG_CHANGED_IN_DIFF (CORE-415): it gives each
// line a location (a guarded place, the workflow, a job, a step) and records each job's steps. It returns null for every
// shape it does not read with certainty, and null keeps the message a warning. One pass over the lines, constant work
// per line besides the shared helpers, which read at most 400 characters of a line; no recursion; it never throws.

/** Where one line of a workflow sits. `guarded` is `on:`, a top-level or job-level `permissions:`, and the lines under them. */
export type WorkflowLineLocation =
  | { kind: "guarded" }
  | { kind: "workflow" }
  | { kind: "job"; job: string }
  | {
      kind: "step";
      job: string;
      step: number;
      /** The step-level key the line belongs to (`uses`, `with`, `run`, ...). */
      key: string;
      /** The line is that key's own line, not a line nested under it. */
      header: boolean;
    };

/** One step of a job: its first line, the line of a one-line `run:`, and whether it runs tests or uses pharn-ci. */
export interface WorkflowStep {
  firstLine: number;
  /** The line of a one-line `run:` value, else null. */
  runLine: number | null;
  /** The step's `run:` is a block scalar. */
  runBlock: boolean;
  /** The one-line `run:` or a line of the `run:` block is read as a test command by TI11. */
  test: boolean;
  /** The step's `uses:` names a local copy of the pharn-ci action or a repository called `pharn-ci`. */
  pharnCi: boolean;
  /** The step's `uses:` is `actions/setup-<name>@<ref>` (see `setupAction`), else null. */
  setup: SetupAction | null;
}

/** A GitHub-owned setup action a step uses: `action` is `actions/setup-<name>`, `ref` what follows the `@`. */
export interface SetupAction {
  action: string;
  ref: string;
}

/** One job: whether it calls a reusable workflow (a job-level `uses:`) and its steps in order. */
export interface WorkflowJob {
  id: string;
  reusable: boolean;
  steps: WorkflowStep[];
}

/** The read of one workflow copy: the location of each line (index = line number - 1) and its jobs by id. */
export interface WorkflowLayout {
  locations: WorkflowLineLocation[];
  jobs: Map<string, WorkflowJob>;
}

/** The longest line the `yamlLines.ts` helpers read. */
const MAX_LINE = 400;

const GUARDED: WorkflowLineLocation = { kind: "guarded" };
const WORKFLOW: WorkflowLineLocation = { kind: "workflow" };

/** Whether a `uses:` value (unquoted, any case) names the pharn-ci action: a local copy, or a repository `pharn-ci`. */
export function usesPharnCi(value: string): boolean {
  const text = value.trim().toLowerCase();
  if (text.startsWith("./")) return true;
  const slash = text.indexOf("/");
  if (slash <= 0) return false;
  const owner = text.slice(0, slash);
  if (owner.includes("@") || owner.includes(" ")) return false;
  const rest = text.slice(slash + 1);
  const end = rest.search(/[@/]/);
  return (end === -1 ? rest : rest.slice(0, end)) === "pharn-ci";
}

/**
 * The setup action a `uses:` value (unquoted) names: owner exactly `actions`, a repository whose name starts `setup-`,
 * no path inside it, and a ref after `@`. Anything else is null.
 */
export function setupAction(value: string): SetupAction | null {
  const match = /^(actions\/setup-[A-Za-z0-9._-]+)@([A-Za-z0-9._/-]+)$/.exec(value.trim());
  if (match === null) return null;
  return { action: match[1] as string, ref: match[2] as string };
}

/** Whether a value's quotes and brackets close on its line (a multi-line scalar or collection is not read). */
function valueCloses(value: string): boolean {
  const first = value[0];
  if (first === "[") return value.endsWith("]");
  if (first === "{") return value.endsWith("}");
  if (first === '"' || first === "'") return value.length >= 2 && value.endsWith(first);
  return true;
}

function isBlank(line: string): boolean {
  for (let i = 0; i < line.length; i++) if (line[i] !== " " && line[i] !== "\t") return false;
  return true;
}

/** The location of every line of a workflow copy and its jobs, or null when the copy is not read with certainty. */
export function readWorkflowLayout(text: string): WorkflowLayout | null {
  try {
    return read(text);
  } catch {
    return null;
  }
}

interface BlockScalar {
  keyCol: number;
  contentCol: number | null;
  loc: WorkflowLineLocation;
  /** The step whose `run:` this block is, so a test command in it marks the step. */
  runStep: WorkflowStep | null;
}

/** The block scalar a key line opens, when its value is a block-scalar header. */
function blockFor(
  kv: { value: string; indent: number } | null,
  loc: WorkflowLineLocation,
  runStep: WorkflowStep | null,
): BlockScalar | null {
  if (kv === null || !isBlockScalarHeader(kv.value)) return null;
  return { keyCol: kv.indent, contentCol: null, loc, runStep };
}

function read(text: string): WorkflowLayout | null {
  // Every whole-file refusal of TI11's path-filter reader applies first, without being typed again.
  if (readWorkflowFilters(text) === null) return null;
  const lines = copyLines(text);
  if (lines[0]?.charCodeAt(0) === 0xfeff) lines[0] = (lines[0] as string).slice(1);

  const locations: WorkflowLineLocation[] = [];
  const jobs = new Map<string, WorkflowJob>();
  const topKeys = new Set<string>();
  let top: string | null = null;
  let jobsCol: number | null = null;
  let job: WorkflowJob | null = null;
  let jobKeys = new Set<string>();
  let jobKeyCol: number | null = null;
  let jobKey: string | null = null;
  let stepsDashCol: number | null = null;
  let step: WorkflowStep | null = null;
  let stepKeys = new Set<string>();
  let stepKeyCol = 0;
  let stepKey = "";
  let block: BlockScalar | null = null;
  let current: WorkflowLineLocation = WORKFLOW;

  const place = (loc: WorkflowLineLocation): void => {
    locations.push(loc);
    current = loc;
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i] as string;
    if (line.length > MAX_LINE) return null;
    const lineNo = i + 1;

    if (block !== null) {
      if (isBlank(line)) {
        locations.push(block.loc);
        continue;
      }
      const spaces = indentOf(line);
      if (block.contentCol === null && spaces > block.keyCol) block.contentCol = spaces;
      if (block.contentCol !== null && spaces >= block.contentCol) {
        if (block.runStep !== null && runsTestCommand(line)) block.runStep.test = true;
        place(block.loc);
        continue;
      }
      // Less indented than the block's first line but more than its key: not a shape YAML reads.
      if (block.contentCol !== null && spaces > block.keyCol) return null;
      block = null;
    }

    if (isBlank(line)) {
      locations.push(current);
      continue;
    }
    const indent = indentOf(line);
    if (line[indent] === "\t") return null;
    const rest = line.slice(indent);
    if (rest.startsWith("#")) {
      locations.push(current);
      continue;
    }
    if (indent === 0 && (rest === "---" || rest.startsWith("--- ") || rest.startsWith("---\t"))) {
      place(WORKFLOW);
      continue;
    }

    const body = stripComment(line);
    const isDash = body === "-" || /^-\s/.test(body);
    const kv = keyValue(line);
    if (isDash && kv === null) {
      // A `- item` line that is no mapping: a bare dash, a block scalar item, an item that does not close.
      if (listItem(line) === null) return null;
      const item = body.slice(1).trim();
      if (isBlockScalarHeader(item) || !valueCloses(item)) return null;
    } else if (kv === null) {
      // A line that is neither a `key: value` line nor a `- ` item: a plain scalar continued on another line.
      return null;
    } else if (!valueCloses(kv.value)) {
      return null;
    }

    if (indent === 0) {
      if (isDash || kv === null) return null;
      if (topKeys.has(kv.key)) return null;
      topKeys.add(kv.key);
      top = kv.key;
      jobsCol = null;
      job = null;
      jobKeyCol = null;
      jobKey = null;
      if (top === "jobs" && kv.value !== "") return null;
      const loc = top === "on" || top === "permissions" ? GUARDED : WORKFLOW;
      place(loc);
      block = blockFor(kv, loc, null);
      continue;
    }

    if (top === null) return null;
    if (top !== "jobs") {
      const loc = top === "on" || top === "permissions" ? GUARDED : WORKFLOW;
      place(loc);
      block = blockFor(kv, loc, null);
      continue;
    }

    // Under `jobs:`.
    if (jobsCol === null) {
      if (isDash) return null;
      jobsCol = indent;
    }
    if (indent < jobsCol) return null;
    if (indent === jobsCol) {
      if (isDash || kv === null || kv.value !== "") return null;
      if (jobs.has(kv.key)) return null;
      job = { id: kv.key, reusable: false, steps: [] };
      jobs.set(kv.key, job);
      jobKeys = new Set();
      jobKeyCol = null;
      jobKey = null;
      stepsDashCol = null;
      step = null;
      place({ kind: "job", job: kv.key });
      continue;
    }
    if (job === null) return null;
    if (jobKeyCol === null) {
      if (isDash) return null;
      jobKeyCol = indent;
    }
    if (indent < jobKeyCol) return null;
    const jobLoc: WorkflowLineLocation = { kind: "job", job: job.id };

    if (indent === jobKeyCol && !isDash) {
      if (kv === null || jobKeys.has(kv.key)) return null;
      jobKeys.add(kv.key);
      jobKey = kv.key;
      if (jobKey === "steps") {
        if (kv.value !== "") return null;
        stepsDashCol = null;
        step = null;
      }
      if (jobKey === "uses") job.reusable = true;
      const loc = jobKey === "permissions" ? GUARDED : jobLoc;
      place(loc);
      block = blockFor(kv, loc, null);
      continue;
    }

    if (jobKey !== "steps") {
      // A list item at the key's column, or a line nested under the job-level key.
      const loc = jobKey === "permissions" ? GUARDED : jobLoc;
      place(loc);
      block = blockFor(kv, loc, null);
      continue;
    }

    // Under `steps:`.
    if (stepsDashCol === null) {
      if (!isDash) return null;
      stepsDashCol = indent;
    }
    if (indent < stepsDashCol) return null;

    let stepKv = null as typeof kv;
    if (isDash && indent === stepsDashCol) {
      // A new step, which must be a mapping written as `- key: value`.
      if (kv === null) return null;
      step = { firstLine: lineNo, runLine: null, runBlock: false, test: false, pharnCi: false, setup: null };
      job.steps.push(step);
      stepKeys = new Set();
      stepKeyCol = kv.indent;
      stepKv = kv;
    } else {
      if (step === null || indent < stepKeyCol) return null;
      if (!isDash && indent === stepKeyCol) stepKv = kv;
    }

    if (stepKv !== null) stepKey = stepKv.key;
    const loc: WorkflowLineLocation = {
      kind: "step",
      job: job.id,
      step: job.steps.length - 1,
      key: stepKey,
      header: stepKv !== null,
    };
    let runStep: WorkflowStep | null = null;
    if (stepKv !== null) {
      if (stepKeys.has(stepKv.key)) return null;
      stepKeys.add(stepKv.key);
      if (stepKv.key === "run") {
        if (stepKv.value === "") return null;
        if (isBlockScalarHeader(stepKv.value)) {
          step.runBlock = true;
          runStep = step;
        } else {
          step.runLine = lineNo;
          step.test = runsTestCommand(line);
        }
      } else if (stepKv.key === "uses") {
        if (stepKv.value === "" || isBlockScalarHeader(stepKv.value)) return null;
        // YAML's escapes are wider than the JSON decoding `scalarText` uses.
        if (stepKv.value.startsWith('"') && stepKv.value.includes("\\")) return null;
        const used = scalarText(stepKv.value);
        step.pharnCi = usesPharnCi(used);
        step.setup = setupAction(used);
      }
    }
    place(loc);
    block = blockFor(kv, loc, runStep);
  }

  return { locations, jobs };
}
