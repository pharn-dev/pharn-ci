import { parseTomlDocument, type TomlOrigin, type TomlValue, valueAt } from "../dependencies/toml.js";
import type { CoverageOption, CoverageOutcome, CoverageSection } from "./readCoverage.js";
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
 * Reads `[tool.coverage.run]` and `[tool.coverage.report]` of `pyproject.toml` from the nested TOML document, so a
 * table reads the same whether it is a header, dotted keys or an inline table. A section is present when a table whose
 * origin is not implicit is there. Entries come from the pytest reader's `collect` and keep their TOML syntax; option
 * names are not folded. A text that is not valid TOML is refused as `invalid-toml`, one over `MAX_CONFIG_CHARS` or
 * holding an `omit` or `source` entry over `MAX_COVERAGE_ENTRY_CHARS` characters as `too-large`.
 */
export function readCoverageToml(text: string): CoverageOutcome {
  if (text.length > MAX_CONFIG_CHARS) return { refused: "too-large" };
  const origins = new Map<TomlValue, TomlOrigin>();
  const document = parseTomlDocument(text, origins);
  if (document === null) return { refused: "invalid-toml" };
  const src = text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;

  const section = (name: "run" | "report"): CoverageSection | null => {
    const table = valueAt(document.root, ["tool", "coverage", name]);
    if (table?.type !== "table" || origins.get(table)?.kind === "implicit") return null;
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
  return { settings: { run, report } };
}
