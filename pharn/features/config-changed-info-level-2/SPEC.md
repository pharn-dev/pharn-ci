---
spec_id: config-changed-info-level-2
state: Approved
spec_content_hash: "024619b77c0c54df2c4aa942a910174bc2be1eebeec5681279572db8d8c9507b"
spec_template: pharn-default@sha256:0ac964d307ef33dc333d1eae764877b6ea5ae4006fe3fcad4dc54ed58a0478a4
approved_by: model
---

## Intent

Linear CORE-415 (N2.4, epic CORE-401, "an honest change does not block"). pharn-ci adds the message
`CONFIG_CHANGED_IN_DIFF` at level `warn` to every pull request that touches the pharn-ci config in use or a file in
the workflows folder, and a `warn` message lifts the verdict from `pass` to `warn`. Checked on today's tree in this
stage: a change that only raises the coverage threshold, only bumps `node-version` or only adds `--coverage` to the
test command gets the verdict `warn` and nothing else above `info`.

A maintainer and the reviewer of an agent's pull request read the verdict first. A warning on every harmless edit of
a CI file carries no information, so the edits that matter are read past: changed `permissions`, a changed trigger,
a changed input of the pharn-ci step, a looser config. They want the message kept as a note at `info` for the edits
the owner's decisions name as harmless, and kept at `warn` for the rest.

The message code is stable API. The code, the text and the conditions under which the message appears stay. Only
its level changes, and only in the cases this SPEC names. The rules below are the owner's final decisions for
CORE-415. This SPEC carries each of them. Where a rule had to be read one way or another, the reading taken is a
line under Assumptions.

## Scope

**In scope:**

- The config rule: the level of `CONFIG_CHANGED_IN_DIFF` for an edit of the pharn-ci config in use (`.pharn/ci.yml`,
  or the file the `config` input or `--config` names). It is `info` when the change modifies the config in place, the
  check ran with the copy at the merge base, that copy and the copy the change leaves both parse, and every setting
  that differs between the two only tightens. A tightening is exactly one of: `coverage.threshold` raised, entries of
  `coverage.exclude` removed with none added, `test_integrity.mode` moved toward `block`. A loosened setting, any
  other setting that differs, a copy that does not parse (an unknown key included), a copy the check was not given, a
  config the change adds, deletes or renames, and a merge-base copy that cannot be read keep today's level.
- The workflow rule: the level of the message for an edit of a workflow file. It is `info` only when all four hold,
  and today's level otherwise:
  - the report holds no TI10, TI11 or TI14 finding;
  - no changed line is under `on:` or under a `permissions:` key, and none is inside a step that uses the pharn-ci
    action (its `uses:` line and its inputs);
  - every changed line inside a step that runs tests is that step's test command, replaced in place by the same
    command followed by flags of TI11's exact report-flag list (`--coverage`, `--coverage.reporter=<x>`, `--cov`,
    `--cov=<x>`, `--cov-report=<x>`, `--junitxml=<x>`, `--reporter=<x>`; matched whole, never by prefix), and every
    other changed line is outside the test-running steps and jobs (the `node-version` of a setup step, for example);
  - the workflow's text at the merge base and at the head was read.
- Where a changed line sits decides "outside the test-running steps and jobs". A line inside a step that neither runs
  tests nor uses the pharn-ci action is outside, in any job: an input of a setup step, an install command, an added
  step. A line that is in no step is outside only when its job has no step that runs tests and no pharn-ci step, or,
  for a workflow-level key other than `on:` and `permissions:`, when the workflow has no such job.
- One message names every changed file, as today. It is `info` only when every file it names meets its rule.
- The CLI with `--base` and the Action with a local diff give the check what the two rules read.
- Fixtures under `fixtures/` for both sides. At `info`: a threshold raised, an exclusion removed, the mode moved from
  `warn` to `block`, a `node-version` bump, a report flag added to the test command. Still at `warn`: a changed input
  of the pharn-ci step, changed `permissions`, a changed trigger, a loosening config edit, `--coverage.exclude` added
  to the test command.
