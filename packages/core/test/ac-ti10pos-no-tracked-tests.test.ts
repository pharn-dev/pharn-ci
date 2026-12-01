import { describe, expect, it } from "vitest";
import { fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";

// CORE-621: with no tracked test file, a positional with a test basename narrows and a directory positional does not.
// check() is loaded inside the test body, so nothing the build adds runs while the file loads.

const REPO_ROOT = "/home/runner/work/demo/demo";
const PATH_PATTERN =
  "A test script now limits the run to the test files matching a path pattern, so the other test files do not run.";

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

describe("CORE-621: no tracked test file", () => {
  it("AC-14: a test-file positional gives one block TI10 with no tracked test file; a directory positional gives none", async () => {
    const named = testScript("vitest run", "vitest run src/one.test.ts");
    for (const repoFiles of [[], ["package.json"]]) {
      const signals = await ti10(named, repoFiles);
      const label = `tracked files ${JSON.stringify(repoFiles)}`;
      expect(signals, `${label}: exactly one TI10`).toHaveLength(1);
      expect(signals[0]?.severity, `${label}: severity`).toBe("block");
      expect(signals[0]?.detail, `${label}: detail`).toBe(PATH_PATTERN);
    }

    expect(await ti10(testScript("jest", "jest src/cart"), []), "jest src/cart with no tracked file: no TI10").toEqual(
      [],
    );
  });
});
