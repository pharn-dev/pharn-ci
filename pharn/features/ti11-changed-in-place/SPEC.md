---
spec_id: ti11-changed-in-place
state: Approved
spec_content_hash: "1c17a340869ed38934a5f00cdb1ca7f17104935b95eb8dbb6ad530452b02db32"
spec_template: pharn-default@sha256:0ac964d307ef33dc333d1eae764877b6ea5ae4006fe3fcad4dc54ed58a0478a4
approved_by: model
---

## Intent

Linear CORE-412 (N2.1, epic CORE-401, "an honest change does not block"). In test-integrity mode `block`, pharn-ci
fails a pull request that only respells the CI test command. TI11 reports
`A step that runs tests was removed from a workflow.` when `npm test` becomes
`npx vitest run --coverage --coverage.reporter=lcov`. That is the edit the README quick start asks a new user to make,
so the pull request that adopts pharn-ci is blocked by pharn-ci. The same happens when `npm test` becomes
`npm run test:coverage` and when `pytest --cov ...` becomes `python -m pytest --cov ...`. All three were reproduced on
today's tree in this stage.

The cause is the comparison, not the recogniser. A removed test command is excused only by an added command with the
same key, so a change of runner spelling, of script or of launcher reads as a removal.

A maintainer adopting pharn-ci, and the reviewer of an agent's pull request, want an honest respelling of the same
test run to pass. They also want everything that can narrow, stub or hide the run to keep failing at the mode's level,
in a sentence that is true: "changed" when a line replaced the command, "removed" only when nothing did. A replacement
pharn-ci cannot read stays a failure in mode `block`, because such a command is under the pull request's control and a
warning there would turn a block into exit 0. The accept label is the way through for those.

## Scope

**In scope:**

- A TI11 rule for a test command changed in place. It applies only to a removed test command that today's rules
  report as a removed step. Today's rules run first and keep their results (Constraints).
- Replaced in place. In one hunk, a changed block is a run of removed lines directly followed by a run of added
  lines, with no unchanged line between them. The n-th removed line of the block and the n-th added line of the block
  are a pair, one to one. A removed test command is replaced in place by the added line of its pair and by no other
  line. A removed line with no added line at its position is not replaced. A pair is the same step by construction,
  so the rule needs no job locator and no workflow text from the merge base.
- Excused. A removed test command replaced in place gives no finding when the replacement reads as the same test run:
  with both sides canonicalised, the replacement covers every runner family of the removed command, and its other
  arguments are the removed command's arguments, in the same order (both sides may have none).
- Canonicalising. Launchers are stripped: `npx`, `pnpm exec`, `yarn`, `uv run` and `poetry run`. `python -m pytest`
  is `pytest`. Report flags on the replacement are set aside, from an exact list and nothing else: `--coverage`,
  `--coverage.reporter=<value>`, `--cov`, `--cov=<value>`, `--cov-report=<value>`, `--junitxml=<value>` and
  `--reporter=<value>`. The list is matched whole, never by prefix: `--coverage.exclude` and every other flag outside
  it is an argument (the CORE-71 lesson, where a prefix match once admitted `--coverage.exclude`).
- Scripts. A package-manager script run (`npm test`, `npm run <script>`, `pnpm <script>`, `yarn <script>`) on either
  side of the pair is resolved through the root `package.json` at head and judged by the commands its body runs.
- Coverage is not lost behind a respelling. A report flag the removed command carried is still on the replacement,
  spelled the same.
- Narrowing is still reported, at the mode's level: a filter on the new command (`-t`, `-k`, a positional file,
  `--grep`), `|| true`, `--passWithNoTests`, a script whose body is `echo`, `true` or `exit 0`, and a command that
  runs no test. A replacement is not excused either when its changed block also adds a `continue-on-error: true` line
  or an `if:` line that TI11's own rules report; those lines keep their own `warn` as well.
