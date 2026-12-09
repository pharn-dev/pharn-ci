import { type DiffFile, type DiffFileStatus, MAX_HUNK_HEADERS } from "./diff/unified.js";
import { utf8ByteLength } from "./text.js";

/**
 * The `changes` object of Report v2 (since 0.13.0): every file of the diff with the positions of its added lines and
 * hunks. Paths and numbers only, never a line of code or diff text. It is not `testIntegrity.changes`.
 */
export interface ReportChanges {
  files: ReportChangedFile[];
  /** How many files of the diff are not in `files`; present only when a cap left files out. */
  truncated?: number;
}

/** One changed file of the diff. Key order is the one CORE-465 fixed. */
export interface ReportChangedFile {
  path: string;
  /** The old path; present only on a rename. */
  oldPath?: string;
  status: DiffFileStatus;
  /** Present (`true`) only on a file the diff shows as binary. */
  binary?: true;
  /** Inclusive 1-based `[start, end]` ranges of the added lines, ascending, with adjacent lines merged. */
  addedLines: [number, number][];
  hunks: ReportChangeHunk[];
  /** Present (`true`) only when a per-file cap cut `addedLines` or `hunks`. */
  linesTruncated?: true;
}

/** The four numbers of one hunk header, as the header gives them (a missing count is 1). */
export interface ReportChangeHunk {
  oldStart: number;
  oldLines: number;
  newStart: number;
  newLines: number;
}

/** Most files `changes.files` lists (CORE-465). */
export const MAX_CHANGED_FILES = 3000;
/** Most added-line ranges listed per file (CORE-465). */
export const MAX_CHANGED_RANGES = 1000;
/** Most hunk headers listed per file (CORE-465); the reader keeps no more than this. */
export const MAX_CHANGED_HUNKS = MAX_HUNK_HEADERS;
/** A file whose path, or a rename's old path, is longer than this many UTF-16 code units is not listed (CORE-465). */
export const MAX_CHANGED_PATH_UNITS = 4096;
/** Most UTF-8 bytes of `JSON.stringify(changes, null, 2)`, measured on the object on its own (CORE-465). */
export const MAX_CHANGES_BYTES = 2_097_152;

const size = (value: unknown): number => utf8ByteLength(JSON.stringify(value, null, 2));

/** The added lines of one file as inclusive ranges, ascending: at most `MAX_CHANGED_RANGES`, and whether more existed. */
function addedRanges(lines: readonly number[]): { ranges: [number, number][]; cut: boolean } {
  const safe: number[] = [];
  let sorted = true;
  for (const line of lines) {
    if (!Number.isSafeInteger(line) || line < 1) continue;
    const last = safe[safe.length - 1];
    if (last !== undefined && line <= last) sorted = false;
    safe.push(line);
  }
  if (!sorted) safe.sort((a, b) => a - b);
  const ranges: [number, number][] = [];
  let cut = false;
  let previous = 0;
  for (const line of safe) {
    if (line === previous) continue;
    const open = ranges[ranges.length - 1];
    if (open !== undefined && line === previous + 1) {
      open[1] = line;
    } else if (ranges.length >= MAX_CHANGED_RANGES) {
      cut = true;
      break;
    } else {
      ranges.push([line, line]);
    }
    previous = line;
  }
  return { ranges, cut };
}

/**
 * The hunk headers of one file up to the first position that is not a safe integer of at least 0, at most
 * `MAX_CHANGED_HUNKS`. `cut` is true when the cap stopped the list and a safe header followed; an unsafe header ends the
 * list unmarked.
 */
function listedHunks(file: DiffFile): { hunks: ReportChangeHunk[]; cut: boolean } {
  const hunks: ReportChangeHunk[] = [];
  for (const header of file.hunkHeaders ?? []) {
    const { oldStart, oldLines, newStart, newLines } = header;
    if (![oldStart, oldLines, newStart, newLines].every((n) => Number.isSafeInteger(n) && n >= 0)) break;
    if (hunks.length >= MAX_CHANGED_HUNKS) return { hunks, cut: true };
    hunks.push({ oldStart, oldLines, newStart, newLines });
  }
  return { hunks, cut: false };
}

function changedFile(file: DiffFile): ReportChangedFile {
  const { ranges, cut } = file.status === "deleted" ? { ranges: [], cut: false } : addedRanges(file.addedLines);
  const listed = listedHunks(file);
  return {
    path: file.path,
    ...(file.status === "renamed" ? { oldPath: file.oldPath } : {}),
    status: file.status,
    ...(file.binary === true ? { binary: true as const } : {}),
    addedLines: ranges,
    hunks: listed.hunks,
    ...(cut || listed.cut || file.hunkHeadersCut === true ? { linesTruncated: true as const } : {}),
  };
}

/**
 * The `changes` object for the files of a diff, in diff order. It reads only paths, statuses and numbers of each entry,
 * never a text field. A hand-built entry with no `hunkHeaders` (one the reader did not build) lists no hunk.
 *
 * Caps, in this order for each file: a path or a rename's old path over `MAX_CHANGED_PATH_UNITS` is skipped and takes no
 * place; at most `MAX_CHANGED_FILES` files are listed; and `JSON.stringify(changes, null, 2)` stays within
 * `MAX_CHANGES_BYTES`. The first file that does not fit ends the list (every later file is left out), and `truncated`
 * counts every file of the diff that is not listed. The size is computed per entry, so the work is linear.
 */
export function buildChanges(files: readonly DiffFile[]): ReportChanges {
  const listed: ReportChangedFile[] = [];
  const s0 = size({ files: [] });
  const truncatedBytes = new Map<number, number>();
  const tBytes = (t: number): number => {
    if (t === 0) return 0;
    let bytes = truncatedBytes.get(t);
    if (bytes === undefined) {
      bytes = size({ files: [], truncated: t }) - s0;
      truncatedBytes.set(t, bytes);
    }
    return bytes;
  };
  // The serialized size of `{ files: [e1..ek] }` is S0 + d(e1) + ... + d(ek) - 2 * (k - 1), plus the `truncated` line.
  let entryBytes = 0;
  for (const file of files) {
    if (file.path.length > MAX_CHANGED_PATH_UNITS) continue;
    if (file.status === "renamed" && file.oldPath.length > MAX_CHANGED_PATH_UNITS) continue;
    if (listed.length >= MAX_CHANGED_FILES) break;
    const entry = changedFile(file);
    const d = size({ files: [entry] }) - s0;
    const total = s0 + entryBytes + d - (listed.length === 0 ? 0 : 2) + tBytes(files.length - listed.length - 1);
    if (total > MAX_CHANGES_BYTES) break;
    entryBytes += d - (listed.length === 0 ? 0 : 2);
    listed.push(entry);
  }
  const truncated = files.length - listed.length;
  return truncated >= 1 ? { files: listed, truncated } : { files: listed };
}
