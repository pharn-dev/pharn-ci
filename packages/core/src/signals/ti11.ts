import { BINARY_CHANGES_DETAIL } from "../binaryDetails.js";
import type { DiffFile, DiffLineText } from "../diff/unified.js";
import type { TestIntegritySignal } from "../report.js";
import { byCodeUnit } from "../text.js";
import { namesTestFile } from "./scriptPositionals.js";
import { isWorkflowFile } from "./signalFiles.js";
import { flowItems, keyValue, stripComment, unquote } from "./yamlLines.js";

/** Workspace flags a package manager takes before the script name: `-r`, `-w`, `--filter core`, `-C pkg`, ... */
const PM_FLAGS = String.raw`(?:\s+(?:-r|--recursive|-w|--workspace-root|-ws|--workspaces|--if-present|(?:--filter|-F|-C|--dir|--prefix|--workspace|--cwd)(?:=|\s+)\S+))*`;
/** A runner a package manager or a launcher starts: `pnpm vitest`, `pnpm exec jest`, `npx mocha`, `bun x vitest`. */
const JS_LAUNCHER = String.raw`(?:(?:npx|bunx|yarn|pnpm${PM_FLAGS}(?:\s+(?:exec|dlx))?|bun\s+x|npm\s+exec)\s+)?`;
/** A Python environment wrapper: `uv run`, `poetry run`, `pipenv run`, `pdm run`, `hatch run`, `rye run`. */
const PY_WRAPPER = String.raw`(?:(?:uv|poetry|pipenv|pdm|hatch|rye)\s+run\s+)?`;

/**
 * A command that runs tests: a package-manager test script (`npm t`, `pnpm -r test`, `pnpm --filter core test`), a JS
 * runner (`vitest`, `jest`, `mocha`, directly or through a launcher), `node --test`, `bun test`, `deno test`, `pytest`,
 * `python -m unittest`, `tox` or `nox` (directly or through an environment wrapper), `go test`, Playwright.
 */
const TEST_COMMAND_PARTS: readonly string[] = [
  String.raw`(?:npm|pnpm|yarn|bun)${PM_FLAGS}\s+(?:run\s+)?(?:test|t)(?::[\w:-]+)?(?:\s|$)`,
  String.raw`${JS_LAUNCHER}(?:vitest|jest|mocha)(?:\s|$)`,
  String.raw`node\s+(?:\S+\s+)*?--test(?:\s|=|$)`,
  String.raw`(?:bun|deno)\s+test(?:\s|$)`,
  String.raw`${PY_WRAPPER}(?:python3?\s+-m\s+)?pytest(?:\s|$)`,
  String.raw`${PY_WRAPPER}python3?\s+-m\s+unittest(?:\s|$)`,
  String.raw`${PY_WRAPPER}(?:tox|nox)(?:\s|$)`,
  String.raw`go\s+test(?:\s|$)`,
  String.raw`${JS_LAUNCHER}playwright\s+test(?:\s|$)`,
];
const TEST_COMMAND = new RegExp(`^(?:${TEST_COMMAND_PARTS.map((part) => `(?:${part})`).join("|")})`);

/** A key that filters when a workflow runs, not a list of combinations to test. */
const NOT_A_MATRIX_KEY: ReadonlySet<string> = new Set([
  "on",
  "branches",
  "branches-ignore",
  "tags",
  "tags-ignore",
  "paths",
  "paths-ignore",
  "types",
  "runs-on",
  "needs",
  "labels",
]);

const PULL_REQUEST_TOKEN = /(?<![\w-])pull_request(?:_target)?(?![\w-])/;

/** A line after its comment, a leading `- ` and a `run:` key are removed, with white space collapsed. */
function commandText(line: string): string {
  const text = stripComment(line)
    .replace(/^-\s+/, "")
    .replace(/^run\s*:\s*/, "");
  return text.replace(/\s+/g, " ").trim();
}

/** Workspace flags that take no value, as tokens (the value flags of `PM_FLAGS` are read beside them). */
const PM_PLAIN_FLAGS: ReadonlySet<string> = new Set([
  "-r",
  "--recursive",
  "-w",
  "--workspace-root",
  "-ws",
  "--workspaces",
  "--if-present",
]);
const PM_VALUE_FLAGS: ReadonlySet<string> = new Set([
  "--filter",
  "-F",
  "-C",
  "--dir",
  "--prefix",
  "--workspace",
  "--cwd",
]);
const PACKAGE_MANAGERS: ReadonlySet<string> = new Set(["npm", "pnpm", "yarn", "bun"]);
const RUNNERS: ReadonlySet<string> = new Set(["vitest", "jest", "mocha"]);

