import { describe, expect, it } from "vitest";
import type { DiffFile } from "../src/diff/unified.js";
import { changedLinesOf, holdsChangedLine } from "../src/signals/changedLines.js";
import { changedFileIndex, changedSources } from "../src/signals/mockTargets.js";
import {
  LOOKUP_BUDGET_UNITS,
  MAX_LOOKUP_CHARS,
  MAX_LOOKUP_PARTS,
  pythonSourceLookup,
  resolveMockTarget,
} from "../src/signals/pythonDefinitions.js";
import { detectTI12 } from "../src/signals/ti12.js";
import type {
  PythonSourceBinding,
  PythonSourceDefinition,
  PythonSourceIndexFile,
  PythonSourceIndexResult,
} from "../src/testIndex/pythonTypes.js";
import type { TestModuleMock } from "../src/testIndex/types.js";

// CORE-643: the changed-line rule and the lookup over hand-built source data (no interpreter).

type Range = { start: number; count: number };

const def = (
  name: string,
  line: number,
  endLine: number,
  kind: "def" | "class" = "def",
  parent: number | null = null,
): PythonSourceDefinition =>
  kind === "class"
    ? { name, kind, line, endLine, parent, hasBases: false, rebound: [] }
    : { name, kind, line, endLine, parent };
const bind = (
  name: string,
  module: string,
  attr: string | null = null,
  level = 0,
  plain = false,
): PythonSourceBinding => ({ name, level, module, attr, plain });
const parsed = (
  definitions: PythonSourceDefinition[],
  bindings: PythonSourceBinding[] = [],
  starImport = false,
): PythonSourceIndexResult => ({
  parsed: true,
  definitions,
  bindings,
  starImport,
  rebound: [],
  reboundAttrs: [],
});
const source = (path: string, result: PythonSourceIndexResult): PythonSourceIndexFile => ({ path, result });
const changed = (path: string, ranges: Range[] | undefined, status: DiffFile["status"] = "modified"): DiffFile => ({
  path,
  oldPath: path,
  status,
  addedLines: [],
  ...(ranges === undefined ? {} : { newRanges: ranges }),
});
const lines = (path: string, first: number, last = first) => changed(path, [{ start: first, count: last - first + 1 }]);

const mockOf = (specifier: string, line = 3): TestModuleMock => ({ callee: "mocker.patch", specifier, line });

/** The files the TI12 findings name, for a test file that patches `specifiers` at head and nothing at base. */
function named(
  specifiers: string[],
  diff: DiffFile[],
  sources: PythonSourceIndexFile[] | undefined,
  baseSpecifiers: string[] = [],
): string[] {
  const touched = {
    pairs: [
      {
        basePath: "tests/test_a.py",
        headPath: "tests/test_a.py",
        base: [],
        head: [],
        baseMocks: baseSpecifiers.map((s) => mockOf(s, 1)),
        headMocks: specifiers.map((s, i) => mockOf(s, 3 + i)),
      },
    ],
    added: [],
  };
  return detectTI12(touched, diff, sources).map((signal) => /replaces (\S+),/.exec(signal.detail)?.[1] ?? "?");
}

describe("changedLinesOf and holdsChangedLine", () => {
  it("reads +13,0 as lines 13 and 14, +N as one line, +N,M as N to N+M-1, merged and sorted", () => {
    const file = changed("a.py", [
      { start: 20, count: 2 },
      { start: 13, count: 0 },
      { start: 21, count: 3 },
    ]);
    expect(changedLinesOf(file)).toEqual([
      [13, 14],
      [20, 23],
    ]);
    expect(changedLinesOf(changed("a.py", [{ start: 0, count: 0 }]))).toEqual([[1, 1]]);
  });

  it("is unknown without ranges or with newRangesCut, whatever the status, and all for an added file or a bare rename", () => {
    expect(changedLinesOf(changed("a.py", undefined, "added"))).toBe("unknown");
    expect(changedLinesOf({ ...changed("a.py", [{ start: 1, count: 1 }]), newRangesCut: true })).toBe("unknown");
    expect(changedLinesOf({ ...changed("a.py", []), binary: true })).toBe("unknown");
    expect(changedLinesOf(changed("a.py", [{ start: 1, count: 3 }], "added"))).toBe("all");
    expect(changedLinesOf(changed("a.py", [], "renamed"))).toBe("all");
    expect(changedLinesOf(changed("a.py", []))).toEqual([]);
  });

  it("answers by binary search over the intervals", () => {
    const intervals = [
      [3, 4],
      [10, 12],
      [20, 20],
    ] as const;
    expect(holdsChangedLine(intervals, 1, 2)).toBe(false);
    expect(holdsChangedLine(intervals, 4, 9)).toBe(true);
    expect(holdsChangedLine(intervals, 5, 9)).toBe(false);
    expect(holdsChangedLine(intervals, 12, 15)).toBe(true);
    expect(holdsChangedLine(intervals, 21, 30)).toBe(false);
    expect(holdsChangedLine("all", 1, 1)).toBe(true);
  });
});

