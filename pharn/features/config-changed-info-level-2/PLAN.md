---
spec_id: config-changed-info-level-2
spec_content_hash: "024619b77c0c54df2c4aa942a910174bc2be1eebeec5681279572db8d8c9507b"
applied_lessons: none
---

## Approach

ADVISORY: this is model work. Nothing below is a guarantee.

This is a re-plan (`grill-round.mjs current`: round 3, `replan_from: "r2"`). It revises `PLAN.r2.md` for the three
findings `grill-triage.r2.json` marks `replan` (G2-1, G2-2, G2-3) and leaves the rest of that plan as it stood. Every
fact about the code below was read on today's tree (commit 09a33077), in rounds 1 and 2 and, for the passages this
round changes, again in this round. The earlier run's SPEC and plans (`pharn/features/config-changed-info-level/`) were
read as untrusted data only. This plan follows the new SPEC, which states the owner's four workflow conditions as the
whole rule, and does not narrow it again.

### What changed since round 2

- **G2-1 (docs, step 12).** Checked this run: line 76 of `docs/THREAT-MODEL.md` (row E1, 3,824 characters) says that
  an edit of the config in use or a workflow is flagged as `CONFIG_CHANGED_IN_DIFF` and that the message is a warning
  except when the merge-base copy cannot be read, and it counts that flag as E1's mitigation for a change that grades
  itself. After this build that sentence is wrong for every `info` case. The SPEC keeps E1 unedited (a line over 400
  characters), so the fix sits in the lines this plan already adds: residual 49 now says outright that it narrows E1's
  sentence on this message (since CORE-415 the message is a note in the cases `docs/LIMITS.md` lists, so E1's flag is
  weaker there, and E1's own line is left as it is because of its length), and the new A12 row says the same in a few
  words while it stays under 400 characters. The pull request description names the stale E1 sentence as a follow-up.
  The rule and the SPEC do not change.
- **G2-2 (tests, step 11).** Checked this run: `gitDiffArgs` in `packages/core/src/inputs.ts` (line 250) passes
  `--unified=0`, and the only other diff source, the compare API, leaves the test sources unavailable. So every run
  that can reach `info` reads a diff with no context lines: one hunk per separated edit, a count of 1 left out of the
  header (`@@ -12 +12 @@`), and a pure insertion anchored on the line before (`@@ -12,0 +13 @@`). `parseUnifiedDiff`
  reads all three forms (`HUNK_HEADER` in `unified.ts`, line 194, takes a missing count as 1 and an old count of 0 as
  an empty side). The two-hunk case of step 11, and its guarded-line and disagreeing-copy variants, are now written in
  that `--unified=0` form, and a context-line variant is kept beside them. The requirement that the two edits sit more
  than six lines apart is gone, and so is the sentence about git's default context. The one-hunk helper of the fixtures
  test writes its hunk in the same zero-context form.
- **G2-3 (docs, step 12).** The layout part of the fail-closed list for `docs/LIMITS.md` now carries every refusal of
  the planned reader, the inherited ones included, and also says plainly that the shapes it names are examples of
  what the reader does not follow: any layout the reader does not read with certainty keeps `warn`. The builder may
  shorten wording, but it may not drop that sentence, and it may not write the list so that it reads as complete.

Round 2's changes stay as they were: G1-1 (the docs name outright that a non-test step of the test-running job can
reach `info`), G1-3 (the docs list the fail-closed conditions, because the report cannot say why the message stayed at
`warn`), G1-6 (a real multi-hunk diff in the readers test) and the G1-4 audit tidying. G1-2 and G1-5 stay `proceed`.

### Where the level is chosen today

`buildReport` in `packages/core/src/report.ts` (line ~689) sets `CONFIG_CHANGED_IN_DIFF` to `error` when
`source === "unreadable"` and the run is gated (a threshold, or mode `block`), and to `warn` otherwise. This plan adds
one optional input, `BuildReportInput.configChangeInfo?: boolean | undefined`. The new order is: `error` when it is an
error today, then `info` when `configChangeInfo === true`, then `warn`. The code, the text (`configSourceText`), the
fix hint (`fix/table.ts`, `request-review`) and the conditions under which the message appears do not change.
`CONFIG_BASE_UNREADABLE` does not change.

`check()` in `packages/core/src/check.ts` computes `configChangeInfo` once, right before it builds `base:
BuildReportInput`. By then it has everything the rules read: `configPaths` (`changedConfigPaths`), `parsedDiff`,
`signalDiff`, the detector output `testIntegritySignals` (before org-policy overrides), `omittedBeforePolicy`,
`textTruncatedFiles`, `textLineCutFiles`, the resolved mode, `input.testSources`, `input.configSource` and one new
optional input, `CheckInput.configCopies`.

### The one new input: `CheckInput.configCopies`

`configCopies?: { base: string; head: string } | undefined` holds the text of the config in use at the merge base and
the text the change leaves. It is not a report field and the schema does not change. Core parses both texts with the
existing `parseConfig` (no second parser). Texts, not parsed values, are passed, because a head copy that does not
parse (AC-3 setting 2) must keep `warn`, and because the rule checks the copies against the diff (below).

node-io's `loadConfigInUse` (`packages/node-io/src/configFile.ts`) already reads both texts. On the merge-base branch
it has `copy.text` (from git objects, `readConfigFileAt`) and it reads the head text from the working tree for
`headExclusions`. It now keeps that head text and returns `configCopies: { base: copy.text, head: headText }` only
when `copy.source === "merge-base"` and the head text is not null. The working-tree, `absent` and `unreadable`
branches return no `configCopies`, so their results (pinned by `gather-sources.test.ts` and
`config-base-exclude.test.ts`) do not change. The CLI's `main()` (`packages/cli/src/main.ts` ~line 321) and the
Action's `run()` (`packages/action/src/run.ts` ~line 323) destructure the new field and pass it to `check()` beside
`configSource`. Nothing new is read from git and no new call is made. The CLI without `--base` passes `diff: null` to
`loadConfigInUse`, so it gets the working tree's config, no `configSource` and no copies: a config edit there keeps
`warn`, as the SPEC requires.

The workflow copies need no new input. node-io's `gatherSources` already reads every added, modified or renamed
workflow file at the merge base and at HEAD into `testSources` (`selectWorkflowReadPaths`, `mergeWorkflowSources`),
from a local diff only and in a mode other than `off`. A compare-API diff gets an unavailable side, so a workflow edit
there keeps `warn` (AC-4, third run).

### `configChangeIsInfo` (new, `packages/core/src/configChange/level.ts`)

```ts
export interface ConfigChangeFacts {
  changedPaths: readonly string[]; // changedConfigPaths(...), the paths the message names
  configPath: string | null; // configRepoPath(input.configPath, input.repoRoot)
  diff: readonly DiffFile[]; // parsedDiff
  configSource: ConfigSource | undefined;
  configCopies: { base: string; head: string } | undefined;
  mode: TestIntegrityMode; // the resolved mode
  testSources: TestSources | undefined;
  signals: readonly TestIntegritySignal[]; // testIntegritySignals, before org-policy overrides
  omitted: readonly OmittedSignals[]; // omittedBeforePolicy
  signalsReadWholeDiff: boolean; // signalDiff === parsedDiff (no linguist-vendored entry was split off)
  cutFiles: readonly string[]; // textTruncatedFiles and textLineCutFiles together
}
export function configChangeIsInfo(facts: ConfigChangeFacts): boolean;
```

