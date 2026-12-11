---
spec_id: ti14-parsed-config-3
state: Draft
spec_content_hash: ""
spec_template: pharn-default@sha256:0ac964d307ef33dc333d1eae764877b6ea5ae4006fe3fcad4dc54ed58a0478a4
---

## Intent

TI14 tells a reviewer that a pull request lowered the coverage threshold or added a coverage exclusion in the pharn-ci
config in use (`.pharn/ci.yml`). Today it decides from the added and removed lines of the diff, one line at a time and
with no context lines; a comparison of the two exclusion lists was added later (CORE-406), and its head side is the
working tree's file. On today's tree that gives misses and false findings (CORE-426, from the 2026-11-27 review):

- a threshold whose line at the merge base is padded past the 400-character kept-line cap can be lowered, removed or
  deleted with the config, with no TI14 and no truncation message (only the general `CONFIG_CHANGED_IN_DIFF` warning);
- a padded head threshold is reported as "a value this check cannot compare" whether it went down or up;
- an item added to `coverage.file` that equals an exclusion pattern, and `./dist/**` added beside `dist/**`, are
  reported as a new exclusion;
- because the head list is the working tree's, an edit that was never committed can remove a finding (an appended
  exclusion dropped again in the working tree) or add one (an exclusion that exists only in the working tree).

The config is small and the check already parses it. TI14 should decide from what the two committed copies say: the
copy at the merge base and the copy at HEAD. Line reading stays only for the runs where one of the two is not known.
Reviewers and repository owners then get a finding that means the gate for the next pull requests got looser, and
neither padding nor a working-tree edit can buy silence. This is step 1 of CORE-426 (epic N4), which moves TI04, TI11,
TI13 and TI14 to parsed state, one signal per run. Two earlier runs of this increment stopped; what the owner's
delegate decided on them is recorded under Constraints.

## Scope

**In scope:**

- TI14 decides from the parsed copy of the config in use at the merge base and its parsed copy at HEAD, whenever both
  are known: the threshold is lowered when the head threshold is below the base threshold, removed when the base has
  one and the head has none, and an exclusion is added when a normalized head `coverage.exclude` pattern is absent at
  the base.
- One new read of committed state: the config's copy at HEAD, from git objects, in the CLI and in the Action.
- The fallback to today's diff-line reading whenever either copy is unknown, and for a config renamed onto or off the
  config path.
- Tests over a real git repository through the CLI and the Action, with fixtures for the new cases.
- `docs/LIMITS.md`, `docs/THREAT-MODEL.md` and one `CHANGELOG.md` line.
- Deleting line-reading code that the change leaves unused.

**Out of scope (non-goals):**

- TI04, TI11 and TI13: each has its own run of CORE-426.
- Which copy of the config the check itself runs with (the merge-base copy, CORE-95), and anything a gate reads: the
  head copy read here is for TI14 alone.
- The level and text of `CONFIG_CHANGED_IN_DIFF` and the copies it reads (CORE-415).
- Comparing a renamed config by its copies.
- Removing or narrowing `TEST_INTEGRITY_TEXT_TRUNCATED`, `CONFIG_BASE_UNREADABLE` or any other message when the copies
  decide.
- A CLI run without `--base`: it reads no committed copy of the config today and keeps the line reading.
- A threshold set by the workflow input or by an org policy.
- Any new signal id, message code, report field, schema change, Action input, CLI flag or setting.
- Any network call.

## Acceptance Criteria

- **AC-1** Given a real git repository whose base commit holds `.pharn/ci.yml` with line 1 `coverage:` and line 2
  `  threshold:` followed by 400 spaces and `90` (the number sits past the 400-character kept-line cap), and whose
  head commit, on a branch, makes line 2 `  threshold: 50`, with a clean working tree
  When the CLI runs `check --base <the base commit>` in test-integrity mode `block`, and the Action runs over the same
  repository as the checkout of that pull request in mode `block`, and both run once more in mode `warn`
  Then each `block` report holds exactly one TI14 signal, with severity `block`, path `.pharn/ci.yml`, line 2 and the
  detail `Coverage threshold lowered from 90 to 50.`, and one `TEST_INTEGRITY_TI14` message, and each `warn` report
  holds the same signal with severity `warn`
  - verify: integration
