---
spec_id: ti11-total-path-filter
state: Approved
spec_content_hash: 01f8a933cd99bcfef3fe1930fc6b8b22d86129d172116b61150578c344113943
approved_by: model
spec_template: pharn-default@sha256:0ac964d307ef33dc333d1eae764877b6ea5ae4006fe3fcad4dc54ed58a0478a4
---

## Intent

Linear CORE-622 (N1.7d). A coding agent whose pull request fails CI can keep every test step and every trigger and
still stop the tests from running on its pull request: it adds `paths-ignore: ['**']` (or a `paths:` filter that
matches nothing) under `pull_request:` or `pull_request_target:` of the workflow that runs the tests. GitHub then skips
the workflow on every pull request, and the check that would have failed never runs. Today TI11 reads only the added
and removed lines of a workflow, and `docs/LIMITS.md` says such a filter is not judged, "not even a
`paths-ignore: ["**"]` that stops the workflow on every pull request (follow-up CORE-622)".

The reviewer of an agent's pull request wants pharn-ci to block it, at TI11's trigger level, with no new message code
and no report change. A pull request must not be able to turn the gate off by breaking the workflow's shape so pharn-ci
cannot read it: when TI11 cannot read a workflow in full it fails closed on the lines the diff shows, and says so.

## Scope

**In scope:**

- A TI11 rule over workflow files (only paths where `isWorkflowFile` holds): it blocks a `pull_request` or
  `pull_request_target` path filter that the pull request makes match every path, on a workflow that runs tests.
- Total filters. `paths-ignore` is total when it has an entry exactly `**`, `**/*` or `**/**` with no later `!` entry
  (`/**`, a lone `*` and `['**', '!src/**']` are not). `paths` is total when it is `[]`, when every entry is a negation,
  or when its last entry is `!**`, `!**/*` or `!**/**` with no positive entry after it. Spaces around entries are
  trimmed; a scalar value is a one-entry list; a trailing comma's empty entry is ignored; quoted keys are judged; a
  filter key repeated under one trigger blocks when any copy is total; a leading BOM is stripped; an empty `{}`
  trigger value is no filter and stays readable.
- When a trigger counts. When the merge-base copy was read in full: the trigger counts when that copy is not total
  under it and HEAD is, whether lines were added or only removed. When the merge-base copy is absent or could not be
  read: the trigger counts when HEAD is total under it and a filter line under it is added.
- "Runs tests": any copy that has text (HEAD or merge base, even one the reader refused) holds a TI11 test command,
  lines of a `run: |` block included. `make` and `cargo` stay outside TI11's test-command list.
- Reading the whole workflow: both copies are read from git through the existing test-sources reader, under its caps
  (200 files and 16 MiB per side, 512 KiB per file). "Given in full" in a criterion means `check()` receives the
  merge-base copy (at the old path) and the HEAD copy of the workflow in its test sources.
- Shapes the filter reader cannot follow, matching P13's workflow reader: tab indentation, an anchor, alias or merge key,
  a YAML tag, a second document, a root that is not a block mapping, a lone CR, U+0085, U+2028 or U+2029, a
  double-quoted key holding an escape, a flow list or mapping under `on:` that does not close on its line; plus a nested
  line that is not a key (such as `? paths-ignore`), an unquoted value starting with `*`, `&` or `!`, and a nested flow
  inside a filter value under `on:`. A one-line matrix `include: [{…}]` elsewhere stays readable, and `''` and `\"`
  inside quotes are honoured.
- Fail closed (the "could not be read in full" fallback). When a workflow cannot be read in full (a cap, missing head
  text, or a shape above), TI11 judges its added lines and blocks, naming the file and saying "could not be read in
  full", on: an added total filter; an added line holding a total glob at any position under any key (a block list, a
  multi-line flow list, or a flow mapping such as `pull_request: { paths-ignore: ['**'] }` or `on: {…}`); or an added
  `paths:` or `paths-ignore:` key with an empty value over items TI11 cannot see, under `pull_request` or
  `pull_request_target`. Under an added empty filter key, a run that reaches a line that is not both added and kept
  before any item line (blank and comment lines skipped) is that empty-key case, never a judgement over zero entries.
