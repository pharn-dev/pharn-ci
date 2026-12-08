import { describe, expect, it } from "vitest";
import type { DiffFile } from "../src/diff/unified.js";
import { changedFileIndex, changedSources } from "../src/signals/mockTargets.js";
import { pythonSourceLookup, resolveMockTarget } from "../src/signals/pythonDefinitions.js";
import { detectTI12 } from "../src/signals/ti12.js";
import type {
  PythonSourceBinding,
  PythonSourceDefinition,
  PythonSourceIndexFile,
  PythonSourceIndexResult,
} from "../src/testIndex/pythonTypes.js";
import type { TestModuleMock } from "../src/testIndex/types.js";

// CORE-643 review fixes: the lookup over hand-built source data (no interpreter) for R1 (another source root), R2 (a
// member the class body does not define), R4 (a star import, a name bound again) and R5 (the file a finding names).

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
  extra: { starImport?: boolean; rebound?: string[] } = {},
): PythonSourceIndexResult => ({
  parsed: true,
  definitions,
  bindings,
  starImport: extra.starImport ?? false,
  rebound: extra.rebound ?? [],
  reboundAttrs: [],
});
const source = (path: string, result: PythonSourceIndexResult): PythonSourceIndexFile => ({ path, result });
const changed = (path: string, ranges: Range[], status: DiffFile["status"] = "modified"): DiffFile => ({
  path,
  oldPath: path,
  status,
  addedLines: [],
  newRanges: ranges,
});
const lines = (path: string, first: number, last = first) => changed(path, [{ start: first, count: last - first + 1 }]);
const mockOf = (specifier: string, line = 3): TestModuleMock => ({ callee: "mocker.patch", specifier, line });

/** The files the TI12 findings name, for a test file that patches `specifiers` at head and `baseSpecifiers` at base. */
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

describe("R1: a module under another source root", () => {
  const CART = "app/cart.py";
  const CORE = "libs/pricing/pricing/core.py";
  const cart = (binding: PythonSourceBinding) => source(CART, parsed([def("total", 1, 2)], [binding]));

  it("reports a from import whose module a changed path under another root ends with", () => {
    const sources = [cart(bind("compute", "pricing.core", "compute"))];
    expect(named(["app.cart.compute"], [lines(CART, 2), lines(CORE, 2)], sources)).toEqual([CART]);
  });

  it("reports a plain import the same way", () => {
    const sources = [cart(bind("pricing", "pricing.core", null, 0, true))];
    expect(named(["app.cart.pricing.core.compute"], [lines(CART, 2), lines(CORE, 2)], sources)).toEqual([CART]);
  });

  it("reports a relative import when a changed path ends with the resolved module path", () => {
    const sources = [cart(bind("price", "util", "price", 1))];
    expect(named(["app.cart.price"], [lines(CART, 2), lines("vendor/app/util.py", 1)], sources)).toEqual([CART]);
  });

  it("keeps no finding when no changed path ends with the module, and when the only match is a deleted path", () => {
    const sources = [cart(bind("compute", "pricing.core", "compute"))];
    expect(named(["app.cart.compute"], [lines(CART, 2)], sources)).toEqual([]);
    expect(named(["app.cart.compute"], [lines(CART, 2), lines("libs/other/core.py", 1)], sources)).toEqual([]);
    const deleted = { ...changed(CORE, []), status: "deleted" as const };
    expect(named(["app.cart.compute"], [lines(CART, 2), deleted], sources)).toEqual([]);
  });

  it("does not look under another root when the layout guess finds the module", () => {
    const sources = [
      cart(bind("compute", "pricing.core", "compute")),
      source("pricing/core.py", parsed([def("compute", 1, 3)])),
    ];
    // pricing/core.py is changed but not on the lines of compute: the guess found it, so the rule decides: no finding
    expect(named(["app.cart.compute"], [lines(CART, 2), lines("pricing/core.py", 9), lines(CORE, 2)], sources)).toEqual(
      [],
    );
  });
});

