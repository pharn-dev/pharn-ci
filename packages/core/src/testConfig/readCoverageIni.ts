import { COVERAGE_OPTIONS, COVERAGE_PATHS_SECTION } from "./coverageOptions.js";
import { pyIndent, pyRstrip, pyStrip } from "./pyWhitespace.js";
import type { CoverageFileOutcome, CoverageOption, CoverageSection } from "./readCoverage.js";
import { MAX_CONFIG_CHARS } from "./value.js";

/** The longest list entry (a `omit` or `source` pattern) TI09 reads; a longer one refuses its side as `too-large`. */
export const MAX_COVERAGE_ENTRY_CHARS = 1024;

/** The options whose list entries are bounded. */
const LISTS: readonly string[] = ["omit", "source"];

/**
 * The entries of an INI list value as coverage.py's `getlist` reads it: split on newlines and on commas, each part
 * stripped with Python's `str.strip()`, empty parts dropped.
 */
export function iniListEntries(text: string): string[] {
  const entries: string[] = [];
  for (const line of text.split("\n")) {
    for (const part of line.split(",")) {
      const entry = pyStrip(part);
      if (entry !== "") entries.push(entry);
    }
  }
  return entries;
}

/** An option being read: its 1-based line and the parts of its value, joined once at the end (linear time). */
interface Pending {
  line: number;
  parts: string[];
}

/** The first `=` or `:` of a line, or -1. */
function delimiterAt(clean: string): number {
  for (let i = 0; i < clean.length; i++) {
    if (clean[i] === "=" || clean[i] === ":") return i;
  }
  return -1;
}

/** The section choice: coverage.py's `[coverage:<name>]` when it exists, else (`.coveragerc` only) `[<name>]`. */
function chosen(
  sections: ReadonlyMap<string, ReadonlyMap<string, Pending>>,
  name: string,
  flavor: "coveragerc" | "shared",
): ReadonlyMap<string, Pending> | null {
  const prefixed = sections.get(`coverage:${name}`);
  if (prefixed !== undefined) return prefixed;
  return flavor === "coveragerc" ? (sections.get(name) ?? null) : null;
}

/**
 * Reads the coverage.py settings of an INI file as Python 3.13 `configparser` (strict, no inline comments, no
 * interpolation) shows them to coverage.py 7.18.1a0. The `coveragerc` flavor is a `.coveragerc`, every section of which
 * is checked; the `shared` flavor is `setup.cfg` or `tox.ini`, where only the `[coverage:*]` sections and `[DEFAULT]`
 * are checked and every other section is only followed for headers and continuation lines, so the pytest reading of
 * those files (`readIni.ts`) is untouched.
 *
 * Written by hand as one linear scan with no backtracking pattern: lines split on `\r\n`, `\r` and `\n` only; every
 * strip, indent and whitespace decision uses Python's whitespace (`pyWhitespace.ts`). A full-line `#` or `;` comment is
 * skipped; a blank line inside an open value adds an empty part and a comment adds nothing; a line indented deeper
 * than its option continues the value. A header is a `[` line whose last `]` is not its second character, named by
 * the text between them. Options are folded to lower case. The text is refused as `invalid-ini` for a line before
 * any header (configparser's `MissingSectionHeaderError`, which refuses the whole file), a duplicate section or option
 * in a checked section, a line with no `=` or `:` or with an empty option name, and an indented first option line of a
 * section. That last one is a fail-closed choice of the design, not configparser behaviour: configparser reads
 * `[run]` then `  omit = x` as `omit = x`. A repeated `[DEFAULT]` merges into one, and an option repeated across its
 * copies is refused. The `[DEFAULT]` options are merged under each chosen section that exists, the section's own option
 * winning. Text over `MAX_CONFIG_CHARS` or a list entry over `MAX_COVERAGE_ENTRY_CHARS` is refused as `too-large`.
 */