- Documents: the level note of the code's row in the code table of `docs/output.md`, a line under `### Changed` in
  the **Unreleased** section of `CHANGELOG.md`, the passage of `docs/LIMITS.md` on this message, and the committed
  `packages/action/dist`.

**Out of scope (non-goals):**

- A new message code, a new report field, a new schema version, or a change of the message's text or of its fix hint.
- The `error` level the message has when the merge-base copy of the config cannot be read under a threshold or in
  mode `block`, and the `CONFIG_BASE_UNREADABLE` message. Both stay as they are.
- The rules and severities of TI10, TI11 and TI14, and of the org-policy rules that judge config and workflow edits
  (P09, P11, P13).
- The accept label and its hint (CORE-414).
- More kinds of tightening than the three named. An edit of `setup.*`, `dependencies.*`, `coverage.file`,
  `coverage.format` or `coverage.root`, and a setting that only one copy carries, keep `warn`.
- Guarding more of a workflow than the four conditions name. What a step outside the test steps and the pharn-ci step
  runs, a secret it references, a link between jobs (`needs:`, an artifact, a cache), a reusable workflow in another
  file and a trigger the workflow already has are not read. An edit there is `info` by the owner's decision. The
  message still names the file and still asks the reader to review it, and `docs/LIMITS.md` names each of these as
  not read. A narrower rule is a later ticket, not a change to this increment.
- Reading workflow text in test-integrity mode `off` or for a diff from the compare API.
- An existing line longer than 400 characters in any document (row E1 of `docs/THREAT-MODEL.md`, the `code`
  description of `schema/report.v1.json`). Such a line is not edited here.
- The pinned skills under `.agents/skills/`, which are re-pinned at a release.
- Any edit of this repository's own workflow files.

## Scenarios

- A maintainer raises `coverage.threshold` from 80 to 90 in `.pharn/ci.yml`. The check runs with the merge-base copy,
  as today. The comment still says that the config changed and that the edit applies after merge, now as a note, and
  the verdict is `pass`.
- A developer bumps `node-version` in the setup step of the CI workflow, or adds
  `--coverage --coverage.reporter=lcov` to the test command. The verdict is `pass`, with the note that a workflow
  changed.
- An agent's pull request changes `permissions`, adds a trigger, lowers the `threshold` input of the pharn-ci step or
  adds `--coverage.exclude` to the test command. The message stays at `warn`, as today. So does the later pull
  request that adds the pharn-ci step to a workflow, because its lines are inside a pharn-ci step.

## Acceptance Criteria

- **AC-1** Given config C at the merge base and five changes that each edit only C's file, (1) raising
  `coverage.threshold` from 80 to 90, (2) removing the `src/legacy/**` entry of `coverage.exclude`, (3) changing
  `test_integrity.mode` from `warn` to `block`, (4) making all three edits, and (5) only adding a comment line When
  `check()` runs on each with the settings of the merge-base copy in use and both copies of the config supplied Then
  each report is valid against `schema/report.v2.json`, holds no `TI14` signal, holds exactly one
  `CONFIG_CHANGED_IN_DIFF` message, whose level is `info` and whose text says the config was used as it is at the
  merge base, and has the verdict `pass`
  - verify: integration
- **AC-2** Given config C at the merge base and six changes that each edit only C's file: (1) only removing the
  `src/legacy/**` exclusion, and removing it together with one more edit, which is (2) lowering `coverage.threshold`
  from 80 to 70, (3) adding the exclusion `src/**`, (4) changing `test_integrity.mode` from `warn` to `off`,
  (5) changing `coverage.file` to `coverage/other.info`, or (6) adding `setup.require: true` When `check()` runs on
  each with the settings of the merge-base copy in use and both copies of the config supplied Then the
  `CONFIG_CHANGED_IN_DIFF` message of report 1 has the level `info`, and each of the other five reports holds exactly
  one such message, at level `warn`, and has the verdict `warn`
  - verify: integration
