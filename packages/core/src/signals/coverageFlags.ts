/**
 * The coverage switch and coverage scope flag names of the test runners TI10 and TI11 read (vitest, jest and
 * pytest-cov), written once. `ti11.ts` builds its report-flag list from them, `scriptPositionals.ts` takes `--cov` from
 * here, and the two coverage readers (`ti10Coverage.ts`, `ti11Coverage.ts`) classify a word with `coverageWordOf`.
 * No workspace flag of a package manager is named here (`packageManagerFlags.ts`).
 */

/** The family a flag belongs to: `js` is the vitest and jest family, `py` the pytest-cov family. */
export type CoverageFamily = "js" | "py";

/** Words that switch coverage on in vitest or jest, each matched as the whole word. */
export const JS_COVERAGE_SWITCHES: readonly string[] = [
  "--coverage",
  "--coverage=true",
  "--coverage.enabled",
  "--coverage.enabled=true",
];
/** Flags that name the files coverage measures. */
export const JS_INCLUDE_FLAGS: readonly string[] = ["--coverage.include", "--collectCoverageFrom"];
/** Flags that name files coverage leaves out. */
export const JS_EXCLUDE_FLAGS: readonly string[] = ["--coverage.exclude", "--coveragePathIgnorePatterns"];
/** Words that make coverage measure only the files the tests load, each matched as the whole word. */
export const JS_ALL_OFF_WORDS: readonly string[] = ["--coverage.all=false", "--no-coverage.all"];
/** The pytest-cov switch and include flag at once: alone it measures the whole project, with a value one source. */
export const COV_FLAG = "--cov";
/** The pytest-cov flag that names a coverage configuration file. */
export const COV_CONFIG_FLAG = "--cov-config";

/** What a word is, as far as coverage goes. `value` is null for a flag written alone, else the text after the first `=`. */
export type CoverageWord =
  | { role: "switch" }
  | { role: "all-off"; word: string }
  | { role: "include" | "exclude" | "config" | "cov"; name: string; value: string | null };

/** The role and value of a flag word that is written alone or as `name=value`, or null when `word` is neither. */
function flagWord(
  word: string,
  names: readonly string[],
  role: "include" | "exclude" | "config" | "cov",
): CoverageWord | null {
  for (const name of names) {
    if (word === name) return { role, name, value: null };
    if (word.startsWith(`${name}=`)) return { role, name, value: word.slice(name.length + 1) };
  }
  return null;
}

/**
 * The coverage meaning of one word, or null when it is not a coverage word: a switch, an all-off word, a flag that
 * includes, excludes or configures (`--cov-config`), or `--cov`. `--coverage.all`, `--coverage.all=true`,
 * `--coverage=false`, `--no-cov`, `--cov-report=...` and `--cov-fail-under=...` are not.
 */
export function coverageWordOf(word: string): CoverageWord | null {
  if (JS_COVERAGE_SWITCHES.includes(word)) return { role: "switch" };
  if (JS_ALL_OFF_WORDS.includes(word)) return { role: "all-off", word };
  return (
    flagWord(word, [COV_FLAG], "cov") ??
    flagWord(word, JS_INCLUDE_FLAGS, "include") ??
    flagWord(word, JS_EXCLUDE_FLAGS, "exclude") ??
    flagWord(word, [COV_CONFIG_FLAG], "config")
  );
}

const PLAIN_VALUE = /^[A-Za-z0-9_.,:=/@+*-]+$/;

/**
 * Whether a flag value is plain text: ASCII letters and digits and `_ . , : = / @ + -`, and `*` only in the flag's own
 * `--flag=value` word (`ownWord`). A quote, `!`, `?`, `[`, `{`, `$`, a space or a shell operator makes it not plain,
 * and so does an empty value.
 */
export function isPlainValue(value: string, ownWord: boolean): boolean {
  return PLAIN_VALUE.test(value) && (ownWord || !value.includes("*"));
}
