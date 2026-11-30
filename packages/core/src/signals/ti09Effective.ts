import { evaluateCoverageRules } from "../testConfig/coverageRules.js";
import { type CoverageFileKind, type CoverageSettings, readCoverageFile } from "../testConfig/readCoverage.js";
import type { RootCoverageFile, RootCoverageSides } from "../testConfig/rootCoverage.js";
import type { RuleFinding } from "../testConfig/rules.js";
import { cutDetail } from "../testConfig/value.js";
import { lostAtHead, type SideLookup, sideText, type UnreadConfigFile } from "./ti09Shared.js";

/** What an effective finding is: a rule finding, the fail-closed head finding, or the base-side `warn`. */
export type EffectiveKind = "rule" | "head-lost" | "base-warn";

/** A finding of the effective comparison, at the path that carries it. */
export type EffectiveFinding = RuleFinding & { path: string; kind: EffectiveKind };

/** What `compareRootCoverage` gives: its findings, the root files it could not read, and the ones whose text it read. */
export interface EffectiveResult {
  findings: EffectiveFinding[];
  unavailable: UnreadConfigFile[];
  /** The root files whose text a side's scan passed to a reader, refused or not, on either side, sorted and unique. */
  read: string[];
}

const KIND_OF: Readonly<Record<RootCoverageFile, CoverageFileKind>> = {
  ".coveragerc": "coveragerc",
  ".coveragerc.toml": "coveragerc-toml",
  "setup.cfg": "setup-cfg",
  "tox.ini": "tox-ini",
  "pyproject.toml": "pyproject",
};

/** coverage.py's own files: it reads one that exists, whatever it says. The others are used only when they set something. */
const isOwnFile = (file: RootCoverageFile): boolean => file === ".coveragerc" || file === ".coveragerc.toml";

/** The file coverage.py reads on one side, with its settings; `file` is null when no root file is used (the defaults). */
interface Winner {
  file: RootCoverageFile | null;
  settings: CoverageSettings;
}

/** One side after the scan: built (a winner), or unbuilt at the first file that could not be read, and why. */
type Scan = { built: Winner } | { unbuilt: { file: RootCoverageFile; reason: string; noText: boolean } };

const DEFAULTS: CoverageSettings = { run: null, report: null };

/**
 * Walks one side's root files in coverage.py's order. A file with no text in the side's sources, or whose text a
 * reader refuses, stops the scan: the side is unbuilt at that file. A file coverage.py owns (`.coveragerc`,
 * `.coveragerc.toml`), or a shared file that sets something coverage.py reads, is the winner. With no file left, the
 * winner is the defaults. At most five reads, each linear under the existing caps.
 */
function scanSide(
  files: readonly RootCoverageFile[],
  side: SideLookup,
  refused: Map<string, string>,
  readFiles: Set<string>,
): Scan {
  for (const file of files) {
    const text = sideText(side, file);
    if ("reason" in text) return { unbuilt: { file, reason: text.reason, noText: true } };
    // Its text reaches a reader here, so it counts as read, refused or not.
    readFiles.add(file);
    const read = readCoverageFile(KIND_OF[file], text.text);
    if ("refused" in read) {
      if (!refused.has(file)) refused.set(file, read.refused);
      return { unbuilt: { file, reason: read.refused, noText: false } };
    }
    if (isOwnFile(file) || read.setsAny) return { built: { file, settings: read.settings } };
  }
  return { built: { file: null, settings: DEFAULTS } };
}

const winnerName = (winner: Winner): string => (winner.file === null ? "no config file (its defaults)" : winner.file);

/**
 * TI09's coverage.py comparison of the five root files as coverage.py reads them: the settings of the file it uses at
 * base against the settings of the file it uses at head, with the existing rules (`evaluateCoverageRules`), so settings
 * moved from one root file to another compare equal. `sides` lists the root files that exist on each side.
 *
 * - A side with no used root file is coverage.py's defaults (empty settings), so a root file new at head is judged
 *   against the defaults.
 * - Base unbuilt (a root file with no text, or one a reader refuses): exactly one `base-warn` finding and nothing else.
 *   It is the shadow finding when the base stop file has no text and the head winner is a root `.coveragerc` or
 *   `.coveragerc.toml` that the diff added with a sibling beside it; otherwise a new `warn` that the settings cannot be
 *   compared, at the head winner's path or at the base stop file.
 * - Base built and head unbuilt: exactly one `head-lost` finding at the head stop file, at the mode's severity.
 * - Both built: the rule findings, at the head winner's path or the base winner's when head is the defaults. With
 *   different winners each detail names both files.
 *
 * `rootShadow` holds only the shadow findings at a root path (the nested ones never reach this function). It either
 * returns one as the base-side warn or drops it, so none is lost or doubled. At most one `head-lost` or `base-warn`
 * finding is returned, and never both.
 */
export function compareRootCoverage(
  sides: RootCoverageSides,
  base: SideLookup,
  head: SideLookup,
  mode: "block" | "warn",
  rootShadow: ReadonlyArray<RuleFinding & { path: string }>,
): EffectiveResult {
  const refused = new Map<string, string>();
  const readFiles = new Set<string>();
  const baseScan = scanSide(sides.base, base, refused, readFiles);
  const headScan = scanSide(sides.head, head, refused, readFiles);

  const unavailable = new Map<string, string>();
  for (const [lookup, files] of [
    [base, sides.base],
    [head, sides.head],
  ] as const) {
    for (const file of files) {
      const text = sideText(lookup, file);
      if ("reason" in text && !unavailable.has(file)) unavailable.set(file, text.reason);
    }
  }
  for (const [file, reason] of refused) if (!unavailable.has(file)) unavailable.set(file, reason);
  const unreadable = [...unavailable].map(([path, reason]) => ({ path, reason }));

  const findings = ((): EffectiveFinding[] => {
    if ("unbuilt" in baseScan) {
      const stop = baseScan.unbuilt;
      const headWinner = "built" in headScan && headScan.built.file !== null ? headScan.built.file : null;
      if (stop.noText && headWinner !== null && isOwnFile(headWinner)) {
        const shadow = rootShadow.find((found) => found.path === headWinner);
        if (shadow !== undefined) return [{ ...shadow, kind: "base-warn" }];
      }
      return [
        {
          kind: "base-warn",
          path: headWinner ?? stop.file,
          severity: "warn",
          line: null,
          detail: cutDetail(
            `(config) cannot be compared: coverage.py's settings at base are not known, because ${stop.file} could not be read at base (${stop.reason}).`,
          ),
        },
      ];
    }
    if ("unbuilt" in headScan) {
      return [{ ...lostAtHead(mode, "could not be read"), kind: "head-lost", path: headScan.unbuilt.file }];
    }
    const baseWinner = baseScan.built;
    const headWinner = headScan.built;
    const path = headWinner.file ?? baseWinner.file;
    if (path === null) return [];
    const rules = evaluateCoverageRules(baseWinner.settings, headWinner.settings, mode);
    const named =
      baseWinner.file === headWinner.file
        ? ""
        : ` coverage.py reads ${winnerName(headWinner)} at head and read ${winnerName(baseWinner)} at base.`;
    return rules.map((found) => ({
      ...found,
      detail: named === "" ? found.detail : cutDetail(found.detail + named),
      kind: "rule" as const,
      path,
    }));
  })();

  return { findings, unavailable: unreadable, read: [...readFiles].sort() };
}