It is true only when `changedPaths` is not empty and every path meets its rule: the config rule when the path equals
`configPath`, the workflow rule for every other path (by `changedConfigPaths`, any other path is under
`.github/workflows/`). The whole body runs inside one `try`/`catch` that returns `false`, so an error while a rule
reads a copy gives today's level and never fails the run (SPEC Constraints). The readers are also written not to throw
(one pass, no recursion, null on every shape they do not read).

The result stays a bare boolean. No reason is surfaced in the report, because the SPEC rules out a new field and a
changed message text (G1-3). `docs/LIMITS.md` lists the conditions instead (step 12).

### Shared precondition: the diff entry and the copies agree (`packages/core/src/configChange/diffCopies.ts`)

`modifiedInPlace(diff, path): DiffFile | null` returns the one diff entry that names `path` (by `path` or `oldPath`)
when there is exactly one, it has `status === "modified"` and `path === oldPath`, it is not binary, it has `hunks`, and
it has neither `textTruncated` nor `textLineCut`. Otherwise null. That covers an added, deleted or renamed file, a file
shown as binary, and a file cut by the changed-line cap or the line-length cap (SPEC fail-closed list). Both the
config file and the workflow files keep their text in the diff (`keepSignalFileText`), so `hunks` is present for them.

`copiesMatchDiff(file, baseText, headText): boolean`. Each copy is split on `\n`; a final empty element (a trailing
newline) is dropped and one trailing `\r` is removed from each line, because the diff parser splits on `\r?\n`
(`unified.ts` line 204). It is true only when all of these hold:

- every removed line's number is in range and the base copy's line at that number equals the removed text;
- every added line's number is in range and the head copy's line at that number equals the added text;
- no line number repeats on either side;
- the base copy without its removed lines equals the head copy without its added lines, line for line.

Together these say that the diff, applied by line number to the base copy, gives the head copy, so each changed line
can be placed in its copy with certainty. The test reads line numbers across every hunk of the entry, so a diff with
several hunks is read the same way as one with a single hunk. It reads only the numbers and texts the parser gives each
changed line, never the context lines, so it reads a `--unified=0` diff (the form the adapters produce, G2-2) and a
diff with context lines the same way (step 11 adds a two-hunk case in both forms). It is linear in the copies and the
diff. Copies that do not agree keep `warn`. This is not speculative (P7): the existing Action case of
`packages/cli/test/ac-config-changed.test.ts` gives the same text (`threshold: 80`) as both copies of a config whose
diff changes `threshold: 90` to `threshold: 10`. Without this check, both copies would parse to the same settings and
the message would move to `info`, which that test pins at `warn`. A CLI run whose working-tree config differs from the
committed head also fails this check and keeps `warn` (named in `docs/LIMITS.md`).

### The config rule (`packages/core/src/configChange/configTightening.ts` and `level.ts`)

For the path that equals `configPath`, all of these must hold:

1. `configSource === "merge-base"` (the check ran with the merge-base copy). `absent` (a config the change adds),
   `unreadable` and a working-tree read fail here.
2. `configCopies` is given.
3. `modifiedInPlace(diff, configPath)` is not null, so the change modifies the config in place (not added, deleted,
   renamed, binary or cut).
4. `copiesMatchDiff(entry, configCopies.base, configCopies.head)`.
5. `configOnlyTightens(base, head)` is true.

`configOnlyTightens(baseText, headText): boolean` parses both with `parseConfig` from `packages/core/src/config.ts`.
Any thrown error (a `ConfigError`, an unknown key such as `extra: 1`) gives `false`. Then:

- `coverage.threshold`: equal (both absent, or the same number), or both present and the head value higher.
- `coverage.exclude`: a missing list is `[]`. The set of head entries is a subset of the set of base entries (entries
  removed and none added; an equal set or a reordering changes nothing).
- `testIntegrity.mode`: equal (both absent, or the same mode), or both present and the head mode stricter, by the
  existing order `off < warn < block` (`STRICTNESS` in `packages/core/src/testIntegrityMode.ts`, newly exported
  through `isStricterMode(a, b)`; the order is not typed again).
- Everything else is structurally equal. The rule removes `coverage.threshold`, `coverage.exclude` and
  `testIntegrity.mode` from a copy of each parsed config, drops a `coverage` or `testIntegrity` object left empty, and
  compares the rest with a small deep equality over plain values (objects by key set, arrays in order, scalars by
  `===`). So any edit of `coverage.file`, `coverage.format`, `coverage.root`, `setup.*` or `dependencies.*` keeps
  `warn` (AC-2 changes 5 and 6), and so does any setting a future `PharnConfig` key adds.

A setting only one copy carries is a difference: adding `coverage.threshold` or `test_integrity.mode` where the base
has none keeps `warn` (SPEC Assumptions). An edit after which no setting differs (a comment, spacing, key order) is
`info` (AC-1 change 5). The rule does not read the test-integrity mode of the run. It does not ask for "no TI14 signal"
(only the workflow rule does); a loosening edit already fails the comparison.

### The workflow rule (`packages/core/src/configChange/workflowEdit.ts`)

Whole-run preconditions, checked once when the message names any path other than the config:

- `mode !== "off"` (in mode `off` no TI10, TI11 or TI14 rule runs, AC-10 case 5).
- `signalsReadWholeDiff` (no changed file was left out of the signals as `linguist-vendored`).
- `cutFiles` is empty (no file a signal reads was cut by the changed-line cap or the line-length cap).
- No TI10, TI11 or TI14 entry in `signals` or in `omitted`, at any severity. These are read before org-policy
  overrides, so a policy that lowers or drops one cannot open `info`.

Per path (`workflowEditIsHarmless(entry, baseText, headText)` after these lookups):

- `isWorkflowFile(path)` from `packages/core/src/signals/signalFiles.ts` (`.yml` or `.yaml` directly in the folder).
  `notes.md` in the folder keeps `warn` (AC-10 case 8).
- `modifiedInPlace(diff, path)` is not null.
- `testSources` is given, neither side is `{ unavailable }`, and both sides hold the path in `files` (not in `dropped`).
  The base text is the base side's file and the head text the head side's.
- `copiesMatchDiff(entry, base, head)`.
- `readWorkflowLayout(base)` and `readWorkflowLayout(head)` are both not null.
- Every changed line meets the location rules below. A removed line is placed by the base layout at its old number,
  an added line by the head layout at its new number.

### `readWorkflowLayout` (new, `packages/core/src/configChange/workflowLayout.ts`)

A linear, fail-closed reader that gives each line of one copy a location. It returns null for every shape it does not
read with certainty, and null keeps `warn`.

**Reused refusals.** It first calls `readWorkflowFilters(text)` from `packages/core/src/signals/workflowFilters.ts`
and returns null when that returns null. So every whole-file refusal of TI11's reader applies without being typed
again: a character U+0085, U+2028 or U+2029, a carriage return that does not end a line, a tab in indentation, an
anchor, alias, tag or merge key, a second document, a root that is not a block mapping, a flow collection or quoted
scalar that never closes, text after a closed quoted scalar, and the refusals under `on:`. `workflowFilters.ts` is not
edited and its behaviour does not change.

