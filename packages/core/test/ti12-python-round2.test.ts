import { describe, expect, it } from "vitest";
import type { DiffFile } from "../src/diff/unified.js";
import { detectTI12 } from "../src/signals/ti12.js";
import type {
  PythonSourceBinding,
  PythonSourceDefinition,
  PythonSourceIndexFile,
  PythonSourceIndexResult,
} from "../src/testIndex/pythonTypes.js";
import type { TestModuleMock } from "../src/testIndex/types.js";

// CORE-643 round 2: the lookup over hand-built source data (no interpreter) for S1 (a package directory that holds a
// changed file), S2 (a member a class with a base may inherit), S3 (a class body that binds the name again), S4 (a
// name a function declares global, an attribute path assigned at module scope) and S6 (the suffix query beside the
// same-file answer), and the answers that stay false.

type Range = { start: number; count: number };

const def = (name: string, line: number, endLine: number, parent: number | null = null): PythonSourceDefinition => ({
  name,
  kind: "def",
  line,
  endLine,
  parent,
});
const cls = (
  name: string,
  line: number,
  endLine: number,
  extra: { hasBases?: boolean; rebound?: string[]; parent?: number | null } = {},
): PythonSourceDefinition => ({
  name,
  kind: "class",
  line,
  endLine,
  parent: extra.parent ?? null,
  hasBases: extra.hasBases ?? false,
  rebound: extra.rebound ?? [],
});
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
  extra: { starImport?: boolean; rebound?: string[]; reboundAttrs?: string[] } = {},
): PythonSourceIndexResult => ({
  parsed: true,
  definitions,
  bindings,
  starImport: extra.starImport ?? false,
  rebound: extra.rebound ?? [],
  reboundAttrs: extra.reboundAttrs ?? [],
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

/** The files the TI12 findings name, for a test file that patches `specifiers` at head and nothing at base. */
function named(specifiers: string[], diff: DiffFile[], sources: PythonSourceIndexFile[] | undefined): string[] {
  const touched = {
    pairs: [
      {
        basePath: "tests/test_a.py",
        headPath: "tests/test_a.py",
        base: [],
        head: [],
        baseMocks: [],
        headMocks: specifiers.map((s, i) => mockOf(s, 3 + i)),
      },
    ],
    added: [],
  };
  return detectTI12(touched, diff, sources).map((signal) => /replaces (\S+),/.exec(signal.detail)?.[1] ?? "?");
}

describe("S1: a followed module that is a package directory holding a changed Python file", () => {
  const CART = "app/cart.py";
  const cart = (binding: PythonSourceBinding) => source(CART, parsed([def("total", 1, 2)], [binding]));

  it("reports an absolute from import of an untouched package whose directory holds a changed file", () => {
    const sources = [cart(bind("helper", "app", "helper"))];
    expect(named(["app.cart.helper"], [lines(CART, 2), lines("app/impl.py", 1)], sources)).toEqual([CART]);
  });

  it("holds for the importing file's own package: the file itself is a changed file of the directory", () => {
    const sources = [cart(bind("helper", "app", "helper"))];
    expect(named(["app.cart.helper"], [lines(CART, 2)], sources)).toEqual([CART]);
  });

  it("reports a relative import of the package or of a parent package", () => {
    const mod = source("pkg/sub/mod.py", parsed([], [bind("near", "", "near", 1)]));
    expect(named(["pkg.sub.mod.near.go"], [lines("pkg/sub/mod.py", 1)], [mod])).toEqual(["pkg/sub/mod.py"]);
    const parent = source("pkg/sub/mod.py", parsed([], [bind("far", "", "far", 2)]));
    expect(named(["pkg.sub.mod.far.go"], [lines("pkg/sub/mod.py", 1)], [parent])).toEqual(["pkg/sub/mod.py"]);
  });

  it("reports a plain import and an aliased import of a package directory that holds a changed file", () => {
    const plain = source("pkg/mod.py", parsed([], [bind("a", "a.b", null, 0, true)]));
    expect(named(["pkg.mod.a.x"], [lines("pkg/mod.py", 1), lines("a/b/core.py", 1)], [plain])).toEqual(["pkg/mod.py"]);
    expect(named(["pkg.mod.a.x"], [lines("pkg/mod.py", 1)], [plain])).toEqual([]);
    const aliased = source("pkg/mod.py", parsed([], [bind("c", "a.b")]));
    expect(named(["pkg.mod.c.x"], [lines("pkg/mod.py", 1), lines("a/b/core.py", 1)], [aliased])).toEqual([
      "pkg/mod.py",
    ]);
  });

  it("matches a deeper directory by the end of its path under another source root", () => {
    const sources = [cart(bind("Price", "pricing.sub", "Price"))];
    const diff = [lines(CART, 2), lines("libs/pricing/pricing/sub/deep/core.py", 1)];
    expect(named(["app.cart.Price"], diff, sources)).toEqual([CART]);
  });

  it("applies at a later hop, in a file the first hop reaches", () => {
    const mod = source("pkg/mod.py", parsed([], [bind("X", "impl", "X", 1)]));
    const impl = source("pkg/impl.py", parsed([], [bind("X", "app", "X")]));
    const sources = [mod, impl];
    expect(
      named(["pkg.mod.X"], [lines("pkg/mod.py", 1), lines("pkg/impl.py", 1), lines("app/other.py", 1)], sources),
    ).toEqual(["pkg/mod.py"]);
  });

  it("keeps no finding when no directory holds a changed file and no layout names the module", () => {
    const sources = [cart(bind("Client", "httpx", "Client"))];
    expect(named(["app.cart.Client"], [lines(CART, 2), lines("app/impl.py", 1)], sources)).toEqual([]);
    const nested = [cart(bind("X", "other.pkg", "X"))];
    expect(named(["app.cart.X"], [lines(CART, 2), lines("elsewhere/pkg/impl.py", 1)], nested)).toEqual([]);
  });

  it("does not take the file name of a changed path for a directory", () => {
    const sources = [cart(bind("helper", "impl", "helper"))];
    // `impl` is a file (app/impl.py), not a directory: the directory query says no, the module search is unchanged
    expect(named(["app.cart.helper"], [lines(CART, 2), lines("other/impl.py", 1)], sources)).toEqual([CART]);
    expect(named(["app.cart.helper"], [lines(CART, 2)], sources)).toEqual([]);
  });
});

describe("S2: a member a class with a base class, a keyword or a decorator does not define", () => {
  const MOD = "pkg/mod.py";

  it("reports a member the class body does not define when the class has a base", () => {
    const sources = [
      source(MOD, parsed([cls("Base", 1, 3), def("go", 2, 3, 0), cls("Child", 6, 8, { hasBases: true })])),
    ];
    expect(named(["pkg.mod.Child.go"], [lines(MOD, 3)], sources)).toEqual([MOD]);
  });

  it("keeps a member the class body defines, found and unchanged, a no finding even with a base", () => {
    const sources = [
      source(MOD, parsed([cls("Child", 6, 10, { hasBases: true }), def("stop", 7, 8, 0), def("go", 9, 10, 0)])),
    ];
    expect(named(["pkg.mod.Child.stop"], [lines(MOD, 10)], sources)).toEqual([]);
  });

  it("keeps a member the body does not define a no finding in a class with no base and no changed line outside its methods", () => {
    const sources = [source(MOD, parsed([cls("Child", 6, 10), def("stop", 7, 8, 0), def("go", 9, 10, 0)]))];
    expect(named(["pkg.mod.Child.other"], [lines(MOD, 10)], sources)).toEqual([]);
    expect(named(["pkg.mod.Child.other"], [lines(MOD, 6)], sources)).toEqual([MOD]);
  });

  it("reads each class level of a nested class by its own base", () => {
    const withBaseInner = [
      source(MOD, parsed([cls("Outer", 1, 9), cls("Inner", 2, 9, { parent: 0, hasBases: true }), def("go", 3, 4, 1)])),
    ];
    expect(named(["pkg.mod.Outer.Inner.other"], [lines(MOD, 4)], withBaseInner)).toEqual([MOD]);
    const withBaseOuter = [
      source(
        MOD,
        parsed([cls("Outer", 1, 9, { hasBases: true }), cls("Inner", 2, 9, { parent: 0 }), def("go", 3, 4, 1)]),
      ),
    ];
    // Inner has no base and defines no `other`: only the outer class's base does not decide it
    expect(named(["pkg.mod.Outer.Inner.other"], [lines(MOD, 4)], withBaseOuter)).toEqual([]);
    expect(named(["pkg.mod.Outer.other"], [lines(MOD, 4)], withBaseOuter)).toEqual([MOD]);
  });
});

describe("S3: a name the class body binds by a statement other than a direct def or class", () => {
  const MOD = "pkg/mod.py";
  const client = (rebound: string[]) =>
    source(MOD, parsed([cls("Client", 1, 9, { rebound }), def("get", 2, 3, 0), def("post", 5, 6, 0)]));

  it("reports a member bound again by an assignment although its own def holds no changed line", () => {
    expect(named(["pkg.mod.Client.get"], [lines(MOD, 8)], [client(["get"])])).toEqual([MOD]);
    expect(named(["pkg.mod.Client.get"], [lines(MOD, 8)], [client([])])).toEqual([]);
  });

  it("reports a member a nested def under an if of the class body binds", () => {
    expect(named(["pkg.mod.Client.get"], [lines(MOD, 6)], [client(["get"])])).toEqual([MOD]);
  });

  it("reports a name the class body imports directly", () => {
    const sources = [source(MOD, parsed([cls("Client", 1, 4, { rebound: ["helper"] }), def("get", 2, 3, 0)]))];
    expect(named(["pkg.mod.Client.helper"], [lines(MOD, 3)], sources)).toEqual([MOD]);
  });

  it("answers by the name asked for: another name in the set decides nothing", () => {
    expect(named(["pkg.mod.Client.post"], [lines(MOD, 3)], [client(["get"])])).toEqual([]);
  });
});

describe("S4: a name a function declares global and an attribute path assigned at module scope", () => {
  const MOD = "pkg/mod.py";

  it("reports a name that is in the module's rebound list because a global statement declares it", () => {
    const sources = [source(MOD, parsed([def("price", 1, 2), def("use_fast", 9, 11)], [], { rebound: ["price"] }))];
    expect(named(["pkg.mod.price"], [lines(MOD, 11)], sources)).toEqual([MOD]);
    const none = [source(MOD, parsed([def("price", 1, 2), def("use_fast", 9, 11)]))];
    expect(named(["pkg.mod.price"], [lines(MOD, 11)], none)).toEqual([]);
  });

  const withAttrs = (paths: string[]) =>
    source(MOD, parsed([cls("Client", 1, 3), def("get", 2, 3, 0)], [], { reboundAttrs: paths }));

  it("reports a rest that equals a recorded attribute path, or goes on beyond it", () => {
    expect(named(["pkg.mod.Client.get"], [lines(MOD, 9)], [withAttrs(["Client.get"])])).toEqual([MOD]);
    expect(named(["pkg.mod.Client.get.cache"], [lines(MOD, 9)], [withAttrs(["Client.get"])])).toEqual([MOD]);
  });

  it("does not report a rest shorter than the recorded path, a sibling path, or a file with no path", () => {
    expect(named(["pkg.mod.Client"], [lines(MOD, 9)], [withAttrs(["Client.get"])])).toEqual([]);
    expect(named(["pkg.mod.Client.get"], [lines(MOD, 9)], [withAttrs(["Client.post"])])).toEqual([]);
    expect(named(["pkg.mod.Client.get"], [lines(MOD, 9)], [withAttrs([])])).toEqual([]);
  });

  it("holds in a file a hop reaches", () => {
    const mod = source("pkg/mod.py", parsed([], [bind("Client", "impl", "Client", 1)]));
    const impl = source(
      "pkg/impl.py",
      parsed([cls("Client", 1, 3), def("get", 2, 3, 0)], [], { reboundAttrs: ["Client.get"] }),
    );
    const diff = [lines("pkg/mod.py", 1), lines("pkg/impl.py", 9)];
    expect(named(["pkg.mod.Client.get"], diff, [mod, impl])).toEqual(["pkg/mod.py"]);
  });

  it("reads __proto__ as an ordinary part of a path", () => {
    const sources = [withAttrs(["Client.__proto__"])];
    expect(named(["pkg.mod.Client.__proto__"], [lines(MOD, 9)], sources)).toEqual([MOD]);
    expect(named(["pkg.mod.Client.constructor"], [lines(MOD, 9)], sources)).toEqual([]);
  });
});

describe("S6: the suffix query before the same-file answer", () => {
  it("reports a package's own __init__.py importing a changed test-named submodule", () => {
    const init = source(
      "mylib/__init__.py",
      parsed([], [bind("test_helpers", "", "test_helpers", 1)], { rebound: ["VERSION"] }),
    );
    const diff = [lines("mylib/__init__.py", 3), lines("mylib/test_helpers.py", 2)];
    expect(named(["mylib.test_helpers.make"], diff, [init])).toEqual(["mylib/__init__.py"]);
  });
});

describe("the answers that stay false", () => {
  const MOD = "pkg/mod.py";

  it("keeps a method the change leaves alone in a class with no base (pass-py-other-method)", () => {
    const sources = [source(MOD, parsed([cls("Installer", 1, 9), def("run", 2, 4, 0), def("prompt", 6, 8, 0)]))];
    expect(named(["pkg.mod.Installer.prompt"], [lines(MOD, 3)], sources)).toEqual([]);
  });

  it("keeps a member found and unchanged in a class with a base", () => {
    const sources = [
      source(MOD, parsed([cls("Installer", 1, 9, { hasBases: true }), def("run", 2, 4, 0), def("prompt", 6, 8, 0)])),
    ];
    expect(named(["pkg.mod.Installer.prompt"], [lines(MOD, 3)], sources)).toEqual([]);
  });

  it("keeps a followed import whose module no changed path names, as a file or as a directory", () => {
    const sources = [source(MOD, parsed([], [bind("Client", "httpx", "Client")]))];
    expect(named(["pkg.mod.Client"], [lines(MOD, 1), lines("other/thing.py", 1)], sources)).toEqual([]);
  });

  it("keeps a patched definition that holds no changed line", () => {
    const sources = [source(MOD, parsed([def("total", 1, 3), def("other", 5, 6)]))];
    expect(named(["pkg.mod.total"], [lines(MOD, 5)], sources)).toEqual([]);
  });
});
