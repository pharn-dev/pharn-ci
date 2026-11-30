import type { CoverageKind } from "./kinds.js";
import { readCoverageIni } from "./readCoverageIni.js";
import { readCoverageToml } from "./readCoverageToml.js";
import type { ConfigValue } from "./value.js";

/**
 * A coverage.py option's value together with the syntax it was read in, so INI text is never read as a TOML string or
 * the other way round: every consumer switches on `syntax` and has no default branch.
 */
export type CoverageValue = { syntax: "ini"; text: string } | { syntax: "toml"; value: ConfigValue };

/** One option of a coverage.py section: its value and the 1-based line of the option in that side's text. */
export interface CoverageOption {
  value: CoverageValue;
  line: number | null;
}

/** The options of one coverage.py section, by name (folded to lower case in INI files, as written in TOML). */
export type CoverageSection = ReadonlyMap<string, CoverageOption>;

/** The two coverage.py sections TI09 reads, each null when the file holds no such section. */
export interface CoverageSettings {
  run: CoverageSection | null;
  report: CoverageSection | null;
}

/** What reading one coverage.py config text gives: the settings, or the reason the text was refused. */
export type CoverageOutcome = { settings: CoverageSettings } | { refused: string };

export type { CoverageKind };

/**
 * Reads the coverage.py settings of a file of one of the four kinds: the INI reader for `.coveragerc`, `setup.cfg` and
 * `tox.ini`, the TOML reader for `pyproject.toml`.
 */
export function readCoverageConfig(kind: CoverageKind, text: string): CoverageOutcome {
  switch (kind) {
    case "coveragerc":
      return readCoverageIni(text, "coveragerc");
    case "setup-cfg":
    case "tox-ini":
      return readCoverageIni(text, "shared");
    case "pyproject":
      return readCoverageToml(text);
    default:
      throw new Error(`unknown coverage config kind: ${kind satisfies never}`);
  }
}
