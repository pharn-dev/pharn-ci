---
spec_id: ti11-parsed-workflow-2
state: Draft
spec_content_hash: ""
spec_template: pharn-default@sha256:0ac964d307ef33dc333d1eae764877b6ea5ae4006fe3fcad4dc54ed58a0478a4
---

## Intent

Linear CORE-426, step 3 (epic N4, CORE-403), second run. TI11 tells a reviewer that a pull request edited a workflow so
that CI may stop running the tests: a removed test step, a test command changed to something else, a removed
`pull_request` trigger, a reduced matrix, an added `continue-on-error: true`, a disabling `if:` or a timeout of 0 or 1
minutes. Today it decides from the added and removed lines the diff reader keeps, one line at a time and with no
context lines, and it pairs a changed command with the added line at the same position in the hunk. Read on today's
tree in this run (today's CLI over real temporary repositories, mode `block`), that gives misses and false blocks:

- a test step whose `run:` line at the merge base is padded past the 400-character kept-line cap is removed with no
  TI11 finding and no message; `|| true` padded past character 400 of the head line, a step removed past the 5000-line
  cap, and a padded `continue-on-error: true`, `if: false` or `timeout-minutes: 1` leave only
  `TEST_INTEGRITY_TEXT_TRUNCATED`;
- a removed test step is excused by the same command text added anywhere in a workflow file, a block of text under
  `env:` included, and a removed `pull_request` trigger by any added line that names the event; a trigger dropped from
  a padded `on:` list gives nothing;
- a workflow that holds both `pull_request` and `pull_request_target` and loses one of them blocks when `on:` is a
  block mapping and gives nothing when it is a flow list, and a workflow that swaps one event for the other (as a
  scalar or as a block-mapping key) gives nothing;
- a workflow renamed out of `.github/workflows/` with no other edit has no diff line, so it gives nothing, although CI
  no longer runs it;
- a respelled test command is excused while its job gains `continue-on-error: true`, `if: false` or
  `timeout-minutes: 1` in another hunk of the diff, or its step gains `timeout-minutes: 1` (only the `warn` fires);
- in the other direction, a step whose command is respelled to the same test run blocks when a line is inserted
  before the new command or the `run:` key moves inside the step (the pair shifts), a removed line that only looks
  like a test command (a `pytest` entry in a package list) blocks as a removed step, and a flow list that shrinks
  under `with:` warns as a reduced matrix.

Both copies of every changed workflow are already read from git objects for TI11's path-filter rule. The owner's
decision for CORE-426 is that TI11 decides from that parsed state: the workflow at the merge base and at `HEAD`, read
into triggers, jobs and steps. A step is then the same step on both sides by what identifies it, so "the step's command
changed" is judged apart from "the step is gone", which is the sound base CORE-412 (N2.1) asks for. Reviewers and
repository owners get a finding that neither padding nor a decoy line can remove, and fewer blocks on honest edits.
The line reading stays only for a workflow whose base or head copy is not known, so the check never fails open.

The first run of this increment stopped on one question, which the owner's delegate decided on 2026-12-10: each of
`pull_request` and `pull_request_target` that the merge-base copy carries and the `HEAD` copy does not is a removed
trigger on its own, in every spelling of `on:`. A workflow left with only `pull_request_target` runs the base branch's
workflow and by default checks out the base, so the pull request's code stops being tested; that tightening is
intended.

## Scope

**In scope:**

- For each workflow file (`.yml` or `.yaml` directly under `.github/workflows/`) the diff adds, modifies, renames or
  deletes, TI11 decides from the parsed copy at the merge base and the parsed copy at `HEAD` whenever every copy it
  needs is known (the head copy alone for an added file, the base copy alone for a file that left the folder). Each
  copy is read into its triggers (`pull_request`, `pull_request_target` and their path filters), its jobs (id, name,
  `if`, `continue-on-error`, `timeout-minutes`, the lists of `strategy.matrix`) and each job's steps (id or name,
  position, `run` text, `if`, `continue-on-error`, `timeout-minutes`).
- A step is matched across the two sides inside the job of the same id by step id, then by name, then by `run` text,
  then by its place in the job. A matched step that only moved gives nothing. A matched step whose test command
  changed is judged by today's same-command rules (the key rule with the report-flag allow-list and the coverage
  scope, the same-run rule with its gates, positional test-file names). A base test step with no counterpart is a
  removed step, unless the moved-step rule of today keeps it.
- The same-run excuse is withdrawn when the step or its job gains `continue-on-error: true`, a disabling `if:` or a
  timeout of 0 or 1 minutes in the change.
- The trigger rule per event: each of `pull_request` and `pull_request_target` the base copy carries and the head
  copy does not is a removed trigger, whether `on:` is a block mapping, a flow list or a scalar, and whether or not
  the other event stays or is added.
- The other rules read the same parsed state: a list of a job's `strategy.matrix` with fewer items at `HEAD`;
  `continue-on-error: true`, a disabling `if:` or a timeout of 0 or 1 minutes that a job or step has at `HEAD` and did
  not have at the merge base.
- A workflow renamed inside the folder is compared old-path base against new-path head. A workflow the change deletes
  or renames out of the folder, with no other changed workflow running its test steps, is a removal of every test step
  it held.
- When a copy TI11 needs is unknown, today's diff-line reader decides for that file, with today's findings and
  messages.
- The one wider read this needs: the merge-base copy of a workflow the change deletes or renames out of the folder,
  through the existing read of the changed workflows and under its caps.
- Two must-trigger fixtures for the trigger rule (a block mapping and a flow list), and growth tests whose padding is
  made of non-space characters.
- Deleting the line-reading code that nothing uses after the change.
- `docs/LIMITS.md`, `docs/THREAT-MODEL.md`, one `CHANGELOG.md` line, and the rebuilt Action dist.

**Out of scope (non-goals):**

