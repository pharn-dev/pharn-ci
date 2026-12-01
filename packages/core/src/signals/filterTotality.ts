/** The two path filter keys a pull request trigger takes. */
export type PathFilterKind = "paths" | "paths-ignore";

// The three globs that match every path: `**`, `**/*` and `**/**`. Another spelling of "every path" (`**/**/**`) is not
// one of them, and neither is an escaped glob; docs/LIMITS.md names both.
const TOTAL_GLOBS: ReadonlySet<string> = new Set(["**", "**/*", "**/**"]);

const isTotalGlob = (entry: string) => TOTAL_GLOBS.has(entry);
const isNegatedTotalGlob = (entry: string) => entry.startsWith("!") && TOTAL_GLOBS.has(entry.slice(1));

/**
 * Whether a pull request path filter matches every path, so the workflow no longer runs on pull requests (TI11). The
 * entries are trimmed first and a scalar value is a one-entry list; an empty entry (a trailing comma) is dropped. The
 * caller has removed the quotes. A null value is no filter, so the callers never pass one.
 *
 * - `paths-ignore` is total when it has an entry that is one of the three total globs and no entry starting with `!`
 *   comes after it.
 * - `paths` is total when it is empty (`[]`), when every entry starts with `!`, or when some entry is one of the three
 *   total globs behind `!` and no positive entry comes after it.
 */
export function filterIsTotal(kind: PathFilterKind, entries: readonly string[]): boolean {
  const list = entries.map((entry) => entry.trim()).filter((entry) => entry !== "");
  if (kind === "paths-ignore") {
    let lastTotal = -1;
    for (let i = 0; i < list.length; i++) if (isTotalGlob(list[i] as string)) lastTotal = i;
    if (lastTotal === -1) return false;
    return !list.slice(lastTotal + 1).some((entry) => entry.startsWith("!"));
  }
  if (list.length === 0) return true;
  if (list.every((entry) => entry.startsWith("!"))) return true;
  let lastNegatedTotal = -1;
  for (let i = 0; i < list.length; i++) if (isNegatedTotalGlob(list[i] as string)) lastNegatedTotal = i;
  if (lastNegatedTotal === -1) return false;
  return !list.slice(lastNegatedTotal + 1).some((entry) => !entry.startsWith("!"));
}