describe("the changed-line rule of a Python patch", () => {
  const MOD = "pkg/mod.py";
  const modSource = source(
    MOD,
    parsed([
      def("total", 1, 4),
      def("Installer", 6, 20, "class"),
      def("run", 7, 12, "def", 1),
      def("prompt", 14, 20, "def", 1),
    ]),
  );

  it("reports a patch of a definition that holds a changed line, naming the file", () => {
    expect(named(["pkg.mod.total"], [lines(MOD, 2)], [modSource])).toEqual([MOD]);
    expect(named(["pkg.mod.Installer.run"], [lines(MOD, 9)], [modSource])).toEqual([MOD]);
    expect(named(["pkg.mod.Installer"], [lines(MOD, 9)], [modSource])).toEqual([MOD]);
  });

  it("reports nothing for a definition the change leaves alone", () => {
    expect(named(["pkg.mod.total"], [lines(MOD, 9)], [modSource])).toEqual([]);
    expect(named(["pkg.mod.Installer.prompt"], [lines(MOD, 9)], [modSource])).toEqual([]);
  });

  it("counts a pure-removal hunk inside the definition through its two lines", () => {
    expect(named(["pkg.mod.total"], [changed(MOD, [{ start: 3, count: 0 }])], [modSource])).toEqual([MOD]);
  });

  it("excuses a head mock when the same patch resolved to the file at base, and reports one the base did not count", () => {
    expect(named(["pkg.mod.total"], [lines(MOD, 2)], [modSource], ["pkg.mod.total"])).toEqual([]);
    // The base patch of `prompt` does not count, so the head patch of `run` is new.
    expect(named(["pkg.mod.Installer.run"], [lines(MOD, 9)], [modSource], ["pkg.mod.Installer.prompt"])).toEqual([MOD]);
  });

  it("keeps today's warning for every case it cannot decide", () => {
    const patch = ["pkg.mod.total"];
    // a name not defined or imported at top level (an assignment, or under if or try)
    expect(named(["pkg.mod.TIMEOUT"], [lines(MOD, 2)], [modSource])).toEqual([MOD]);
    // a name behind a star import
    expect(named(["pkg.mod.helper"], [lines(MOD, 2)], [source(MOD, parsed([def("total", 1, 4)], [], true))])).toEqual([
      MOD,
    ]);
    // a name defined beside a star import counts too: the star import may rebind it (the changed line is outside it)
    expect(named(patch, [lines(MOD, 9)], [source(MOD, parsed([def("total", 1, 4)], [], true))])).toEqual([MOD]);
    // no source, a refused source, a lone CR, ranges absent or cut
    expect(named(patch, [lines(MOD, 9)], undefined)).toEqual([MOD]);
    expect(named(patch, [lines(MOD, 9)], [source(MOD, { parsed: false, reason: "syntax-error" })])).toEqual([MOD]);
    expect(named(patch, [lines(MOD, 9)], [source(MOD, { parsed: false, reason: "lone-cr" })])).toEqual([MOD]);
    expect(named(patch, [changed(MOD, undefined)], [modSource])).toEqual([MOD]);
    expect(named(patch, [{ ...changed(MOD, [{ start: 9, count: 1 }]), newRangesCut: true }], [modSource])).toEqual([
      MOD,
    ]);
  });

  it("reads an added file as all lines, but a diff without ranges as unread, so a binding to httpx and a missing member still count", () => {
    const added = [source("pkg/new.py", parsed([def("Box", 1, 3, "class")], [bind("Client", "httpx", "Client")]))];
    expect(named(["pkg.new.Box"], [changed("pkg/new.py", [{ start: 1, count: 3 }], "added")], added)).toEqual([
      "pkg/new.py",
    ]);
    expect(named(["pkg.new.Client"], [changed("pkg/new.py", [{ start: 1, count: 3 }], "added")], added)).toEqual([]);
    expect(named(["pkg.new.Client"], [changed("pkg/new.py", undefined, "added")], added)).toEqual(["pkg/new.py"]);
    expect(named(["pkg.new.Box.nothing"], [changed("pkg/new.py", undefined, "added")], added)).toEqual(["pkg/new.py"]);
  });

  it("tries every member of one name (a getter and its setter, a method defined twice), and nested classes of one name", () => {
    const cfg = source(
      "pkg/cfg.py",
      parsed([
        def("Cfg", 1, 20, "class"),
        def("value", 3, 5, "def", 0),
        def("value", 7, 9, "def", 0),
        def("Inner", 11, 20, "class", 0),
        def("go", 12, 14, "def", 3),
        def("Inner", 15, 20, "class", 0),
        def("go", 16, 18, "def", 5),
      ]),
    );
    const at = (n: number) => named(["pkg.cfg.Cfg.value"], [lines("pkg/cfg.py", n)], [cfg]);
    expect(at(8)).toEqual(["pkg/cfg.py"]);
    expect(at(4)).toEqual(["pkg/cfg.py"]);
    expect(at(10)).toEqual([]);
    expect(named(["pkg.cfg.Cfg.Inner.go"], [lines("pkg/cfg.py", 17)], [cfg])).toEqual(["pkg/cfg.py"]);
    expect(named(["pkg.cfg.Cfg.Inner.go"], [lines("pkg/cfg.py", 13)], [cfg])).toEqual(["pkg/cfg.py"]);
    expect(named(["pkg.cfg.Cfg.Inner.go"], [lines("pkg/cfg.py", 2)], [cfg])).toEqual([]);
  });

  it("does not count an inherited method, a class attribute or an attribute of a function when the changed line lies inside a method", () => {
    const sources = [source(MOD, parsed([def("Installer", 6, 20, "class"), def("run", 7, 12, "def", 0)]))];
    expect(named(["pkg.mod.Installer.close"], [lines(MOD, 9)], sources)).toEqual([]);
    // a class attribute is reported when the changed line lies in the class outside its methods
    expect(named(["pkg.mod.Installer.close"], [lines(MOD, 15)], sources)).toEqual([MOD]);
    expect(named(["pkg.mod.Installer.run.return_value"], [lines(MOD, 9)], sources)).toEqual([MOD]);
    expect(named(["pkg.mod.Installer.run.return_value"], [lines(MOD, 30)], sources)).toEqual([]);
  });

  it("treats the four Object.prototype names as ordinary names, top-level and as members", () => {
    for (const name of ["constructor", "toString", "__proto__", "hasOwnProperty"]) {
      const sources = [source(MOD, parsed([def("Installer", 6, 20, "class"), def("run", 7, 12, "def", 0)]))];
      // not defined at top level: a name not found counts and names the file
      expect(named([`pkg.mod.${name}`], [lines(MOD, 9)], sources)).toEqual([MOD]);
      // not a member of the class: it does not count
      expect(named([`pkg.mod.Installer.${name}`], [lines(MOD, 9)], sources)).toEqual([]);
      const defined = [
        source(MOD, parsed([def(name, 1, 3), def("Installer", 6, 20, "class"), def(name, 7, 9, "def", 1)])),
      ];
      expect(named([`pkg.mod.${name}`], [lines(MOD, 8)], defined)).toEqual([]);
      expect(named([`pkg.mod.${name}`], [lines(MOD, 2)], defined)).toEqual([MOD]);
      expect(named([`pkg.mod.Installer.${name}`], [lines(MOD, 8)], defined)).toEqual([MOD]);
    }
  });
});

