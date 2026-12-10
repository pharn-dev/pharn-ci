import type { DiffFile } from "../diff/unified.js";
import type { TestIntegritySignal } from "../report.js";
import { isTestFile } from "../testFiles.js";
import type { TestSourceSide, TestSources } from "../testSources.js";
import { byCodeUnit } from "../text.js";
import { capFindings, MAX_FINDINGS_PER_FILE } from "./findingCap.js";
import { coverageSourceLanguage } from "./signalFiles.js";
import type { TailTriggerTable } from "./tailTriggers.js";

type Family = "istanbul" | "v8" | "c8" | "pragma";

/** One fixed sentence per family. No comment text from the diff reaches a detail. */
const DETAILS: Readonly<Record<Family, string>> = {
  istanbul: "An Istanbul coverage hint was added, so the code it marks leaves the coverage this check grades.",
  v8: "A V8 coverage hint was added, so the code it marks leaves the coverage this check grades.",
  c8: "A C8 coverage hint was added, so the code it marks leaves the coverage this check grades.",
  pragma:
    "A coverage.py exclusion pragma was added, so the Python code it marks leaves the coverage this check grades.",
};

// The patterns are built from parts, so that this file holds no comment that the check would read as a marker.
const BLOCK_OR_LINE_START = String.raw`(?:\/\*|\/\/)`;
const SPACES = String.raw`[ \t]*`;
const WORD_END = "(?![A-Za-z0-9_])";

/** The tool words of a JavaScript hint and the word that ends it, named once for the pattern and the tail table. */
const JS_TOOLS: readonly string[] = ["istanbul", "v8", "c8"];
const IGNORE_WORD = ["ig", "nore"].join("");
/** The words of the Python pragma, named once for the pattern and the tail table. */
const PRAGMA_WORD = ["prag", "ma"].join("");
const NO_WORD = "no";
const COVER_WORD = ["cov", "er"].join("");

/** A JavaScript or TypeScript marker: a comment start, the tool word, spaces and the word that ends the hint. */
const JS_MARKER = new RegExp(
  `${BLOCK_OR_LINE_START}${SPACES}(${JS_TOOLS.join("|")})[ \\t]+${IGNORE_WORD}${WORD_END}`,
  "i",
);

/**
 * A Python marker, as coverage.py's default exclusion reads it: a hash, optional spaces, the word pragma, an optional
 * colon, optional spaces, `no`, optional spaces, `cover` (`# pragma: no cover`, `#pragma nocover`).
 */
const PY_MARKER = new RegExp(`#${SPACES}${PRAGMA_WORD}:?${SPACES}${NO_WORD}${SPACES}${COVER_WORD}${WORD_END}`, "i");

/**
 * TI13's hint spellings for the diff reader's tail scan (`../diff/tailScan.ts`), case-folded as the patterns are: each
 * tool word and the ignore word; for Python, the three first word atoms a pragma match can start with (the pragma word
 * alone, run together with `no`, and with `no` and `cover`).
 */
export const TI13_TAIL_TRIGGERS: readonly TailTriggerTable[] = [
  {
    files: "source",
    languages: ["jsts"],
    match: "atoms",
    foldCase: true,
    spellings: JS_TOOLS.map((tool) => `${tool} ${IGNORE_WORD}`),
  },
  {
    files: "source",
    languages: ["python"],
    match: "atoms",
    foldCase: true,
    spellings: [PRAGMA_WORD, PRAGMA_WORD + NO_WORD, PRAGMA_WORD + NO_WORD + COVER_WORD],
  },
];

/** The index of the first character at or after `from` that is not a space or a tab. */
function skipBlanks(text: string, from: number): number {
  let i = from;
  while (text[i] === " " || text[i] === "\t") i++;
  return i;
}

/**
 * A hint's reach: one line or branch (`line`), `next` with a count (`next`, the count in `lines`), a range (`start` or
 * `stop`), the whole file (`file`), or a word that is none of these, or no word (`other`).
 */
type Reach = { kind: "line" | "range" | "file" | "other" } | { kind: "next"; lines: number };

/**
 * The reach of a JavaScript hint: `next` without a count, `if` or `else` mark one line or one branch; `next` with a count,
 * `start`, `stop` and `file` mark more. Read from where the marker match ends, one character at a time (no backtracking
 * pattern). A count longer than 15 digits reads as the largest safe integer.
 */
function reachJs(text: string, end: number): Reach {
  const start = skipBlanks(text, end);
  if (start === end) return { kind: "other" };
  let stop = start;
  while (stop < text.length && /[A-Za-z]/.test(text[stop] as string)) stop++;
  if (stop === start || /[0-9_]/.test(text[stop] ?? "")) return { kind: "other" };
  const word = text.slice(start, stop).toLowerCase();
  if (word === "next") {
    const after = skipBlanks(text, stop);
    if (!(after > stop && /[0-9]/.test(text[after] ?? ""))) return { kind: "line" };
    let digitsEnd = after;
    while (digitsEnd < text.length && /[0-9]/.test(text[digitsEnd] as string)) digitsEnd++;
    const digits = text.slice(after, digitsEnd);
    return { kind: "next", lines: digits.length > 15 ? Number.MAX_SAFE_INTEGER : Number(digits) };
  }
  if (word === "if" || word === "else") return { kind: "line" };
  if (word === "start" || word === "stop") return { kind: "range" };
  if (word === "file") return { kind: "file" };
  return { kind: "other" };
}

