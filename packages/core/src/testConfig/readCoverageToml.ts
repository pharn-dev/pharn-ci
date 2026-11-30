import {
  parseTomlDocument,
  type TomlOrigin,
  type TomlTableValue,
  type TomlValue,
  valueAt,
} from "../dependencies/toml.js";
import { COVERAGE_OPTIONS, COVERAGE_PATHS_SECTION } from "./coverageOptions.js";
import type { CoverageFileOutcome, CoverageOption, CoverageSection } from "./readCoverage.js";
import { MAX_COVERAGE_ENTRY_CHARS } from "./readCoverageIni.js";
import { collectTomlEntries } from "./readToml.js";
import { type ConfigValue, MAX_CONFIG_CHARS } from "./value.js";

/** The options whose list entries are bounded. */
const LISTS: readonly string[] = ["omit", "source"];

/** Whether a value holds a string over the entry bound: an array item, or the value itself when it is a string. */
function overBound(value: ConfigValue): boolean {
  if (value.type === "string") return value.value.length > MAX_COVERAGE_ENTRY_CHARS;
  return value.type === "array" && value.items.some((item) => item.type === "string" && overBound(item));
}

/**
 * Reads the coverage.py settings of a TOML text from the nested TOML document, so a table reads the same whether it is
 * a header, dotted keys or an inline table. Two flavors. `pyproject` is `pyproject.toml`: the sections are the tables
 * `tool.coverage.run` and `tool.coverage.report`. `coveragerc-toml` is `.coveragerc.toml`, coverage.py's own file: each
 * section is chosen by key presence, as coverage.py's `_get_section` does, `tool.coverage.<name>` when that key path
 * exists (an implicit table included) and otherwise the top-level `<name>`; a chosen value that is not a table reads as
 * absent. A section is present when a table whose origin is not implicit is chosen. Entries come from the pytest
 * reader's `collect` and keep their TOML syntax; option names are not folded.
 *
 * `setsAny` is true when a chosen table of the `pyproject` flavor (a real one, never an implicit one) holds a key named
 * in that section's option list (`COVERAGE_OPTIONS`), or any key in `paths`. A text that is not valid TOML is refused
 * as `invalid-toml`, one over `MAX_CONFIG_CHARS` or holding an `omit` or `source` entry over
 * `MAX_COVERAGE_ENTRY_CHARS` characters as `too-large`.
 */
export function readCoverageToml(
  text: string,
  flavor: "pyproject" | "coveragerc-toml" = "pyproject",
): CoverageFileOutcome {
  if (text.length > MAX_CONFIG_CHARS) return { refused: "too-large" };
  const origins = new Map<TomlValue, TomlOrigin>();
  const document = parseTomlDocument(text, origins);
  if (document === null) return { refused: "invalid-toml" };
  const src = text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;

  /**
   * The table coverage.py reads as section `name`, or null when there is none (an implicit table is none). For
   * `.coveragerc.toml` an implicit `tool.coverage.<name>` still wins over the top-level `<name>`.
   */
  const chosen = (name: string): TomlTableValue | null => {
    let value = valueAt(document.root, ["tool", "coverage", name]);
    if (value === undefined && flavor === "coveragerc-toml") value = valueAt(document.root, [name]);
    if (value?.type !== "table" || origins.get(value)?.kind === "implicit") return null;
    return value;
  };
  const section = (name: "run" | "report"): CoverageSection | null => {
    const table = chosen(name);
    if (table === null) return null;
    const out = new Map<string, CoverageOption>();
    for (const [option, entry] of collectTomlEntries(table, origins, src)) {
      out.set(option, { value: { syntax: "toml", value: entry.value }, line: entry.line });
    }
    return out;
  };
  const run = section("run");
  const report = section("report");
  for (const found of [run, report]) {
    if (found === null) continue;
    for (const option of LISTS) {
      const value = found.get(option)?.value;
      if (value?.syntax === "toml" && overBound(value.value)) return { refused: "too-large" };
    }
  }

  let setsAny = false;
  for (const [name, options] of COVERAGE_OPTIONS) {
    const table = chosen(name);
    if (table !== null && [...options].some((option) => table.entries.has(option))) setsAny = true;
  }
  const paths = chosen(COVERAGE_PATHS_SECTION);
  if (paths !== null && paths.entries.size > 0) setsAny = true;
  return { settings: { run, report }, setsAny };
}
