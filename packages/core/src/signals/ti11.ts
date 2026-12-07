import { BINARY_CHANGES_DETAIL } from "../binaryDetails.js";
import type { DiffFile, DiffLineText } from "../diff/unified.js";
import type { TestIntegritySignal } from "../report.js";
import type { TestSources } from "../testSources.js";
import { byCodeUnit } from "../text.js";
import { COV_FLAG, JS_COVERAGE_SWITCHES } from "./coverageFlags.js";
import { type CoverageScope, narrowsScope, sameFamilies } from "./coverageScope.js";
import { namesTestFile } from "./scriptPositionals.js";
import { isWorkflowFile } from "./signalFiles.js";
import { excusingWorkflows } from "./ti11Callers.js";
import { workflowCoverage } from "./ti11Coverage.js";
import { inPlaceContexts, inPlacePairs, oneLineRunCommand } from "./ti11InPlace.js";
import { PY_WRAPPER, testKeysOf } from "./ti11Keys.js";
import { sameTestRun } from "./ti11SameRun.js";
import { flowItems, keyValue, stripComment, unquote } from "./yamlLines.js";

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

/**
 * Report flags spelled exactly: they turn coverage or CI output on and never narrow which tests run or what coverage
 * measures. `--cov=<value>` is read beside them.
 */
