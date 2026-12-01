import { describe, expect, it } from "vitest";
import type { Report } from "../src/report.js";
import { expectValidReport } from "./schema.js";

// ti11-total-path-filter, AC-21. check() is loaded inside the test body: the tests are written before TI11 judges a
// pull request path filter, so nothing the build adds may run while this file loads. Both copies of the workflow are
// given in full; a space before a key's colon is judged like the plain key, as GitHub reads it.

const REPO_ROOT = "/home/runner/work/demo/demo";
const CI = ".github/workflows/ci.yml";
const PASSING_LCOV = "SF:src/cart.ts\nDA:1,1\nend_of_record\n";
const UNREAD = "could not be read in full";

const workflow = (on: string, trigger: string) => [
  "name: CI",
  on,
  trigger,
  "jobs:",
  "  unit-xyz:",
  "    runs-on: ubuntu-latest",
  "    steps:",
  "      - uses: actions/checkout@v4",
  "      - run: pnpm test",
];

const text = (lines: readonly string[]) => `${lines.join("\n")}\n`;

/** check() in mode block on the change that inserts `added` after the trigger (base line 3), both copies in full. */
async function run(base: string[], added: string): Promise<Report> {
  const { check } = await import("./text-coverage.js");
  const head = [...base.slice(0, 3), added, ...base.slice(3)];
  const diff = `${[
    `diff --git a/${CI} b/${CI}`,
    "index 1111111..2222222 100644",
    `--- a/${CI}`,
    `+++ b/${CI}`,
    "@@ -3,0 +4,1 @@",
    `+${added}`,
  ].join("\n")}\n`;
  const report = check({
    version: "0.1.0",
    coverage: { text: PASSING_LCOV, format: "lcov" },
    diff: { text: diff },
    repoRoot: REPO_ROOT,
    threshold: 80,
    repoFiles: [CI, "src/cart.ts"],
    testIntegrityMode: { input: "block" },
    testSources: {
      base: { files: [{ path: CI, text: text(base) }], dropped: [] },
      head: { files: [{ path: CI, text: text(head) }], dropped: [] },
    },
  });
  expectValidReport(report);
  return report;
}

describe("TI11: spaces before a key's colon", () => {
  it("AC-21: paths-ignore :, 'paths-ignore' : and paths : under pull_request, and a filter under on : / pull_request_target :, each give one block TI11 read in full", async () => {
    const plain = workflow("on:", "  pull_request:");
    const cases: Array<[string, string[], string]> = [
      ["paths-ignore : ['**']", plain, "    paths-ignore : ['**']"],
      ["'paths-ignore' : ['**']", plain, "    'paths-ignore' : ['**']"],
      ["paths : []", plain, "    paths : []"],
      ["on : and pull_request_target :", workflow("on :", "  pull_request_target :"), "    paths-ignore: ['**']"],
    ];
    for (const [label, base, added] of cases) {
      const report = await run(base, added);
      const signals = report.testIntegrity.signals.filter((s) => String(s.id) === "TI11");
      expect(signals, `${label}: one TI11`).toHaveLength(1);
      expect(signals[0], label).toMatchObject({ severity: "block", path: CI });
      expect(signals[0]?.detail, `${label}: readable`).not.toContain(UNREAD);
    }
  });
});
