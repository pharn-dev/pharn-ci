import { describe, expect, it } from "vitest";
import type { DiffFile } from "../src/diff/unified.js";
import { STEP_UNITS } from "../src/signals/mockTargets.js";
import { endsWithModule, holdsChangedPython, moduleSuffixIndex } from "../src/signals/pythonModuleSuffixes.js";

// CORE-643 review fixes, R1: the reversed trie of the changed Python module paths and its charged suffix query.

const entry = (path: string, status: DiffFile["status"] = "modified", oldPath = path): DiffFile => ({
  path,
  oldPath,
  status,
  addedLines: [],
});

const free = () => true;
const ends = (diff: DiffFile[], parts: string[], shortest = 1) =>
  endsWithModule(moduleSuffixIndex(diff), parts, shortest, free);

describe("moduleSuffixIndex and endsWithModule", () => {
  it("finds a dotted name that ends a changed path under another source root", () => {
    const diff = [entry("libs/pricing/pricing/core.py")];
    expect(ends(diff, ["pricing", "core"], 2)).toBe(true);
    expect(ends(diff, ["pricing", "core", "compute"], 2)).toBe(true);
    expect(ends(diff, ["core"], 1)).toBe(true);
  });

  it("answers false when no prefix of the name ends a changed path", () => {
    const diff = [entry("libs/pricing/pricing/core.py")];
    expect(ends(diff, ["httpx", "Client"], 1)).toBe(false);
    expect(ends(diff, ["pricing", "other"], 2)).toBe(false);
    expect(ends(diff, ["core", "pricing"], 2)).toBe(false);
  });

  it("tries only the prefixes from `shortest` on", () => {
    const diff = [entry("vendor/core.py")];
    expect(ends(diff, ["pricing", "core", "compute"], 3)).toBe(false);
    expect(ends(diff, ["pricing", "core", "compute"], 2)).toBe(false);
    expect(ends(diff, ["core", "compute"], 1)).toBe(true);
  });

  it("drops a trailing __init__ so the module is the directory", () => {
    const diff = [entry("libs/pkg/sub/__init__.py")];
    expect(ends(diff, ["pkg", "sub"], 2)).toBe(true);
    expect(ends(diff, ["sub", "__init__"], 2)).toBe(false);
    // a root __init__.py names no module
    expect(ends([entry("__init__.py")], ["__init__"], 1)).toBe(false);
  });

  it("counts test-named paths and paths whose segments are not identifiers", () => {
    expect(ends([entry("tests/helpers/fixtures.py")], ["helpers", "fixtures"], 2)).toBe(true);
    expect(ends([entry("my-libs/some pkg/core.py")], ["some pkg", "core"], 2)).toBe(true);
  });

  it("ignores a deleted entry and a path that is not .py, and reads a renamed entry by its new path", () => {
    expect(ends([entry("libs/pkg/core.py", "deleted")], ["pkg", "core"], 2)).toBe(false);
    expect(ends([entry("libs/pkg/core.pyi")], ["pkg", "core"], 2)).toBe(false);
    expect(ends([entry("libs/pkg/core.txt")], ["pkg", "core"], 2)).toBe(false);
    const renamed = entry("libs/pkg/core.py", "renamed", "libs/old/core.py");
    expect(ends([renamed], ["pkg", "core"], 2)).toBe(true);
    expect(ends([renamed], ["old", "core"], 2)).toBe(false);
  });

  it("keeps only the last 32 segments of a path", () => {
    const parts = Array.from({ length: 40 }, (_, i) => `d${i}`);
    const diff = [entry(`${parts.join("/")}.py`)];
    const index = moduleSuffixIndex(diff);
    const last32 = parts.slice(-32);
    expect(endsWithModule(index, last32, 32, free)).toBe(true);
    // a 33-part name cannot be a suffix: the first segment was never recorded
    expect(endsWithModule(index, parts.slice(-33), 33, free)).toBe(false);
  });

  it("charges part.length + STEP_UNITS per step and answers exhausted when a charge is refused", () => {
    const diff = [entry("libs/pricing/pricing/core.py")];
    const index = moduleSuffixIndex(diff);
    let spent = 0;
    const found = endsWithModule(index, ["pricing", "core"], 2, (units) => {
      spent += units;
      return true;
    });
    expect(found).toBe(true);
    expect(spent).toBe("core".length + STEP_UNITS + "pricing".length + STEP_UNITS);
    expect(endsWithModule(index, ["pricing", "core"], 2, () => false)).toBe("exhausted");
    let left = 1;
    expect(
      endsWithModule(index, ["pricing", "core"], 2, () => {
        left -= 1;
        return left >= 0;
      }),
    ).toBe("exhausted");
  });

  it("treats __proto__, constructor and toString as ordinary segments", () => {
    const diff = [entry("libs/__proto__/constructor.py")];
    expect(ends(diff, ["__proto__", "constructor"], 2)).toBe(true);
    expect(ends(diff, ["toString"], 1)).toBe(false);
    expect(ends(diff, ["hasOwnProperty", "constructor"], 2)).toBe(false);
    expect(ends([entry("a/toString.py")], ["toString"], 1)).toBe(true);
  });
});