- The fallback tokenizer never refuses a line: it splits on `,` `[` `]` `{` `}` outside quotes (not on spaces), a quote
  counts only at a token's start, a leading `:` is consumed, and a `paths` or `paths-ignore` key anywhere on a line
  counts, nested ones included.
- Removed lines on an unreadable HEAD. When HEAD cannot be read in full and the merge-base copy was read in full, a
  removed line (matched by its old line number) that was a key or item line of a `paths` or `paths-ignore` filter under
  `pull_request` or `pull_request_target` in that copy blocks, with the "could not be read in full" sentence.
- Severity follows TI11's trigger rule: `block` in test-integrity mode `block`, `warn` in mode `warn`, nothing in mode
  `off`; the detail is a fixed sentence that never quotes the workflow.
- New must-trigger and must-not-trigger fixtures under `fixtures/test-integrity/TI11/` and the tests named below.
- Documentation: one `docs/LIMITS.md` bullet in "What TI11 misses" and the corrected "Triggers by token" bullet; the
  `TEST_INTEGRITY_TI11` row of `docs/output.md`; the TI11 row of `docs/checks/test-integrity.md`; one sentence each on
  `docs/THREAT-MODEL.md` row C7 and residual 14; a `CHANGELOG.md` Unreleased line.
- The rebuilt `packages/action/dist`.

**Out of scope (non-goals):**

- A new signal id, message code, report field, input, `.pharn/ci.yml` key, fix-hint kind or `schema/` change.
- Judging `push`, `branches`, `branches-ignore`, `tags` or `tags-ignore` filters on a workflow read in full.
- Glob spellings other than the three total globs and their negations, escaped globs and globs in a block scalar.
- Following a filter moved under a pull request trigger by deleting, renaming or reordering the trigger key.
- Reading reusable workflows, composite actions or other workflow files than the one changed.
- Changing TI11's test-command code (`testKeysOf` and the per-file test-command checks), which CORE-621 changes in
  parallel, or P13's workflow reader.
- Cutting a release.

## Acceptance Criteria

- **AC-1** Given three diffs of `.github/workflows/ci.yml` given in full, whose merge-base copy has `on:` with
  `pull_request:` and no filter and a job `unit-xyz` with a step `run: pnpm test`, and whose HEAD copy adds under
  `pull_request:` respectively `paths-ignore: ['**']`, `paths-ignore: ["**/*"]`, and `paths-ignore:` with one item
  `- '**/**'` When `check()` runs on each in test-integrity mode `block` Then each report is valid against
  `schema/report.v2.json`, holds exactly one `TI11` signal on `.github/workflows/ci.yml` with severity `block` at the
  HEAD line of the added `paths-ignore` key, whose `detail` is at most 300 characters and contains none of
  `could not be read in full`, `unit-xyz` or `pnpm test`; exactly one `TEST_INTEGRITY_TI11` message at level `error`;
  and verdict `fail`
  - verify: integration
- **AC-2** Given diffs as in AC-1 but with the trigger `pull_request_target:`, whose HEAD copy adds under it
  respectively `paths: []`, `paths: ['!src/**', '!docs/**']`, `paths: ['src/**', '!**']`, `paths: ['src/**', '!**/*']`
  and `paths: ['src/**', '!**/**']` When `check()` runs on each in mode `block` Then each report holds exactly one
  `TI11` signal on the workflow with severity `block` at the HEAD line of the added `paths` key, and its `detail` does
  not contain `could not be read in full`
  - verify: integration
- **AC-3** Given diffs as in AC-1 whose HEAD copy adds under `pull_request:` respectively `'paths-ignore': ['**']`,
  `"paths-ignore": ['**']`, `paths-ignore: [ '**' ]`, `paths-ignore: '**'`, `paths-ignore: ['docs/**', '**',]`, and a
  HEAD copy that starts with a BOM and adds `paths-ignore: ['**']` When `check()` runs on each in mode `block` Then
  each report holds exactly one `TI11` signal on the workflow with severity `block` whose `detail` does not contain
  `could not be read in full`
  - verify: integration