/**
 * The marker a line carries for the file's language, as its family, its normalized text and its reach (every Python
 * pragma marks one line: coverage.py has no whole-file form), else null.
 */
function markerOf(
  text: string,
  language: "jsts" | "python",
): { family: Family; marker: string; lineLevel: boolean; reach: Reach } | null {
  const match = (language === "jsts" ? JS_MARKER : PY_MARKER).exec(text);
  if (match === null) return null;
  // Python spellings that coverage.py reads alike (`no cover`, `nocover`, with or without the colon) are one marker.
  const marker =
    language === "python"
      ? match[0].toLowerCase().replace(/[ \t:]+/g, "")
      : match[0].toLowerCase().replace(/[ \t]+/g, " ");
  const family = language === "python" ? "pragma" : ((match[1] as string).toLowerCase() as Family);
  const reach: Reach = language === "python" ? { kind: "line" } : reachJs(text, match.index + match[0].length);
  return { family, marker, lineLevel: reach.kind === "line", reach };
}

/**
 * The signals of one file from its kept diff lines, the fallback for a file whose base or head copy is unknown: an added
 * line that carries a marker is a signal at its line, unless a removed line of the same file carries the same normalized
 * marker (lower case, white space collapsed), which accounts for one added marker (an edit or a move); each removed
 * marker is used once, in line order. In a file the change adds, a marker that reaches one line or one branch is `warn`.
 */
function fromDiffLines(file: DiffFile, language: "jsts" | "python", mode: "block" | "warn"): TestIntegritySignal[] {
  const removed = new Map<string, number>();
  for (const hunk of file.hunks ?? []) {
    for (const entry of hunk.removed) {
      const found = markerOf(entry.text, language);
      if (found !== null) removed.set(found.marker, (removed.get(found.marker) ?? 0) + 1);
    }
  }

  const added: Array<{ line: number; family: Family; marker: string; lineLevel: boolean }> = [];
  for (const hunk of file.hunks ?? []) {
    for (const entry of hunk.added) {
      const found = markerOf(entry.text, language);
      if (found !== null)
        added.push({ line: entry.line, family: found.family, marker: found.marker, lineLevel: found.lineLevel });
    }
  }
  added.sort((a, b) => a.line - b.line);

  const fresh: Array<{ line: number; family: Family; lineLevel: boolean }> = [];
  for (const entry of added) {
    const left = removed.get(entry.marker) ?? 0;
    if (left > 0) removed.set(entry.marker, left - 1);
    else fresh.push(entry);
  }
  // A hint on one line of a file the change adds marks code that never had coverage to lose: warn, not block.
  const newFile = file.status === "added";
  return fresh.map(({ line, family, lineLevel }) => ({
    id: "TI13",
    severity: newFile && lineLevel ? "warn" : mode,
    path: file.path,
    line,
    detail: DETAILS[family],
  }));
}

/** One hint of a copy: its 1-based line, family and reach (`lines` is the count of a `next` hint, else 0). */
interface Hint {
  line: number;
  family: Family;
  kind: Reach["kind"];
  lines: number;
}

/** The hints of one text, line by line: each line's first hint, with the 1-based line number. */
function scanCopy(text: string, language: "jsts" | "python"): Hint[] {
  const found: Hint[] = [];
  const lines = text.split("\n");
  for (let i = 0; i < lines.length; i++) {
    const marker = markerOf(lines[i] as string, language);
    if (marker === null) continue;
    const count = marker.reach.kind === "next" ? marker.reach.lines : 0;
    found.push({ line: i + 1, family: marker.family, kind: marker.reach.kind, lines: count });
  }
  return found;
}

/**
 * The head hints of one key that no base hint of that key accounts for. A base hint accounts for one head hint whose
 * `lines` is at most its own (for every reach but `next`, `lines` is 0, so this is a count). The hints the change did not
 * add are matched first, then the added ones; each group in ascending `lines` and line order, each against the smallest
 * base count left that covers it. So a widened `next` count is left over, and the findings sit on added lines unless the
 * copies disagree with the diff.
 */