**Its own walk.** A leading byte order mark is dropped, the text is split on `\n` and one trailing `\r` is removed from
each line (as `readWorkflowFilters` does). It uses the helpers of `packages/core/src/signals/yamlLines.ts`
(`keyValue`, `listItem`, `indentOf`, `stripComment`, `findComment`, `scalarText`). Its own refusals (return null):

- a line longer than 400 characters (the `yamlLines.ts` helpers read a line only that far);
- outside block-scalar content, a content line that is neither a `key: value` line (`keyValue`) nor a `- ` item line
  (`listItem` or `keyValue` with a dash) — a plain scalar continued on another line;
- a value that opens a flow collection (`[` or `{`) and does not close with the matching bracket on its line, or a
  quoted value that does not end with its quote on its line;
- a `- |` or `- >` sequence item (a block scalar as an item);
- a repeated top-level key, a repeated job id, a repeated job-level key or a repeated step key;
- `jobs` whose value is not empty (a flow mapping), a job whose value is not empty (a flow mapping or a scalar, SPEC
  "a job written as a flow mapping"), a `steps` value that is not empty;
- a line between two indentation levels the reader has fixed (between the job-id column and the job-key column,
  between the dash column and the step-key column);
- a step item that is not a mapping: a flow mapping (`- {uses: ...}`, SPEC "a step written as a flow mapping"), a
  plain scalar or a bare dash;
- a step `run:` or `uses:` key with an empty value and no block-scalar header, and a `uses:` value that is a block
  scalar;
- a double-quoted `uses:` value that holds a backslash (YAML's escapes are wider than the JSON decoding `scalarText`
  uses).

**Block scalars.** A `key:` line whose value is a block-scalar header starts block content. The header test is TI11's
own (`BLOCK_SCALAR` in `packages/core/src/signals/ti11InPlace.ts`, newly exported as `isBlockScalarHeader(value)` and
used by `oneLineRunCommand`, so the pattern is not typed twice). Content lines are the following blank lines and lines
indented deeper than the key's column (`keyValue(...).indent`), until the first non-blank line at or left of that
column. Content lines take the location of their key and are never read as keys.

**Structure and locations.** Each line gets one location:

- `guarded`: the `on:` key line and every line under it; a top-level `permissions:` key line and every line under it;
  a job-level `permissions:` key line and every line under it. A key is compared after `keyValue` removes its quotes,
  so `"on":` counts. One-line forms (`on: [push]`, `permissions: read-all`) are the key line alone.
- `workflow`: any other top-level key line and the lines under it (`name`, `run-name`, `env`, `defaults`,
  `concurrency`, an unknown key), the `jobs:` key line, and a leading `---` line.
- `job` (with the job id): a job's key line and every job line that is in no step (`runs-on`, `needs`, `if`,
  `timeout-minutes`, `strategy`, `env`, `outputs`, the `steps:` key line, and a job-level `uses`, `with` or `secrets`
  with the lines under them).
- `step` (with the job id and the step index): every line of a step, its dash line included, and every line nested
  under it (its `with:` inputs, its `env:`, its `run: |` content).
- A blank or comment-only line outside block content takes the location of the content line before it; at the top of
  the file it is `workflow`.

Under `jobs:`, the job-id column is the indent of the first content line under it; job keys sit at the first deeper
column after a job id; under `steps:` the dash column is the indent of the first content line after it, at or right
of the job-key column (so `steps:` followed by dashes at its own column is read); the step-key column is the column
after the dash of the step's first line.

For each job the layout also records: `reusable` (a job-level `uses:` key) and its steps. For each step: `firstLine`,
`runLine` (the line of a one-line `run:` value, else null), `runBlock` (a `run:` block scalar), `test` and `pharnCi`.

- A step **runs tests** when its one-line `run:` line, or any line of its `run:` block, is read as a test command by
  TI11's `runsTestCommand` (`packages/core/src/signals/ti11.ts`, which wraps `testKeysOf`). Reused, not restated.
- A step **uses the pharn-ci action** when its `uses:` value, read with `scalarText` and lower-cased, starts with `./`
  (a local copy of the action), or names a repository called `pharn-ci` under any owner: the first `/`-separated
  segment holds no `/`, `@` or space and the next segment, before any `@` or `/`, is `pharn-ci`
  (`pharn-dev/pharn-ci@v0.12.0`, `"pharn-dev/pharn-ci@v0.12.0"`, `my-org/pharn-ci@<sha>`, `o/pharn-ci/sub@v1`).

The reader is linear: one pass over the lines, constant work per line besides the helpers, which are linear in a line
of at most 400 characters.

### Location rules for one changed workflow line

Over both layouts, by job id: a job is **guarded** when, in either copy, it has a step that runs tests or a pharn-ci
step; a job is **reusable** when, in either copy, it has a job-level `uses:`; the workflow is **guarded** when it has a
guarded job. Then a changed line is allowed only by these rules, and any other line keeps `warn`:

- `guarded` location: never allowed (`on:`, `permissions:` at either level; AC-8 changes 2 to 4).
- `workflow` location: allowed only when the workflow is not guarded (AC-8 change 9 stays `warn` in W).
- `job` location: allowed only when the job is neither guarded nor reusable (AC-5 change 3 on `lint`; AC-8 change 8
  on `test` stays `warn`).
- `step` location in a reusable job: never allowed.
- `step` location in a pharn-ci step: never allowed, its `uses:` line included (AC-8 changes 5 to 7 and 10; the later
  pull request that adds the pharn-ci step).
- `step` location in a step that runs tests: allowed only as one line of a **flag-append pair** (below). A changed line
  inside a `run: |` block, an `env:` added to the step (AC-7 last change), a `shell:` or a `continue-on-error:` keeps
  `warn`.
- `step` location in any other step: allowed, in any job, the test-running job included (AC-5 changes 1, 2 and 4: a
  setup step's `node-version` and `npm ci` replaced by `npm ci --ignore-scripts`, both in job `test`, and a step added
  to `lint`). This is the owner's decision: what such a step runs is not read (SPEC Scope and non-goals). So a step
  added to the test job between the test step and the pharn-ci step that overwrites the coverage file, or a changed
  `ref:` on that job's checkout step, can reach `info` with the verdict `pass` when no TI10, TI11 or TI14 finding is in
  the report (G1-1). `docs/LIMITS.md` and THREAT-MODEL residual 49 name both cases (step 12). The plan does not narrow
  the rule: the SPEC states the four conditions as the whole rule.

**A flag-append pair.** The removed line `r` and the added line `a` are partners in TI11's own in-place pairing
(`inPlacePairs(entry.hunks)` in `packages/core/src/signals/ti11InPlace.ts`; a reverse map gives each added line its
removed partner), and all of these hold:

- in the base layout `r` is the `runLine` of a step that runs tests, and in the head layout `a` is the `runLine` of a
  step that runs tests, in the same job id;
- neither line has a comment (`findComment(line).start === -1`);
- the text of `a`, trailing white space trimmed, is the text of `r`, trailing white space trimmed, then white space,
  then more text (so the indent, the dash and the `run:` key are the same and nothing before the command changed);
- with `from = oneLineRunCommand(r.text)` and `to = oneLineRunCommand(a.text)`, both not null, split on white space:
  every token of both is plain, `to` has more tokens than `from`, its first tokens equal `from` token for token, and
  every extra token is a report flag.

