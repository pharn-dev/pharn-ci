import type { DiffFile } from "./diff/unified.js";
import { isWorkflowFile } from "./signals/signalFiles.js";
import type { TestSourceDrop, TestSourceFile, TestSourceSide, TestSources } from "./testSources.js";
import { byCodeUnit } from "./text.js";

/**
 * The paths whose text is read for TI11's path-filter rule: each added, modified or renamed workflow file
 * (`.yml` or `.yaml` directly under `.github/workflows/`) that git does not show as binary. The head side gets the entry's
 * `path`. The base side gets its `oldPath`, so a rename reads the merge-base copy at the old path, and none for an added
 * entry. Deleted and binary entries are not selected. Each side is de-duplicated and in code-unit order.
 */
export function selectWorkflowSourcePaths(diff: readonly DiffFile[]): { base: string[]; head: string[] } {
  const base = new Set<string>();
  const head = new Set<string>();
  for (const file of diff) {
    if (file.binary === true || file.status === "deleted" || !isWorkflowFile(file.path)) continue;
    head.add(file.path);
    if (file.status !== "added") base.add(file.oldPath);
  }
  return { base: [...base].sort(byCodeUnit), head: [...head].sort(byCodeUnit) };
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
 */
export function mergeWorkflowSources(tests: TestSources, workflows: TestSources): TestSources {
  return { base: mergeSide(tests.base, workflows.base), head: mergeSide(tests.head, workflows.head) };
}
