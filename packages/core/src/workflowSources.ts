import type { DiffFile } from "./diff/unified.js";
import { isWorkflowFile } from "./signals/signalFiles.js";
import type { TestSourceDrop, TestSourceFile, TestSourceSide, TestSources } from "./testSources.js";
import { byCodeUnit } from "./text.js";

/**
 * The paths whose text is read for TI11 (its path-filter rule and its comparison of the two copies of a workflow): each
 * workflow file (`.yml` or `.yaml` directly under `.github/workflows/`) that git does not show as binary. The head side
 * gets the entry's `path` when it is a workflow file and the entry is not deleted. The base side gets the entry's
 * `oldPath` unless the entry is added, when `path` or `oldPath` is a workflow file: a rename reads the merge-base copy at
 * the old path (a workflow renamed out of the folder, to another directory or into a subdirectory, included, and one
 * renamed into it), and a deleted workflow reads its merge-base copy. Binary entries are not selected. Each side is
 * de-duplicated and in code-unit order.
 */
export function selectWorkflowSourcePaths(diff: readonly DiffFile[]): { base: string[]; head: string[] } {
  const base = new Set<string>();
  const head = new Set<string>();
  for (const file of diff) {
    if (file.binary === true) continue;
    const headIsWorkflow = isWorkflowFile(file.path);
    if (headIsWorkflow && file.status !== "deleted") head.add(file.path);
    if (file.status !== "added" && (headIsWorkflow || isWorkflowFile(file.oldPath))) base.add(file.oldPath);
  }
  return { base: [...base].sort(byCodeUnit), head: [...head].sort(byCodeUnit) };
}

/** The root `package.json`, the one file besides the workflows that TI11's in-place rule reads at HEAD. */
const ROOT_PACKAGE_JSON = "package.json";

/**
 * The paths read for the changed workflow files: `selectWorkflowSourcePaths(diff)`, and the root `package.json` on the
 * head side (de-duplicated, in code-unit order) when that head list is not empty and `repoFiles` lists `package.json`.
 * TI11 reads its scripts to see that a test command respelled in place (`npm test` to `npx vitest run`) is the same
 * run. The base side never gets it, and a change with no selected workflow reads no `package.json` here.
 */
export function selectWorkflowReadPaths(
  diff: readonly DiffFile[],
  repoFiles: readonly string[],
): { base: string[]; head: string[] } {
  const selected = selectWorkflowSourcePaths(diff);
  if (selected.head.length === 0 || !repoFiles.includes(ROOT_PACKAGE_JSON)) return selected;
  const head = new Set<string>([...selected.head, ROOT_PACKAGE_JSON]);
  return { base: selected.base, head: [...head].sort(byCodeUnit) };
}

function mergeSide(tests: TestSourceSide, workflows: TestSourceSide): TestSourceSide {
  if ("unavailable" in tests || "unavailable" in workflows) return tests;
  const held = new Set<string>([...tests.files.map((file) => file.path), ...tests.dropped.map((drop) => drop.path)]);
  const files: TestSourceFile[] = [...tests.files, ...workflows.files.filter((file) => !held.has(file.path))];
  const dropped: TestSourceDrop[] = [...tests.dropped, ...workflows.dropped.filter((drop) => !held.has(drop.path))];
  return {
    files: files.sort((a, b) => byCodeUnit(a.path, b.path)),
    dropped: dropped.sort((a, b) => byCodeUnit(a.path, b.path)),
  };
}

/**
 * The test sources with the workflow copies beside them, side by side. A side that is unavailable in the test sources
 * stays as it is and gets no workflow copies. A side that is unavailable in the workflow sources leaves the test sources'
 * side unchanged, so its workflow paths are absent and count as "not read in full". Otherwise `files` and `dropped` are
 * the union in code-unit order, and a path the test sources already hold, in `files` or in `dropped`, keeps its entry.
 * The workflow read also carries the root `package.json` at HEAD (`selectWorkflowReadPaths`), so it merges the same way.
 */
export function mergeWorkflowSources(tests: TestSources, workflows: TestSources): TestSources {
  return { base: mergeSide(tests.base, workflows.base), head: mergeSide(tests.head, workflows.head) };
}
