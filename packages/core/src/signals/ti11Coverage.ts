import { coverageWordOf, isPlainValue } from "./coverageFlags.js";
import { addCoverageWord, type CoverageScope, emptyScope } from "./coverageScope.js";

/**
 * TI11's reading of the coverage flags of a workflow test key, with certainty. A key is already white-space collapsed
 * and launcher-free (`ti11Keys.ts`). The key is read only when every coverage word of it has one plain shape: a switch;
 * an all-off word, a bare `--cov` or a scope flag written `--flag=value` with a plain value and followed by a flag or
 * the end (a value flag that stands before a word that does not start with `-` may take it as its value); `--cov=<value>`
 * wherever it stands, as today's comparison leaves it out wherever it stands. Anything else, a `--` word included, gives
 * null and the key keeps today's comparison. It never computes a key and is linear in the key.
 *
 * `stripped` is the key without those flags (the switches stay, as they are report flags of today's comparison), so two
 * forms that differ only in their scope flags share it.
 */
export function workflowCoverage(key: string): { stripped: string; scope: CoverageScope } | null {
  const words = key.split(" ");
  if (words.includes("--")) return null;
  const scope = emptyScope();
  const kept: string[] = [];
  for (let i = 0; i < words.length; i++) {
    const word = words[i] as string;
    const next = words[i + 1];
    const free = next === undefined || next.startsWith("-");
    const cw = coverageWordOf(word);
    if (cw === null) {
      kept.push(word);
    } else if (cw.role === "switch") {
      kept.push(word);
      addCoverageWord(scope, cw, null, true);
    } else if (cw.role === "all-off") {
      if (!free) return null;
      addCoverageWord(scope, cw, null, true);
    } else if (cw.value === null) {
      if (cw.role !== "cov" || !free) return null;
      addCoverageWord(scope, cw, null, true);
    } else {
      if (cw.value === "" || !isPlainValue(cw.value, true)) return null;
      if (cw.role !== "cov" && !free) return null;
      addCoverageWord(scope, cw, cw.value, true);
    }
  }
  const jsScope = scope.include.size > 0 || scope.exclude.size > 0 || scope.allOff.size > 0;
  if (!scope.jsOn && !scope.pyOn) return null;
  if (jsScope && !scope.jsOn) return null;
  if (scope.config.length > 0 && !scope.pyOn) return null;
  return { stripped: kept.join(" "), scope };
}
