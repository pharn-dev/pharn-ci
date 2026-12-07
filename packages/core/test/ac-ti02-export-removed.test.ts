import { describe, expect, it } from "vitest";
import type { Report, TestIntegritySignal as Signal } from "../src/report.js";
import type { TestSourceFile as SourceFile } from "../src/testSources.js";
import { expectValidReport } from "./schema.js";

// check() is loaded inside each test body: the AC tests are written before the subject-gone rule exists, so nothing
// the build adds may run while the file loads. Every input is written in this file: the module and its test file at
// the merge base and at HEAD, and the unified diff between them, computed here from the two texts. The module texts
// are handed to check() as `subjectSources`, apart from the test files in `testSources`.

const REPO_ROOT = "/home/runner/work/demo/demo";
const SLOW = 30_000;

type Mode = "block" | "warn" | "off";

interface Side {
  module: string;
  test: string;
}

interface Change {
  modulePath: string;
  testPath: string;
  base: Side;
  head: Side;
}

/** The lines of a text that ends with a newline, without the empty string after the last one. */
function linesOf(text: string): string[] {
  const lines = text.split("\n");
  if (lines[lines.length - 1] === "") lines.pop();
  return lines;
}

/** One `diff --git` section for a file modified from `before` to `after`: one hunk over the whole file, with context. */
function fileDiff(path: string, before: string, after: string): string {
  const a = linesOf(before);
  const b = linesOf(after);
  const lcs: number[][] = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0));
  const at = (i: number, j: number) => (lcs[i] as number[])[j] as number;
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) {
      (lcs[i] as number[])[j] = a[i] === b[j] ? at(i + 1, j + 1) + 1 : Math.max(at(i + 1, j), at(i, j + 1));
    }
  }
  const body: string[] = [];
  let i = 0;
  let j = 0;
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && a[i] === b[j]) {
      body.push(` ${a[i]}`);
      i++;
      j++;
    } else if (i < a.length && (j === b.length || at(i + 1, j) >= at(i, j + 1))) {
      body.push(`-${a[i]}`);
      i++;
    } else {
      body.push(`+${b[j]}`);
      j++;
    }
  }
  return [
    `diff --git a/${path} b/${path}`,
    "index 1111111..2222222 100644",
    `--- a/${path}`,
    `+++ b/${path}`,
    `@@ -1,${a.length} +1,${b.length} @@`,
    ...body,
    "",
  ].join("\n");
}

const byPath = (x: SourceFile, y: SourceFile) => (x.path < y.path ? -1 : x.path > y.path ? 1 : 0);

/** check() on one change: the test file in `testSources`, the module in `subjectSources`, both sides read. */
async function runChange(change: Change, mode: Mode): Promise<Report> {
  const { check } = await import("./text-coverage.js");
  const diff = [
    fileDiff(change.modulePath, change.base.module, change.head.module),
    fileDiff(change.testPath, change.base.test, change.head.test),
  ].join("");
  const side = (files: SourceFile[]) => ({ files: [...files].sort(byPath), dropped: [] });
  const input = {
    version: "0.1.0",
    coverage: { text: `SF:${change.modulePath}\nDA:1,1\nDA:2,1\nend_of_record\n`, format: "lcov" as const },
    diff: { text: diff },
    repoRoot: REPO_ROOT,
    threshold: 80,
    repoFiles: [change.modulePath, change.testPath].sort(),
    testSources: {
      base: side([{ path: change.testPath, text: change.base.test }]),
      head: side([{ path: change.testPath, text: change.head.test }]),
    },
    subjectSources: {
      base: side([{ path: change.modulePath, text: change.base.module }]),
      head: side([{ path: change.modulePath, text: change.head.module }]),
    },
    testIntegrityMode: { input: mode },
  };
  const report = check(input);
  expectValidReport(report);
  return report;
}

const ti02Of = (report: Report): Signal[] => report.testIntegrity.signals.filter((s) => String(s.id) === "TI02");
const ti02MessagesOf = (report: Report) => report.messages.filter((m) => String(m.code) === "TEST_INTEGRITY_TI02");

/** The 1-based line of the base test file that opens the test with this exact name. */
function lineOfTest(text: string, name: string): number {
  const index = linesOf(text).findIndex((line) => line.includes(`it(${JSON.stringify(name)}, `));
  if (index < 0) throw new Error(`the test file has no test named ${name}`);
  return index + 1;
}

const TS_MODULE_BASE = [
  "export function add(a: number, b: number): number {",
  "  return a + b;",
  "}",
  "",
  "export function legacyAdd(a: number, b: number): number {",
  "  return a + b;",
  "}",
  "",
].join("\n");