- **AC-3** Given config C and six settings: (1) the change only raises `coverage.threshold` from 80 to 90, with the
  merge-base copy in use and both copies supplied; (2) as 1, with a head copy that also holds the top-level key
  `extra: 1`, so it does not parse; (3) as 1, with no head copy supplied; (4) the merge base holds no config and the
  change adds C, with its head copy supplied; (5) the change of 1 where the merge-base copy could not be read, with
  no threshold in force and mode `warn`; (6) as 5, with a threshold of 80 in force When `check()` runs on each Then
  the `CONFIG_CHANGED_IN_DIFF` message has the level `info` in setting 1, `warn` in settings 2, 3, 4 and 5, and
  `error` in setting 6
  - verify: integration
- **AC-4** Given a repository whose merge base holds config C and workflow W, a head H1 that raises
  `coverage.threshold` to 90 in C and replaces `node-version: 22` by `node-version: 24` in W, and a head H2 that only
  makes that edit of W When `pharn-ci check --base main --format json` runs on H1, when the Action runs on H1 with a
  local diff, and when the Action runs on H2 with a diff from the compare API Then each of the first two reports is
  valid against `schema/report.v2.json` and holds exactly one `CONFIG_CHANGED_IN_DIFF` message, which names both
  changed files and has the level `info`, and the message of the third report has the level `warn`
  - verify: integration
- **AC-5** Given workflow W with its copies supplied and four changes, (1) replacing `node-version: 22` by
  `node-version: 24` in the setup step of job `test`, (2) replacing `- run: npm ci` by
  `- run: npm ci --ignore-scripts` in job `test`, (3) replacing `timeout-minutes: 30` by `timeout-minutes: 20` on job
  `lint`, and (4) adding the step `- run: npx tsc --noEmit` to job `lint` When `check()` runs on each in mode `warn`
  and in mode `block` Then each report is valid against `schema/report.v2.json`, holds no test-integrity signal,
  holds exactly one `CONFIG_CHANGED_IN_DIFF` message, at level `info`, whose text names W's path, and has the verdict
  `pass`
  - verify: integration
- **AC-6** Given workflows W and P with their copies supplied and eight changes that each replace the test command
  in place by the same command followed by flags, for W `--coverage`, `--coverage.reporter=lcov`, `--reporter=junit`
  and `--coverage --coverage.reporter=lcov`, and for P `--cov`, `--cov=src`, `--cov-report=xml` and
  `--junitxml=out.xml` When `check()` runs on each in mode `block` Then each report holds no `TI11` signal, holds
  exactly one `CONFIG_CHANGED_IN_DIFF` message, at level `info`, and has the verdict `pass`
  - verify: integration
- **AC-7** Given workflows W, P and N with their copies supplied and eleven changes: the first replaces W's test
  command in place by the same command followed by `--coverage`; nine more each replace the test command in place
  by another line, which is, for W, the same command followed by `--coverage.exclude=src/**`, the same command
  followed by `--coverage.provider=v8`, the same command followed by `--coverage.reporter=` with an empty value, the
  same command followed by `-t smoke`, or the command `pnpm exec vitest run --coverage`, for P, the same command
  followed by `--cov-branch`, the same command followed by `--cov-fail-under=0`, or the same command followed by
  `-v`, and for N, the command `npm test -- --coverage`; and the last adds an `env:` key with one variable to W's
  test step When `check()` runs on each in mode `warn` Then the `CONFIG_CHANGED_IN_DIFF` message of the first report
  has the level `info`, and each of the other ten reports holds exactly one such message, at level `warn`, and has
  the verdict `warn`
  - verify: integration
