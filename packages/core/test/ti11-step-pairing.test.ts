import { describe, expect, it } from "vitest";
import { readWorkflowLayout } from "../src/configChange/workflowLayout.js";
import { pairLayouts } from "../src/signals/ti11Steps.js";

// CORE-426 (ti11-parsed-workflow-2): jobs pair by id alone; inside a job pair, steps pair by id, then name, then `run`
// text, then place, each pass over the steps still unpaired and with a queue per key.

const text = (lines: readonly string[]) => `${lines.join("\n")}\n`;

/** A workflow with one job `test` whose steps are the given lines (each step written as its own lines). */
function workflow(steps: readonly (readonly string[])[], job = "test"): string {
  return text([
    "on: pull_request",
    "jobs:",
    `  ${job}:`,
    "    runs-on: ubuntu-latest",
    "    steps:",
    ...steps.flatMap((step) => step.map((line) => `      ${line}`)),
  ]);
}

/** The pairing of two workflows as `[base step index, head step index]` pairs, over the job `test`. */
function pairs(baseText: string, headText: string): Array<[number, number]> {
  const base = readWorkflowLayout(baseText);
  const head = readWorkflowLayout(headText);
  if (base === null || head === null) throw new Error("a copy was not read");
  const pairing = pairLayouts(base, head);
  const baseSteps = base.jobs.get("test")?.steps ?? [];
  const headSteps = head.jobs.get("test")?.steps ?? [];
  const out: Array<[number, number]> = [];
  baseSteps.forEach((step, i) => {
    const partner = pairing.headStepOf.get(step);
    if (partner !== undefined) out.push([i, headSteps.indexOf(partner)]);
  });
  return out;
}

describe("pairLayouts", () => {
  it("pairs jobs by id only: a renamed job has no counterpart", () => {
    const base = readWorkflowLayout(workflow([["- run: echo a"]]));
    const head = readWorkflowLayout(workflow([["- run: echo a"]], "unit"));
    if (base === null || head === null) throw new Error("a copy was not read");
    const pairing = pairLayouts(base, head);
    expect(pairing.headJobOf.size).toBe(0);
    expect(pairing.headStepOf.size).toBe(0);
    const same = pairLayouts(base, base);
    expect(same.headJobOf.size).toBe(1);
  });

  it("pairs by id before name: the id wins over a name that matches another step", () => {
    const base = workflow([
      ["- id: a", "  name: One"],
      ["- id: b", "  name: Two"],
    ]);
    const head = workflow([
      ["- id: b", "  name: One"],
      ["- id: a", "  name: Two"],
    ]);
    expect(pairs(base, head)).toEqual([
      [0, 1],
      [1, 0],
    ]);
  });

  it("pairs by name when no id matches, and by run text when no name does", () => {
    const base = workflow([["- name: Lint", "  run: npm run lint"], ["- run: echo hi"]]);
    const head = workflow([["- run: echo hi"], ["- name: Lint", "  run: npm run lint:fix"]]);
    expect(pairs(base, head)).toEqual([
      [0, 1],
      [1, 0],
    ]);
  });

  it("pairs repeated names and repeated run texts in order", () => {
    const base = workflow([["- run: echo hi"], ["- run: echo hi"], ["- run: echo hi"]]);
    const head = workflow([["- run: echo hi"], ["- run: echo hi"]]);
    expect(pairs(base, head)).toEqual([
      [0, 0],
      [1, 1],
    ]);
    const named = workflow([
      ["- name: S", "  run: a"],
      ["- name: S", "  run: b"],
    ]);
    const renamedRuns = workflow([
      ["- name: S", "  run: c"],
      ["- name: S", "  run: d"],
    ]);
    expect(pairs(named, renamedRuns)).toEqual([
      [0, 0],
      [1, 1],
    ]);
  });

  it("pairs the rest by place, and a step moved elsewhere takes no place from the steps that stayed", () => {
    const checkout = ["- uses: actions/checkout@v4"];
    const unnamed = ["- run: npm test", "  env:", "    A: b"];
    const respelled = ["- env:", "    A: b", "  run: npx vitest run"];
    const setup = ["- name: Setup", "  run: echo setup"];
    const base = workflow([setup, checkout, unnamed]);
    const head = workflow([checkout, respelled, setup]);
    expect(pairs(base, head)).toEqual([
      [0, 2],
      [1, 0],
      [2, 1],
    ]);
  });

  it("leaves a step with no partner when the base job has more steps than the head job", () => {
    const base = workflow([["- uses: actions/checkout@v4"], ["- name: Test", "  run: npm test"]]);
    const head = workflow([["- uses: actions/checkout@v4"]]);
    expect(pairs(base, head)).toEqual([[0, 0]]);
  });

  it("reads the text of a block run as its trimmed content lines joined", () => {
    const base = workflow([["- run: |", "    echo a", "    echo b"]]);
    const head = workflow([["- name: Renamed", "  run: |", "      echo a", "      echo b"]]);
    expect(pairs(base, head)).toEqual([[0, 0]]);
  });
});
