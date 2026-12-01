import { describe, expect, it } from "vitest";
import { fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";

// CORE-621: a key whose base value already had a path filter, by a positional or by a flag, gives no path-filter
// finding. check() is loaded inside the test body, so nothing the build adds runs while the file loads.

const REPO_ROOT = "/home/runner/work/demo/demo";
const PATH_PATTERN =
  "A test script now limits the run to the test files matching a path pattern, so the other test files do not run.";
const REPO_FILES = ["package.json", "src/one.test.ts", "src/two.test.ts", "src/three.test.ts"];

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

describe("CORE-621: the base excuse", () => {
  it("AC-12: a base that already had a path filter gives nothing; vitest run --coverage gaining a test file gives one block TI10", async () => {
    const excused: Array<[string, string]> = [
      ["vitest run src/one.test.ts", "vitest run src/two.test.ts"],
      ["jest --testPathPattern=src/one", "jest src/two.test.ts"],
    ];
    for (const [before, after] of excused) {
      expect(await ti10(testScript(before, after)), `${before} -> ${after}: no TI10`).toEqual([]);
    }

    const signals = await ti10(testScript("vitest run --coverage", "vitest run --coverage src/two.test.ts"));
    expect(signals, "vitest run --coverage gaining a test file: exactly one TI10").toHaveLength(1);
    expect(signals[0]?.severity).toBe("block");
    expect(signals[0]?.detail).toBe(PATH_PATTERN);
  });
});
