import type { DiffFile } from "../diff/unified.js";
import type { PythonSourceBinding, PythonSourceIndexFile } from "../testIndex/pythonTypes.js";
import type { TestModuleMock } from "../testIndex/types.js";
import { changedLinesOf, holdsChangedLine, type LineInterval } from "./changedLines.js";
import {
  type ChangedFileIndex,
  pythonPatchParts,
  resolveMock,
  resolvePythonModule,
  STEP_UNITS,
} from "./mockTargets.js";

/*
 * Tables keyed by a name that comes from source text or from a mock target are `Map`s (or `Map`s of `Map`s), never plain
 * objects, so `constructor`, `toString`, `__proto__` and `hasOwnProperty` are ordinary names. Tables keyed by a file are
 * arrays indexed by the file's id from `changedFileIndex`: the per-file tables and the outer level of the memo. So no
 * lookup hashes a path; a path is hashed only while the changed-file index and the lookup are built.
 */

export { STEP_UNITS };

/**
 * The charged units one `detectTI12` call may spend on Python definition lookups, a fixed number that no input grows:
 * not the sources, the diff, the bindings or the mocks. Each charged unit pays for a constant amount of work (one code
 * unit hashed, copied or compared, or per `STEP_UNITS` a few `Map` operations on a name key, a few array reads by file id
 * or one binary search over at most `MAX_KEPT_LINES` intervals); no charged operation hashes or compares a path.
 *
 * Its size is an estimate, not a bound. A realistic three-hop mock (`mocker.patch("pkg.a.X.go")`) costs about 450 units:
 * the first walk about 53, each of three followed `from` bindings about 105 (cap scan, key, miss, candidate, a ten-unit
 * dotted name and its three-part walk), the last lookup about 74. The worst ordinary mock at the caps (a 32-part rest of
 * 1000 units and three hops each through a plain binding with a 500-unit imported name) costs about 17,800. So 2^25 units
 * hold about 74,000 distinct realistic mocks, or about 1,880 distinct mocks at the caps, in one call, and a repeated
 * target costs only its memo key. The size is chosen so the charged part stays a constant amount of work, on the order
 * of 10^8 primitive operations, which is estimated (not measured) at well under a second on Node 24. That an ordinary
 * change stays far below it is an estimate: a change that spends it keeps today's warning for every Python mock of the
 * call, the side that reports more.
 */
export const LOOKUP_BUDGET_UNITS = 33_554_432;

/**
 * The most parts of a rest (the dotted name after the module a mock reaches), and the most UTF-16 units of it joined
 * with dots. 1000 is twice core's 500-unit name cap; 32 is a depth well past a usual package layout, not measured.
 * Neither is a correctness bound: past either, the mock keeps today's warning (it counts, naming the file reached).
 */
export const MAX_LOOKUP_PARTS = 32;
export const MAX_LOOKUP_CHARS = 1000;

/** The most import bindings followed in one lookup; a fourth is never followed, which also ends any cycle. */
const MAX_HOPS = 3;

interface Definition {
  /** The definition's position in its file's definitions (its members name it as their parent). */
  index: number;
  kind: "def" | "class";
  line: number;
  endLine: number;
}

interface Binding {
  level: number;
  module: string;
  attr: string | null;
  plain: boolean;
  /** `module` split on dots, empty for an empty module. */
  parts: readonly string[];
  /** The sum of the lengths of `parts`, without the dots. */
  partsLength: number;
}

/** What a read changed source file gives the lookup. */
interface FileTables {
  defs: Map<string, Definition[]>;
  members: Map<number, Map<string, Definition[]>>;
  bindings: Map<string, Binding[]>;
  lines: "all" | readonly LineInterval[];
  /** The directory parts of the file's path, split once when the lookup is built. */
  dir: readonly string[];
  /** `dirLength[i]` is the sum of the lengths of the first `i` directory parts, without the dots. */
  dirLength: readonly number[];
}

/** The lookup of one `detectTI12` call: the tables by file id, the memo, and the budget (see `LOOKUP_BUDGET_UNITS`). */
export interface PythonSourceLookup {
  /** By file id; null for a file with no readable source or no known changed lines (unread). */
  readonly tables: readonly (FileTables | null)[];
  /** By file id, then by hop count and rest. Only a decided answer is kept. */
  readonly memo: (Map<string, number | null> | undefined)[];
  /** Charged units spent so far; never above the budget. */
  spent: number;
  /** Set once a charge was refused; every later charge fails too. */
  exhausted: boolean;
  /** Spends `units` and returns true when they are left; otherwise sets `exhausted` and returns false. */
  charge(units: number): boolean;
}

