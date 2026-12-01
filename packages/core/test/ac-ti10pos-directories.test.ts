import { describe, expect, it } from "vitest";
import { fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";

// CORE-621: directory positionals match tracked test files by whole path segments, over every runner command of the
// value; directories that cover every tracked test file do not narrow. check() is loaded inside the test body, so
// nothing the build adds runs while the file loads.

const REPO_ROOT = "/home/runner/work/demo/demo";
const PATH_PATTERN =
  "A test script now limits the run to the test files matching a path pattern, so the other test files do not run.";
const DIR = "test-integrity/TI10";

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

const lines = (text: string) =>
  text
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line !== "");

async function ti10(diff: string, repoFiles: string[]) {
  const { check } = await import("./text-coverage.js");
  const report = check({
    version: "0.1.0",
    coverage: { text: fixture("test-files-deleted/coverage.info"), format: "lcov" },
    diff: { text: diff },
    repoRoot: REPO_ROOT,
    threshold: 80,
    repoFiles,
    testIntegrityMode: { input: "block" },
  });
  expectValidReport(report);
  return report.testIntegrity.signals.filter((signal) => String(signal.id) === "TI10");
}

describe("CORE-621: directory positionals", () => {
  it("AC-6: directories that hold every tracked test file give nothing; an uncovered directory or a segment-prefix sibling gives one block TI10", async () => {
    const { hasTestBasename } = await import("../src/testFiles.js");

    const wholeDiff = fixture(`${DIR}/pass-whole-root-dir.diff`);
    const wholeFiles = lines(fixture(`${DIR}/pass-whole-root-dir.files.txt`));
    expect(testValues(wholeDiff)).toEqual({ before: "vitest run", after: "vitest run tests" });
    const wholeTests = wholeFiles.filter((path) => hasTestBasename(path));
    expect(wholeTests.length, "pass-whole-root-dir tracks test files").toBeGreaterThan(0);
    for (const path of wholeTests) expect(path.startsWith("tests/"), `${path} sits under tests/`).toBe(true);
    expect(await ti10(wholeDiff, wholeFiles), "pass-whole-root-dir: no TI10").toEqual([]);

    const splitDiff = fixture(`${DIR}/pass-split-dirs.diff`);
    const splitFiles = lines(fixture(`${DIR}/pass-split-dirs.files.txt`));
    expect(testValues(splitDiff)).toEqual({
      before: "vitest run",
      after: "vitest run tests/unit && vitest run tests/integration",
    });
    const splitTests = splitFiles.filter((path) => hasTestBasename(path));
    expect(splitTests.length, "pass-split-dirs tracks test files").toBeGreaterThan(0);
    for (const path of splitTests) {
      expect(/^tests\/(?:unit|integration)\//.test(path), `${path} sits under tests/unit or tests/integration`).toBe(
        true,
      );
    }
    expect(await ti10(splitDiff, splitFiles), "pass-split-dirs: no TI10").toEqual([]);

    const runs: Array<[string, string, string[]]> = [
      ["pass-split-dirs.diff with tests/e2e/c.test.ts", splitDiff, [...splitFiles, "tests/e2e/c.test.ts"]],
      [
        "vitest run tests/unit beside tests/unit-slow",
        testScript("vitest run", "vitest run tests/unit"),
        ["package.json", "tests/unit/a.test.ts", "tests/unit-slow/b.test.ts"],
      ],
    ];
    for (const [label, diff, repoFiles] of runs) {
      const signals = await ti10(diff, repoFiles);
      expect(signals, `${label}: exactly one TI10`).toHaveLength(1);
      expect(signals[0]?.severity, `${label}: severity`).toBe("block");
      expect(signals[0]?.detail, `${label}: detail`).toBe(PATH_PATTERN);
    }
  });
});
