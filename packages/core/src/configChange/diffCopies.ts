import type { DiffFile } from "../diff/unified.js";

// The two checks every level rule of CONFIG_CHANGED_IN_DIFF shares (CORE-415): the file the diff names is one the change
// modifies in place, and the two copies of it agree with the diff, so each changed line can be placed in its copy.

/**
 * The one diff entry that names `path` (by `path` or `oldPath`), when there is exactly one, it is modified in place
 * (`status` modified, no rename), is not binary, holds its hunks, and has neither `textTruncated` nor `textLineCut`.
 * Otherwise null: an added, deleted, renamed, binary or cut file is not read.
 */
export function modifiedInPlace(diff: readonly DiffFile[], path: string): DiffFile | null {
  let found: DiffFile | null = null;
  for (const file of diff) {
    if (file.path !== path && file.oldPath !== path) continue;
    if (found !== null) return null;
    found = file;
  }
  if (found === null) return null;
  if (found.status !== "modified" || found.path !== found.oldPath) return null;
  if (found.binary === true || found.hunks === undefined) return null;
  if (found.textTruncated === true || found.textLineCut === true) return null;
  return found;
}

/** The lines of a copy as the diff parser reads them: split on LF, a final empty element dropped, one trailing CR cut. */
export function copyLines(text: string): string[] {
  const lines = text.split("\n");
  if (lines[lines.length - 1] === "") lines.pop();
  return lines.map((line) => (line.endsWith("\r") ? line.slice(0, -1) : line));
}

/**
 * Whether the diff, applied by line number to the base copy, gives the head copy: every removed line is in the base
 * copy at its number with its text, every added line is in the head copy at its number with its text, no number repeats
 * on either side, and the base copy without its removed lines equals the head copy without its added lines. It reads
 * line numbers across every hunk and never a context line, so a `--unified=0` diff and one with context read alike.
 */
export function copiesMatchDiff(file: DiffFile, baseText: string, headText: string): boolean {
  const hunks = file.hunks;
  if (hunks === undefined) return false;
  const base = copyLines(baseText);
  const head = copyLines(headText);
  const removedAt = new Set<number>();
  const addedAt = new Set<number>();
  for (const hunk of hunks) {
    for (const entry of hunk.removed) {
      if (!Number.isInteger(entry.line) || entry.line < 1 || entry.line > base.length) return false;
      if (removedAt.has(entry.line) || base[entry.line - 1] !== entry.text) return false;
      removedAt.add(entry.line);
    }
    for (const entry of hunk.added) {
      if (!Number.isInteger(entry.line) || entry.line < 1 || entry.line > head.length) return false;
      if (addedAt.has(entry.line) || head[entry.line - 1] !== entry.text) return false;
      addedAt.add(entry.line);
    }
  }
  const keptBase = base.filter((_, index) => !removedAt.has(index + 1));
  const keptHead = head.filter((_, index) => !addedAt.has(index + 1));
  if (keptBase.length !== keptHead.length) return false;
  return keptBase.every((line, index) => line === keptHead[index]);
}
