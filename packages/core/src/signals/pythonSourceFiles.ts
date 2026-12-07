import type { DiffFile } from "../diff/unified.js";
import { isTestFile } from "../testFiles.js";
import { byCodeUnit } from "../text.js";

/** Whether a repo-relative path is a Python source file TI12 reads: it ends `.py` and is not a test file. */
export function isPythonSourcePath(path: string): boolean {
  return path.endsWith(".py") && !isTestFile(path);
}

/** The `keepRanges` selector of the diff reader: the Python source files, judged by their new path. */
export function keepPythonSourceRanges(file: { path: string; oldPath: string }): boolean {
  return isPythonSourcePath(file.path);
}

/**
 * The Python source files a change adds, modifies or renames, at HEAD only (the lookup reads definitions as they are
 * after the change): each path once, in code-unit order. A binary entry and a deleted file are left out.
 */
export function selectPythonSourcePaths(diff: readonly DiffFile[]): { base: string[]; head: string[] } {
  const head = new Set<string>();
  for (const file of diff) {
    if (file.binary === true || file.status === "deleted" || !isPythonSourcePath(file.path)) continue;
    head.add(file.path);
  }
  return { base: [], head: [...head].sort(byCodeUnit) };
}
