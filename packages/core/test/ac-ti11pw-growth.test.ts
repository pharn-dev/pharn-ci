import { describe, expect, it } from "vitest";
import type { Report } from "../src/index.js";
import { measureGrowth } from "./growth.js";
import { expectValidReport } from "./schema.js";
import type { TextCheckInput } from "./text-coverage.js";

// CORE-426 (ti11-parsed-workflow-2), AC-18 and AC-19: reading a workflow's parsed copies, matching its steps and
// building the pool that keeps a moved step stay linear in the number of steps and in the length of a `run` command.
// Each shape runs at two sizes, four times apart; the warm-up reports are checked, then measureGrowth compares the two
// runs and the ratio must stay below 8, with no wall-clock budget. Padding is never a run of white space, so the
// command patterns meet the long uncut text. check() is loaded inside each test body: this file is written before the
// build.
//
// This repository's own CI runs test integrity in mode block over this file, so every long line is built at run time
// with repeat(): no source line of this file is long.

const REPO_ROOT = "/home/runner/work/demo/demo";
const LCOV = "SF:src/cart.ts\nDA:1,1\nend_of_record\n";
const CI = ".github/workflows/ci.yml";
const REMOVED_STEP = "A step that runs tests was removed from a workflow.";
const LIMIT = 8;
/** The per-test timeout: the larger runs are seconds each, and calibration repeats them. */
const TIMEOUT_MS = 600_000;

/** The plain workflow: twelve lines, the Test step on lines 9 and 10. */
const PLAIN = [
  "name: CI",
  "on:",
  "  pull_request:",
  "jobs:",
  "  test:",
  "    runs-on: ubuntu-latest",
  "    steps:",
  "      - uses: actions/checkout@v4",
  "      - name: Test",
  "        run: npx vitest run",
  "      - name: Lint",
  "        run: npm run lint",
];

/** One edit of a base text: its lines [start, start + del) become `add` (1-based; `del` 0 inserts before `start`). */
interface Edit {
  start: number;
  del: number;
  add?: readonly string[];
}

/** The head text the edits give, and the zero-context hunks of the diff between the two texts. */
function applyEdits(base: readonly string[], edits: readonly Edit[]): { head: string[]; hunks: string[] } {
  const head: string[] = [];
  const hunks: string[] = [];
  let next = 1;
  for (const { start, del, add = [] } of edits) {
    while (next < start) head.push(base[next++ - 1] as string);
    const oldStart = del === 0 ? start - 1 : start;
    const newStart = add.length === 0 ? head.length : head.length + 1;
    hunks.push(`@@ -${oldStart},${del} +${newStart},${add.length} @@`);
    for (let i = 0; i < del; i++) hunks.push(`-${base[start - 1 + i]}`);
    for (const line of add) hunks.push(`+${line}`);
    for (const line of add) head.push(line);
    next = start + del;
  }
  while (next <= base.length) head.push(base[next++ - 1] as string);
  return { head, hunks };
}

const text = (lines: readonly string[]) => `${lines.join("\n")}\n`;

/** The check() input for one modified `ci.yml`, with both copies in the test sources. */
function inputFor(base: readonly string[], edits: readonly Edit[]): TextCheckInput {
  const { head, hunks } = applyEdits(base, edits);
  const header = [`diff --git a/${CI} b/${CI}`, "index 1111111..2222222 100644", `--- a/${CI}`, `+++ b/${CI}`];
  const baseText = text(base);
  const headText = text(head);
  // Every copy stays under the 512 KiB cap of the workflow read.
  expect(Math.max(baseText.length, headText.length)).toBeLessThan(524_288);
  return {
    version: "0.1.0",
    coverage: { text: LCOV, format: "lcov" },
    diff: { text: `${[...header, ...hunks].join("\n")}\n` },
    repoRoot: REPO_ROOT,
    threshold: 80,
    repoFiles: ["src/cart.ts", CI],
    testIntegrityMode: { input: "block" },
    testSources: {
      base: { files: [{ path: CI, text: baseText }], dropped: [] },
      head: { files: [{ path: CI, text: headText }], dropped: [] },
    },
  };
}

/** check() of the text-coverage helper, loaded inside the test body. */
async function checker(): Promise<(input: TextCheckInput) => Report> {
  const { check } = await import("./text-coverage.js");
  return check;
}