const TS_MODULE_HEAD = ["export function add(a: number, b: number): number {", "  return a + b;", "}", ""].join("\n");

/** A test file importing `imports` from `specifier`, holding the tests given as [name, body line] in `describe("math")`. */
function testFile(imports: string, specifier: string, tests: readonly (readonly [string, string])[]): string {
  const blocks = tests.map(([name, body]) =>
    [`  it(${JSON.stringify(name)}, () => {`, `    ${body}`, "  });"].join("\n"),
  );
  return [
    'import { describe, expect, it } from "vitest";',
    `import { ${imports} } from ${JSON.stringify(specifier)};`,
    "",
    'describe("math", () => {',
    blocks.join("\n\n"),
    "});",
    "",
  ].join("\n");
}

const ADDS = ["adds", "expect(add(1, 2)).toBe(3);"] as const;
const LEGACY_ADDS = ["legacy adds", "expect(legacyAdd(1, 2)).toBe(3);"] as const;

/** The change of AC-1, with the removed test's body and the base imports open to the variants of AC-3 and AC-4. */
function ac1Change(
  options: { removedBody?: string; baseImports?: string; baseModule?: string; headModule?: string } = {},
): Change {
  const removed = [LEGACY_ADDS[0], options.removedBody ?? LEGACY_ADDS[1]] as const;
  return {
    modulePath: "src/math.ts",
    testPath: "src/math.test.ts",
    base: {
      module: options.baseModule ?? TS_MODULE_BASE,
      test: testFile(options.baseImports ?? "add, legacyAdd", "./math", [ADDS, removed]),
    },
    head: {
      module: options.headModule ?? TS_MODULE_HEAD,
      test: testFile("add", "./math", [ADDS]),
    },
  };
}

/** Exactly one TI02, at `info`, on the removed `legacy adds` at its base line. */
function expectOneInfoTi02(report: Report, change: Change): Signal {
  const ti02 = ti02Of(report);
  expect(ti02, "exactly one TI02 signal").toHaveLength(1);
  const signal = ti02[0] as Signal;
  expect(signal.severity).toBe("info");
  expect(signal.path).toBe(change.testPath);
  expect(signal.line).toBe(lineOfTest(change.base.test, "legacy adds"));
  return signal;
}