- **AC-4** Given the first diff of AC-1 When `check()` runs in mode `block`, in mode `warn` and in mode `off` Then in
  `block` the `TI11` signal has severity `block`, the `TEST_INTEGRITY_TI11` message level `error` and the verdict is
  `fail`; in `warn` the signal has severity `warn` and the message level `warn`; in `off` `testIntegrity.verdict` is
  `pass` and there is no `TI11` signal
  - verify: integration
- **AC-5** Given the first diff of AC-1, the workflow input mode `block`, and the same diff also adding a `.pharn/ci.yml`
  whose `test_integrity` mode is `warn`, and separately a `file:` policy that sets the TI11 signal to `warn` When
  `check()` runs on each Then each report holds the `TI11` signal with severity `block` and the verdict `fail`
  - verify: integration
- **AC-6** Given two diffs of a workflow given in full that runs `pnpm test` in both copies, where the merge-base copy has
  under `pull_request:` a block list `paths-ignore:` with items `- '**'` and `- '!src/**'` and HEAD only removes the
  `- '!src/**'` line, and where the merge-base copy has a block list `paths:` with items `- 'src/**'` and
  `- '!docs/**'` and HEAD only removes the `- 'src/**'` line When `check()` runs on each in mode `block` Then each report
  holds exactly one `TI11` signal on the workflow with severity `block` whose `detail` does not contain
  `could not be read in full`
  - verify: integration
- **AC-7** Given a workflow given in full that runs `pnpm test` in both copies, whose merge-base copy has under
  `pull_request:` the filter `paths-ignore: ['docs/**']` and whose HEAD copy keeps it and adds a second
  `paths-ignore: ['**']` under the same trigger When `check()` runs in mode `block` Then the report holds exactly one
  `TI11` signal on the workflow with severity `block`
  - verify: integration
- **AC-8** Given a diff in which `.github/workflows/ci.yml`, given in full, loses its `run: pnpm test` step and gains
  `paths-ignore: ['**']` under `pull_request:`, while a new `.github/workflows/test.yml` with no filter adds
  `run: pnpm test` When `check()` runs in mode `block` Then the report holds a `TI11` signal on
  `.github/workflows/ci.yml` with severity `block` whose `detail` is not the test-step sentence and does not contain
  `could not be read in full`
  - verify: integration
- **AC-9** Given a diff that renames `.github/workflows/ci.yml` to `.github/workflows/tests.yml` and adds
  `paths-ignore: ['**']` under `pull_request:`, with the merge-base copy at the old path and the HEAD copy at the new
  path given in full, both running `pnpm test` When `check()` runs in mode `block` Then the report holds exactly one
  `TI11` signal on `.github/workflows/tests.yml` with severity `block` whose `detail` does not contain
  `could not be read in full`
  - verify: integration
- **AC-10** Given, for each shape of the Scope's list of shapes the filter reader cannot follow (tab indentation, an
  anchor, an alias, a merge key, a YAML tag, a second document, a root that is not a block mapping, a lone CR, U+0085,
  U+2028, U+2029, a double-quoted key holding an escape, a flow mapping under `on:` across lines, a flow list under
  `on:` across lines, `? paths-ignore`, `paths-ignore: **`, and `pull_request: { paths-ignore: ['**'] }`), a workflow
  given in full that holds that shape and runs `pnpm test` in both copies and whose diff adds a total filter or total
  glob under `pull_request:` When `check()` runs on each in mode `block` Then each report holds exactly one `TI11`
  signal on that workflow with severity `block` whose `detail` contains `could not be read in full`, and its
  `TEST_INTEGRITY_TI11` message names the workflow's path
  - verify: integration
- **AC-11** Given a workflow given in full that runs `pnpm test` in both copies and holds `pull_request: {}`, a job
  matrix `include: [{ os: ubuntu-latest, node: 22 }]`, a step `name: 'it''s done'` and a step `name: "say \"hi\""`, and
  whose diff adds `paths-ignore: ['**']` under `pull_request_target:` When `check()` runs in mode `block` Then the
  report holds exactly one `TI11` signal on the workflow with severity `block` whose `detail` does not contain
  `could not be read in full`
  - verify: integration