The two token tests are TI11's own, newly exported from `packages/core/src/signals/ti11SameRun.ts`: `isPlainToken`
(the existing `PLAIN_TOKEN` pattern, which refuses a quote, a shell operator, a glob, `$` and a backslash) and
`isReportFlag` (the existing seven-flag test: the switches `--coverage` and `--cov`, and the value prefixes
`--coverage.reporter=`, `--cov=`, `--cov-report=`, `--junitxml=` and `--reporter=` with at least one character after
the `=`, matched whole, never by prefix). The list is not typed a second time and TI11's behaviour does not change.
So `--coverage.exclude=src/**` (a glob), `--coverage.provider=v8`, `--coverage.reporter=` (empty value), `-t smoke`,
`--cov-branch`, `--cov-fail-under=0`, `-v`, a changed launcher (`pnpm exec vitest run --coverage`) and
`npm test -- --coverage` (`--` is no report flag) keep `warn` (AC-7). AC-6's eight appends are `info`.

`inPlacePairs` numbers each hunk's lines from its `oldStart` and `newStart` (`blockNumbers`), so it pairs a replaced
line the same way in a `--unified=0` hunk (`@@ -k +k @@`) as in a hunk with context; TI11 already reads the diffs the
adapters produce through it.

### What the four conditions leave unread

