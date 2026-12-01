import { describe, expect, it } from "vitest";
import type { Report } from "../src/report.js";
import { measureGrowth, threadCpuMs } from "./growth.js";
import { expectValidReport } from "./schema.js";
import type { TextCheckInput } from "./text-coverage.js";

// ti11-total-path-filter, AC-16. check() is loaded inside the test body: the tests are written before TI11 judges a
// pull request path filter, so nothing the build adds may run while this file loads. Each hostile workflow is built at
// run time at about 100,000 and 400,000 characters (every line under 400), given in full in both copies with no filter
// in the merge-base copy, and the diff adds `paths-ignore: ['**']` under `pull_request:`. The host is loaded, so the
// growth compares this thread's CPU time over samples of many runs (measureGrowth, growth.ts); the 15 s ceiling is CPU
// time of one call (threadCpuMs).

const REPO_ROOT = "/home/runner/work/demo/demo";
const CI = ".github/workflows/ci.yml";
const PASSING_LCOV = "SF:src/cart.ts\nDA:1,1\nend_of_record\n";
const SMALL = 100_000;
const LARGE = 400_000;
const ADDED = "    paths-ignore: ['**']";

/** TI11's sentences before this change: the filter signal is none of them. */
const EARLIER = [
  "A step that runs tests was removed from a workflow.",
  "The pull_request trigger was removed from a workflow, so it no longer runs on pull requests.",
  "continue-on-error: true was added in a workflow, so a failing step no longer fails the job.",
  "An if: condition was added in a workflow that disables a step or job, or skips pull requests.",
  "A matrix list in a workflow was reduced, so CI covers fewer combinations.",
  "A timeout of 0 or 1 minutes was added in a workflow, so a test run may be cut off.",
];

/** A hostile shape: lines repeated under `on:` (after `push:`, with `onHead` first) or after the test step. */
type Hostile = { label: string; onHead?: string[]; on?: (i: number) => string[]; after?: (i: number) => string[] };

const SHAPES: Hostile[] = [
  { label: "thousands of repeated paths-ignore keys", on: (i) => [`    paths-ignore: ['docs/${i}/**']`] },
  { label: "thousands of list items", onHead: ["    paths-ignore:"], on: (i) => [`      - 'docs/${i}/**'`] },
  {
    label: "deep indentation",
    after: (i) => [
      `deep${i}:`,
      ...Array.from({ length: 150 }, (_, d) => `${"  ".repeat(d + 1)}k${d}:`),
      `${"  ".repeat(151)}v: ${i}`,
    ],
  },
  {
    label: "long quoted strings full of '' and \\\"",
    after: (i) => [
      `      - name: '${"it''s ".repeat(40)}${i}'`,
      `        run: echo ${i}`,
      `      - name: "${'say \\"hi\\" '.repeat(30)}${i}"`,
      `        run: echo ${i}`,
    ],
  },
  { label: "unclosed [ and {", on: (i) => [`    branches: [open-${i}, a`, `    tags: {open-${i}: a`] },
  { label: "empty mappings {}", after: (i) => [`  j${i}: {}`] },
  {
    label: "one-line matrix includes",
    after: (i) => [
      `  m${i}:`,
      "    runs-on: ubuntu-latest",
      "    strategy:",
      "      matrix:",
      "        include: [{ os: ubuntu-latest, node: 22 }]",
    ],
  },
  { label: "single-quoted names holding ''", after: () => ["      - name: 'it''s done'"] },
  { label: 'double-quoted names holding \\"', after: () => ['      - name: "say \\"hi\\""'] },
];

/** The merge-base copy of `shape` at about `target` characters: it runs `pnpm test` and has no pull request filter. */
function baseCopy(shape: Hostile, target: number): string[] {
  const top = ["name: CI", "on:", "  pull_request:", "  push:", ...(shape.onHead ?? [])];
  const jobs = ["jobs:", "  unit:", "    runs-on: ubuntu-latest", "    steps:", "      - run: pnpm test"];
  const unit = shape.on ?? shape.after ?? (() => []);
  let size = [...top, ...jobs].reduce((n, l) => n + l.length + 1, 0);
  const extra: string[] = [];
  for (let i = 0; size < target; i++) {
    for (const line of unit(i)) {
      extra.push(line);
      size += line.length + 1;
    }
  }
  return shape.on === undefined ? [...top, ...jobs, ...extra] : [...top, ...extra, ...jobs];
}

const text = (lines: readonly string[]) => `${lines.join("\n")}\n`;

const DIFF = `${[
  `diff --git a/${CI} b/${CI}`,
  "index 1111111..2222222 100644",
  `--- a/${CI}`,
  `+++ b/${CI}`,
  "@@ -3,0 +4,1 @@",
  `+${ADDED}`,
].join("\n")}\n`;

function inputFor(shape: Hostile, target: number): TextCheckInput {
  const base = baseCopy(shape, target);
  const head = [...base.slice(0, 3), ADDED, ...base.slice(3)];
  for (const line of head) {
    if (line.length >= 400) throw new Error(`${shape.label}: a line of ${line.length} characters`);
  }
  return {
    version: "0.1.0",
    coverage: { text: PASSING_LCOV, format: "lcov" },
    diff: { text: DIFF },
    repoRoot: REPO_ROOT,
    threshold: 80,
    repoFiles: [CI, "src/cart.ts"],
    testIntegrityMode: { input: "block" },
    testSources: {
      base: { files: [{ path: CI, text: text(base) }], dropped: [] },
      head: { files: [{ path: CI, text: text(head) }], dropped: [] },
    },
  };
}

describe("TI11: the path filter reader stays linear on hostile workflows", () => {
  it("AC-16: each hostile shape at 100,000 and 400,000 characters gives one schema-valid TI11 filter signal, no call takes 15 s of CPU, and the larger copy takes less than eight times as long", async () => {
    const { check } = await import("./text-coverage.js");
    let slowest = 0;
    for (const shape of SHAPES) {
      const small = inputFor(shape, SMALL);
      const large = inputFor(shape, LARGE);
      for (const [size, input] of [
        ["100,000", small],
        ["400,000", large],
      ] as const) {
        const label = `${shape.label} at ${size} characters`;
        const started = threadCpuMs();
        const report: Report = check(input);
        slowest = Math.max(slowest, threadCpuMs() - started);
        expectValidReport(report);
        const signals = report.testIntegrity.signals.filter((s) => String(s.id) === "TI11");
        expect(signals, `${label}: one TI11`).toHaveLength(1);
        expect(signals[0]?.path, label).toBe(CI);
        expect(EARLIER, `${label}: the filter signal`).not.toContain(signals[0]?.detail);
      }
      const growth = await measureGrowth(
        () => check(small),
        () => check(large),
      );
      expect(growth.ratio, `${shape.label}, 400,000 vs 100,000 characters: ${growth.detail}`).toBeLessThan(8);
    }
    expect(slowest, "the slowest call, in ms of CPU").toBeLessThan(15_000);
  }, 600_000);
});
