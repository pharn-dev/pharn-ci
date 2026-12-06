import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";

// CORE-621: before a package manager's script word, the positional reading skips the workspace flags TI11 knows. Since
// CORE-400 follow-up 2 the reader and TI11 read one list, packages/core/src/signals/packageManagerFlags.ts: the test
// holds that list's regex form equal to its sets, checks that ti11.ts, ti11Keys.ts and scriptPositionals.ts keep no
// copy of their own, and runs every flag of the list through TI10. check() and the shared module are loaded inside the
// test body, so nothing the build adds runs while the file loads.

const REPO_ROOT = "/home/runner/work/demo/demo";
const PATH_PATTERN =
  "A test script now limits the run to the test files matching a path pattern, so the other test files do not run.";
const REPO_FILES = ["package.json", "src/one.test.ts", "src/two.test.ts"];
const SIGNALS = new URL("../src/signals/", import.meta.url);
/** The files that read the workspace flags: none of them may hold a copy of the list. */
const READERS = ["ti11.ts", "ti11Keys.ts", "scriptPositionals.ts"] as const;
/** The shared list's module, named through a variable, so its type is declared here. */
const SHARED: string = "../src/signals/packageManagerFlags.js";
type SharedFlags = { PM_FLAGS: string; PM_PLAIN_FLAGS: ReadonlySet<string>; PM_VALUE_FLAGS: ReadonlySet<string> };

/** The plain and the value flags of the `PM_FLAGS` regex string. */
function pmFlagsRegex(body: string): { plain: string[]; value: string[] } {
  const plainPart = /\(\?:\\s\+\(\?:((?:-{1,2}[A-Za-z-]+\|)+)\(\?:/.exec(body);
  const valuePart = /\(\?:((?:-{1,2}[A-Za-z-]+\|)*-{1,2}[A-Za-z-]+)\)\(\?:=\|/.exec(body);
  expect(plainPart, "PM_FLAGS holds a list of plain flags").not.toBeNull();
  expect(valuePart, "PM_FLAGS holds a list of value flags").not.toBeNull();
  return {
    plain: (plainPart?.[1] ?? "").split("|").filter((flag) => flag !== ""),
    value: (valuePart?.[1] ?? "").split("|"),
  };
}

function expectSameSet(actual: ReadonlySet<string>, expected: readonly string[], label: string): void {
  expect(actual.size, `${label}: size`).toBe(new Set(expected).size);
  for (const flag of expected) expect(actual.has(flag), `${label}: holds ${flag}`).toBe(true);
  for (const flag of actual) expect(expected.includes(flag), `${label}: ${flag} is in the shared list`).toBe(true);
}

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

describe("CORE-621: package-manager workspace flags before the script word", () => {
  it("AC-4: every workspace flag of the shared list before `test` still reads a positional test file, and TI11 and the reader keep no copy of the list", async () => {
    const { PM_FLAGS, PM_PLAIN_FLAGS, PM_VALUE_FLAGS } = (await import(SHARED)) as SharedFlags;
    expect(PM_PLAIN_FLAGS, "packageManagerFlags.ts exports PM_PLAIN_FLAGS").toBeInstanceOf(Set);
    expect(PM_VALUE_FLAGS, "packageManagerFlags.ts exports PM_VALUE_FLAGS").toBeInstanceOf(Set);
    const plain = [...PM_PLAIN_FLAGS];
    const value = [...PM_VALUE_FLAGS];
    const regex = pmFlagsRegex(PM_FLAGS);
    expect(plain, "plain flags").toEqual(expect.arrayContaining(["-ws", "--workspaces", "--if-present"]));
    expectSameSet(new Set(regex.plain), plain, "PM_FLAGS plain flags");
    expectSameSet(new Set(regex.value), value, "PM_FLAGS value flags");

    for (const file of READERS) {
      const source = readFileSync(new URL(file, SIGNALS), "utf8");
      for (const flag of ["--workspace-root", "--if-present", "--workspaces", "--prefix", "--filter", "--workspace"]) {
        expect(source, `${file} quotes no ${flag} of its own`).not.toContain(`"${flag}"`);
        expect(source, `${file} holds no regex alternation with ${flag}`).not.toContain(`${flag}|`);
      }
    }
    for (const file of ["ti11Keys.ts", "scriptPositionals.ts"]) {
      const source = readFileSync(new URL(file, SIGNALS), "utf8");
      expect(source, `${file} imports the shared list`).toContain('from "./packageManagerFlags.js"');
    }

    const cases = [...plain.map((flag) => `npm ${flag} test`), ...value.map((flag) => `npm ${flag} core test`)];
    for (const before of cases) {
      const after = `${before} src/one.test.ts`;
      const signals = await ti10(testScript(before, after));
      expect(signals, `${after}: exactly one TI10`).toHaveLength(1);
      expect(signals[0]?.severity, `${after}: severity`).toBe("block");
      expect(signals[0]?.detail, `${after}: detail`).toBe(PATH_PATTERN);
    }
  });
});
