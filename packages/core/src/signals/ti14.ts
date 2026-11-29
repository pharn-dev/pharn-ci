import { BINARY_CHANGES_DETAIL } from "../binaryDetails.js";
import { parseExcludePattern } from "../config.js";
import type { DiffFile, DiffLineText } from "../diff/unified.js";
import { configRepoPath } from "../gateInputs.js";
import type { TestIntegritySignal } from "../report.js";
import { byCodeUnit } from "../text.js";
import { flowItems, indentOf, keyValue, listItem, scalarText } from "./yamlLines.js";

export interface TI14Options {
  /** The `configPath` the check was given; absent means `.pharn/ci.yml`. */
  configPath?: string | undefined;
  repoRoot?: string | undefined;
  /** The exclusion patterns the check was given, from every source. */
  exclude: readonly string[];
  /** The effective mode; the block rules take it as their severity. */
  mode: "block" | "warn";
  /**
   * The `coverage.exclude` lists of the config's copy at the merge base (`base`, `[]` for a config the change adds) and
   * of the copy the change leaves (`head`). Absent when either is not known, then only the diff lines decide.
   */
  copies?: { base: readonly string[]; head: readonly string[] } | undefined;
}

/**
 * A threshold written as a plain decimal number: the form `parseThreshold` accepts from the config text, with any
 * number of decimals. No overlapping quantifiers, so it is linear on a long run of digits.
 */
const PLAIN_NUMBER = /^\d+(?:\.\d+)?$/;

/** A pattern in the form the exclusion list compares it in: normalized when valid, as written otherwise. */
function normalizedPattern(item: string): string {
  try {
    return parseExcludePattern(item);
  } catch {
    return item;
  }
}

/**
 * The plain number of a `threshold:` line, null when the line is another key, "" when its value is not a plain number.
 * The key and the value are read as the config reads them: either may be quoted, and a quoted value is decoded.
 */
function thresholdOf(text: string): string | null {
  const kv = keyValue(text);
  if (kv === null || kv.key !== "threshold") return null;
  const value = scalarText(kv.value);
  return PLAIN_NUMBER.test(value) ? value : "";
}

interface Candidate {
  value: string;
  line: number;
}

/** The exclusion patterns the added lines of this file introduce, in file order. */
function addedExclusions(hunks: ReadonlyArray<{ added: DiffLineText[] }>, known: ReadonlySet<string>): Candidate[] {
  const found: Candidate[] = [];
  for (const hunk of hunks) {
    let owner: { indent: number } | null = null;
    let previous = -1;
    for (const entry of hunk.added) {
      const consecutive = entry.line === previous + 1;
      previous = entry.line;
      const kv = keyValue(entry.text);
      const item = kv === null ? listItem(entry.text) : null;
      if (kv !== null) {
        owner = null;
        if (kv.key !== "exclude") continue;
        const flow = flowItems(kv.value);
        if (flow !== null) for (const value of flow) found.push({ value, line: entry.line });
        else if (kv.value === "") owner = { indent: kv.indent };
      } else if (item !== null) {
        if (owner !== null && consecutive && indentOf(entry.text) >= owner.indent) {
          found.push({ value: item, line: entry.line });
        } else if (known.has(normalizedPattern(item))) {
          // A bare list item cannot be tied to its key without context lines; the patterns the check was given say
          // which items are exclusions.
          found.push({ value: item, line: entry.line });
          owner = null;
        }
      } else {
        owner = null;
      }
    }
  }
  return found;
}

/** The exclusion-shaped values the removed lines of this file held: list items and `exclude: [..]` items. */
function removedValues(hunks: ReadonlyArray<{ removed: DiffLineText[] }>): Set<string> {
  const values = new Set<string>();
  for (const hunk of hunks) {
    for (const entry of hunk.removed) {
      const kv = keyValue(entry.text);
      if (kv !== null) {
        const flow = kv.key === "exclude" ? flowItems(kv.value) : null;
        if (flow !== null) for (const value of flow) values.add(normalizedPattern(value));
        continue;
      }
      const item = listItem(entry.text);
      if (item !== null) values.add(normalizedPattern(item));
    }
  }
  return values;
}

const EXCLUSION_ADDED_DETAIL =
  "A coverage exclusion was added to the check config, so changed files it matches leave diff coverage.";

/** Whether the head list holds a pattern (normalized) that the base list does not. */
function widened(copies: { base: readonly string[]; head: readonly string[] }): boolean {
  const base = new Set(copies.base.map(normalizedPattern));
  return copies.head.some((item) => !base.has(normalizedPattern(item)));
}

/** The line of the first added `exclude:` key, else of the first added line, else null (no added line kept). */
function firstExcludeLine(hunks: ReadonlyArray<{ added: DiffLineText[] }>): number | null {
  let first: number | null = null;
  for (const hunk of hunks) {
    for (const entry of hunk.added) {
      if (keyValue(entry.text)?.key === "exclude") return entry.line;
      first ??= entry.line;
    }
  }
  return first;
}