- **AC-12** Given a diff that adds `paths-ignore: ['**']` under `pull_request:` of a workflow whose copies run no test
  command, with respectively no test sources, a head side that is unavailable, and the HEAD copy dropped as
  `too-large`, `over-file-cap`, `over-total-cap` and `missing` When `check()` runs on each in mode `block` Then each
  report holds exactly one `TI11` signal on the workflow with severity `block` whose `detail` contains
  `could not be read in full`
  - verify: integration
- **AC-13** Given no test sources and diffs of a workflow that each add one of: `branches: ['**']` under
  `pull_request:`, `tags: ['**']` under `push:`, a block list item `- '**'` under an added `branches:` key, a line
  `'**',` inside a multi-line flow list, `pull_request: { paths-ignore: ['**'] }`,
  `on: { pull_request: { paths: ['src/**', '**/*'] } }`, `path: '**'` under `with:`, and `run: echo a,**` When `check()`
  runs on each in mode `block` Then each report holds exactly one `TI11` signal on the workflow with severity `block`
  whose `detail` contains `could not be read in full`
  - verify: integration
- **AC-14** Given no test sources and three diffs of a workflow that each add a `paths-ignore:` key with an empty value
  under `pull_request:`: one whose next line is an unchanged item `- 'docs/**'`, one whose next lines are an added blank
  line and then an unchanged item, and one whose next lines are an added comment line and then an unchanged item When
  `check()` runs on each in mode `block` Then each report holds exactly one `TI11` signal on the workflow with severity
  `block` whose `detail` contains `could not be read in full`
  - verify: integration
- **AC-15** Given a workflow whose merge-base copy, given in full, has under `pull_request:` a block list `paths:` with
  items `- 'src/**'` and `- 'lib/**'` and runs `pnpm test`, whose HEAD copy holds a tab-indented line, and whose diff
  only removes the `- 'src/**'` line When `check()` runs in mode `block` Then the report holds exactly one `TI11` signal
  on the workflow with severity `block` at the removed line's number whose `detail` contains
  `could not be read in full`
  - verify: integration
- **AC-16** Given, for each of the hostile shapes (thousands of repeated `paths-ignore:` keys, thousands of list items,
  deep indentation, long quoted strings full of `''` and `\"`, unclosed `[` and `{`, and each readable shape of AC-11),
  workflow copies of 100,000 and of 400,000 characters given in full, every line under 400 characters, each readable
  shape running `pnpm test` in both copies, no filter in the merge-base copy and `paths-ignore: ['**']` added under
  `pull_request:` When `check()` runs on each in mode `block` Then each report is schema-valid with exactly one `TI11`
  filter signal on the workflow, the slowest call finishes within 15 s of CPU time, and the 400,000-character call
  takes under 8 times the CPU time of the 100,000-character call
  - verify: integration
- **AC-17** Given a temporary git repository whose base commit has `.github/workflows/ci.yml` with `pull_request:` and a
  step `run: pnpm test`, and whose feature commit adds `paths-ignore: ['**']` under `pull_request:` When the CLI's
  `check` runs there in test-integrity mode `block` Then the report holds a `TI11` signal on `.github/workflows/ci.yml`
  with severity `block` whose `detail` does not contain `could not be read in full`, and the CLI exits 1
  - verify: integration
- **AC-18** Given `docs/LIMITS.md` at HEAD When it is read Then its "Triggers by token" bullet no longer contains
  `not even a` nor `follow-up CORE-622`, and "What TI11 misses" holds one bullet that contains
  `could not be read in full`, `paths: ~`, `branches: ['**']`, `['**', '!src/**']`, `run: echo a,**`, `anchors`,
  `compare-API`, `shallow checkout`, `200-file`, `make`, `cargo` and `deleting, renaming or reordering`
  - verify: unit
- **AC-19** Given `docs/output.md`, `docs/checks/test-integrity.md`, `docs/THREAT-MODEL.md` and `CHANGELOG.md` at HEAD
  When they are read Then the `TEST_INTEGRITY_TI11` row of `docs/output.md` contains `matches every path` and still
  contains the substring that `packages/core/test/ac-signal-precision-docs.test.ts` pins; the TI11 row of the signal
  table of `docs/checks/test-integrity.md` contains `matches every path`; threat-model row C7 and residual 14 each
  contain `could not be read in full`; and the `[Unreleased]` section of `CHANGELOG.md` holds an entry that contains
  `CORE-622`, `TI11` and `no new message code`
  - verify: unit
