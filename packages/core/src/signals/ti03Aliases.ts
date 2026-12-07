import type { DiffFile } from "../diff/unified.js";
import { sourceLanguage } from "../sourceLanguage.js";
import type { PythonTestIndex } from "../testIndex/pythonSides.js";
import type { PythonIndexFile } from "../testIndex/pythonTypes.js";
import type { TestSourceSide, TestSources } from "../testSources.js";
import { parseJsTestCall, TI03_TAIL_TRIGGERS } from "./testLines.js";

/** A Python file's alias bindings: a local name and the dotted name it stands for. */
type AliasMap = ReadonlyMap<string, string>;

/**
 * The alias maps TI03 and TI04 resolve skip and focus spellings with. For Python (`@pt.mark.skip` is
 * `@pytest.mark.skip` under `import pytest as pt`) they come from the Python test index only: its `aliases` field, the
 * top-level `import` and `from ... import` bindings the interpreter's own parser read. For JS/TS
 * (`d("all", ...)` is `describe.skip("all", ...)` under `const d = describe.skip`) they come from the JS/TS test index's
 * own parse (`readConstAliases`): the same-file top-level `const` aliases bound exactly once, counted on each side's own
 * text. Core reads no import statement and no declaration itself.
 */
export interface Ti03Aliases {
  /**
   * The base side's map of a path: undefined for a path that is neither Python nor JS/TS, no sources and a side the index
   * did not index. A deleted JS/TS file's map serves its path on the base side.
   */
  base(path: string): AliasMap | undefined;
  /** The head side's map of a path, under the same rule. */
  head(path: string): AliasMap | undefined;
  /**
   * The maps for a diff entry: removed lines read with `base`, added lines with `head`. A Python side with no text at all
   * (a drop such as `missing`, or the old path of a rename from a non-test path) takes the other side's map when that
   * side's file was indexed; a Python side whose text was held but not indexed (no Python index, or a refusal of the file)
   * has none, and borrows nothing. A JS/TS side never borrows: it has its own map or none.
   */
  forFile(file: DiffFile): { base?: AliasMap; head?: AliasMap };
}

/** What one side knows of one path: no text at all, text the index did not read, or the map of an indexed file. */
type SideState = { text: false } | { text: true; map: AliasMap | undefined };

const NO_TEXT: SideState = { text: false };

/** The text-holding paths of one side of the sources; empty for an unavailable side. */
function heldPaths(side: TestSourceSide | undefined): ReadonlySet<string> {
  if (side === undefined || !("files" in side)) return new Set();
  return new Set(side.files.map((file) => file.path));
}

/** A side's own map when it held text (possibly none), else the other side's map when that side held text. */
function mapOrBorrowed(self: SideState, other: SideState): AliasMap | undefined {
  if (self.text) return self.map;
  return other.text ? other.map : undefined;
}

/** The Python spellings of TI03's tail table: the dotted names a Python alias target is compared with. */
let pythonSkipNames: readonly string[] | undefined;

function pythonSkipSpellings(): readonly string[] {
  pythonSkipNames ??= TI03_TAIL_TRIGGERS.filter((table) => table.languages.includes("python")).flatMap(
    (table) => table.spellings,
  );
  return pythonSkipNames;
}

/**
 * The names of a file's head-side alias map that bind a skip or a focus, for the long-line rule's alias check: in a
 * JS/TS file, a name whose spelling, read as a call (`parseJsTestCall`), carries a token (`maybe` bound to the it-skip
 * spelling counts, an alias of plain `it` does not); in a Python file, a name whose target is a Python spelling of
 * `TI03_TAIL_TRIGGERS` or a dotted prefix of one at a `.` boundary (`pt` bound to `pytest`, `m` to `pytest.mark`). An
 * absent map has no names, as TI03 treats it.
 */
