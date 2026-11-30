import { readFailUnder } from "./failUnder.js";
import { gainsOpaque, isBuildOrDependencyEntry, type ListEntry, narrowedList, widenedList } from "./listCompare.js";
import { pyStrip } from "./pyWhitespace.js";
import type { CoverageOption, CoverageSection, CoverageSettings, CoverageValue } from "./readCoverage.js";
import { iniListEntries } from "./readCoverageIni.js";
import type { RuleFinding } from "./rules.js";
import { cutDetail, cutValue, printValue } from "./value.js";

/** `omit` patterns that name tests and nothing else, matched byte for byte: adding one skips no code the project ships. */
const TEST_PATTERNS: ReadonlySet<string> = new Set([
  "tests/*",
  "test/*",
  "*/tests/*",
  "*/test/*",
  "tests/**",
  "test/**",
  "*/conftest.py",
  "conftest.py",
  "*_test.py",
  "test_*.py",
]);

const UNSET = "(unset)";

/** An entry holding one of these cannot be said to match what it reads as: `$` (substitution), `[`, `]`, `{` and `}`. */
const OPAQUE_CHARS = /[$[\]{}]/;

const mark = (text: string): ListEntry =>
  OPAQUE_CHARS.test(text) ? { opaque: true, text } : { opaque: false, isString: true, text };

/**
 * The entries of a list option, by the syntax it was read in. INI: coverage.py's `getlist` (`iniListEntries`). TOML:
 * the items of an array of strings; any other value is one opaque entry. An entry that holds `$`, `[`, `]`, `{` or `}`
 * is opaque.
 */
function listOf(value: CoverageValue): ListEntry[] {
  switch (value.syntax) {
    case "ini":
      return iniListEntries(value.text).map(mark);
    case "toml": {
      const inner = value.value;
      if (inner.type === "array" && inner.items.every((item) => item.type === "string")) {
        return inner.items.flatMap((item) => (item.type === "string" ? [mark(item.value)] : []));
      }
      return [{ opaque: true, text: printValue(inner) }];
    }
    default:
      throw new Error(`unknown coverage value syntax: ${value satisfies never}`);
  }
}

/** Whether adding this head entry to `omit` skips nothing the project ships: a test pattern or a build directory. */
function excused(entry: ListEntry): boolean {
  if (entry.opaque) return false;
  const { text } = entry;
  return (
    TEST_PATTERNS.has(text) ||
    isBuildOrDependencyEntry(text) ||
    (text.startsWith("*/") && isBuildOrDependencyEntry(text.slice(2)))
  );
}

const isStatic = (entry: ListEntry): boolean => !entry.opaque;

const listText = (entries: readonly ListEntry[]): string =>
  cutValue(JSON.stringify(entries.map((entry) => entry.text)));

function found(
  severity: "block" | "warn",
  line: number | null,
  detail: string,
  base: string | null,
  head: string | null,
): RuleFinding {
  return {
    severity,
    line,
    detail: cutDetail(detail),
    ...(base === null ? {} : { base }),
    ...(head === null ? {} : { head }),
  };
}

const cannotCompare = (option: string): string =>
  `[run] ${option} cannot be compared: an entry holds $, [, ], { or }, so what it matches is not known.`;

/** `[run] omit` widened: a static head entry no base entry covers, apart from the excused ones. */
function omitFindings(
  base: CoverageSection | null,
  head: CoverageSection | null,
  mode: "block" | "warn",
): RuleFinding[] {
  const headOption = head?.get("omit");
  if (headOption === undefined) return [];
  const baseOption = base?.get("omit");
  const before = baseOption === undefined ? [] : listOf(baseOption.value);
  const after = listOf(headOption.value);
  const judged = after.filter((entry) => !excused(entry));
  const baseText = baseOption === undefined ? null : listText(before);
  if (widenedList(before.filter(isStatic), judged.filter(isStatic), "glob") === "widened") {
    const detail = `[run] omit widened: ${baseText ?? UNSET} → ${listText(after)}.`;
    return [found(mode, headOption.line, detail, baseText, listText(after))];
  }
  if (gainsOpaque(before, after) || gainsOpaque(after, before)) {
    return [found("warn", headOption.line, cannotCompare("omit"), baseText, listText(after))];
  }
  return [];
}