/** The warm-up check of one input: exactly one removed-step TI11, of severity block, at `line`. */
function expectOneRemovedStep(report: Report, line: number, label: string): void {
  expectValidReport(report);
  const signals = report.testIntegrity.signals.filter((s) => String(s.id) === "TI11");
  expect(signals, label).toHaveLength(1);
  expect(signals[0], label).toMatchObject({ path: CI, line, severity: "block", detail: REMOVED_STEP });
}

/** The base text of an AC-18 shape: the plain workflow through `steps:`, the N steps, then the padded Test step. */
function stepsBase(steps: readonly string[]): string[] {
  const test = ["      - name: Test", `        run: echo ${"x".repeat(420)} && npx vitest run`];
  return [...PLAIN.slice(0, 7), ...steps, ...test];
}

/** The AC-18 shapes: each N steps and the edits that remove the last step (and rename the job in the third). */
const SHAPES: Array<{ name: string; steps: (n: number) => string[]; renameJob: boolean }> = [
  {
    name: "N named steps",
    steps: (n) => Array.from({ length: n }, (_, i) => [`      - name: s${i + 1}`, `        run: echo ${i + 1}`]).flat(),
    renameJob: false,
  },
  {
    name: "N identical unnamed steps",
    steps: (n) => Array.from({ length: n }, () => "      - run: echo hi"),
    renameJob: false,
  },
  {
    name: "N test steps in a job whose id changes",
    steps: (n) => Array.from({ length: n }, (_, i) => `      - run: npx vitest run --project p${i + 1}`),
    renameJob: true,
  },
];

/** The AC-19 commands, each at its two sizes: no padding is a run of white space. */
const COMMANDS: Array<{ name: string; command: (n: number) => string; sizes: readonly [number, number] }> = [
  { name: "node a a ... --test", command: (n) => `node ${"a ".repeat(n)}--test`, sizes: [50_000, 200_000] },
  { name: "pnpm --filter=p ... test", command: (n) => `pnpm ${"--filter=p ".repeat(n)}test`, sizes: [9_000, 36_000] },
  {
    name: "echo a && ... npx vitest run",
    command: (n) => `${"echo a && ".repeat(n)}npx vitest run`,
    sizes: [10_000, 40_000],
  },
];

describe("CORE-426 TI11 parsed copies: linear in the number of steps and the length of a command", () => {
  for (const shape of SHAPES) {
    it(
      `AC-18: ${shape.name}, N = 1,500 and 6,000, with the padded last test step removed, grows linearly`,
      async () => {
        const check = await checker();
        const inputs = [1_500, 6_000].map((n) => {
          const base = stepsBase(shape.steps(n));
          const edits: Edit[] = [
            ...(shape.renameJob ? [{ start: 5, del: 1, add: ["  unit:"] }] : []),
            { start: base.length - 1, del: 2 },
          ];
          return { n, line: base.length, input: inputFor(base, edits) };
        });
        for (const { n, line, input } of inputs) expectOneRemovedStep(check(input), line, `${shape.name}, N = ${n}`);
        const [small, large] = inputs as [(typeof inputs)[0], (typeof inputs)[0]];
        const growth = await measureGrowth(
          () => check(small.input),
          () => check(large.input),
        );
        expect(growth.ratio, `${shape.name}: ${growth.detail}`).toBeLessThan(LIMIT);
      },
      TIMEOUT_MS,
    );
  }

  for (const command of COMMANDS) {
    it(
      `AC-19: a removed step running ${command.name}, at two lengths four times apart, grows linearly`,
      async () => {
        const check = await checker();
        const inputs = command.sizes.map((n) => {
          const base = PLAIN.map((line, i) => (i === 9 ? `        run: ${command.command(n)}` : line));
          return { n, input: inputFor(base, [{ start: 9, del: 2 }]) };
        });
        for (const { n, input } of inputs) expectOneRemovedStep(check(input), 10, `${command.name}, n = ${n}`);
        const [small, large] = inputs as [(typeof inputs)[0], (typeof inputs)[0]];
        const growth = await measureGrowth(
          () => check(small.input),
          () => check(large.input),
        );
        expect(growth.ratio, `${command.name}: ${growth.detail}`).toBeLessThan(LIMIT);
      },
      TIMEOUT_MS,
    );
  }
});