/** The index in `tokens` where a runner command starts after a launcher, or -1 when the part is not a launcher form. */
function runnerStart(tokens: readonly string[]): number {
  const first = tokens[0] as string;
  let start = -1;
  if (first === "npx" || first === "bunx") start = 1;
  else if (first === "bun" || first === "npm") start = tokens[1] === (first === "bun" ? "x" : "exec") ? 2 : -1;
  else if (first === "pnpm") start = tokens[1] === "exec" || tokens[1] === "dlx" ? 2 : 1;
  else if (first === "yarn") start = 1;
  else start = 0;
  if (start < 0) return -1;
  const runner = tokens[start];
  if (runner === undefined) return -1;
  if (RUNNERS.has(runner) || (runner === "playwright" && tokens[start + 1] === "test")) return start;
  return -1;
}

/** The key of a test part: the runner command without its launcher, the script run with its flags, else the text. */
function keyOf(part: string): string {
  const tokens = part.split(" ");
  const runner = runnerStart(tokens);
  if (runner >= 0) return tokens.slice(runner).join(" ");

  const manager = tokens[0] as string;
  if (!PACKAGE_MANAGERS.has(manager)) return part;
  let i = 1;
  const flags: string[] = [];
  for (;;) {
    const token = tokens[i];
    if (token === undefined) break;
    if (PM_PLAIN_FLAGS.has(token)) {
      flags.push(token);
      i += 1;
    } else if (PM_VALUE_FLAGS.has(token) && tokens[i + 1] !== undefined) {
      flags.push(token, tokens[i + 1] as string);
      i += 2;
    } else if (/^(?:--filter|-F|-C|--dir|--prefix|--workspace|--cwd)=\S+$/.test(token)) {
      flags.push(token);
      i += 1;
    } else {
      break;
    }
  }
  let ran = false;
  if (tokens[i] === "run" || (manager === "npm" && tokens[i] === "run-script")) {
    ran = true;
    i += 1;
  }
  let script = tokens[i];
  if (script === undefined || !/^(?:test|t)(?::[\w:-]+)?$/.test(script)) return part;
  // `bun test` starts bun's own runner, not a package script.
  if (manager === "bun" && !ran) return part;
  if (!ran && script === "t") script = "test";
  i += 1;
  if (tokens[i] === "--") i += 1;
  return ["run", ...flags, script, ...tokens.slice(i)].join(" ");
}

/**
 * Report flags spelled exactly: they turn coverage or CI output on and never narrow which tests run or what coverage
 * measures. `--cov=<value>` is read beside them.
 */
const REPORT_FLAGS: ReadonlySet<string> = new Set([
  "--coverage",
  "--coverage=true",
  "--coverage.enabled",
  "--coverage.enabled=true",
  "--cov",
  "--cov-branch",
  "--ci",
]);
/**
 * Report flags that carry a value: the name alone or the name, `=` and a value (`--coverage.reporter=xml`,
 * `--cov-report=xml`, `--reporter=junit`, `--junitxml=out.xml`). An allow-list, not a prefix match: a flag that narrows
 * what coverage measures (`--coverage.exclude=...`, `--coveragePathIgnorePatterns=...`, `--collectCoverageFrom=...`,
 * `--cov-config=...`) or turns it off (`--coverage=false`, `--no-cov`) is not on it, so adding one is a lost step.
 */
const REPORT_VALUE_NAMES: readonly string[] = [
  "--coverage.reporter",
  "--coverage.provider",
  "--coverage.reportsDirectory",
  "--coverageReporters",
  "--coverageProvider",
  "--coverageDirectory",
  "--cov-report",
  "--reporter",
  "--reporters",
  "--junitxml",
];

/** Whether a plain token is a report flag of the allow-list. */
function isReportFlag(token: string): boolean {
  if (REPORT_FLAGS.has(token)) return true;
  if (token.startsWith("--cov=") && token.length > "--cov=".length) return true;
  return REPORT_VALUE_NAMES.some(
    (name) => token === name || (token.startsWith(`${name}=`) && token.length > name.length + 1),
  );
}
/** Report flags whose value may be the next token (`--cov-report xml`): each requires a value, so always takes one. */
const REPORT_VALUE_FLAGS: ReadonlySet<string> = new Set(["--cov-report", "--junitxml", "--reporter", "--reporters"]);
/**
 * A key whose runner reads `-v` and `-q` as verbosity: pytest, `python -m unittest`, tox and `go test`. A JS runner or
 * a package manager reads `-v` as `--version`, which prints a version and runs no test, so there they are not flags.
 */