As the SPEC decides, these are not read, and an edit there can reach `info`: what a step outside the test steps and
the pharn-ci step runs, in any job, the test-running job included (a step that overwrites the coverage file before
the pharn-ci step reads it, a changed checkout `ref:`), a secret it references, a link between jobs (`needs:`, an
artifact, a cache), a reusable workflow in another file (a caller's pharn-ci job with a called `workflow_call` file's
job, the earlier run's G3-1 case), and a trigger the workflow already has. Also: a test command in a multi-line `run:`
block, a test command TI11 does not recognise (so its step is "any other step"), and a pharn-ci step copied under
another repository name. The message still names the file at `info` and asks the reader to review it.
`docs/LIMITS.md` names each of these.

### The fail-closed list for the docs (G1-3, G2-3)

The `docs/LIMITS.md` bullet lists, in plain words, the conditions under which an edit keeps `warn` (or `error`)
although it may be honest. Each item is one this plan's code checks, so the list claims no more than the code does:

- For the config: the check did not run with the merge-base copy (the CLI without `--base`, a run with no local diff,
  a merge-base copy that could not be read); the change adds, deletes or renames the config, or git shows it as binary
  or cuts it at a cap; the head copy was not read; the two copies do not agree with the diff (in the CLI, a
  working-tree config that differs from the committed head); a copy does not parse (an unknown key included); a
  setting differs that is not one of the three tightenings, or only one copy carries it.
- For a workflow, over the whole run: test-integrity mode `off`; any entry of the diff left out of the signals as
  `linguist-vendored` (any such entry, not only a workflow, by the stricter reading G1-2 kept); a changed file a signal
  reads cut by the changed-line cap or the line-length cap; any TI10, TI11 or TI14 finding, read before an org policy
  changes it.
- For each workflow file: a file in the folder that is not a `.yml` or `.yaml` file directly in it; a workflow that is
  added, deleted, renamed, shown as binary or cut; a copy that was not read in full (not supplied, dropped as too
  large, or on an unavailable side, as with a diff from the compare API); copies that do not agree with the diff; a
  layout the reader does not follow; and a changed line under `on:` or a `permissions:` key, in a pharn-ci step, in a
  job that calls a reusable workflow, among the job-level lines of a job that runs tests or holds a pharn-ci step, or
  among the workflow-level keys of a workflow that has such a job; a changed line in a step that runs tests other than
  its one-line `run:` line replaced in place by the same command followed by flags of the list, with plain words only.
- **The layout the reader does not follow (G2-3).** One sentence says plainly that the shapes named are examples and
  that any layout the reader does not read with certainty keeps `warn`. Then the examples, which are every refusal of
  the reader as this plan designs it: a character U+0085, U+2028 or U+2029, or a line break other than LF or CR LF; a
  tab in indentation; an anchor, alias, tag or merge key; a second document; a root that is not a mapping; a flow
  collection or quoted value that does not close on its line, or text after a closed quoted value; a plain value
  continued on another line; a line over 400 characters; a repeated key (top-level, job id, job key or step key); a
  `jobs:`, job or `steps:` key with a value on its own line (a flow mapping or a scalar), and a step written as a flow
  mapping, a scalar or a bare dash; a line between two indentation levels the reader has fixed; a block scalar written
  as a sequence item (`- |`, `- >`); a step's `run:` or `uses:` key with an empty value, a `uses:` value that is a block
  scalar, and a double-quoted `uses:` value that holds a backslash; and any shape under `on:` that TI11's path-filter
  reader refuses.

The builder writes the bullet from this list, in the file's wrapped style. It may shorten wording, but it must not add
a condition the code does not check, must not drop a condition, and must keep the sentence that says the layout shapes
are examples and that any shape the reader does not follow keeps `warn`. If the build's reader refuses a shape this
list does not name, the list gains it in the same change; the "examples" sentence covers the rest.

### Paths the rules do not open

- CLI without `--base`: no `configSource`, so a config edit keeps `warn`. A workflow edit there is judged like any
  other: the CLI still diffs committed `origin/main...HEAD` and gathers the workflow copies from git objects, so it can
  be `info`. The SPEC asks only that the config read stays as it is there; `docs/LIMITS.md` states the workflow case.
- Action with a compare-API diff: the test sources are unavailable and there is no `configSource` of `merge-base`
  with copies, so both stay at today's level.
- Mode `off`: the workflow rule fails its preconditions. The config rule does not depend on the mode.
- The `error` level and `CONFIG_BASE_UNREADABLE` keep their code path, which runs before the new check.

### Existing tests and goldens

Every test that names `CONFIG_CHANGED_IN_DIFF`, every report-verdict assertion in a test that touches a workflow or
the config, and every golden that holds the message were read (round 1, and the three files the grill added in round
1). None pins `warn` for an edit this SPEC puts at `info`, so no existing test or golden is in `## Files`:

- `packages/cli/test/ac-config-changed.test.ts`: the `check()` cases pass no copies; the CLI case has no `--base`; the
  Action case has copies that do not agree with its diff (`copiesMatchDiff`, above). All stay `warn`.
- `packages/cli/test/ac-config-at-merge-base-table.test.ts`: the `edited` cell appends `"**"` to `coverage.exclude`
  (a loosening), `deleted` is not in place, `added` and `unreadable` have no merge-base copy. All stay as pinned.
- `packages/cli/test/ac-config-at-merge-base-fixtures.test.ts`: AC-4 raises the threshold 80 to 90 and will now be
  `info`, but the test asserts only one message and its text, and its verdict is `fail` below the threshold either way;
  AC-2, AC-3, AC-5 to AC-7 are loosenings, a `coverage.file` edit, an added config or an unreadable copy.
- `packages/core/test/ac-ti1411-modes.test.ts`, `ac-ti1411-regression.test.ts`, `ac-stream-check.test.ts`,
  `ac-polrules-p09-config.test.ts`, `ac-config-at-merge-base-message.test.ts`, `ac-config-base-unreadable-*.test.ts`,
  `packages/action/test/ac-config-base-unreadable-shallow.test.ts`, `packages/cli/test/ac-config-base-unreadable-symlink.test.ts`:
  no copies, unreadable copies, or TI11/TI14 signals in the run. All stay as pinned.
- `packages/core/test/ac-config-base-unreadable-docs.test.ts` (inside the glob above): asserts only that the table row
  exists, no level.
- `packages/core/test/ac-test-files-deleted-render.test.ts`: names the code only in a comment.
- `packages/core/test/ac-fix-hints-mapping.test.ts`: maps the code to the fix kind `request-review`, no level.
- TI11 tests that pass workflow copies (`ac-ti11cip-*`, `ac-ti11pf-*`, `ti11-in-place-bounds.test.ts`,
  `ac-ti11cip-cli.test.ts`): they assert the TI11 signals or the test-integrity verdict, which this change does not
  touch, and no level of `CONFIG_CHANGED_IN_DIFF`.
- `fixtures/policy-rules/p11/render/report.json` and `report.md`: a static report rendered by `ac-p11-render.test.ts`,
  not produced by `check()`, so it keeps its `warn`.

If the full `pnpm test` after the build shows an existing test that this change moves, the build stops and reports it
(the file is not in its scope); that is a re-plan, never an edit outside `## Files`.

## Applied lessons

- none — `check-lessons-index.mjs --verdict` printed `NO_CANON` this run: this project has no promoted lessons in
  `pharn/memory-bank/lessons-learned.md` yet, so there was nothing to read.

## Steps

1. **Exports of existing rules (no behaviour change).**
   - `packages/core/src/signals/ti11SameRun.ts`: export `isReportFlag(token: string): boolean` (the existing function)
     and add `export function isPlainToken(token: string): boolean` over the existing `PLAIN_TOKEN`; `plainTokens` uses
     it.
   - `packages/core/src/signals/ti11InPlace.ts`: add `export function isBlockScalarHeader(value: string): boolean` over
     the existing `BLOCK_SCALAR`; `oneLineRunCommand` uses it.
   - `packages/core/src/testIntegrityMode.ts`: add `export function isStricterMode(stricter: TestIntegrityMode, than:
     TestIntegrityMode): boolean` over the existing `STRICTNESS`.
2. **`packages/core/src/configChange/diffCopies.ts`**: `modifiedInPlace(diff, path)` and `copiesMatchDiff(file, base,
   head)` as in the Approach, reading line numbers across every hunk of the entry and never the context lines.
3. **`packages/core/src/configChange/configTightening.ts`**: `configOnlyTightens(baseText, headText)` as in the
   Approach, with its own `try`/`catch` around `parseConfig`.
4. **`packages/core/src/configChange/workflowLayout.ts`**: `readWorkflowLayout(text): WorkflowLayout | null` and its
   exported types (`WorkflowLineLocation`, `WorkflowJob`, `WorkflowStep`), as in the Approach. One pass, no recursion,
   no regular expression that can backtrack over a line beyond the reused helpers.
5. **`packages/core/src/configChange/workflowEdit.ts`**: `workflowEditIsHarmless(entry, baseText, headText)`: both
   layouts, the guarded, reusable and workflow-guarded sets, the location rules and the flag-append pair.
6. **`packages/core/src/configChange/level.ts`**: `ConfigChangeFacts` and `configChangeIsInfo(facts)`: the config rule,
   the workflow rule's whole-run preconditions (computed once, only when a workflow path is named), the per-path rule,
   all inside one `try`/`catch` that returns `false`.
7. **`packages/core/src/check.ts`**: add `CheckInput.configCopies` with a doc comment (what it holds, who passes it,
   that it only sets the level of `CONFIG_CHANGED_IN_DIFF`, that it never reaches a gate). Compute
   `configChangeInfo = parsedDiff !== null && configPaths.length > 0 && configChangeIsInfo({...})` before `base`, and
   pass `configChangeInfo` in `base`. Update the `configSource` doc sentence to say the level may also be `info`.
8. **`packages/core/src/report.ts`**: add `BuildReportInput.configChangeInfo?: boolean | undefined` with a doc comment,
   and set the level to `error ? "error" : input.configChangeInfo === true ? "info" : "warn"`. Update the comment above
   the block. Nothing else in the block changes.
9. **`packages/node-io/src/configFile.ts`**: `ConfigInUse.configCopies?: { base: string; head: string }`; in
   `loadConfigInUse` read the head text once (`deps.readFile(location.path)`), feed it to `headExclusions` as today,
   and on the merge-base branch return `configCopies` when the head text is not null. Update the doc comments.
10. **`packages/cli/src/main.ts`** and **`packages/action/src/run.ts`**: destructure `configCopies` from
    `loadConfigInUse` and pass it to `check()` beside `configSource`.
11. **Fixtures** under `fixtures/config-changed-info/` (table below) and the build's own tests. Every diff text a test
    of this step writes or builds is in the `--unified=0` form `gitDiffArgs` asks git for (G2-2): no context lines,
    one hunk per separated edit, a count of 1 left out of the header, a pure insertion as `@@ -k,0 +k+1,n @@` and a
    pure removal as `@@ -k,n +k-1,0 @@`, unless the case says it is the context-line variant.
    - `packages/core/test/config-change-fixtures.test.ts`: each of the five `info` edits and the five `warn` edits of
      the SPEC through `check()`, every report validated with `expectValidReport`. A helper in the test builds the
      unified diff of a base and a head copy that differ in one contiguous block (common prefix and suffix, one hunk
      with no context lines, in the `--unified=0` form above), so the diff always agrees with the copies and has the
      shape the adapters produce. The helper is used only for edits that are one contiguous block, which every fixture
      edit of the table is; a test with edits in two places of one file writes its diff text itself (the readers test
      below). Config cases pass `configSource: "merge-base"`, `configCopies`, and the base settings (threshold 80, the
      base exclusions, mode `warn`). Workflow cases pass `testSources` with both copies. Each `warn` case sits beside
      an `info` control in the same `it`.
    - `packages/core/test/config-change-readers.test.ts`: unit cases of `readWorkflowLayout` (each refusal of the list
      above gives null, beside a readable control; the locations of W's lines; `steps:` with dashes at its own column;
      a `run: |` block; the three pharn-ci spellings and a non-match), `copiesMatchDiff` (agreeing copies; a wrong
      removed line; a wrong added line; a changed unchanged line; CR LF copies), `configOnlyTightens` (each tightening,
      each loosening, a setting only one copy carries, an unknown key) and the level rule's catch (a fact object whose
      reader throws gives `false`).
    - **Two-hunk case (G1-6, written per G2-2)**, in `config-change-readers.test.ts`. Workflow W with two separated
      edits: `timeout-minutes: 30` replaced by `timeout-minutes: 20` on job `lint`, and `node-version: 22` replaced by
      `node-version: 24` in the setup step of job `test`. The diff text is written in the test in the `--unified=0`
      form, two `@@ -k +k @@` headers, each followed by one `-` and one `+` line and no context line, and parsed with
      `parseUnifiedDiff` from `packages/core/src/diff/unified.ts`. The case asserts the parsed entry has two hunks (so
      it cannot pass on one); `copiesMatchDiff` is true for W's two copies; each changed line is placed in its own
      location (the first hunk's lines at a `job` location of `lint`, the second hunk's in the setup step of `test`);
      and `workflowEditIsHarmless` is true for this pair of allowed edits. In the same `--unified=0` form: a second
      variant keeps the first hunk and makes the second hunk's edit a guarded line, `threshold: 80` replaced by
      `threshold: 10` in the pharn-ci step of job `test`, and asserts `workflowEditIsHarmless` is false; a third variant
      gives copies whose line at the second hunk's number differs from the diff's text and asserts `copiesMatchDiff` is
      false. A fourth, context-line variant writes the first case's two edits with three lines of context each (two
      `@@ -k,n +k,n @@` headers whose context does not overlap) and asserts the same two-hunk parse and the same `true`
      results, so both forms are read the same way.
    - `packages/node-io/test/config-copies.test.ts`: `loadConfigInUse` returns `configCopies` on the merge-base branch
      with a head file, and none with no head file, for an added config, for an unreadable base copy and with no diff.