describe("R2: a member the class body does not define", () => {
  const MOD = "pkg/mod.py";

  it("reports a class attribute when a changed line lies in the class outside its members, and not when it lies in a method", () => {
    const sources = [source(MOD, parsed([def("Client", 1, 6, "class"), def("get", 4, 6, "def", 0)]))];
    expect(named(["pkg.mod.Client.timeout"], [lines(MOD, 2)], sources)).toEqual([MOD]);
    expect(named(["pkg.mod.Client.timeout"], [lines(MOD, 1)], sources)).toEqual([MOD]);
    expect(named(["pkg.mod.Client.timeout"], [lines(MOD, 5)], sources)).toEqual([]);
    expect(named(["pkg.mod.Client.timeout"], [lines(MOD, 20)], sources)).toEqual([]);
  });

  it("reads the gap after the last member and between members", () => {
    const sources = [
      source(MOD, parsed([def("C", 1, 12, "class"), def("a", 2, 3, "def", 0), def("b", 7, 8, "def", 0)])),
    ];
    expect(named(["pkg.mod.C.x"], [lines(MOD, 5)], sources)).toEqual([MOD]);
    expect(named(["pkg.mod.C.x"], [lines(MOD, 11)], sources)).toEqual([MOD]);
    expect(
      named(
        ["pkg.mod.C.x"],
        [
          changed(MOD, [
            { start: 3, count: 1 },
            { start: 8, count: 1 },
          ]),
        ],
        sources,
      ),
    ).toEqual([]);
  });

  it("reads a nested class's own lines, not its outer class's", () => {
    const sources = [
      source(MOD, parsed([def("Outer", 1, 20, "class"), def("Inner", 5, 15, "class", 0), def("go", 6, 8, "def", 1)])),
    ];
    expect(named(["pkg.mod.Outer.Inner.attr"], [lines(MOD, 12)], sources)).toEqual([MOD]);
    expect(named(["pkg.mod.Outer.Inner.attr"], [lines(MOD, 7)], sources)).toEqual([]);
    expect(named(["pkg.mod.Outer.Inner.attr"], [lines(MOD, 18)], sources)).toEqual([]);
    expect(named(["pkg.mod.Outer.attr"], [lines(MOD, 18)], sources)).toEqual([MOD]);
  });

  it("reports every name of an added file, a member the class does not define included", () => {
    const sources = [source("pkg/new.py", parsed([def("Box", 1, 5, "class"), def("size", 4, 5, "def", 0)]))];
    const diff = [changed("pkg/new.py", [{ start: 1, count: 5 }], "added")];
    expect(named(["pkg.new.Box.limit"], diff, sources)).toEqual(["pkg/new.py"]);
    expect(named(["pkg.new.Box.size"], diff, sources)).toEqual(["pkg/new.py"]);
  });

  it("counts a member defined under an if of the class body as a line of the class outside its members", () => {
    const sources = [source(MOD, parsed([def("C", 1, 10, "class"), def("run", 3, 4, "def", 0)]))];
    expect(named(["pkg.mod.C.other"], [lines(MOD, 8)], sources)).toEqual([MOD]);
    expect(named(["pkg.mod.C.other"], [lines(MOD, 4)], sources)).toEqual([]);
  });

  it("answers a repeated class-attribute patch from the kept answer", () => {
    const sources = [source(MOD, parsed([def("C", 1, 10, "class"), def("run", 3, 4, "def", 0)]))];
    const diff = [lines(MOD, 8)];
    const map = changedSources(diff);
    const files = changedFileIndex(map);
    const lookup = pythonSourceLookup(sources, diff, files);
    const first = resolveMockTarget("tests/a.py", mockOf("pkg.mod.C.x"), map, files, lookup);
    const spentFirst = lookup.spent;
    const second = resolveMockTarget("tests/a.py", mockOf("pkg.mod.C.y"), map, files, lookup);
    expect(second).toBe(first);
    expect(lookup.spent - spentFirst).toBeLessThan(spentFirst);
  });
});

