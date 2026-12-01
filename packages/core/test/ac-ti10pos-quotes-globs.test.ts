import { describe, expect, it } from "vitest";
import { fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";

// CORE-621: a glob positional is neither a filter nor a test file, a quoted run of characters is one word (so a quoted
// flag value is consumed whole), and surrounding quotes are stripped from a positional. check() is loaded inside the
// test body, so nothing the build adds runs while the file loads.

const REPO_ROOT = "/home/runner/work/demo/demo";
const PATH_PATTERN =
  "A test script now limits the run to the test files matching a path pattern, so the other test files do not run.";
const REPO_FILES = ["package.json", "src/one.test.ts", "src/two.test.ts"];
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

/** The script values of a package.json diff: each removed and each added `"key": "value"` line, decoded. */
function scriptValues(diff: string): { removed: Map<string, string>; added: Map<string, string> } {
  const removed = new Map<string, string>();
  const added = new Map<string, string>();
  for (const line of diff.split("\n")) {
    if (line.startsWith("+++") || line.startsWith("---")) continue;
    const script = /^([+-])\s*("(?:[^"\\]|\\.)*")\s*:\s*("(?:[^"\\]|\\.)*")/.exec(line);
    if (!script) continue;
    const side = script[1] === "+" ? added : removed;
    side.set(JSON.parse(script[2] as string) as string, JSON.parse(script[3] as string) as string);
  }
  return { removed, added };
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

describe("CORE-621: quotes and globs in the positional reading", () => {
  it('AC-13: globs and quoted name-filter values give nothing; mocha "src/one.test.ts" gives one block TI10', async () => {
    const globs: Array<[string, string, string]> = [
      ["pass-mocha-glob", "mocha", "mocha 'test/**/*.spec.js'"],
      ["pass-node-test-glob", "node --test", 'node --test "**/*.test.ts"'],
    ];
    for (const [name, before, after] of globs) {
      const diff = fixture(`${DIR}/${name}.diff`);
      const { removed, added } = scriptValues(diff);
      expect(removed.get("test"), `${name}: the removed test script`).toBe(before);
      expect(added.get("test"), `${name}: the added test script`).toBe(after);
      expect(await ti10(diff), `${name}: no TI10`).toEqual([]);
    }

    const quoted = fixture(`${DIR}/pass-quoted-name-filter.diff`);
    const { removed, added } = scriptValues(quoted);
    expect(removed.size, "pass-quoted-name-filter changes three scripts").toBe(3);
    expect([...removed.keys()].sort(), "the same keys on both sides").toEqual([...added.keys()].sort());
    for (const key of removed.keys()) expect(key.startsWith("test"), `${key} is a test script`).toBe(true);
    expect(new Set(removed.values())).toEqual(new Set(["pytest -k slow", "mocha -g adds", "jest -t adds"]));
    expect(new Set(added.values())).toEqual(
      new Set(['pytest -k "not slow"', 'mocha -g "adds two"', 'jest -t "adds two"']),
    );
    expect(await ti10(quoted), "pass-quoted-name-filter: no TI10").toEqual([]);

    const quiet: Array<[string, string]> = [
      ["vitest run", "vitest run 'src/one*.test.ts'"],
      ["mocha", 'mocha -g "adds src/one.test.ts now"'],
    ];
    for (const [before, after] of quiet) {
      expect(await ti10(testScript(before, after)), `${after}: no TI10`).toEqual([]);
    }

    const signals = await ti10(testScript("mocha", 'mocha "src/one.test.ts"'));
    expect(signals, 'mocha "src/one.test.ts": exactly one TI10').toHaveLength(1);
    expect(signals[0]?.severity).toBe("block");
    expect(signals[0]?.detail).toBe(PATH_PATTERN);
  });
});
