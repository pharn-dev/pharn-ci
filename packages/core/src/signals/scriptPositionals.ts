import { hasTestBasename } from "../testFiles.js";
import { COV_FLAG } from "./coverageFlags.js";
import { PM_PLAIN_FLAGS, PM_VALUE_FLAG_EQUALS, PM_VALUE_FLAGS } from "./packageManagerFlags.js";

/**
 * The positional arguments of the test runners in a script value (CORE-621): which test files or directories a
 * `vitest run src/one.test.ts` or a `jest src/cart` limits the run to, judged against the tracked test files.
 *
 * The reading is one linear pass over the value with quote grouping: white space, `(` and `)` end a word outside
 * quotes, the operators `;`, `|`, `||`, `&`, `&&` and a line feed end a command, and a quoted run (to its closing
 * quote, or to the end of the value) joins the current word. The grouping applies here only; the weakening kinds of
 * TI10 keep their own reading. No word reaches a finding: the caller emits fixed sentences.
 */

/** Past this many positionals in one value the value counts as narrowing, whatever else it holds. */
export const MAX_POSITIONALS = 16;

const PACKAGE_MANAGERS: ReadonlySet<string> = new Set(["npm", "pnpm", "yarn", "bun"]);
const RUNNERS: ReadonlySet<string> = new Set(["vitest", "jest", "mocha", "pytest"]);
/** The word after `vitest` that picks a mode and is not a file argument. */
const VITEST_SUBCOMMANDS: ReadonlySet<string> = new Set([
  "run",
  "watch",
  "dev",
  "related",
  "bench",
  "list",
  "typecheck",
]);
const TEST_SCRIPT = /^test(?::\S+)?$/;

/** Runner flags whose next word is their value, never a positional. A closed list, matched by `flagName`. */
const RUNNER_VALUE_FLAGS: ReadonlySet<string> = new Set([
  "-c",
  "--config",
  "-r",
  "--root",
  "--dir",
  "--rootDir",
  "--roots",
  "--rootdir",
  "--project",
  "--outputFile",
  "--coverageDirectory",
  "--coverage.reportsDirectory",
  "--reporter",
  "--reporters",
  "--junitxml",
  "--require",
  "--import",
  "--ignore",
  "--cwd",
  "-t",
  "--testNamePattern",
  "--testPathPattern",
  "--exclude",
  "--testPathIgnorePatterns",
  "-k",
  "-m",
  "-g",
  "--grep",
]);

/** The tracked test files (T): paths with a test basename, and how many of them sit under each directory. */
export interface TestFiles {
  /** The tracked paths whose basename is a test basename. */
  readonly files: ReadonlySet<string>;
  /** The number of files in `files`. */
  readonly size: number;
  /** For every proper ancestor directory of a file of `files` (cut at whole segments): how many files sit under it. */
  readonly under: ReadonlyMap<string, number>;
}

/** Builds T once from the tracked paths. After that every membership and count is a map lookup. */
export function testFilesOf(repoFiles: readonly string[]): TestFiles {
  const files = new Set<string>();
  const under = new Map<string, number>();
  for (const path of repoFiles) {
    if (files.has(path) || !hasTestBasename(path)) continue;
    files.add(path);
    for (let slash = path.indexOf("/"); slash !== -1; slash = path.indexOf("/", slash + 1)) {
      const directory = path.slice(0, slash);
      under.set(directory, (under.get(directory) ?? 0) + 1);
    }
  }
  return { files, size: files.size, under };
}

/**
 * A positional as a repo-relative path: one pair of surrounding matching quotes removed, one leading `./`, a suffix
 * from the first `::` (a pytest test id), a suffix of `:` and digits (a line number), and one trailing `/`, in that order.
 */
export function normalisePositional(word: string): string {
  let text = word;
  const first = text.charAt(0);
  if (text.length >= 2 && (first === "'" || first === '"') && text.endsWith(first)) text = text.slice(1, -1);
  if (text.startsWith("./")) text = text.slice(2);
  const id = text.indexOf("::");
  if (id !== -1) text = text.slice(0, id);
  let end = text.length;
  while (end > 0 && text.charCodeAt(end - 1) >= 48 && text.charCodeAt(end - 1) <= 57) end--;
  if (end < text.length && end > 0 && text.charAt(end - 1) === ":") text = text.slice(0, end - 1);
  if (text.endsWith("/")) text = text.slice(0, -1);
  return text;
}

