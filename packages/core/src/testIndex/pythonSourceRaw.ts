import { bad, checkArray, checkBool, checkInt, checkKeys, checkString, isObject, type Raw } from "./pythonRawChecks.js";
import {
  MAX_PYTHON_REBOUND_NAMES,
  type PythonSourceBinding,
  type PythonSourceDefinition,
  type PythonSourceIndexResult,
} from "./pythonTypes.js";
import { MAX_TEST_NAME_CHARS, type TestIndexRefusalReason } from "./types.js";

/** The reasons the interpreter gives for refusing one source file. */
const REFUSAL_REASONS: readonly string[] = ["syntax-error", "too-deep", "too-large", "parser-threw"];
const REFUSED_KEYS: readonly string[] = ["id", "parsed", "reason"];
const PARSED_KEYS: readonly string[] = ["id", "parsed", "defs", "binds", "star", "rebound", "reboundAttrs"];
const DEF_KEYS: readonly string[] = ["name", "kind", "line", "endLine", "parent"];
/** A class definition carries its `DEF_KEYS` and these two. */
const CLASS_DEF_KEYS: readonly string[] = [...DEF_KEYS, "hasBases", "rebound"];
const BIND_KEYS: readonly string[] = ["name", "level", "module", "attr", "plain"];

/**
 * A name checked: 1 to `MAX_TEST_NAME_CHARS` UTF-16 code units (JavaScript `length`). Every length of a source entry is
 * in UTF-16 units, as the script measures (`utf16_length`), so a name the script passes core passes too.
 */
function checkName(value: unknown, where: string, field: string): string {
  const text = checkString(value, where, field);
  if (text === "") return bad(where, `${field} is empty`);
  if (text.length > MAX_TEST_NAME_CHARS) return bad(where, `${field} is longer than ${MAX_TEST_NAME_CHARS}`);
  return text;
}

/**
 * The part of a dotted module name before its first dot, or the whole name; null when the name has an empty part (a
 * leading, trailing or doubled dot). One scan, no regular expression. The characters of a part are not tested: Python
 * allows non-ASCII identifiers, and a check the script's own output could fail would make the whole run `bad-output`.
 */
function firstPartOf(module: string): string | null {
  let first: string | null = null;
  let start = 0;
  for (let i = 0; i <= module.length; i++) {
    if (i === module.length || module.charCodeAt(i) === 46) {
      if (i === start) return null;
      if (first === null) first = module.slice(start, i);
      start = i + 1;
    }
  }
  return first;
}

/**
 * One definition, checked strictly. Its `kind` is read first (the entry must be an object and the kind a known string),
 * because a `def` has exactly `DEF_KEYS` and a `class` also `hasBases` and `rebound`. `tooLarge` is set when a class's
 * `rebound` list is past a cap; the refusal is decided by the caller after every other field has passed its check.
 */
function mapDef(
  value: unknown,
  position: number,
  defs: readonly PythonSourceDefinition[],
  where: string,
): { definition: PythonSourceDefinition; tooLarge: boolean } {
  if (!isObject(value)) return bad(where, "a definition is not an object");
  const kind = checkString(value.kind, where, "definition kind");
  if (kind !== "def" && kind !== "class") return bad(where, "definition kind is unknown");
  const raw = checkKeys(value, kind === "class" ? CLASS_DEF_KEYS : DEF_KEYS, where, "a definition");
  const name = checkName(raw.name, where, "definition name");
  const line = checkInt(raw.line, where, "definition line", 1);
  const endLine = checkInt(raw.endLine, where, "definition endLine", line);
  let parent: number | null = null;
  if (raw.parent !== null) {
    parent = checkInt(raw.parent, where, "definition parent", 0);
    if (parent >= position) return bad(where, "definition parent is not an earlier definition");
    if ((defs[parent] as PythonSourceDefinition).kind !== "class")
      return bad(where, "definition parent is not a class");
  }
  if (kind === "def") return { definition: { name, kind, line, endLine, parent }, tooLarge: false };
  const hasBases = checkBool(raw.hasBases, where, "definition hasBases");
  const rebound = mapRebound(raw.rebound, where);
  if (rebound === "too-large")
    return { definition: { name, kind, line, endLine, parent, hasBases, rebound: [] }, tooLarge: true };
  return { definition: { name, kind, line, endLine, parent, hasBases, rebound }, tooLarge: false };
}

function mapBind(value: unknown, where: string): PythonSourceBinding {
  const raw: Raw = checkKeys(value, BIND_KEYS, where, "a binding");
  const name = checkName(raw.name, where, "binding name");
  const level = checkInt(raw.level, where, "binding level", 0);
  if (level > MAX_TEST_NAME_CHARS) return bad(where, `binding level is above ${MAX_TEST_NAME_CHARS}`);
  const module = checkString(raw.module, where, "binding module");
  if (module.length > MAX_TEST_NAME_CHARS) return bad(where, `binding module is longer than ${MAX_TEST_NAME_CHARS}`);
  const first = module === "" ? null : firstPartOf(module);
  if (module === "") {
    if (level === 0) return bad(where, "binding module is empty at level 0");
  } else if (first === null) {
    return bad(where, "binding module has an empty part");
  }
  const attr = raw.attr === null ? null : checkName(raw.attr, where, "binding attr");
  if (attr === null && level > 0) return bad(where, "binding attr is null at a relative level");
  const plain = checkBool(raw.plain, where, "binding plain");
  if (plain && (level !== 0 || attr !== null || name !== first)) {
    return bad(where, "binding plain does not fit its shape");
  }
  return { name, level, module, attr, plain };
}

