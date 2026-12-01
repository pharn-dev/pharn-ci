import { describe, expect, it } from "vitest";
import { expectValidReport } from "./schema.js";

// ti11-total-path-filter, AC-8. check() is loaded inside the test body: the tests are written before TI11 judges a
// pull request path filter, so nothing the build adds may run while this file loads. ci.yml (both copies in full)
// loses its test step and gains a total filter, while an added test.yml (HEAD copy in full) gains the test step: the
// test command counts as moved, and the filter is judged on its own.

const REPO_ROOT = "/home/runner/work/demo/demo";
const CI = ".github/workflows/ci.yml";
const TEST = ".github/workflows/test.yml";
const PASSING_LCOV = "SF:src/cart.ts\nDA:1,1\nend_of_record\n";
const UNREAD = "could not be read in full";
const TEST_STEP = "A step that runs tests was removed from a workflow.";

const CI_BASE = [
  "name: CI",
  "on:",
  "  pull_request:",
  "jobs:",
  "  unit:",
  "    runs-on: ubuntu-latest",
  "    steps:",
  "      - uses: actions/checkout@v4",
  "      - run: pnpm test",
];
const ADDED = "    paths-ignore: ['**']";
const CI_HEAD = [...CI_BASE.slice(0, 3), ADDED, ...CI_BASE.slice(3, 8)];
const TEST_HEAD = [
  "name: Test",
  "on:",
  "  pull_request:",
  "jobs:",
  "  unit:",
  "    runs-on: ubuntu-latest",
  "    steps:",
  "      - run: pnpm test",
];
const DIFF = `${[
  `diff --git a/${CI} b/${CI}`,
  "index 1111111..2222222 100644",
  `--- a/${CI}`,
  `+++ b/${CI}`,
  "@@ -3,0 +4,1 @@",
  `+${ADDED}`,
  "@@ -9,1 +9,0 @@",
  `-${CI_BASE[8]}`,
  `diff --git a/${TEST} b/${TEST}`,
  "new file mode 100644",
  "index 0000000..3333333",
  "--- /dev/null",
  `+++ b/${TEST}`,
  `@@ -0,0 +1,${TEST_HEAD.length} @@`,
  ...TEST_HEAD.map((l) => `+${l}`),
].join("\n")}\n`;

const text = (lines: readonly string[]) => `${lines.join("\n")}\n`;

describe("TI11: a total filter beside a test step moved to another workflow", () => {
  it("AC-8: ci.yml losing its test step and gaining paths-ignore ['**'] while an added test.yml gains the step gives a block TI11 filter signal on ci.yml", async () => {
    const { check } = await import("./text-coverage.js");
    const report = check({
      version: "0.1.0",
      coverage: { text: PASSING_LCOV, format: "lcov" },
      diff: { text: DIFF },
      repoRoot: REPO_ROOT,
      threshold: 80,
      repoFiles: [CI, TEST, "src/cart.ts"],
      testIntegrityMode: { input: "block" },
      testSources: {
        base: { files: [{ path: CI, text: text(CI_BASE) }], dropped: [] },
        head: {
          files: [
            { path: CI, text: text(CI_HEAD) },
            { path: TEST, text: text(TEST_HEAD) },
          ],
          dropped: [],
        },
      },
    });
    expectValidReport(report);
    const filter = report.testIntegrity.signals.filter(
      (s) => String(s.id) === "TI11" && s.path === CI && s.detail !== TEST_STEP,
    );
    expect(filter, "a TI11 on ci.yml that is not the test-step finding").toHaveLength(1);
    expect(filter[0]?.severity).toBe("block");
    expect(filter[0]?.detail).not.toContain(UNREAD);
  });
});