/**
 * The name of a flag as jest and vitest read it (CORE-590). For a word that starts with `--`: the text before any `=`,
 * with each `-` that is followed by a lower-case letter, past the leading `--`, dropped and the letter turned
 * upper-case, so `--pass-with-no-tests=x` is `--passWithNoTests` and a camelCase name is unchanged. Nothing else is
 * case-folded. Any other word is returned as it is. One pass, linear in the word.
 */
export function flagName(word: string): string {
  if (!word.startsWith("--")) return word;
  const equals = word.indexOf("=");
  const raw = equals === -1 ? word : word.slice(0, equals);
  let name = "--";
  for (let i = 2; i < raw.length; i++) {
    const c = raw.charAt(i);
    const next = raw.charAt(i + 1);
    if (c === "-" && next >= "a" && next <= "z") {
      name += next.toUpperCase();
      i++;
    } else {
      name += c;
    }
  }
  return name;
}

/** Whether a normalised path is a plain test file name: no `*` and a test basename. */
function isTestName(path: string): boolean {
  return !path.includes("*") && hasTestBasename(path);
}

/** Whether a word, once normalised, names one test file: no `*` and a test basename. TI10 and TI11 both read it. */
export function namesTestFile(word: string): boolean {
  return isTestName(normalisePositional(word));
}

/** The commands of a value as word lists, with the quote grouping described above. `ti10Coverage.ts` reads it too. */
export function commandsOf(value: string): string[][] {
  const commands: string[][] = [];
  let words: string[] = [];
  let word = "";
  const endWord = () => {
    if (word !== "") words.push(word);
    word = "";
  };
  const endCommand = () => {
    endWord();
    if (words.length > 0) commands.push(words);
    words = [];
  };
  for (let i = 0; i < value.length; i++) {
    const c = value.charAt(i);
    if (c === "'" || c === '"') {
      const close = value.indexOf(c, i + 1);
      const end = close === -1 ? value.length : close + 1;
      word += value.slice(i, end);
      i = end - 1;
    } else if (c === "&" && (value.charAt(i - 1) === ">" || value.charAt(i - 1) === "<")) {
      word += c;
    } else if (c === ";" || c === "|" || c === "&" || c === "\n") {
      endCommand();
    } else if (c === " " || c === "\t" || c === "(" || c === ")") {
      endWord();
    } else {
      word += c;
    }
  }
  endCommand();
  return commands;
}

const lastSegment = (word: string): string => word.slice(word.lastIndexOf("/") + 1);

/**
 * The index of the first word after a package manager's `test` script word, or -1 when the command has none. The
 * workspace flags before the script word are the list TI11 reads (`packageManagerFlags.ts`).
 */
export function scriptStart(words: readonly string[]): number {
  if (!PACKAGE_MANAGERS.has(words[0] as string)) return -1;
  let i = 1;
  for (;;) {
    const word = words[i];
    if (word === undefined) break;
    if (PM_PLAIN_FLAGS.has(word)) i += 1;
    else if (PM_VALUE_FLAGS.has(word) && words[i + 1] !== undefined) i += 2;
    else if (PM_VALUE_FLAG_EQUALS.test(word)) i += 1;
    else break;
  }
  if (words[i] === "run") i += 1;
  const script = words[i];
  return script !== undefined && TEST_SCRIPT.test(script) ? i + 1 : -1;
}

/** A shell assignment word before a command (`NODE_ENV=test`). */
const ASSIGNMENT = /^[A-Za-z_][A-Za-z0-9_]*=/;

/**
 * The index of the program word of a command: after its `VAR=value` assignments, an `env` or `cross-env` with the
 * assignments after it, and one launcher that runs the next word as a program (`npx`, `bunx`, `bun x`, `npm exec`,
 * `pnpm exec`, `pnpm dlx`, `yarn exec`, and `yarn` before a word that is no script it runs itself). Flags of `npx` and
 * `bunx` (`--yes`) are skipped; a launcher not listed here is the program. The index can be `words.length`.
 */
