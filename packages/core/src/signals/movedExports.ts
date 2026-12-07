import type { DiffFile, DiffLineText } from "../diff/unified.js";

/**
 * A named export declaration at the start of a trimmed line: `export function`, `export async function`, a generator,
 * `export const`, `let`, `var`, `class` (`abstract`), `interface`, `type`, `enum` (`const enum`), `namespace`, each
 * optionally `declare`d. The capture is the name. `export default` declares no name, so it is not read.
 */
const DECLARATION =
  /^export\s+(?:declare\s+)?(?:abstract\s+)?(?:async\s+)?(?:function(?:\s*\*\s*|\s+)|(?:const\s+enum|const|let|var|class|interface|type|enum|namespace)\s+)([A-Za-z_$][\w$]*)/;
/** The start of an export list: `export {` or `export type {`. */
const LIST_START = /^export\s+(?:type\s+)?\{/;
const IDENTIFIER = /^[A-Za-z_$][\w$]*$/;
/** The most lines one export list is read across before it is dropped as unread. */
const MAX_LIST_LINES = 200;

/** The export names a run of diff lines holds, by form. */
interface ExportNames {
  /** Names of export declarations (`export function a`, `export const b`). */
  declared: Set<string>;
  /** Names of export lists with no `from` (`export { a, b as c }` gives `a` and `c`). */
  listed: Set<string>;
  /** Names of export lists that re-export another module (`export { a } from "./x"`). */
  reexported: Set<string>;
}

/** The exported names of one export list's text, from its `{` to its `}`, into `listed` or `reexported`. */
function readList(found: ExportNames, text: string): void {
  const open = text.indexOf("{");
  const close = text.indexOf("}", open);
  const into = /^\s*from\b/.test(text.slice(close + 1)) ? found.reexported : found.listed;
  for (const item of text.slice(open + 1, close).split(",")) {
    const words = item
      .trim()
      .replace(/^type\s+/, "")
      .split(/\s+as\s+/);
    const name = (words[words.length - 1] ?? "").trim();
    if (IDENTIFIER.test(name) && name !== "default") into.add(name);
  }
}

/** The export names of `lines`, read one trimmed line at a time; an export list may span lines up to its `}`. */
export function exportNames(lines: readonly DiffLineText[]): ExportNames {
  const found: ExportNames = { declared: new Set(), listed: new Set(), reexported: new Set() };
  let list: string | null = null;
  let listLines = 0;
  for (const { text } of lines) {
    const line = text.trim();
    if (list !== null) {
      list = `${list} ${line}`;
      listLines++;
      if (line.includes("}")) {
        readList(found, list);
        list = null;
      } else if (listLines >= MAX_LIST_LINES) {
        list = null;
      }
      continue;
    }
    const declared = DECLARATION.exec(line);
    if (declared !== null) {
      found.declared.add(declared[1] as string);
    } else if (LIST_START.test(line)) {
      if (line.includes("}")) readList(found, line);
      else {
        list = line;
        listLines = 1;
      }
    }
  }
  return found;
}

function sideLines(file: DiffFile, side: "added" | "removed"): DiffLineText[] {
  return (file.hunks ?? []).flatMap((hunk) => hunk[side]);
}

/**
 * Whether the diff moves an export from `from` to `to`: a name that a removed line of `from` exported (in any form) and
 * an added line of `to` declares or lists without `from`, and that no added line of `from` declares again. A re-export
 * added to `from` (`export { a } from "./to"`) keeps the move; a re-export added to `to` is not a definition, so it
 * does not make one. Reads the kept text of the two diff entries only; an entry with no kept text moves nothing.
 */
export function exportsMoved(from: DiffFile | undefined, to: DiffFile | undefined): boolean {
  if (from === undefined || to === undefined) return false;
  const removed = exportNames(sideLines(from, "removed"));
  const gone = new Set([...removed.declared, ...removed.listed, ...removed.reexported]);
  if (gone.size === 0) return false;
  const kept = exportNames(sideLines(from, "added")).declared;
  const added = exportNames(sideLines(to, "added"));
  return [...added.declared, ...added.listed].some((name) => gone.has(name) && !kept.has(name));
}
