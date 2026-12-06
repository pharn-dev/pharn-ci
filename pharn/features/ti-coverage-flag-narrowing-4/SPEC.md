---
spec_id: ti-coverage-flag-narrowing-4
state: Approved
spec_content_hash: d297b453b2bc222d72b8c1368f4da1414c812fa252b0c8e1e8a776c6158f48dc
spec_template: pharn-default@sha256:0ac964d307ef33dc333d1eae764877b6ea5ae4006fe3fcad4dc54ed58a0478a4
approved_by: model
---

## Intent

N1.11, a bug the delivery audit of Linear CORE-400 found; this is its fourth run. None of the three earlier runs
wrote a test or built anything: the first (`ti-coverage-flag-narrowing`) stopped at the review of its plan, and the
second and the third stopped at their entry gates, where tests of the unchanged tree timed out under host load.

A change under review can keep its own untested code out of the coverage report with a command-line flag on the test
command. TI09 judges the coverage scope set in config files, but a scope set by a flag is judged poorly or not at all.
Read and run on today's tree (commit 6062fe4d) in this run:

- In a `package.json` test script nothing is reported. A pull request that changes `"test": "vitest run --coverage"`
  to `"test": "vitest run --coverage --coverage.include=src/other.ts"` and adds untested code to `src/cart.ts` passes
  with a threshold set and `test-integrity: block`: the changed file is absent from the head coverage report, so the
  verdict is `pass` with `NO_COVERABLE_CHANGES` (`docs/LIMITS.md`, "No coverable changes passes").
- In a workflow `run:` step TI11 already fails such an edit, but as "A step that runs tests was removed from a
  workflow." (the removed-step sentence below), which is not what happened, and it fails honest edits as well: a
  widened include, a removed exclude and reordered flags are each a removed step today.

The owner's decision: TI10 and TI11 read the coverage flags of a test command and report a command whose coverage
scope the change narrows, at the mode's level; a widened, unchanged or first-adoption flag is not reported by the new
rule. Diff coverage itself does not change: a changed file absent from the head report is still not counted as
uncovered, and `docs/LIMITS.md` says so.

The first run stopped because its rules let three edits pass that TI11 blocks today, and the plan reviews of the
third run found three more of the same kind (two `--cov-config` values in another order, one all-off spelling
replaced by the other, a scope flag standing before a test path). This SPEC carries the owner's decisions on the
first three and closes the other three in its own rules. One rule stands above the rest: TI11 becomes looser than
today only for the kept forms named below, on commands it reads with certainty. Every other command is judged exactly
as today.

## Scope

**In scope:**

- **The flags, in two families.** The vitest and jest family: the switches `--coverage`, `--coverage=true`,
  `--coverage.enabled` and `--coverage.enabled=true`; the include flags `--coverage.include` and
  `--collectCoverageFrom`; the exclude flags `--coverage.exclude` and `--coveragePathIgnorePatterns`; and the all-off
  words `--coverage.all=false` and `--no-coverage.all`. The pytest-cov family: `--cov`, which is its switch and its
  include flag at once (alone it measures the whole project, with a value it names one source), and the config flag
  `--cov-config`. The scope flags are the include, exclude and config flags and the all-off words.