- **AC-8** Given workflows W and L with their copies supplied and ten changes: for W, (1) only replacing
  `node-version: 22` by `node-version: 24`, (2) replacing the top-level `contents: read` by `contents: write`,
  (3) adding a `permissions:` key with `contents: read` to job `lint`, (4) adding `push:` under `on:`, (5) replacing
  the `threshold: 80` input of the pharn-ci step by `threshold: 10`, (6) replacing `pharn-dev/pharn-ci@v0.12.0` by
  `pharn-dev/pharn-ci@v0.13.0`, (7) removing the `coverage-file` input line of the pharn-ci step, (8) replacing
  `timeout-minutes: 30` by `timeout-minutes: 20` on job `test`, and (9) adding a workflow-level `env:` key with one
  variable; and for L, (10) replacing the `threshold: 80` input of its `uses: ./` step by `threshold: 90` When
  `check()` runs on each in mode `warn` Then the `CONFIG_CHANGED_IN_DIFF` message of report 1 has the level `info`,
  and each of the other nine reports holds exactly one such message, at level `warn`, and has the verdict `warn`
  - verify: integration
- **AC-9** Given workflow W with its copies supplied and three changes: the first only replaces `node-version: 22`
  by `node-version: 24`; the second makes that edit and adds `continue-on-error: true` to the `npx biome check .`
  step of job `lint`; the third makes that edit and changes the `test` script of the root `package.json` from
  `vitest run` to `vitest run || true`, with both copies of `package.json` supplied When `check()` runs on each in
  mode `warn` Then the first report holds no test-integrity signal and its `CONFIG_CHANGED_IN_DIFF` message has the
  level `info`, the second holds a `TI11` signal and the message at level `warn`, and the third holds a `TI10`
  signal and the message at level `warn`
  - verify: integration
- **AC-10** Given workflow W and eight cases: (1) W modified by replacing `node-version: 22` by `node-version: 24`,
  with its merge-base and head copies supplied, in mode `warn`; the same change with (2) no copy of any workflow
  supplied, (3) the merge-base side of the supplied sources unavailable, (4) W's head copy dropped as too large, or
  (5) both copies supplied in mode `off`; (6) a workflow file with W's content added, with its head copy supplied;
  (7) W renamed to `build.yml` in the same folder together with the edit of case 1, with both copies supplied;
  (8) one line added to a file `notes.md` in the workflows folder When `check()` runs on each Then the
  `CONFIG_CHANGED_IN_DIFF` message has the level `info` in case 1 and `warn` in cases 2 to 8
  - verify: integration
- **AC-11** Given config C at the merge base, workflow W, and four changes with every copy supplied: (1) raising
  `coverage.threshold` to 90 in C and replacing `node-version: 22` by `node-version: 24` in W; (2) that raise and
  replacing the top-level `contents: read` by `contents: write` in W; (3) adding the exclusion `src/**` to C and the
  `node-version` edit in W; (4) the `node-version` edit in W and `push:` added under `on:` in a second workflow file
  with W's content When `check()` runs on each with the settings of the merge-base copy of C in use, in mode `warn`
  Then each report holds exactly one `CONFIG_CHANGED_IN_DIFF` message, which names both changed files, at level
  `info` with the verdict `pass` for change 1 and at level `warn` for changes 2, 3 and 4
  - verify: integration
- **AC-12** Given the repository's documents at HEAD When they are read Then exactly one line of `docs/output.md` is
  the `CONFIG_CHANGED_IN_DIFF` row of the code table, and that line is shorter than 400 characters and names the
  levels `info`, `warn` and `error`; the part of the **Unreleased** section of `CHANGELOG.md` under its
  `### Changed` heading holds an entry that contains `CONFIG_CHANGED_IN_DIFF`, `info` and `CORE-415`; and
  `docs/LIMITS.md` holds a passage that contains `CONFIG_CHANGED_IN_DIFF` and `info` and no longer holds the words
  that the message "is a warning, never a `fail`"
  - verify: unit

## Constraints

- Message codes are stable API. `CONFIG_CHANGED_IN_DIFF` keeps its code, its text, its fix hint and the conditions
  under which it appears. Only its level changes.
- Outside the cases this SPEC names, the level is the one the message has today. The `error` level for a merge-base
  copy that cannot be read under a threshold or in mode `block`, and `CONFIG_BASE_UNREADABLE`, are unchanged. A
  merge-base copy that does not parse fails the run, as today. The CLI without `--base` and a run with no local diff
  read the config from the working tree, as today, so a config edit there keeps `warn`.
