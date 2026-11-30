import { describe, expect, it } from "vitest";
import type { Report } from "../src/report.js";
import { fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";

// CORE-405 (N1.1). check() is loaded inside the test body: the AC test is written before TI09 reads .coveragerc, so
// nothing that depends on it may run while the file loads. coverage.py 7.x uses a .coveragerc's [coverage:run] or
// [coverage:report] section when it exists and then ignores [run] or [report] entirely, so each side is compared on
// the section its coverage.py uses.

const REPO_ROOT = "/home/runner/work/demo/demo";
const PATH = ".coveragerc";

interface Change {
  label: string;
  base: string;
  head: string;
  expected: string;
}

const linesOf = (text: string) => text.replace(/\n$/, "").split("\n");

/** A `--unified=0` diff of .coveragerc that replaces every base line by every head line. */
function diffOf({ base, head }: Change): string {
  const removed = linesOf(base).map((line) => `-${line}`);
  const added = linesOf(head).map((line) => `+${line}`);
  const lines = [`diff --git a/${PATH} b/${PATH}`, "index 1111111..2222222 100644", `--- a/${PATH}`, `+++ b/${PATH}`];
  lines.push(`@@ -1,${removed.length} +1,${added.length} @@`, ...removed, ...added);
  return `${lines.join("\n")}\n`;
}

async function run(change: Change): Promise<Report> {
  const { check } = await import("./text-coverage.js");
  const report = check({
    version: "0.1.0",
    coverage: { text: fixture("test-files-deleted/coverage.info"), format: "lcov" },
    diff: { text: diffOf(change) },
    repoRoot: REPO_ROOT,
    threshold: null,
    repoFiles: [PATH, "src/cart.ts"].sort(),
    testIntegrityMode: { input: "block" },
    testSources: {
      base: { files: [{ path: PATH, text: change.base }], dropped: [] },
      head: { files: [{ path: PATH, text: change.head }], dropped: [] },
    },
  });
  expectValidReport(report);
  return report;
}

const ti09 = (report: Report) => report.testIntegrity.signals.filter((s) => String(s.id) === "TI09");

const CASES: Change[] = [
  {
    label: "a new [coverage:report] holding only precision hides [report] fail_under = 90",
    base: "[report]\nfail_under = 90\n",
    head: "[report]\nfail_under = 90\n\n[coverage:report]\nprecision = 2\n",
    expected: "fail_under removed",
  },
  {
    label: "a new [coverage:run] with source = src replaces the kept [run] source = src, lib",
    base: "[run]\nsource = src, lib\n",
    head: "[run]\nsource = src, lib\n\n[coverage:run]\nsource = src\n",
    expected: "source narrowed",
  },
  {
    label: "[coverage:report] fail_under = 90 deleted, leaving [report] fail_under = 50",
    base: "[coverage:report]\nfail_under = 90\n\n[report]\nfail_under = 50\n",
    head: "[report]\nfail_under = 50\n",
    expected: "fail_under lowered",
  },
];

describe("TI09: coverage.py's section choice in .coveragerc", () => {
  it("AC-7: a new [coverage:report] without fail_under gives fail_under removed, a new [coverage:run] with a narrower source gives source narrowed, and a deleted [coverage:report] above a lower [report] gives fail_under lowered, each exactly one block TI09", async () => {
    for (const change of CASES) {
      const signals = ti09(await run(change));
      expect(signals, `${change.label}: exactly one TI09 signal`).toHaveLength(1);
      expect(signals[0]?.severity, `${change.label}: block`).toBe("block");
      expect(signals[0]?.path, `${change.label}: at .coveragerc`).toBe(PATH);
      expect(signals[0]?.detail, change.label).toContain(change.expected);
    }
  });
});