export function readCoverageIni(text: string, flavor: "coveragerc" | "shared"): CoverageFileOutcome {
  if (text.length > MAX_CONFIG_CHARS) return { refused: "too-large" };
  const invalid: CoverageFileOutcome = { refused: "invalid-ini" };
  const lines = text.split(/\r\n|\r|\n/);
  const sections = new Map<string, Map<string, Pending>>();
  const defaults = new Map<string, Pending>();
  let started = false;
  let target: Map<string, Pending> | null = null;
  let open: Pending | null = null;
  let optionOpen = false;
  let firstOption = false;
  let indentLevel = 0;

  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i] as string;
    const clean = pyStrip(raw);
    if (clean === "") {
      if (open !== null) open.parts.push("");
      continue;
    }
    if (clean[0] === "#" || clean[0] === ";") continue;
    const indent = pyIndent(raw);
    if (optionOpen && indent > indentLevel) {
      if (open !== null) open.parts.push(clean);
      continue;
    }
    indentLevel = indent;

    const close = clean.lastIndexOf("]");
    if (clean[0] === "[" && close >= 2) {
      const name = clean.slice(1, close);
      started = true;
      optionOpen = false;
      open = null;
      firstOption = true;
      if (name === "DEFAULT") {
        target = defaults;
      } else if (flavor === "coveragerc" || name.startsWith("coverage:")) {
        if (sections.has(name)) return invalid;
        target = new Map<string, Pending>();
        sections.set(name, target);
      } else {
        target = null;
      }
      continue;
    }
    if (!started) return invalid;
    optionOpen = true;
    if (target === null) {
      open = null;
      firstOption = false;
      continue;
    }
    const at = delimiterAt(clean);
    if (at === -1) return invalid;
    const name = pyRstrip(clean.slice(0, at)).toLowerCase();
    if (name === "" || (firstOption && indent > 0) || target.has(name)) return invalid;
    const value = pyStrip(clean.slice(at + 1));
    open = { line: i + 1, parts: value === "" ? [] : [value] };
    target.set(name, open);
    firstOption = false;
  }

  const build = (name: "run" | "report"): CoverageSection | null => {
    const own = chosen(sections, name, flavor);
    if (own === null) return null;
    const out = new Map<string, CoverageOption>();
    for (const merged of [defaults, own]) {
      for (const [option, pending] of merged) {
        out.set(option, {
          value: { syntax: "ini", text: pyRstrip(pending.parts.join("\n")) },
          line: pending.line,
        });
      }
    }
    return out;
  };
  const run = build("run");
  const report = build("report");
  for (const section of [run, report]) {
    if (section === null) continue;
    for (const option of LISTS) {
      const value = section.get(option)?.value;
      if (
        value?.syntax === "ini" &&
        iniListEntries(value.text).some((entry) => entry.length > MAX_COVERAGE_ENTRY_CHARS)
      ) {
        return { refused: "too-large" };
      }
    }
  }
  return { settings: { run, report }, setsAny: setsAnyOption(sections, defaults, flavor) };
}

/**
 * Whether the file sets anything coverage.py reads, which makes `setup.cfg` or `tox.ini` its config file: a chosen
 * section on the option list (`COVERAGE_OPTIONS`) that holds, itself or through `[DEFAULT]`, one of that section's
 * options, or a chosen `paths` section that holds at least one option, itself or through `[DEFAULT]`. A misspelt option
 * counts for nothing.
 */
function setsAnyOption(
  sections: ReadonlyMap<string, ReadonlyMap<string, Pending>>,
  defaults: ReadonlyMap<string, Pending>,
  flavor: "coveragerc" | "shared",
): boolean {
  for (const [section, options] of COVERAGE_OPTIONS) {
    const own = chosen(sections, section, flavor);
    if (own === null) continue;
    for (const option of options) if (own.has(option) || defaults.has(option)) return true;
  }
  const paths = chosen(sections, COVERAGE_PATHS_SECTION, flavor);
  return paths !== null && (paths.size > 0 || defaults.size > 0);
}