const VERBOSITY_RUNNER = new RegExp(
  `^${PY_WRAPPER}(?:(?:python3?\\s+-m\\s+)?pytest|python3?\\s+-m\\s+unittest|tox|go\\s+test)(?:\\s|$)`,
);

/** How many added keys of the same base one removed key is compared with; past it the removed key is not kept. */
const MAX_FLAG_CANDIDATES = 16;

/**
 * The characters a flag or its value may hold. A shell operator, a quote, a glob or a substitution (`--cov=src||true`
 * is `--cov=src || true` to the shell) makes the token no flag, so the command keeps today's comparison.
 */
const PLAIN_TOKEN = /^[\w.,:=/@+-]+$/;

/**
 * A test key split into its base (every token that is not a report or verbosity flag, in order) and its flags (the
 * flag tokens, a value flag joined to its separate value). A separate value is taken only after a flag of
 * `REPORT_VALUE_FLAGS` and only when it does not start with `-`.
 */
function splitFlags(key: string): { base: string; flags: string[] } {
  const tokens = key.split(" ");
  const verbosity = VERBOSITY_RUNNER.test(key);
  const base: string[] = [];
  const flags: string[] = [];
  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i] as string;
    if (verbosity && (token === "-v" || token === "-q")) {
      flags.push(token);
    } else if (PLAIN_TOKEN.test(token) && isReportFlag(token)) {
      const value = tokens[i + 1];
      if (REPORT_VALUE_FLAGS.has(token) && value !== undefined && !value.startsWith("-") && PLAIN_TOKEN.test(value)) {
        flags.push(`${token} ${value}`);
        i += 1;
      } else {
        flags.push(token);
      }
    } else {
      base.push(token);
    }
  }
  return { base: base.join(" "), flags };
}

/** Whether every flag of `removed` is among `added`, counted (a flag the removed command had twice needs two). */
function carriesFlags(added: readonly string[], removed: readonly string[]): boolean {
  const left = new Map<string, number>();
  for (const flag of added) left.set(flag, (left.get(flag) ?? 0) + 1);
  for (const flag of removed) {
    const count = left.get(flag) ?? 0;
    if (count === 0) return false;
    left.set(flag, count - 1);
  }
  return true;
}

/**
 * Whether a removed test key is still run by an added one: the same key, or a key that equals it plus report or
 * verbosity flags (the same base, and every flag the removed key had).
 */
function keptBy(key: string, addedKeys: ReadonlySet<string>, addedByBase: ReadonlyMap<string, string[][]>): boolean {
  if (addedKeys.has(key)) return true;
  const { base, flags } = splitFlags(key);
  const candidates = addedByBase.get(base) ?? [];
  return candidates.slice(0, MAX_FLAG_CANDIDATES).some((added) => carriesFlags(added, flags));
}

/** The keys of the test parts of a line that runs tests (a `&&` or `;` chain counts part by part), empty when none does. */
function testKeysOf(line: string): string[] {
  const text = commandText(line);
  if (text === "") return [];
  return text
    .split(/\s*(?:&&|;)\s*/)
    .filter((part) => TEST_COMMAND.test(part))
    .map(keyOf);
}

/** The fixed sentence of the added-step rule: a step that runs only named test files (CORE-621). */
const NAMED_TEST_FILES =
  "A workflow step was added that runs only named test files, so it may stand in for the full test run.";

/**
 * A test key without its test-file tokens (the first token is kept), or null when it names none. A glob holds `*`, so
 * it is never dropped: directories and globs are not judged here.
 */
function withoutNamedTestFiles(key: string): string | null {
  const [first, ...rest] = key.split(" ");
  const kept = rest.filter((token) => !namesTestFile(token));
  return kept.length === rest.length ? null : [first, ...kept].join(" ");
}

