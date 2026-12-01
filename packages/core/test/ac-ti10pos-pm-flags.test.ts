import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";

// CORE-621: before a package manager's script word, the positional reading skips the workspace flags TI11 knows. The
// flags are read from the text of packages/core/src/signals/ti11.ts, so the reader's copy is held equal to TI11's
// lists. check() and the reader's module are loaded inside the test body, so nothing the build adds runs while the
// file loads.

const REPO_ROOT = "/home/runner/work/demo/demo";
const PATH_PATTERN =
  "A test script now limits the run to the test files matching a path pattern, so the other test files do not run.";
const REPO_FILES = ["package.json", "src/one.test.ts", "src/two.test.ts"];
const TI11_SOURCE = new URL("../src/signals/ti11.ts", import.meta.url);
/** The reader's module, named through a variable: it does not exist before the build, so its type is declared here. */
const POSITIONALS: string = "../src/signals/scriptPositionals.js";
type ReaderFlags = { PM_PLAIN_FLAGS: ReadonlySet<string>; PM_VALUE_FLAGS: ReadonlySet<string> };

/** The quoted members of the `new Set([...])` a `const <name>` declaration of the source builds. */
function setMembers(source: string, name: string): string[] {
  const declaration = new RegExp(`const ${name}\\b[^=]*=\\s*new Set\\(\\[([^\\]]*)\\]`).exec(source);
  expect(declaration, `ti11.ts declares ${name} as a Set`).not.toBeNull();
  return [...(declaration?.[1] ?? "").matchAll(/"([^"]+)"/g)].map((match) => match[1] as string);
}

/** The plain and the value flags of the `PM_FLAGS` regex string of the source. */
function pmFlagsRegex(source: string): { plain: string[]; value: string[] } {
  const declaration = /const PM_FLAGS\b[^=]*=\s*String\.raw`([^`]*)`/.exec(source);
  expect(declaration, "ti11.ts declares PM_FLAGS as a String.raw regex").not.toBeNull();
  const body = declaration?.[1] ?? "";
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
  for (const flag of actual) expect(expected.includes(flag), `${label}: ${flag} is in ti11.ts`).toBe(true);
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
  it("AC-4: every workspace flag of ti11.ts before `test` still reads a positional test file, and the reader's flag lists equal ti11.ts's", async () => {
    const source = readFileSync(TI11_SOURCE, "utf8");
    const plain = setMembers(source, "PM_PLAIN_FLAGS");
    const regex = pmFlagsRegex(source);
    const value = regex.value;
    expect(plain, "plain flags").toEqual(expect.arrayContaining(["-ws", "--workspaces", "--if-present"]));
    expect(new Set(regex.plain), "PM_FLAGS plain flags equal PM_PLAIN_FLAGS").toEqual(new Set(plain));
    expect(new Set(setMembers(source, "PM_VALUE_FLAGS")), "PM_FLAGS value flags equal PM_VALUE_FLAGS").toEqual(
      new Set(value),
    );

    const { PM_PLAIN_FLAGS, PM_VALUE_FLAGS } = (await import(POSITIONALS)) as ReaderFlags;
    expect(PM_PLAIN_FLAGS, "scriptPositionals.ts exports PM_PLAIN_FLAGS").toBeInstanceOf(Set);
    expect(PM_VALUE_FLAGS, "scriptPositionals.ts exports PM_VALUE_FLAGS").toBeInstanceOf(Set);
    expectSameSet(PM_PLAIN_FLAGS, plain, "PM_PLAIN_FLAGS of scriptPositionals.ts");
    expectSameSet(PM_VALUE_FLAGS, value, "PM_VALUE_FLAGS of scriptPositionals.ts");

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