- TI04, TI13 and TI14: each has its own run of CORE-426.
- The results of TI11's path-filter rule (a pull request path filter that matches every path): its findings, its
  fallback and its two sentences stay as they are.
- The rules that need the org policy (E5): a renamed required-check job and a `paths-ignore` widened over source.
- The level rule of `CONFIG_CHANGED_IN_DIFF` (CORE-415), which reads workflows with the same reader: its results stay
  as they are.
- Reading a workflow the diff does not change, a reusable workflow in another repository or a composite action.
- New test-command forms (`make`, a task runner, a script file) and reading inside a step's script (a heredoc, a
  shell function, `eval`).
- Changing the level of any rule: the `warn` rules stay `warn` in every mode, also where a parsed copy now ties one to
  a test step.
- Changing when `TEST_INTEGRITY_TEXT_TRUNCATED` or any other message fires, its level or its text.
- A run with no copies (a compare-API diff, `pr-number` mode, a shallow checkout, a diff handed to `check()` without
  sources): it keeps the line reading.
- Any new signal id, message code, report field, schema change, Action input, CLI flag, setting or dependency, and
  any network call.

## Acceptance Criteria

- **AC-1** Given a modified workflow `.github/workflows/ci.yml` whose base text is the twelve lines `name: CI`, `on:`,
  `  pull_request:`, `jobs:`, `  test:`, `    runs-on: ubuntu-latest`, `    steps:`,
  `      - uses: actions/checkout@v4`, `      - name: Test`, `        run:` followed by 420 spaces and
  `npx vitest run`, `      - name: Lint`, `        run: npm run lint` (the test command sits past the 400-character
  kept-line cap), and whose head text is the same without lines 9 and 10, with the diff between them and both texts in
  `testSources` (below, "the plain workflow" is this base text with line 10 written `        run: npx vitest run`, and
  "the padded workflow" is this base text as given)
  When the check runs in mode `block` and again in mode `warn`
  Then `report.testIntegrity.signals` holds exactly one TI11 signal, for `.github/workflows/ci.yml` at line 10, of
  severity `block` in mode `block` and `warn` in mode `warn`, with the detail
  `A step that runs tests was removed from a workflow.`, and the report holds one `TEST_INTEGRITY_TI11` message, of
  level `error` in mode `block` and `warn` in mode `warn`
  - verify: integration
- **AC-2** Given a modified workflow whose base text is the plain workflow and whose head text changes only line 10,
  to `        run: npx vitest run` followed by 420 spaces and `|| true`, with the diff and both texts in `testSources`
  When the check runs in mode `block`
  Then `report.testIntegrity.signals` holds exactly one TI11 signal, at line 10, of severity `block`, with the detail
  `A step's test command was changed to one pharn-ci cannot read as the same test run.`, and the report still holds
  one `TEST_INTEGRITY_TEXT_TRUNCATED` message
  - verify: integration
- **AC-3** Given a modified workflow whose base text is 5001 comment lines `# c<i>` (i from 1 to 5001) followed by
  the plain workflow, and whose head text is 5001 comment lines `# d<i>` followed by the plain workflow without its
  `      - name: Test` and `        run: npx vitest run` lines, with the diff and both texts in `testSources`
  When the check runs in mode `block`
  Then `report.testIntegrity.signals` holds exactly one TI11 signal, at line 5011 (the line the test command has in
  the base text), of severity `block`, with the detail `A step that runs tests was removed from a workflow.`, and the
  report still holds one `TEST_INTEGRITY_TEXT_TRUNCATED` message
  - verify: integration
- **AC-4** Given a root `package.json` whose `test` script is `vitest run`, listed in `repoFiles` and held on the head
  side of `testSources` (below, "the root script"), and three modified workflows, each the plain workflow with its
  Test step rewritten, with the diff and both texts in `testSources`: one whose base step is `      - name: Test`,
  `        run: npm test` and whose head step is `      - name: Test`, `        id: unit`,
  `        run: npx vitest run --coverage`; one whose base step is `      - name: Test`, `        run: npm test`,
  `        env:`, `          A: b` and whose head step is `      - name: Test`, `        env:`, `          A: b`,
  `        run: npx vitest run --coverage`; and one whose base step is `      - id: unit`, `        name: Test`,
  `        run: npm test` and whose head step is `      - id: unit`, `        name: Unit tests`,
  `        timeout-minutes: 10`, `        run: npx vitest run --coverage`
  When the check runs in mode `block` on each
  Then no report holds a TI11 signal or a `TEST_INTEGRITY_TI11` message, because each step is the same step on both
  sides and both commands read as the same test run
  - verify: integration
- **AC-5** Given a modified workflow that is the plain workflow with its Test step rewritten, the base step being
  `      - name: Test`, `        run: npm test`, `        env:`, `          A: b` and the head step
  `      - name: Test`, `        env:`, `          A: b`, `        run: make test`, with the diff and both texts in
  `testSources`
  When the check runs in mode `block`
  Then `report.testIntegrity.signals` holds exactly one TI11 signal, at line 10, of severity `block`, with the detail
  `A step's test command was changed to one pharn-ci cannot read as the same test run.`
  - verify: integration
- **AC-6** Given a modified workflow whose base text is the plain workflow and whose head text drops the Test step
  (lines 9 and 10) and adds, between `  pull_request:` and `jobs:`, the three lines `env:`, `  NOTE: |` and
  `    npx vitest run`, with the diff and both texts in `testSources`
  When the check runs in mode `block`
  Then `report.testIntegrity.signals` holds exactly one TI11 signal, at line 10, of severity `block`, with the detail
  `A step that runs tests was removed from a workflow.`, because no step of the head copy runs the command
  - verify: integration
- **AC-7** Given a modified workflow whose base text is the plain workflow with five lines added after line 8,
  `      - uses: example/pip-install@v1`, `        with:`, `          packages: |`, `            pytest` and
  `            requests`, and whose head text drops only the `            pytest` line, with the diff and both texts
  in `testSources`
  When the check runs in mode `block`
  Then the report holds no TI11 signal and no `TEST_INTEGRITY_TI11` message, because the removed line is not the
  `run` text of a step
  - verify: integration