describe("R4: a star import and a name bound again", () => {
  const MOD = "pkg/mod.py";
  const IMPL = "pkg/impl.py";

  it("counts every name of a file with a star import and of a file whose rebound list holds the name", () => {
    const star = [source(MOD, parsed([def("save", 1, 3)], [], { starImport: true }))];
    expect(named(["pkg.mod.save"], [lines(MOD, 9)], star)).toEqual([MOD]);
    const rebound = [source(MOD, parsed([def("save", 1, 3)], [], { rebound: ["save"] }))];
    expect(named(["pkg.mod.save"], [lines(MOD, 9)], rebound)).toEqual([MOD]);
    const other = [source(MOD, parsed([def("save", 1, 3)], [], { rebound: ["other"] }))];
    expect(named(["pkg.mod.save"], [lines(MOD, 9)], other)).toEqual([]);
  });

  it("applies both in a file a hop reaches", () => {
    const mod = source(MOD, parsed([], [bind("X", "impl", "X", 1)]));
    const diff = [lines(MOD, 9), lines(IMPL, 20)];
    const plain = source(IMPL, parsed([def("X", 1, 3, "class")]));
    expect(named(["pkg.mod.X"], diff, [mod, plain])).toEqual([]);
    const rebound = source(IMPL, parsed([def("X", 1, 3, "class")], [], { rebound: ["X"] }));
    expect(named(["pkg.mod.X"], diff, [mod, rebound])).toEqual([MOD]);
    const star = source(IMPL, parsed([def("X", 1, 3, "class")], [], { starImport: true }));
    expect(named(["pkg.mod.X"], diff, [mod, star])).toEqual([MOD]);
  });

  it("keeps a source with an empty rebound list as one with no name bound again", () => {
    const sources = [source(MOD, parsed([def("save", 1, 3)], [], { rebound: [] }))];
    expect(named(["pkg.mod.save"], [lines(MOD, 9)], sources)).toEqual([]);
  });
});

describe("R5: the file a finding names", () => {
  const MOD = "pkg/mod.py";
  const IMPL = "pkg/impl.py";
  const sources = [
    source(MOD, parsed([def("run", 4, 5)], [bind("helper", "impl", "helper", 1)])),
    source(IMPL, parsed([def("helper", 1, 2), def("other", 5, 6)])),
  ];
  const diff = [
    lines(MOD, 5),
    changed(IMPL, [
      { start: 2, count: 1 },
      { start: 6, count: 1 },
    ]),
  ];

  it("names the module-prefix file, not the file the lookup went on to", () => {
    expect(named(["pkg.mod.helper"], diff, sources)).toEqual([MOD]);
    expect(named(["pkg.impl.helper"], diff, sources)).toEqual([IMPL]);
  });

  it("compares base and head by the module-prefix file: another prefix is not excused, the same one is", () => {
    expect(named(["pkg.mod.helper"], diff, sources, ["pkg.impl.other"])).toEqual([MOD]);
    expect(named(["pkg.impl.helper"], diff, sources, ["pkg.mod.helper"])).toEqual([IMPL]);
    expect(named(["pkg.mod.helper"], diff, sources, ["pkg.mod.helper"])).toEqual([]);
    expect(named(["pkg.mod.run"], diff, sources, ["pkg.mod.helper"])).toEqual([]);
  });

  it("gives the same result for a mock whose module prefix file holds the definition itself", () => {
    expect(named(["pkg.impl.other"], diff, sources)).toEqual([IMPL]);
  });
});

describe("the suffix query and the budget", () => {
  const CART = "app/cart.py";
  const CORE = "libs/pricing/pricing/core.py";

  it("gives the marker `exhausted` when the budget runs out inside the suffix walk, and a file id with one step more", () => {
    const sources = [source(CART, parsed([def("total", 1, 2)], [bind("compute", "pricing.core", "compute")]))];
    const diff = [lines(CART, 2), lines(CORE, 2)];
    const map = changedSources(diff);
    const files = changedFileIndex(map);
    const roomy = pythonSourceLookup(sources, diff, files);
    const target = resolveMockTarget("tests/a.py", mockOf("app.cart.compute"), map, files, roomy);
    expect(target).toBe(files.idOf.get(CART));
    const needed = roomy.spent;
    expect(needed).toBeGreaterThan(0);

    const tight = pythonSourceLookup(sources, diff, files, needed - 1);
    expect(resolveMockTarget("tests/a.py", mockOf("app.cart.compute"), map, files, tight)).toBe("exhausted");
    expect(tight.exhausted).toBe(true);

    const exact = pythonSourceLookup(sources, diff, files, needed);
    expect(resolveMockTarget("tests/a.py", mockOf("app.cart.compute"), map, files, exact)).toBe(files.idOf.get(CART));
    expect(exact.exhausted).toBe(false);
  });

  it("builds the suffix index without a charge", () => {
    const diff = [lines(CART, 2), lines(CORE, 2)];
    const files = changedFileIndex(changedSources(diff));
    const lookup = pythonSourceLookup(undefined, diff, files);
    expect(lookup.spent).toBe(0);
  });
});
