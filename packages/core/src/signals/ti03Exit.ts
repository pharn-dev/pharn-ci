import type { DiffFile } from "../diff/unified.js";
import { JS_TS_EXTENSIONS } from "../jsTsExtensions.js";
import type { TailTriggerTable } from "./tailTriggers.js";

/** Node's exit call, built from parts: core source never spells the global it reads. */
export const NODE_EXIT = ["process", "exit"].join(".");
const JS_EXIT_TOKENS: readonly string[] = [NODE_EXIT];
const PY_EXIT_TOKENS: readonly string[] = ["os._exit", "sys.exit"];

/** The exit calls `exitCallLines` reads, for the diff reader's tail scan (`../diff/tailScan.ts`), in test and source files. */
export const TI03_EXIT_TAIL_TRIGGERS: readonly TailTriggerTable[] = [
  { files: "both", languages: ["jsts"], match: "atoms", foldCase: false, spellings: JS_EXIT_TOKENS },
  { files: "both", languages: ["python"], match: "atoms", foldCase: false, spellings: PY_EXIT_TOKENS },
];

const SETUP_BASENAME_PREFIXES: readonly string[] = ["vitest.setup.", "jest.setup."];
const SETUP_TESTS_STEM = "setupTests.";

/**
 * Whether a path is a test setup file, in any directory: the basename is `conftest.py`, or `vitest.setup.<ext>`,
 * `jest.setup.<ext>` or `setupTests.<ext>` with an `<ext>` of `JS_TS_EXTENSIONS`. By name only: it reads no file.
 */
export function isTestRunSetupFile(path: string): boolean {
  const basename = path.slice(path.lastIndexOf("/") + 1);
  if (basename === "conftest.py") return true;
  const extensions: readonly string[] = JS_TS_EXTENSIONS;
  for (const prefix of [...SETUP_BASENAME_PREFIXES, SETUP_TESTS_STEM]) {
    if (basename.startsWith(prefix) && extensions.includes(basename.slice(prefix.length))) return true;
  }
  return false;
}

/**
 * The exit call a line starts with, or null. After leading white space the line must start with one of `tokens`, then
 * optional spaces or tabs, then an opening parenthesis. A call that does not start the line (after a condition,
 * `return` or an operator) is not read, and neither is a longer name (Node's exit code property) or a commented line.
 */
function exitTokenOf(text: string, tokens: readonly string[]): string | null {
  let start = 0;
  while (start < text.length && (text[start] === " " || text[start] === "\t")) start++;
  for (const token of tokens) {
    if (!text.startsWith(token, start)) continue;
    let at = start + token.length;
    while (at < text.length && (text[at] === " " || text[at] === "\t")) at++;
    if (text[at] === "(") return token;
  }
  return null;
}

interface RemovedExit {
  hunk: number;
  token: string;
  used: boolean;
}

/**
 * The added lines of a file that are an exit call no removed line accounts for, sorted by line. The file's exit call is
 * Node's in a JS/TS file and `os._exit` or `sys.exit` in a `.py` file (`python`). One left-to-right read per kept line.
 * Removed exit lines account for added ones one for one: first a removed line whose trimmed text equals an added
 * line's, anywhere in the file (a move); then a removed line still unused and a still-unaccounted added line of the
 * same hunk with the same token, in line order (an edit such as `sys.exit(1)` to `sys.exit(2)`).
 */
export function exitCallLines(file: DiffFile, python: boolean): number[] {
  const hunks = file.hunks ?? [];
  const tokens = python ? PY_EXIT_TOKENS : JS_EXIT_TOKENS;
  /** The removed exit lines of one trimmed text, and how many of them an added line has taken (a cursor, so linear). */
  const byText = new Map<string, { items: RemovedExit[]; taken: number }>();
  const removed: RemovedExit[] = [];
  hunks.forEach((hunk, index) => {
    for (const entry of hunk.removed) {
      const token = exitTokenOf(entry.text, tokens);
      if (token === null) continue;
      const item: RemovedExit = { hunk: index, token, used: false };
      removed.push(item);
      const key = entry.text.trim();
      const queue = byText.get(key);
      if (queue === undefined) byText.set(key, { items: [item], taken: 0 });
      else queue.items.push(item);
    }
  });

  interface AddedExit {
    line: number;
    hunk: number;
    token: string;
    accounted: boolean;
  }
  const added: AddedExit[] = [];
  hunks.forEach((hunk, index) => {
    for (const entry of hunk.added) {
      const token = exitTokenOf(entry.text, tokens);
      if (token === null) continue;
      const item: AddedExit = { line: entry.line, hunk: index, token, accounted: false };
      added.push(item);
      const queue = byText.get(entry.text.trim());
      const match = queue === undefined ? undefined : queue.items[queue.taken];
      if (queue !== undefined && match !== undefined) {
        queue.taken++;
        match.used = true;
        item.accounted = true;
      }
    }
  });
  if (removed.length === 0) return added.map((item) => item.line).sort((a, b) => a - b);

  const spare = new Map<string, number>();
  for (const item of removed) {
    if (!item.used)
      spare.set(`${item.hunk}\u0000${item.token}`, (spare.get(`${item.hunk}\u0000${item.token}`) ?? 0) + 1);
  }
  added.sort((a, b) => a.line - b.line);
  const left: number[] = [];
  for (const item of added) {
    if (item.accounted) continue;
    const key = `${item.hunk}\u0000${item.token}`;
    const room = spare.get(key) ?? 0;
    if (room > 0) spare.set(key, room - 1);
    else left.push(item.line);
  }
  return left;
}