- **AC-2** Given two real git repositories whose base commit holds `.pharn/ci.yml` with the padded line 2 of AC-1
  (threshold 90) and an `exclude:` list below it, the head commit of the first removing only the threshold line and
  the head commit of the second deleting the config file
  When the CLI runs `check --base <the base commit>` and the Action runs over each repository, in mode `block`
  Then every report holds exactly one TI14 signal, with severity `block`, path `.pharn/ci.yml`, line 2 (the line the
  threshold had at the merge base) and the detail `Coverage threshold removed (it was 90).`
  - verify: integration
- **AC-3** Given two real git repositories whose base commit holds `.pharn/ci.yml` with line 2 `  threshold: 80`, the
  head commit of the first making line 2 `  threshold:` followed by 400 spaces and `50`, and the head commit of the
  second making it `  threshold:` followed by 400 spaces and `90`
  When the CLI runs `check --base <the base commit>` and the Action runs over each repository, in mode `block`
  Then each report of the first holds exactly one TI14 signal, with severity `block`, line 2 and the detail
  `Coverage threshold lowered from 80 to 50.`, and each report of the second holds no TI14 signal and no
  `TEST_INTEGRITY_TI14` message
  - verify: integration
- **AC-4** Given two real git repositories: in the first, both commits hold a `coverage.exclude` list with the one
  item `src/gen/**`, and the head commit appends the item `src/gen/**` to the `coverage.file` list; in the second,
  neither commit has an `exclude:` list, the head commit appends the item `src/gen/**` to the `coverage.file` list,
  and the run is given the exclusion pattern `src/gen/**` (the CLI's `--exclude`, the Action's `exclude` input)
  When the CLI runs `check --base <the base commit>` and the Action runs over each repository, in mode `block`
  Then no report holds a TI14 signal or a `TEST_INTEGRITY_TI14` message
  - verify: integration
- **AC-5** Given a real git repository whose base commit holds `.pharn/ci.yml` with a `coverage.exclude` list of the
  one item `dist/**`, and whose head commit appends the item `./dist/**` to that list
  When the CLI runs `check --base <the base commit>` and the Action runs over the repository, in mode `block`
  Then no report holds a TI14 signal or a `TEST_INTEGRITY_TI14` message
  - verify: integration
- **AC-6** Given the repository of AC-1 (a committed lowering of a padded base threshold from 90 to 50), after which
  the working tree's `.pharn/ci.yml` is rewritten, and not committed, so that line 2 is `  threshold: 90` again
  When the CLI runs `check --base <the base commit>` and the Action runs over the repository, in mode `block`
  Then each report holds exactly one TI14 signal, with severity `block`, path `.pharn/ci.yml`, line 2 and the detail
  `Coverage threshold lowered from 90 to 50.`
  - verify: integration
- **AC-7** Given a real git repository whose base commit holds `.pharn/ci.yml` with the lines `coverage:`,
  `  exclude:` and `    - dist/**`, whose head commit appends `    - src/legacy/**` as line 4, and whose working tree
  afterwards drops that line again without a commit
  When the CLI runs `check --base <the base commit>` and the Action runs over the repository, in mode `block`
  Then each report holds exactly one TI14 signal, with severity `block`, path `.pharn/ci.yml`, line 4 and the detail
  `A coverage exclusion was added to the check config, so changed files it matches leave diff coverage.`
  - verify: integration
- **AC-8** Given a real git repository whose base commit holds `.pharn/ci.yml` with a threshold of 90 and a
  `coverage.exclude` list of the one item `dist/**`, whose head commit only appends a comment line to the config, and
  whose working tree afterwards appends the item `src/**` to the exclusion list without a commit
  When the CLI runs `check --base <the base commit>` and the Action runs over the repository, in mode `block`
  Then no report holds a TI14 signal or a `TEST_INTEGRITY_TI14` message
  - verify: integration