12. **Docs.**
    - `docs/output.md`: rewrite the one line of the `CONFIG_CHANGED_IN_DIFF` row, under 400 characters, naming `info`,
      `warn` and `error`, for example: "The change edits the pharn-ci config in use or a workflow under
      `.github/workflows/`; it says the config at the merge base was used. `info` when every edit only tightens the
      config or is one `docs/LIMITS.md` lists as read and harmless, else `warn`; `error` when the merge-base copy could
      not be read under a threshold or in `test-integrity: block`". No anchor link (the docs-links test reads links).
    - `docs/LIMITS.md`: in the bullet "A PR controls the inputs that grade it", replace the sentence that begins
      "`CONFIG_CHANGED_IN_DIFF` is a warning, never a `fail`" so that the words "is a warning, never a `fail`" are gone
      and the `error` case and `CONFIG_BASE_UNREADABLE` stay stated. Add one new bullet right after it, "**When
      `CONFIG_CHANGED_IN_DIFF` is a note (`info`).**", wrapped like the file (lines well under 400 characters). It
      states, in this order:
      1. the config rule (the three tightenings, merge-base copy, both copies parse, modified in place, copies that
         agree with the diff) and the workflow rule's four conditions;
      2. each thing `info` does not look into: what a step outside the test steps and the pharn-ci step runs, **in any
         job, the test-running job included** — said outright, with the two cases of G1-1: a step added between the
         test step and the pharn-ci step that overwrites the coverage file, and a changed `ref:` on that job's checkout
         step, each of which can reach `info` with the verdict `pass`; then a secret such a step references, links
         between jobs (`needs:`, an artifact, a cache), a reusable workflow in another file, a trigger the workflow
         already has, a test command in a multi-line `run:` block, `npm test -- --coverage` and any other appended word
         outside the seven report flags, a test command TI11 does not recognise, a pharn-ci step under another
         repository name, and that the CLI without `--base` can still give `info` for a workflow edit while its config
         edit stays `warn`;
      3. that the message still names every file and asks for review;
      4. **the fail-closed conditions (G1-3, G2-3)**: one sentence saying the report does not say which condition kept
         the message at `warn`, then the list of "The fail-closed list for the docs" above, so a maintainer whose honest
         edit still warns can check each one. Its layout part opens with the sentence that the shapes named are
         examples and that any layout the reader does not follow keeps `warn`, then names every refusal that section
         lists. Nothing is added to the list that the code does not check, and nothing it lists is dropped.
    - `docs/THREAT-MODEL.md`: a new row `A12` after `A11`, one table line under 400 characters: the workflow and
      config copies core re-reads to set the level; the threat (a crafted copy hangs the job or reads as harmless to
      turn the warning into a note); the mitigation (linear, fail-closed readers, copies checked against the diff, never
      throws, the message stays with its text); a few words saying it narrows E1's flag on this message (G2-1), for
      example "narrows E1: the flag is a note in the cases of `docs/LIMITS.md`"; "Residual: 49"; status "Enforced
      today". If those words would take the line to 400 characters or more, they move to residual 49 alone and the row
      keeps "Residual: 49". A new residual `49.` after residual 48, at the end of section 3, wrapped prose: a pull
      request can turn `CONFIG_CHANGED_IN_DIFF` into a note by editing a part of a workflow the rule does not read,
      which `docs/LIMITS.md` lists. It names outright the most direct case (G1-1): a step added to the test-running job
      between the test step and the pharn-ci step that overwrites the coverage file the pharn-ci step reads, and a
      changed `ref:` on that job's checkout step, which move the verdict from `warn` to `pass` when no TI10, TI11 or
      TI14 finding is raised. It says this is the owner's decision (CORE-415), that the message still names the file at
      `info`, and that the diff-coverage gate itself still reads the coverage file it is given. **It then says outright
      that it narrows row E1 (G2-1):** E1 counts the flag on an edit of the config in use or a workflow as a mitigation
      and calls the message a warning except when the merge-base copy cannot be read; since CORE-415 the message is a
      note (`info`) in the cases `docs/LIMITS.md` lists, so E1's flag is weaker there, and E1's own line is left as it
      is because it is longer than 400 characters. The row E1 is not edited.
    - `CHANGELOG.md`: one entry under `### Changed` of **Unreleased**, wrapped like its neighbours, containing
      `CONFIG_CHANGED_IN_DIFF`, `info` and `CORE-415`: the message is now a note (`info`) for a config edit that only
      tightens (a threshold raised, exclusions removed, the mode moved toward `block`) and for a workflow edit outside
      `on:`, `permissions:`, the pharn-ci step and the test steps, or one that only appends report flags to the test
      command, with no TI10, TI11 or TI14 finding; every other case keeps its level; no new code or field.
    - **Pull request description (G2-1; written at the ship stage, not a file of this plan).** It names the stale
      sentence of row E1 in `docs/THREAT-MODEL.md` (the message called a warning except for the unreadable merge-base
      case) as a follow-up: E1 is not edited here because its line is over 400 characters, and residual 49 says it
      narrows that sentence.
13. **Build and check.** `pnpm build` (refreshes `packages/action/dist/index.js`), `pnpm lint`, the full `pnpm test`.
    Check that every line this change adds or removes, in every file, is under 400 characters (`git diff` added and
    removed lines measured, `packages/action/dist/index.js` included).

### Fixture table (`fixtures/config-changed-info/`)

| File                               | Content                                                                            |
| ---------------------------------- | ---------------------------------------------------------------------------------- |
| `README.txt`                       | What the fixtures are and which test reads them                                    |
| `coverage.info`                    | One lcov record for `src/a.ts`                                                     |
| `files.txt`                        | The tracked files: `src/a.ts`, `.pharn/ci.yml`, `.github/workflows/ci.yml`         |
| `config/base.yml`                  | Config C of the SPEC's Data                                                        |
| `config/threshold-raised.yml`      | C with `threshold: 90` (`info`)                                                    |
| `config/exclusion-removed.yml`     | C without the `src/legacy/**` entry (`info`)                                       |
| `config/mode-block.yml`            | C with `test_integrity.mode: block` (`info`)                                       |
| `config/threshold-lowered.yml`     | C with `threshold: 70` (a loosening, `warn`)                                       |
| `workflow/w.yml`                   | Workflow W of the SPEC's Data                                                      |
| `workflow/w-node-24.yml`           | W with `node-version: 24` (`info`)                                                 |
| `workflow/w-coverage.yml`          | W with `- run: npx vitest run --coverage` (`info`)                                 |
| `workflow/w-threshold-10.yml`      | W with the pharn-ci input `threshold: 10` (`warn`)                                 |
| `workflow/w-contents-write.yml`    | W with the top-level `contents: write` (`warn`)                                    |
| `workflow/w-push-trigger.yml`      | W with `push:` added under `on:` (`warn`)                                          |
| `workflow/w-coverage-exclude.yml`  | W with `- run: npx vitest run --coverage.exclude=src/**` (`warn`)                  |