describe("import bindings", () => {
  const chain = (hops: number) => {
    // pkg/a.py binds X from pkg/b.py, which binds it from pkg/c.py, and so on, the last one defining it
    const files: PythonSourceIndexFile[] = [];
    const diff: DiffFile[] = [];
    const names = ["a", "b", "c", "d", "e"];
    for (let i = 0; i <= hops; i++) {
      const path = `pkg/${names[i]}.py`;
      const next = names[i + 1];
      files.push(
        source(path, i < hops ? parsed([], [bind("X", next as string, "X", 1)]) : parsed([def("X", 1, 5, "class")])),
      );
      diff.push(lines(path, i < hops ? 9 : 2));
    }
    return { files, diff };
  };

  it("follows three bindings and counts the fourth without following it", () => {
    const three = chain(3);
    expect(named(["pkg.a.X"], three.diff, three.files)).toEqual(["pkg/a.py"]);
    // the definition is not changed: three hops reach it and it does not count
    const unchanged = chain(3);
    unchanged.diff[3] = lines("pkg/d.py", 30);
    expect(named(["pkg.a.X"], unchanged.diff, unchanged.files)).toEqual([]);
    const four = chain(4);
    four.diff[4] = lines("pkg/e.py", 30);
    // the fourth hop is never followed: the patch counts and names the file its module prefix names
    expect(named(["pkg.a.X"], four.diff, four.files)).toEqual(["pkg/a.py"]);
  });

  it("ends an import cycle", () => {
    const files = [
      source("pkg/a.py", parsed([], [bind("X", "b", "X", 1)])),
      source("pkg/b.py", parsed([], [bind("X", "a", "X", 1)])),
    ];
    const diff = [lines("pkg/a.py", 9), lines("pkg/b.py", 9)];
    expect(named(["pkg.a.X"], diff, files)).toHaveLength(1);
  });

  it("follows an import into the module it names and no shorter: a changed package __init__.py never answers it", () => {
    const mod = source("pkg/mod.py", parsed([def("run", 1, 3)], [bind("Thing", "pkg.other", "Thing")]));
    const diff = [lines("pkg/mod.py", 2), lines("pkg/__init__.py", 1)];
    const init = source("pkg/__init__.py", parsed([]));
    // pkg/other.py is untouched: no finding for the aliased, plain or from forms
    expect(named(["pkg.mod.Thing"], diff, [mod, init])).toEqual([]);
    const aliased = source("pkg/mod.py", parsed([], [bind("T", "pkg.other", null, 0, false)]));
    expect(named(["pkg.mod.T.go"], diff, [aliased, init])).toEqual([]);
    const relative = source("pkg/mod.py", parsed([], [bind("Name", "core", "Name", 1)]));
    expect(named(["pkg.mod.Name"], diff, [relative, init])).toEqual([]);
    // the imported module changed on the patched definition: one finding, naming the file the patch target names
    const other = source("pkg/other.py", parsed([def("Thing", 1, 5, "class")]));
    expect(named(["pkg.mod.Thing"], [...diff, lines("pkg/other.py", 3)], [mod, init, other])).toEqual(["pkg/mod.py"]);
  });

  it("makes `from . import near` in the package's own __init__.py name the submodule, and in a sibling look in the package", () => {
    const init = source("pkg/__init__.py", parsed([], [bind("near", "", "near", 1)]));
    const near = source("pkg/near.py", parsed([def("go", 1, 3)]));
    // own package: pkg/near.py is untouched, but `pkg` holds the changed __init__.py, whose import may re-export the name
    expect(named(["pkg.near.go"], [lines("pkg/__init__.py", 1)], [init, near])).toEqual(["pkg/__init__.py"]);
    // the changed submodule counts and is named
    expect(named(["pkg.near.go"], [lines("pkg/__init__.py", 1), lines("pkg/near.py", 2)], [init, near])).toEqual([
      "pkg/near.py",
    ]);
    // a sibling module: the changed __init__.py does not bind `near`, so the name is not found there and counts
    const mod = source("pkg/mod.py", parsed([], [bind("near", "", "near", 1)]));
    const bare = source("pkg/__init__.py", parsed([]));
    expect(named(["pkg.mod.near.far"], [lines("pkg/mod.py", 9), lines("pkg/__init__.py", 1)], [mod, bare])).toEqual([
      "pkg/mod.py",
    ]);
  });

  it("reports a patch through a changed package __init__.py of a name it neither defines nor imports, naming that file (its module prefix)", () => {
    const init = source("pkg/__init__.py", parsed([def("other", 1, 2)]));
    expect(named(["pkg.missing"], [lines("pkg/__init__.py", 1)], [init])).toEqual(["pkg/__init__.py"]);
  });
});

