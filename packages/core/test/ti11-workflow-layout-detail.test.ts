import { describe, expect, it } from "vitest";
import { readWorkflowLayout } from "../src/configChange/workflowLayout.js";

// CORE-426 (ti11-parsed-workflow-2): the records `readWorkflowLayout` adds for TI11 (events of `on:`, job and step keys,
// matrix lists, `run` lines) and its one new option, `wholeLines`, which skips only the 400-character refusal.

const text = (lines: readonly string[]) => `${lines.join("\n")}\n`;
const JOBS = ["jobs:", "  test:", "    runs-on: ubuntu-latest", "    steps:", "      - run: npx vitest run"];

const eventsOf = (on: readonly string[]) =>
  readWorkflowLayout(text(["name: CI", ...on, ...JOBS]))?.events.map((event) => [event.name, event.line]);

describe("readWorkflowLayout: the events of on:", () => {
  it("reads a scalar, a flow list, block keys, block items and a quoted key, and refuses a flow mapping with content", () => {
    expect(eventsOf(["on: { push: {}, pull_request: {} }"])).toBeUndefined();
    expect(eventsOf(["on: pull_request"])).toEqual([["pull_request", 2]]);
    expect(eventsOf(["on: [push, 'pull_request']"])).toEqual([
      ["push", 2],
      ["pull_request", 2],
    ]);
    expect(eventsOf(["on:", "  push:", "    branches: [main]", "  pull_request_target:"])).toEqual([
      ["push", 3],
      ["pull_request_target", 5],
    ]);
    expect(eventsOf(["on:", "  - push", "  - pull_request"])).toEqual([
      ["push", 3],
      ["pull_request", 4],
    ]);
    expect(eventsOf(['"on":', "  pull_request:"])).toEqual([["pull_request", 3]]);
  });

  it("names no event for a block scalar value", () => {
    expect(eventsOf(["on: |", "  pull_request"])).toEqual([]);
  });
});

describe("readWorkflowLayout: job and step records", () => {
  const layout = readWorkflowLayout(
    text([
      "name: CI",
      "on: push",
      "jobs:",
      "  test:",
      "    runs-on: ubuntu-latest",
      "    timeout-minutes: 1",
      "    strategy:",
      "      matrix:",
      "        node: [18, 20, 22]",
      "        os:",
      "          - linux",
      "          - name: mac",
      "            arch: arm",
      "        include:",
      "          nested: x",
      "    steps:",
      "      - id: unit",
      "        name: Test",
      "        run: npm test",
      "      - run: |",
      "          echo hi",
      "",
      "          npx vitest run",
    ]),
  );

  it("records the job line, its keys and the lists directly under strategy.matrix", () => {
    const job = layout?.jobs.get("test");
    expect(job?.line).toBe(4);
    expect(job?.keys.get("timeout-minutes")).toEqual({ value: "1", line: 6 });
    expect(job?.keys.get("runs-on")).toEqual({ value: "ubuntu-latest", line: 5 });
    expect([...(job?.matrix ?? [])]).toEqual([
      ["node", { line: 9, items: 3 }],
      ["os", { line: 10, items: 2 }],
    ]);
  });

  it("records each step key with its value and line, and the run lines of a one-line run and of a block", () => {
    const steps = layout?.jobs.get("test")?.steps ?? [];
    expect(steps[0]?.keys.get("id")).toEqual({ value: "unit", line: 17 });
    expect(steps[0]?.keys.get("name")).toEqual({ value: "Test", line: 18 });
    expect(steps[0]?.runLines).toEqual([{ line: 19, text: "        run: npm test" }]);
    expect(steps[0]?.test).toBe(true);
    expect(steps[1]?.runBlock).toBe(true);
    expect(steps[1]?.runLines.map((entry) => entry.line)).toEqual([21, 23]);
    expect(steps[1]?.test).toBe(true);
  });

  it("counts a block matrix list's dashes at the first dash column, and reads none from a flow mapping matrix", () => {
    const flowMatrix = readWorkflowLayout(
      text([
        "on: push",
        "jobs:",
        "  test:",
        "    strategy:",
        "      matrix: { node: [18, 20] }",
        "    steps:",
        "      - run: echo",
      ]),
    );
    expect(flowMatrix?.jobs.get("test")?.matrix.size).toBe(0);
    const sameColumn = readWorkflowLayout(
      text([
        "on: push",
        "jobs:",
        "  test:",
        "    strategy:",
        "      matrix:",
        "        node:",
        "        - 18",
        "        - 20",
      ]),
    );
    expect(sameColumn?.jobs.get("test")?.matrix.get("node")).toEqual({ line: 6, items: 2 });
  });
});

describe("readWorkflowLayout: a line over 400 characters", () => {
  const long = text([
    "on: pull_request",
    "jobs:",
    "  test:",
    "    steps:",
    `      - run:${" ".repeat(420)}npx vitest run`,
  ]);

  it("refuses the copy by default and reads it with wholeLines", () => {
    expect(readWorkflowLayout(long)).toBeNull();
    const layout = readWorkflowLayout(long, { wholeLines: true });
    expect(layout).not.toBeNull();
    const step = layout?.jobs.get("test")?.steps[0];
    expect(step?.test).toBe(true);
    expect(step?.keys.get("run")?.value).toBe("npx vitest run");
  });

  it("keeps every other refusal in wholeLines mode", () => {
    const anchored = text([
      "on: pull_request",
      "env: &shared",
      "  A: b",
      "jobs:",
      "  test:",
      "    steps:",
      "      - run: x",
    ]);
    expect(readWorkflowLayout(anchored, { wholeLines: true })).toBeNull();
    const tabbed = text(["on: pull_request", "jobs:", "  test:", "\tsteps:"]);
    expect(readWorkflowLayout(tabbed, { wholeLines: true })).toBeNull();
  });

  it("gives the same layout in both modes for a copy with no long line", () => {
    const plain = text(["on: push", ...JOBS]);
    expect(readWorkflowLayout(plain, { wholeLines: true })).toEqual(readWorkflowLayout(plain));
  });
});
