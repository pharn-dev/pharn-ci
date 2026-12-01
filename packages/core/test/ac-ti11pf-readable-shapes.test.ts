import { describe, expect, it } from "vitest";
import { expectValidReport } from "./schema.js";

// ti11-total-path-filter, AC-11. check() is loaded inside the test body: the tests are written before TI11 judges a
// pull request path filter, so nothing the build adds may run while this file loads. The workflow holds shapes the
// filter reader must still follow (`pull_request: {}`, a one-line matrix include, '' and \" inside quotes); both copies
// are given in full and the diff adds a pull_request_target trigger with a total filter.

const REPO_ROOT = "/home/runner/work/demo/demo";
const CI = ".github/workflows/ci.yml";
const PASSING_LCOV = "SF:src/cart.ts\nDA:1,1\nend_of_record\n";
const UNREAD = "could not be read in full";

const BASE = [
  "name: CI",
  "on:",
  "  pull_request: {}",
  "jobs:",
  "  unit:",
  "    runs-on: ubuntu-latest",
  "    strategy:",
  "      matrix:",
  "        include: [{ os: ubuntu-latest, node: 22 }]",
  "    steps:",
  "      - name: 'it''s done'",
  "        run: echo done",
  '      - name: "say \\"hi\\""',
  "        run: echo hi",
  "      - run: pnpm test",
];
const ADDED = ["  pull_request_target:", "    paths-ignore: ['**']"];
const HEAD = [...BASE.slice(0, 3), ...ADDED, ...BASE.slice(3)];
const DIFF = `${[
  `diff --git a/${CI} b/${CI}`,
  "index 1111111..2222222 100644",
  `--- a/${CI}`,
  `+++ b/${CI}`,
  "@@ -3,0 +4,2 @@",
  ...ADDED.map((l) => `+${l}`),
].join("\n")}\n`;

const text = (lines: readonly string[]) => `${lines.join("\n")}\n`;

describe("TI11: shapes the filter reader still follows", () => {
  it("AC-11: pull_request: {}, a one-line matrix include and quotes holding '' and \\\" stay readable, and paths-ignore ['**'] added under pull_request_target gives one block TI11 read in full", async () => {
    const { check } = await import("./text-coverage.js");
    const report = check({
      version: "0.1.0",
      coverage: { text: PASSING_LCOV, format: "lcov" },
      diff: { text: DIFF },
      repoRoot: REPO_ROOT,
      threshold: 80,
      repoFiles: [CI, "src/cart.ts"],
      testIntegrityMode: { input: "block" },
      testSources: {
        base: { files: [{ path: CI, text: text(BASE) }], dropped: [] },
        head: { files: [{ path: CI, text: text(HEAD) }], dropped: [] },
      },
    });
    expectValidReport(report);
    const signals = report.testIntegrity.signals.filter((s) => String(s.id) === "TI11");
    expect(signals).toHaveLength(1);
    expect(signals[0]).toMatchObject({ severity: "block", path: CI });
    expect(signals[0]?.detail).not.toContain(UNREAD);
  });
});