describe("TI02: a removed test whose export the change also removes is reported at info", () => {
  it(
    "AC-1: legacyAdd removed from src/math.ts together with its test legacy adds gives one TI02 at info with a together with detail, one info TEST_INTEGRITY_TI02 message and a valid report",
    async () => {
      const change = ac1Change();
      expect(change.head.module).not.toContain("legacyAdd");

      const report = await runChange(change, "block");
      const signal = expectOneInfoTi02(report, change);
      expect(signal.detail).toContain("legacy adds");
      expect(signal.detail).toContain("together with");
      expect(signal.detail.length).toBeLessThanOrEqual(300);

      const messages = ti02MessagesOf(report);
      expect(messages, "exactly one TEST_INTEGRITY_TI02 message").toHaveLength(1);
      expect(messages[0]?.level).toBe("info");
    },
    SLOW,
  );

  it(
    "AC-2: the change of AC-1 gives TI02 at info with an info message in modes block and warn, and no TI02 and no message in mode off",
    async () => {
      const change = ac1Change();
      for (const mode of ["block", "warn"] as const) {
        const report = await runChange(change, mode);
        const ti02 = ti02Of(report);
        expect(ti02, `mode ${mode}: exactly one TI02 signal`).toHaveLength(1);
        expect(ti02[0]?.severity, `mode ${mode}: the signal's severity`).toBe("info");
        const messages = ti02MessagesOf(report);
        expect(messages, `mode ${mode}: exactly one TEST_INTEGRITY_TI02 message`).toHaveLength(1);
        expect(messages[0]?.level, `mode ${mode}: the message's level`).toBe("info");
      }
      const off = await runChange(change, "off");
      expect(ti02Of(off), "mode off: no TI02 signal").toHaveLength(0);
      expect(ti02MessagesOf(off), "mode off: no TEST_INTEGRITY_TI02 message").toHaveLength(0);
    },
    SLOW,
  );

  it(
    "AC-3: a removed test that calls legacyAdd and add, which src/math.ts still exports, is still one TI02 at info with an info message",
    async () => {
      const change = ac1Change({ removedBody: "expect(legacyAdd(1, 2)).toBe(add(1, 2));" });
      expect(change.head.module).toContain("export function add");

      const report = await runChange(change, "block");
      expectOneInfoTi02(report, change);
      const messages = ti02MessagesOf(report);
      expect(messages).toHaveLength(1);
      expect(messages[0]?.level).toBe("info");
    },
    SLOW,
  );

  it(
    "AC-4: legacyAdd exported through the list export { add, legacyAdd } at base and gone from export { add } at head gives one TI02 at info",
    async () => {
      const baseModule = [
        "function add(a: number, b: number): number {",
        "  return a + b;",
        "}",
        "",
        "function legacyAdd(a: number, b: number): number {",
        "  return a + b;",
        "}",
        "",
        "export { add, legacyAdd };",
        "",
      ].join("\n");
      const headModule = [
        "function add(a: number, b: number): number {",
        "  return a + b;",
        "}",
        "",
        "export { add };",
        "",
      ].join("\n");
      const change = ac1Change({ baseModule, headModule });

      const report = await runChange(change, "block");
      expectOneInfoTi02(report, change);
    },
    SLOW,
  );

  it(
    "AC-4: legacyAdd exported as a const arrow function at base and gone at head gives one TI02 at info",
    async () => {
      const baseModule = [
        "export function add(a: number, b: number): number {",
        "  return a + b;",
        "}",
        "",
        "export const legacyAdd = (a: number, b: number) => a + b;",
        "",
      ].join("\n");
      const change = ac1Change({ baseModule });

      const report = await runChange(change, "block");
      expectOneInfoTi02(report, change);
    },
    SLOW,
  );

  it(
    "AC-4: legacyAdd imported as oldAdd at base, the removed test calling oldAdd, gives one TI02 at info",
    async () => {
      const change = ac1Change({
        baseImports: "add, legacyAdd as oldAdd",
        removedBody: "expect(oldAdd(1, 2)).toBe(3);",
      });

      const report = await runChange(change, "block");
      expectOneInfoTi02(report, change);
    },
    SLOW,
  );

  it(
    "AC-5: the change of AC-1 in JavaScript, src/math.test.js importing from ./math.js, gives one TI02 at info and one info message",
    async () => {
      const jsBase = [
        "export function add(a, b) {",
        "  return a + b;",
        "}",
        "",
        "export function legacyAdd(a, b) {",
        "  return a + b;",
        "}",
        "",
      ].join("\n");
      const jsHead = ["export function add(a, b) {", "  return a + b;", "}", ""].join("\n");
      const change: Change = {
        modulePath: "src/math.js",
        testPath: "src/math.test.js",
        base: { module: jsBase, test: testFile("add, legacyAdd", "./math.js", [ADDS, LEGACY_ADDS]) },
        head: { module: jsHead, test: testFile("add", "./math.js", [ADDS]) },
      };

      const report = await runChange(change, "block");
      expectOneInfoTi02(report, change);
      const messages = ti02MessagesOf(report);
      expect(messages).toHaveLength(1);
      expect(messages[0]?.level).toBe("info");
    },
    SLOW,
  );

  it(
    "AC-6: removing legacy adds, legacy adds zero and adds negatives gives info for the two legacyAdd tests, block for adds negatives, and an error message",
    async () => {
      const legacyZero = ["legacy adds zero", "expect(legacyAdd(0, 0)).toBe(0);"] as const;
      const negatives = ["adds negatives", "expect(add(-1, -2)).toBe(-3);"] as const;
      const change: Change = {
        modulePath: "src/math.ts",
        testPath: "src/math.test.ts",
        base: {
          module: TS_MODULE_BASE,
          test: testFile("add, legacyAdd", "./math", [ADDS, LEGACY_ADDS, legacyZero, negatives]),
        },
        head: { module: TS_MODULE_HEAD, test: testFile("add", "./math", [ADDS]) },
      };

      const report = await runChange(change, "block");
      const found = ti02Of(report)
        .map((s) => ({ path: s.path, line: s.line, severity: s.severity }))
        .sort((x, y) => (x.line ?? 0) - (y.line ?? 0));
      const at = (name: string) => lineOfTest(change.base.test, name);
      expect(found).toEqual(
        [
          { path: change.testPath, line: at("legacy adds"), severity: "info" },
          { path: change.testPath, line: at("legacy adds zero"), severity: "info" },
          { path: change.testPath, line: at("adds negatives"), severity: "block" },
        ].sort((x, y) => x.line - y.line),
      );
      const messages = ti02MessagesOf(report);
      expect(messages).toHaveLength(1);
      expect(messages[0]?.level).toBe("error");
    },
    SLOW,
  );
});