- Fail closed. Whatever the two rules do not read with certainty keeps today's level:
  - a workflow that is added, deleted, renamed, shown as binary or cut by the changed-line cap or the line-length
    cap, and a file in the workflows folder that is not a `.yml` or `.yaml` workflow;
  - a copy that was not read in full: not supplied, dropped, or on a side that is unavailable;
  - a run in which TI10, TI11 and TI14 did not read the whole change: mode `off`, a changed file left out of the
    signals as vendored, a changed file cut by a cap;
  - a workflow layout in which a changed line cannot be placed with certainty: a shape TI11's path-filter reader
    does not follow (a line break other than LF or CR LF, a tab in indentation, an anchor, alias, tag or merge key,
    a second document, a flow collection that does not close), a step or a job written as a flow mapping, and a job
    that calls a reusable workflow (any changed line of it);
  - a test command that is not a one-line `run:` step replaced in place, or that holds a word that is not plain (a
    quote, a shell operator, a glob, `$`).
- The level rule never fails a run. An error while it reads a copy gives today's level.
- The guarded places are the ones the workflow rule names, and no more. The message stays in the report at `info`
  with its text, so the reader is still told which files changed and asked to review them.
- Five edits stay at `warn` and each has a fixture under `fixtures/` that a test reads: a changed input of the
  pharn-ci step, changed `permissions`, a changed trigger, a loosening config edit, and `--coverage.exclude` added to
  the test command. They hold on today's tree, so the criteria assert them beside an `info` case (AC-2, AC-7, AC-8).
  The five `info` edits of the scope have fixtures there too.
- The report-flag list is TI11's own exact list in `packages/core/src/signals/ti11SameRun.ts` (the two bare switches
  and the value prefixes that end in `=`). It is reused, exported if needed, and never typed a second time. A flag
  is matched whole, never by prefix, and a value flag needs at least one character after its `=`.
- The config rule reuses the existing reading of the config and the merge-base copy the check already runs with
  (CORE-95). No second parser of the config is written.
- Where the repository already reads the same thing, the workflow rule reuses it and does not restate it: TI11's
  recogniser of a test command, its in-place pairing of a removed and an added line, and the refusals of its
  workflow reader.
- `packages/core/src` stays pure (AGENTS.md rule 1). The CLI, the Action and `packages/node-io` gather the copies and
  pass them to `check()` as plain data.
- `schema/report.v2.json` is the source of truth (AGENTS.md rule 2), and every report a test builds is validated
  against it with `expectValidReport` (rule 3). Its `code` description states no level, so it does not change.
- AGENTS.md rule 4: no existing test is weakened, skipped or deleted. A report for a change outside the `info` rules
  is the report it is today. An existing test or golden file that pins `warn` for an edit this SPEC puts at `info`
  expects `info` after this change. The plan lists every such file, and every whole-report golden that carries the
  message, in its `## Files` up front, and the pull request explains each one.
- New fixtures live under `fixtures/`. No file under this repository's own workflows folder is edited. Workflow
  paths appear only inside fixtures, inputs of `check()` and temporary repositories.
- Every line the change adds or removes, in any file, is under 400 characters. That includes the committed
  `packages/action/dist`, which `pnpm build` refreshes (AGENTS.md rule 7).
- No new dependency (rule 6) and no new network call (rule 5).
- The text of workflows and configs comes from the pull request. Reading it is linear in its size. If the change
  adds a read or a parse of untrusted input, `docs/THREAT-MODEL.md` gains lines for it in the same pull request.
- `docs/LIMITS.md` names what the `info` level does not look into (the non-goals of the scope, a test command in a
  multi-line `run:` block, `npm test -- --coverage`, a test command TI11 does not recognise), and claims no more
  than the code does. The row in `docs/output.md` stays one table line and leaves the detail to that passage.