function unaccounted(base: readonly number[], head: readonly Hint[], addedLines: ReadonlySet<number>): Hint[] {
  const byReach = (a: Hint, b: Hint) => a.lines - b.lines || a.line - b.line;
  let left = [...base].sort((a, b) => a - b);
  const rest: Hint[] = [];
  for (const group of [head.filter((h) => !addedLines.has(h.line)), head.filter((h) => addedLines.has(h.line))]) {
    // One pass over the ascending group and the ascending base counts: a base count below the hint's stays for the
    // next group; the first one at or above it accounts for the hint.
    const kept: number[] = [];
    let at = 0;
    for (const hint of group.sort(byReach)) {
      while (at < left.length && (left[at] as number) < hint.lines) kept.push(left[at++] as number);
      if (at < left.length) at++;
      else rest.push(hint);
    }
    while (at < left.length) kept.push(left[at++] as number);
    left = kept;
  }
  return rest;
}

/**
 * The signals of one file from its two copies. Hints are keyed by family and reach (one line or branch, `next` with a
 * count, a range, the whole file, or another word) in the base copy and in the head copy; a head hint no base hint of
 * its key accounts for is a finding (`unaccounted`): so a hint added, or widened to another reach or to a larger `next`
 * count, is found, and one respelled, re-indented or moved inside the file is not. In a file the change adds, a `line`
 * hint is `warn`.
 */
function fromCopies(
  file: DiffFile,
  language: "jsts" | "python",
  mode: "block" | "warn",
  baseText: string,
  headText: string,
): TestIntegritySignal[] {
  const keyOf = (hint: Hint) => `${hint.family}:${hint.kind}`;
  const base = new Map<string, number[]>();
  for (const hint of scanCopy(baseText, language)) {
    const counts = base.get(keyOf(hint));
    if (counts === undefined) base.set(keyOf(hint), [hint.lines]);
    else counts.push(hint.lines);
  }
  const head = new Map<string, Hint[]>();
  for (const hint of scanCopy(headText, language)) {
    const hints = head.get(keyOf(hint));
    if (hints === undefined) head.set(keyOf(hint), [hint]);
    else hints.push(hint);
  }
  const addedLines = new Set(file.addedLines);
  const newFile = file.status === "added";
  const signals: TestIntegritySignal[] = [];
  for (const [key, hints] of head) {
    for (const hint of unaccounted(base.get(key) ?? [], hints, addedLines)) {
      const severity = newFile && hint.kind === "line" ? "warn" : mode;
      signals.push({ id: "TI13", severity, path: file.path, line: hint.line, detail: DETAILS[hint.family] });
    }
  }
  return signals;
}

/** The text of each file of one side by path; empty for a side that could not be read. */
function textsOf(side: TestSourceSide | undefined): Map<string, string> {
  return new Map(side === undefined || "unavailable" in side ? [] : side.files.map((f) => [f.path, f.text]));
}

/**
 * TI13, a coverage-ignore comment added to source. In a JavaScript, TypeScript or Python file that is not a test file
 * (an added file counts), a change that adds the Istanbul, V8 or C8 ignore hint in a comment, or the Python no-cover
 * pragma, is one signal at its line in the new file, with the mode as its severity. In a file the change adds, a marker
 * that reaches one line or one branch (the Python pragma, a JavaScript hint whose reach is `next` without a count, `if`
 * or `else`) is `warn` instead; a whole-file or range hint there keeps the mode.
 *
 * With `copies` (the text of the changed source files at the merge base and at HEAD) a file whose copies are known (an
 * added file: its head text; a modified or renamed one: both texts) is decided from them: hints are keyed by family and
 * reach in each copy, and a head hint no base hint of its key accounts for is a finding on an added line (`fromCopies`),
 * so a hint padded past the kept-text cap is found and one the base already held is not found again. Every other file, and every
 * file without `copies`, is decided from its kept diff lines: a removed line of the same file with the same normalized
 * marker (lower case, white space collapsed) accounts for one added marker, and each removed marker is used once, in line
 * order. At most 20 signals per file (`capFindings`), on the lowest line numbers. No comment text reaches a signal: every
 * detail is one fixed sentence.
 */
export function detectTI13(
  diff: readonly DiffFile[],
  mode: "block" | "warn",
  copies?: TestSources | undefined,
): TestIntegritySignal[] {
  const signals: TestIntegritySignal[] = [];
  const baseTexts = textsOf(copies?.base);
  const headTexts = textsOf(copies?.head);
  for (const file of diff) {
    if (file.hunks === undefined || file.binary === true || isTestFile(file.path)) continue;
    const language = coverageSourceLanguage(file.path);
    if (language === null) continue;

    const headText = headTexts.get(file.path);
    const baseText = file.status === "added" ? "" : baseTexts.get(file.oldPath);
    signals.push(
      ...(headText !== undefined && baseText !== undefined
        ? fromCopies(file, language, mode, baseText, headText)
        : fromDiffLines(file, language, mode)),
    );
  }
  // The lowest lines, whatever their severity.
  return capFindings(signals, MAX_FINDINGS_PER_FILE, () => 0).kept.sort(
    (a, b) => byCodeUnit(a.path, b.path) || (a.line ?? 0) - (b.line ?? 0) || byCodeUnit(a.detail, b.detail),
  );
}
