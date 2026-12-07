import { MAX_TEST_SOURCE_FILE_BYTES, MAX_TEST_SOURCE_FILES, MAX_TEST_SOURCE_TOTAL_BYTES } from "../testSources.js";
import { utf8ByteLength } from "../text.js";
import type { PythonSourceFile } from "./pythonTypes.js";

/** What is sent to the interpreter, and what each `.py` input file became. */
export interface PythonIndexPlan {
  /** One entry per `.py` input file, in input order. */
  entries: ({ path: string; id: number } | { path: string; refused: "too-large" })[];
  /** What is sent: ids 0..n-1 in order. */
  send: { id: number; text: string }[];
}

/**
 * Chooses the files to send: those whose path ends in `.py`, in input order. A file over 512 KiB, a file once 200 are
 * planned, and a file that would take the running total past 16 MiB (and every later file) is refused as `too-large`
 * and not sent, the way `planTestSourceReads` drops files.
 */
export function planPythonIndex(files: readonly PythonSourceFile[]): PythonIndexPlan {
  const entries: PythonIndexPlan["entries"] = [];
  const send: PythonIndexPlan["send"] = [];
  let total = 0;
  let tripped = false;
  for (const file of files) {
    if (!file.path.endsWith(".py")) continue;
    const size = utf8ByteLength(file.text);
    if (size > MAX_TEST_SOURCE_FILE_BYTES || send.length >= MAX_TEST_SOURCE_FILES) {
      entries.push({ path: file.path, refused: "too-large" });
    } else if (tripped || total + size > MAX_TEST_SOURCE_TOTAL_BYTES) {
      tripped = true;
      entries.push({ path: file.path, refused: "too-large" });
    } else {
      total += size;
      entries.push({ path: file.path, id: send.length });
      send.push({ id: send.length, text: file.text });
    }
  }
  return { entries, send };
}

/** What is sent for the changed source files, and what each of them became. */
export interface PythonSourcePlan {
  /** One entry per input file, in input order. */
  entries: ({ path: string; id: number } | { path: string; refused: "too-large" | "lone-cr" })[];
  /** What is sent: ids from `firstId` on, in order, each flagged as a source. */
  send: { id: number; text: string; source: true }[];
}

/** Whether `text` holds a carriage return not followed by a line feed: Python counts it as a line end and git does not. */
function hasLoneCr(text: string): boolean {
  for (let i = text.indexOf("\r"); i !== -1; i = text.indexOf("\r", i + 1)) {
    if (text.charCodeAt(i + 1) !== 10) return true;
  }
  return false;
}

/**
 * Chooses the changed source files to send, with a budget of the same size as the test files' and apart from it: no
 * source byte counts against the test files, and a source never displaces a test file. A text with a lone CR is refused
 * as `lone-cr` (its definition lines could not be matched to the diff); a file over 512 KiB, a file once 200 are
 * planned, and a file that would take the running total past 16 MiB (and every later file) is refused as `too-large`.
 * Every other file gets the next id from `firstId` on.
 */
export function planPythonSources(files: readonly PythonSourceFile[], firstId: number): PythonSourcePlan {
  const entries: PythonSourcePlan["entries"] = [];
  const send: PythonSourcePlan["send"] = [];
  let total = 0;
  let tripped = false;
  for (const file of files) {
    if (hasLoneCr(file.text)) {
      entries.push({ path: file.path, refused: "lone-cr" });
      continue;
    }
    const size = utf8ByteLength(file.text);
    if (size > MAX_TEST_SOURCE_FILE_BYTES || send.length >= MAX_TEST_SOURCE_FILES) {
      entries.push({ path: file.path, refused: "too-large" });
    } else if (tripped || total + size > MAX_TEST_SOURCE_TOTAL_BYTES) {
      tripped = true;
      entries.push({ path: file.path, refused: "too-large" });
    } else {
      total += size;
      const id = firstId + send.length;
      entries.push({ path: file.path, id });
      send.push({ id, text: file.text, source: true });
    }
  }
  return { entries, send };
}

/**
 * The interpreter's stdin: a JSON array of `{"id": n, "text": …}`, in id order, a changed source file's item also
 * carrying `"source": true`. It carries no path.
 */
export function pythonIndexStdin(send: readonly { id: number; text: string; source?: true }[]): string {
  return JSON.stringify(
    send.map((entry) =>
      entry.source === true ? { id: entry.id, text: entry.text, source: true } : { id: entry.id, text: entry.text },
    ),
  );
}
