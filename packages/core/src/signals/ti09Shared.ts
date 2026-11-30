import type { TestIntegritySignal } from "../report.js";
import type { RuleFinding } from "../testConfig/rules.js";
import type { TestSourceSide } from "../testSources.js";

/**
 * A test-config file TI09 could not read, and why: a drop reason, `missing`, or a reader refusal code. A touched one, or
 * a root coverage.py file it consulted for the effective settings.
 */
export interface UnreadConfigFile {
  path: string;
  reason: string;
}

/** The text of one side's files by path, and the drop reason of the files that have none. */
export interface SideLookup {
  texts: Map<string, string>;
  dropped: Map<string, string>;
}

export function lookupOf(side: TestSourceSide): SideLookup {
  const texts = new Map<string, string>();
  const dropped = new Map<string, string>();
  if (!("unavailable" in side)) {
    for (const file of side.files) texts.set(file.path, file.text);
    for (const drop of side.dropped) dropped.set(drop.path, drop.reason);
  }
  return { texts, dropped };
}

/** The text of a path on one side, or why there is none (its drop reason, or `missing`). */
export const sideText = (side: SideLookup, path: string): { text: string } | { reason: string } => {
  const text = side.texts.get(path);
  return text === undefined ? { reason: side.dropped.get(path) ?? "missing" } : { text };
};

/** The finding for a config whose settings were read at base and that is not found or not read at head. */
export const lostAtHead = (mode: "block" | "warn", what: "not found" | "could not be read"): RuleFinding => ({
  severity: mode,
  line: null,
  detail: `(config) could no longer be compared at head: the config was read at base but ${what} at head.`,
});

export const signalOf = (path: string, found: RuleFinding): TestIntegritySignal => ({
  id: "TI09",
  severity: found.severity,
  path,
  line: found.line,
  detail: found.detail,
  ...(found.base === undefined ? {} : { base: found.base }),
  ...(found.head === undefined ? {} : { head: found.head }),
});