function pushTo<K, V>(map: Map<K, V[]>, key: K, value: V): void {
  const list = map.get(key);
  if (list === undefined) map.set(key, [value]);
  else list.push(value);
}

function tablesFor(
  path: string,
  source: Extract<PythonSourceIndexFile["result"], { parsed: true }>,
  lines: "all" | readonly LineInterval[],
): FileTables {
  const defs = new Map<string, Definition[]>();
  const members = new Map<number, Map<string, Definition[]>>();
  const seenDefs = new Set<string>();
  for (const [index, raw] of source.definitions.entries()) {
    const key = `${raw.parent ?? "-"}\u0000${raw.name}\u0000${raw.line}\u0000${raw.endLine}`;
    if (seenDefs.has(key)) continue;
    seenDefs.add(key);
    const definition: Definition = { index, kind: raw.kind, line: raw.line, endLine: raw.endLine };
    if (raw.parent === null) {
      pushTo(defs, raw.name, definition);
    } else {
      let byName = members.get(raw.parent);
      if (byName === undefined) {
        byName = new Map();
        members.set(raw.parent, byName);
      }
      pushTo(byName, raw.name, definition);
    }
  }
  const bindings = new Map<string, Binding[]>();
  const seenBindings = new Set<string>();
  for (const raw of source.bindings) {
    const key = `${raw.name}\u0000${raw.level}\u0000${raw.module}\u0000${raw.attr ?? ""}\u0000${raw.attr === null}\u0000${raw.plain}`;
    if (seenBindings.has(key)) continue;
    seenBindings.add(key);
    pushTo(bindings, raw.name, bindingOf(raw));
  }
  const dir = path.split("/").slice(0, -1);
  const dirLength = [0];
  for (const part of dir) dirLength.push((dirLength[dirLength.length - 1] as number) + part.length);
  return { defs, members, bindings, lines, dir, dirLength };
}

function bindingOf(raw: PythonSourceBinding): Binding {
  const parts = raw.module === "" ? [] : raw.module.split(".");
  let partsLength = 0;
  for (const part of parts) partsLength += part.length;
  return { level: raw.level, module: raw.module, attr: raw.attr, plain: raw.plain, parts, partsLength };
}

/**
 * The lookup over the changed Python sources, built in one pass over the sources and one over the diff: for each id of
 * `files.paths` the top-level definitions by name, the members by parent and name, the bindings by name and the changed
 * lines from `changedLinesOf` on the file's diff entry (more than one non-deleted entry for a path gives `"unknown"`).
 * A changed file with no parsed source, or with unknown changed lines, has no tables and is unread. `budgetUnits` is
 * for tests; `detectTI12` never passes it.
 *
 * Why it is bounded. The work outside the charge is one pass over each input: the changed-file index, this build (one
 * pass over the source index, which core has already read and checked in full under its 64 MiB output cap, one over the
 * diff, and one read of two `Map`s per changed path), splitting each Python specifier, one id read per JavaScript mock,
 * and, on an exhausted call, the fallback pass of `detectTI12`. No path is hashed or compared after the build. Charged
 * work is at most `budgetUnits`, whatever the input: filler sources, long changed paths, thousands of same-name
 * bindings and mocks with distinct long rests all draw on the same fixed budget.
 *
 * A name bound again: the index gives only top-level `def`, `async def` and `class` statements and top-level imports, so
 * a name also assigned at top level, or bound again under `if` or `try`, is looked up through its top-level definition
 * or import alone (docs/LIMITS.md).
 */