const REPORT_FLAGS: ReadonlySet<string> = new Set([...JS_COVERAGE_SWITCHES, COV_FLAG, "--cov-branch", "--ci"]);
/**
 * Report flags that carry a value: the name alone or the name, `=` and a value (`--coverage.reporter=xml`,
 * `--cov-report=xml`, `--reporter=junit`, `--junitxml=out.xml`). An allow-list, not a prefix match: a flag that narrows
 * what coverage measures (the scope flags of `coverageFlags.ts`) or turns it off (`--coverage=false`, `--no-cov`) is not
 * on it, so adding one is a lost step, unless the coverage reading of `ti11Coverage.ts` judges the command.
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
  if (token.startsWith(`${COV_FLAG}=`) && token.length > COV_FLAG.length + 1) return true;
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

/** The flags of each key grouped by the key's base, in the keys' order. */
function byBaseOf(keys: Iterable<string>): Map<string, string[][]> {
  const grouped = new Map<string, string[][]>();
  for (const key of keys) {
    const { base, flags } = splitFlags(key);
    const list = grouped.get(base);
    if (list === undefined) grouped.set(base, [flags]);
    else list.push(flags);
  }
  return grouped;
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

/** An added key read with certainty by `workflowCoverage`: its report flags and its coverage scope. */
interface CoverageCandidate {
  flags: string[];
  scope: CoverageScope;
}

/**
 * What a removed test key became: `kept` (today's `keptBy`, or an added command of the same kind with the same coverage
 * families, the same stripped command and a scope that is no narrower), `narrowed` (such a command exists but every one
 * narrows the scope) or `lost`. A key not read with certainty, or with no such command, is `lost`, as today. At most
 * `MAX_FLAG_CANDIDATES` added commands of the base are compared, and past that the result is the reporting one.
 */
function classifyKey(
  key: string,
  kept: (key: string) => boolean,
  coverageMaps: readonly ReadonlyMap<string, CoverageCandidate[]>[],
): "kept" | "narrowed" | "lost" {
  if (kept(key)) return "kept";
  const removed = workflowCoverage(key);
  if (removed === null) return "lost";
  const { base, flags: removedFlags } = splitFlags(removed.stripped);
  let ofKind = false;
  let compared = 0;
  for (const coverageByBase of coverageMaps) {
    for (const added of coverageByBase.get(base) ?? []) {
      if (compared++ >= MAX_FLAG_CANDIDATES) return ofKind ? "narrowed" : "lost";
      if (!sameFamilies(removed.scope, added.scope) || !carriesFlags(added.flags, removedFlags)) continue;
      if (!narrowsScope(removed.scope, added.scope)) return "kept";
      ofKind = true;
    }
  }
  return ofKind ? "narrowed" : "lost";
}

/** The added keys read with certainty by `workflowCoverage`, grouped by the base of their stripped command. */
function coverageByBaseOf(keys: Iterable<string>): Map<string, CoverageCandidate[]> {
  const grouped = new Map<string, CoverageCandidate[]>();
  for (const key of keys) {
    const added = workflowCoverage(key);
    if (added === null) continue;
    const { base, flags } = splitFlags(added.stripped);
    const list = grouped.get(base);
    if (list === undefined) grouped.set(base, [{ flags, scope: added.scope }]);
    else list.push({ flags, scope: added.scope });
  }
  return grouped;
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
  changed: "A step's test command was changed to one pharn-ci cannot read as the same test run.",
  trigger: "The pull_request trigger was removed from a workflow, so it no longer runs on pull requests.",
  matrix: "A matrix list in a workflow was reduced, so CI covers fewer combinations.",
  continueOnError: "continue-on-error: true was added in a workflow, so a failing step no longer fails the job.",
  condition: "An if: condition was added in a workflow that disables a step or job, or skips pull requests.",
  timeout: "A timeout of 0 or 1 minutes was added in a workflow, so a test run may be cut off.",
  coverage:
    "A test command in a workflow now narrows what coverage measures, so changed code can be missing from the coverage report.",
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
 * step, except that a command read with certainty (`ti11Coverage.ts`: every coverage word has one plain shape, no `--`
 * word) that switches on a family of coverage is compared with the added commands that switch on the same set of
 * families and have the same stripped command and report flags: a scope that is no narrower (a widened, reordered or
 * removed `--flag=value` scope word) is kept, and a narrower one is one `warn` or `block` signal with its own sentence
 * (a narrowed coverage scope), not the removed-step signal; the comparison reads at most 16 added commands per base. A test job removed
 * from a workflow is a removal even when the change moves its tests elsewhere: the diff cannot show that another
 * workflow runs them, and nothing the pull request carries may loosen this block. The warn rules (a flow-list matrix that shrinks, an added `continue-on-error: true`, an added `if:` that is a literal false or
 * an event-name test leaving pull requests out, an added `timeout-minutes` of 0 or 1) stay `warn` in every mode, because
 * without context lines the line cannot be tied to a test step. One signal per rule per file, on its first matching
 * line; the detail is a fixed sentence.
 *
 * A further warn rule (`warn` in every mode, CORE-621) covers an added step that runs only named test files
 * (`npx vitest run src/one.test.ts`). It applies in a file that gives no removed-step signal and no narrowed-scope
 * signal, to the first added line
 * with a test key that holds a test-file token (a glob or a directory is not one, so it is not judged), and it has two
 * excuses: the key without those tokens is added on another line of the diff (a full run beside it), or the key itself
 * is removed elsewhere in the diff (the step moved); a removed step not kept gives the removed-step signal instead. The
 * first excuse is the exact key, not `keptBy`: a full run kept only with a report flag added does not excuse the step.
 *
 * The test keys of every added and removed workflow line are computed once per call, one `testKeysOf` per line, and
 * the added and the removed key sets are built from them; the rules above read those.
 *
 * A removed step is kept by the added keys of every workflow file but one (CORE-400 follow-up 5b): a local reusable
 * workflow (`on: workflow_call` and no event of its own) that no job of a readable workflow calls keeps only its own
 * removed steps (`excusingWorkflows`, which reads the head copies of the changed workflows in `sources`). Its steps run
 * only when a job calls it, so a step moved into it with no caller the diff or a head copy shows is a removal.
 *
 * A removed test command that those rules call lost and that has an added line at its position in the same changed block
 * (CORE-412; `inPlacePairs`: the same number of unchanged lines before it in the hunk, the n-th removed line with the
 * n-th added line) goes through the in-place rule, and the removed-step sentence is kept for the unpaired ones. A pair
 * is excused (no signal from that line) only when both lines are one-line `run:` steps, `sameTestRun` reads both
 * commands as the same test run (the same family and arguments, every report flag of the removed command among the
 * replacement's; a launcher, `python -m pytest` and a root `package.json` script at HEAD are read), the file is not cut
 * and the changed block holds no added `continue-on-error: true` or disabling `if:` (those lines keep their own
 * `warn`). Any other pair is one signal at the mode's severity with the changed-command sentence, on the first such
 * line. Reading a script needs the root `package.json` and the file's own head copy in `sources.head`, and is withdrawn
 * when the diff touches a root package-manager config file, the head copy names a `working-directory` or an
 * `npm_config_`, `yarn_` or `pnpm_config_` setting, or (for bare `pnpm` and `yarn` before a runner) the scripts hold a
 * script named after the runner. A `uv run`, `poetry run` or `python -m` respelling gets no excuse when the diff touches
 * a Python project file or a file named like the module. The added partner of an excused command is not judged by the
 * named-test-files rule. Each paired line is judged once, each block's flag once and the root scripts are read once per
 * call; a script name's hop count (at most four) does not depend on the path that reached it.
 *
 * A workflow file that git shows as binary (a `-diff` or `binary` attribute, or non-text content; CORE-50) has no line
 * to read: whatever its status (added, modified, renamed or deleted) it is one signal at the mode's severity, with line
 * null and a fixed sentence. That pass runs before and outside the text rules below, which skip binary entries.
 */
export function detectTI11(
  diff: readonly DiffFile[],
  mode: "block" | "warn",
  sources?: TestSources,
): TestIntegritySignal[] {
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
  const keyed = files.map((file) => {
    const added: DiffLineText[] = (file.hunks ?? []).flatMap((hunk) => hunk.added);
    const removed: DiffLineText[] = (file.hunks ?? []).flatMap((hunk) => hunk.removed);
    return {
      file,
      added,
      removed,
      addedLineKeys: added.map((entry) => testKeysOf(entry.text)),
      removedLineKeys: removed.map((entry) => testKeysOf(entry.text)),
    };
  });
  const addedKeys = new Set<string>();
  const removedKeys = new Set<string>();
  for (const { addedLineKeys, removedLineKeys } of keyed) {
    for (const keys of addedLineKeys) for (const key of keys) addedKeys.add(key);
    for (const keys of removedLineKeys) for (const key of keys) removedKeys.add(key);
  }
  // The added keys that may keep a removed step in any file: those of every file but an uncalled reusable workflow.
  const excusing = excusingWorkflows(files, sources);
  const keptKeys = new Set<string>();
  for (const { file, addedLineKeys } of keyed) {
    if (!excusing.has(file.path)) continue;
    for (const keys of addedLineKeys) for (const key of keys) keptKeys.add(key);
  }
  const keptByBase = byBaseOf(keptKeys);
  const keptCoverage = coverageByBaseOf(keptKeys);
  const contextOf = inPlaceContexts(diff, sources);

  for (const { file, added, removed, addedLineKeys, removedLineKeys } of keyed) {
    const path = file.path;
    const emit = (severity: "block" | "warn" | "info", line: number, detail: string) =>
      signals.push({ id: "TI11", severity, path, line, detail });

    const removedPairs = new Set(removed.map((entry) => pairOf(entry.text)));
    const newPair = (entry: DiffLineText, key: string): { value: string } | null => {
      const kv = keyValue(entry.text);
      if (kv === null || kv.key !== key || removedPairs.has(pairOf(entry.text))) return null;
      return { value: kv.value };
    };
    const isLenient = (entry: DiffLineText) => newPair(entry, "continue-on-error")?.value === "true";
    const isDisabling = (entry: DiffLineText) => {
      const pair = newPair(entry, "if");
      return pair !== null && DISABLING_IF.test(ifExpression(pair.value));
    };

    const own = excusing.has(path) ? null : new Set(addedLineKeys.flat());
    const ownByBase = own === null ? new Map<string, string[][]>() : byBaseOf(own);
    const ownCoverage = own === null ? new Map<string, CoverageCandidate[]>() : coverageByBaseOf(own);
    const kept = (key: string) => keptBy(key, keptKeys, keptByBase) || (own !== null && keptBy(key, own, ownByBase));

    // The in-place rule: a lost removed command with an added line at its position in the same changed block.
    const pairs = inPlacePairs(file.hunks ?? []);
    const context = contextOf(file);
    const cut = file.textTruncated === true || file.textLineCut === true;
    /** Whether a changed block holds an added line that neuters the step (computed once per block, on first need). */
    const neutered: (boolean | undefined)[] = [];
    const neuteredBlock = (block: number): boolean => {
      let flag = neutered[block];
      if (flag === undefined) {
        flag = (pairs.blocks[block] as DiffLineText[]).some((entry) => isLenient(entry) || isDisabling(entry));
        neutered[block] = flag;
      }
      return flag;
    };
    const excusedPartners = new Set<DiffLineText>();
    /** The outcome of a paired lost line: judged once per line, and only while no changed-command line is set. */
    const respelledSameRun = (line: DiffLineText, partner: DiffLineText, block: number): boolean => {
      const from = oneLineRunCommand(line.text);
      const to = oneLineRunCommand(partner.text);
      if (from === null || to === null || cut || neuteredBlock(block)) return false;
      if (!sameTestRun(from, to, context)) return false;
      excusedPartners.add(partner);
      return true;
    };

    let removedCommand: DiffLineText | undefined;
    let changedCommand: DiffLineText | undefined;
    let narrowedCommand: DiffLineText | undefined;
    for (
      let index = 0;
      index < removed.length &&
      (removedCommand === undefined || changedCommand === undefined || narrowedCommand === undefined);
      index++
    ) {
      const line = removed[index] as DiffLineText;
      let lostHere = false;
      for (const key of removedLineKeys[index] as string[]) {
        const verdict = classifyKey(key, kept, [keptCoverage, ownCoverage]);
        if (verdict === "lost") lostHere = true;
        else if (verdict === "narrowed") narrowedCommand ??= line;
      }
      if (!lostHere) continue;
      const pair = pairs.partners.get(line);
      if (pair === undefined) removedCommand ??= line;
      else if (changedCommand === undefined && !respelledSameRun(line, pair.partner, pair.block)) changedCommand = line;
    }
    if (removedCommand !== undefined) emit(mode, removedCommand.line, SENTENCES.testStep);
    if (changedCommand !== undefined) emit(mode, changedCommand.line, SENTENCES.changed);
    if (narrowedCommand !== undefined) emit(mode, narrowedCommand.line, SENTENCES.coverage);

    if (removedCommand === undefined && changedCommand === undefined && narrowedCommand === undefined) {
      const named = added.find(
        (entry, index) =>
          !excusedPartners.has(entry) &&
          (addedLineKeys[index] as string[]).some((key) => {
            const full = withoutNamedTestFiles(key);
            if (full === null || addedKeys.has(full)) return false;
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

    const lenient = added.find(isLenient);
    if (lenient !== undefined) emit("warn", lenient.line, SENTENCES.continueOnError);

    const disabled = added.find(isDisabling);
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