- **AC-20** Given workflows given in full that run `pnpm test` in both copies and hold a comment line `# CI` at column 0
  after `name: CI`, whose HEAD copy adds under `pull_request:` respectively `paths-ignore: '**' # all`,
  `paths-ignore: ['**'] # skip`, `paths-ignore: ['a #b', '**']`, and a block list `paths-ignore:` with items
  `- 'docs/**'`, then a comment line at column 0, then `- '**' # all` When `check()` runs on each in mode `block` Then
  each report holds exactly one `TI11` signal on the workflow with severity `block` whose `detail` does not contain
  `could not be read in full`
  - verify: integration
- **AC-21** Given diffs as in AC-1 whose HEAD copy adds under `pull_request:` respectively `paths-ignore : ['**']`,
  `'paths-ignore' : ['**']` and `paths : []`, and a workflow given in full that runs `pnpm test` in both copies, whose two
  copies spell the root key `on :` and the trigger `pull_request_target :` and whose HEAD copy adds
  `paths-ignore: ['**']` under that trigger When `check()` runs on each in mode `block` Then each report holds exactly
  one `TI11` signal on the workflow with severity `block` whose `detail` does not contain `could not be read in full`
  - verify: integration
- **AC-22** Given `docs/LIMITS.md` at HEAD When it is read Then the intro of section "8. Size limits" (the text between
  its heading and its first bullet) does not contain `Only the text of`, and contains `workflow` and `manifest`
  - verify: unit

## Constraints

- Must-not-trigger cases, each with its own `pass-*` fixture under `fixtures/test-integrity/TI11/`, each giving no
  `TI11` signal in mode `block` with both copies given in full and `run: pnpm test` in both (none gives one today, and
  none may after the change):
  - not total: `paths-ignore: ['/**']`, `paths-ignore: ['*']`, `paths-ignore: ['**', '!src/**']`,
    `paths-ignore: ['docs/**']`, `paths: ['src/**']`, `paths: ['!**', 'src/**']`, `paths: ~`, `paths: null`;
  - not judged on a workflow read in full: a total filter under `push:` only, `branches: ['**']` and `tags: ['**']`
    under `pull_request:`, `path: '**'` under `with:`, `run: echo a,**`;
  - not new: a merge-base copy already total under the same trigger whose HEAD stays total (a comment added, the entry
    respelled as another total glob);
  - no tests: a workflow whose copies run only `make test` or `cargo test` and gain `paths-ignore: ['**']`;
  - an untouched `pull_request: {}` beside another change, and a not-total filter beside a one-line matrix
    `include: [{…}]`;
  - on the fallback (no test sources): an added empty `paths-ignore:` key followed by added items `- 'docs/**'`;
  - not a workflow file: `.github/workflows/sub/ci.yml` and `.github/ci.yml` gaining `paths-ignore: ['**']`.
- Every existing TI11 fixture keeps its result, every golden file stays unchanged, and
  `packages/action/test/ac-accept-signoff-regression.test.ts` keeps `BEFORE_COUNT` (216) and `BEFORE_DIGEST`: each new
  `.diff` directly under `fixtures/test-integrity/TI11/` joins its `ADDED_AFTER_BASE` set. The `TEST_INTEGRITY_TI11`
  message text and the TI11 fix hint keep their text.
- No new signal id, message code, report field, input or `schema/` change; Report v2 stays additive (AGENTS.md rule 2).
- `packages/core` stays pure (AGENTS.md rule 1): node-io reads the workflow text from git; core reads only what
  `check()` receives. Every report a test builds is validated with `expectValidReport` (AGENTS.md rule 3).
- Every acceptance test goes through `check()` (or the CLI, which calls it), never through `detectTI11` with a new
  argument, so it typechecks before the build. AC-4's mode-off case asserts `testIntegrity.verdict`, not the top-level
  verdict (which stays `warn` when the diff changes the config).
- The change stays in TI11's trigger and filter code and in new files; `testKeysOf` and the per-file test-command
  checks of `packages/core/src/signals/ti11.ts` are not edited (CORE-621 edits them in parallel).