/**
 * coverage.py reads each `[run] source` entry literally, as a directory or a package name, never as a glob. An entry
 * holding `*` or `?` therefore covers nothing it would cover as a pattern: it is opaque, so a static base entry it
 * replaces (`lib` to `l*`) still decides.
 */
const literalSource = (entry: ListEntry): ListEntry =>
  !entry.opaque && /[*?]/.test(entry.text) ? { opaque: true, text: entry.text } : entry;

/** `[run] source` narrowed: set at both sides, a static base entry that no static head entry holds. */
function sourceFindings(
  base: CoverageSection | null,
  head: CoverageSection | null,
  mode: "block" | "warn",
): RuleFinding[] {
  const baseOption = base?.get("source");
  const headOption = head?.get("source");
  if (baseOption === undefined || headOption === undefined) return [];
  const before = listOf(baseOption.value).map(literalSource);
  const after = listOf(headOption.value).map(literalSource);
  if (narrowedList(before.filter(isStatic), after.filter(isStatic), "testpaths") === "narrowed") {
    const detail = `[run] source narrowed: ${listText(before)} → ${listText(after)}.`;
    return [found(mode, headOption.line, detail, listText(before), listText(after))];
  }
  if (gainsOpaque(before, after) || gainsOpaque(after, before)) {
    return [found("warn", headOption.line, cannotCompare("source"), listText(before), listText(after))];
  }
  return [];
}

/** A `fail_under` value as it is written, stripped: INI text, a TOML string, or the printed TOML value. */
function failUnderText(option: CoverageOption): string {
  const { value } = option;
  switch (value.syntax) {
    case "ini":
      return cutValue(pyStrip(value.text));
    case "toml":
      return cutValue(value.value.type === "string" ? pyStrip(value.value.value) : printValue(value.value));
    default:
      throw new Error(`unknown coverage value syntax: ${value satisfies never}`);
  }
}

/** `[report] fail_under` lowered or removed: judged only when the base value is readable, finite and above 0. */
function failUnderFindings(
  base: CoverageSection | null,
  head: CoverageSection | null,
  mode: "block" | "warn",
): RuleFinding[] {
  const baseOption = base?.get("fail_under");
  if (baseOption === undefined) return [];
  const was = readFailUnder(baseOption.value);
  if (was === null || was <= 0) return [];
  const before = failUnderText(baseOption);
  const headOption = head?.get("fail_under");
  if (headOption === undefined) {
    return [found(mode, null, `[report] fail_under removed: ${before} → ${UNSET}.`, before, null)];
  }
  const now = readFailUnder(headOption.value);
  if (now !== null && now >= was) return [];
  const after = failUnderText(headOption);
  return [found(mode, headOption.line, `[report] fail_under lowered: ${before} → ${after}.`, before, after)];
}

/**
 * Compares the coverage.py settings of a file at base and at head: `[run] omit` widened, `[run] source` narrowed and
 * `[report] fail_under` lowered or removed, each at the mode's severity, and a `warn` where an entry that holds `$`,
 * `[`, `]`, `{` or `}` was gained or dropped and no static entry decides. A base of null (the file is new at head)
 * judges nothing. An `omit` with no base key or no base section is an empty list, so one added to an existing file is
 * judged; `source` newly set or removed is not. An `omit` entry that names tests (a closed list) or a build or
 * dependency directory is excused.
 */
export function evaluateCoverageRules(
  base: CoverageSettings | null,
  head: CoverageSettings,
  mode: "block" | "warn",
): RuleFinding[] {
  if (base === null) return [];
  return [
    ...omitFindings(base.run, head.run, mode),
    ...sourceFindings(base.run, head.run, mode),
    ...failUnderFindings(base.report, head.report, mode),
  ];
}