// CORE-643 round 2, S1: the directory trie and its charged query.
const holds = (diff: DiffFile[], parts: string[], count = parts.length) =>
  holdsChangedPython(moduleSuffixIndex(diff), parts, count, free);

describe("holdsChangedPython", () => {
  it("finds a directory that holds a changed Python file at any depth and under any source root", () => {
    const diff = [entry("libs/pricing/pricing/sub/core.py")];
    expect(holds(diff, ["pricing"])).toBe(true);
    expect(holds(diff, ["pricing", "sub"])).toBe(true);
    expect(holds(diff, ["libs", "pricing", "pricing", "sub"])).toBe(true);
    expect(holds(diff, ["libs"])).toBe(true);
    expect(holds(diff, ["sub"])).toBe(true);
    expect(holds(diff, ["pricing", "libs"])).toBe(false);
    expect(holds(diff, ["core"])).toBe(false);
    expect(holds(diff, ["other"])).toBe(false);
  });

  it("reads only the first `count` parts, from the last of them back", () => {
    const diff = [entry("app/impl.py")];
    expect(holds(diff, ["app", "helper"], 1)).toBe(true);
    expect(holds(diff, ["app", "helper"], 2)).toBe(false);
    // a count of zero is the root, which holds every changed file
    expect(holds(diff, ["app"], 0)).toBe(true);
  });

  it("counts test-named paths and paths whose segments are not identifiers", () => {
    expect(holds([entry("tests/test_x.py")], ["tests"])).toBe(true);
    expect(holds([entry("my-libs/some pkg/core.py")], ["some pkg"])).toBe(true);
  });

  it("leaves out a deleted entry and a path that is not .py, and reads a renamed entry by its new path", () => {
    expect(holds([entry("pkg/core.py", "deleted")], ["pkg"])).toBe(false);
    expect(holds([entry("pkg/core.txt")], ["pkg"])).toBe(false);
    const renamed = entry("new/core.py", "renamed", "old/core.py");
    expect(holds([renamed], ["new"])).toBe(true);
    expect(holds([renamed], ["old"])).toBe(false);
  });

  it("does not take the file name for a directory", () => {
    expect(holds([entry("pkg/mod.py")], ["pkg", "mod"])).toBe(false);
    expect(holds([entry("pkg/mod.py")], ["mod"])).toBe(false);
  });

  it("keeps only the last 32 directory segments of a prefix", () => {
    const dirs = Array.from({ length: 40 }, (_, i) => `d${i}`);
    const diff = [entry(`${dirs.join("/")}/mod.py`)];
    expect(holds(diff, dirs.slice(-32))).toBe(true);
    expect(holds(diff, dirs.slice(-33))).toBe(false);
    // the shorter prefixes are recorded too, each with its own last 32 segments
    expect(holds(diff, dirs.slice(0, 20))).toBe(true);
  });

  it("treats __proto__, constructor and toString as ordinary segments", () => {
    expect(holds([entry("libs/__proto__/mod.py")], ["__proto__"])).toBe(true);
    expect(holds([entry("libs/__proto__/mod.py")], ["constructor"])).toBe(false);
    expect(holds([entry("libs/mod.py")], ["toString"])).toBe(false);
    expect(holds([entry("toString/mod.py")], ["toString"])).toBe(true);
  });

  it("charges part.length + STEP_UNITS per step and answers exhausted when a charge is refused", () => {
    const index = moduleSuffixIndex([entry("libs/pricing/core.py")]);
    let spent = 0;
    const found = holdsChangedPython(index, ["libs", "pricing"], 2, (units) => {
      spent += units;
      return true;
    });
    expect(found).toBe(true);
    expect(spent).toBe("pricing".length + STEP_UNITS + "libs".length + STEP_UNITS);
    expect(holdsChangedPython(index, ["libs", "pricing"], 2, () => false)).toBe("exhausted");
  });
});