export function tailAliasNames(map: AliasMap | undefined, path: string): string[] {
  if (map === undefined) return [];
  const names: string[] = [];
  const language = sourceLanguage(path);
  if (language === "ts" || language === "js") {
    for (const [name, spelling] of map) {
      const parsed = parseJsTestCall(`${spelling}()`);
      if (parsed !== null && parsed.token !== "none") names.push(name);
    }
    return names;
  }
  if (language !== "py") return names;
  const spellings = pythonSkipSpellings();
  for (const [name, target] of map) {
    if (spellings.some((spelling) => spelling === target || spelling.startsWith(`${target}.`))) names.push(name);
  }
  return names;
}

function pairsOf(file: PythonIndexFile): AliasMap {
  const map = new Map<string, string>();
  for (const [local, target] of file.aliases ?? []) map.set(local, target);
  return map;
}

/**
 * Builds the alias lookup of one `check()` run from the test sources (which side holds which path's text) and the Python
 * test index. One rule for every file: a side whose text the sources held and whose index entry is parsed uses that
 * entry's `aliases` (none given: an empty map); a side whose text was held but not indexed has no map; a side without
 * text borrows the other side's map as `forFile` says. Maps are built when first asked for and kept.
 *
 * A JS/TS path (`sourceLanguage` is `ts` or `js`) takes its map from `js` (the touched files' sides, by each side's own
 * path) and, on the base side, from `deletedBase` (the deleted files' base maps); a side with no entry in them has none.
 * `forFile` returns the base map of the old path and the head map of the new one, each left out when absent.
 */
export function ti03Aliases(
  sources: TestSources | undefined,
  python: PythonTestIndex | undefined,
  js?: { base: ReadonlyMap<string, AliasMap>; head: ReadonlyMap<string, AliasMap> },
  deletedBase?: ReadonlyMap<string, AliasMap>,
): Ti03Aliases {
  const held = { base: heldPaths(sources?.base), head: heldPaths(sources?.head) };
  const index = { base: new Map<string, PythonIndexFile>(), head: new Map<string, PythonIndexFile>() };
  if (python !== undefined && python.available) {
    for (const file of python.base) index.base.set(file.path, file);
    for (const file of python.head) index.head.set(file.path, file);
  }
  const states = { base: new Map<string, SideState>(), head: new Map<string, SideState>() };

  const stateOf = (side: "base" | "head", path: string): SideState => {
    if (!path.endsWith(".py") || !held[side].has(path)) return NO_TEXT;
    let state = states[side].get(path);
    if (state === undefined) {
      const entry = index[side].get(path);
      state = { text: true, map: entry !== undefined && entry.result.parsed ? pairsOf(entry) : undefined };
      states[side].set(path, state);
    }
    return state;
  };

  const isJsTs = (path: string): boolean => {
    const language = sourceLanguage(path);
    return language === "ts" || language === "js";
  };
  const jsMap = (side: "base" | "head", path: string): AliasMap | undefined =>
    side === "base" ? (js?.base.get(path) ?? deletedBase?.get(path)) : js?.head.get(path);

  const own = (side: "base" | "head", path: string): AliasMap | undefined => {
    if (isJsTs(path)) return jsMap(side, path);
    const state = stateOf(side, path);
    return state.text ? state.map : undefined;
  };

  return {
    base: (path) => own("base", path),
    head: (path) => own("head", path),
    forFile(file) {
      if (isJsTs(file.path)) {
        const base = jsMap("base", file.oldPath);
        const head = jsMap("head", file.path);
        return { ...(base === undefined ? {} : { base }), ...(head === undefined ? {} : { head }) };
      }
      if (!file.path.endsWith(".py")) return {};
      const base = stateOf("base", file.oldPath);
      const head = stateOf("head", file.path);
      const baseMap = mapOrBorrowed(base, head);
      const headMap = mapOrBorrowed(head, base);
      return {
        ...(baseMap === undefined ? {} : { base: baseMap }),
        ...(headMap === undefined ? {} : { head: headMap }),
      };
    },
  };
}
