import type { DiffFile } from "../diff/unified.js";
import { STEP_UNITS } from "./mockTargets.js";

/**
 * The most trailing segments of a changed path the index keeps, the same number as the lookup's part cap
 * (`MAX_LOOKUP_PARTS` in `pythonDefinitions.ts`: a followed dotted name is never longer).
 */
const MAX_SUFFIX_PARTS = 32;

/** One node of the reversed trie: the segments seen at this depth, counted from the last segment of a module path. */
interface SuffixNode {
  children: Map<string, SuffixNode>;
}

/**
 * The module paths of the changed Python files as a reversed trie, so a query asks whether a dotted name is the end of
 * some changed path whatever source root the path sits under (`libs/pricing/pricing/core.py` ends with `pricing.core`).
 * Names are `Map` keys, so `__proto__` and the like are ordinary segments.
 */
export interface ModuleSuffixIndex {
  readonly root: SuffixNode;
  /**
   * The reversed trie of the directories of the same paths: for each non-deleted `.py` entry, every directory prefix of
   * its path (the segments before the file name, cut after the first one, two, and so on), the last segment first. A node
   * exists exactly when some changed Python file lies in a directory whose path ends with those segments.
   */
  readonly dirs: SuffixNode;
}

/**
 * The reversed trie of the module paths of every non-deleted diff entry whose path ends in `.py`: the path without the
 * extension, split on `/`, a trailing `__init__` dropped (the module is then the directory). Every such entry counts,
 * test-named or not and with identifier segments or not: only its path and status are read. At most the last
 * `MAX_SUFFIX_PARTS` segments go in, the last segment first. One pass over the diff, each path split once, so the work
 * is linear in the paths and is not charged. The same pass builds `dirs`: each directory prefix of the path, reversed, at
 * most its last `MAX_SUFFIX_PARTS` segments, so the work is linear in the segments times `MAX_SUFFIX_PARTS`.
 */
export function moduleSuffixIndex(diff: readonly DiffFile[]): ModuleSuffixIndex {
  const root: SuffixNode = { children: new Map() };
  const dirs: SuffixNode = { children: new Map() };
  for (const file of diff) {
    if (file.status === "deleted" || !file.path.endsWith(".py")) continue;
    const directories = file.path.split("/").slice(0, -1);
    for (let end = 1; end <= directories.length; end++) {
      let at = dirs;
      for (let i = end - 1, kept = 0; i >= 0 && kept < MAX_SUFFIX_PARTS; i--, kept++) {
        const part = directories[i] as string;
        let next = at.children.get(part);
        if (next === undefined) {
          next = { children: new Map() };
          at.children.set(part, next);
        }
        at = next;
      }
    }
    const segments = file.path.slice(0, -3).split("/");
    if (segments[segments.length - 1] === "__init__") segments.pop();
    let node = root;
    for (let i = segments.length - 1, kept = 0; i >= 0 && kept < MAX_SUFFIX_PARTS; i--, kept++) {
      const part = segments[i] as string;
      let child = node.children.get(part);
      if (child === undefined) {
        child = { children: new Map() };
        node.children.set(part, child);
      }
      node = child;
    }
  }
  return { root, dirs };
}

/**
 * Whether some changed Python file lies in a directory whose path ends with `parts[0 … count)`, under any source root:
 * walks `parts[count - 1]` down to `parts[0]` from the root of the directory trie. `charge(part.length + STEP_UNITS)` is
 * called before each step, and `"exhausted"` is returned when it refuses. At most `count` steps (32 for a followed name).
 * No I/O and no regular expression; names are `Map` keys, so `__proto__` is an ordinary segment.
 */
export function holdsChangedPython(
  index: ModuleSuffixIndex,
  parts: readonly string[],
  count: number,
  charge: (units: number) => boolean,
): boolean | "exhausted" {
  let node: SuffixNode | undefined = index.dirs;
  for (let i = count - 1; i >= 0 && node !== undefined; i--) {
    const part = parts[i] as string;
    if (!charge(part.length + STEP_UNITS)) return "exhausted";
    node = node.children.get(part);
  }
  return node !== undefined;
}

/**
 * Whether some prefix of `parts`, of length `shortest` to `parts.length`, is the end of a recorded module path. For each
 * length it walks the parts from the prefix's last one back to the first, from the root. `charge(part.length +
 * STEP_UNITS)` is called before each step, and `"exhausted"` is returned when it refuses. At most
 * `parts.length * (parts.length + 1) / 2` steps, so 528 for a 32-part name.
 */
export function endsWithModule(
  index: ModuleSuffixIndex,
  parts: readonly string[],
  shortest: number,
  charge: (units: number) => boolean,
): boolean | "exhausted" {
  for (let length = Math.max(shortest, 1); length <= parts.length; length++) {
    let node: SuffixNode | undefined = index.root;
    for (let i = length - 1; i >= 0 && node !== undefined; i--) {
      const part = parts[i] as string;
      if (!charge(part.length + STEP_UNITS)) return "exhausted";
      node = node.children.get(part);
    }
    if (node !== undefined) return true;
  }
  return false;
}
