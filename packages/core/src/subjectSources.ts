import type { DiffFile } from "./diff/unified.js";
import { sourceLanguage } from "./sourceLanguage.js";
import { isTestFile } from "./testFiles.js";
import { isTestConfigFile } from "./testSources.js";
import { byCodeUnit } from "./text.js";

const DECLARATION_FILE = /\.d\.[cm]?ts$/;

const isJsTs = (path: string): boolean => {
  const language = sourceLanguage(path);
  return language === "ts" || language === "js";
};

/**
 * The paths whose text is read for TI02's subject-gone rule (CORE-413): the JavaScript and TypeScript source modules a
 * change modifies, when it also modifies a JS/TS test file and removes a line of it. Nothing is selected without such a
 * test file. A module is an entry with status `modified`, not binary, with a removed line, a JS/TS path that is not a
 * test file, a test-config file or a declaration file (`.d.ts`, `.d.mts`, `.d.cts`). The base side gets the entry's
 * `oldPath`, the head side its `path`; each side is de-duplicated and in code-unit order.
 */
export function selectSubjectSourcePaths(diff: readonly DiffFile[]): { base: string[]; head: string[] } {
  const testEdited = diff.some(
    (file) => file.status === "modified" && (file.removedCount ?? 0) >= 1 && isTestFile(file.path) && isJsTs(file.path),
  );
  if (!testEdited) return { base: [], head: [] };
  const base = new Set<string>();
  const head = new Set<string>();
  for (const file of diff) {
    if (file.status !== "modified" || file.binary === true || (file.removedCount ?? 0) < 1) continue;
    if (!isJsTs(file.path) || isTestFile(file.path) || isTestConfigFile(file.path)) continue;
    if (DECLARATION_FILE.test(file.path)) continue;
    base.add(file.oldPath);
    head.add(file.path);
  }
  return { base: [...base].sort(byCodeUnit), head: [...head].sort(byCodeUnit) };
}