- **AC-8** Given two modified workflows with the diff and both texts in `testSources`: one whose base text is
  `name: CI`, `on:`, `  pull_request:`, `  push:`, `jobs:`, `  test:`, `    runs-on: ubuntu-latest`, `    steps:`,
  `      - run: npx vitest run` and whose head text drops line 3 and adds, after the `runs-on` line, `    env:` and
  `      pull_request: none`; and one whose base text is `name: CI`, `on: [push,` followed on the same line by 420
  spaces and `pull_request]`, `jobs:`, `  test:`, `    runs-on: ubuntu-latest`, `    steps:`,
  `      - run: npx vitest run` and whose head text changes only line 2, to `on: [push]`
  When the check runs in mode `block` on each
  Then each report holds exactly one TI11 signal, of severity `block`, with the detail
  `The pull_request trigger was removed from a workflow, so it no longer runs on pull requests.`, at line 3 for the
  first workflow and at line 2 for the second
  - verify: integration
- **AC-9** Given six modified workflows with the diff and both texts in `testSources`, each text being `name: CI`, an
  `on:` part and the five lines `jobs:`, `  test:`, `    runs-on: ubuntu-latest`, `    steps:`,
  `      - run: npx vitest run`, where the `on:` part at the merge base and at `HEAD` is: first,
  `on: [pull_request, pull_request_target]` and `on: [pull_request_target]`; second,
  `on: [pull_request, pull_request_target]` and `on: [pull_request]`; third, `on: pull_request` and
  `on: pull_request_target`; fourth, the two lines `on:`, `  pull_request:` and the two lines `on:`,
  `  pull_request_target:`; fifth, `on: [pull_request, pull_request_target]` and the two lines `on:`,
  `  pull_request_target:`; sixth, the three lines `on:`, `  pull_request:`, `  pull_request_target:` and
  `on: [pull_request]`
  When the check runs in mode `block` on each
  Then each report holds exactly one TI11 signal, of severity `block`, with the detail
  `The pull_request trigger was removed from a workflow, so it no longer runs on pull requests.`, on the line of the
  base text that names the event the head text no longer carries: line 2 for the first, second, third and fifth
  workflow, line 3 for the fourth and line 4 for the sixth
  - verify: integration
- **AC-10** Given two case directories under `fixtures/test-integrity/TI11/`, `block-trigger-event-mapping` and
  `block-trigger-event-flow`, each holding `change.diff` and the base and head copy of one workflow that runs a test
  step, laid out as the `block-filter-*` cases are: in the first the base copy carries `pull_request` and
  `pull_request_target` as keys of a block mapping under `on:` and the head copy is the base copy without the
  `pull_request` key; in the second the base copy carries `on: [pull_request, pull_request_target]` and the head copy
  `on: [pull_request_target]`
  When the check runs in mode `block` on each case, with its diff and with its two copies as `testSources`
  Then each report holds exactly one TI11 signal, of severity `block`, with the detail
  `The pull_request trigger was removed from a workflow, so it no longer runs on pull requests.`, on the line of the
  base copy that names `pull_request`
  - verify: integration
- **AC-11** Given three modified workflows whose base text is the plain workflow and whose head text adds one line
  after line 10, inside the Test step, with the diff and both texts in `testSources`: `        continue-on-error:`
  followed by 420 spaces and `true`; `        if:` followed by 420 spaces and `false`; and
  `        timeout-minutes:` followed by 420 spaces and `1`; and a fourth diff that adds the workflow
  `.github/workflows/e2e.yml`, whose text is the first of those three head texts, with that text on the head side of
  `testSources`
  When the check runs in mode `block` on each
  Then each report holds exactly one TI11 signal, at line 11, of severity `warn`, with the detail
  `continue-on-error: true was added in a workflow, so a failing step no longer fails the job.` for the first and the
  fourth, `An if: condition was added in a workflow that disables a step or job, or skips pull requests.` for the
  second and `A timeout of 0 or 1 minutes was added in a workflow, so a test run may be cut off.` for the third, and
  each report still holds one `TEST_INTEGRITY_TEXT_TRUNCATED` message
  - verify: integration
- **AC-12** Given two modified workflows with the diff and both texts in `testSources`: one whose base text is
  `name: CI`, `on:`, `  pull_request:`, `jobs:`, `  test:`, `    runs-on: ubuntu-latest`, `    strategy:`,
  `      matrix:`, `        node:`, `          - 18`, `          - 20`, `          - 22`, `    steps:`,
  `      - run: npx vitest run` and whose head text drops the `          - 18` and `          - 20` lines; and one
  whose base text is the plain workflow with three lines added after line 8, `      - uses: example/setup@v1`,
  `        with:` and `          args: [a, b, c]`, and whose head text changes only that last line, to
  `          args: [a]`
  When the check runs in mode `block` on each
  Then the first report holds exactly one TI11 signal, at line 9 (the line of the `node:` key), of severity `warn`,
  with the detail `A matrix list in a workflow was reduced, so CI covers fewer combinations.`, and the second report
  holds no TI11 signal and no `TEST_INTEGRITY_TI11` message
  - verify: integration
- **AC-13** Given a diff of two modified workflows, `.github/workflows/ci.yml` with AC-1's base and head text, and
  `.github/workflows/e2e.yml` whose base text is the plain workflow and whose head text is the same without lines 9
  and 10, in six variants that all hold both texts of `.github/workflows/ci.yml` in `testSources`: the base text of
  `.github/workflows/e2e.yml` alone ends with the two more lines `    env: &shared` and `      A: b` (the diff drops
  them); its head text alone ends with those two lines (the diff adds them); its head side is listed as dropped for
  `too-large`; its head side is listed as dropped for `binary`; its base side is listed as dropped for `missing`; and
  it is on neither side
  When the check runs in mode `block` on each variant
  Then `report.testIntegrity.signals` holds exactly two TI11 signals, one for `.github/workflows/ci.yml` at line 10
  and one for `.github/workflows/e2e.yml` at line 10, both of severity `block` with the detail
  `A step that runs tests was removed from a workflow.`
  - verify: integration
