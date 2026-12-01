import { describe, expect, it } from "vitest";
import { fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";

// CORE-621: a pytest positional is normalised (a leading `./`, a `::` node id, a `:<line>` suffix, surrounding quotes,
// a trailing `/`) before it is matched with the tracked test files. check() is loaded inside the test body, so
// nothing the build adds runs while the file loads.

const REPO_ROOT = "/home/runner/work/demo/demo";
const PATH_PATTERN =
  "A test script now limits the run to the test files matching a path pattern, so the other test files do not run.";
const REPO_FILES = [
  "package.json",
  "tests/unit/test_one.py",
  "tests/unit/test_two.py",
  "tests/integration/test_three.py",
];

/** A modified package.json whose `test` script changes from `before` to `after`, at line 7. */
function testScript(before: string, after: string): string {
  const line = (value: string) => `    "test": ${JSON.stringify(value)},`;
  return `${[
    "diff --git a/package.json b/package.json",
    "index 1111111..2222222 100644",
    "--- a/package.json",
    "+++ b/package.json",
    "@@ -7 +7 @@",
    `-${line(before)}`,
    `+${line(after)}`,
  ].join("\n")}\n`;
}

async function ti10(diff: string) {
  const { check } = await import("./text-coverage.js");
  const report = check({
    version: "0.1.0",
    coverage: { text: fixture("test-files-deleted/coverage.info"), format: "lcov" },
    diff: { text: diff },
    repoRoot: REPO_ROOT,
    threshold: 80,
    repoFiles: REPO_FILES,
    testIntegrityMode: { input: "block" },
  });
  expectValidReport(report);
  return report.testIntegrity.signals.filter((signal) => String(signal.id) === "TI10");
}

describe("CORE-621: pytest positionals are normalised", () => {
  it("AC-5: pytest gaining a test file written with ./, ::, :12 or quotes, or a directory with a trailing /, gives one block TI10", async () => {
    const heads = [
      "pytest ./tests/unit/test_one.py",
      "pytest tests/unit/test_one.py::test_adds",
      "pytest tests/unit/test_one.py:12",
      "pytest 'tests/unit/test_one.py'",
      "pytest tests/unit/",
    ];
    for (const after of heads) {
      const signals = await ti10(testScript("pytest", after));
      expect(signals, `${after}: exactly one TI10`).toHaveLength(1);
      expect(signals[0]?.severity, `${after}: severity`).toBe("block");
      expect(signals[0]?.detail, `${after}: detail`).toBe(PATH_PATTERN);
    }
  });
});
