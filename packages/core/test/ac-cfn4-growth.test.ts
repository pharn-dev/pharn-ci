import { describe, expect, it } from "vitest";
import { REPO_ROOT } from "./ac-e1-fix-shared.js";
import { measureGrowth } from "./growth.js";
import { fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";

// ti-coverage-flag-narrowing-4 (N1.11, CORE-400), AC-15 and AC-16: the coverage-flag readers of TI11 and TI10 stay
// linear in the size of the diff. Both diffs stay under the kept-text cap of 5000 changed lines per file. check() is
// loaded inside each test body.

const CI = ".github/workflows/ci.yml";
const WORKFLOW_COVERAGE =
  "A test command in a workflow now narrows what coverage measures, so changed code can be missing from the coverage report.";
const SCRIPT_COVERAGE =
  "A test script now narrows what coverage measures or no longer measures it, so changed code can be missing from the coverage report.";

/** One hunk of a modified file, removed lines first, starting at line 10 on both sides. */
function hunkDiff(path: string, removed: string[], added: string[]): string {
  const head = [`diff --git a/${path} b/${path}`, "index 1111111..2222222 100644", `--- a/${path}`, `+++ b/${path}`];
  const header = `@@ -10,${removed.length} +10,${added.length} @@`;
  return `${[...head, header, ...removed.map((l) => `-${l}`), ...added.map((l) => `+${l}`)].join("\n")}\n`;
}

function inputFor(diff: string) {
  return {
    version: "0.1.0",
    coverage: { text: fixture("test-files-deleted/coverage.info"), format: "lcov" as const },
    diff: { text: diff },
    repoRoot: REPO_ROOT,
    threshold: 80,
    repoFiles: fixture("test-files-deleted/files.txt").trim().split("\n"),
    testIntegrityMode: { input: "block" as const },
  };
}

const range = (n: number) => Array.from({ length: n }, (_, k) => k);

describe("the coverage-flag readers stay linear (N1.11)", () => {
  it("AC-15: n narrowed pytest --cov steps give one block TI11 at line 10 with the workflow coverage sentence, no truncation, and grow linearly", async () => {
    const { check } = await import("./text-coverage.js");
    const diffFor = (n: number) =>
      hunkDiff(
        CI,
        range(n).map((k) => `      - run: pytest --cov=a${k}`),
        range(n).map((k) => `      - run: pytest --cov=b${k}`),
      );
    const small = inputFor(diffFor(600));
    const large = inputFor(diffFor(2400));
    for (const input of [small, large]) {
      const report = check(input);
      expectValidReport(report);
      const signals = report.testIntegrity.signals
        .filter((s) => String(s.id) === "TI11")
        .map((s) => ({ severity: s.severity, line: s.line, detail: s.detail }));
      expect(signals).toEqual([{ severity: "block", line: 10, detail: WORKFLOW_COVERAGE }]);
      expect(report.messages.filter((m) => String(m.code) === "TEST_INTEGRITY_TEXT_TRUNCATED")).toEqual([]);
    }
    const growth = await measureGrowth(
      () => check(small),
      () => check(large),
    );
    expect(growth.ratio, `2400 vs 600 steps: ${growth.detail}`).toBeLessThan(8);
  }, 300_000);

  it("AC-16: n narrowed test script lines on the diff-line fallback give 20 block TI10 signals with the script coverage sentence, no truncation, and grow linearly", async () => {
    const { check } = await import("./text-coverage.js");
    const diffFor = (n: number) =>
      hunkDiff(
        "package.json",
        range(n).map((k) => `    "test": "vitest run --coverage --coverage.include=src/a${k}",`),
        range(n).map((k) => `    "test": "vitest run --coverage --coverage.include=src/b${k}",`),
      );
    const small = inputFor(diffFor(600));
    const large = inputFor(diffFor(2400));
    for (const input of [small, large]) {
      const report = check(input);
      expectValidReport(report);
      const signals = report.testIntegrity.signals.filter((s) => String(s.id) === "TI10");
      expect(signals).toHaveLength(20);
      for (const signal of signals) {
        expect({ severity: signal.severity, detail: signal.detail }).toEqual({
          severity: "block",
          detail: SCRIPT_COVERAGE,
        });
      }
      expect(report.messages.filter((m) => String(m.code) === "TEST_INTEGRITY_TEXT_TRUNCATED")).toEqual([]);
    }
    const growth = await measureGrowth(
      () => check(small),
      () => check(large),
    );
    expect(growth.ratio, `2400 vs 600 script lines: ${growth.detail}`).toBeLessThan(8);
  }, 300_000);
});