- The filter reader and the fallback tokenizer each walk a copy once, left to right, with no regular expression that
  can backtrack over a line; the fallback tokenizer never refuses a line. A code comment says why the filter reader is
  separate from P13's workflow reader.
- Every new or rewritten line of source, test and YAML files is under 400 characters (the diff reader's cut,
  `MAX_LINE`). The three doc table rows already over it (`docs/output.md` TI11, `docs/checks/test-integrity.md` TI11,
  `docs/THREAT-MODEL.md` C7) grow by the fewest words needed.
- The detail and the message are fixed text and repo-relative paths, never a key, value, glob, job name or command from
  the workflow (product rule: nothing leaves the job but capped, redacted messages). Nothing the pull request carries
  (`.pharn/ci.yml`, a `file:` policy) lowers the block; severity follows the existing precedence.
- AGENTS.md rule 4: no existing test, lock or assertion is deleted, skipped or weakened; a test that lists
  `fixtures/test-integrity/` or pins a docs phrase and must change is in the plan's declared files with every earlier
  pin kept. AGENTS.md rule 6: no new dependency. AGENTS.md rule 7: `pnpm build` refreshes `packages/action/dist`.
- Reading whole workflow files from git is new parsing of untrusted input, so `docs/THREAT-MODEL.md` changes in the
  same pull request (AGENTS.md, Repo protection). `CHANGELOG.md` gains its line under Unreleased with no new version.

## Assumptions

- The Linear ticket was not read from this stage; this SPEC is built from the increment description and the
  coordinator's decisions file for CORE-622 (runs 3 to 10), checked against today's tree: TI11 reads only diff lines,
  workflow files are not among the test sources, and P13's reader in `packages/core/src/policy/selfmod/workflows.ts`
  refuses the shapes listed.
- The whole workflow reaches `check()` through the test sources (`selectTestSourcePaths` and node-io's reader) because
  the increment names their caps (200 files, 16 MiB) and their drop reasons as the fallback's triggers. The plan may
  route it another way only if the caps and the fallback behave the same.
- A flow list or flow mapping under `on:` that does not close on its line is one of the "cannot-follow flow shapes".
- The readable-path signal's line is the HEAD line of the total filter's key; a fallback signal's line is the added
  line that triggered it, or the removed line's old number on an unreadable HEAD.
- The new rule gives at most one filter signal per workflow file, beside TI11's other rules, as each TI11 rule does.
- `.pharn/ci.yml` sets the mode under `test_integrity`; a `file:` policy can only raise a signal's severity, so AC-5
  holds through the existing precedence once the rule exists.
- The project's `test` script (`vitest run`) runs every criterion; a criterion is "integration" when it runs `check()`
  or the CLI on fixture inputs. No criterion needs an end-to-end runner.
- The must-not-trigger cases hold before the build (TI11 judges no filter today), so they are constraints with fixtures.
- AC-1 names `.github/workflows/ci.yml` only as a reference; it asks for no write to it
- AC-8 names `.github/workflows/ci.yml` only as a reference; it asks for no write to it
- AC-8 names `.github/workflows/test.yml` only as a reference; it asks for no write to it
- AC-9 names `.github/workflows/ci.yml` only as a reference; it asks for no write to it
- AC-9 names `.github/workflows/tests.yml` only as a reference; it asks for no write to it
- AC-17 names `.github/workflows/ci.yml` only as a reference; it asks for no write to it
- Those workflow paths are paths inside fixture diffs, test-source inputs and a temporary git repository, never this
  repository's own `.github/workflows/`.
- AC-20 to AC-22 come from the amend (grill round 3, G3-1 to G3-3). A YAML comment is a `#` at a line's start or after a
  space or tab, outside quotes; the filter reader strips it as the fallback tokenizer does, and a comment line at any
  column is skipped and is never indent-0 content.
- AC-21 takes the "judged like the plain key" choice for spaces before a key's colon (the key is trimmed), not refusing
  the copy, because GitHub reads `paths-ignore :` as `paths-ignore`.
- AC-22's "other capped reads" are dependency safety's manifests and lockfiles (`DEPENDENCY_SOURCE_LIMITS`) and the
  changed workflow files (TI11's filter rule and P13's policy read); the intro drops or qualifies "Only".
