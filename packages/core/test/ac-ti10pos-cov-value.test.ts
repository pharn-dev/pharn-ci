import { describe, expect, it } from "vitest";
import { fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";

// CORE-621: pytest's `--cov` takes the next word as its value unless that word has a test basename. check() is loaded
// inside the test body, so nothing the build adds runs while the file loads.

const REPO_ROOT = "/home/runner/work/demo/demo";
const PATH_PATTERN =
  "A test script now limits the run to the test files matching a path pattern, so the other test files do not run.";
const REPO_FILES = ["package.json", "src/test_a.py", "tests/test_b.py"];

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

/** The removed and the added `"test"` value of a package.json diff, decoded. */
function testValues(diff: string): { before?: string; after?: string } {
  const values: { before?: string; after?: string } = {};
  for (const line of diff.split("\n")) {
    if (line.startsWith("+++") || line.startsWith("---")) continue;
    const script = /^([+-])\s*"test"\s*:\s*("(?:[^"\\]|\\.)*")/.exec(line);
    if (!script) continue;
    values[script[1] === "+" ? "after" : "before"] = JSON.parse(script[2] as string) as string;
  }
  return values;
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

describe("CORE-621: the optional value of --cov", () => {
  it("AC-8: --cov src gives nothing; pytest src and --cov followed by a test file each give one block TI10", async () => {
    const diff = fixture("test-integrity/TI10/pass-cov-value.diff");
    expect(testValues(diff), "pass-cov-value: the test script change").toEqual({
      before: "pytest",
      after: "pytest --cov src",
    });
    expect(await ti10(diff), "pass-cov-value: no TI10").toEqual([]);

    for (const after of ["pytest src", "pytest --cov tests/test_b.py"]) {
      const signals = await ti10(testScript("pytest", after));
      expect(signals, `${after}: exactly one TI10`).toHaveLength(1);
      expect(signals[0]?.severity, `${after}: severity`).toBe("block");
      expect(signals[0]?.detail, `${after}: detail`).toBe(PATH_PATTERN);
    }
  });
});
