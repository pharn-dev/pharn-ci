import { describe, expect, it } from "vitest";
import type { Report } from "../src/report.js";
import { expectValidReport } from "./schema.js";

// ti11-total-path-filter, AC-14. check() is loaded inside the test body: the tests are written before TI11 judges a
// pull request path filter, so nothing the build adds may run while this file loads. No test sources are given, so TI11
// judges the added lines alone: an added empty `paths-ignore:` key whose items it cannot see blocks, and an added blank
// or comment line before the unchanged item does not hide it. The unchanged item is a context line of the hunk.

const REPO_ROOT = "/home/runner/work/demo/demo";
const CI = ".github/workflows/ci.yml";
const PASSING_LCOV = "SF:src/cart.ts\nDA:1,1\nend_of_record\n";
const UNREAD = "could not be read in full";

/** One hunk at base line `start` (no earlier change, so the same line in HEAD); `lines` carry their ' ', '-' or '+'. */
function hunk(start: number, lines: readonly string[]): string[] {
  const old = lines.filter((l) => !l.startsWith("+")).length;
  const now = lines.filter((l) => !l.startsWith("-")).length;
  return [`@@ -${old === 0 ? start - 1 : start},${old} +${now === 0 ? start - 1 : start},${now} @@`, ...lines];
}

function modified(path: string, hunkLines: readonly string[]): string {
  const header = [`diff --git a/${path} b/${path}`, "index 1111111..2222222 100644", `--- a/${path}`, `+++ b/${path}`];
  return `${[...header, ...hunkLines].join("\n")}\n`;
}

async function run(diff: string): Promise<Report> {
  const { check } = await import("./text-coverage.js");
  const report = check({
    version: "0.1.0",
    coverage: { text: PASSING_LCOV, format: "lcov" },
    diff: { text: diff },
    repoRoot: REPO_ROOT,
    threshold: 80,
    repoFiles: [CI, "src/cart.ts"],
    testIntegrityMode: { input: "block" },
  });
  expectValidReport(report);
  return report;
}

const TRIGGER = "   pull_request:";
const KEY = "+    paths-ignore:";
const ITEM = "       - 'docs/**'";

const CASES: Array<[string, string[]]> = [
  ["the next line an unchanged item", hunk(3, [TRIGGER, KEY, ITEM])],
  ["an added blank line, then an unchanged item", hunk(3, [TRIGGER, KEY, "+", ITEM])],
  ["an added comment line, then an unchanged item", hunk(3, [TRIGGER, KEY, "+      # docs only", ITEM])],
];

describe("TI11: an added empty paths-ignore key over items the fallback cannot see", () => {
  it("AC-14: with no test sources, an added empty paths-ignore key under pull_request followed by an unchanged item, directly or after an added blank or comment line, gives one block TI11 that says it could not be read in full", async () => {
    for (const [label, lines] of CASES) {
      const report = await run(modified(CI, lines));
      const signals = report.testIntegrity.signals.filter((s) => String(s.id) === "TI11");
      expect(signals, `${label}: one TI11`).toHaveLength(1);
      expect(signals[0], label).toMatchObject({ severity: "block", path: CI });
      expect(signals[0]?.detail, `${label}: unread`).toContain(UNREAD);
    }
  });
});