export function pythonSourceLookup(
  sources: readonly PythonSourceIndexFile[] | undefined,
  diff: readonly DiffFile[],
  files: ChangedFileIndex,
  budgetUnits: number = LOOKUP_BUDGET_UNITS,
): PythonSourceLookup {
  const bySource = new Map<string, PythonSourceIndexFile["result"]>();
  for (const source of sources ?? []) if (!bySource.has(source.path)) bySource.set(source.path, source.result);
  const byPath = new Map<string, DiffFile[]>();
  for (const file of diff) if (file.status !== "deleted") pushTo(byPath, file.path, file);
  const tables: (FileTables | null)[] = [];
  for (const path of files.paths) {
    const result = bySource.get(path);
    const entries = byPath.get(path);
    let built: FileTables | null = null;
    if (result?.parsed && entries?.length === 1) {
      const lines = changedLinesOf(entries[0] as DiffFile);
      if (lines !== "unknown") built = tablesFor(path, result, lines);
    }
    tables.push(built);
  }
  let left = budgetUnits;
  const lookup: PythonSourceLookup = {
    tables,
    memo: tables.map(() => undefined),
    spent: 0,
    exhausted: false,
    charge(units: number): boolean {
      if (lookup.exhausted || units > left) {
        lookup.exhausted = true;
        return false;
      }
      left -= units;
      lookup.spent += units;
      return true;
    },
  };
  return lookup;
}

/** A file id, no file (the mock does not count), or the marker that the budget ran out. */
export type MockTarget = number | null | "exhausted";

/**
 * The cap scan of the parts from `from` on: `"capped"` when there are more than `MAX_LOOKUP_PARTS` of them or they are
 * longer than `MAX_LOOKUP_CHARS` joined with dots, `"exhausted"` when the budget ran out, else null. It stops at the
 * first part past either cap, so it reads at most 33 parts and 1001 units, before any key is built or any slice taken.
 */
function capScan(parts: readonly string[], from: number, lookup: PythonSourceLookup): "capped" | "exhausted" | null {
  if (!lookup.charge(STEP_UNITS)) return "exhausted";
  let chars = 0;
  for (let i = from; i < parts.length; i++) {
    if (i - from >= MAX_LOOKUP_PARTS) return "capped";
    const part = parts[i] as string;
    chars += part.length + (i > from ? 1 : 0);
    if (chars > MAX_LOOKUP_CHARS) return "capped";
    if (!lookup.charge(part.length)) return "exhausted";
  }
  return null;
}

/**
 * The file a mock of `mock` replaces, for TI12, as a file id: JavaScript and TypeScript mocks as `resolveMock` gives them;
 * a Python mock when the module search finds a changed file F and the parts left hold a changed definition. The parts
 * left after the module are looked up in F's HEAD definitions and import bindings, and the mock counts only when the
 * patched definition holds a changed line; every case the rule cannot decide keeps today's result (the mock counts,
 * with the last changed file the lookup reached): an unread file, a name not found, a name behind a star import, a rest
 * past a cap, a fourth import hop. A `"exhausted"` answer means the call's budget ran out.
 */
export function resolveMockTarget(
  testPath: string,
  mock: Pick<TestModuleMock, "callee" | "specifier">,
  changed: ReadonlyMap<string, string>,
  files: ChangedFileIndex,
  lookup: PythonSourceLookup,
): MockTarget {
  const parts = pythonPatchParts(mock);
  if (parts === null) {
    const target = resolveMock(testPath, mock, changed);
    return target === null ? null : (files.idOf.get(target) ?? null);
  }
  const hit = resolvePythonModule(parts, files, parts.length - 1, 1, lookup.charge);
  if (hit === null || hit === "exhausted") return hit;
  const capped = capScan(parts, hit.k, lookup);
  if (capped === "exhausted") return "exhausted";
  if (capped === "capped") return hit.id;
  return lookupIn(hit.id, parts.slice(hit.k), 0, lookup, files);
}

function memoKeyLength(rest: readonly string[]): number {
  let length = 2 + rest.length - 1;
  for (const part of rest) length += part.length;
  return length;
}

/** Whether the definition, or a member path under it that `rest` names from part `i`, holds a changed line. */
function definitionCounts(
  tables: FileTables,
  definition: Definition,
  rest: readonly string[],
  i: number,
  lookup: PythonSourceLookup,
): boolean | "exhausted" {
  if (i >= rest.length || definition.kind !== "class") {
    if (!lookup.charge(STEP_UNITS)) return "exhausted";
    return holdsChangedLine(tables.lines, definition.line, definition.endLine);
  }
  const candidates = tables.members.get(definition.index)?.get(rest[i] as string);
  if (candidates === undefined) return false;
  for (const member of candidates) {
    if (!lookup.charge(STEP_UNITS)) return "exhausted";
    const counted = definitionCounts(tables, member, rest, i + 1, lookup);
    if (counted !== false) return counted;
  }
  return false;
}

