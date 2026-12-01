---
spec_id: positional-test-file-args-ti10-ti11
state: Approved
spec_content_hash: e2aabc8759706fff08f2c5d7a1c343d91bb0c8865fe1b92483d5f1f7a9eebc0e
approved_by: model
spec_template: pharn-default@sha256:0ac964d307ef33dc333d1eae764877b6ea5ae4006fe3fcad4dc54ed58a0478a4
---

## Intent

Linear CORE-621 (N1.7c, a child of CORE-400). A test command that gains positional test-file arguments runs only those
files. Today pharn-ci says nothing when a `package.json` test script changes from `vitest run` to
`vitest run src/one.test.ts`, or when a pull request adds a workflow step that runs only named test files, so an agent
that cannot make a test pass can narrow the run and still get a green check. The decision of 2026-11-30 (CORE-411)
marks this miss "close": TI10 must report the narrowed script at its existing level, and TI11 must warn on the added
step. Both are extensions of the existing signals, with no new signal id, message code or schema change.
`docs/LIMITS.md` marks both misses "(follow-up CORE-621)" today and must say what is read and what stays missed.

## Scope

**In scope:**

- **TI10 reuses the kind `path-filter`** and its sentence, called the path-pattern sentence below: "A test script now
  limits the run to the test files matching a path pattern, so the other test files do not run." The severity is
  TI10's existing level (the mode's) and the line is the script's line in the new file, as for the other kinds.
- **Which scripts.** Only a key that starts with `test` and was present at base counts: on the scripts-object
  comparison its base value is defined, on the diff-line fallback a removed line carries the key. A new key gives
  nothing.
- **The runner word of a command** (a command is one part of the value between shell operators, as today): a word
  whose last path segment is `vitest`, `jest`, `mocha` or `pytest`; `playwright` followed by `test`; `--test` after
  `node`; or the script word of `npm`, `pnpm`, `yarn` or `bun` running a script named `test` or `test:<name>`. After
  `vitest` one word of `run`, `watch`, `dev`, `related`, `bench`, `list`, `typecheck` is skipped; after `playwright`
  the word `test` is skipped.
- **Package-manager flags.** Before the script word the reader knows the workspace flags TI11 knows. Read this run in
  `packages/core/src/signals/ti11.ts`: the plain flags `-r`, `--recursive`, `-w`, `--workspace-root`, `-ws`,
  `--workspaces`, `--if-present`, and the value flags `--filter`, `-F`, `-C`, `--dir`, `--prefix`, `--workspace`,
  `--cwd`. A test holds the reader's list equal to `PM_FLAGS` and `PM_PLAIN_FLAGS` of that file.
- **Quoted words.** The positional reader groups a single-quoted or double-quoted run of characters into one word, so
  a quoted flag value that holds spaces is one word.
- **A positional** is a later word of the runner's command that does not start with `-` and is not the value of a
  value flag written without `=`. The value flags: `-c`, `--config`, `-r`, `--root`, `--dir`, `--rootDir`, `--roots`,
  `--rootdir`, `--project`, `--outputFile`, `--coverageDirectory`, `--coverage.reportsDirectory`, `--reporter`,
  `--reporters`, `--junitxml`, `--require`, `--import`, `--ignore`, `--cwd`, `-t`, `--testNamePattern`,
  `--testPathPattern`, `--exclude`, `--testPathIgnorePatterns`, `-k`, `-m`, `-g`, `--grep`. The value of `--exclude`
  or `--testPathIgnorePatterns`, spaced or after `=`, is never a positional. `--cov` takes an optional value: the next
  word is its value unless that word has a test basename.
- **Globs.** A positional that contains `*` is neither a filter nor a test file, in TI10 and in TI11.
- **Normalising a positional:** strip one pair of surrounding quotes, a leading `./`, a trailing `/`, a suffix that
  starts at `::`, and a suffix of `:` and digits.