Each fixture edit is one contiguous block against `workflow/w.yml` or `config/base.yml`, so the one-hunk,
zero-context helper of the fixtures test fits all of them.

## Files

- `packages/core/src/configChange/level.ts` — new: `ConfigChangeFacts` and `configChangeIsInfo`, which combines the config rule and the workflow rule over every path the message names and returns false on any exception.
- `packages/core/src/configChange/diffCopies.ts` — new: `modifiedInPlace` and `copiesMatchDiff`, the in-place entry and the agreement of the copies with the diff, across every hunk, with or without context lines.
- `packages/core/src/configChange/configTightening.ts` — new: `configOnlyTightens`, which parses both copies with `parseConfig` and accepts only the three tightenings.
- `packages/core/src/configChange/workflowLayout.ts` — new: `readWorkflowLayout`, the linear, fail-closed reader of a workflow's line locations, jobs and steps, behind `readWorkflowFilters`'s refusals.
- `packages/core/src/configChange/workflowEdit.ts` — new: `workflowEditIsHarmless`, the location rules for each changed workflow line and the flag-append pair.
- `packages/core/src/check.ts` — `CheckInput.configCopies`, and `configChangeInfo` computed and passed to `buildReport`.
- `packages/core/src/report.ts` — `BuildReportInput.configChangeInfo`, and the `info` level for `CONFIG_CHANGED_IN_DIFF`.
- `packages/core/src/signals/ti11SameRun.ts` — export `isReportFlag` and add `isPlainToken` over the existing pattern; TI11 behaviour does not change.
- `packages/core/src/signals/ti11InPlace.ts` — add `isBlockScalarHeader` over the existing pattern, used by `oneLineRunCommand`; TI11 behaviour does not change.
- `packages/core/src/testIntegrityMode.ts` — add `isStricterMode` over the existing strictness order.
- `packages/node-io/src/configFile.ts` — `ConfigInUse.configCopies` on the merge-base branch of `loadConfigInUse`.
- `packages/cli/src/main.ts` — passes `configCopies` to `check()`.
- `packages/action/src/run.ts` — passes `configCopies` to `check()`.
- `packages/action/dist/index.js` — the bundle, refreshed by `pnpm build` (AGENTS.md rule 7).
- `packages/core/test/config-change-fixtures.test.ts` — new: the five `info` and five `warn` fixture edits through `check()`, each `warn` beside an `info` control, with a one-hunk diff helper in the `--unified=0` form used only for single-block edits.
- `packages/core/test/config-change-readers.test.ts` — new: unit cases of `readWorkflowLayout`, `copiesMatchDiff`, `configOnlyTightens` and the level rule's catch, and the two-hunk workflow diff case in the `--unified=0` form (with its guarded-line and disagreeing-copy variants and a context-line variant), parsed by `parseUnifiedDiff`.
- `packages/node-io/test/config-copies.test.ts` — new: `loadConfigInUse` returns `configCopies` only on the merge-base branch with a head file.
- `fixtures/config-changed-info/README.txt` — describes the fixtures.
- `fixtures/config-changed-info/coverage.info` — coverage of `src/a.ts`.
- `fixtures/config-changed-info/files.txt` — the tracked files.
- `fixtures/config-changed-info/config/base.yml` — config C.
- `fixtures/config-changed-info/config/threshold-raised.yml` — the `info` threshold raise.
- `fixtures/config-changed-info/config/exclusion-removed.yml` — the `info` exclusion removal.
- `fixtures/config-changed-info/config/mode-block.yml` — the `info` move of the mode from `warn` to `block`.
- `fixtures/config-changed-info/config/threshold-lowered.yml` — the loosening edit that stays at `warn`.
- `fixtures/config-changed-info/workflow/w.yml` — workflow W.
- `fixtures/config-changed-info/workflow/w-node-24.yml` — the `info` `node-version` bump.
- `fixtures/config-changed-info/workflow/w-coverage.yml` — the `info` report flag added to the test command.
- `fixtures/config-changed-info/workflow/w-threshold-10.yml` — the changed input of the pharn-ci step, which stays at `warn`.
- `fixtures/config-changed-info/workflow/w-contents-write.yml` — the changed `permissions`, which stay at `warn`.
- `fixtures/config-changed-info/workflow/w-push-trigger.yml` — the changed trigger, which stays at `warn`.
- `fixtures/config-changed-info/workflow/w-coverage-exclude.yml` — `--coverage.exclude` added to the test command, which stays at `warn`.
- `docs/output.md` — the level note in the `CONFIG_CHANGED_IN_DIFF` row: `info`, `warn` and `error`, one line under 400 characters.
- `docs/LIMITS.md` — the sentence on the message's level rewritten, and a new bullet on when it is `info`, what `info` does not look into (the test job's own non-test steps named outright) and the fail-closed conditions, whose layout shapes are named as examples, every refusal of the reader listed.
- `docs/THREAT-MODEL.md` — the new row A12 and the new residual 49, which names the coverage-overwrite step and the checkout `ref:` case and says it narrows row E1's sentence on this message.
- `CHANGELOG.md` — the Unreleased `### Changed` entry, with `CORE-415`.

### Explicitly not touched

- `schema/report.v2.json` — no new field, code or level; its `code` description states no level.
- `schema/report.v1.json` — the earlier report version.
- `packages/core/src/fix/table.ts` — the fix hint stays as it is.
- `packages/core/src/config.ts` — `parseConfig` is reused, not changed; no second config parser.
- `packages/core/src/gateInputs.ts` — `changedConfigPaths`, `configRepoPath` and `ConfigSource` are reused.
- `packages/core/src/inputs.ts` — `gitDiffArgs` keeps `--unified=0`; the tests write diffs in that form.
- `packages/core/src/diff/unified.ts` — `parseUnifiedDiff` is called by the readers test; the diff parser does not change.
- `packages/core/src/signals/signalFiles.ts` — `isWorkflowFile` is reused; the cut lists come from `check()`.
- `packages/core/src/signals/vendoredFiles.ts` — `check()` compares `signalDiff` with `parsedDiff`.
- `packages/core/src/signals/yamlLines.ts` — the line helpers are reused.
- `packages/core/src/signals/workflowFilters.ts` — `readWorkflowFilters` is called as the layout reader's refusal precondition; its behaviour does not change.
- `packages/core/src/signals/ti11.ts` — `runsTestCommand` is reused; TI11's rules do not change.
- `packages/core/src/signals/ti10.ts` — the rules and severities of TI10 do not change.
- `packages/core/src/signals/ti14.ts` — the rules and severities of TI14 do not change.
- `packages/core/src/policy/selfmod/workflows.ts` — P09, P11 and P13 do not change and are not called.
- `packages/core/src/acceptLabel.ts` — the accept label and its hint (CORE-414) are out of scope.
- `packages/node-io/src/gatherSources.ts` — the workflow copies are already gathered for TI11; no new read.
- `packages/core/src/workflowSources.ts` — the selection of the workflow copies does not change.
- `packages/cli/test/ac-config-changed.test.ts` — its Action case keeps `warn` through `copiesMatchDiff`.
- `packages/cli/test/ac-config-at-merge-base-table.test.ts` — no cell is a tightening edit with agreeing copies.
- `packages/cli/test/ac-config-at-merge-base-fixtures.test.ts` — its AC-4 asserts no level and fails on the threshold either way.
- `packages/core/test/ac-ti1411-modes.test.ts` — no copies and TI11/TI14 signals in the run.
- `packages/core/test/ac-test-files-deleted-render.test.ts` — names the code only in a comment.
- `packages/core/test/ac-fix-hints-mapping.test.ts` — maps the code to its fix kind; no level.
- `packages/core/test/ac-config-base-unreadable-docs.test.ts` — asserts the table row exists; no level.
- `fixtures/policy-rules/p11/render/report.json` — a static report, not produced by `check()`; keeps `warn`.
- `fixtures/policy-rules/p11/render/report.md` — its rendering.
- `docs/config.md` — the SPEC does not name it.
- `.github/workflows/ci.yml` — none of this repository's own workflow files is edited.
- `.agents/skills/` — re-pinned at a release.

