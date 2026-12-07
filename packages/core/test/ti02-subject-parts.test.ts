import { describe, expect, it } from "vitest";
import type { DiffFile } from "../src/diff/unified.js";
import type { Report } from "../src/report.js";
import { exportsName, stillOffersName } from "../src/signals/moduleExports.js";
import { answersWithEnoughRows, type FreshTest } from "../src/signals/sameGroupRules.js";
import { calledNames, testCallIndex } from "../src/signals/subjectCalls.js";
import { bindingCounts, importedNames, relativeNamedImports } from "../src/signals/subjectImports.js";
import { selectSubjectSourcePaths } from "../src/subjectSources.js";
import { indexTestFile } from "../src/testIndex/indexTestFile.js";
import { parseTestFile } from "../src/testIndex/parse.js";
import type { TestBlock } from "../src/testIndex/types.js";
import { expectValidReport } from "./schema.js";
import { check } from "./text-coverage.js";

// The parts of TI02's subject-gone rule (CORE-413) one by one: the selector of the source modules node-io reads, the
// readers of the test file and of the module, and the row rule's filter of the `.each` answers. The shadow-guard forms
// and the `export default function` base each run as the change of AC-1 with one difference, and stay at block.

function parse(text: string, kind: "ts" | "js" = "ts") {
  const parsed = parseTestFile(kind, text);
  if (!parsed.ok || parsed.syntaxErrors !== 0) throw new Error("the snippet does not parse cleanly");
  return parsed.sourceFile;
}

const entry = (path: string, status: DiffFile["status"], extra: Partial<DiffFile> = {}): DiffFile => ({
  path,
  oldPath: path,
  status,
  addedLines: [],
  ...extra,
});

describe("selectSubjectSourcePaths", () => {
  const test = entry("src/math.test.ts", "modified", { removedCount: 3 });

  it("selects the modified JS/TS source modules with a removed line beside a JS/TS test file that loses a line", () => {
    const diff = [
      test,
      entry("src/math.ts", "modified", { removedCount: 1 }),
      entry("src/b.js", "modified", { removedCount: 2 }),
      entry("src/added.ts", "added"),
      entry("src/gone.ts", "deleted", { removedCount: 4 }),
      entry("src/new.ts", "renamed", { oldPath: "src/old.ts", removedCount: 1 }),
      entry("src/only-added.ts", "modified", { addedLines: [3] }),
      entry("src/types.d.ts", "modified", { removedCount: 1 }),
      entry("src/image.ts", "modified", { removedCount: 1, binary: true }),
      entry("vitest.config.ts", "modified", { removedCount: 1 }),
      entry("src/other.test.ts", "modified", { removedCount: 1 }),
      entry("lib/tool.py", "modified", { removedCount: 1 }),
    ];
    expect(selectSubjectSourcePaths(diff)).toEqual({
      base: ["src/b.js", "src/math.ts"],
      head: ["src/b.js", "src/math.ts"],
    });
  });

  it("selects nothing without a modified JS/TS test file that loses a line: renamed, only added, or Python", () => {
    const module = entry("src/math.ts", "modified", { removedCount: 1 });
    const renamed = entry("src/math.spec.ts", "renamed", { oldPath: "src/math.test.ts", removedCount: 2 });
    const onlyAdded = entry("src/math.test.ts", "modified", { addedLines: [4] });
    const python = entry("tests/test_math.py", "modified", { removedCount: 2 });
    for (const other of [renamed, onlyAdded, python]) {
      expect(selectSubjectSourcePaths([other, module])).toEqual({ base: [], head: [] });
    }
  });
});

