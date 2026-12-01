import { describe, expect, it } from "vitest";
import type { Report } from "../src/report.js";
import { expectValidReport } from "./schema.js";

// ti11-total-path-filter, AC-20. check() is loaded inside the test body: the tests are written before TI11 judges a
// pull request path filter, so nothing the build adds may run while this file loads. Both copies of the workflow hold a
// comment line `# CI` at column 0 and are given in full; the diff adds a total filter carrying comments.

const REPO_ROOT = "/home/runner/work/demo/demo";
const CI = ".github/workflows/ci.yml";
const PASSING_LCOV = "SF:src/cart.ts\nDA:1,1\nend_of_record\n";
const UNREAD = "could not be read in full";

const BASE = [
  "name: CI",
  "# CI",
  "on:",
  "  pull_request:",
  "jobs:",
  "  unit:",
  "    runs-on: ubuntu-latest",
  "    steps:",
  "      - run: pnpm test",
];
/** The base line the added lines go before: `jobs:`, right after `pull_request:`. */
const AT = 5;

const text = (lines: readonly string[]) => `${lines.join("\n")}\n`;

async function run(added: string[]): Promise<Report> {
  const { check } = await import("./text-coverage.js");
  const head = [...BASE.slice(0, AT - 1), ...added, ...BASE.slice(AT - 1)];
  const diff = `${[
    `diff --git a/${CI} b/${CI}`,
    "index 1111111..2222222 100644",
    `--- a/${CI}`,
    `+++ b/${CI}`,
    `@@ -${AT - 1},0 +${AT},${added.length} @@`,
    ...added.map((l) => `+${l}`),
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
      base: { files: [{ path: CI, text: text(BASE) }], dropped: [] },
      head: { files: [{ path: CI, text: text(head) }], dropped: [] },
    },
  });
  expectValidReport(report);
  return report;
}

describe("TI11: comments around a total path filter", () => {
  it("AC-20: a trailing comment after a scalar or a flow list, a '#' inside quotes, and a column-0 comment between block items each leave the filter total and readable", async () => {
    const cases: Array<[string, string[]]> = [
      ["'**' # all", ["    paths-ignore: '**' # all"]],
      ["['**'] # skip", ["    paths-ignore: ['**'] # skip"]],
      ["['a #b', '**']", ["    paths-ignore: ['a #b', '**']"]],
      [
        "a block list with a column-0 comment between items",
        ["    paths-ignore:", "      - 'docs/**'", "# docs, then everything", "      - '**' # all"],
      ],
    ];
    for (const [label, added] of cases) {
      const report = await run(added);
      const signals = report.testIntegrity.signals.filter((s) => String(s.id) === "TI11");
      expect(signals, `${label}: one TI11`).toHaveLength(1);
      expect(signals[0], label).toMatchObject({ severity: "block", path: CI });
      expect(signals[0]?.detail, `${label}: readable`).not.toContain(UNREAD);
    }
  });
});
