import type { DiffFile } from "../diff/unified.js";
import { JS_ONLY_HEADS } from "../jsTestNames.js";
import type { TestIntegritySignal } from "../report.js";
import { isTestFile } from "../testFiles.js";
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
 * TI04, a focused-run marker added to a JS/TS test file. An added line that starts with a test call carrying `.only`
 * (`it.only(`, `describe.only(`, `test.describe.only(`) or the bare `fit(` and `fdescribe(` is one signal, at its line in
 * the new file, with the mode as its severity. A removed line of the same file with the same marker and the same name
 * (an edit or a move) accounts for it. At most 20 signals per file (`capFindings`), on the lowest line numbers. Python and Go files and
 * files that are not tests give nothing. No test text reaches a signal: the detail is one fixed sentence.
 *
 * With `aliases` a line is also read through the same-file top-level `const` aliases of the file (`const f = it.only;`,
 * then `f("a", ...)`), under the rule of `detectTI03`: removed lines with the base side's map, added lines with the head
 * side's. A focus that only a changed alias declaration adds is not read, because only call lines are.
 */
export function detectTI04(
  diff: readonly DiffFile[],
  mode: "block" | "warn",
  aliases?: Ti03Aliases,
): TestIntegritySignal[] {
  const signals: TestIntegritySignal[] = [];
  for (const file of diff) {
    if (file.hunks === undefined || file.binary === true || !isTestFile(file.path)) continue;
    if (testLanguage(file.path) !== "jsts") continue;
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
