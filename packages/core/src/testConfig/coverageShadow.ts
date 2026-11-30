import type { DiffFile } from "../diff/unified.js";
import { byCodeUnit } from "../text.js";
import type { RuleFinding } from "./rules.js";

/** The coverage.py config files that a `.coveragerc` or `.coveragerc.toml` in the same directory hides. */
const SIBLINGS: ReadonlySet<string> = new Set(["setup.cfg", "tox.ini", "pyproject.toml"]);

/** The file names coverage.py reads before every other config file. */
const SHADOWING: ReadonlySet<string> = new Set([".coveragerc", ".coveragerc.toml"]);

const split = (path: string): { dir: string; name: string } => {
  const at = path.lastIndexOf("/");
  return { dir: path.slice(0, at + 1), name: path.slice(at + 1) };
};

/**
 * The files whose coverage settings an added `.coveragerc` or `.coveragerc.toml` hides. coverage.py reads the first
 * config file it finds in a directory, so such a file added beside a tracked `setup.cfg`, `tox.ini` or `pyproject.toml`
 * means the coverage settings of those no longer apply, whatever the added file says. One `warn`-level finding (the
 * caller turns it into a signal) per added file with at least one sibling, naming its own basename and every sibling
 * in code-unit order. Only a diff entry with status `added` counts, and a sibling that the diff adds (or renames in)
 * does not: it is new, so nothing it held was in force. A renamed `.coveragerc` is not an added file. Reads no text:
 * only the diff and the tracked paths, and only fixed names reach the detail.
 */
export function coverageConfigShadowed(
  diff: readonly DiffFile[],
  repoFiles: readonly string[],
): Array<RuleFinding & { path: string }> {
  const newPaths = new Set(
    diff.filter((file) => file.status === "added" || file.status === "renamed").map((file) => file.path),
  );
  const tracked = new Set(repoFiles);
  const out: Array<RuleFinding & { path: string }> = [];
  for (const file of diff) {
    if (file.status !== "added") continue;
    const { dir, name } = split(file.path);
    if (!SHADOWING.has(name)) continue;
    const siblings = [...SIBLINGS]
      .map((sibling) => `${dir}${sibling}`)
      .filter((path) => tracked.has(path) && !newPaths.has(path))
      .map((path) => split(path).name)
      .sort(byCodeUnit);
    if (siblings.length === 0) continue;
    out.push({
      path: file.path,
      severity: "warn",
      line: null,
      detail: `(config) cannot be compared: coverage.py now reads only the added ${name}, so the coverage settings of ${siblings.join(" and ")} beside it no longer apply.`,
    });
  }
  return out;
}