describe("the test-file readers", () => {
  it("relativeNamedImports reads { N } and { N as L } from relative specifiers only", () => {
    const file = parse(
      [
        'import { describe } from "vitest";',
        'import { add, legacyAdd as oldAdd, type Shape } from "./math";',
        'import type { Kind } from "./kind";',
        'import def, { sub } from "../ops";',
        'import * as ns from "./ns";',
        'import { default as dflt } from "./d";',
        'import { pkg } from "some-package";',
      ].join("\n"),
    );
    expect(Object.fromEntries(relativeNamedImports(file))).toEqual({
      add: { imported: "add", specifier: "./math" },
      oldAdd: { imported: "legacyAdd", specifier: "./math" },
      sub: { imported: "sub", specifier: "../ops" },
    });
  });

  it("importedNames reads every import form and a top-level require", () => {
    const file = parse(
      [
        'import a, { b as c } from "./x";',
        'import * as d from "./y";',
        'import e = require("./z");',
        'const { f, g: h } = require("./w");',
        'const i = require("./v").i;',
        "const j = 1;",
      ].join("\n"),
    );
    expect([...importedNames(file)].sort()).toEqual(["a", "b", "c", "d", "e", "f", "h", "i"]);
  });

  it("bindingCounts counts every binding of a name, in any scope", () => {
    const file = parse(
      [
        'import { x } from "./m";',
        "function helper(x: number) { return x; }",
        "try { helper(1); } catch (x) { void x; }",
        "const { y, z: [x2] } = { y: 1, z: [2] };",
        "class K {}",
        "function x3() {}",
      ].join("\n"),
    );
    const counts = bindingCounts(file);
    expect(counts?.get("x")).toBe(3);
    expect(counts?.get("y")).toBe(1);
    expect(counts?.get("x2")).toBe(1);
    expect(counts?.get("K")).toBe(1);
    expect(counts?.get("helper")).toBe(1);
  });

  it("calledNames reads the identifier callees of the located test, not new or member calls", () => {
    const text = [
      'import { it, expect } from "vitest";',
      'it("one", async () => {',
      "  expect(a(1)).toBe(await b());",
      "  new C();",
      "  obj.d();",
      "  void e;",
      "});",
      'it("two", () => { f(); });',
    ].join("\n");
    const file = parse(text);
    const index = testCallIndex(file);
    if (index === null) throw new Error("no index");
    const indexed = indexTestFile("a.test.ts", text);
    if (!indexed.parsed) throw new Error("not indexed");
    const one = indexed.tests.find((block) => block.name === "one") as TestBlock;
    expect([...(calledNames(index, one) ?? [])].sort()).toEqual(["a", "b", "expect"]);
    expect(calledNames(index, { ...one, name: "other" })).toBeNull();
  });
});

describe("the module readers", () => {
  it("exportsName reads an exported function, class, const and a local export list, and not export default function", () => {
    expect(exportsName(parse("export function n() {}"), "n")).toBe(true);
    expect(exportsName(parse("export class n {}"), "n")).toBe(true);
    expect(exportsName(parse("export const n = () => 1;"), "n")).toBe(true);
    expect(exportsName(parse("function m() {}\nexport { m as n };"), "n")).toBe(true);
    expect(exportsName(parse("export default function n() {}"), "n")).toBe(false);
    expect(exportsName(parse('export { n } from "./x";'), "n")).toBe(false);
    expect(exportsName(parse("function n() {}"), "n")).toBe(false);
    expect(exportsName(parse("function n() {}\nexport type { n };"), "n")).toBe(false);
  });

  it("stillOffersName sees every declaration, export, re-export, export star, export = and CommonJS export", () => {
    const offers = [
      "function n() {}",
      "const { n } = o;",
      "enum n { A }",
      "interface n {}",
      "type n = 1;",
      'import { n } from "./x";',
      "export { m as n };",
      'export { n } from "./x";',
      'export * from "./x";',
      'export * as ns from "./x";',
      "export default n;",
      "export = m;",
      "module.exports = { m };",
      "exports.m = m;",
      "module.exports.m = m;",
    ];
    for (const text of offers) expect(stillOffersName(parse(text), "n"), text).toBe(true);
    for (const text of ["export function m() {}", "export default m;", "const m = 1;"]) {
      expect(stillOffersName(parse(text), "n"), text).toBe(false);
    }
  });
});

describe("answersWithEnoughRows", () => {
  const block = (name: string, tableRows?: number): TestBlock => ({
    kind: "test",
    name,
    nameDynamic: false,
    path: [name],
    line: 1,
    endLine: 1,
    modifiers: ["each"],
    body: "",
    bodyHash: "00000000",
    assertionCount: 1,
    assertions: [],
    guards: [],
    ...(tableRows === undefined ? {} : { tableRows }),
  });
  const fresh = (tableRows?: number): FreshTest => ({ block: block("t", tableRows), used: false });

  it("keeps the answers of a parametrized test only when its rows are at least the candidates it answers", () => {
    const two = fresh(2);
    const one = fresh(1);
    const none = fresh();
    const answers = [
      { candidate: block("a"), fresh: two },
      { candidate: block("b"), fresh: one },
      { candidate: block("c"), fresh: two },
      { candidate: block("d"), fresh: one },
      { candidate: block("e"), fresh: none },
    ];
    expect(answersWithEnoughRows(answers).map((answer) => answer.candidate.name)).toEqual(["a", "c"]);
  });
});

