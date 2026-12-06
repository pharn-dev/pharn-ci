import { type CoverageWord, coverageWordOf, isPlainValue } from "./coverageFlags.js";
import {
  addCoverageWord,
  type CoverageScope,
  carriesCoverage,
  emptyScope,
  narrowsScope,
  switchesOff,
} from "./coverageScope.js";
import { commandsOf, namesTestFile } from "./scriptPositionals.js";

/**
 * TI10's reading of the coverage flags of a script value, in the words of the positional reader (`commandsOf`, so a
 * quoted run joins its word). It reads a scope flag's value after `=` or, written alone, in the next word that does not
 * start with `-`; `--cov` takes that word only when it does not name a test file. Values are compared as text. No word
 * reaches a finding: the caller emits a fixed sentence.
 */

/** One pair of matching `'` or `"` around a value removed. */
function unquote(text: string): string {
  const first = text.charAt(0);
  return text.length >= 2 && (first === "'" || first === '"') && text.endsWith(first) ? text.slice(1, -1) : text;
}

/** Adds a flag whose value is the text `raw` of a word; an empty value is ignored. */
function addValue(scope: CoverageScope, word: CoverageWord, raw: string, ownWord: boolean): void {
  const value = unquote(raw);
  if (value !== "") addCoverageWord(scope, word, value, isPlainValue(value, ownWord));
}

/** The coverage scope the words of a script value say. A linear pass over the words. */
export function scriptCoverage(value: string): CoverageScope {
  const scope = emptyScope();
  for (const words of commandsOf(value)) {
    for (let i = 0; i < words.length; i++) {
      const cw = coverageWordOf(words[i] as string);
      if (cw === null) continue;
      if (cw.role === "switch" || cw.role === "all-off") {
        addCoverageWord(scope, cw, null, true);
      } else if (cw.value !== null) {
        addValue(scope, cw, cw.value, true);
      } else {
        const next = words[i + 1];
        const takes = next !== undefined && !next.startsWith("-") && !(cw.role === "cov" && namesTestFile(next));
        if (takes) {
          addValue(scope, cw, next, false);
          i += 1;
        } else if (cw.role === "cov") {
          addCoverageWord(scope, cw, null, true);
        }
      }
    }
  }
  return scope;
}

/** Whether a script that carried coverage at `base` switches it off or narrows it in `head`. */
export function scriptCoverageNarrowed(base: CoverageScope, head: CoverageScope): boolean {
  return carriesCoverage(base) && (switchesOff(base, head) || narrowsScope(base, head));
}