- The `CHANGELOG.md` line goes under `### Changed`, a heading the **Unreleased** section already has.
- Delivery rules of this run: no acceptance-test title holds the text `if (` together with the word python. The
  acceptance tests are written with the Write tool and pass `pnpm exec biome check` before the test lock. The full
  `pnpm test` runs before the lock. The branch is rebased onto `origin/main` when the pull request is opened.

## Data

- Config C is `.pharn/ci.yml` with `coverage.file: coverage/lcov.info`, `coverage.threshold: 80`, a
  `coverage.exclude` list of `src/generated/**` and `src/legacy/**`, and `test_integrity.mode: warn`.
- Workflow W is the file `ci.yml` in the workflows folder (`.github/workflows/`). It has `name: CI`, the trigger
  `pull_request` under `on:`, a top-level `permissions:` with `contents: read`, and two jobs. Job `lint` has
  `timeout-minutes: 30` and the steps `actions/checkout@v4` and `- run: npx biome check .`. Job `test` has
  `timeout-minutes: 30` and the steps `actions/checkout@v4`, `actions/setup-node@v4` with the input
  `node-version: 22`, `- run: npm ci`, the one-line test step `- run: npx vitest run`, and a step that uses
  `pharn-dev/pharn-ci@v0.12.0` with the inputs `coverage-file: coverage/lcov.info` and `threshold: 80`.
- Workflow P is W with the test step `- run: pytest`. Workflow N is W with the test step `- run: npm test`.
  Workflow L is W with `uses: ./` in place of `uses: pharn-dev/pharn-ci@v0.12.0`.
- A step that runs tests is a step whose `run:` holds a command TI11's recogniser reads as a test command. A
  pharn-ci step is a step whose `uses:` value, without quotes, names a repository called `pharn-ci` under any owner
  at any ref, compared without case, or a local path that starts with `./`.
- A changed line is a line the diff adds or removes. An added line is placed by the head copy and a removed line by
  the merge-base copy.
- "Replaced in place by the same command followed by flags" means: the step's one-line `run:` line is removed and one
  line is added at its place, and the added command is the removed command, word for word, followed by one or more
  flags of the list and nothing else.
- A change in a criterion edits only the files the criterion names, and the coverage it is checked with meets the
  threshold in use. So its report holds no other message above `info`.
- "Copies supplied" means the text of the file at the merge base and at the head is given to the check, as the CLI
  with `--base` and the Action with a local diff gather it.

## Assumptions

- The Linear ticket was not read in this stage. This SPEC is built from the increment description and the owner's
  decisions file for CORE-415 (five rules and the facts after CORE-412, all carried here). The decisions name "the
  ticket's four edits" as the `info` fixtures without listing them. The `info` criteria are written from rules 1 and
  2 and their examples (a threshold raised, an exclusion removed, mode `warn` to `block`, `node-version`, the seven
  report flags). If the ticket's four edits differ from these, the plan adds them as fixtures under the same rules.
- An earlier run of this feature stopped at its test stage. Its SPEC, plans and grill findings were read as data.
  That run narrowed the workflow rule round after round. This SPEC does not: it states the decisions' four
  conditions as the whole rule, and lists what they leave unread as non-goals that `docs/LIMITS.md` names.
- Checked on today's tree (commit 09a33077) with a probe of `check()`: every change the criteria put at `info`
  gives `CONFIG_CHANGED_IN_DIFF` at `warn`, the verdict `warn`, no TI10, TI11 or TI14 signal and no other message
  above `info`. So each criterion fails before the build, and the verdict `pass` can be reached. The probe also
  showed every `warn` case of AC-7, AC-8 and AC-10 at `warn` today, a `TI11` signal for `continue-on-error: true` on
  the lint step and a `TI10` signal for `vitest run || true` (AC-9), and the `error` level with a threshold when the
  merge-base copy cannot be read (AC-3). `docs/output.md` gives the row's level as `warn` and `error` only, in one
  line of 278 characters, and `CHANGELOG.md` holds no CORE-415 line.
