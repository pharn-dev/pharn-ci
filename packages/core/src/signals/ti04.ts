import type { DiffFile } from "../diff/unified.js";
import { JS_ONLY_HEADS } from "../jsTestNames.js";
import type { TestIntegritySignal } from "../report.js";
import { isTestFile } from "../testFiles.js";
import type { FocusRecord, TestFocus } from "../testIndex/focus.js";
import { byCodeUnit } from "../text.js";
import { capFindings } from "./findingCap.js";
import type { TailTriggerTable } from "./tailTriggers.js";
import { JS_ONLY_WORD, parseJsTestCall, tailCallHeads, testLanguage } from "./testLines.js";
import type { Ti03Aliases } from "./ti03Aliases.js";

/**
 * TI04's focus spellings for the diff reader's tail scan (`../diff/tailScan.ts`): the bare focus heads as `head(` and
 * `head.`, and the `.only` modifier `parseJsTestCall` reads.
 */
export const TI04_TAIL_TRIGGERS: readonly TailTriggerTable[] = [
  {
    files: "test",
    languages: ["jsts"],
    match: "atoms",
    foldCase: false,
    spellings: [...tailCallHeads(JS_ONLY_HEADS), `.${JS_ONLY_WORD}`],
  },
];

const DETAIL =
  "A focused-run marker (`.only`, `fit` or `fdescribe`) was added, so the runner may skip the other tests of this file or of the whole run.";

/** The key a focus is counted under: its kind and its own name. */
const focusKey = (record: TestFocus): string => `${record.kind}\0${record.name}`;

/**
 * The focus records at head beyond the base's count of their key. Of the head records of one key, those whose line is an
 * added line of the diff are taken first, then the later lines, so a new copy is reported where it was written.
 */
function newFocus(base: readonly TestFocus[], head: readonly TestFocus[], added: ReadonlySet<number>): TestFocus[] {
  const counts = new Map<string, number>();
  for (const record of base) counts.set(focusKey(record), (counts.get(focusKey(record)) ?? 0) + 1);
  const byKey = new Map<string, TestFocus[]>();
  for (const record of head) {
    const key = focusKey(record);
    const records = byKey.get(key);
    if (records === undefined) byKey.set(key, [record]);
    else records.push(record);
  }
  const fresh: TestFocus[] = [];
  for (const [key, records] of byKey) {
    const excess = records.length - (counts.get(key) ?? 0);
    if (excess <= 0) continue;
    const ranked = [...records].sort(
      (a, b) => Number(added.has(b.line)) - Number(added.has(a.line)) || b.line - a.line,
    );
    fresh.push(...ranked.slice(0, excess));
  }
  return fresh;
}

/**
 * The focus records at head whose call starts on an added line of the diff and that no removed base record accounts
 * for. A base record accounts for one head record of its kind and name (a move, a reformat or an edit of a focus that
 * was already there) only when its call starts on a removed line and stands as a statement of its own
 * (`FocusMove.statement`); one under a condition, an operator or a helper's flag may never have run, so it accounts for
 * nothing.
 */
function writtenFocus(
  base: readonly FocusRecord[],
  head: readonly FocusRecord[],
  added: ReadonlySet<number>,
  removed: ReadonlySet<number>,
): FocusRecord[] {
  const moved = new Map<string, number>();
  for (const record of base) {
    if (!record.statement || !removed.has(record.line)) continue;
    moved.set(focusKey(record), (moved.get(focusKey(record)) ?? 0) + 1);
  }
  const written: FocusRecord[] = [];
  for (const record of [...head].sort((a, b) => a.line - b.line)) {
    if (!added.has(record.line)) continue;
    const left = moved.get(focusKey(record)) ?? 0;
    if (left > 0) moved.set(focusKey(record), left - 1);
    else written.push(record);
  }
  return written;
}

/**
 * TI04, a focused-run marker added to a JS/TS test file. One signal is at a line of the new file, with the mode as its
 * severity. At most 20 signals per file (`capFindings`), on the lowest line numbers. Python and Go files and files that are
 * not tests give nothing. No test text reaches a signal: the detail is one fixed sentence.
 *
 * Two readers decide, by file. For a file in `focus` (a file whose test index is known: both sides indexed for a compared
 * file, the head side for an added one) the test index's focusing calls decide, and no diff line text of that file is
 * read. Two rules give a signal at the line where a call starts, at most one per line, and their union is reported:
 * every call at head beyond the base's count of its kind and own name (`newFocus`), and every call at head that starts
 * on an added line and that no removed base call accounts for (`writtenFocus`). A focus that only moved, or whose suite was
 * renamed, keeps its count and gives nothing; a second call of the same kind and name gives one, even when the base's
 * call never runs (dead code, a helper called with its flag off, a skipped suite); and so does a call written on an
 * added line in place of a removed one that sat under a condition, an operator or a helper's flag.
 *
 * Every other JS/TS test file keeps the line reader: an added line that starts with a test call carrying `.only`
 * (`it.only(`, `describe.only(`, `test.describe.only(`) or the bare `fit(` and `fdescribe(`; a removed line of the same
 * file with the same marker and the same name (an edit or a move) accounts for it.
 *
 * With `aliases` the line reader also reads a line through the same-file top-level `const` aliases of the file (`const f =
 * it.only;`, then `f("a", ...)`), under the rule of `detectTI03`: removed lines with the base side's map, added lines with
 * the head side's. A focus that only a changed alias declaration adds is not read there, because only call lines are.
 */
export function detectTI04(
  diff: readonly DiffFile[],
  mode: "block" | "warn",
  aliases?: Ti03Aliases,
  focus?: ReadonlyMap<string, { base: readonly FocusRecord[]; head: readonly FocusRecord[] }>,
): TestIntegritySignal[] {
  const signals: TestIntegritySignal[] = [];
  for (const file of diff) {
    if (file.hunks === undefined || file.binary === true || !isTestFile(file.path)) continue;
    if (testLanguage(file.path) !== "jsts") continue;

    const indexed = focus?.get(file.path);
    if (indexed !== undefined) {
      const added = new Set<number>();
      const removed = new Set<number>();
      for (const hunk of file.hunks) {
        for (const entry of hunk.added) added.add(entry.line);
        for (const entry of hunk.removed) removed.add(entry.line);
      }
      const lines = new Set(newFocus(indexed.base, indexed.head, added).map((record) => record.line));
      for (const record of writtenFocus(indexed.base, indexed.head, added, removed)) lines.add(record.line);
      for (const line of [...lines].sort((a, b) => a - b)) {
        signals.push({ id: "TI04", severity: mode, path: file.path, line, detail: DETAIL });
      }
      continue;
    }

    const maps = aliases?.forFile(file) ?? {};

    const removed = new Set<string>();
    for (const hunk of file.hunks) {
      for (const entry of hunk.removed) {
        const parsed = parseJsTestCall(entry.text, maps.base);
        if (parsed !== null && parsed.kind === "call" && parsed.token === "only") removed.add(parsed.name);
      }
    }

    for (const hunk of file.hunks) {
      for (const entry of hunk.added) {
        const parsed = parseJsTestCall(entry.text, maps.head);
        if (parsed === null || parsed.kind !== "call" || parsed.token !== "only") continue;
        if (!removed.has(parsed.name)) {
          signals.push({ id: "TI04", severity: mode, path: file.path, line: entry.line, detail: DETAIL });
        }
      }
    }
  }
  return capFindings(signals).kept.sort((a, b) => byCodeUnit(a.path, b.path) || (a.line ?? 0) - (b.line ?? 0));
}
