import { describe, expect, it } from "vitest";
import { fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";

// CORE-621: on the scripts-object reading (both package.json texts in the test sources), only a test key with a base
// value is read for positionals, so a new script key gives nothing. check() is loaded inside the test body, so nothing
// the build adds runs while the file loads.

const REPO_ROOT = "/home/runner/work/demo/demo";
const PATH_PATTERN =
  "A test script now limits the run to the test files matching a path pattern, so the other test files do not run.";
const REPO_FILES = ["package.json", "src/one.test.ts", "src/two.test.ts"];
const PATH = "package.json";

const BASE = `${JSON.stringify({ name: "a", scripts: { test: "vitest run" } }, null, 2)}\n`;
const HEAD = `${JSON.stringify(
  { name: "a", scripts: { test: "vitest run src/one.test.ts", "test:one": "vitest run src/one.test.ts" } },
  null,
  2,
)}\n`;

/** The 1-based line of the head text that holds the script `key`. */
function lineOf(text: string, key: string): number {
  const index = text.split("\n").findIndex((line) => line.trimStart().startsWith(`${JSON.stringify(key)}:`));
  if (index < 0) throw new Error(`the head text has no ${key} line`);
  return index + 1;
}

describe("CORE-621: a new script key gives no positional finding (scripts objects)", () => {
  it("AC-10: test gaining a test file gives one block TI10 at its head line, and the new test:one gives none", async () => {
    const baseLines = BASE.replace(/\n$/, "").split("\n");
    const headLines = HEAD.replace(/\n$/, "").split("\n");
    const testLine = lineOf(HEAD, "test");
    const testOneLine = lineOf(HEAD, "test:one");
    expect(baseLines[testLine - 1]?.trim(), "the base test line").toBe('"test": "vitest run"');
    expect(testOneLine, "test:one follows test").toBe(testLine + 1);
    const diff = `${[
      `diff --git a/${PATH} b/${PATH}`,
      "index 1111111..2222222 100644",
      `--- a/${PATH}`,
      `+++ b/${PATH}`,
      `@@ -${testLine} +${testLine},2 @@`,
      `-${baseLines[testLine - 1]}`,
      `+${headLines[testLine - 1]}`,
      `+${headLines[testOneLine - 1]}`,
    ].join("\n")}\n`;
    JSON.parse(BASE);
    JSON.parse(HEAD);

    const { check } = await import("./text-coverage.js");
    const report = check({
      version: "0.1.0",
      coverage: { text: fixture("test-files-deleted/coverage.info"), format: "lcov" },
      diff: { text: diff },
      repoRoot: REPO_ROOT,
      threshold: 80,
      repoFiles: REPO_FILES,
      testIntegrityMode: { input: "block" },
      testSources: {
        base: { files: [{ path: PATH, text: BASE }], dropped: [] },
        head: { files: [{ path: PATH, text: HEAD }], dropped: [] },
      },
    });
    expectValidReport(report);
    const signals = report.testIntegrity.signals.filter((signal) => String(signal.id) === "TI10");
    expect(signals, "exactly one TI10").toHaveLength(1);
    expect(signals[0]?.severity).toBe("block");
    expect(signals[0]?.detail).toBe(PATH_PATTERN);
    expect(signals[0]?.line, "at the test line").toBe(testLine);
    expect(
      signals.filter((signal) => signal.line === testOneLine),
      "none at the test:one line",
    ).toEqual([]);
  });
});
