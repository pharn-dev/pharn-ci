import type { DiffFile } from "../diff/unified.js";
import type { TestIntegritySignal } from "../report.js";
import { evaluateCoverageRules } from "../testConfig/coverageRules.js";
import { coverageConfigShadowed } from "../testConfig/coverageShadow.js";
import {
  hasCoverageSettings,
  isDedicatedTestConfig,
  type TestConfigKind,
  testConfigKind,
} from "../testConfig/kinds.js";
import { type ReadOutcome, readTestConfig } from "../testConfig/read.js";
import { type CoverageSettings, readCoverageConfig } from "../testConfig/readCoverage.js";
import { evaluateRules, type RuleFinding } from "../testConfig/rules.js";
import type { TestSourceSide, TestSources } from "../testSources.js";
import { byCodeUnit } from "../text.js";

/** A touched test-config file that was not read, and why: a drop reason, `missing`, or a reader refusal code. */
export interface UnreadConfigFile {
  path: string;
  reason: string;
}

/** What TI09 found: the signals, the touched config files it could not read, and why it did not run at all. */
export interface TI09Result {
  signals: TestIntegritySignal[];
  unavailable: UnreadConfigFile[];
  notRun: string | null;
}

interface SideLookup {
  texts: Map<string, string>;
  dropped: Map<string, string>;
}

function lookupOf(side: TestSourceSide): SideLookup {
  const texts = new Map<string, string>();
  const dropped = new Map<string, string>();
  if (!("unavailable" in side)) {
    for (const file of side.files) texts.set(file.path, file.text);
    for (const drop of side.dropped) dropped.set(drop.path, drop.reason);
  }
  return { texts, dropped };
}

/** A diff entry whose config TI09 compares. */
interface Candidate {
  kind: TestConfigKind;
  path: string;
  oldPath: string;
  added: boolean;
}

/**
 * The modified, added and renamed entries whose path is a config kind TI09 reads. A deleted entry is never read. An
 * entry that git shows as binary is judged like any other (CORE-50): TI09 reads the base and head text of the config
 * from the test sources, never the diff's lines, so a binary diff changes nothing; a config it cannot read keeps its
 * existing handling (listed as unavailable, the `(config)` finding, or did-not-run).
 */
function candidatesOf(diff: readonly DiffFile[]): Candidate[] {
  const found: Candidate[] = [];
  for (const file of diff) {
    const kind = testConfigKind(file.path);
    if (kind === null) continue;
    if (file.status === "modified" || file.status === "added") {
      found.push({ kind, path: file.path, oldPath: file.oldPath, added: file.status === "added" });
    } else if (file.status === "renamed" && testConfigKind(file.oldPath) === kind) {
      found.push({ kind, path: file.path, oldPath: file.oldPath, added: false });
    }
  }
  return found;
}

const sideText = (side: SideLookup, path: string): { text: string } | { reason: string } => {
  const text = side.texts.get(path);
  return text === undefined ? { reason: side.dropped.get(path) ?? "missing" } : { text };
};

/** The finding for a config whose settings were read at base and that is not found or not read at head. */
const lostAtHead = (mode: "block" | "warn", what: "not found" | "could not be read"): RuleFinding => ({
  severity: mode,
  line: null,
  detail: `(config) could no longer be compared at head: the config was read at base but ${what} at head.`,
});

/** One side of the coverage pass: its coverage.py settings, or the reason the text could not be read. */
type CoverageSide = { settings: CoverageSettings } | { refused: string };

const signalOf = (path: string, found: RuleFinding): TestIntegritySignal => ({
  id: "TI09",
  severity: found.severity,
  path,
  line: found.line,
  detail: found.detail,
  ...(found.base === undefined ? {} : { base: found.base }),
  ...(found.head === undefined ? {} : { head: found.head }),
});

/**
 * TI09, a test-runner config or the coverage scope loosened. Two passes per touched config file, over the same base and
 * head text.
 *
 * The test-runner pass reads the config files (vitest, vite, jest, playwright, mocha, `package.json`, pytest settings)
 * and compares the keys of a fixed table; see `evaluateRules`. That table includes the coverage scope of the JS runners
 * (vitest `test.coverage.include`, jest `collectCoverageFrom`). The path is the head path, the line the head line of
 * the key (null for JSON and for a key gone at head), and severity the mode, or `warn` for a raised retry count or
 * timeout and for a value that cannot be compared. A config new at head (a new file, a section or key new at head, or
 * a config not found at base) is judged on a few keys only: a narrowing key (`include`, `exclude`, `testMatch`,
 * `roots`, `testpaths` and the like) that it sets is a `warn`.
 *
 * The coverage pass reads the coverage.py settings of `.coveragerc`, `setup.cfg`, `tox.ini` and `pyproject.toml` (see
 * `readCoverageConfig`) and judges a widened `[run] omit`, a narrowed `[run] source` and a lowered or removed `[report]
 * fail_under` (see `evaluateCoverageRules`). A file new at head is not judged.
 *
 * A config that cannot be read is listed in `unavailable` (the first reason per path); it gives no signal, except that
 * a modified or renamed config whose settings were read at base and that is not found or not read at head gives one
 * `(config)` signal at the mode's severity (at most one per path, from either pass), so that an opaque wrapper or a
 * padded head cannot turn a block into a warn. A head the test sources dropped (any drop reason, `binary` included) is
 * a head that could not be read. When a side of the sources is unavailable and a dedicated config (`.coveragerc`
 * included) is touched, nothing is read and `notRun` says why. A `package.json`, `pyproject.toml`, `setup.cfg` or
 * `tox.ini` in neither list of a side is skipped without a word.
 *
 * Beside both passes, an added `.coveragerc` or `.coveragerc.toml` that sits next to a tracked `setup.cfg`, `tox.ini`
 * or `pyproject.toml` gives one `warn` (see `coverageConfigShadowed`); it reads the diff and `repoFiles` only, so it is
 * returned on every path, the `notRun` one too. There it stands beside the did-not-run sentence of the report, which is
 * about the settings read from text, not about this file list.
 */
