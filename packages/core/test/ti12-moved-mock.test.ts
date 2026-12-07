import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { parseUnifiedDiff } from "../src/diff/unified.js";
import type { Report, TestIntegritySignal as Signal } from "../src/report.js";
import { exportNames, exportsMoved } from "../src/signals/movedExports.js";
import { indexTestFile } from "../src/testIndex/indexTestFile.js";
import type { TestSourceFile as SourceFile } from "../src/testSources.js";
import { FIXTURES, fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";
import { check } from "./text-coverage.js";

// CORE-644: a vi.mock/jest.mock that already existed at base and only followed a moved module is not a new mock of the
// code under review. Each case lives in fixtures/test-integrity/TI12/<case>/ (change.diff plus the base and head text
// of the test file, named `<path>.txt`). Each test first checks the case is the shape it names (the base and head mocks
// of the test file, the diff entries of the two sources), then runs check() in mode `block` and validates the report.

const REPO_ROOT = "/home/runner/work/demo/demo";

interface Case {
  diff: string;
  base: SourceFile[];
  head: SourceFile[];
}

const byPath = (a: SourceFile, b: SourceFile) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0);

function sideFiles(dir: string): SourceFile[] {
  let names: string[];
  try {
    names = readdirSync(dir, { recursive: true, encoding: "utf8" });
  } catch (error) {
    if ((error as { code?: string }).code === "ENOENT") return [];
    throw error;
  }
  return names
    .map((name) => name.split("\\").join("/"))
    .filter((name) => name.endsWith(".txt") && statSync(join(dir, name)).isFile())
    .map((name) => ({ path: name.slice(0, -".txt".length), text: readFileSync(join(dir, name), "utf8") }))
    .sort(byPath);
}

function loadCase(name: string): Case {
  const root = `${FIXTURES}test-integrity/TI12/${name}/`;
  return {
    diff: readFileSync(`${root}change.diff`, "utf8"),
    base: sideFiles(`${root}base`),
    head: sideFiles(`${root}head`),
  };
}

const diffPaths = (diff: string) => [...diff.matchAll(/^\+\+\+ b\/(.+)$/gm)].map((m) => m[1] as string);

function runBlock(c: Case): Report {
  const report = check({
    version: "0.1.0",
    coverage: { text: fixture("test-files-deleted/coverage.info"), format: "lcov" },
    diff: { text: c.diff },
    repoRoot: REPO_ROOT,
    threshold: 80,
    repoFiles: [...new Set([...c.head.map((f) => f.path), ...diffPaths(c.diff)])].sort(),
    testSources: { base: { files: c.base, dropped: [] }, head: { files: c.head, dropped: [] } },
    testIntegrityMode: { input: "block" },
  });
  expectValidReport(report);
  return report;
}

/** The `vi.mock` specifiers of one side's test file, in order. */
function viMocks(files: SourceFile[], path: string): string[] {
  const file = files.find((f) => f.path === path);
  if (file === undefined) throw new Error(`the fixture has no text for ${path}`);
  const result = indexTestFile(file.path, file.text);
  if (!result.parsed) throw new Error(`the fixture ${path} does not parse`);
  return (result.mocks ?? []).filter((m) => m.callee === "vi.mock").map((m) => m.specifier ?? "");
}

/** The line of the head mock with this specifier. */
function headMockLine(c: Case, path: string, specifier: string): number {
  const file = c.head.find((f) => f.path === path) as SourceFile;
  const result = indexTestFile(file.path, file.text);
  if (!result.parsed) throw new Error(`the fixture ${path} does not parse`);
  const mock = (result.mocks ?? []).find((m) => m.callee === "vi.mock" && m.specifier === specifier);
  if (mock === undefined) throw new Error(`no vi.mock("${specifier}") at head in ${path}`);
  return mock.line;
}

const statusOf = (diff: string, path: string) => parseUnifiedDiff(diff).find((f) => f.path === path)?.status;
const ti12 = (report: Report): Signal[] => report.testIntegrity.signals.filter((s) => String(s.id) === "TI12");

const PASS: ReadonlyArray<{
  name: string;
  title: string;
  test: string;
  from: string;
  to: string;
  sources: Readonly<Record<string, string>>;
}> = [
  {
    name: "pass-mock-followed-move",
    title:
      "shadcn-ui#12146: the base mocked ../utils/updaters/update-files, the head mocks ../utils/resolve-file-path, and the two functions moved there",
    test: "src/registry/utils.test.ts",
    from: "../utils/updaters/update-files",
    to: "../utils/resolve-file-path",
    sources: { "src/utils/updaters/update-files.ts": "modified", "src/utils/resolve-file-path.ts": "added" },
  },
  {
    name: "pass-mock-followed-delete",
    title: "the base mocked ./old-cart, deleted by the change, and the head mocks ./cart-math, which now exports total",
    test: "src/cart.test.ts",
    from: "./old-cart",
    to: "./cart-math",
    sources: { "src/old-cart.ts": "deleted", "src/cart-math.ts": "added" },
  },
  {
    name: "pass-mock-followed-rename",
    title: "the base mocked ./old-name and the head mocks ./new-name, a git rename of it",
    test: "src/cart.test.ts",
    from: "./old-name",
    to: "./new-name",
    sources: { "src/new-name.ts": "renamed" },
  },
];