/**
 * TI14, the diff-coverage exclusions widened or the threshold lowered in the pharn-ci config in use. It reads the
 * added and removed lines of that file and, when `options.copies` is given, the `coverage.exclude` lists of the
 * config's two copies. A `threshold:` line removed with a smaller one added, with one whose value it
 * cannot read as a plain number, or with none added (a deleted or renamed-away config included), is one finding; an exclusion pattern the base did not have (an
 * `exclude: [..]` flow list, block items after an added `exclude:` key, or an added list item that is one of the
 * patterns the check was given) is another. Both take the effective mode as their severity. One signal per rule, on its
 * first matching line; the detail is a fixed sentence plus, for the threshold, the two numbers.
 *
 * The comparison of the two copies (CORE-406) finds an exclusion whatever the length of its line, because it does not
 * depend on the kept-line cap: when the head list holds a pattern the base list lacks, and the diff lines found none,
 * it is the one exclusion finding. There is at most one exclusion finding per config, the diff-line one when both fire.
 *
 * A config that git shows as binary (a `-diff` or `binary` attribute, or non-text content; CORE-50) and that the change
 * modifies, renames or deletes has no line to read: it is one signal at the mode's severity, at the config's own path,
 * with line null and a fixed sentence. An added binary config gives nothing: a text diff of an added config can never
 * give a finding here either (there is no base threshold or exclusion list to compare).
 */
export function detectTI14(diff: readonly DiffFile[], options: TI14Options): TestIntegritySignal[] {
  const config = configRepoPath(options.configPath, options.repoRoot);
  if (config === null) return [];
  const known = new Set(options.exclude.map(normalizedPattern));
  const signals: TestIntegritySignal[] = [];

  for (const file of diff) {
    if (file.path !== config && file.oldPath !== config) continue;
    const path = file.path === config ? file.path : file.oldPath;
    if (file.binary === true) {
      if (file.status !== "added") {
        signals.push({ id: "TI14", severity: options.mode, path, line: null, detail: BINARY_CHANGES_DETAIL });
      }
      continue;
    }
    if (file.hunks === undefined) continue;

    const removedNumbers: Array<{ value: string; line: number }> = [];
    const addedNumbers: Array<{ value: string; line: number }> = [];
    // The last added `threshold:` line, read or not: the config keeps the last value it reads.
    let lastAdded: { value: string; line: number } | undefined;
    let addedThresholdLine = false;
    for (const hunk of file.hunks) {
      for (const entry of hunk.removed) {
        const value = thresholdOf(entry.text);
        if (value !== null && value !== "") removedNumbers.push({ value, line: entry.line });
      }
      for (const entry of hunk.added) {
        const value = thresholdOf(entry.text);
        if (value === null) continue;
        addedThresholdLine = true;
        lastAdded = { value, line: entry.line };
        if (value !== "") addedNumbers.push({ value, line: entry.line });
      }
    }
    const before = removedNumbers[removedNumbers.length - 1];
    const after = addedNumbers[addedNumbers.length - 1];
    if (before !== undefined && after !== undefined && Number(after.value) < Number(before.value)) {
      signals.push({
        id: "TI14",
        severity: options.mode,
        path,
        line: after.line,
        detail: `Coverage threshold lowered from ${before.value} to ${after.value}.`,
      });
    } else if (before !== undefined && lastAdded !== undefined && lastAdded.value === "") {
      // A threshold replaced by a value this line reader cannot compare (cut at the kept-line cap, an empty value, a
      // form it does not read) fails closed: the config may still read it as a lower number.
      signals.push({
        id: "TI14",
        severity: options.mode,
        path,
        line: lastAdded.line,
        detail: `Coverage threshold changed from ${before.value} to a value this check cannot compare.`,
      });
    } else if (before !== undefined && !addedThresholdLine) {
      signals.push({
        id: "TI14",
        severity: options.mode,
        path,
        line: before.line,
        detail: `Coverage threshold removed (it was ${before.value}).`,
      });
    }

    const removed = removedValues(file.hunks);
    const fresh = addedExclusions(file.hunks, known).find(
      (candidate) => !removed.has(normalizedPattern(candidate.value)),
    );
    // At most one exclusion finding per config: the diff-line one, else the one the comparison of the two copies gives.
    // Only the entry at the config path is the head copy the comparison reads; a config renamed away is not.
    const line =
      fresh !== undefined
        ? fresh.line
        : file.path === config && options.copies !== undefined && widened(options.copies)
          ? firstExcludeLine(file.hunks)
          : undefined;
    if (line !== undefined) {
      signals.push({ id: "TI14", severity: options.mode, path, line, detail: EXCLUSION_ADDED_DETAIL });
    }
  }
  return signals.sort((a, b) => byCodeUnit(a.path, b.path) || (a.line ?? 0) - (b.line ?? 0));
}