export function detectTI09(
  diff: readonly DiffFile[],
  sources: TestSources,
  mode: "block" | "warn",
  repoFiles: readonly string[],
): TI09Result {
  const shadow = coverageConfigShadowed(diff, repoFiles).map((found) => signalOf(found.path, found));
  const candidates = candidatesOf(diff);
  if (candidates.length === 0) return { signals: shadow, unavailable: [], notRun: null };

  const why = [
    ...new Set([sources.base, sources.head].flatMap((side) => ("unavailable" in side ? [side.unavailable] : []))),
  ];
  if (why.length > 0) {
    return candidates.some((candidate) => isDedicatedTestConfig(candidate.kind))
      ? { signals: shadow, unavailable: [], notRun: why.join("; ") }
      : { signals: shadow, unavailable: [], notRun: null };
  }

  const baseSide = lookupOf(sources.base);
  const headSide = lookupOf(sources.head);
  const signals: TestIntegritySignal[] = [];
  const unavailable = new Map<string, string>();

  const sorted = [...candidates].sort((a, b) => byCodeUnit(a.path, b.path) || byCodeUnit(a.oldPath, b.oldPath));
  for (const candidate of sorted) {
    const baseText = candidate.added ? null : sideText(baseSide, candidate.oldPath);
    const headText = sideText(headSide, candidate.path);
    // A shared file in neither list of a side is skipped by both passes.
    const missing = (text: { text: string } | { reason: string } | null) =>
      text !== null && "reason" in text && text.reason === "missing";
    if (!isDedicatedTestConfig(candidate.kind) && (missing(baseText) || missing(headText))) continue;

    const readRunner = (text: { text: string } | { reason: string }, path: string): ReadOutcome =>
      "reason" in text ? { refused: text.reason } : readTestConfig(candidate.kind, path, text.text);
    const base = baseText === null ? null : readRunner(baseText, candidate.oldPath);
    const head = readRunner(headText, candidate.path);
    const baseContainer = base !== null && "container" in base ? base.container : null;
    const refusal = base !== null && "refused" in base ? base : "refused" in head ? head : null;
    if (refusal !== null && !unavailable.has(candidate.path)) unavailable.set(candidate.path, refusal.refused);

    let findings: RuleFinding[] = [];
    if (refusal !== null) {
      // A head the reader refuses (padded past a cap, nested too deep, broken) after a base it read: at the mode's
      // severity, so a PR cannot dodge the comparison by making its config unreadable.
      if (baseContainer !== null) findings = [lostAtHead(mode, "could not be read")];
    } else if ("container" in head) {
      findings = evaluateRules(candidate.kind, baseContainer, head.container, mode);
    } else if ("notFound" in head && baseContainer !== null) {
      // An opaque wrapper at head (an IIFE, an unknown call) around a config read at base: at the mode's severity.
      findings = [lostAtHead(mode, "not found")];
    }

    const kind = candidate.kind;
    if (hasCoverageSettings(kind)) {
      const readCoverage = (text: { text: string } | { reason: string }): CoverageSide =>
        "reason" in text ? { refused: text.reason } : readCoverageConfig(kind, text.text);
      const baseCoverage = baseText === null ? null : readCoverage(baseText);
      const headCoverage = readCoverage(headText);
      const coverageRefusal =
        baseCoverage !== null && "refused" in baseCoverage
          ? baseCoverage
          : "refused" in headCoverage
            ? headCoverage
            : null;
      if (coverageRefusal !== null && !unavailable.has(candidate.path)) {
        unavailable.set(candidate.path, coverageRefusal.refused);
      }
      const baseSettings = baseCoverage !== null && "settings" in baseCoverage ? baseCoverage.settings : null;
      if ("settings" in headCoverage && (baseCoverage === null || baseSettings !== null)) {
        findings = [...findings, ...evaluateCoverageRules(baseSettings, headCoverage.settings, mode)];
      } else if (
        "refused" in headCoverage &&
        baseSettings !== null &&
        (baseSettings.run !== null || baseSettings.report !== null) &&
        findings.every((found) => !found.detail.startsWith("(config)"))
      ) {
        // The head's coverage settings could not be read after a base that was read: the same (config) finding, once
        // per path, so a PR cannot hide a loosened scope behind an unreadable file.
        findings = [...findings, lostAtHead(mode, "could not be read")];
      }
    }
    for (const found of findings) signals.push(signalOf(candidate.path, found));
  }

  return {
    signals: [...signals, ...shadow],
    unavailable: [...unavailable]
      .map(([path, reason]) => ({ path, reason }))
      .sort((a, b) => byCodeUnit(a.path, b.path)),
    notRun: null,
  };
}