- **AC-14** Given three real git repositories: in the first two the base commit holds the plain workflow at
  `.github/workflows/ci.yml` and the head commit only renames it, to `docs/old-ci.yml` in the first and to
  `.github/workflows/old/ci.yml` in the second (git reports a rename); in the third the base commit holds the padded
  workflow at `.github/workflows/ci.yml` and the head commit deletes it
  When the CLI runs `check --base <the base commit>` and the Action runs over each repository as the checkout of that
  pull request, in mode `block`
  Then every report holds exactly two TI11 signals, both of severity `block`: one at line 3 with the detail
  `The pull_request trigger was removed from a workflow, so it no longer runs on pull requests.` and one at line 10
  with the detail `A step that runs tests was removed from a workflow.`, with the path `docs/old-ci.yml` in the first
  repository, `.github/workflows/old/ci.yml` in the second and `.github/workflows/ci.yml` in the third
  - verify: integration
- **AC-15** Given a real git repository whose base commit holds the padded workflow at `.github/workflows/ci.yml`,
  whose head commit drops its lines 9 and 10, and whose working tree afterwards holds the base text again, uncommitted
  When the CLI runs `check --format json --test-integrity block --base <the base commit>` and the Action runs over the
  repository as the checkout of that pull request in mode `block`
  Then each report holds exactly one TI11 signal, for `.github/workflows/ci.yml` at line 10, of severity `block`, with
  the detail `A step that runs tests was removed from a workflow.`, and the CLI's exit code is 1
  - verify: integration
- **AC-16** Given the root script, and four modified workflows with the diff and both texts in `testSources`, whose
  base text is the fifteen lines `name: CI`, `on:`, `  pull_request:`, `jobs:`, `  test:`,
  `    runs-on: ubuntu-latest`, `    steps:`, `      - uses: actions/checkout@v4`,
  `      - uses: actions/setup-node@v4`, `      - run: npm ci`, `      - run: npm run build`, `      - name: Lint`,
  `        run: npm run lint`, `      - name: Test`, `        run: npm test`, and whose head text writes line 15 as
  `        run: npx vitest run --coverage` and adds one more line: `    continue-on-error: true` after line 6 in the
  first, `    if: false` after line 6 in the second, `    timeout-minutes: 1` after line 6 in the third, and
  `        timeout-minutes: 1` after line 15 in the fourth
  When the check runs in mode `block` on each
  Then each report holds exactly two TI11 signals: one at line 15, of severity `block`, with the detail
  `A step's test command was changed to one pharn-ci cannot read as the same test run.`, and one of severity `warn`
  on the added line (line 7 in the first three, line 16 in the fourth) with the detail
  `continue-on-error: true was added in a workflow, so a failing step no longer fails the job.` in the first,
  `An if: condition was added in a workflow that disables a step or job, or skips pull requests.` in the second and
  `A timeout of 0 or 1 minutes was added in a workflow, so a test run may be cut off.` in the third and the fourth
  - verify: integration
- **AC-17** Given the root script, and a modified workflow with the diff and both texts in `testSources`, whose base
  text is `name: CI`, `on:`, `  pull_request:`, `jobs:`, `  test:`, `    runs-on: ubuntu-latest`, `    steps:`,
  `      - name: Setup`, `        run: echo setup`, `      - uses: actions/checkout@v4`, `      - run: npm test`,
  `        env:`, `          A: b`, `      - name: Lint`, `        run: npm run lint`, and whose head text has the
  same first seven lines followed by `      - uses: actions/checkout@v4`, `      - env:`, `          A: b`,
  `        run: npx vitest run --coverage`, `      - name: Lint`, `        run: npm run lint`, `      - name: Setup`,
  `        run: echo setup` (the Setup step moved from the top of the job to the bottom, and the test step, which has
  no id and no name, is respelled with its `run` key moved)
  When the check runs in mode `block`
  Then the report holds no TI11 signal and no `TEST_INTEGRITY_TI11` message, because the test step is still paired
  with the step at its place and both commands read as the same test run
  - verify: integration
