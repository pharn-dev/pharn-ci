import { describe, expect, it } from "vitest";
import { expectValidReport } from "./schema.js";

// ti11-total-path-filter, AC-15. check() is loaded inside the test body: the tests are written before TI11 judges a
// pull request path filter, so nothing the build adds may run while this file loads. The merge-base copy is read in
// full; the HEAD copy holds a tab-indented line (the tab built at run time), so it cannot be read in full; the diff only
// removes one item of a pull_request paths filter, which blocks at the removed line's old number.

const REPO_ROOT = "/home/runner/work/demo/demo";
const CI = ".github/workflows/ci.yml";
const PASSING_LCOV = "SF:src/cart.ts\nDA:1,1\nend_of_record\n";
const UNREAD = "could not be read in full";
const TAB = String.fromCharCode(9);

const BASE = [
  "name: CI",
  "on:",
  "  pull_request:",
  "    paths:",
  "      - 'src/**'",
  "      - 'lib/**'",
  "jobs:",
  "  unit:",
  "    runs-on: ubuntu-latest",
  "    steps:",
  "      - run: pnpm test",
];
const REMOVED = 5;
const HEAD = [...BASE.slice(0, REMOVED - 1), ...BASE.slice(REMOVED, -1), `${TAB}      - run: pnpm test`];
const DIFF = `${[
  `diff --git a/${CI} b/${CI}`,
  "index 1111111..2222222 100644",
  `--- a/${CI}`,
  `+++ b/${CI}`,
  `@@ -${REMOVED},1 +${REMOVED - 1},0 @@`,
  `-${BASE[REMOVED - 1]}`,
].join("\n")}\n`;

const text = (lines: readonly string[]) => `${lines.join("\n")}\n`;

describe("TI11: a filter item removed from a workflow whose HEAD copy cannot be read in full", () => {
  it("AC-15: removing the 'src/**' item of a pull_request paths filter, with the HEAD copy holding a tab-indented line, gives one block TI11 at the removed line's old number that says it could not be read in full", async () => {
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
    expect(signals[0]).toMatchObject({ severity: "block", path: CI, line: REMOVED });
    expect(signals[0]?.detail).toContain(UNREAD);
  });
});