/**
 * The `rebound` list of a parsed entry, checked strictly: an array of non-empty strings. Over `MAX_PYTHON_REBOUND_NAMES`
 * entries (checked before any entry is read), or with one entry over `MAX_TEST_NAME_CHARS` UTF-16 units (found after
 * the scan, so a malformed entry still fails first), the source is refused: `"too-large"`, never cut.
 */
function mapRebound(value: unknown, where: string): string[] | "too-large" {
  if (!Array.isArray(value)) return bad(where, "rebound is not an array");
  if (value.length > MAX_PYTHON_REBOUND_NAMES) return "too-large";
  const names: string[] = [];
  let long = false;
  for (const entry of value) {
    const name = checkString(entry, where, "rebound name");
    if (name === "") return bad(where, "rebound name is empty");
    if (name.length > MAX_TEST_NAME_CHARS) long = true;
    names.push(name);
  }
  return long ? "too-large" : names;
}

/**
 * The `reboundAttrs` list of a parsed entry, checked strictly, in the order `mapRebound` checks its list: an array (else
 * bad); over `MAX_PYTHON_REBOUND_NAMES` entries is `"too-large"`, decided before any entry is read; each entry a string
 * of at least two non-empty dotted parts (one scan, no regular expression; else bad); after the scan, an entry over
 * `MAX_TEST_NAME_CHARS` UTF-16 units is `"too-large"`, never cut, so a malformed entry still fails first.
 */
function mapReboundAttrs(value: unknown, where: string): string[] | "too-large" {
  if (!Array.isArray(value)) return bad(where, "reboundAttrs is not an array");
  if (value.length > MAX_PYTHON_REBOUND_NAMES) return "too-large";
  const paths: string[] = [];
  let long = false;
  for (const entry of value) {
    const path = checkString(entry, where, "reboundAttrs path");
    let dots = 0;
    let start = 0;
    for (let i = 0; i <= path.length; i++) {
      if (i === path.length || path.charCodeAt(i) === 46) {
        if (i === start) return bad(where, "reboundAttrs path has an empty part");
        if (i < path.length) dots++;
        start = i + 1;
      }
    }
    if (dots === 0) return bad(where, "reboundAttrs path has fewer than two parts");
    if (path.length > MAX_TEST_NAME_CHARS) long = true;
    paths.push(path);
  }
  return long ? "too-large" : paths;
}

/**
 * One entry of the source part of the interpreter's output, checked strictly: exactly its keys, every length in UTF-16
 * units, the definitions' parents earlier class definitions. A failed check throws `BadOutput` naming the entry and the
 * field, never a value. `index` is the entry's position in the whole output, which its `id` must equal.
 */
export function mapSourceEntry(value: unknown, index: number): PythonSourceIndexResult {
  const where = `source entry ${index}`;
  if (!isObject(value)) return bad(where, "is not an object");
  if (value.parsed === false) {
    const raw = checkKeys(value, REFUSED_KEYS, where, "a refused entry");
    if (raw.id !== index) return bad(where, "id is not its position");
    const reason = checkString(raw.reason, where, "refusal reason");
    if (!REFUSAL_REASONS.includes(reason)) return bad(where, "refusal reason is unknown");
    return { parsed: false, reason: reason as TestIndexRefusalReason };
  }
  const raw = checkKeys(value, PARSED_KEYS, where, "a parsed entry");
  if (raw.id !== index) return bad(where, "id is not its position");
  if (raw.parsed !== true) return bad(where, "parsed is not a boolean");
  const definitions: PythonSourceDefinition[] = [];
  let tooLarge = false;
  for (const [position, entry] of checkArray(raw.defs, where, "defs").entries()) {
    const mapped = mapDef(entry, position, definitions, `${where} def ${position}`);
    if (mapped.tooLarge) tooLarge = true;
    definitions.push(mapped.definition);
  }
  const bindings = checkArray(raw.binds, where, "binds").map((entry, i) => mapBind(entry, `${where} bind ${i}`));
  const starImport = checkBool(raw.star, where, "star");
  const rebound = mapRebound(raw.rebound, where);
  const reboundAttrs = mapReboundAttrs(raw.reboundAttrs, where);
  if (tooLarge || rebound === "too-large" || reboundAttrs === "too-large")
    return { parsed: false, reason: "too-large" };
  return { parsed: true, definitions, bindings, starImport, rebound, reboundAttrs };
}