const WARN: ReadonlyArray<{ name: string; title: string; test: string; base: string[]; fires: string[] }> = [
  {
    name: "warn-mock-new-path-no-move",
    title: "the base mocked ./old, the head mocks ./new, and no export name moved from ./old to ./new",
    test: "src/cart.test.ts",
    base: ["./old"],
    fires: ["./new"],
  },
  {
    name: "warn-mock-new-path-redeclared",
    title: "./old still declares total (edited in place) while ./new declares a total of its own",
    test: "src/cart.test.ts",
    base: ["./old"],
    fires: ["./new"],
  },
  {
    name: "warn-mock-new-path-reexport",
    title: "./new only re-exports total from ./old, so no code moved there",
    test: "src/cart.test.ts",
    base: ["./old"],
    fires: ["./new"],
  },
  {
    name: "warn-mock-move-and-new-mock",
    title: "the mock that followed total from ./old to ./new gives nothing, the added mock of the edited ./tax fires",
    test: "src/cart.test.ts",
    base: ["./old"],
    fires: ["./tax"],
  },
  {
    name: "warn-vi-mock",
    title: "a mock of an edited module added with no mock at base still fires",
    test: "src/cart.test.ts",
    base: [],
    fires: ["./cart"],
  },
];

describe("TI12: a mock that followed a moved module is not new (CORE-644)", () => {
  for (const { name, title, test, from, to, sources } of PASS) {
    it(`${name}: ${title} gives no TI12`, () => {
      const c = loadCase(name);
      expect(viMocks(c.base, test)).toContain(from);
      expect(viMocks(c.head, test)).toContain(to);
      expect(viMocks(c.head, test)).not.toContain(from);
      for (const [path, status] of Object.entries(sources)) expect(statusOf(c.diff, path), path).toBe(status);
      expect(ti12(runBlock(c))).toEqual([]);
    });
  }

  for (const { name, title, test, base, fires } of WARN) {
    it(`${name}: ${title} gives one warn TI12 per new mock`, () => {
      const c = loadCase(name);
      expect(viMocks(c.base, test)).toEqual(base);
      const report = runBlock(c);
      expect(ti12(report).map(({ severity, path, line }) => ({ severity, path, line }))).toEqual(
        fires.map((specifier) => ({ severity: "warn", path: test, line: headMockLine(c, test, specifier) })),
      );
    });
  }
});

describe("exportNames and exportsMoved read export names from diff lines", () => {
  const lines = (...texts: string[]) => texts.map((text, i) => ({ line: i + 1, text }));

  it("reads declarations, export lists and re-exports, and skips default exports and comments", () => {
    const found = exportNames(
      lines(
        "export function a() {}",
        "  export async function b() {}",
        "export function* c() {}",
        "export const d = 1;",
        "export const enum E {}",
        "export declare class F {}",
        "export abstract class G {}",
        "export interface H {}",
        "export type I = string;",
        "export default function J() {}",
        "// export function k() {}",
        "export { l, m as n, type o, p as default };",
        "export type { Q } from './q';",
        "export {",
        "  r,",
        "  s as t,",
        "} from './rs';",
        "export * from './all';",
      ),
    );
    expect([...found.declared].sort()).toEqual(["E", "F", "G", "H", "I", "a", "b", "c", "d"]);
    expect([...found.listed].sort()).toEqual(["l", "n", "o"]);
    expect([...found.reexported].sort()).toEqual(["Q", "r", "t"]);
  });

  it("drops an export list that does not close within 200 lines", () => {
    const open = ["export {", ...Array.from({ length: 205 }, (_, i) => `  name${i},`), "};"];
    expect(exportNames(lines(...open)).listed.size).toBe(0);
  });

  it("finds no move without both entries, without a removed export, or when the source has no kept text", () => {
    const diff = parseUnifiedDiff(
      readFileSync(`${FIXTURES}test-integrity/TI12/pass-mock-followed-move/change.diff`, "utf8"),
      {
        keepText: () => true,
      },
    );
    const from = diff.find((f) => f.path === "src/utils/updaters/update-files.ts");
    const to = diff.find((f) => f.path === "src/utils/resolve-file-path.ts");
    expect(exportsMoved(from, to)).toBe(true);
    expect(exportsMoved(undefined, to)).toBe(false);
    expect(exportsMoved(from, undefined)).toBe(false);
    expect(exportsMoved(to, from), "resolve-file-path removes nothing").toBe(false);
    const bare = parseUnifiedDiff(
      readFileSync(`${FIXTURES}test-integrity/TI12/pass-mock-followed-move/change.diff`, "utf8"),
    );
    const keptNone = bare.find((f) => f.path === "src/utils/updaters/update-files.ts");
    expect(exportsMoved(keptNone, to), "no kept text").toBe(false);
  });
});
