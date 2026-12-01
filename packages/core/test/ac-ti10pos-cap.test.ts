import { describe, expect, it } from "vitest";
import { fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";

// CORE-621: at most 16 positionals are judged per value; a value with more narrows. check() is loaded inside the test
// body, so nothing the build adds runs while the file loads.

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

const testFiles = (count: number) =>
  Array.from({ length: count }, (_, index) => `src/t${String(index + 1).padStart(2, "0")}.test.ts`);

describe("CORE-621: the cap of 16 positionals", () => {
  it("AC-15: sixteen positionals naming every tracked test give nothing; seventeen give one block TI10", async () => {
    const sixteen = testFiles(16);
    expect(sixteen[15]).toBe("src/t16.test.ts");
    expect(
      await ti10(testScript("vitest run", `vitest run ${sixteen.join(" ")}`), sixteen),
      "sixteen named, sixteen tracked: no TI10",
    ).toEqual([]);

    const seventeen = testFiles(17);
    const signals = await ti10(testScript("vitest run", `vitest run ${seventeen.join(" ")}`), seventeen);
    expect(signals, "seventeen named, seventeen tracked: exactly one TI10").toHaveLength(1);
    expect(signals[0]?.severity).toBe("block");
    expect(signals[0]?.detail).toBe(PATH_PATTERN);
  });
});
