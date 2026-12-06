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
 * start with `-`; `--cov` takes that word only when it does not name a test file. A word in one pair of matching quotes
 * is read without them, and the two all-off words are one. Values are compared as text. No word reaches a finding: the
 * caller emits a fixed sentence.
 */

/** One pair of matching `'` or `"` around a value removed. */
function unquote(text: string): string {
  const first = text.charAt(0);
  return text.length >= 2 && (first === "'" || first === '"') && text.endsWith(first) ? text.slice(1, -1) : text;
}

/** One spelling for both all-off words: in TI10 they mean the same, so swapping one for the other is no narrowing. */
const ALL_OFF: CoverageWord = { role: "all-off", word: "--coverage.all=false" };

/**
 * The coverage of a script value: the scope its words say together (`merged`), and the scope of each command keyed by
 * the command's words with every coverage word and value taken out (`commands`). A key two commands share is in
 * `ambiguous` and is not compared on its own.
 */
export interface ScriptCoverage {
  merged: CoverageScope;
  commands: Map<string, CoverageScope>;
  ambiguous: Set<string>;
}

/** The coverage scope the words of a script value say, together and per command. A linear pass over the words. */
export function scriptCoverage(value: string): ScriptCoverage {
  const merged = emptyScope();
  const commands = new Map<string, CoverageScope>();
  const ambiguous = new Set<string>();
  for (const words of commandsOf(value)) {
    const own = emptyScope();
    const rest: string[] = [];
    const add = (word: CoverageWord, value: string | null, plain: boolean) => {
      addCoverageWord(merged, word, value, plain);
      addCoverageWord(own, word, value, plain);
    };
    const addRaw = (word: CoverageWord, raw: string, ownWord: boolean) => {
      const value = unquote(raw);
      if (value !== "") add(word, value, isPlainValue(value, ownWord));
    };
    for (let i = 0; i < words.length; i++) {
      const cw = coverageWordOf(unquote(words[i] as string));
      if (cw === null) {
        rest.push(words[i] as string);
      } else if (cw.role === "switch") {
        add(cw, null, true);
      } else if (cw.role === "all-off") {
        add(ALL_OFF, null, true);
      } else if (cw.value !== null) {
        addRaw(cw, cw.value, true);
      } else {
        const next = words[i + 1];
        const bare = next === undefined ? undefined : unquote(next);
        const takes = bare !== undefined && !bare.startsWith("-") && !(cw.role === "cov" && namesTestFile(bare));
        if (takes) {
          addRaw(cw, next as string, false);
          i += 1;
        } else if (cw.role === "cov") {
          add(cw, null, true);
        }
      }
    }
    const key = rest.join(" ");
    if (ambiguous.has(key)) continue;
    if (commands.has(key)) {
      commands.delete(key);
      ambiguous.add(key);
    } else {
      commands.set(key, own);
    }
  }
  return { merged, commands, ambiguous };
}

/** Whether a scope that carried coverage at `base` switches it off or narrows it in `head`. */
const narrowed = (base: CoverageScope, head: CoverageScope): boolean =>
  carriesCoverage(base) && (switchesOff(base, head) || narrowsScope(base, head));

/**
 * Whether a script that carried coverage at `base` switches it off or narrows it in `head`: the scripts as a whole, or
 * one base command that carried coverage against the one head command with the same words once its coverage words are
 * taken out (so a narrowing in one command of a chain is not hidden by another command of it). A command with no
 * such head command, or whose key two commands share on either side, is judged only with the whole script.
 */
export function scriptCoverageNarrowed(base: ScriptCoverage, head: ScriptCoverage): boolean {
  if (narrowed(base.merged, head.merged)) return true;
  for (const [key, scope] of base.commands) {
    const match = head.commands.get(key);
    if (match !== undefined && narrowed(scope, match)) return true;
  }
  return false;
}
