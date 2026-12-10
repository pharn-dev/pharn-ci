import type { WorkflowJob, WorkflowLayout, WorkflowStep } from "../configChange/workflowLayout.js";
import { scalarText } from "./yamlLines.js";

/**
 * TI11's pairing of the jobs and steps of a workflow's two copies (CORE-426). Jobs pair by id alone: a job whose id
 * changes has no counterpart. Inside a job pair, steps pair in four passes, each over the steps still unpaired: by `id`,
 * by `name`, by `run` text, then by place (the k-th base step still unpaired with the k-th head step still unpaired). A
 * pass keeps a queue per key and pairs repeated keys in order, so N identical steps pair one to one. The whole pairing is
 * linear in the number of jobs and steps.
 */

/** The counterparts of the jobs and steps of two copies; a job or step missing from a map has none. */
export interface Pairing {
  headJobOf: Map<WorkflowJob, WorkflowJob>;
  baseJobOf: Map<WorkflowJob, WorkflowJob>;
  headStepOf: Map<WorkflowStep, WorkflowStep>;
  baseStepOf: Map<WorkflowStep, WorkflowStep>;
}

/** A queue that is read by an index, so taking the front is O(1). */
interface Queue {
  items: WorkflowStep[];
  next: number;
}

/** The key a step pairs by in one pass, or null when it has none there. */
type StepKey = (step: WorkflowStep) => string | null;

const scalarKey =
  (name: string): StepKey =>
  (step) => {
    const found = step.keys.get(name);
    if (found === undefined) return null;
    const value = scalarText(found.value);
    return value === "" ? null : value;
  };

/**
 * A one-line `run:` value decoded as a scalar (so `"echo a"` and `echo a` pair), or the content lines of a block trimmed
 * and joined with a line feed.
 */
const runText: StepKey = (step) => {
  const run = step.keys.get("run");
  if (run === undefined) return null;
  if (step.runLine !== null) return scalarText(run.value);
  return step.runLines.map((entry) => entry.text.trim()).join("\n");
};

/** Pairs the steps of one job pair. */
function pairSteps(base: WorkflowJob, head: WorkflowJob, pairing: Pairing): void {
  let baseLeft = base.steps.slice();
  let headLeft = head.steps.slice();
  for (const keyOf of [scalarKey("id"), scalarKey("name"), runText]) {
    if (baseLeft.length === 0 || headLeft.length === 0) break;
    const queues = new Map<string, Queue>();
    for (const step of baseLeft) {
      const key = keyOf(step);
      if (key === null) continue;
      const queue = queues.get(key);
      if (queue === undefined) queues.set(key, { items: [step], next: 0 });
      else queue.items.push(step);
    }
    const pairedBase = new Set<WorkflowStep>();
    const pairedHead = new Set<WorkflowStep>();
    for (const step of headLeft) {
      const key = keyOf(step);
      const queue = key === null ? undefined : queues.get(key);
      if (queue === undefined || queue.next >= queue.items.length) continue;
      const partner = queue.items[queue.next] as WorkflowStep;
      queue.next += 1;
      link(partner, step, pairing);
      pairedBase.add(partner);
      pairedHead.add(step);
    }
    baseLeft = baseLeft.filter((step) => !pairedBase.has(step));
    headLeft = headLeft.filter((step) => !pairedHead.has(step));
  }
  const count = Math.min(baseLeft.length, headLeft.length);
  for (let k = 0; k < count; k++) link(baseLeft[k] as WorkflowStep, headLeft[k] as WorkflowStep, pairing);
}

function link(base: WorkflowStep, head: WorkflowStep, pairing: Pairing): void {
  pairing.headStepOf.set(base, head);
  pairing.baseStepOf.set(head, base);
}

/** The jobs of two copies paired by id, and the steps of each job pair. */
export function pairLayouts(base: WorkflowLayout, head: WorkflowLayout): Pairing {
  const pairing: Pairing = {
    headJobOf: new Map(),
    baseJobOf: new Map(),
    headStepOf: new Map(),
    baseStepOf: new Map(),
  };
  for (const [id, baseJob] of base.jobs) {
    const headJob = head.jobs.get(id);
    if (headJob === undefined) continue;
    pairing.headJobOf.set(baseJob, headJob);
    pairing.baseJobOf.set(headJob, baseJob);
    pairSteps(baseJob, headJob, pairing);
  }
  return pairing;
}
