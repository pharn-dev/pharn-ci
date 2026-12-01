import { describe, expect, it } from "vitest";
import { fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";

// CORE-621: every runner word the SPEC lists reads a positional test file as a path filter. check() is loaded inside
// the test body, so nothing the build adds runs while the file loads.

const REPO_ROOT = "/home/runner/work/demo/demo";
const PATH_PATTERN =
  "A test script now limits the run to the test files matching a path pattern, so the other test files do not run.";
const REPO_FILES = ["package.json", "test/one.spec.js", "test/two.spec.js"];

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

describe("CORE-621: the runner words of the positional reading", () => {
  it("AC-3: mocha, node --test, a jest path, playwright test, vitest run --coverage and package-manager test scripts each give one block TI10 for a positional test file", async () => {
    const pairs: Array<[string, string]> = [
      ["mocha", "mocha test/one.spec.js"],
      ["node --test", "node --test test/one.spec.js"],
      ["./node_modules/.bin/jest", "./node_modules/.bin/jest test/one.spec.js"],
      ["playwright test", "playwright test test/one.spec.js"],
      ["vitest run --coverage", "vitest run --coverage test/one.spec.js"],
      ["npm run test:unit", "npm run test:unit -- test/one.spec.js"],
      ["pnpm test:unit", "pnpm test:unit test/one.spec.js"],
    ];
    for (const [before, after] of pairs) {
      const signals = await ti10(testScript(before, after));
      const label = `${before} -> ${after}`;
      expect(signals, `${label}: exactly one TI10`).toHaveLength(1);
      expect(signals[0]?.severity, `${label}: severity`).toBe("block");
      expect(signals[0]?.detail, `${label}: detail`).toBe(PATH_PATTERN);
    }
  });
});