- **AC-9** Given the repository's documents after the change
  When `docs/LIMITS.md`, `docs/THREAT-MODEL.md` and `CHANGELOG.md` are read
  Then the "What TI14 misses" section of `docs/LIMITS.md` says that TI14 compares the config's committed copies at
  the merge base and at HEAD, names the cases in which it falls back to the diff lines (a copy at HEAD that cannot be
  read or does not parse, an unreadable copy at the merge base, a diff given to `check()` without the copies, a
  config renamed onto or off the config path), and states the misses of the line reading (a padded threshold line, a
  list item that cannot be tied to its key, an item of `coverage.file` read as an exclusion) only for those cases;
  `docs/THREAT-MODEL.md` names the read of the config's copy at HEAD from git objects, never from the working tree,
  with the bounds of the merge-base read; and the Unreleased section of `CHANGELOG.md` holds, under one of its
  existing headings, a line that names TI14 and CORE-426
  - verify: unit

## Constraints

- **Decision recorded (owner's delegate, 2026-12-09, on the stopped run `ti14-parsed-config`, grill finding G1-1):**
  both copies TI14 compares are committed state. The base copy is the one at the merge base, as today. The head copy
  is read from HEAD's git objects, by the reader that reads the merge-base copy (`readConfigFileAt`) at the head
  revision, and never from the working tree. This one new git read is in scope.
- **Decision recorded (same date, grill finding G1-2):** a config renamed onto or off the config path is never
  compared by its copies. It is read by today's diff-line reader, so a lowered or removed threshold in a renamed
  config is still reported.
- **Decision recorded (same date, on the stopped run `ti14-parsed-config-2`):** `packages/cli/test/config-git-fake.ts`
  may model a committed HEAD tree, and `packages/cli/test/ac-config-at-merge-base-table.test.ts` passes each
  scenario's head copy to it, with every expectation unchanged. This is the one exception to the next constraint, and
  the pull request explains it (AGENTS.md rule 4).
- Every existing test and fixture passes unchanged, the must-trigger and must-not-trigger fixtures under
  `fixtures/test-integrity/TI14/` included. No test is weakened, skipped or deleted.
- Never fail open. Whenever either copy is unknown, TI14 gives the signals today's tree gives for the same run, and
  every message today's tree gives still fires. A copy is unknown when: the head revision cannot be read (a shallow
  clone, a missing object, a file over the size cap, a path that is not a regular file of UTF-8 text) or the head
  copy does not parse; the copy at the merge base is unreadable; a diff reaches `check()` without the copies; or the
  config is renamed onto or off the config path. An unknown copy is never read as "nothing changed". A test for each
  of these cases ships with the change and shows the finding today's tree gives (AGENTS.md rule 3).
- A copy that parses with no threshold is known to have no threshold, and one with no `coverage.exclude` list is known
  to have an empty list.
- The signal keeps its id (`TI14`), its message code (`TEST_INTEGRITY_TI14`), its levels (the effective mode's
  severity) and its detail sentences, word for word. Where today's tree already gives the finding the two copies
  give, the signal is identical: path, line, severity and detail. There is at most one threshold finding and one
  exclusion finding per config, as today.
- `TEST_INTEGRITY_TEXT_TRUNCATED`, `CONFIG_BASE_UNREADABLE`, `CONFIG_CHANGED_IN_DIFF` and the error for a merge-base
  copy that does not parse keep today's conditions, levels and texts.
- A config that git shows as binary keeps today's finding.
- The head copy read for TI14 never reaches diff coverage or any other gate, and nothing a pull request carries can
  loosen its own check through it. The check still runs with the copy at the merge base (CORE-95).
- The head read has the bounds of the merge-base read: committed objects only, a regular file of at most 1 MiB of
  UTF-8 text, no symbolic link followed, no git subcommand that pharn-ci does not already run, no network call
  (AGENTS.md rule 5). It never throws into the run: a failed read is an unknown copy.