describe("a plain import a.b", () => {
  const files = (aInit: PythonSourceIndexResult, ab: PythonSourceIndexResult): PythonSourceIndexFile[] => [
    source("pkg/mod.py", parsed([], [bind("a", "a.b", null, 0, true)])),
    source("a/__init__.py", aInit),
    source("a/b.py", ab),
  ];
  const base = [lines("pkg/mod.py", 14), lines("a/__init__.py", 1)];
  // The finding names the file the patch target's module prefix names, whichever file holds the changed definition.
  const MODULE = "pkg/mod.py";

  it("is never answered by a changed a/__init__.py while a/b.py is untouched", () => {
    expect(named(["pkg.mod.a.b.f"], base, files(parsed([]), parsed([def("f", 1, 4)])))).toEqual([]);
  });

  it("counts the mock when the lines of f changed, naming pkg/mod.py, and nothing when other lines did", () => {
    const sources = files(parsed([]), parsed([def("f", 1, 4)]));
    expect(named(["pkg.mod.a.b.f"], [...base, lines("a/b.py", 2)], sources)).toEqual([MODULE]);
    expect(named(["pkg.mod.a.b.f"], [...base, lines("a/b.py", 9)], sources)).toEqual([]);
  });

  it("makes `import a.b as a` stand for a.b, and never consults a/__init__.py", () => {
    const aliased: PythonSourceIndexFile[] = [
      source("pkg/mod.py", parsed([], [bind("a", "a.b", null, 0, false)])),
      source("a/__init__.py", parsed([])),
      source("a/b.py", parsed([def("f", 1, 4)])),
    ];
    expect(named(["pkg.mod.a.f"], [...base, lines("a/b.py", 2)], aliased)).toEqual([MODULE]);
    expect(named(["pkg.mod.a.f"], base, aliased)).toEqual([]);
  });

  it("looks a rest that leaves the imported name up in the package a", () => {
    const sources = files(parsed([]), parsed([def("f", 1, 4)]));
    expect(named(["pkg.mod.a.c.g"], base, sources)).toEqual([MODULE]);
  });

  it("follows import a.b.c to a/b/__init__.py, never past it to a/__init__.py", () => {
    const sources: PythonSourceIndexFile[] = [
      source("pkg/mod.py", parsed([], [bind("a", "a.b.c", null, 0, true)])),
      source("a/__init__.py", parsed([])),
      source("a/b/__init__.py", parsed([])),
    ];
    const diff = [lines("pkg/mod.py", 14), lines("a/__init__.py", 1), lines("a/b/__init__.py", 1)];
    expect(named(["pkg.mod.a.b.x"], diff, sources)).toEqual([MODULE]);
  });
});

