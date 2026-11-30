import type { DiffFile } from "../diff/unified.js";

/** The five files coverage.py reads settings from in a project's root, in the order it tries them. */
export const ROOT_COVERAGE_FILES = [
  ".coveragerc",
  ".coveragerc.toml",
  "setup.cfg",
  "tox.ini",
  "pyproject.toml",
] as const;

/** One of the five root coverage.py files. */
export type RootCoverageFile = (typeof ROOT_COVERAGE_FILES)[number];

const ROOT_SET: ReadonlySet<string> = new Set(ROOT_COVERAGE_FILES);

/** Whether a path is exactly one of the five root coverage.py files: a name with no directory. Membership only. */
export function isRootCoverageFile(path: string): path is RootCoverageFile {
  return ROOT_SET.has(path);
}

/** Whether some entry of the diff names a root coverage.py file as its path or its old path, in any status. */
export function touchesRootCoverage(diff: readonly DiffFile[]): boolean {
  return diff.some((file) => isRootCoverageFile(file.path) || isRootCoverageFile(file.oldPath));
}

/**
 * Whether the diff makes a root coverage.py file leave the root, or a `.coveragerc.toml` arrive: an entry that is
 * `deleted`, or `renamed` away from a root name, whose old path is a root coverage.py file; or an entry that is `added`
 * or `renamed` in with the path `.coveragerc.toml`. These are the cases where the settings cannot be known from the
 * head side alone and TI09 must say it did not run when the test sources are unavailable. A modified or added shared
 * root file (`setup.cfg`, `tox.ini`, `pyproject.toml`) is not one: a dependency bump in `pyproject.toml` changes no
 * coverage setting, so it stays silent where the sources are not read. A rename away from the root is read as a
 * deletion at the root path, and a rename to `.coveragerc.toml` as its addition. Reads names only, with no pattern.
 */
export function rootCoverageNotRunTrigger(diff: readonly DiffFile[]): boolean {
  return diff.some((file) => {
    if (file.status === "deleted") return isRootCoverageFile(file.oldPath);
    if (file.status === "renamed" && isRootCoverageFile(file.oldPath) && file.oldPath !== file.path) return true;
    return (file.status === "added" || file.status === "renamed") && file.path === ".coveragerc.toml";
  });
}

/** The root coverage.py files that exist at base and at head, each in coverage.py's order. */
export interface RootCoverageSides {
  base: RootCoverageFile[];
  head: RootCoverageFile[];
}

/**
 * Which root coverage.py files exist on each side, from the whole parsed diff and the tracked-file list, or null when
 * the diff touches no root coverage.py file. Head is the root coverage files in `repoFiles`, plus the `path` of each
 * entry that is not `deleted` and names a root coverage file, so a root file the change touches is consulted even when
 * the list leaves it out (a partial list, or a CLI index with the file removed by a staged `git rm`). Base is the head list,
 * minus the `path` of each `added` or `renamed` entry, plus the `oldPath` of each `deleted` or `renamed` entry that is a
 * root coverage file. Pure and linear, with no pattern.
 *
 * `repoFiles` is the caller's tracked-file list: the CLI lists the index, so a staged change enters it. A root file the
 * list does not show and the diff does not touch is not consulted. The core and node-io must call this with the same whole
 * parsed diff and the same `repoFiles` to agree on what is read; that agreement is advisory, and a test checks it.
 */
export function rootCoverageFilesBySide(
  diff: readonly DiffFile[],
  repoFiles: readonly string[],
): RootCoverageSides | null {
  if (!touchesRootCoverage(diff)) return null;
  const head = new Set<string>(repoFiles.filter(isRootCoverageFile));
  for (const file of diff) {
    if (file.status !== "deleted" && isRootCoverageFile(file.path)) head.add(file.path);
  }
  const base = new Set<string>(head);
  for (const file of diff) {
    if (file.status === "added" || file.status === "renamed") base.delete(file.path);
  }
  for (const file of diff) {
    if ((file.status === "deleted" || file.status === "renamed") && isRootCoverageFile(file.oldPath)) {
      base.add(file.oldPath);
    }
  }
  const ordered = (set: ReadonlySet<string>) => ROOT_COVERAGE_FILES.filter((name) => set.has(name));
  return { base: ordered(base), head: ordered(head) };
}
