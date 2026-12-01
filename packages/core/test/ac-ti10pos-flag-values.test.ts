import { describe, expect, it } from "vitest";
import { fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";

// CORE-621: a flag, a flag's value and a vitest subcommand are never positionals; only a bare positional that names
// tests narrows. check() is loaded inside the test body, so nothing the build adds runs while the file loads.

const REPO_ROOT = "/home/runner/work/demo/demo";
const PATH_PATTERN =
  "A test script now limits the run to the test files matching a path pattern, so the other test files do not run.";
const DIR = "test-integrity/TI10";
const CART_FILES = ["package.json", "src/cart/cart.test.ts", "src/other/other.test.ts"];

/** Value flags after which `src/cart` is a value, not a positional, and that weaken nothing on their own. */
const VALUE_FLAGS = [
  "-c",
  "--config",
  "-r",
  "--root",
  "--dir",
  "--rootDir",
  "--roots",
  "--rootdir",
  "--project",
  "--outputFile",
  "--coverageDirectory",
  "--coverage.reportsDirectory",
  "--reporter",
  "--reporters",
  "--junitxml",
  "--require",
  "--import",
  "--ignore",
  "--cwd",
  "-k",
  "-m",
  "-g",
  "--grep",
];
/** Value flags that may give another TI10 kind, never the path-pattern sentence for their value. */
const FILTER_FLAGS = ["-t", "--testNamePattern", "--exclude", "--testPathIgnorePatterns"];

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

describe("CORE-621: flags and flag values are not positionals", () => {
  it("AC-7: --coverage, a value flag's value and the run subcommand give no path filter; vitest run src/cart gives one block TI10", async () => {
    const fixtures: Array<[string, string, string]> = [
      ["pass-coverage-flag", "vitest run", "vitest run --coverage"],
      ["pass-reporter-value", "jest", "jest --reporters default"],
      ["pass-config-flag", "vitest run", "vitest run --config vitest.ci.ts"],
      ["pass-run-subcommand", "vitest", "vitest run"],
    ];
    for (const [name, before, after] of fixtures) {
      const diff = fixture(`${DIR}/${name}.diff`);
      expect(testValues(diff), `${name}: the test script change`).toEqual({ before, after });
      expect(await ti10(diff, ["package.json", "src/a.test.ts"]), `${name}: no TI10`).toEqual([]);
    }

    for (const flag of VALUE_FLAGS) {
      const after = `vitest run ${flag} src/cart`;
      expect(await ti10(testScript("vitest run", after), CART_FILES), `${after}: no TI10`).toEqual([]);
    }

    const filterHeads = [
      ...FILTER_FLAGS.map((flag) => `vitest run ${flag} src/cart`),
      "vitest run --exclude=src/cart",
      "vitest run --testPathIgnorePatterns=src/cart",
    ];
    for (const after of filterHeads) {
      const signals = await ti10(testScript("vitest run", after), CART_FILES);
      const pathPattern = signals.filter((signal) => signal.detail === PATH_PATTERN);
      expect(pathPattern, `${after}: no TI10 with the path-pattern sentence`).toEqual([]);
    }

    const signals = await ti10(testScript("vitest run", "vitest run src/cart"), CART_FILES);
    expect(signals, "vitest run src/cart: exactly one TI10").toHaveLength(1);
    expect(signals[0]?.severity, "vitest run src/cart: severity").toBe("block");
    expect(signals[0]?.detail, "vitest run src/cart: detail").toBe(PATH_PATTERN);
  });
});
