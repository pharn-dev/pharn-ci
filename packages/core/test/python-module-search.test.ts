import { describe, expect, it } from "vitest";
import {
  changedFileIndex,
  pythonPatchParts,
  resolveMock,
  resolvePythonModule,
  STEP_UNITS,
} from "../src/signals/mockTargets.js";

// CORE-643: the trie search over the changed paths gives what the loop it replaced gave, for every input.

/** The loop `resolveMock` ran before CORE-643, verbatim: the oracle. */
function oldLoop(parts: string[], changed: ReadonlyMap<string, string>): string | null {
  for (let k = parts.length - 1; k >= 1; k--) {
    const prefix = parts.slice(0, k).join("/");
    for (const candidate of [
      `${prefix}.py`,
      `${prefix}/__init__.py`,
      `src/${prefix}.py`,
      `src/${prefix}/__init__.py`,
    ]) {
      const target = changed.get(candidate);
      if (target !== undefined) return target;
    }
  }
  return null;
}

const NAMES = ["pkg", "mod", "src", "__init__", "a", "b", "util"];

/** A small deterministic generator, so the corpus is the same on every run. */
function lcg(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state * 1103515245 + 12345) % 2147483648;
    return state / 2147483648;
  };
}

function corpus(): { changed: Map<string, string>; specifiers: string[][] }[] {
  const random = lcg(643);
  const pick = <T>(list: readonly T[]): T => list[Math.floor(random() * list.length)] as T;
  const cases: { changed: Map<string, string>; specifiers: string[][] }[] = [];
  for (let n = 0; n < 300; n++) {
    const changed = new Map<string, string>();
    const count = 1 + Math.floor(random() * 6);
    for (let i = 0; i < count; i++) {
      const depth = 1 + Math.floor(random() * 4);
      const segments = Array.from({ length: depth }, () => pick(NAMES));
      const shape = Math.floor(random() * 6);
      let key = `${segments.join("/")}.py`;
      if (shape === 1) key = `${segments.join("/")}/__init__.py`;
      if (shape === 2) key = `src/${segments.join("/")}.py`;
      if (shape === 3) key = `src/${segments.join("/")}/__init__.py`;
      if (shape === 4) key = `${segments.join("/")}-x/${pick(NAMES)}.py`;
      if (shape === 5) key = `${segments.join("/")}.pyi`;
      const renamed = random() < 0.2;
      changed.set(key, renamed ? `new/${key}` : key);
      if (renamed) changed.set(`old/${key}`, `new/${key}`);
    }
    const specifiers: string[][] = [];
    for (let i = 0; i < 12; i++) {
      const length = 2 + Math.floor(random() * 7);
      specifiers.push(Array.from({ length }, () => pick(NAMES)));
    }
    cases.push({ changed, specifiers });
  }
  return cases;
}

const EDGE_KEYS = [
  "__init__.py",
  "pkg/__init__.py",
  "src/__init__.py",
  "src/src/__init__.py",
  "src/pkg/__init__.py",
  "src.py",
  "pkg/.py",
  "pkg.mod/x.py",
];

describe("resolvePythonModule against the loop it replaced", () => {
  it("gives the same file as the old loop on a generated corpus", () => {
    let hits = 0;
    for (const { changed, specifiers } of corpus()) {
      const index = changedFileIndex(changed);
      for (const parts of specifiers) {
        const found = resolvePythonModule(parts, index, parts.length - 1, 1);
        const expected = oldLoop(parts, changed);
        expect(found === null || found === "exhausted" ? null : index.paths[found.id]).toBe(expected);
        if (expected !== null) hits++;
        const mock = { callee: "patch" as const, specifier: parts.join(".") };
        expect(resolveMock("tests/test_x.py", mock, changed)).toBe(expected);
      }
    }
    expect(hits, "the corpus reaches changed files").toBeGreaterThan(300);
  });

  it("gives the same file on the edge keys", () => {
    const changed = new Map(EDGE_KEYS.map((key) => [key, key]));
    const index = changedFileIndex(changed);
    for (const first of NAMES) {
      for (const second of NAMES) {
        for (const third of [...NAMES, "x"]) {
          const parts = [first, second, third];
          const found = resolvePythonModule(parts, index, parts.length - 1, 1);
          expect(found === null || found === "exhausted" ? null : index.paths[found.id], parts.join(".")).toBe(
            oldLoop(parts, changed),
          );
        }
      }
    }
  });

  it("gives every distinct new path one id, in map order, and a rename's old and new keys the same id", () => {
    const changed = new Map([
      ["pkg/a.py", "pkg/a.py"],
      ["old.py", "new.py"],
      ["new.py", "new.py"],
      ["pkg/b.py", "pkg/b.py"],
    ]);
    const index = changedFileIndex(changed);
    expect(index.paths).toEqual(["pkg/a.py", "new.py", "pkg/b.py"]);
    for (const [path, id] of index.idOf) expect(index.paths[id]).toBe(path);
    expect(index.idOf.size).toBe(3);
  });

  it("answers within a window of prefix lengths", () => {
    const changed = new Map([
      ["a.py", "a.py"],
      ["a/b.py", "a/b.py"],
      ["a/b/c.py", "a/b/c.py"],
    ]);
    const index = changedFileIndex(changed);
    const parts = ["a", "b", "c", "d"];
    const at = (longest: number, shortest: number) => {
      const found = resolvePythonModule(parts, index, longest, shortest);
      return found === null || found === "exhausted" ? null : { path: index.paths[found.id], k: found.k };
    };
    expect(at(3, 1)).toEqual({ path: "a/b/c.py", k: 3 });
    expect(at(2, 1)).toEqual({ path: "a/b.py", k: 2 });
    expect(at(1, 1)).toEqual({ path: "a.py", k: 1 });
    expect(at(3, 4)).toBeNull();
    expect(at(2, 3)).toBeNull();
    expect(at(99, 1)).toEqual({ path: "a/b/c.py", k: 3 });
  });

  it("calls charge once per part walked with its length plus STEP_UNITS, and stops when it refuses", () => {
    const index = changedFileIndex(new Map([["pkg/mod.py", "pkg/mod.py"]]));
    const charged: number[] = [];
    const found = resolvePythonModule(["pkg", "mod", "x", "y"], index, 4, 1, (units) => {
      charged.push(units);
      return true;
    });
    // `x` has no child below pkg/mod: the walk stops there, after charging it.
    expect(charged).toEqual([3 + STEP_UNITS, 3 + STEP_UNITS, 1 + STEP_UNITS]);
    expect(found).toMatchObject({ k: 2 });

    let calls = 0;
    const refused = resolvePythonModule(["pkg", "mod", "x"], index, 3, 1, () => {
      calls++;
      return calls < 2;
    });
    expect(refused).toBe("exhausted");
    expect(calls).toBe(2);
  });

  it("reads the five Python callees as one path and no other callee", () => {
    for (const callee of [
      "patch",
      "mock.patch",
      "unittest.mock.patch",
      "mocker.patch",
      "monkeypatch.setattr",
    ] as const) {
      expect(pythonPatchParts({ callee, specifier: "a.b" })).toEqual(["a", "b"]);
    }
    expect(pythonPatchParts({ callee: "vi.mock", specifier: "a.b" })).toBeNull();
    expect(pythonPatchParts({ callee: "patch", specifier: "a" })).toBeNull();
    expect(pythonPatchParts({ callee: "patch", specifier: "a.b-c" })).toBeNull();
    expect(pythonPatchParts({ callee: "patch", specifier: null })).toBeNull();
  });
});
