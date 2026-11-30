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

/** The kinds of file coverage.py reads settings from: the four per-file kinds and the root `.coveragerc.toml`. */
export type CoverageFileKind = CoverageKind | "coveragerc-toml";

/**
 * What reading one root coverage.py file gives: the settings and whether the file sets anything coverage.py reads
 * (`setsAny`, which makes a shared file `used`), or the reason the text was refused.
 */
export type CoverageFileOutcome = { settings: CoverageSettings; setsAny: boolean } | { refused: string };

/**
 * Reads one coverage.py config file of any of the five kinds: the INI reader for `.coveragerc`, `setup.cfg` and
 * `tox.ini`, the TOML reader for `pyproject.toml` and `.coveragerc.toml`.
 */
export function readCoverageFile(kind: CoverageFileKind, text: string): CoverageFileOutcome {
  switch (kind) {
    case "coveragerc":
      return readCoverageIni(text, "coveragerc");
    case "setup-cfg":
    case "tox-ini":
      return readCoverageIni(text, "shared");
    case "pyproject":
      return readCoverageToml(text, "pyproject");
    case "coveragerc-toml":
      return readCoverageToml(text, "coveragerc-toml");
    default:
      throw new Error(`unknown coverage config kind: ${kind satisfies never}`);
  }
}

/** Reads the coverage.py settings of a file of one of the four kinds, as `readCoverageFile` without `setsAny`. */
export function readCoverageConfig(kind: CoverageKind, text: string): CoverageOutcome {
  const outcome = readCoverageFile(kind, text);
  return "refused" in outcome ? outcome : { settings: outcome.settings };
}