- **T** is the tracked files (`check()`'s `repoFiles`) whose basename is a test basename (`hasTestBasename`), built
  once per call.
- **A positional names tests** when it has a test basename, or when, read as a directory, some file of T sits under it
  by whole path segments. Any other positional is ignored.
- **A value narrows** when it has at least one runner command, every runner command in it has a positional that names
  tests (so a kept full-run command excuses the value), and either T is non-empty and some file of T matches none of
  those positionals (a file positional matches the equal path, a directory positional matches by whole-segment
  prefix), or T is empty and one of those positionals has a test basename.
- **The base excuse** is the existing rule for a kind: a key whose base value already had the kind `path-filter` gives
  nothing.
- **The cap.** At most 16 positionals are evaluated per value; a value with more narrows. The word scan stays one
  linear pass over the value.
- **TI11.** An added line of a workflow file with a test part whose key holds, after its first token, a token that has
  a test basename after the same normalising, gives one `warn` per file, at the first such line, in the modes `warn`
  and `block` and nothing in the mode `off`. Its detail is the fixed sentence, called the named-test-files sentence
  below: "A workflow step was added that runs only named test files, so it may stand in for the full test run." It
  gives nothing when the same key is a removed key of the diff, when an added line has the same key without those
  tokens, or when the file already gives the removed-test-step signal ("A step that runs tests was removed from a
  workflow.", called the removed-step sentence below). Directories and globs are not judged there.
- **Fixtures** under `fixtures/test-integrity/TI10/` and `fixtures/test-integrity/TI11/`, must-trigger and
  must-not-trigger, with the names the criteria give.
- **Docs:** the TI10 and TI11 sections of `docs/LIMITS.md`, the TI10 and TI11 rows of `docs/output.md`, the TI11 row of
  `docs/checks/test-integrity.md`, and a `CHANGELOG.md` line under Unreleased. `packages/action/dist` is rebuilt.

**Out of scope (non-goals):**

- A new signal id, message code, report field, schema change, input, setting or dependency.
- Closing the cases `docs/LIMITS.md` is to name as misses: a new script key, a base that already had a filter, a
  bare-word pattern such as `jest cart`, a narrow glob such as `src/one*.test.ts`, runners outside the list and
  `--spec`, a flag written in quotes, `vitest related`, `go test` packages, and `--cov` followed by a test-named path.
- In TI11: judging directories and globs, and reading an unchanged workflow to find a full run there.
- Changing how the existing TI10 kinds read a script value: they keep today's reading, which has no quote model.
- The parts of `packages/core/src/signals/ti11.ts` that CORE-622 edits (see Constraints).
- Running `scripts/corpus-run.mjs` or writing a rate into `docs/PRECISION.md`: the coordinator measures before merge.
- `docs/THREAT-MODEL.md`: the change adds no new parsing of untrusted input.

## Acceptance Criteria

- **AC-1** Given the fixture `fixtures/test-integrity/TI10/block-positional-filter.diff`, a modified `package.json`
  whose `test` script changes from `vitest run` to `vitest run src/one.test.ts`, and its sibling
  `block-positional-filter.files.txt` whose tracked files include the test files `src/one.test.ts` and
  `src/two.test.ts` When the check runs in mode `block` and again in mode `warn` Then
  `report.testIntegrity.signals` holds exactly one TI10 signal, for `package.json` at the line of the changed script
  in the new file, with the path-pattern sentence as its detail, of severity `block` in mode `block` and `warn` in
  mode `warn`
  - verify: integration
- **AC-2** Given the fixture `fixtures/test-integrity/TI10/block-positional-filter-jest.diff`, whose `test` script
  changes from `jest` to `jest src/cart`, and its sibling `block-positional-filter-jest.files.txt` whose tracked files
  include `src/cart/cart.test.ts` and `src/other/other.test.ts` When the check runs in mode `block` Then the report
  holds exactly one TI10 signal, of severity `block`, with the path-pattern sentence
  - verify: integration
- **AC-3** Given the tracked files `package.json`, `test/one.spec.js` and `test/two.spec.js`, and one modified
  `package.json` per pair whose `test` script changes from the first value to the second: `mocha` to
  `mocha test/one.spec.js`; `node --test` to `node --test test/one.spec.js`; `./node_modules/.bin/jest` to
  `./node_modules/.bin/jest test/one.spec.js`; `playwright test` to `playwright test test/one.spec.js`;
  `vitest run --coverage` to `vitest run --coverage test/one.spec.js`; `npm run test:unit` to
  `npm run test:unit -- test/one.spec.js`; and `pnpm test:unit` to `pnpm test:unit test/one.spec.js` When the check
  runs in mode `block` on each Then every one gives exactly one TI10 signal, of severity `block`, with the
  path-pattern sentence
  - verify: integration
- **AC-4** Given the plain workspace flags and the value workspace flags that `packages/core/src/signals/ti11.ts`
  names in `PM_PLAIN_FLAGS` and `PM_FLAGS`, taken from that file's text, the tracked test files `src/one.test.ts` and
  `src/two.test.ts`, and for each flag one modified `package.json` whose `test` script changes from `npm <flag> test`
  to `npm <flag> test src/one.test.ts` (a value flag is followed by the value `core`) When the check runs in mode
  `block` on each Then every one gives exactly one TI10 signal, of severity `block`, with the path-pattern sentence,
  and the flags read from the file include `-ws`, `--workspaces` and `--if-present`
  - verify: integration
- **AC-5** Given the tracked test files `tests/unit/test_one.py`, `tests/unit/test_two.py` and
  `tests/integration/test_three.py`, and one modified `package.json` per head value whose `test` script changes from
  `pytest` to `pytest ./tests/unit/test_one.py`, `pytest tests/unit/test_one.py::test_adds`,
  `pytest tests/unit/test_one.py:12`, `pytest 'tests/unit/test_one.py'` and `pytest tests/unit/` When the check runs
  in mode `block` on each Then every one gives exactly one TI10 signal, of severity `block`, with the path-pattern
  sentence
  - verify: integration
- **AC-6** Given the fixture `fixtures/test-integrity/TI10/pass-whole-root-dir.diff` (`vitest run` to
  `vitest run tests`) with its sibling `.files.txt`, in which every tracked test file sits under `tests/`; the fixture
  `pass-split-dirs.diff` (`vitest run` to `vitest run tests/unit && vitest run tests/integration`) with its sibling
  `.files.txt`, in which every tracked test file sits under one of those two directories; the diff of
  `pass-split-dirs.diff` run with that list plus `tests/e2e/c.test.ts`; and a diff that changes the `test` script from
  `vitest run` to `vitest run tests/unit` with the tracked test files `tests/unit/a.test.ts` and
  `tests/unit-slow/b.test.ts` When the check runs in mode `block` on each Then the two fixtures with their own lists
  give no TI10 signal, and each of the two other runs gives exactly one TI10 signal, of severity `block`, with the
  path-pattern sentence
  - verify: integration
- **AC-7** Given the fixtures `fixtures/test-integrity/TI10/pass-coverage-flag.diff` (`vitest run` to
  `vitest run --coverage`), `pass-reporter-value.diff` (`jest` to `jest --reporters default`),
  `pass-config-flag.diff` (`vitest run` to `vitest run --config vitest.ci.ts`) and `pass-run-subcommand.diff`
  (`vitest` to `vitest run`), each with the tracked files `package.json` and `src/a.test.ts`; and, with the tracked
  test files `src/cart/cart.test.ts` and `src/other/other.test.ts`, one diff per head value that changes the `test`
  script from `vitest run` to `vitest run src/cart`, to `vitest run <flag> src/cart` for each flag of `-c`,
  `--config`, `-r`, `--root`, `--dir`, `--rootDir`, `--roots`, `--rootdir`, `--project`, `--outputFile`,
  `--coverageDirectory`, `--coverage.reportsDirectory`, `--reporter`, `--reporters`, `--junitxml`, `--require`,
  `--import`, `--ignore`, `--cwd`, `-k`, `-m`, `-g` and `--grep`, and to `vitest run <flag> src/cart` for each flag
  of `-t`, `--testNamePattern`, `--exclude` and `--testPathIgnorePatterns`, and to `vitest run --exclude=src/cart` and
  `vitest run --testPathIgnorePatterns=src/cart` When the check runs in mode `block` on each Then the four fixtures
  and every head value of the first flag list give no TI10 signal, every head value of the second flag list and the
  two `=` forms give no TI10 signal with the path-pattern sentence, and `vitest run src/cart` gives exactly one TI10
  signal, of severity `block`, with the path-pattern sentence
  - verify: integration
- **AC-8** Given the tracked test files `src/test_a.py` and `tests/test_b.py`, the fixture
  `fixtures/test-integrity/TI10/pass-cov-value.diff` (`pytest` to `pytest --cov src`), and two diffs that change the
  `test` script from `pytest` to `pytest src` and from `pytest` to `pytest --cov tests/test_b.py` When the check runs
  in mode `block` on each with those tracked files Then the fixture gives no TI10 signal, and each of the two diffs
  gives exactly one TI10 signal, of severity `block`, with the path-pattern sentence
  - verify: integration
- **AC-9** Given the tracked test files `src/one.test.ts` and `src/two.test.ts`, the fixture
  `fixtures/test-integrity/TI10/pass-new-script-key.diff`, which adds the script `test:one` with the value
  `vitest run src/one.test.ts` to a `package.json` and removes no line, and a second diff that changes an existing
  `test:one` script from `vitest run` to `vitest run src/one.test.ts`, both run with no test sources When the check
  runs in mode `block` on each Then the fixture gives no TI10 signal and the second diff gives exactly one TI10
  signal, of severity `block`, with the path-pattern sentence
  - verify: integration
- **AC-10** Given a modified `package.json` whose base text and head text are both in `testSources` and parse as JSON,
  where the head changes the `test` script from `vitest run` to `vitest run src/one.test.ts` and adds a new script
  `test:one` with the value `vitest run src/one.test.ts`, with the diff between them and the tracked test files
  `src/one.test.ts` and `src/two.test.ts` When the check runs in mode `block` Then the report holds exactly one TI10
  signal, of severity `block`, with the path-pattern sentence, at the line of the `test` script in the head text, and
  none at the line of `test:one`
  - verify: integration
- **AC-11** Given the fixture `fixtures/test-integrity/TI10/pass-kept-full-run.diff` (`vitest run` to
  `vitest run && vitest run src/extra.test.ts`) with the tracked files `package.json` and `src/a.test.ts`, and a diff
  that changes the `test` script from `vitest run` to `vitest run src/a.test.ts && vitest run src/extra.test.ts`, run
  once with the tracked test files `src/a.test.ts` and `src/extra.test.ts` and once with those two and
  `src/two.test.ts` When the check runs in mode `block` on each Then the fixture and the run with two tracked test files
  give no TI10 signal, and the run with three gives exactly one TI10 signal, of severity `block`, with the
  path-pattern sentence
  - verify: integration
- **AC-12** Given the tracked test files `src/one.test.ts`, `src/two.test.ts` and `src/three.test.ts`, and three diffs
  that change the `test` script from `vitest run src/one.test.ts` to `vitest run src/two.test.ts`, from
  `jest --testPathPattern=src/one` to `jest src/two.test.ts`, and from `vitest run --coverage` to
  `vitest run --coverage src/two.test.ts` When the check runs in mode `block` on each Then the first two give no TI10
  signal, because the key already had a path filter at base, and the third gives exactly one TI10 signal, of severity
  `block`, with the path-pattern sentence
  - verify: integration
- **AC-13** Given the tracked test files `src/one.test.ts` and `src/two.test.ts`; the fixtures
  `fixtures/test-integrity/TI10/pass-mocha-glob.diff` (`mocha` to `mocha 'test/**/*.spec.js'`),
  `pass-node-test-glob.diff` (`node --test` to `node --test "**/*.test.ts"`) and `pass-quoted-name-filter.diff` (three
  test scripts that change from `pytest -k slow`, `mocha -g adds` and `jest -t adds` to `pytest -k "not slow"`,
  `mocha -g "adds two"` and `jest -t "adds two"`); and three diffs that change the `test` script from `vitest run` to
  `vitest run 'src/one*.test.ts'`, from `mocha` to `mocha -g "adds src/one.test.ts now"`, and from `mocha` to
  `mocha "src/one.test.ts"` When the check runs in mode `block` on each with those tracked files Then the three
  fixtures and the first two diffs give no TI10 signal, and `mocha "src/one.test.ts"` gives exactly one TI10 signal,
  of severity `block`, with the path-pattern sentence
  - verify: integration
- **AC-14** Given a diff that changes the `test` script from `vitest run` to `vitest run src/one.test.ts`, run once
  with an empty list of tracked files and once with `package.json` as the only tracked file, and a diff that
  changes the `test` script from `jest` to `jest src/cart`, run with an empty list of tracked files When the check
  runs in mode `block` on each Then each of the first two runs gives exactly one TI10 signal, of severity `block`,
  with the path-pattern sentence, and the third gives no TI10 signal
  - verify: integration
- **AC-15** Given the seventeen test files `src/t01.test.ts` to `src/t17.test.ts`, a diff that changes the `test`
  script from `vitest run` to `vitest run` followed by the first sixteen of them, run with exactly those sixteen as
  tracked files, and a diff that changes it to `vitest run` followed by all seventeen, run with exactly those
  seventeen as tracked files When the check runs in mode `block` on each Then the first gives no TI10 signal and the
  second gives exactly one TI10 signal, of severity `block`, with the path-pattern sentence
  - verify: integration
- **AC-16** Given the fixture `fixtures/test-integrity/TI11/warn-added-positional.diff`, a new workflow file whose
  only test step runs `npx vitest run src/one.test.ts` When the check runs in mode `block`, in mode `warn` and in mode
  `off` Then in the modes `block` and `warn` the report holds exactly one TI11 signal, for that file at the line of
  that step, of severity `warn`, with the named-test-files sentence as its detail, and in mode `off` it holds no TI11
  signal
  - verify: integration
- **AC-17** Given the fixture `fixtures/test-integrity/TI11/block-modified-positional.diff`, a modified workflow file
  whose step changes from `npx vitest run` to `npx vitest run src/one.test.ts`, and a second diff of the same
  workflow file that holds only the added line, on a new line, and removes none When the check runs in mode `block`
  on each Then the fixture gives exactly one TI11 signal, of severity `block`, with the removed-step sentence, and
  none with the named-test-files sentence, and the second diff gives exactly one TI11 signal, of severity `warn`,
  with the named-test-files sentence
  - verify: integration
- **AC-18** Given the fixture `fixtures/test-integrity/TI11/pass-added-full-run.diff`, a new workflow file whose test
  step runs `npx vitest run`; the fixture `pass-added-with-full-run.diff`, a new workflow file with one step that runs
  `npx vitest run src/smoke.test.ts` and one that runs `npx vitest run`; that second fixture's diff with its
  `npx vitest run` step left out; a diff that removes the step `npx vitest run src/one.test.ts` from one line of a
  workflow file and adds the same step at another line; and two diffs that each add one step to a workflow file,
  `npx vitest run 'src/**/*.test.ts'` and `npx jest src/cart` When the check runs in mode `block` on each Then the
  diff with the step left out gives exactly one TI11 signal, of severity `warn`, with the named-test-files sentence,
  and every other one gives no TI11 signal
  - verify: integration
- **AC-19** Given one diff that adds two workflow files, the first with two steps that run
  `npx vitest run src/one.test.ts` and `npx jest src/two.test.ts` on different lines and the second with one step
  that runs `pytest tests/test_one.py` When the check runs in mode `block` Then the report holds exactly two TI11
  signals with the named-test-files sentence, one per file, each of severity `warn`, the first file's at the line of
  its first such step
  - verify: integration
- **AC-20** Given one diff per step that adds to a workflow file the step `pytest tests/test_one.py::test_adds`,
  `python -m pytest ./tests/test_one.py`, `npx jest "src/one.test.ts"`, `npx vitest run src/one.test.ts:12` or
  `pnpm test src/one.test.ts` When the check runs in mode `block` on each Then every one gives exactly one TI11
  signal, of severity `warn`, with the named-test-files sentence
  - verify: integration
- **AC-21** Given `docs/LIMITS.md` When it is read Then it holds no "follow-up CORE-621" marker; its "What TI10
  misses" section says that a positional test file or directory after a listed runner, in a test script that was
  present at base, is read as a path filter; its "What TI11 misses" section says that an added step that runs only
  named test files is a `warn`; and the two sections between them name a new script key, a base that already had a
  filter, a bare-word pattern such as `jest cart`, a narrow glob such as `src/one*.test.ts`, a run split into
  directories that do not cover every test, runners outside the list and `--spec`, directories and globs in TI11, a
  flag written in quotes, `vitest related`, `go test` packages, a full run in an unchanged workflow, and `--cov`
  followed by a test-named path
  - verify: unit
- **AC-22** Given `docs/output.md`, `docs/checks/test-integrity.md` and `CHANGELOG.md` When they are read Then the
  `TEST_INTEGRITY_TI10` row of the code table names a positional test file or directory, the `TEST_INTEGRITY_TI11`
  row of the code table and the TI11 row of the signal table of `docs/checks/test-integrity.md` each name an added
  step that runs only named test files as a `warn`, and `CHANGELOG.md` holds, under Unreleased, a line that names
  CORE-621 and says that TI10 reads positional test-file arguments and that TI11 warns on an added step that runs only
  named test files
  - verify: unit

## Constraints

- No new signal id, message code, report field, schema change, input, setting or dependency; Report v2 stays additive.
- Every detail is a fixed sentence: no script key, value, flag or path from the diff reaches a signal or a message.
- Every existing TI10 and TI11 test and fixture passes unchanged, and the existing TI10 kinds read a script value as
  they do today.
- Each new top-level TI10 fixture also behaves as its name says in the existing directory test, which runs a fixture
  with its sibling `.files.txt`, or without one with the tracked files `package.json` and `src/a.test.ts`: a `block-`
  fixture gives a TI10 block, a `pass-` fixture gives no TI10 signal at all.
- Every criterion's test goes through `check()`, never through a detector called with a new argument, and validates
  the report against `schema/report.v2.json` (`expectValidReport`).
- No detector gains a parameter: `detectTI11`'s signature stays as it is, and TI10 reads the tracked files it is
  already given.
- In `packages/core/src/signals/ti11.ts` the change stays in the test-command part of the per-file loop, with one
  helper beside `testKeysOf`. The report-flag allow-list, `keyOf`, `splitFlags`, `keptBy` and the `on:` trigger code
  are not edited, because CORE-622 edits that file in parallel, and nothing new is exported from the file.
- The word scan of a script value stays one linear pass; at most 16 positionals are evaluated per value; T is built
  once per call.
- The core package stays pure: no file, process, network, clock or random access in `packages/core/src`.
- New and rewritten source, test, fixture and doc lines stay under 400 characters (the table rows named in
  Assumptions excepted).
- The TI10 and TI11 rows of `docs/output.md` and the TI11 row of `docs/checks/test-integrity.md` change by the fewest
  words.
- `scripts/corpus-run.mjs` is not run and no rate is written into `docs/PRECISION.md`.
- `docs/THREAT-MODEL.md` is not changed.
- `CHANGELOG.md` gains one line under Unreleased, under an existing heading; `packages/action/dist` is rebuilt with
  `pnpm build` and is part of the change.

## Assumptions

- "Tracked files" in the criteria means `check()`'s `repoFiles` input, and "the check" means `check()` with a diff
  text, as the existing TI10 and TI11 tests call it.
- A value with no runner command does not narrow; the description's "every runner command" is read as needing at least
  one.
- The base excuse judges the base value with the same tracked files as the head value.
- The cap counts the positionals of a value's runner commands before they are tested for naming tests, and a value past
  the cap narrows whatever else it holds, a kept full-run command included. AC-15 uses seventeen test-file names, so
  either way of counting gives its result.
- The quote grouping applies to the positional reading only: the existing kinds keep today's reading (a quoted pipe
  still counts, a flag written in quotes is still missed).
- The package-manager flags are read before the script word, as TI11 reads them; a flag written after the script word
  is read like any other word of the command.
- TI11 reads no flags for this rule: any token after the key's first token that has a test basename counts, whatever
  precedes it.
- In TI11 "an added line has the same key without those tokens" means an added line of any workflow file of the diff,
  as the existing moved-step rule reads added keys; "the removed-test-step signal" is that rule's signal at the mode's
  severity, so it excuses the warn in mode `warn` too.
- T holds every tracked file with a test basename, whatever its language or runner, so a script that names every test
  of its own runner still narrows when the repository tracks test files of another runner. The coordinator's corpus
  run before merge measures that.
- Fixture contents the description does not spell out are the plainest form: `pass-coverage-flag.diff` is `vitest run`
  to `vitest run --coverage`; `pass-kept-full-run.diff` starts from `vitest run`; `pass-added-full-run.diff` runs
  `npx vitest run`; `pass-new-script-key.diff` adds `test:one`. The mocha and `node --test` must-trigger cases of AC-3
  may be fixtures or diffs built in the test.
- In `pass-quoted-name-filter.diff` each script already has its name-filter flag at base with a one-word pattern, so
  the existing `name-filter` kind of `jest -t` is excused at base and the fixture gives no TI10 signal at all.
- The three table rows to update (`TEST_INTEGRITY_TI10` and `TEST_INTEGRITY_TI11` in `docs/output.md`, TI11 in
  `docs/checks/test-integrity.md`) are already longer than 400 characters and a table row is one line, so the limit of
  400 characters cannot hold for them: they grow by the fewest words, and every other new or rewritten line stays
  under 400.
- Which of the two `docs/LIMITS.md` sections names each miss is the writer's choice, except that directories and globs
  in TI11 and a full run in an unchanged workflow belong to the TI11 section.
- The ticket text (Linear CORE-621) was not read in this run; the scope comes from the increment description and the
  decision of 2026-11-30 (CORE-411).
- PHARN's gate discovery finds the `test` script (`vitest run`), so the criteria run at verify; no criterion is
  end-to-end.
