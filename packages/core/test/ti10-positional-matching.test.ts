import { describe, expect, it } from "vitest";
import { fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";

// CORE-621 review: a positional matches every tracked test file that ends with it at whole segments, because a runner
// filters by part of the path (`vitest run one.test.ts` runs every `one.test.ts`) and a nested package's script names
// paths from its own directory. check() is loaded inside the test body, so nothing the build adds runs while the file
// loads.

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

describe("CORE-621: positionals match tracked test files by path suffix", () => {
  it("a bare file name that every tracked test file ends with gives nothing", async () => {
    const diff = fixture(`${DIR}/pass-bare-basename.diff`);
    const repoFiles = lines(fixture(`${DIR}/pass-bare-basename.files.txt`));
    expect(repoFiles).toEqual(["package.json", "src/one.test.ts", "other/one.test.ts"]);
    expect(await ti10(diff, repoFiles)).toEqual([]);
  });

  it("paths that cover every test file from a nested package's directory give nothing", async () => {
    const diff = testScript("pytest", "pytest tests/test_one.py tests/test_two.py");
    const repoFiles = ["package.json", "packages/api/tests/test_one.py", "packages/api/tests/test_two.py"];
    expect(await ti10(diff, repoFiles)).toEqual([]);
  });

  it("a name or suffix that leaves a tracked test file out still gives one block TI10", async () => {
    const runs: Array<[string, string[]]> = [
      ["vitest run one.test.ts", ["package.json", "src/one.test.ts", "src/two.test.ts"]],
      ["vitest run src/one.test.ts", ["package.json", "src/one.test.ts", "lib/src/one.test.ts", "src/two.test.ts"]],
      ["vitest run ne.test.ts", ["package.json", "src/one.test.ts", "src/ne.test.ts"]],
    ];
    for (const [after, repoFiles] of runs) {
      const signals = await ti10(testScript("vitest run", after), repoFiles);
      expect(signals, `${after}: exactly one TI10`).toHaveLength(1);
      expect(signals[0]?.severity, `${after}: severity`).toBe("block");
      expect(signals[0]?.detail, `${after}: detail`).toBe(PATH_PATTERN);
    }
  });
});