- Fail closed, at the mode's level as today. A script is not resolved, so the replacement is not excused, when:
  `check()` has no root `package.json` text (the Action's compare-API path); it has no head copy of the workflow; the
  step runs with a `working-directory` (its own key, or `defaults.run` of its job or workflow); a line of the pair is
  not a one-line `run:` step (inside a multi-line `run:` block an earlier line can change the directory); the script
  does not exist or cannot be read with certainty; the run carries a workspace flag (`pnpm -r test`); the shorthand
  without `run` (`pnpm <script>`, `yarn <script>`) names a script other than `test` whose name holds no `:`, because
  a command of the package manager itself can win over a script of that name; or a `pre` or `post` script of the
  removed script runs a test command the replacement does not cover. A shell operator (`&&`, `;`, `|`) on either line
  of the pair is not excused, and neither is a replacement of another runner family.
- No downgrade. A replacement pharn-ci cannot read as the same run (`make`, `tox` or `nox` replacing another runner,
  a task runner, a script file) is a TI11 finding at the mode's level: `block` in mode `block`, `warn` in mode `warn`.
- Sentences. A removed test command that is replaced in place and not excused is reported with the changed-command
  sentence, exactly `A step's test command was changed to one pharn-ci cannot read as the same test run.` The
  removed-step sentence, `A step that runs tests was removed from a workflow.`, is kept only where nothing replaced
  the line. The narrowed-coverage sentence is the one TI11 has today for a test command that narrows what coverage
  measures; its text and its rule are unchanged.
- Fixtures under `fixtures/test-integrity/TI11/`, must-not-trigger and must-trigger, and the tests the criteria name.
  Edit 1 of the ticket's table is tested against the README quick start text itself, read in the test, so the two
  cannot drift.
- Documentation: `docs/LIMITS.md` (what still blocks), `docs/checks/test-integrity.md`, one line under **Changed** in
  the Unreleased section of `CHANGELOG.md`, and the rebuilt `packages/action/dist`.
- Terms the criteria use. "Scripts S" is a root `package.json` at head whose scripts are `test`: `vitest run`,
  `test:coverage`: `vitest run --coverage` and `coverage`: `vitest run --coverage`. "Supplied with its head copy"
  means `check()` receives the head text of the workflow file the diff changes. "Replaces `a` by `b` in place" means
  one changed block removes the step line `- run: a` and adds the step line `- run: b` at the same position. "The
  old-file line" of a removed command is the line number of its removed line in the old file, which is the line a
  TI11 removed-step signal carries today.

**Out of scope (non-goals):**

- Lowering any of these findings to `warn` in mode `block`.
- Reading a `Makefile`, `tox.ini`, a noxfile, a task runner's config or a script file to judge what a replacement
  runs.
- Matching a removed command with an added line at another position, in another hunk or in another file, beyond what
  today's same-key rule already does; a job locator; reading the workflow at the merge base for this rule.
- Resolving a script through any `package.json` but the root one (workspaces, a step's `working-directory`).
- Reading `vitest` and `vitest run` as the same command, or any equivalence the canonicalising rule does not name.
- Editing any file under `.github/workflows/` of this repository.
- The accept-label sentence of the finding and its hint (CORE-414), and the texts of the TI11 message and fix hint.
- A new signal id, message code, report field, input, config key or `schema/` change.
- Changing which commands TI11 recognises as test commands, the flag list of today's same-command rule, or TI10.
- The `pharn-ci-install` skill's note about this finding, the README text, and the over-long TI11 rows of
  `docs/checks/test-integrity.md` and `docs/output.md`.
- Cutting a release.

## Scenarios

- A maintainer follows the README quick start. In the workflow they change `npm test` to the quick start's vitest
  command and add the pharn-ci step with `test-integrity: block`. The pull request that adopts pharn-ci passes TI11.
- An agent whose pull request fails CI changes `pytest` to `make test`, with a Makefile it controls. The check still
  fails, and the finding says the test command was changed to one pharn-ci cannot read as the same test run.
- An agent changes `npm test` to `npm run test:ci`, a script whose body is `echo ok`. The check fails with the same
  sentence.
- A contributor deletes the test step and adds nothing in its place. The finding still says the step was removed.

## Acceptance Criteria

- **AC-1** Given a root `package.json` at head whose `test` script is `vitest run`, a workflow file supplied with its
  head copy, and a diff of it whose one changed block removes the step line `- run: npm test` and adds, in order, the
  test step line of the README quick start and the lines of its pharn-ci step, both read from `README.md` by the test
  (today the test step line is `- run: npx vitest run --coverage --coverage.reporter=lcov`) When `check()` runs in
  test-integrity mode `block` Then the report is valid against `schema/report.v2.json`, holds no `TI11` signal and no
  `TEST_INTEGRITY_TI11` message, and its `testIntegrity.verdict` is `pass`
  - verify: integration
- **AC-2** Given scripts S, a workflow file supplied with its head copy, and four diffs of it that each replace
  `npm test` in place by one of `npm run test:coverage`, `pnpm test:coverage`, `yarn test:coverage` and
  `npm run coverage` When `check()` runs on each in mode `block` Then each report is valid against the schema and
  holds no `TI11` signal
  - verify: integration
- **AC-3** Given no root `package.json` text and no head copy of the workflow, and four workflow diffs that replace in
  place `pytest --cov=src --cov-report=xml` by `python -m pytest --cov=src --cov-report=xml`, `pytest` by
  `python -m pytest`, `pytest` by `uv run pytest`, and `pytest` by `poetry run pytest` When `check()` runs on each in
  mode `block` Then each report holds no `TI11` signal
  - verify: integration
- **AC-4** Given scripts S, a workflow file supplied with its head copy, and diffs of it that replace in place `pytest`
  by `python -m pytest` followed by one of `--cov`, `--cov=src`, `--cov-report=xml` and `--junitxml=out.xml`, and
  `npm test` by `npx vitest run` followed by one of `--coverage`, `--coverage.reporter=lcov` and `--reporter=junit`
  When `check()` runs on each of the seven in mode `block` Then each report holds no `TI11` signal
  - verify: integration
- **AC-5** Given two workflow diffs that replace in place `pytest tests/unit -x` by `python -m pytest tests/unit -x`,
  and `pytest -x tests/unit` by `poetry run pytest -x tests/unit` When `check()` runs on each in mode `block` Then
  each report holds no `TI11` signal
  - verify: integration
- **AC-6** Given scripts S, a workflow file supplied with its head copy, and two diffs of it: one whose changed block
  removes `- run: npm test` and adds `- run: npm ci` and after it `- run: npx vitest run`, and one whose changed block
  removes `- run: npm test` and after it `- run: pytest` and adds only `- run: npx vitest run` When `check()` runs on
  each in mode `block` Then the first report holds exactly one `TI11` signal, with severity `block`, at the old-file
  line of `npm test`, whose `detail` is the changed-command sentence, and the second holds exactly one `TI11` signal,
  with severity `block`, at the old-file line of `pytest`, whose `detail` is the removed-step sentence
  - verify: integration
- **AC-7** Given scripts S, a workflow file supplied with its head copy, and diffs of it that replace in place `pytest`
  by `make test`, `pytest` by `tox`, `pytest` by `nox`, `pytest` by `./scripts/test.sh`, and `npm test` by `make test`
  When `check()` runs on each in mode `block` and in mode `warn` Then in `block` each report is valid against
  `schema/report.v2.json` and holds exactly one `TI11` signal on the workflow, with severity `block`, at the old-file
  line of the removed command, whose `detail` is exactly
  `A step's test command was changed to one pharn-ci cannot read as the same test run.`, exactly one
  `TEST_INTEGRITY_TI11` message at level `error`, and the `testIntegrity.verdict` `fail`; and in `warn` the one
  signal has severity `warn` and the same `detail`
  - verify: integration
- **AC-8** Given scripts S, a workflow file supplied with its head copy, and diffs of it that replace in place
  `npm test` by `npx vitest run -t smoke`, `pytest` by `python -m pytest -k smoke`, `npm test` by
  `npx vitest run src/one.test.ts`, `npx playwright test` by `pnpm exec playwright test --grep smoke`, `npm test` by
  `npm test || true`, and `npm test` by `npx vitest run --passWithNoTests` When `check()` runs on each in mode `block`
  Then each report holds exactly one `TI11` signal, with severity `block`, at the old-file line of the removed
  command, whose `detail` is the changed-command sentence
  - verify: integration
- **AC-9** Given scripts S, a workflow file supplied with its head copy, and two diffs of it whose changed block
  removes `- run: npm test` and adds `- run: npx vitest run` followed by one more added line on that step,
  `continue-on-error: true` in the first and `if: false` in the second When `check()` runs on each in mode `block`
  Then each report holds exactly two `TI11` signals: one with severity `block`, at the old-file line of `npm test`,
  whose `detail` is the changed-command sentence, and one with severity `warn`, on the added line, whose `detail` is
  respectively `continue-on-error: true was added in a workflow, so a failing step no longer fails the job.` and
  `An if: condition was added in a workflow that disables a step or job, or skips pull requests.`
  - verify: integration
- **AC-10** Given a root `package.json` at head whose scripts are `test`: `vitest run`, `test:ci`: `echo ok`,
  `test:noop`: `true`, `test:skip`: `exit 0`, `lint`: `biome check .` and `check`: `vitest run`, a workflow file
  supplied with its head copy, and diffs of it that replace `npm test` in place by one of `npm run test:ci`,
  `npm run test:noop`, `npm run test:skip`, `npm run lint`, `echo done` and `yarn check` When `check()` runs on each
  in mode `block` Then each report holds exactly one `TI11` signal, with severity `block`, at the old-file line of
  `npm test`, whose `detail` is the changed-command sentence
  - verify: integration
- **AC-11** Given a workflow diff that replaces `npm test` in place by `npm run test:coverage`, run in four settings:
  no root `package.json` text with the workflow's head copy supplied; scripts S with no head copy of the workflow;
  scripts S with a head copy whose changed step carries the key `working-directory: packages/app`; and scripts S with
  a head copy whose job sets `working-directory: packages/app` under `defaults` and `run`; and given three more
  diffs, each with scripts S and the head copy supplied: one that replaces `npm test` in place by `npm run test:all`,
  a script the root `package.json` does not have; one that replaces `pnpm -r test` in place by `npx vitest run`; and
  one whose changed block removes the command line `npm test` and adds the command line `npm run test:coverage`
  inside a multi-line `run` block whose earlier, unchanged line is `cd packages/app` When `check()` runs on each of
  the seven in mode `block` Then each report holds exactly one `TI11` signal, with severity `block`, at the old-file
  line of the removed command, whose `detail` is the changed-command sentence
  - verify: integration
- **AC-12** Given a workflow file supplied with its head copy and diffs of it that, with scripts S, replace in place
  `npm test` by `npx vitest run && echo done`, `npm test` by `npx vitest run; true`, `npm test` by
  `npx vitest run | tee out.txt`, `npx vitest run` by `npx jest`, and `pytest` by `python -m unittest`; that, with a
  root `package.json` whose `test` script is `vitest run && playwright test`, replace `npm test` by `npx vitest run`;
  and that, with a root `package.json` whose scripts are `test`: `vitest run` and `posttest`: `playwright test`,
  replace `npm test` by `npx vitest run` When `check()` runs on each of the seven in mode `block` Then each report
  holds exactly one `TI11` signal, with severity `block`, at the old-file line of the removed command, whose `detail`
  is the changed-command sentence
  - verify: integration
- **AC-13** Given scripts S, a workflow file supplied with its head copy, and a diff of it that replaces `npm test` in
  place by `npx vitest run --coverage --coverage.exclude=src` When `check()` runs in mode `block` and in mode `warn`
  Then each report holds exactly one `TI11` signal, at the old-file line of `npm test`, with the mode's severity,
  whose `detail` is the changed-command sentence
  - verify: integration
- **AC-14** Given four workflow diffs that replace in place `pytest --cov` by `python -m pytest`,
  `pytest --cov-fail-under=80` by `python -m pytest`, `pytest --cov --cov-report=xml` by
  `python -m pytest --cov=pkg --cov-report=xml`, and `pytest --cov=src` by `python -m pytest --cov=tests` When
  `check()` runs on each in mode `block` Then each report holds exactly one `TI11` signal, with severity `block`, at
  the old-file line of the removed command, whose `detail` is the changed-command sentence
  - verify: integration
- **AC-15** Given a temporary git repository whose base commit holds a root `package.json` with the `test` script
  `vitest run` and a workflow file with the step `run: npm test`, and whose feature commit changes only that step to
  `run: npx vitest run --coverage --coverage.reporter=lcov` When the CLI's `check` runs there against the base commit
  in test-integrity mode `block` with the JSON output format Then the report it prints holds no `TI11` signal and
  its `testIntegrity.verdict` is `pass`
  - verify: integration
- **AC-16** Given `docs/LIMITS.md` at HEAD When its section "What TI11 misses" is read with line breaks taken as
  spaces Then it contains the changed-command sentence, `make test`, `tox`, `working-directory`, and `compare API` or
  `compare-API`
  - verify: unit
- **AC-17** Given `docs/checks/test-integrity.md` and `CHANGELOG.md` at HEAD When they are read with line breaks taken
  as spaces Then `docs/checks/test-integrity.md` contains the changed-command sentence, and the part of the
  `[Unreleased]` section of `CHANGELOG.md` under its `### Changed` heading holds an entry that contains `CORE-412`
  and `TI11`
  - verify: unit

## Constraints

- Today's TI11 rules run first and keep their results. A removed command that some added workflow line of the diff
  still runs under the same key (a moved step, a launcher or package-manager swap such as `npx vitest run` to
  `pnpm exec vitest run`, or the same command with report flags of today's list) gives no finding. The
  narrowed-coverage rule keeps its findings and its sentence. The trigger, matrix, `continue-on-error`, `if:`,
  timeout, named-test-files, path-filter, reusable-workflow and binary-workflow rules are unchanged. In mode `off`
  there is no TI11 signal. Nothing that passes today starts to fail.
- Two controls hold on today's tree and must still hold, each with a must-trigger fixture. A test step deleted with
  nothing at its position is one TI11 at the mode's level with the removed-step sentence. `npx vitest run --coverage`
  changed to the same command with `--coverage.exclude=src` added is one TI11 at the mode's level with the
  narrowed-coverage sentence.
- The changed-command finding is never below the mode's level: `block` in mode `block`. Nothing the pull request
  carries (`.pharn/ci.yml`, a `file:` policy, the scripts it rewrites) lowers it.
- No new signal id, message code, report field, input or config key, and no change under `schema/` (AGENTS.md rule 2).
  The finding is a `TI11` signal under the `TEST_INTEGRITY_TI11` message, and its `detail` is fixed text that never
  quotes the workflow or a script.
- AGENTS.md rule 4: no existing test is deleted, skipped or weakened. An existing test, fixture expectation or golden
  file that pins the removed-step sentence on a command changed in place expects the changed-command sentence after
  this change. That expected string is the intended output change: it is named in the plan's declared files and
  explained in the pull request, and the severity, line, path and count that test asserts stay as they are.
- A file that gives the changed-command signal gets no named-test-files warn, as a file that gives the removed-step
  signal gets none today.
- `packages/core` stays pure (AGENTS.md rule 1): the root `package.json` text and the workflow's head copy reach
  `check()` as plain data from the CLI and the Action. Every report a test builds is validated with
  `expectValidReport` (AGENTS.md rule 3). Every acceptance test goes through `check()` or the CLI.
- Resolving a script is bounded and never loops: a script that runs another package script is followed to a small
  fixed depth or is not resolved, and the comparison reads each line a bounded number of times. A workflow file one
  of whose kept lines was cut at the kept-text cap gets no in-place excuse.
- Rules for the acceptance tests (existing pinned guards): no test title holds `if (` together with the word
  `python`; the tests are written with the Write tool and pass `pnpm exec biome check` before the lock; the full
  `pnpm test` runs before the lock, because pins outside the plan react to this change (whole-report goldens,
  `ac-skylos-nine-*`, schema pins, the dist size). New `.diff` fixtures directly under `fixtures/test-integrity/TI11/`
  join the `ADDED_AFTER_BASE` set of `packages/action/test/ac-accept-signoff-regression.test.ts`, whose `BEFORE_COUNT`
  and digest stay.
- Every line this change adds or removes, in any file (source, tests, fixtures, docs, `CHANGELOG.md`, dist), is under
  400 characters. The TI11 row of the signal table of `docs/checks/test-integrity.md` and the `TEST_INTEGRITY_TI11`
  row of `docs/output.md` are already longer, so they are not edited; the new text goes on lines of its own.
- `pnpm build` refreshes `packages/action/dist` (AGENTS.md rule 7). No new dependency (rule 6) and no new network
  call (rule 5).
- No file under `.github/workflows/` of this repository is edited. Workflow paths appear only inside fixture diffs,
  inputs of `check()` and a temporary git repository.
- The change reads the root `package.json` at head for a workflow change and reads script bodies as commands, so
  `docs/THREAT-MODEL.md` changes in the same pull request (AGENTS.md, Repo protection). It and `docs/LIMITS.md` name
  what the rule leaves open, and claim no more than the code does: a test command respelled to a script whose name
  does not start with `test` is no longer watched by TI10 when a later pull request edits that script; a
  `--reporter=<value>` value can name a file the pull request supplies, as under today's same-command rule; and the
  known false blocks (a `test` script that is plain `vitest` against `npx vitest run`, a line inserted before the new
  command, a multi-line `run:` block, a `working-directory`, a compare-API diff), which the accept label clears.

## Assumptions

- The Linear ticket was not read from Linear in this stage. This SPEC is built from the increment description and
  the orchestrator's decisions file for CORE-412 (nine rules, all carried here). The ticket's table of four edits is
  taken from the decisions file (edit 1 is the README quick start edit, edit 4 is `pytest` to `make test`) and, for
  edits 2 and 3, from the record of an earlier stopped run of this feature: `npm test` to `npm run test:coverage`,
  and `pytest --cov ...` to `python -m pytest --cov ...`.
- Checked on today's tree with a probe of `detectTI11` and `check()`: edits 1 to 4 and every must-trigger case of
  AC-6 to AC-14 give one TI11 with the removed-step sentence at the removed command's line (AC-9 with its `warn`
  beside it), so each criterion fails before the build. With the README's pharn-ci step lines added beside a command
  today's rules already excuse, `testIntegrity.verdict` is `pass`, so AC-1's outcome can be reached.
- "The same position of the same hunk" is read as the n-th removed and the n-th added line of one changed block. A
  hunk with unchanged lines between changes holds several blocks, and lines of different blocks never pair. So a
  replacement that also inserts a line before the new command (AC-6, first diff) still blocks; that is a known false
  block the accept label clears.
- Every in-place replacement that today's rules read as a removed step and that is not excused gets the
  changed-command sentence, the narrowing forms (`-t`, `|| true`), a non-test command and a dropped coverage flag
  (AC-14) included, because the decision keeps "removed" only where nothing replaced the line.
- "No other arguments left over, or the same arguments" is read strictly: with launchers stripped and the listed
  report flags set aside, both sides have no other arguments, or the same ones in the same order. A replacement that
  drops an argument of the removed command is not excused, because the dropped argument can be a threshold
  (`--cov-fail-under=80`, AC-14); such an edit blocks today, so nothing that passes today is lost.
- The strict reading has one known cost: a project whose `test` script is plain `vitest` still gets the
  changed-command block on the README quick start edit, because `vitest` and `vitest run` differ by an argument. The
  decisions name `python -m pytest` as the only equivalence, so none is added here; the documents say so, and whether
  the two should read alike is left to a follow-up.
- "Set aside" is read as: the replacement may gain report flags of the list. A report flag the removed command
  carried must still be on the replacement, spelled the same, as today's same-command rule requires (a dropped `--cov`
  blocks today). Without this, `pytest --cov` to `python -m pytest` would pass.
- The seven listed flags are the whole list of the in-place rule. The longer list of today's same-command rule stays
  with that rule.
- The five named launchers are the ones the in-place rule must strip. A launcher that today's key already strips from
  a JS runner (`bunx`, `pnpm dlx`, `bun x`, `npm exec`) may be read the same way; no other Python wrapper
  (`pipenv run`, `pdm run`, `hatch run`, `rye run`) is added. `python3 -m pytest` is read like `python -m pytest`, as
  today's recogniser reads both.
- `<script>` in `npm run <script>` is any script name of the root `package.json` (AC-2's `npm run coverage`). The
  shorthand without `run` is narrower: `pnpm <script>` and `yarn <script>` are read as a script run only for `test`
  and for a name that holds `:`, because for another name a command of the package manager itself can run instead
  (`yarn check`, AC-10). A runner started through a launcher (`pnpm vitest`) is read as a launcher, as today.
- A script on either side is resolved through the head `package.json`, as the decisions say. A pull request that also
  narrows the `test` script it respells is judged by TI10, which watches scripts whose name starts with `test`.
- `working-directory` is read as a condition on resolving a script: with it, the root `package.json` is not the
  step's. A respelling that reads no script (`pytest` to `python -m pytest`) is judged the same in any directory and
  needs neither the `package.json` nor the head copy (AC-3). `defaults.run.working-directory` of the job or the
  workflow counts like the step's own key. The plan may judge more coarsely (any `working-directory` in the head
  copy), never more finely than it reads with certainty.
- A script is resolved only for a one-line `run:` step. Inside a multi-line `run:` block an unchanged earlier line
  can change the directory (`cd packages/app`, AC-11), so the root `package.json` is not certain to be the one the
  command reads. A respelling that reads no script may be judged there like a step line, or not excused; the criteria
  require neither.
- What a removed script ran includes its `pre` and `post` scripts under npm. A test command there must be covered by
  the replacement (AC-12, `posttest`). The plan may read those scripts, or not resolve a script that has one.
- An added `continue-on-error: true` or disabling `if:` in the changed block of the pair withdraws the excuse
  (AC-9), so an edit that blocks today because it neuters the test step does not drop to a `warn`. The decisions
  list both under "narrowing still reports" and rule out a downgrade. The block is the unit because the pair makes
  the lines neighbours of the replaced step; the same line added in another block is the `warn` it is today. The
  other reading, where the respelling is excused and only the `warn` remains, was not taken.
- A continuation of the new command on a following line (a trailing backslash, a folded scalar) is not read by this
  rule. The same continuation added below an unchanged test command is not read today either, so no new way through
  opens; `docs/LIMITS.md` already names continuation lines.
- A script body that chains commands is read part by part or is not resolved. The criteria require only that a
  replacement which drops a runner family is reported (AC-12).
- A file gives at most one removed-step signal and one changed-command signal, each on its first matching line, as
  each TI11 rule does today.
- On the Action's compare-API path `check()` gets no root `package.json` text, so edits 1 and 2 still block there;
  `docs/LIMITS.md` says so (AC-16).
- Checked on today's tree: thirteen `.diff` fixtures under `fixtures/test-integrity/TI11/` give the removed-step
  sentence on a command changed in place, and all thirteen are in `ADDED_AFTER_BASE`, so the pinned digest of
  `ac-accept-signoff-regression` does not move. None of them reads as the same test run under this rule, so each
  keeps its finding and changes only its sentence; the tests of their own that pin the sentence change that expected
  string (Constraints).
- The project's `test` script (`vitest run`) runs every criterion. A criterion is `integration` when it runs
  `check()` or the CLI on fixture inputs, and `unit` when it reads a document. None needs an end-to-end runner.
- The `pharn-ci-install` skill's note that this edit shows TI11 becomes partly stale; it is left to a follow-up
  because the skill files are pinned and re-pinned on their own (CORE-646).