// The change of AC-1 with one difference each: a base form that must leave the removed test at block.
const MODULE_BASE = [
  "export function add(a: number, b: number): number {",
  "  return a + b;",
  "}",
  "",
  "export function legacyAdd(a: number, b: number): number {",
  "  return a + b;",
  "}",
  "",
].join("\n");
const MODULE_HEAD = ["export function add(a: number, b: number): number {", "  return a + b;", "}", ""].join("\n");

function testFile(imports: string, before: string[], tests: string[][]): string {
  return [
    'import { describe, expect, it } from "vitest";',
    `import { ${imports} } from "./math";`,
    "",
    ...before,
    'describe("math", () => {',
    ...tests.flatMap(([name, body]) => [`  it(${JSON.stringify(name)}, () => {`, `    ${body}`, "  });"]),
    "});",
    "",
  ].join("\n");
}

const ADDS = ["adds", "expect(add(1, 2)).toBe(3);"];
const LEGACY = ["legacy adds", "expect(legacyAdd(1, 2)).toBe(3);"];

function diffOf(path: string, before: string, after: string): string {
  const a = before.split("\n").slice(0, -1);
  const b = after.split("\n").slice(0, -1);
  return [
    `diff --git a/${path} b/${path}`,
    "index 1111111..2222222 100644",
    `--- a/${path}`,
    `+++ b/${path}`,
    `@@ -1,${a.length} +1,${b.length} @@`,
    ...a.map((line) => `-${line}`),
    ...b.map((line) => `+${line}`),
    "",
  ].join("\n");
}

function runAc1(options: { baseTest: string; baseModule?: string }): Report {
  const baseModule = options.baseModule ?? MODULE_BASE;
  const headTest = testFile("add", [], [ADDS]);
  const side = (module: string, test: string) => ({
    tests: { files: [{ path: "src/math.test.ts", text: test }], dropped: [] },
    subjects: { files: [{ path: "src/math.ts", text: module }], dropped: [] },
  });
  const base = side(baseModule, options.baseTest);
  const head = side(MODULE_HEAD, headTest);
  const report = check({
    version: "0.1.0",
    coverage: { text: "SF:src/math.ts\nDA:1,1\nend_of_record\n", format: "lcov" },
    diff: {
      text: diffOf("src/math.test.ts", options.baseTest, headTest) + diffOf("src/math.ts", baseModule, MODULE_HEAD),
    },
    repoRoot: "/home/runner/work/demo/demo",
    threshold: null,
    repoFiles: ["src/math.test.ts", "src/math.ts"],
    testSources: { base: base.tests, head: head.tests },
    subjectSources: { base: base.subjects, head: head.subjects },
    testIntegrityMode: { input: "block" },
  });
  expectValidReport(report);
  return report;
}

const severities = (report: Report) =>
  report.testIntegrity.signals.filter((s) => s.id === "TI02").map((s) => s.severity);

describe("the change of AC-1 with one difference stays at block", () => {
  it("the unchanged change of AC-1 is info (the baseline of the cases below)", () => {
    expect(severities(runAc1({ baseTest: testFile("add, legacyAdd", [], [ADDS, LEGACY]) }))).toEqual(["info"]);
  });

  it.each([
    ["a parameter of a helper function", ["function twice(legacyAdd: number) {", "  return legacyAdd * 2;", "}", ""]],
    ["a top-level helper function of that name", ["function legacyAdd() {", "  return 0;", "}", ""]],
    ["a catch variable", ["try {", "  void 0;", "} catch (legacyAdd) {", "  void legacyAdd;", "}", ""]],
  ])("a second binding of legacyAdd as %s", (_form, before) => {
    expect(severities(runAc1({ baseTest: testFile("add, legacyAdd", before, [ADDS, LEGACY]) }))).toEqual(["block"]);
  });

  it("a base module whose legacyAdd is export default function legacyAdd", () => {
    const baseModule = MODULE_BASE.replace("export function legacyAdd", "export default function legacyAdd");
    const report = runAc1({ baseTest: testFile("add, legacyAdd", [], [ADDS, LEGACY]), baseModule });
    expect(severities(report)).toEqual(["block"]);
  });
});