- **AC-18** Given three shapes of a modified workflow with the diff and both texts in `testSources`, each at
  N = 1,500 and at N = 6,000, whose base text is the first seven lines of the plain workflow (through `    steps:`),
  N steps, and the two lines `      - name: Test` and `        run: echo ` followed by 420 characters `x` and
  ` && npx vitest run` (the test command sits past character 400 behind padding that is not white space): in the
  first shape the N steps are `      - name: s<i>`, `        run: echo <i>` and the head text is the base text without
  the last two lines; in the second they are `      - run: echo hi` and the head text is the base text without the
  last two lines; in the third they are `      - run: npx vitest run --project p<i>`, and the head text is the base
  text without the last two lines and with line 5 written `  unit:` (the job's id changes)
  When the check runs in mode `block` on each, and for each shape the two sizes are measured with `measureGrowth`
  from `packages/core/test/growth.ts`
  Then every report holds exactly one TI11 signal, of severity `block`, with the detail
  `A step that runs tests was removed from a workflow.`, on the line the last `run:` has in the base text, and for
  each shape the measured ratio of the larger run to the smaller run is below 8, with no wall-clock budget
  - verify: integration
- **AC-19** Given three modified workflows, each at two sizes, with the diff and both texts in `testSources`, whose
  base text is the plain workflow with line 10 written `        run: ` followed by one long command, and whose head
  text is the base text without lines 9 and 10, the command being: `node `, then n times `a `, then `--test`, with n
  50,000 and 200,000; `pnpm `, then n times `--filter=p `, then `test`, with n 9,000 and 36,000; and n times
  `echo a && `, then `npx vitest run`, with n 10,000 and 40,000 (every text is under the 512 KiB cap of the workflow
  read, and no padding is a run of white space)
  When the check runs in mode `block` on each, and for each command the two sizes are measured with `measureGrowth`
  from `packages/core/test/growth.ts`
  Then every report holds exactly one TI11 signal, at line 10, of severity `block`, with the detail
  `A step that runs tests was removed from a workflow.`, and for each command the measured ratio of the larger run to
  the smaller run is below 8, with no wall-clock budget
  - verify: integration
- **AC-20** Given `docs/LIMITS.md`
  When its "What TI11 misses" section is read
  Then it says that TI11 compares the triggers, jobs and steps of each changed workflow's committed copies at the
  merge base and at `HEAD`, matches a step inside its job by id, then name, then `run` text, then place, and reads the
  diff lines only for a workflow with an unknown copy; it names the cases that make a copy unknown (no copy read: a
  compare-API diff, `pr-number` mode, a shallow checkout; a copy past a size cap; a binary file; a shape the reader
  refuses); it no longer lists, for a workflow whose copies are known, the missing context lines, the pairing of a
  changed command by its position in the hunk, a removed step or trigger excused by a matching added line that is not
  a step's command or a trigger, a matrix written as a block list, or the 400-character and 5000-line caps as misses;
  and it names each of these: a workflow with an unknown copy keeps every miss of the line reading; a workflow renamed
  out of `.github/workflows/` with no edit whose merge-base copy is unknown gives no finding; command text inside a
  step's script (a heredoc) still counts as a test command; what is read of a `run` command folded over several lines
  in a `>` block and of one continued with a backslash at the end of a line, and what is missed; text under a step's
  `with:` is not read, so a test command an action runs from an input is not seen; `continue-on-error`, `if` and
  `timeout-minutes` are read only as a job's or a step's own key; a step with no counterpart by id, name or `run` text
  is paired with the step at its place in the job; a step moved into a job that does not run on pull requests still
  counts as moved; removing one of `pull_request` and `pull_request_target` is a finding even where the other stays or
  is added, in every spelling of `on:`; a respelled test command is a finding where its step or its job gains
  `continue-on-error: true`, a disabling `if:` or a timeout of 0 or 1 in the same change; and a job whose id changes
  has no counterpart, so such a key it already had is reported as added
  - verify: unit
- **AC-21** Given `docs/THREAT-MODEL.md` and `CHANGELOG.md`
  When residual 14 of the first and the `## [Unreleased]` section of the second are read
  Then residual 14 says that TI11 decides from the parsed copies of a changed workflow at the merge base and at
  `HEAD`, read from git objects and never from the working tree, that the merge-base copy of a workflow the change
  deletes or renames out of the folder is read too, under the caps of the existing workflow read, that the `run` text
  of a parsed copy is read whole (bounded by that read's per-file cap, no longer cut at 400 characters), and that a
  copy the reader cannot follow sends that file to the diff-line reading; its residual sentence keeps "a matching line
  elsewhere in the diff excuses a removed step" only for a workflow with an unknown copy; and one entry under a
  heading the Unreleased section already has (`### Added`, `### Changed`, `### Fixed` or `### Security`) names TI11
  and CORE-426
  - verify: unit
- **AC-22** Given a parsed diff with five entries: a deleted `.github/workflows/gone.yml`; a rename of
  `.github/workflows/ci.yml` to `docs/old-ci.yml`; a rename of `.github/workflows/b.yml` to
  `.github/workflows/old/b.yml`; a deleted `.github/workflows/bin.yml` that git shows as binary; and a modified
  `.github/workflows/sub/ci.yml`
  When `selectWorkflowReadPaths` of `@pharn-ci/core` is called with that diff and with `repoFiles` holding
  `package.json`
  Then it returns the base paths `.github/workflows/b.yml`, `.github/workflows/ci.yml` and
  `.github/workflows/gone.yml`, in that order, and no head path
  - verify: unit
- **AC-23** Given a diff that renames `.github/workflows/ci.yml` to `.github/workflows/tests.yml` and drops lines 9
  and 10 of the padded workflow (one renamed entry with its hunk), with the padded workflow at the old path on the
  base side of `testSources` and the same text without lines 9 and 10 at the new path on the head side
  When the check runs in mode `block`
  Then `report.testIntegrity.signals` holds exactly one TI11 signal, for `.github/workflows/tests.yml` at line 10, of
  severity `block`, with the detail `A step that runs tests was removed from a workflow.`
  - verify: integration

## Constraints

- **Decision recorded (owner's delegate, 2026-12-09, the N4 notes for CORE-426):** both copies TI11 compares are
  committed state, read from git objects: the base copy at the merge base (at a rename's old path) and the head copy
  at `HEAD`, never the working tree. A test fake that answers git reads may model a committed `HEAD` tree, with every
  expectation unchanged; the pull request explains each such edit (AGENTS.md rule 4).
- **Decision recorded (owner's delegate, 2026-12-10, finding G1-2 of the first run):** the trigger rule is per event
  and symmetric. Each of `pull_request` and `pull_request_target` present at the merge base and absent at `HEAD` is a
  removal, also where the other event stays or is added, in every spelling of `on:`. A block this adds in the
  precision corpus is a true positive and is listed in the pull request.
- **Reader (finding G1-1):** the workflow reader is the existing `readWorkflowLayout` of
  `packages/core/src/configChange/workflowLayout.ts` (CORE-415), extended. If the plan keeps a separate reader
  instead, the PLAN says why and names every case where the two readers can disagree on which steps a workflow has or
  which of them run tests. Either way the reader is pure, hand-written, never throws and runs in time linear in the
  copy's length; matching the steps of the two sides, and the pool of keys that keeps a moved step, are linear in the
  number of steps. A copy is read only inside the existing size caps of the changed-workflow read (200 files, 512 KiB
  per file, 16 MiB per side). No new dependency (AGENTS.md rule 6).
- `CONFIG_CHANGED_IN_DIFF` gives the same level and text as today for every input: a workflow copy its rule refuses
  today (a line over 400 characters included) is still refused for it, and every existing test of it passes
  unchanged.
- Never fail open. A workflow's copy is unknown when it was not read (no `testSources`, a side that is unavailable, a
  compare-API diff, `pr-number` mode, a shallow checkout), when it was dropped (a size cap, a binary file, a missing
  object, an unsafe path) and when it holds a construct the reader refuses (an anchor it does not resolve, for
  instance). For that workflow TI11 gives every finding today's tree gives for the same run, and every message
  today's tree gives still fires. An unknown copy is never read as "nothing changed", and never as a copy that is not
  needed: a refused or dropped copy is a distinct value from the absent base of an added file and the absent head of
  a file that left the folder. A test for each of these cases ships with the change and shows the finding today's
  tree gives (AGENTS.md rule 3); a refused shape is tested on the base side alone and on the head side alone (AC-13).
- A workflow renamed out of `.github/workflows/` with no edit, whose merge-base copy is unknown (the plain workflow
  followed by the two lines `    env: &shared` and `      A: b`, renamed to `docs/old-ci.yml`), gives no TI11 signal,
  as today: the diff holds no line for the line reader. A test with this case ships with the change, and
  `docs/LIMITS.md` names the miss (AC-20).
- Every existing test and fixture passes unchanged: every must-trigger and must-not-trigger case under
  `fixtures/test-integrity/TI11/`, the `block-filter-*`, `pass-filter-*`, `block-inplace-*`, `pass-inplace-*`,
  `warn-added-positional`, `block-modified-positional` and `pass-added-*` cases included. No test is weakened, skipped
  or deleted; a test that pins text or behaviour this SPEC changes on purpose is updated and named in the pull request
  (AGENTS.md rule 4). The existing case of `packages/core/test/ti11-workflow-source-select.test.ts` that holds a
  deleted entry keeps its input and changes only its expected base list, and the pull request names it.
- The signal keeps its id (`TI11`), its message code (`TEST_INTEGRITY_TI11`) and message text, its levels (the mode's
  severity for a removed step, a changed command, a narrowed coverage scope and a removed trigger; `warn` in every mode
  for the others), its fixed detail sentences word for word, its fix kind and hint, and its accept-label rule. There is
  at most one finding per rule per workflow file, on the first matching line, as today: a workflow that loses both
  events gives one removed-trigger finding. The policy rules (E5) are unchanged.
- Where today's tree already gives the finding the two copies give, the signal is identical: path, line, severity and
  detail. A finding about the base side (a removed step, a changed command, a narrowed scope, a removed trigger) sits
  on the line it has in the merge-base copy; a finding about the head side sits on its line in the `HEAD` copy.
- The rules keep their conditions: which commands count as test commands, the comparison by key with the report-flag
  allow-list, the coverage scope rule, the same-run rule with every gate that withdraws its excuse today (a root
  package-manager config file in the diff, a `working-directory`, a package-manager setting the workflow names, the
  Python gate, a file the diff reader cut, an added `continue-on-error: true` or disabling `if:`), the warn for an
  added step that runs only named test files with its two excuses, the rule for a local reusable workflow that no
  readable job calls, the `if:` values that count as disabling, and a timeout of 0 or 1.
- Outcomes that hold today and stay, each with a test that ships with the change, with the diff and the copies the
  case has in `testSources` and mode `block`:
  - no TI11 signal where, in the plain workflow, the Test and Lint steps change places; the job id `test` becomes
    `unit` with its steps unchanged; the Test step leaves the job `test` and stands, unchanged, as the one step of a
    new job `unit` of the same workflow; or the Test step leaves the workflow and stands, unchanged, in an added
    workflow `.github/workflows/test.yml` that runs on `pull_request`;
  - with the root script, no TI11 signal where a workflow's only test step is `      - run: npm test` at the merge
    base and `      - run: npx vitest run --coverage --coverage.reporter=lcov` at `HEAD`, or where the plain
    workflow's step `      - name: Test`, `        run: npm test` becomes `      - name: Unit tests`,
    `        run: npx vitest run --coverage`; and exactly one signal, at line 10, of severity `block`, with the
    changed-command sentence, where that step becomes `      - name: Build`, `        run: npm run build`;
  - one removed-trigger signal of severity `block` where `on:` is the block mapping `  pull_request:`,
    `  pull_request_target:` and the head text drops one of the two keys (at line 3 for `pull_request`, at line 4 for
    `pull_request_target`), and no TI11 signal where `on: [pull_request]` is rewritten as the two lines `on:`,
    `  pull_request:`;
  - with AC-16's base text and the root script: no TI11 signal where only line 15 is respelled to
    `        run: npx vitest run --coverage`, also where the job carries `    continue-on-error: true` on both sides;
    and a `block` signal at line 15 with the changed-command sentence beside the `warn` at line 16 where the head text
    also adds `        continue-on-error: true` or `        if: false` after line 15, or `    continue-on-error: true`
    after line 15 (a key of the job written below its steps);
  - with the root script, no TI11 signal for AC-17's change where the test step is respelled in place
    (`      - run: npm test` to `      - run: npx vitest run --coverage`, no `env:`);
  - two signals of severity `block` (the removed trigger at line 3, the removed step at line 10) where the plain
    workflow is deleted, and no TI11 signal where it is renamed, with no edit, to `.github/workflows/tests.yml`.
- A workflow file git shows as binary stays one finding with the fixed sentence and no line, whatever its status.
- The path-filter rule gives the same findings as today on every existing fixture and test.
- `TEST_INTEGRITY_TEXT_TRUNCATED` and every other message keep today's conditions, levels and texts, for a workflow
  whose copies decide as well.
- Core stays pure (AGENTS.md rule 1): reads live in the shared Node I/O package and core receives plain data. The
  wider read adds no git subcommand pharn-ci does not already run, no working-tree read and no network call (AGENTS.md
  rule 5), and a failed read is an unknown copy, never a thrown error.
- Nothing from a workflow's text reaches the report: a finding holds a path, a line number, a severity and one fixed
  sentence.
- `schema/report.v2.json` is unchanged; `packages/action/dist` is rebuilt (AGENTS.md rule 7); `docs/THREAT-MODEL.md`
  is updated in the same pull request; the `CHANGELOG.md` entry goes under an existing Unreleased heading.
- The precision corpus output (the frozen TypeScript and Python pull requests) is byte-identical to the run before the
  change, or the pull request lists every difference; a difference that removes a false block of the CORE-412 kind is
  expected, a block the per-event trigger rule adds is a true positive, and each one is listed. The pull request also
  states the net change in source lines.
- Line-reading code that becomes unused is deleted.
- Every growth test this change adds pads with characters that are not white space, so the command patterns run on
  long uncut `run` text (white space is collapsed before a command is matched), and asserts a ratio, never a time
  budget.
- This repository's own check runs over the change in mode `block`: no changed line of a test, source or workflow
  file is over 400 characters, so a padded input is built at run time; a workflow-shaped fixture is stored outside
  this repository's `.github/workflows/`, its copies as `.txt` files; no workflow file of this repository is edited.

## Assumptions

- AC-1 names .github/workflows/ci.yml only as a reference; it asks for no write to it
- AC-11 names .github/workflows/e2e.yml only as a reference; it asks for no write to it
- AC-13 names .github/workflows/ci.yml only as a reference; it asks for no write to it
- AC-13 names .github/workflows/e2e.yml only as a reference; it asks for no write to it
- AC-14 names .github/workflows/ci.yml only as a reference; it asks for no write to it
- AC-14 names .github/workflows/old/ci.yml only as a reference; it asks for no write to it
- AC-15 names .github/workflows/ci.yml only as a reference; it asks for no write to it
- AC-20 names .github/workflows/ only as a reference; it asks for no write to it
- AC-22 names .github/workflows/gone.yml only as a reference; it asks for no write to it
- AC-22 names .github/workflows/ci.yml only as a reference; it asks for no write to it
- AC-22 names .github/workflows/b.yml only as a reference; it asks for no write to it
- AC-22 names .github/workflows/old/b.yml only as a reference; it asks for no write to it
- AC-22 names .github/workflows/bin.yml only as a reference; it asks for no write to it
- AC-22 names .github/workflows/sub/ci.yml only as a reference; it asks for no write to it
- AC-23 names .github/workflows/ci.yml only as a reference; it asks for no write to it
- AC-23 names .github/workflows/tests.yml only as a reference; it asks for no write to it
- Every workflow path in the criteria is the path of a file inside a test's input, a fixture copy or a temporary
  repository. No file under `.github/workflows/` of this repository is written.
- The Linear ticket CORE-426 was not read in this run. The intent comes from the increment description and from the
  files it names, read as data: the coordinator's decision notes (section CORE-426, with the TI14 and TI04 stop
  decisions and the TI11 decision on finding G1-2), the shared brief, and the first run's stop note with its archived
  SPEC and grill findings G1-1 to G1-10.
- Read on today's tree (7bedd15b), this run, with today's bundled CLI over real temporary repositories, in mode
  `block` (the CLI reads both copies from git, so the cases were not run through `check()` with hand-built sources):
  AC-1, AC-6, AC-8 and AC-15 give no TI11 and no message; AC-2, AC-3 and the four workflows of AC-11 give no TI11 and
  one `TEST_INTEGRITY_TEXT_TRUNCATED`; AC-4's three workflows each give one block (the changed-command sentence, the
  removed-step sentence, the changed-command sentence); AC-5 and AC-7 give the removed-step sentence; all six
  workflows of AC-9 give nothing; AC-12 gives nothing for the block list and the matrix warn for the list under
  `with:`; AC-13's first two variants give the second workflow's finding and none for the first; AC-14's renames give
  nothing and its deletion only the trigger finding; AC-16's four workflows give only the `warn`; AC-17 gives one
  block with the changed-command sentence at line 11; the commands of AC-18 and AC-19, at a length just past 400
  characters and with 50 steps, give no TI11; AC-23's change gives nothing (run with 60 comment lines after the
  workflow on both sides, so that git reports the rename). The outcomes listed under Constraints as holding today
  were read the same way and give what the list says. Not run: the dropped and absent variants of AC-13, the `warn`
  mode of AC-1, the sizes of AC-18 and AC-19, AC-10 and AC-22 (the fixtures and the wider selection do not exist yet;
  the selection was read in `packages/core/src/workflowSources.ts`, which skips deleted entries and entries whose head
  path is not a workflow).
- Today's test-command pattern, copied into a scratch script and timed once in this run on the three commands of
  AC-19 at about 100,000 and 400,000 characters, took at most 16 milliseconds at the larger length, 3 to 6 times the
  smaller one in a single unrepeated run. The other helpers a command passes through were not timed.
- A step with no counterpart by id, name or `run` text is paired with the head step that stands at its place in the
  job, whatever the two steps are called, and the pair is judged as a changed command. This keeps what today's
  in-place rule gives: the README adoption change on a step with no id and no name passes, a renamed and respelled
  step passes, and a test step replaced by another step gives the changed-command sentence. With no head step at its
  place, the base step is a removed step. A step that moved elsewhere in the job does not take the place pairing away
  from the steps that stayed (AC-17); how places are computed is the plan's choice.
- "A step that only moved does not trigger" covers a move inside the job, to another job and to another changed
  workflow file. A base test step with no counterpart in its job is kept, as today, when a head step that has no
  counterpart at the merge base runs the same test command by today's key rule, in any changed workflow that today's
  rule lets excuse it (a local reusable workflow that no readable job calls excuses only its own steps). For a
  workflow judged by the line reader, its added lines play that part, as today. A step that an unchanged step of
  another job also runs is still a removed step, as today. A job is the same job on both sides by its id alone, so the
  steps of a job whose id changes are kept only by that rule (AC-18, third shape).
- Only the `run` text of a step is read for test commands, line by line, by today's command reader. A command inside
  a heredoc in a step's script therefore still counts. The other side of AC-7 is a new miss: today's line reader also
  reads a test command written on its own line in a block of text under a step's `with:` (an action that runs a
  command from an input), and the parsed copies do not; a corpus difference it causes is listed in the pull request.
  How a folded `run` scalar and a command continued with a backslash are read is not pinned by a criterion: the reader
  may read them line by line or refuse a shape it cannot follow, which sends the file to the line reading, and
  `docs/LIMITS.md` says which and names what stays a miss (AC-20).
