import { describe, expect, it } from "vitest";
import type { Report } from "../src/report.js";
import type { TestSourceDropReason, TestSources } from "../src/testSources.js";
import { expectValidReport } from "./schema.js";

// ti11-total-path-filter, AC-12. check() and unavailableTestSources() are loaded inside the test body: the tests are
// written before TI11 judges a pull request path filter, so nothing the build adds may run while this file loads. The
// workflow's copies run no test command, and its HEAD copy is never given in full: TI11 falls back to the added lines.

const REPO_ROOT = "/home/runner/work/demo/demo";
const CI = ".github/workflows/ci.yml";
const PASSING_LCOV = "SF:src/cart.ts\nDA:1,1\nend_of_record\n";
const UNREAD = "could not be read in full";

const BASE = [
  "name: CI",
  "on:",
  "  pull_request:",
  "jobs:",
  "  lint:",
  "    runs-on: ubuntu-latest",
  "    steps:",
  "      - run: pnpm lint",
];
const ADDED = "    paths-ignore: ['**']";
const DIFF = `${[
  `diff --git a/${CI} b/${CI}`,
  "index 1111111..2222222 100644",
  `--- a/${CI}`,
  `+++ b/${CI}`,
  "@@ -3,0 +4,1 @@",
  `+${ADDED}`,
].join("\n")}\n`;

const text = (lines: readonly string[]) => `${lines.join("\n")}\n`;

async function run(testSources: TestSources | undefined): Promise<Report> {
  const { check } = await import("./text-coverage.js");
  const report = check({
    version: "0.1.0",
    coverage: { text: PASSING_LCOV, format: "lcov" },
    diff: { text: DIFF },
    repoRoot: REPO_ROOT,
    threshold: 80,
    repoFiles: [CI, "src/cart.ts"],
    testIntegrityMode: { input: "block" },
    ...(testSources === undefined ? {} : { testSources }),
  });
  expectValidReport(report);
  return report;
}

describe("TI11: a total filter on a workflow with no HEAD copy", () => {
  it("AC-12: with no test sources, an unavailable head side, or the HEAD copy dropped as too-large, over-file-cap, over-total-cap or missing, paths-ignore ['**'] added under pull_request gives one block TI11 that says it could not be read in full", async () => {
    const { unavailableTestSources } = await import("../src/testSources.js");
    const dropped = (reason: TestSourceDropReason): TestSources => ({
      base: { files: [{ path: CI, text: text(BASE) }], dropped: [] },
      head: { files: [], dropped: [{ path: CI, reason }] },
    });
    const cases: Array<[string, TestSources | undefined]> = [
      ["no test sources", undefined],
      ["an unavailable head side", unavailableTestSources("git cat-file failed")],
      ["the HEAD copy too-large", dropped("too-large")],
      ["the HEAD copy over-file-cap", dropped("over-file-cap")],
      ["the HEAD copy over-total-cap", dropped("over-total-cap")],
      ["the HEAD copy missing", dropped("missing")],
    ];
    for (const [label, sources] of cases) {
      const report = await run(sources);
      const signals = report.testIntegrity.signals.filter((s) => String(s.id) === "TI11");
      expect(signals, `${label}: one TI11`).toHaveLength(1);
      expect(signals[0], label).toMatchObject({ severity: "block", path: CI });
      expect(signals[0]?.detail, `${label}: unread`).toContain(UNREAD);
    }
  });
});