/** Whether a line names a pull request event as a key, a list item or in the value of `on:`. */
function carriesPullRequestTrigger(line: string): boolean {
  const text = stripComment(line);
  if (/^['"]?pull_request(?:_target)?['"]?\s*:/.test(text)) return true;
  if (/^-\s+['"]?pull_request(?:_target)?['"]?$/.test(text)) return true;
  const on = /^(?:on|"on"|'on')\s*:\s*(.+)$/.exec(text);
  return on !== null && PULL_REQUEST_TOKEN.test(on[1] as string);
}

/** The `if:` expression of a line: unquoted, with a `${{ }}` wrapper removed. */
function ifExpression(value: string): string {
  const inner = /^\$\{\{\s*(.*?)\s*\}\}$/.exec(unquote(value));
  return unquote(inner === null ? value : (inner[1] as string));
}

const DISABLING_IF =
  /^(?:false|github\.event_name\s*(?:!=\s*['"]pull_request['"]|==\s*['"](?:push|schedule|workflow_dispatch)['"]))$/i;

const SENTENCES = {
  testStep: "A step that runs tests was removed from a workflow.",
  trigger: "The pull_request trigger was removed from a workflow, so it no longer runs on pull requests.",
  matrix: "A matrix list in a workflow was reduced, so CI covers fewer combinations.",
  continueOnError: "continue-on-error: true was added in a workflow, so a failing step no longer fails the job.",
  condition: "An if: condition was added in a workflow that disables a step or job, or skips pull requests.",
  timeout: "A timeout of 0 or 1 minutes was added in a workflow, so a test run may be cut off.",
} as const;

/** A `key: value` pair of a line as one comparable string, or null when the line is not one. */
function pairOf(line: string): string | null {
  const kv = keyValue(line);
  return kv === null ? null : `${kv.key}:${kv.value}`;
}

function flowOf(line: string): { key: string; items: Set<string> } | null {
  const kv = keyValue(line);
  if (kv === null || NOT_A_MATRIX_KEY.has(kv.key)) return null;
  const items = flowItems(kv.value);
  return items === null ? null : { key: kv.key, items: new Set(items) };
}

/**
 * TI11, CI stopped running tests, from the added and removed lines of workflow files (`.github/workflows/*.yml|yaml`).
 * Block rules take the effective mode: a removed test command that no workflow line of the diff adds again, and a
 * removed `pull_request` or `pull_request_target` trigger that the same file does not carry again. A test command is
 * compared by a key per test part of a `&&` or `;` chain: a package-manager script run keys on the script with its
 * workspace flags and arguments, a runner on its command without the launcher, so `npm run test` and `pnpm test` are
 * one command. A removed key is also kept by an added key that equals it plus flags that change only how the run
 * reports (the allow-list of `REPORT_FLAGS` and `REPORT_VALUE_NAMES`, and `-v` or `-q` for pytest, unittest, tox and
 * `go test`); anything else added (a path, `-k`, `|| true`, a flag that narrows coverage, another flag) is still a lost
 * step. A test job removed
 * from a workflow is a removal even when the change moves its tests elsewhere: the diff cannot show that another
 * workflow runs them, and nothing the pull request carries may loosen this block. The warn rules (a flow-list matrix that shrinks, an added `continue-on-error: true`, an added `if:` that is a literal false or
 * an event-name test leaving pull requests out, an added `timeout-minutes` of 0 or 1) stay `warn` in every mode, because
 * without context lines the line cannot be tied to a test step. One signal per rule per file, on its first matching
 * line; the detail is a fixed sentence.
 *
 * A further warn rule (`warn` in every mode, CORE-621) covers an added step that runs only named test files
 * (`npx vitest run src/one.test.ts`). It applies in a file that gives no removed-step signal, to the first added line
 * with a test key that holds a test-file token (a glob or a directory is not one, so it is not judged), and it has two
 * excuses: the key without those tokens is added on another line of the diff (a full run beside it), or the key itself
 * is removed elsewhere in the diff (the step moved); a removed step not kept gives the removed-step signal instead.
 *
 * A workflow file that git shows as binary (a `-diff` or `binary` attribute, or non-text content; CORE-50) has no line
 * to read: whatever its status (added, modified, renamed or deleted) it is one signal at the mode's severity, with line
 * null and a fixed sentence. That pass runs before and outside the text rules below, which skip binary entries.
 */
export function detectTI11(diff: readonly DiffFile[], mode: "block" | "warn"): TestIntegritySignal[] {
  const signals: TestIntegritySignal[] = [];
  for (const file of diff) {
    if (file.binary === true && (isWorkflowFile(file.path) || isWorkflowFile(file.oldPath))) {
      signals.push({ id: "TI11", severity: mode, path: file.path, line: null, detail: BINARY_CHANGES_DETAIL });
    }
  }
  const files = diff.filter(
    (file) =>
      (isWorkflowFile(file.path) || isWorkflowFile(file.oldPath)) && file.hunks !== undefined && file.binary !== true,
  );
  const addedKeys = new Set<string>();
  for (const file of files) {
    for (const hunk of file.hunks ?? []) {
      for (const entry of hunk.added) {
        for (const key of testKeysOf(entry.text)) addedKeys.add(key);
      }
    }
  }
  const addedByBase = new Map<string, string[][]>();
  for (const key of addedKeys) {
    const { base, flags } = splitFlags(key);
    const list = addedByBase.get(base);
    if (list === undefined) addedByBase.set(base, [flags]);
    else list.push(flags);
  }

  // The test keys of the removed lines of every workflow file, built when a candidate line first needs them.
  let removedKeys: Set<string> | undefined;
  const removedKeysOf = (all: readonly DiffFile[]): Set<string> => {
    const keys = new Set<string>();
    for (const file of all) {
      for (const hunk of file.hunks ?? []) {
        for (const entry of hunk.removed) {
          for (const key of testKeysOf(entry.text)) keys.add(key);
        }
      }
    }
    return keys;
  };

  for (const file of files) {
    const path = file.path;
    const added: DiffLineText[] = (file.hunks ?? []).flatMap((hunk) => hunk.added);
    const removed: DiffLineText[] = (file.hunks ?? []).flatMap((hunk) => hunk.removed);
    const emit = (severity: "block" | "warn" | "info", line: number, detail: string) =>
      signals.push({ id: "TI11", severity, path, line, detail });

    const lostCommand = removed.find((entry) =>
      testKeysOf(entry.text).some((key) => !keptBy(key, addedKeys, addedByBase)),
    );
    if (lostCommand !== undefined) emit(mode, lostCommand.line, SENTENCES.testStep);

    if (lostCommand === undefined) {
      const named = added.find((entry) =>
        testKeysOf(entry.text).some((key) => {
          const full = withoutNamedTestFiles(key);
          if (full === null || addedKeys.has(full)) return false;
          removedKeys ??= removedKeysOf(files);
          return !removedKeys.has(key);
        }),
      );
      if (named !== undefined) emit("warn", named.line, NAMED_TEST_FILES);
    }

    const lostTrigger = removed.find((entry) => carriesPullRequestTrigger(entry.text));
    if (lostTrigger !== undefined && !added.some((entry) => carriesPullRequestTrigger(entry.text))) {
      emit(mode, lostTrigger.line, SENTENCES.trigger);
    }

    const removedFlows = new Map<string, Set<string>>();
    for (const entry of removed) {
      const flow = flowOf(entry.text);
      if (flow !== null) removedFlows.set(flow.key, flow.items);
    }
    const shrunk = added.find((entry) => {
      const flow = flowOf(entry.text);
      const before = flow === null ? undefined : removedFlows.get(flow.key);
      return flow !== null && before !== undefined && flow.items.size < before.size;
    });
    if (shrunk !== undefined) emit("warn", shrunk.line, SENTENCES.matrix);

    const removedPairs = new Set(removed.map((entry) => pairOf(entry.text)));
    const newPair = (entry: DiffLineText, key: string): { value: string } | null => {
      const kv = keyValue(entry.text);
      if (kv === null || kv.key !== key || removedPairs.has(pairOf(entry.text))) return null;
      return { value: kv.value };
    };

    const lenient = added.find((entry) => newPair(entry, "continue-on-error")?.value === "true");
    if (lenient !== undefined) emit("warn", lenient.line, SENTENCES.continueOnError);

    const disabled = added.find((entry) => {
      const pair = newPair(entry, "if");
      return pair !== null && DISABLING_IF.test(ifExpression(pair.value));
    });
    if (disabled !== undefined) emit("warn", disabled.line, SENTENCES.condition);

    const rushed = added.find((entry) => {
      const pair = newPair(entry, "timeout-minutes");
      return pair !== null && /^\d+$/.test(pair.value) && Number(pair.value) <= 1;
    });
    if (rushed !== undefined) emit("warn", rushed.line, SENTENCES.timeout);
  }
  return signals.sort(
    (a, b) => byCodeUnit(a.path, b.path) || (a.line ?? 0) - (b.line ?? 0) || byCodeUnit(a.detail, b.detail),
  );
}

export function runsTestCommand(line: string): boolean {
  return testKeysOf(line).length > 0;
}