/** How many leading parts of `a` and `b` are equal. */
function sharedParts(a: readonly string[], b: readonly string[]): number {
  let shared = 0;
  while (shared < a.length && shared < b.length && a[shared] === b[shared]) shared++;
  return shared;
}

/** Follows one import binding of the file `file`; the answer is a file id, null, or `"exhausted"`. */
function followBinding(
  file: number,
  tables: FileTables,
  binding: Binding,
  rest: readonly string[],
  hops: number,
  lookup: PythonSourceLookup,
  files: ChangedFileIndex,
): MockTarget {
  if (hops >= MAX_HOPS) return file;
  const drop = binding.level === 0 ? 0 : binding.level - 1;
  if (drop > tables.dir.length) return null;
  const keptDir = binding.level === 0 ? 0 : tables.dir.length - drop;
  // M is the directory parts kept, then the module's parts; only its size is known until the caps are applied.
  const moduleCount = keptDir + binding.parts.length;
  let target: string[];
  let shortest: number;
  if (binding.plain) {
    // `import a.b` binds the package `a`: the dotted name followed is `a` and the parts left, and it is searched no
    // shorter than the leading parts it shares with the module the statement names.
    if (!lookup.charge(binding.module.length + STEP_UNITS)) return "exhausted";
    target = rest.slice();
    shortest = Math.max(1, sharedParts(target, binding.parts));
  } else {
    const restTail = rest.length - 1;
    const total = moduleCount + (binding.attr === null ? 0 : 1) + restTail;
    let chars = (tables.dirLength[keptDir] as number) + binding.partsLength + (binding.attr?.length ?? 0);
    for (let i = 1; i < rest.length; i++) chars += (rest[i] as string).length;
    if (total > MAX_LOOKUP_PARTS || chars + total - 1 > MAX_LOOKUP_CHARS) return file;
    if (!lookup.charge(chars + total)) return "exhausted";
    target = [...tables.dir.slice(0, keptDir), ...binding.parts];
    if (binding.attr !== null) target.push(binding.attr);
    for (let i = 1; i < rest.length; i++) target.push(rest[i] as string);
    shortest = Math.max(moduleCount, 1);
  }
  const hit = resolvePythonModule(target, files, target.length, shortest, lookup.charge);
  if (hit === null || hit === "exhausted") return hit;
  // `from . import near` in `pkg/__init__.py` (or `from pkg import near`): the name stands for the submodule, which the
  // longer prefixes already tried and found unchanged, so it never leads back into the same file.
  if (!binding.plain && binding.attr !== null && hit.k === moduleCount && hit.id === file) return null;
  if (hit.k === target.length) return hit.id;
  return lookupIn(hit.id, target.slice(hit.k), hops + 1, lookup, files);
}

function lookupIn(
  file: number,
  rest: readonly string[],
  hops: number,
  lookup: PythonSourceLookup,
  files: ChangedFileIndex,
): MockTarget {
  if (lookup.exhausted) return "exhausted";
  if (!lookup.charge(memoKeyLength(rest))) return "exhausted";
  const key = `${hops}:${rest.join(".")}`;
  const memo = lookup.memo[file] ?? new Map<string, number | null>();
  lookup.memo[file] = memo;
  const memoized = memo.get(key);
  if (memoized !== undefined) return memoized;
  if (!lookup.charge(STEP_UNITS)) return "exhausted";
  const answer = decide(file, rest, hops, lookup, files);
  if (answer !== "exhausted") memo.set(key, answer);
  return answer;
}

function decide(
  file: number,
  rest: readonly string[],
  hops: number,
  lookup: PythonSourceLookup,
  files: ChangedFileIndex,
): MockTarget {
  const tables = lookup.tables[file];
  if (tables === null || tables === undefined) return file;
  const name = rest[0] as string;
  const defs = tables.defs.get(name) ?? [];
  const bindings = tables.bindings.get(name) ?? [];
  if (defs.length === 0 && bindings.length === 0) return file;
  for (const definition of defs) {
    if (!lookup.charge(STEP_UNITS)) return "exhausted";
    const counted = definitionCounts(tables, definition, rest, 1, lookup);
    if (counted === "exhausted") return "exhausted";
    if (counted) return file;
  }
  for (const binding of bindings) {
    if (!lookup.charge(STEP_UNITS)) return "exhausted";
    const followed = followBinding(file, tables, binding, rest, hops, lookup, files);
    if (followed !== null) return followed;
  }
  return null;
}