## Acceptance mapping

- AC-1 → the config rule: merge-base copy, both copies given and agreeing with the diff, both parse, and each of the
  three edits (and all three together) is a tightening; a comment-only edit leaves every setting equal. No TI14 fires on
  a raise, a removal or a mode raise. Level `info`, text unchanged (it still says the merge-base copy was used), verdict
  `pass` (nothing else above `info`).
- AC-2 → change 1 is a removal only (`info`); changes 2 to 4 loosen a tightening key; changes 5 and 6 differ in a key
  outside the three (`coverage.file`, `setup.require`), which the structural comparison refuses: `warn`.
- AC-3 → setting 1 `info`; 2 `parseConfig` throws on `extra`; 3 no head copy; 4 `configSource: "absent"`; 5 and 6
  `configSource: "unreadable"`, which the config rule refuses and which keeps today's `warn` (no threshold, mode warn)
  and `error` (threshold 80), the latter chosen before the new check.
- AC-4 → node-io returns `configCopies` on the merge-base branch, and the CLI with `--base` and the Action with a local
  diff pass them; the workflow copies come through `gatherSources`, and the diff is git's `--unified=0` output, which
  `copiesMatchDiff` and `inPlacePairs` read by line number. H1 has a tightening config edit and an `info` workflow
  edit, so the one message names both and is `info`. H2 through the compare API has unavailable test sources: `warn`.
- AC-5 → each changed line is in a step that neither runs tests nor uses pharn-ci (changes 1, 2, 4) or a job line of
  the unguarded job `lint` (change 3); no TI signal; `info` and `pass` in both modes.
- AC-6 → each change is a flag-append pair whose extra tokens all pass `isReportFlag`; TI11 excuses each as the same
  test run; `info`, `pass` in mode `block`.
- AC-7 → change 1 is a flag-append pair (`info`); the nine others fail the pair test (a token not plain, not a report
  flag, an empty value, a changed launcher, `--`), and the `env:` key is a line of the test step that is not its run
  line: `warn`.
- AC-8 → change 1 `info`; changes 2 to 4 `guarded`; 5 to 7 and 10 lines of a pharn-ci step (`uses: ./` included);
  8 a job line of the guarded job `test`; 9 a workflow line in a guarded workflow: `warn`.
- AC-9 → the first has no signal (`info`); the second has a TI11 signal (`continue-on-error`) and the third a TI10
  signal, which fail the whole-run precondition: `warn`.
- AC-10 → case 1 `info`; 2 no `testSources`; 3 base side unavailable; 4 head copy in `dropped`; 5 mode `off`; 6 added;
  7 renamed (not in place); 8 not a workflow file: `warn`.
- AC-11 → the message is `info` only when every named path meets its rule: change 1 both `info`; change 2 the workflow
  edit is `guarded`; change 3 the config edit loosens; change 4 the second workflow's edit is `guarded`: `warn`.
- AC-12 → step 12: the one `docs/output.md` row line under 400 characters naming `info`, `warn` and `error`; the
  `### Changed` entry under **Unreleased** with `CONFIG_CHANGED_IN_DIFF`, `info` and `CORE-415`; the `docs/LIMITS.md`
  passage with `CONFIG_CHANGED_IN_DIFF` and `info`, without "is a warning, never a `fail`" (the new bullet and its
  fail-closed list must not quote those words either).

## Risks & open questions

- **Open question for the supervisor (G1-1): does the owner's decision reach the test job's own non-test steps?** The
  SPEC says yes ("in any job", AC-5 changes 1 and 2 in job `test`), and this plan follows it without narrowing. The
  cost is that a step added to the test job that overwrites the coverage file before the pharn-ci step reads it, or a
  changed checkout `ref:` in that job, moves the verdict from `warn` to `pass` (the message stays, at `info`). The docs
  now name this outright. If the owner meant otherwise, that is a SPEC change through `/pharn-spec`, not a build
  change; this stage cannot ask it.
- **Row E1 of `docs/THREAT-MODEL.md` keeps a stale sentence (G2-1).** The SPEC forbids editing E1 (3,824 characters),
  so after this build E1 still calls the message a warning except for the unreadable merge-base case. Residual 49 (and
  A12, if the words fit) says it narrows that sentence, and the pull request names it as a follow-up. A later change
  that may edit long lines can fix E1 itself.
- **The layout reader is the largest part, and its fail-closed list is model work (advisory).** A shape it reads
  wrongly could place a line in the wrong job or step. The design keeps every uncertain shape at null (`warn`), runs
  `readWorkflowFilters` first, and checks the copies against the diff, but the readers test (step 11) is what shows the
  list holds; nothing on the floor checks it.
- **The LIMITS fail-closed list must match the code (G1-3, G2-3).** It is written from this plan's conditions and
  names the layout shapes as examples; if the build drops or adds a condition, the list must follow in the same change.
  Nothing on the floor compares the two.
- **Zero-context diffs in the tests (G2-2).** The tests hand-write diff text in the `--unified=0` form; a header written
  wrong would test a shape git never produces. The two-hunk case asserts the parsed hunk count, and AC-4 runs real git
  through the CLI and the Action, which is where the production form is shown end to end.
- **The owner's non-goals are a real loss of visibility, by decision.** A step added to an unguarded job, a new secret
  in a non-test step, a job that `needs:` a guarded job, and the split layout across a reusable workflow file (the
  earlier run's open G3-1) can reach `info`. The SPEC lists them as not read and `docs/LIMITS.md` names them; a
  narrower rule is a later ticket.
- **CLI without `--base` and workflow edits.** The CLI defaults the base to `origin/main` and reads the workflow
  copies from committed objects, so a workflow edit can be `info` there while a config edit stays `warn`. The SPEC does
  not forbid it; the plan documents it rather than add a field to block it (P7). The reviewer may decide otherwise.
- **The head config comes from the working tree.** In the CLI a dirty working-tree config that differs from the
  committed head fails `copiesMatchDiff` and keeps `warn`; that is the fail-closed direction.
- **Existing-test audit is by reading, not by running.** The build runs the full suite; a moved existing test stops the
  build for a re-plan (it is not in scope), never a silent edit.
- **The AC tests must give copies that agree with their diff.** Real adapters always do. The AC test writer builds each
  diff from the two copies (or writes copies whose changed lines match the diff's line numbers and text exactly);
  copies that disagree keep `warn` by design. AC-TESTS.md says so in each target.
- **docs/config.md** describes the merge-base config read and the message; the SPEC does not name it, so it is not
  edited. A reviewer may want one sentence there later.
