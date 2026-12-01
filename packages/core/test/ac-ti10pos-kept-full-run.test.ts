import { describe, expect, it } from "vitest";
import { fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";

// CORE-621: a value narrows only when every runner command names tests and together they leave a tracked test file
// unmatched; a kept full run excuses the value. check() is loaded inside the test body, so nothing the build adds runs
// while the file loads.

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

describe("CORE-621: a kept full run and the union of runner commands", () => {
  it("AC-11: a kept full run gives nothing; two named files give nothing until a third tracked test file is left out", async () => {
    const diff = fixture("test-integrity/TI10/pass-kept-full-run.diff");
    expect(testValues(diff), "pass-kept-full-run: the test script change").toEqual({
      before: "vitest run",
      after: "vitest run && vitest run src/extra.test.ts",
    });
    expect(await ti10(diff, ["package.json", "src/a.test.ts"]), "pass-kept-full-run: no TI10").toEqual([]);

    const split = testScript("vitest run", "vitest run src/a.test.ts && vitest run src/extra.test.ts");
    expect(
      await ti10(split, ["package.json", "src/a.test.ts", "src/extra.test.ts"]),
      "both tracked test files named: no TI10",
    ).toEqual([]);

    const signals = await ti10(split, ["package.json", "src/a.test.ts", "src/extra.test.ts", "src/two.test.ts"]);
    expect(signals, "src/two.test.ts left out: exactly one TI10").toHaveLength(1);
    expect(signals[0]?.severity).toBe("block");
    expect(signals[0]?.detail).toBe(PATH_PATTERN);
  });
});
