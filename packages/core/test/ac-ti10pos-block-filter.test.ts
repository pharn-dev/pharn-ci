import { describe, expect, it } from "vitest";
import { fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";

// CORE-621: TI10 reads a positional test file after the runner as a path filter. check() is loaded inside the test
// body, so nothing the build adds runs while the file loads.

const REPO_ROOT = "/home/runner/work/demo/demo";
const PATH_PATTERN =
  "A test script now limits the run to the test files matching a path pattern, so the other test files do not run.";
const NAME = "test-integrity/TI10/block-positional-filter";

/** The removed and added `"test"` values of a diff, and the head line of the added one. */
function testChange(diff: string): { before: string; after: string; headLine: number } {
  let newLine = 0;
  let before: string | undefined;
  let after: string | undefined;
  let headLine: number | undefined;
  for (const line of diff.split("\n")) {
    const header = /^@@ -\d+(?:,\d+)? \+(\d+)(?:,\d+)? @@/.exec(line);
    if (header) {
      newLine = Number(header[1]);
      continue;
    }
    if (line.startsWith("+++") || line.startsWith("---")) continue;
    const script = /^[+-]\s*"test"\s*:\s*("(?:[^"\\]|\\.)*")/.exec(line);
    if (line.startsWith("+")) {
      if (script && after === undefined) {
        after = JSON.parse(script[1] as string) as string;
        headLine = newLine;
      }
      newLine += 1;
    } else if (line.startsWith("-")) {
      if (script && before === undefined) before = JSON.parse(script[1] as string) as string;
    } else if (line.startsWith(" ")) {
      newLine += 1;
    }
  }
  if (before === undefined || after === undefined || headLine === undefined) {
    throw new Error('the diff holds no removed and added "test" script line');
  }
  return { before, after, headLine };
}

async function ti10(diff: string, repoFiles: string[], mode: "block" | "warn") {
  const { check } = await import("./text-coverage.js");
  const report = check({
    version: "0.1.0",
    coverage: { text: fixture("test-files-deleted/coverage.info"), format: "lcov" },
    diff: { text: diff },
    repoRoot: REPO_ROOT,
    threshold: 80,
    repoFiles,
    testIntegrityMode: { input: mode },
  });
  expectValidReport(report);
  return report.testIntegrity.signals.filter((signal) => String(signal.id) === "TI10");
}

describe("CORE-621: TI10 reads a positional test file as a path filter", () => {
  it("AC-1: vitest run gaining src/one.test.ts gives one TI10 at the script's line, at the mode's level, with the path-pattern sentence", async () => {
    const diff = fixture(`${NAME}.diff`);
    const repoFiles = fixture(`${NAME}.files.txt`)
      .split("\n")
      .map((line) => line.trim())
      .filter((line) => line !== "");
    const change = testChange(diff);
    expect(change.before, "the removed test script").toBe("vitest run");
    expect(change.after, "the added test script").toBe("vitest run src/one.test.ts");
    expect(diff, "the fixture modifies package.json").toMatch(/^\+\+\+ b\/package\.json$/m);
    expect(repoFiles, "tracked files").toContain("src/one.test.ts");
    expect(repoFiles, "tracked files").toContain("src/two.test.ts");

    for (const mode of ["block", "warn"] as const) {
      const signals = await ti10(diff, repoFiles, mode);
      expect(signals, `${mode}: exactly one TI10`).toHaveLength(1);
      expect(signals[0]?.path, `${mode}: path`).toBe("package.json");
      expect(signals[0]?.line, `${mode}: line`).toBe(change.headLine);
      expect(signals[0]?.detail, `${mode}: detail`).toBe(PATH_PATTERN);
      expect(signals[0]?.severity, `${mode}: severity`).toBe(mode);
    }
  });
});