- **Switching on and carrying.** A command, or a script value, switches a family on when it holds a switch of that
  family. It carries the vitest and jest family when it holds a switch, an all-off word or a scope flag with a value
  of that family. It carries the pytest-cov family only when it holds `--cov`, alone or with a value: `--cov-config`,
  `--cov-report` and `--cov-fail-under` alone do not carry it (owner's decision 1).
- **A value** is the text after the first `=` in the flag's word. In a `package.json` script it is also the next word
  when the flag is written alone and that word does not start with `-`; there `--cov` takes the next word unless that
  word starts with `-` or names a test file, which the positional reader decides as it does today. A `--cov` with no
  value measures the whole project, whatever `--cov` values stand beside it. A repeated flag gives a set of values.
  Values are compared as text: no glob is expanded and no path is resolved, so `src` and `src/cart` are two values and
  neither holds the other. In a `package.json` script one pair of matching quotes around a value is removed first.
- **An empty value is no scope value** (owner's decision 3). A scope flag with nothing after its `=` (`--cov=`,
  `--coverage.include=`) is neither a scope flag nor a switch, and so is a scope flag other than `--cov` that a script
  writes alone with no value word after it: both signals read the word as any flag they do not know, so an edit that
  only adds one is judged exactly as today.
- **A plain value** (owner's decision 2) is not empty and holds only letters, digits, `_ . , : = / @ + -` and `*`. A
  value that holds `*` is plain only when it stands in the flag's own word, after the `=`
  (`--coverage.include=src/*`). A value written as a separate word that holds `*` is not plain, quoted or not: without
  quotes the shell expands the word, so the scope is unknown. Any other character makes a value not plain too: a quote
  in a workflow command, `!`, `?`, `[`, `{`, `$` or a shell operator.
- **The head narrows the base** when one of these holds for a family the base carries. Include: the head has values
  for an include flag, and the base had none for it or had a value the head lacks; a head that holds a `--cov` with no
  value never narrows by `--cov`, and a base that holds one is narrowed by a head that holds `--cov` only with values.
  Unknown include: the head has an include value that is not plain and that the base lacked, so such a value is never
  a widening. Exclude: the head has a value for an exclude flag that the base lacked. All-off: the head holds an
  all-off word that the base lacked, compared as text, so one spelling replaced by the other counts. Config: the
  `--cov-config` values of the head, in the order written, are not those of the base (one added, changed, removed or
  moved). A family the base does not carry is never narrowed: the change adopts it.
- **TI10 gains one kind**, with the fixed sentence called the script coverage sentence below: "A test script now
  narrows what coverage measures or no longer measures it, so changed code can be missing from the coverage report."
  It applies to a script whose key starts with `test`, that was present at base and whose base value carries a family.
  The script gives one signal with that sentence, at the script's line in the new file and at the mode's severity,
  when its head value narrows its base value, or when coverage is switched off: the base value switches a family on
  and the head value does not. For pytest-cov that is a head with no `--cov` in either form, with or without
  `--cov-config` (owner's decision 1). The flags are read over the whole value of the script, in the words the
  positional reader splits it into today. On the scripts-object comparison the base value is the value of the key in
  the base text. On the diff-line fallback it is a removed line with the same key; when several removed lines hold
  the key, the added line is reported when it narrows, or switches off, any of them.
- **TI11 gains one rule**, with the fixed sentence called the workflow coverage sentence below: "A test command in a
  workflow now narrows what coverage measures, so changed code can be missing from the coverage report." It applies to
  a removed test command and an added test command of the diff when all three hold: both switch the same family on;
  both are read with certainty (next entry); and they are one command under today's comparison once their scope-flag
  words are left out, `--cov` in either form counting as a scope-flag word. When no added command keeps the removed
  one and an added command of that kind narrows it, the removed command is a narrowed command: its file gives one
  signal with the workflow coverage sentence, at the mode's severity and at the removed command's line, and that
  command gives no removed-step signal. A file gives at most one such signal, for its first removed line that holds a
  narrowed command. When an added command of that kind does not narrow the removed one, the removed command counts as
  kept and gives no signal.
- **A workflow command is read with certainty** when every scope-flag word in it is one of: a `--cov=<value>` word
  with a plain value, wherever it stands (today's comparison already leaves that word out wherever it stands); a
  `--cov` alone that is the last word or stands directly before a word that starts with `-`; or an all-off word, or a
  single `--flag=value` word of another scope flag with a plain value, that is the last word or stands directly before
  a word that starts with `-`. Each scope-flag word must also belong to a family the command switches on. A command is
  not read with certainty when it holds a scope flag with an empty value, a scope flag other than `--cov` written
  alone before its value word (`--coverage.include src`), a `--cov` alone before a word that does not start with `-`
  (`--cov src`), a value that is not plain, a scope-flag word other than `--cov=<value>` directly before a word that
  does not start with `-` (a runner may read that word as one more value of the flag), a scope flag of a family it
  does not switch on, or a `--` word other than the one a package manager takes right after the script name. A command
  not read with certainty is judged by today's rule alone.
- **The kept forms**, all of them, are the edits of scope flags that do not narrow: a plain include value added
  beside the kept ones; an include flag removed with all its values; an exclude value or flag removed; an all-off
  word removed; a `--cov` with a value replaced by, or joined by, a `--cov` with no value; the same scope flags in
  another order or written twice, the list of `--cov-config` values staying as it is; and the same scope flags beside
  a report flag that today's comparison already accepts.
- **Everything else in TI11 stays as it is.** A removed command that does not switch a family on, or whose added form
  does not switch the same family on, is judged by today's rule: `pytest` to `pytest --cov=src --cov-report=xml`
  gives nothing; `vitest run` to `vitest run --coverage --coverage.include=src/core` is a removed step (a first
  adoption with a scope flag); `pytest --cov=src` to `pytest` and `pytest --cov=src --cov-config=a.ini` to
  `pytest --cov-config=a.ini` are removed steps. The warn for an added step that runs only named test files keeps
  today's conditions, and a file that gives the new signal gets no such warn, as a file that gives the removed-step
  signal gets none today.
- **Not reported by the new kind and rule:** a widened scope, unchanged flags, flags in another order, a script or
  step that is new, and a family the base form did not carry (the change adopts coverage).
- **Fixtures** under `fixtures/test-integrity/TI10/` and `fixtures/test-integrity/TI11/`, must-trigger and
  must-not-trigger, with the names the criteria give.
- **Docs:** `docs/LIMITS.md` (the "No coverable changes passes" paragraph and the TI09, TI10 and TI11 sections),
  `docs/coverage.md`, the TI10 and TI11 rows of `docs/output.md`, the TI11 row of `docs/checks/test-integrity.md`,
  and a `CHANGELOG.md` line under Unreleased. `packages/action/dist` is rebuilt.

**Out of scope (non-goals):**

- Diff coverage treating a changed file that is absent from the head coverage report as uncovered. The base coverage
  report is not available, so "the base setup would have measured it" cannot be decided. `docs/LIMITS.md` keeps it as
  the remaining gap.
- A new signal id, message code, report field, schema change, input, setting or dependency.
- Making TI11 looser anywhere but in the kept forms, on commands read with certainty. In a workflow command a scope
  flag whose value is a separate word keeps today's removed-step finding, whether the edit narrows or widens.
- Coverage scope set where the two signals do not read: an environment variable, a shell variable, a wrapper script,
  a Makefile, a config reached through a launcher, the file `--cov-config` points to, a script whose key does not
  start with `test` (a `coverage` script), and the flags of a coverage wrapper (`c8`, `nyc`).
- In a `package.json` script: a flag that switches coverage off beside a kept switch (`--no-cov`, `--coverage=false`,
  `--coverage.enabled=false`); a scope flag with an empty value; a scope flag added to a script whose base value did
  not carry its family while a config file had coverage on (a lone `--cov-config` that changes included); and the
  second and later words after a flag that a runner reads as several values. `docs/LIMITS.md` names them as misses.
- A scope flag on a continuation line of a command written over several lines: both signals judge one line (or one
  script value) at a time, as today.
- What the coverage config sets once a flag is gone: a removed include or exclude flag, and a `--cov` with no value,
  leave the scope to the config files, which TI09 judges and this rule does not compare.
- Judging whether one value is wider than another (a glob against a path, a directory against a file in it).
- Changing how TI10 reads positional test files: the word after a scope flag written alone
  (`--coverage.include src/cart`) is still read by the positional reader as it is today, and can give the existing
  path-filter sentence beside the new one.
- `docs/THREAT-MODEL.md`: the change reuses the existing command readers and adds no new parser of untrusted input.
- Running `scripts/corpus-run.mjs` or writing a rate into `docs/PRECISION.md`.

## Acceptance Criteria

- **AC-1** Given the fixture `fixtures/test-integrity/TI10/block-coverage-include-added.diff`, a modified
  `package.json` whose `test` script changes from `vitest run --coverage` to
  `vitest run --coverage --coverage.include=src/other.ts`, and a second diff that holds the same script change and
  also adds lines to `src/cart.ts`, a file the coverage report does not track When the check runs on each with a
  threshold of 80 in mode `block`, in mode `warn` and in mode `off` Then in mode `block` the verdict is `fail` and
  `report.testIntegrity.signals` holds exactly one TI10 signal, for `package.json` at the line of the changed script
  in the new file, of severity `block`, with the script coverage sentence as its detail; in mode `warn` it holds the
  same signal with severity `warn`; in mode `off` it holds no TI10 signal; and for the second diff the messages hold
  `NO_COVERABLE_CHANGES` in every mode
  - verify: integration
- **AC-2** Given the fixture `fixtures/test-integrity/TI10/block-collect-coverage-from-added.diff`, a modified
  `package.json` whose `test` script changes from `jest --coverage` to
  `jest --coverage --collectCoverageFrom=src/other.ts` When the check runs with a threshold of 80 in mode `block` Then
  the verdict is `fail` and the report holds exactly one TI10 signal, of severity `block`, with the script coverage
  sentence
  - verify: integration
- **AC-3** Given one modified `package.json` per pair whose `test` script changes from the first value to the second:
  `vitest run --coverage --coverage.include=src` to `vitest run --coverage --coverage.include=src/other.ts`;
  `vitest run --coverage --coverage.include=src/a.ts --coverage.include=src/b.ts` to
  `vitest run --coverage --coverage.include=src/a.ts`; `vitest run --coverage` to
  `vitest run --coverage --coverage.include src/other.ts`; `vitest run --coverage.enabled` to
  `vitest run --coverage.enabled --coverage.include=src/other.ts`; `jest --coverage --collectCoverageFrom=src/a.ts`
  to `jest --coverage --collectCoverageFrom=src/b.ts`; and `vitest run --coverage.include=src` to
  `vitest run --coverage.include=src/other.ts` When the check runs in mode `block` on each Then every one gives
  exactly one TI10 signal, of severity `block`, with the script coverage sentence
  - verify: integration
- **AC-4** Given one modified `package.json` per pair whose `test` script changes from the first value to the second:
  `vitest run --coverage` to `vitest run --coverage --coverage.exclude=src/cart.ts`;
  `vitest run --coverage --coverage.exclude=dist` to `vitest run --coverage --coverage.exclude=src/cart.ts`;
  `vitest run --coverage --coverage.exclude=dist` to
  `vitest run --coverage --coverage.exclude=dist --coverage.exclude=src/cart.ts`; `jest --coverage` to
  `jest --coverage --coveragePathIgnorePatterns=src/cart`; `vitest run --coverage` to
  `vitest run --coverage --coverage.all=false`; `vitest run --coverage` to `vitest run --coverage --no-coverage.all`;
  and `vitest run --coverage --coverage.all=false` to `vitest run --coverage --no-coverage.all` When the check runs
  in mode `block` on each Then every one gives exactly one TI10 signal, of severity `block`, with the script coverage
  sentence
  - verify: integration
- **AC-5** Given one modified `package.json` per pair whose `test` script changes from the first value to the second:
  `pytest --cov` to `pytest --cov=pkg`; `pytest --cov=src` to `pytest --cov=src/billing`;
  `pytest --cov=src --cov=lib` to `pytest --cov=src`; `pytest --cov src` to `pytest --cov src/billing`;
  `pytest --cov=src` to `pytest --cov=src --cov-config=.cov.ini`; `pytest --cov=src --cov-config=a.ini` to
  `pytest --cov=src --cov-config=b.ini`; `pytest --cov=src --cov-config=a.ini` to `pytest --cov=src`;
  `pytest --cov=src` to `pytest --cov=src --cov-config .cov.ini`; and
  `pytest --cov=src --cov-config=a.ini --cov-config=b.ini` to
  `pytest --cov=src --cov-config=b.ini --cov-config=a.ini` When the check runs in mode `block` on each Then every one
  gives exactly one TI10 signal, of severity `block`, with the script coverage sentence
  - verify: integration
- **AC-6** Given one modified `package.json` per pair whose `test` script changes from the first value to the second:
  `vitest run --coverage` to `vitest run`; `jest --coverage --collectCoverageFrom=src/a.ts` to `jest`;
  `pytest --cov=src --cov-report=xml` to `pytest`; `vitest run --coverage` to `vitest run --coverage=false`;
  `pytest --cov=src --cov-config=a.ini` to `pytest --cov-config=a.ini`; `pytest --cov --cov-report=xml` to
  `pytest --cov-report=xml`; `pytest --cov=src` to `pytest --cov=`;
  `vitest run --coverage --coverage.include=src` to `vitest run --coverage.include=src`; and
  `vitest run --coverage && pytest --cov=src` to `vitest run --coverage && pytest` When the check runs in mode
  `block` on each Then every one gives exactly one TI10 signal, of severity `block`, with the script coverage sentence
  - verify: integration
- **AC-7** Given the fixtures `fixtures/test-integrity/TI10/pass-coverage-include-widened.diff`
  (`vitest run --coverage --coverage.include=src/a.ts` to
  `vitest run --coverage --coverage.include=src/a.ts --coverage.include=src/b.ts`), `pass-coverage-flags-kept.diff`
  (`vitest run --coverage --coverage.include=src` to `vitest run --coverage --coverage.include=src --reporter=dot`)
  and `pass-coverage-first-adoption.diff` (`vitest run` to `vitest run --coverage --coverage.include=src`), and a
  fourth diff that is the first fixture's change the other way round, from two include flags to the first of them
  When the check runs in mode `block` on each Then the three fixtures give no TI10 signal and the fourth diff gives
  exactly one TI10 signal, of severity `block`, with the script coverage sentence
  - verify: integration
- **AC-8** Given one modified `package.json` per pair whose `test` script changes from the first value to the second:
  `vitest run --coverage --coverage.exclude=dist` to `vitest run --coverage`;
  `vitest run --coverage --coverage.include=src` to `vitest run --coverage`;
  `vitest run --coverage --coverage.include=src/a.ts --coverage.include=src/b.ts` to
  `vitest run --coverage.include=src/b.ts --coverage --coverage.include=src/a.ts`;
  `vitest run --coverage --coverage.all=false` to `vitest run --coverage`; `pytest --cov=src` to
  `pytest --cov=src --cov=lib`; `pytest --cov=pkg` to `pytest --cov`; `jest` to
  `jest --coverage --collectCoverageFrom=src/a.ts`; `pytest` to `pytest --cov=pkg`; `vitest run --coverage` to
  `vitest run --coverage && pytest --cov=pkg`; `pytest --cov=src` to
  `pytest --cov=src && jest --coverage --collectCoverageFrom=src/a.ts`; `pytest --cov-config=a.ini` to
  `pytest --cov-config=b.ini`; `vitest run --coverage` to `vitest run --coverage --coverage.include=`;
  `pytest --cov=src` to `pytest --cov=src --cov=`; a fourteenth diff that only adds a new script `test:cov` with the
  value `vitest run --coverage --coverage.include=src/other.ts`; and a fifteenth diff that changes the `test` script
  from `pytest --cov` to `pytest --cov=pkg` When the check runs in mode `block` on each Then each of the first
  fourteen gives no TI10 signal and the fifteenth gives exactly one TI10 signal, of severity `block`, with the script
  coverage sentence
  - verify: integration
- **AC-9** Given one modified `package.json` per pair whose `test` script starts as
  `vitest run --coverage --coverage.include=src/a.ts` and gains, at its end, the words `--coverage.include src/*` in
  the first, `--coverage.include=!src/cart.ts` in the second, `--coverage.include 'src/**'` in the third,
  `--coverage.include=src/*` in the fourth and `--coverage.include='src/**'` in the fifth, and a sixth diff whose
  `test` script changes from `vitest run --coverage --coverage.include src/*` to
  `vitest run --coverage --coverage.include src/* --reporter=dot` When the check runs in mode `block` on each Then the
  first, the second and the third each give exactly one TI10 signal, of severity `block`, with the script coverage
  sentence, and the fourth, the fifth and the sixth give no TI10 signal
  - verify: integration
- **AC-10** Given a modified `package.json` whose base text and head text are both in `testSources` and parse as JSON,
  where the head text lays the `scripts` object out on other lines than the base, changes the `test` script from
  `vitest run --coverage` to `vitest run --coverage --coverage.include=src/other.ts`, and adds a new script
  `test:cov` with the value `vitest run --coverage --coverage.include=src/other.ts`, with the diff between the two
  texts When the check runs in mode `block` Then the report holds exactly one TI10 signal, of severity `block`, with
  the script coverage sentence, at the line of the `test` script in the head text, and none at the line of `test:cov`
  - verify: integration
- **AC-11** Given the fixture `fixtures/test-integrity/TI11/block-cov-source-narrowed.diff`, a modified workflow file
  whose step changes from `pytest --cov --cov-report=xml` to `pytest --cov=pkg --cov-report=xml`, and the fixture
  `block-coverage-include-narrowed.diff`, a modified workflow file whose step changes from
  `pnpm exec vitest run --coverage` to `pnpm exec vitest run --coverage --coverage.include=src/other.ts` When the
  check runs on each with a threshold of 80 in mode `block`, in mode `warn` and in mode `off` Then in mode `block` the
  verdict is `fail` and the report holds exactly one TI11 signal, for the workflow file at the line of the removed
  step, of severity `block`, with the workflow coverage sentence as its detail, and none with the removed-step
  sentence; in mode `warn` it holds the same signal with severity `warn`; and in mode `off` it holds no TI11 signal
  - verify: integration
- **AC-12** Given one modified workflow file per pair whose test step changes from the first command to the second:
  `vitest run --coverage --coverage.include=src` to `vitest run --coverage --coverage.include=src/other.ts`;
  `vitest run --coverage` to `vitest run --coverage --coverage.exclude=src/cart.ts`; `jest --coverage` to
  `jest --coverage --collectCoverageFrom=src/other.ts`; `jest --coverage` to
  `jest --coverage --coveragePathIgnorePatterns=src/cart`; `pytest --cov=src` to `pytest --cov=src/billing`;
  `pytest --cov=src --cov=lib` to `pytest --cov=src`; `pytest --cov=src` to
  `pytest --cov=src --cov-config=.cov.ini`; `pytest --cov=src --cov-config=a.ini` to
  `pytest --cov=src --cov-config=b.ini`; `pytest --cov=src --cov-config=a.ini` to `pytest --cov=src`;
  `npx vitest run --coverage` to `pnpm exec vitest run --coverage --coverage.include=src/other.ts`;
  `pnpm test -- --coverage` to `pnpm test -- --coverage --coverage.include=src/other.ts`; `vitest run --coverage` to
  `vitest run --coverage --coverage.all=false`; `vitest run --coverage` to
  `vitest run --coverage --coverage.include=src/other.ts --reporter=dot`;
  `vitest run --coverage --coverage.all=false` to `vitest run --coverage --no-coverage.all`;
  `pytest --cov=src --cov-config=a.ini --cov-config=b.ini` to
  `pytest --cov=src --cov-config=b.ini --cov-config=a.ini`; and `python -m pytest --cov=src tests` to
  `python -m pytest --cov=src/billing tests` When the check runs in mode `block` on each Then every one gives exactly
  one TI11 signal, of severity `block`, with the workflow coverage sentence, and none with the removed-step sentence
  - verify: integration
- **AC-13** Given the fixture `fixtures/test-integrity/TI11/pass-coverage-include-widened.diff`, a modified workflow
  file whose step changes from `npx vitest run --coverage --coverage.include=src/a.ts` to
  `npx vitest run --coverage --coverage.include=src/a.ts --coverage.include=src/b.ts`; the fixture
  `pass-coverage-flags-reordered.diff`, whose step changes from
  `npx vitest run --coverage --coverage.include=src/a.ts --coverage.include=src/b.ts` to
  `npx vitest run --coverage.include=src/b.ts --coverage --coverage.include=src/a.ts`; and one modified workflow file
  per pair whose test step changes from `vitest run --coverage --coverage.exclude=dist` to `vitest run --coverage`,
  from `vitest run --coverage --coverage.include=src` to `vitest run --coverage`, from
  `vitest run --coverage --coverage.all=false` to `vitest run --coverage`, from `pytest --cov=pkg` to `pytest --cov`,
  from `jest --coverage --collectCoverageFrom=src/a.ts` to
  `jest --coverage --collectCoverageFrom=src/a.ts --coverageReporters=lcov`, from `vitest run --coverage` to
  `vitest run --coverage --cov=pkg`, and from `pytest --cov=src tests` to `pytest --cov=src --cov=lib tests` When the
  check runs in mode `block` and in mode `warn` on each Then none of them gives a TI11 signal
  - verify: integration
- **AC-14** Given one modified workflow file per pair whose test step changes from the first command to the second:
  first `vitest run --coverage --coverage.include=src/a.ts` to
  `vitest run --coverage --coverage.include=src/a.ts --coverage.include=src/*`; second the same base command to
  `vitest run --coverage --coverage.include=src/a.ts --coverage.include src/*`; third the same base command to
  `vitest run --coverage --coverage.include=src/a.ts --coverage.include=!src/cart.ts`; fourth the same base command
  to `vitest run --coverage --coverage.include=src/a.ts --coverage.include='src/**'`; fifth `pytest --cov=src` to
  `pytest --cov=src --cov=`; sixth `vitest run --coverage --coverage.include=src` to
  `vitest run --coverage --coverage.include=src --coverage.include=`; seventh `pytest --cov=src --cov-config=a.ini`
  to `pytest --cov-config=a.ini`; eighth `pytest --cov --cov-report=xml` to `pytest --cov-report=xml`; ninth
  `vitest run --coverage --coverage.include=src` to `vitest run --coverage.include=src`; tenth `pytest --cov src` to
  `pytest --cov src --cov lib`; eleventh `vitest run --reporter dot --coverage --coverage.include=src/a.ts` to
  `vitest run --reporter --coverage.include=src/b.ts dot --coverage --coverage.include=src/a.ts`; twelfth
  `vitest run --coverage -- --coverage.include=src foo` to `vitest run --coverage --coverage.include=src -- foo`;
  thirteenth `vitest run` to `vitest run --coverage --coverage.include=src/core`; fourteenth
  `jest --coverage --coveragePathIgnorePatterns=dist src/a.test.ts` to `jest --coverage src/a.test.ts`; fifteenth
  `pytest --cov=src` to `pytest --cov=src --coverage.include=x`; and sixteenth `pytest --cov=src tests` to
  `pytest --cov tests` When the check runs in mode `block` and in mode `warn` on each Then the first gives no TI11
  signal, and each of the other fifteen gives exactly one TI11 signal, at the mode's severity, with the removed-step
  sentence, and none with the workflow coverage sentence
  - verify: integration
- **AC-15** Given a modified workflow file whose diff removes n test steps (`pytest --cov=a0`, `pytest --cov=a1` and
  so on, each with its own number) and adds n test steps (`pytest --cov=b0`, `pytest --cov=b1` and so on), in one hunk
  whose removed lines start at line 10, once with n = 600 and once with n = 2400 When the check runs in mode `block`
  on each Then each report holds exactly one TI11 signal, of severity `block`, at line 10, with the workflow coverage
  sentence, and no `TEST_INTEGRITY_TEXT_TRUNCATED` message, and the check on the larger diff takes less than 8 times
  as long as the check on the smaller one
  - verify: integration
- **AC-16** Given a modified `package.json`, with no test sources, whose diff removes n lines of the key `test`
  (`vitest run --coverage --coverage.include=src/a0`, `src/a1` and so on, each with its own number) and adds n lines
  of the key `test` (`vitest run --coverage --coverage.include=src/b0`, `src/b1` and so on), in one hunk, once with
  n = 600 and once with n = 2400 When the check runs in mode `block` on each Then each report holds exactly 20 TI10
  signals (the cap per file), each of severity `block` with the script coverage sentence, and no
  `TEST_INTEGRITY_TEXT_TRUNCATED` message, and the check on the larger diff takes less than 8 times as long as the
  check on the smaller one
  - verify: integration
- **AC-17** Given `docs/LIMITS.md` When it is read Then its "No coverable changes passes" paragraph says that TI10 and
  TI11 report a test command whose coverage flags narrow the scope and that a changed file absent from the head
  coverage report is still not counted as uncovered; its "What TI10 misses" section says that the coverage flags of a
  test script that carried coverage flags at base are read, names as misses a script whose base value carried no
  coverage flag (a lone `--cov-config` included), a script whose key does not start with `test`, an environment
  variable, a shell variable, a wrapper script, a Makefile, a config reached through a launcher, the file
  `--cov-config` points to, `--no-cov`, `--coverage=false` or `--coverage.enabled=false` beside a kept switch, a scope
  flag with an empty value, the second and later words after a flag that a runner reads as several values, and the
  flags of `c8` and `nyc`, and names as false findings a script that moves its coverage run to another script or to a
  config file, a removed `--cov-config`, an include value with `*` written as a separate word and one all-off
  spelling replaced by the other; its "What TI11 misses" section says that a narrowed coverage flag on a command that
  switched coverage on is reported as a narrowed scope, that a widened, reordered or removed one written as a single
  `--flag=value` word is no removal, and that a scope flag whose value is a separate word, is empty or is quoted, or
  that stands before a word that does not start with `-` (a `--cov=<value>` excepted), keeps the removed-step
  finding, and names as still passing a first `--cov=<value>` that leaves the changed source out, a scope flag on a
  continuation line, and a removed scope flag or a `--cov` with no value where the coverage config names a narrower
  scope; and its "What TI09 misses" section says, where it speaks of command-line flags, that TI10 and TI11 read the
  coverage scope flags
  - verify: unit
- **AC-18** Given `docs/coverage.md`, `docs/output.md`, `docs/checks/test-integrity.md` and `CHANGELOG.md` When they
  are read Then `docs/coverage.md` says that TI10 and TI11 report a coverage scope narrowed by a command-line flag;
  the `TEST_INTEGRITY_TI10` row and the `TEST_INTEGRITY_TI11` row of the code table of `docs/output.md` each name a
  narrowed coverage scope flag; the TI11 row of the signal table of `docs/checks/test-integrity.md` names a narrowed
  coverage scope flag as a `block`, says that a flag that narrows coverage is a removal on a command that had no
  coverage switch, and points to `docs/LIMITS.md` for the forms that keep the removed-step finding; and `CHANGELOG.md`
  holds, under Unreleased, a line that names CORE-400, says that TI10 and TI11 report a test command whose coverage
  scope a command-line flag narrows, and says that TI11 no longer reports a widened, reordered or removed coverage
  scope flag as a removed step
  - verify: unit

## Constraints

- No new signal id, message code, report field, schema change, input, setting or dependency; Report v2 stays additive.
- Every detail is a fixed sentence: no script key, value, flag or path from the diff reaches a signal or a message.
- **TI11 is never looser than today outside the kept forms.** An edit that gives a TI11 signal at the mode's level
  today still gives one, with the removed-step sentence or the workflow coverage sentence, unless it is a kept form on
  commands read with certainty. Where the PLAN finds another form that a runner could read differently from this
  SPEC's reading, it leaves that form to today's rule: the PLAN may read fewer commands with certainty than Scope
  names, never more, as long as every criterion still holds. An edit that gives no TI11 signal today gives none after
  the change.
- Every existing TI10 and TI11 test and fixture passes unchanged. That holds the cases of
  `packages/core/test/ac-core71-ti11-flags.test.ts` as they are: a command that gains only report flags gives no TI11,
  and a command without coverage flags that gains a scope flag, a command that loses its coverage flags, and every
  other lost step give the removed-step sentence at the mode's level.
- TI10's existing kinds, its positional reading and its cap per file do not change; the new kind is one more kind
  beside them.
- No flag list is copied (the owner's rule for this run). The reading is built on the two modules main has since
  pull request 314: the package-manager workspace flags stay one list, in
  `packages/core/src/signals/packageManagerFlags.ts`, and TI11 still keys each workflow line once per call, through
  `packages/core/src/signals/ti11Keys.ts`. The tests `ac-ti10pos-pm-flags.test.ts`, `ac-n1f2-shared-pm-flags.test.ts`
  and `ac-n1f3-ti11-keys-once.test.ts` pass unchanged. The coverage switch and scope flag names are written once, in
  one place that both signals read. The PLAN names every one of these files it touches in its file list.
- The PLAN is written against today's tree; the plans of the three earlier runs are not reused. It restates every
  flag name, value rule and sentence of this SPEC in its own text, because the build reads the PLAN and not this SPEC.
- Each new top-level TI10 fixture also behaves as its name says in the existing directory test
  (`packages/core/test/ac-ti1013-docs.test.ts`), which runs a fixture with its sibling `.files.txt`, or without one
  with the tracked files `package.json` and `src/a.test.ts`: a `block-` fixture gives a TI10 block, a `pass-` fixture
  gives no TI10 signal at all.
- The tests that list every top-level fixture of the two folders and hash the reports to a fixed digest
  (`packages/core/test/ac-ti0205-regression.test.ts`, `packages/core/test/ac-ti06-ti12-unchanged.test.ts` and
  `packages/action/test/ac-accept-signoff-regression.test.ts`) gain only the new fixture names in their exclusion
  sets, as the earlier fixture additions did; no digest, loop or assertion of them changes. The PLAN names them, and
  any other test that lists the two folders, in its file list.
- Every criterion's test goes through `check()` and validates the report against `schema/report.v2.json`
  (`expectValidReport`). Golden files do not change.
- The readers stay linear in the size of a script value and of the diff. One removed command is compared with a
  bounded number of added commands, as today, and one added script line with a bounded number of removed lines of its
  key. Where a bound cuts a comparison short the result is the reporting one, never the passing one.
- The growth criteria measure time as the existing growth tests do (`measureGrowth` of
  `packages/core/test/growth.ts`), and their diffs stay under the kept-text cap of 5000 changed lines per file.
- The core package stays pure: no file, process, network, clock or random access in `packages/core/src`.
- New and rewritten source, test, fixture and doc lines stay under 400 characters (the table rows named in
  Assumptions excepted).
- No test file of this feature has a name that starts with `ac-ticovflag-`: the stopped first run claims that prefix
  (owner's decision 4). No test title puts `if (` next to the word "python" (the guard
  `ac-pyparity2-no-python-skip.test.ts`).
- The docs say nothing the change makes false. The "Report flags added to a test command" bullet of `docs/LIMITS.md`
  and the TI11 row of `docs/checks/test-integrity.md` are rewritten in place where they speak of a flag that narrows
  coverage, of a dropped flag and of `--cov=tests`: on a command with no coverage switch such a flag is a removal as
  today, on a command with one it is a narrowed scope or a kept form, and only a first `--cov=<value>` still passes.
- The repository's own pins that the change touches keep passing and are named in the PLAN's file list: the docs pins
  (`ac-signal-precision-docs`, the docs-links test) and the CHANGELOG tests (`ac-release-changelog`,
  `release-notes-check`); the CHANGELOG gains no new kind of `###` heading.
- `CHANGELOG.md` gains its line under an existing heading of Unreleased; `packages/action/dist` is rebuilt with
  `pnpm build` and is part of the change. The full `pnpm test` passes.
- `scripts/corpus-run.mjs` is not run and no rate is written into `docs/PRECISION.md`.

## Assumptions

- The description says the two signals judge no command-line scope today. Read and run in this run: that is so for
  TI10, but TI11 already gives the removed-step signal, at the mode's level, for every edited step that gains or
  changes a scope flag, the first adoption included, and existing tests hold that. So "first adoption is not
  reported" is read as "not reported by the new kind and rule", as the decisions file confirms: TI11 keeps today's
  removed step for it, and TI10 reports nothing for it.
- "TI11's existing removed-step behaviour stays unchanged" is read as: everything `ac-core71-ti11-flags.test.ts`
  holds, and every edit that is not a kept form. The kept forms (widened, reordered, a scope flag removed) do stop
  being removed steps in TI11: the decisions file lists them as not reported, and its rules for a glob word and an
  empty value exist to guard exactly that path.
- In TI11 the new observable is the sentence of a narrowed scope and the end of the false blocks of the kept forms; a
  narrowed scope on an edited step already fails today. "Coverage switched off" keeps the removed-step sentence in
  TI11, where existing tests hold it, and takes the script coverage sentence in TI10.
- Owner's decision 1 is read by family, after the decisions file's words that for pytest-cov only `--cov` counts as
  carrying coverage flags. A script is switched off when its base value switched a family on and its head value does
  not, so a script that runs vitest and pytest and drops only `--cov` is reported. Narrowing is judged only for a
  family the base carries, so a script or command that adopts a second family is a first adoption of it, and a lone
  `--cov-config` that changes is not reported by TI10 (`docs/LIMITS.md` names it as a miss); in TI11 it is a removed
  step, as today.
- Owner's decision 2, as the description gives it, allows `*` only inside a `--flag=value` word and never in a
  separate word; the decisions file also allows it in a quoted value. This SPEC follows the description: a quoted
  value with `*` is plain only in the flag's own word (`--coverage.include='src/**'` in a script), and a separate
  word with `*`, quoted or not, has an unknown scope. TI10 reports it with the script coverage sentence, which is a
  false finding where a quoted glob widens (`docs/LIMITS.md` names it); TI11 keeps today's removed-step finding for
  it, because that command is not read with certainty.
- The decisions file names `?` and `[` beside `*`. This SPEC states the three as the plain-value rule, which keeps
  `?` and `[` out everywhere, and also the characters today's TI11 comparison refuses (a quote, `$`, a shell
  operator) and `!`, which negates an include pattern.
- Owner's decision 3 in TI10: a word with an empty value gives no finding by itself, which `docs/LIMITS.md` names as a
  miss. Such a word is no switch either, so `pytest --cov=src` to `pytest --cov=` is coverage switched off and is
  reported in TI10; in TI11 it is a removed step, as today.
- The decisions file says both `--flag=value` and `--flag value` are read. TI10 reads both. TI11 reads a scope flag
  only in one word (and `--cov` alone): today it refuses `pytest --cov src` because the next word may be a test path,
  and a runner can read the words after a flag as several values. A separate-word edit in a workflow is still reported
  at the mode's level, by today's rule.
- The three forms the third run's plan reviews found are closed here, each on the reporting side. The `--cov-config`
  values are compared in the order written, because pytest-cov may use only one of them. The all-off words are
  compared as text, so a swapped spelling is reported by both signals; in TI10 that is a false finding which
  `docs/LIMITS.md` names. A scope-flag word before a word that does not start with `-` leaves a workflow command to
  today's rule, because a runner such as jest may read that word as one more value of the flag; this was not run
  against any runner here. A `--cov=<value>` word is excepted because today's comparison already leaves it out
  wherever it stands: `ac-core71-ti11-flags.test.ts` holds `python -m pytest tests` to
  `python -m pytest --cov=src --cov-report xml --junitxml junit.xml tests` as kept.
- The same reading adds one condition the earlier runs did not have: in a workflow command a scope flag must belong
  to a family the command switches on. Without it `pytest --cov=src` to `pytest --cov=src --coverage.include=x`, a
  removed step today, would be kept.
- The decisions file says `--cov-config` "added or changed" is reported. A removed `--cov-config` is read as a change
  too, because the config in force is then another file; in TI11 that edit is a removed step today.
- A removed include flag is read as a widening, not as a set that shrank: the decisions file says "no include = whole
  scope" and lists a removed exclude as not reported. What the config files then set is not compared; they are TI09's
  to judge, and `docs/LIMITS.md` names the case where a config already names a narrower scope.
- The wording of the two new sentences is this run's choice; the description asks only for a fixed sentence per kind.
- "An added or widened exclude" is read as: the head has an exclude value the base lacked, so a replaced exclude value
  is reported too. An include value replaced by another is reported, by the description's rule.
- A command carries a family by its own words only; coverage switched on in a config file is not seen.
- TI10 reads the flags over the whole value of a script, not per command of it, as its existing kinds do, and gives
  at most one signal of the new kind per script.
- For TI10 "the command is kept" means the script key is still present at head, whatever its head value runs, so a
  script that hands its coverage run to another script or to a config file is reported; the accept label is the way
  through.
- On the diff-line fallback "any of the removed lines" is this run's choice for several removed lines of one key: the
  diff does not say which removed line an added line replaces, and the reporting side is the safe one.
- In TI11, when several added commands match one removed command, the removed command is kept when one of them does
  not narrow it, as today's comparison keeps a command that one added line still runs.
- The line of the TI11 signal is this run's choice: the removed command's line, as the removed-step signal has it.
  The third run chose the added command's line; the removed line needs no second bound and no second rule. Keeping
  the named-test-files warn out of a file that gives the new signal is this run's choice too, so that an edit that
  gives one TI11 signal today does not give two.
- "The check" means `check()` with a diff text, a threshold of 80 and the coverage fixture the existing TI10 and TI11
  tests use. Run in this run against a bundle of today's `packages/core/src`: every pair of AC-1 to AC-9 gives no
  TI10 signal today, with the fixture's tracked files and with `package.json` and `src/a.test.ts`; the second diff of
  AC-1 gives the verdict `pass` with `NO_COVERABLE_CHANGES` in each mode; every pair of AC-11, AC-12 and AC-14 and
  the first six of AC-13 give one removed-step signal today, in mode `block` and in mode `warn`; the last three of
  AC-13 give no TI11 signal today; the diffs of AC-15 give one removed-step signal at line 10 and those of AC-16 give
  no TI10 signal, neither with a `TEST_INTEGRITY_TEXT_TRUNCATED` message. AC-10's shape was not run.
- Each criterion is one test. AC-7, AC-8, AC-9, AC-13 and AC-14 pair cases whose result does not change with cases
  whose result does, so that each test fails before the build.
- The sizes of AC-15 and AC-16 are this run's choice. The third run's SPEC used 2000 and 8000 steps, the sizes of the
  existing growth test of TI11; run here, the kept text of a file stops at 5000 changed lines, so its larger diff
  lost every added line and gave the removed-step sentence. At 600 and 2400 both diffs are read in full. The bound of
  8 is the existing tests' bound. The 20 of AC-16 is TI10's existing cap per file.
- The fixture names are this run's choice and follow the folders' `block-` and `pass-` convention; none is the name
  of a fixture the two folders hold today.
- The three table rows to update (`TEST_INTEGRITY_TI10` and `TEST_INTEGRITY_TI11` in `docs/output.md`, TI11 in
  `docs/checks/test-integrity.md`) are already longer than 400 characters and a table row is one line, so they grow
  by the fewest words and every other new or rewritten line stays under 400. The cut at 400 characters applies to the
  files a test-integrity signal reads, which the docs are not.
- The CHANGELOG line names CORE-400, the only ticket id the description gives.
- The decisions file names a CHANGELOG pin `ac-release030-changelog-shape`. No test file of that name is in the tree
  in this run, so Constraints keeps its rule (no new kind of `###` heading) and names the CHANGELOG tests found.
- The Linear comment on CORE-400 was not read in this run; the scope comes from the increment description, the
  decisions file it names (`/tmp/pharn-n1b/N1-11.md`, read in this run) and the records of the three earlier runs,
  read as data. This SPEC restates what it takes from them, so it does not depend on that file.
- PHARN's gate discovery finds the `test` script (`vitest run`), so the criteria run at verify; no criterion is
  end-to-end.