export function executableStart(words: readonly string[]): number {
  let i = 0;
  while (words[i] !== undefined && ASSIGNMENT.test(words[i] as string)) i += 1;
  if (words[i] === "env" || words[i] === "cross-env") {
    i += 1;
    while (words[i] !== undefined && ASSIGNMENT.test(words[i] as string)) i += 1;
  }
  const first = words[i];
  const second = words[i + 1];
  if (first === "npx" || first === "bunx") {
    i += 1;
    while (words[i]?.startsWith("-") === true) i += 1;
  } else if (first === "bun" && second === "x") i += 2;
  else if (first === "npm" && second === "exec") i += 2;
  else if (first === "pnpm" && (second === "exec" || second === "dlx")) i += 2;
  else if (first === "yarn" && second === "exec") i += 2;
  else if (first === "yarn" && second !== undefined && !second.startsWith("-") && second !== "run") {
    if (!TEST_SCRIPT.test(second)) i += 1;
  }
  return i;
}

/** The index of the first word after the runner word of a command, or -1 when the command runs no listed runner. */
function runnerStart(words: readonly string[]): number {
  const script = scriptStart(words);
  if (script >= 0) return script;
  let node = false;
  for (let i = 0; i < words.length; i++) {
    const word = words[i] as string;
    const name = lastSegment(word);
    if (RUNNERS.has(name)) {
      const next = words[i + 1];
      return name === "vitest" && next !== undefined && VITEST_SUBCOMMANDS.has(next) ? i + 2 : i + 1;
    }
    if (word === "playwright" && words[i + 1] === "test") return i + 2;
    if (word === "--test" && node) return i + 1;
    if (name === "node") node = true;
  }
  return -1;
}

/**
 * Whether the runner commands of a script value limit the run to some of the tracked test files (T). A positional
 * names tests when it is a test file name or a directory holding one; a glob and a pattern that is neither name none.
 * Every runner command needs a naming positional, else the value keeps a full run and does not narrow. With T non-empty
 * a positional matches a file of T that it equals, that ends with it or that sits under it, each at whole segments, so
 * a bare `one.test.ts` matches every `one.test.ts` (a runner filters by part of the path) and a path given from a
 * nested package's directory matches the file below it; the value narrows when the files matched are fewer than T. With
 * T empty it narrows when a naming positional has a test basename. A value with more than `MAX_POSITIONALS`
 * positionals narrows.
 */
export function narrowsByPositionals(value: string, tests: TestFiles): boolean {
  let runnerCommands = 0;
  let positionals = 0;
  let everyCommandNames = true;
  const named: string[] = [];
  for (const words of commandsOf(value)) {
    const start = runnerStart(words);
    if (start < 0) continue;
    runnerCommands += 1;
    let names = false;
    for (let i = start; i < words.length; i++) {
      const word = words[i] as string;
      if (word.startsWith("-")) {
        if (word === COV_FLAG) {
          const next = words[i + 1];
          if (next !== undefined && !namesTestFile(next)) i += 1;
        } else if (!word.includes("=") && RUNNER_VALUE_FLAGS.has(flagName(word))) {
          i += 1;
        }
        continue;
      }
      positionals += 1;
      if (positionals > MAX_POSITIONALS) return true;
      const path = normalisePositional(word);
      if (path !== "" && !path.includes("*") && (hasTestBasename(path) || tests.under.has(path))) {
        names = true;
        named.push(path);
      }
    }
    if (!names) everyCommandNames = false;
  }
  if (runnerCommands === 0 || !everyCommandNames) return false;
  if (tests.size === 0) return named.some(isTestName);

  const distinct = [...new Set(named)];
  let matched = 0;
  for (const file of tests.files) {
    const rooted = `/${file}`;
    if (distinct.some((path) => rooted.endsWith(`/${path}`) || rooted.includes(`/${path}/`))) matched += 1;
  }
  return matched < tests.size;
}