- Core stays pure (AGENTS.md rule 1): the git read lives in the shared Node I/O package, and core receives plain data.
- Nothing from either copy's text reaches the report except the two numbers of a threshold finding, as today.
- `schema/report.v2.json` is unchanged; no new dependency (AGENTS.md rule 6); `packages/action/dist` is rebuilt
  (AGENTS.md rule 7).
- The precision corpus output (TypeScript and Python) is byte-identical, or the pull request lists every difference.
- Line-reading code that becomes unused is deleted, and the pull request states the net source lines.
- The repository's own check runs over this change in mode `block`: no changed line of a test, source or workflow
  file is over 400 characters, so a padded input is built at run time, as the existing padding tests build theirs.
- AC-10 — Given a real git repository whose base commit holds `.pharn/ci.yml` with line 2 `  threshold: 90`, whose
  head commit makes it `  threshold: 50`, and whose working tree afterwards makes it `  threshold: 90` again without a
  commit When the CLI runs `check --base <the base commit>` and the Action runs over the repository, in mode `block`
  Then each report holds exactly one TI14 signal, with severity `block`, line 2 and the detail
  `Coverage threshold lowered from 90 to 50.` A test for it, over a real git repository, ships with the change.
- AC-11 — Given two real git repositories in which the head commit renames a config file onto the config path
  `.pharn/ci.yml` (git reports a rename), the first also lowering its plain `threshold: 90` line to `threshold: 50`
  and the second also removing that line When the CLI runs `check --base <the base commit>` and the Action runs over
  each repository, in mode `block` Then each report of the first holds exactly one TI14 signal with the detail
  `Coverage threshold lowered from 90 to 50.`, and each report of the second exactly one with the detail
  `Coverage threshold removed (it was 90).` A must-trigger test for each, with its fixture, ships with the change.

## Assumptions

- AC-10 holds before the build, so it is a constraint
- AC-11 holds before the build, so it is a constraint
- Read on today's tree, this run, through the CLI and the Action over real temporary repositories: the cases of AC-1,
  AC-2 and AC-6 give no TI14; AC-3 gives "a value this check cannot compare" for both repositories; AC-4, AC-5 and
  AC-8 give one exclusion finding; AC-7 gives none; AC-10 and AC-11 give the findings they name.
- "The config in use" is `.pharn/ci.yml`, or the path the Action's `config` input or the CLI's `--config` names; the
  same rules apply to a custom path.
- HEAD is the commit `HEAD` resolves to in the checkout, the head of the `base...HEAD` diff the check already reads.
- A config the change deletes (no entry at the path in HEAD's tree, and not a rename) is a known head copy with no
  threshold and no exclusion list, so a base threshold gives the "removed" finding (AC-2). The description lists the
  unknown cases and a deleted config is not among them.
- An edit that exists only in the working tree is not part of the change under review. Where the copies decide, it
  neither removes a TI14 finding (AC-6, AC-7) nor adds one (AC-8); today's finding for AC-8 comes from the working
  tree's list and is a difference this change intends.
- In the fallback the line reader keeps every input it has today, the working tree's exclusion list included. That
  list can only add a finding there, never remove one.
- A finding the copies give sits where today's rules put it: a lowered threshold on the head copy's `threshold:`
  line, a removed threshold on the line it had at the merge base, an added exclusion on the added line that holds it.
- The two numbers in a threshold detail are written as today's tree writes them when it gives the same finding. A
  number only a parsed copy gives (its line is padded) is written in plain decimal form (`90`, `50`).
- `TEST_INTEGRITY_TEXT_TRUNCATED` keeps firing for a padded added line when the copies decide (AC-3): the description
  asks only that it still fires in the fallback, and removing an error is a gate change this run does not make.
- A CLI run without `--base` reads no committed copy of the config today, so it stays on the line reading.
- Other documents whose sentences about TI14's reading the change makes false (`docs/config.md`,
  `docs/checks/test-integrity.md`) are corrected in the same change; only the three documents of AC-9 are criteria.
- The project has a `test` script (`vitest run`) and no criterion is verified end to end, so no runner warning applies.