describe("the caps and the budget", () => {
  const MOD = "pkg/mod.py";
  const mod = source(MOD, parsed([def("total", 1, 4)]));

  it("keeps today's warning for a rest of 33 parts, of more than 1000 units, and a followed binding over either", () => {
    const longRest = `pkg.mod.total.${Array.from({ length: MAX_LOOKUP_PARTS }, (_, i) => `p${i}`).join(".")}`;
    expect(named([longRest], [lines(MOD, 9)], [mod])).toEqual([MOD]);
    const wide = `pkg.mod.total.${"x".repeat(MAX_LOOKUP_CHARS + 1)}`;
    expect(named([wide], [lines(MOD, 9)], [mod])).toEqual([MOD]);
    // within the caps the lookup decides: `total` is a function, so the rest below it is its lines
    expect(named(["pkg.mod.total.attr"], [lines(MOD, 9)], [mod])).toEqual([]);
    const binding = source(MOD, parsed([], [bind("C", "z".repeat(MAX_LOOKUP_CHARS), "C")]));
    expect(named(["pkg.mod.C"], [lines(MOD, 9)], [binding])).toEqual([MOD]);
  });

  it("uses one fixed budget whatever the sources hold, and spends nothing on a lookup of no mock", () => {
    const diff = [lines(MOD, 2)];
    const files = changedFileIndex(changedSources(diff));
    const filler = Array.from({ length: 200 }, (_, i) => source(`filler/f${i}.py`, parsed([def("x", 1, 2)])));
    for (const sources of [undefined, [mod], [mod, ...filler]]) {
      const lookup = pythonSourceLookup(sources, diff, files);
      expect(lookup.spent).toBe(0);
      expect(lookup.exhausted).toBe(false);
      lookup.charge(LOOKUP_BUDGET_UNITS);
      expect(lookup.charge(1)).toBe(false);
      expect(lookup.spent).toBe(LOOKUP_BUDGET_UNITS);
    }
  });

  it("resolves a call whose budget runs out as the module search alone would", () => {
    const diff = [lines(MOD, 9), lines("pkg/other.py", 9)];
    const sources = [mod, source("pkg/other.py", parsed([def("go", 1, 4)]))];
    const touched = {
      pairs: ["tests/test_a.py", "tests/test_b.py"].map((path) => ({
        basePath: path,
        headPath: path,
        base: [],
        head: [],
        baseMocks: [mockOf("pkg.mod.total", 1)],
        headMocks: [mockOf("pkg.other.go", 2), mockOf("pkg.mod.total.x", 3)],
      })),
      added: [],
    };
    const normal = detectTI12(touched, diff, sources);
    const noSources = detectTI12(touched, diff, undefined);
    expect(normal.length).toBeLessThan(noSources.length);

    // A lookup with a budget of a few units gives the marker through resolveMockTarget.
    const lookupDiff = [lines(MOD, 9), lines("pkg/other.py", 2)];
    const map = changedSources(lookupDiff);
    const files = changedFileIndex(map);
    const tiny = pythonSourceLookup(sources, lookupDiff, files, 20);
    const result = resolveMockTarget("tests/test_a.py", mockOf("pkg.other.go"), map, files, tiny);
    expect(result).toBe("exhausted");
    expect(tiny.exhausted).toBe(true);
    expect(tiny.spent).toBeLessThanOrEqual(20);
    // With enough budget the same mock is decided and costs a few hundred units.
    const roomy = pythonSourceLookup(sources, lookupDiff, files);
    expect(resolveMockTarget("tests/test_a.py", mockOf("pkg.other.go"), map, files, roomy)).toBe(
      files.idOf.get("pkg/other.py"),
    );
    expect(roomy.spent).toBeGreaterThan(0);
    expect(roomy.spent).toBeLessThan(1000);
  });

  it("memoizes a repeated target, so the second lookup costs only its key", () => {
    const diff = [lines(MOD, 2)];
    const map = changedSources(diff);
    const files = changedFileIndex(map);
    const lookup = pythonSourceLookup([mod], diff, files);
    const first = resolveMockTarget("tests/a.py", mockOf("pkg.mod.total.x"), map, files, lookup);
    const spentFirst = lookup.spent;
    const second = resolveMockTarget("tests/a.py", mockOf("pkg.mod.total.x"), map, files, lookup);
    expect(second).toBe(first);
    expect(lookup.spent - spentFirst).toBeLessThan(spentFirst);
  });

  it("de-duplicates the candidates it builds: a name bound by the same import twice is followed once", () => {
    const twice = source("pkg/a.py", parsed([], [bind("X", "b", "X", 1), bind("X", "b", "X", 1)]));
    const diff = [lines("pkg/a.py", 9), lines("pkg/b.py", 9)];
    const map = changedSources(diff);
    const files = changedFileIndex(map);
    const b = source("pkg/b.py", parsed([def("X", 1, 5, "class")]));
    const once = source("pkg/a.py", parsed([], [bind("X", "b", "X", 1)]));
    const spend = (a: PythonSourceIndexFile) => {
      const lookup = pythonSourceLookup([a, b], diff, files);
      resolveMockTarget("tests/a.py", mockOf("pkg.a.X"), map, files, lookup);
      return lookup.spent;
    };
    expect(spend(twice)).toBe(spend(once));
  });
});