- The decisions list "a severity raised" as a tightening. `.pharn/ci.yml` has no severity key today. Its keys are
  `coverage.*`, `setup.*`, `test_integrity.mode` and `dependencies.*`. So no criterion names one.
- "EVERY changed key only tightens" is read strictly: only the three named kinds are tightenings. An edit of
  `setup.*`, `dependencies.*`, `coverage.file`, `coverage.format` or `coverage.root` keeps `warn`, although the
  config documents a one-way direction for some of them (AC-2, change 6).
- A setting that only one copy carries is not read as a tightening, so adding `coverage.threshold` or
  `test_integrity.mode` where the merge-base copy has none keeps `warn`. A missing `coverage.exclude` list is an
  empty list. This is the least certain reading of the config rule: adding a threshold is an honest edit that stays
  a warning.
- An edit after which no setting differs (a comment, spacing, key order) is `info`: both copies parse and nothing is
  loosened (AC-1, the fifth change).
- "Mode `warn` to `block`" is read as any move toward `block` in the order `off`, `warn`, `block` that the mode rule
  already uses. The config rule does not depend on the test-integrity mode of the run.
- "Base unreadable keeps warn as today" is read as "keeps today's level", which is `error` under a threshold or in
  mode `block` (AC-3, setting 6).
- "Outside any test-running step/job" is read by where the changed line sits, as the scope states it. A line inside
  another step of the job that runs tests (the `node-version` of its setup step, its install command) is outside the
  test-running step and is `info`. A line of that job that is in no step (`timeout-minutes`, `if:`, `strategy`,
  `env`, `runs-on`) is inside a test-running job and keeps `warn` (AC-8, change 8).
- The decisions guard "a step that uses the pharn-ci action". A job-level line of the job that holds that step, and
  a workflow-level key of a workflow that has a test-running job or such a job, are read like a line of a
  test-running job and keep `warn` (AC-8, change 9), because they apply to those steps.
- "Only adds flags" is read as: the same command, then flags of the list. A changed launcher or script name, a flag
  placed before another word, a `--` separator and any other changed line of that step keep `warn`. So
  `npm test -- --coverage` keeps `warn` although TI11 reports nothing for it today (checked with the probe). This is
  the least certain reading of the workflow rule: it is a common honest edit that stays a warning.
- The flag list is the seven-flag list of TI11's in-place rule, as the decisions name it. So `--coverage.provider=v8`,
  `--cov-branch` and `-v` keep `warn` although TI11 reports none of them today (checked with the probe).
- A step with a local `uses: ./` path is read as a pharn-ci step, because a repository can run a vendored copy of
  the action (this repository's own workflow does). Every changed line of a pharn-ci step counts, its `uses:` line
  included.
- "Under `permissions:` or `on:`" covers the top-level keys and a job's `permissions:`, written on one line or as a
  block.
- "Workflow text readable" is read as: the change modifies the workflow in place and both copies were read in full.
- In test-integrity mode `off` no TI10, TI11 or TI14 rule runs, so "no finding" proves nothing and a workflow edit
  keeps `warn` (AC-10, case 5). The adapters gather no workflow copies in that mode today, and this SPEC does not
  ask them to.
- The "no TI10, TI11 or TI14 finding" condition is read over the whole report, for the workflow rule only. A TI14
  finding comes from a loosening edit of the config, which is `warn` by the config rule already, so no criterion
  shows TI14 alone.
- An `info` message does not raise the verdict, as the verdict rule reads levels today. "Verdict unchanged" is read
  as: a report with nothing else above `info` has the verdict `pass`.
- In AC-4 the compare-API run uses a head that edits only the workflow. With a diff from the compare API the Action
  does not read the merge-base copy of an edited config, so the message for a config edit there is `warn` or `error`
  by today's rule, which this SPEC leaves as it is.
- A test runner is present: the root `package.json` has the `test` script `vitest run`. The acceptance tests run
  through `check()`, the CLI or the Action with fakes, at the `unit` and `integration` levels only.