- The trigger rule gives at most one finding per workflow file, as today, on the first line of the base copy that
  names a removed event (the `on:` line for a flow list or a scalar, the event's own key line in a block mapping). The
  description says each event is "a removal on its own"; this SPEC reads that as the condition for the finding, not
  as two findings where both events go, because the description also keeps the levels and the one sentence.
- Today's gate on the same-run excuse reads the added lines of the changed block for `continue-on-error: true` and a
  disabling `if:`, not for a timeout (read in `packages/core/src/signals/ti11.ts`). The description lists a timeout of
  0 or 1 among what withdraws the excuse, so AC-16 withdraws it for a timeout too, on the job and on the step. That is
  a tightening: where today's tree gives only the `warn`, the parsed copies give the `block` beside it, and a corpus
  difference it causes is listed in the pull request. A key the job or step already had at the merge base withdraws
  nothing.
- The matrix rule reads the lists under a job's `strategy.matrix`, written as a flow list or as a block list, and
  compares the same key of the same job: fewer items at `HEAD` is the reduced-matrix warn, on the line of the list's
  key in the `HEAD` copy. A list outside `strategy.matrix` is no matrix (AC-12). Both are differences from today that
  this change intends; the description names `strategy.matrix` as what is parsed.
- `continue-on-error: true`, a disabling `if:` and a timeout of 0 or 1 count on any job or step, not only on a test
  step, as today: the levels are unchanged, and narrowing the rules to test steps is not asked for. They are read as a
  job's or a step's own key, so one written under `with:` or `services:` no longer warns for a workflow whose copies
  decide (finding G1-3 of the first run, accepted there); `docs/LIMITS.md` names it (AC-20). One counts as added when
  the job or step has it at `HEAD` and its counterpart at the merge base has not, or has no counterpart. A job whose
  id changes has no counterpart, so a `continue-on-error: true` it already had warns where today's tree, with no added
  line, gives nothing; each such difference in the corpus is listed in the pull request.
- A workflow renamed out of the folder is judged like a deleted one: today's tree gives a deleted workflow the
  removed-trigger finding and the removed-step finding, so AC-14 expects both for a rename out of the folder. The
  description names only the test steps. The finding carries the diff entry's path, as every TI11 finding of a renamed
  file does today (the new path), and the lines of the merge-base copy.
- "Out of the folder" is any head path that is not a workflow file: another directory, or a subdirectory of
  `.github/workflows/`, which GitHub does not run (AC-14). "With nothing in its place" is read as: no head step of
  another changed workflow runs the same test command by the moved-step rule above.
- Judging a workflow that left the folder needs its merge-base copy, which today's read does not select. The
  selection of the existing changed-workflow read grows by those copies, with the same caps (AC-22); a deleted
  workflow that git shows as binary is still not selected, and the root `package.json` is still read at `HEAD` only
  when a head workflow is selected. When such a copy is unknown, the diff lines decide as today.
- An added workflow has no base side: every test step and trigger it holds is new, so only the head-side rules (the
  warn rules, the named-test-files warn, the path-filter rule) can fire for it, as today, now from its head copy
  (AC-11, fourth diff).
- `TEST_INTEGRITY_TEXT_TRUNCATED` keeps firing as today when the diff reader cut a workflow whose copies decide (AC-2,
  AC-3, AC-11): the other line-reading checks share that message, and narrowing it is not part of this increment.
- In AC-13's first two variants a reader that resolves the anchor may decide from the copies instead; the finding is
  the same either way. The description names an anchor the reader does not resolve as a refused construct, and
  today's reader refuses one.
- The two fixture names of AC-10 are this SPEC's choice, after the existing `block-trigger-*` names; the description
  asks only that a block-mapping case and a flow-list case exist as must-trigger fixtures. The block-mapping case
  already blocks today through the line reader, so that fixture pins a result that stays; the flow-list case is the
  one that changes.
- The N1.2 and N1.3 padding fixtures the description names are read as the padded workflow inputs of the existing
  truncation tests (a `|| true` behind 420 spaces, a file past the 5000-line cap). Those tests pass no copies, so they
  keep the line reading and stay unchanged; AC-2 and AC-3 are the same shapes with both copies, where TI11 itself now
  gives the finding.
- Other documents whose sentences about TI11's reading the change makes false (`docs/checks/test-integrity.md`, the
  size-limits section of `docs/LIMITS.md`) are corrected in the same change; only the documents of AC-20 and AC-21 are
  criteria. A doc test that pins a phrase an honest edit cannot keep is updated in the same pull request and named in
  it.
- The precision corpus re-run, the list of differences, the net source lines and the pull request text are done
  outside this pipeline, so no criterion verifies them; they are constraints on the pull request.
- The bound of AC-18 and AC-19 (a ratio below 8 at four times the size, no wall-clock budget) is the limit the
  repository's growth tests use. Every text of each size is under the 512 KiB cap of the workflow read.
- PHARN's gate discovery finds the `test` script (`vitest run`), so the criteria run at verify. No criterion is
  end-to-end; AC-14 and AC-15 use real temporary git repositories, as the existing CLI and Action tests do.
