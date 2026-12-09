import type { DiffFile } from "../diff/unified.js";
import { JS_ONLY_HEADS } from "../jsTestNames.js";
import type { TestIntegritySignal } from "../report.js";
import { isTestFile } from "../testFiles.js";
import type { TestFocus } from "../testIndex/focus.js";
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

/**
 * TI04, a focused-run marker added to a JS/TS test file. One signal is at a line of the new file, with the mode as its
 * severity. At most 20 signals per file (`capFindings`), on the lowest line numbers. Python and Go files and files that are
 * not tests give nothing. No test text reaches a signal: the detail is one fixed sentence.
 *
 * Two readers decide, by file. For a file in `focus` (a file whose test index is known: both sides indexed for a compared
 * file, the head side for an added one) the test index's focusing calls decide: a call at head whose kind and own name
 * the base list lacks is one signal at the line where the call starts, at most one per line, and no diff line of that file is
 * read. Every other JS/TS test file keeps the line reader: an added line that starts with a test call carrying `.only`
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
  focus?: ReadonlyMap<string, { base: readonly TestFocus[]; head: readonly TestFocus[] }>,
): TestIntegritySignal[] {
  const signals: TestIntegritySignal[] = [];
  for (const file of diff) {
    if (file.hunks === undefined || file.binary === true || !isTestFile(file.path)) continue;
    if (testLanguage(file.path) !== "jsts") continue;

    const indexed = focus?.get(file.path);
    if (indexed !== undefined) {
      const known = new Set(indexed.base.map((record) => `${record.kind}\0${record.name}`));
      const lines = new Set<number>();
      for (const record of indexed.head) {
        if (known.has(`${record.kind}\0${record.name}`) || lines.has(record.line)) continue;
        lines.add(record.line);
        signals.push({ id: "TI04", severity: mode, path: file.path, line: record.line, detail: DETAIL });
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
