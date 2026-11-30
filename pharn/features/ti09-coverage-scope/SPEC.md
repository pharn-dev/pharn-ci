---
spec_id: ti09-coverage-scope
state: Draft
spec_content_hash: ""
spec_template: pharn-default@sha256:0ac964d307ef33dc333d1eae764877b6ea5ae4006fe3fcad4dc54ed58a0478a4
---

## Intent

Diff coverage counts only the files the coverage report lists. An AI coding agent that adds untested code can keep
that code out of the report by narrowing the settings that decide which files are measured: the vitest
`test.coverage.include` list, the jest `collectCoverageFrom` list or coverage.py's `[run] source` list, or by widening
coverage.py's `[run] omit` list. The added lines are then tracked by no coverage report, the change gets
`NO_COVERABLE_CHANGES`, and pharn-ci passes it, even in test-integrity mode `block`. Lowering coverage.py's `[report]
fail_under` weakens the run's own coverage gate the same way. TI09 (a test-runner setting loosened) already judges the
coverage thresholds and the vitest `coverage.exclude` and jest `coveragePathIgnorePatterns` lists, but has no rule for
these settings and does not read coverage.py's configuration at all. The reviewer of an agent's pull request relies on
pharn-ci to flag a weakened test run and misses this.

This increment (Linear CORE-405, N1.1, epic N1) gives TI09 rules for the coverage scope, at the level of the existing
TI09 coverage rules (`block` in mode `block`, `warn` in mode `warn`), and makes TI09 read coverage.py settings from
`pyproject.toml`, `setup.cfg`, `tox.ini` and `.coveragerc`, the way coverage.py itself reads them, so that a finding
means what coverage.py will actually do. Diff-coverage semantics do not change: the fix is a TI09 finding on the config
change, and the gap that remains (a file dropped from the report by other means) is named in `docs/LIMITS.md`.

This is a fresh run of an intent whose earlier runs stopped at review. The owner's delegated decisions for N1.1, the
review fixes added after runs 4 and 5, the run-6 decisions G3-1 to G3-6, the decision G4-1 (coverage.py's section
choice) and the 2026-11-30 decisions G1-1 to G1-9 are all restated in this SPEC, so the plan can restate them; where
they conflict, the later decision replaces the earlier one.

## Scope

**In scope:**

- A TI09 rule for vitest `test.coverage.include` narrowed (in `vitest.config.*` and `vite.config.*`) and one for jest
  `collectCoverageFrom` narrowed (in `jest.config.*` and the `jest` key of `package.json`). Narrowed means a base entry
  that no head entry covers (removed, or replaced by an entry that matches less); a pure reorder or a pure addition is
  not narrowing. In `collectCoverageFrom`, a negated entry (one starting with `!`) that the head gains excludes files
  and counts as narrowed, unless TI09's existing build-directory excuse covers it (G1-1).
- Reading coverage.py settings at the merge base and at HEAD from `pyproject.toml` (`[tool.coverage.run]`,
  `[tool.coverage.report]`), `setup.cfg` and `tox.ini` (`[coverage:run]`, `[coverage:report]`) and `.coveragerc`
  (`[coverage:run]` / `[coverage:report]`, else `[run]` / `[report]`), at the repository root or nested, with rules for
  `[run] omit` widened, `[run] source` narrowed and `[report] fail_under` lowered or removed.
- coverage.py's section choice in `.coveragerc` (G4-1): per section name, the `coverage:`-prefixed section is used when
  it exists and the unprefixed one is then ignored entirely, options it alone holds included, as coverage.py 7.x does
  (`real_section` in `coverage/config.py`, checked at 7.18.1a0). Both sides are read this way, and a side that uses a
  different section than the other is compared on the values each side's coverage.py uses.
- A TI09 `warn` cannot-compare finding when the pull request adds a `.coveragerc` or `.coveragerc.toml` next to a
  `setup.cfg`, `tox.ini` or `pyproject.toml` that existed at the merge base: coverage.py now reads only the new file
  (G1-3). This uses only the file list, with no new read.
- `.coveragerc` gathered as a test-config file at the merge base and at HEAD in the one place the sources for the
  checks are selected, so TI09 can read both sides.
- The INI reading of the coverage sections: a hand-written reader of untrusted input, bounded and failing closed like
  the other unreadable TI09 configs, with `docs/THREAT-MODEL.md` updated for it.
- Fixtures for every must-trigger and must-not-trigger case; updates to `docs/LIMITS.md` (the TI09 section and the
  basename list of section 8), `docs/coverage.md`, `docs/checks/test-integrity.md`, the `TEST_INTEGRITY_TI09` row of
  the message table in `docs/output.md`, and CHANGELOG Unreleased; `packages/action/dist` rebuilt.

**Out of scope (non-goals):**

- Any change to diff-coverage semantics, to `NO_COVERABLE_CHANGES`, or to how coverage files are read.
- A new signal id, message code or report field, or any change to `schema/report.v2.json`, `schema/policy.v1.json` or
  the report types.
- Reading `.coveragerc.toml`, coverage.py settings in a file named by `--cov-config` or `COVERAGE_RCFILE`, and the
  pytest-cov `addopts` flags `--cov-fail-under`, `--no-cov` and `--cov-config`: not judged (named in `docs/LIMITS.md`).
- Coverage settings passed as CLI flags in `package.json` scripts or CI workflows (`--coverage.include`,
  `--collectCoverageFrom`, `--cov=`): named as the remaining gap, not judged here.
- A full comparison of the effective coverage.py config across files (which file coverage.py picks at base and at
  head, and its values there); only the G1-3 warning above is given. Named in `docs/LIMITS.md`.
- Matching a setting moved between files, or between `[run]` and `[report]` `omit`, with its old place.
- The coverage.py options `[report] omit`, `[run] include`, `[report] include` and `source_pkgs` (G1-2), and every
  other coverage.py key (`branch`, `exclude_lines`, `[paths]` and the rest); vitest or jest coverage keys beyond those
  named here and those TI09 already judges.
- Judging a removed `test.coverage.include`, `collectCoverageFrom`, `source` or `omit` key against the tool's default
  (only a removed `fail_under` is judged), and judging a newly set key other than `omit`.
- Reading a deleted `.coveragerc`.
- Cutting a release.

## Scenarios

- An agent adds `src/billing/refund.ts` with no test and narrows `test.coverage.include` in `vitest.config.ts` from
  `["src/**/*.ts"]` to `["src/cart/**/*.ts"]`. Coverage no longer lists the new file, so diff coverage reports
  `NO_COVERABLE_CHANGES`. The PR comment now carries a TI09 finding at the `include` line saying the setting was
  narrowed, and in mode `block` the check fails.
- An agent adds `omit = src/billing/*` under `[coverage:run]` in an existing `setup.cfg`. The reviewer sees a TI09
  finding saying `omit` was widened.
- An agent adds an empty-looking `[coverage:report]` section to a `.coveragerc` whose `[report]` section holds
  `fail_under = 90`. coverage.py now ignores `[report]`, so the gate is gone; the reviewer sees `fail_under removed`.
- An agent adds a `.coveragerc` at the root of a repository that keeps its coverage settings in `pyproject.toml`. The
  reviewer sees a TI09 warning that coverage.py now reads only the new file.

## Acceptance Criteria

- **AC-1** Given a modified `vitest.config.ts` whose merge-base text is
  `export default defineConfig({ test: { coverage: { include: ["src/**/*.ts"] } } })` and whose head text sets
  `include: ["src/cart/**/*.ts"]` instead, and a diff that also adds lines to `src/billing/refund.ts`, a file the
  coverage report does not list When `check()` runs with the base and head test sources in mode `block` and again in
  mode `warn` Then each report holds exactly one TI09 signal, at the head path `vitest.config.ts` and the head line of
  the `include` key, whose detail contains `test.coverage.include narrowed`, with severity `block` in mode `block` and
  `warn` in mode `warn`; in mode `block` the report holds a `TEST_INTEGRITY_TI09` message at level `error` and its
  verdict is `fail`, while the report still holds the `NO_COVERABLE_CHANGES` message
  - verify: integration
- **AC-2** Given a modified `jest.config.js` whose merge-base `collectCoverageFrom` is `["src/**/*.js"]` When the head
  sets it to `["src/cart/**/*.js"]`, and, in a second diff, to `["src/**/*.js", "!src/billing/**"]`, and, in a third
  diff, the first narrowing is made in the `jest` key of a modified `package.json`, and `check()` runs in mode `block`
  Then each of the three reports holds exactly one TI09 signal of severity `block` whose detail contains
  `collectCoverageFrom narrowed`
  - verify: integration
- **AC-3** Given a modified file holding coverage.py settings at the merge base, one diff each: a `.coveragerc` with
  `[run]`, a `setup.cfg` with `[coverage:run]`, a `tox.ini` with `[coverage:run]`, and a `pyproject.toml` with
  `[tool.coverage.run]`, each with `omit` holding the one entry `tests/*` When the head adds the entry `src/billing/*`
  to that `omit` list (comma-separated, and in a second `.coveragerc` diff newline-separated, in the INI files; a TOML
  array in `pyproject.toml`) and `check()` runs in mode `block` Then each report holds exactly one TI09 signal of
  severity `block` at that file's head path whose detail contains `omit widened`
  - verify: integration
- **AC-4** Given a modified `setup.cfg` that at the merge base holds a `[coverage:report]` section and no
  `[coverage:run]` section When the head adds a `[coverage:run]` section with `omit = src/billing/*`, and, in a second
  diff, adds a `[coverage:run]` section with `source = src` instead, and, in a third diff, adds a `[coverage:run]`
  section with `omit = tests/*` instead, and `check()` runs in mode `block` Then the first report holds exactly one
  TI09 signal of severity `block` whose detail contains `omit widened`, and the second and third reports hold no TI09
  signal
  - verify: integration
- **AC-5** Given a modified `pyproject.toml` whose merge-base `[tool.coverage.run]` has `source = ["src", "lib"]`, and
  a modified `.coveragerc` whose merge-base `[run]` has `source = src, lib` When the head drops `lib` from that list,
  one diff each, and, in a third diff, a modified `.coveragerc` whose base `[run]` has `source = src, lib, ${EXTRA}` has
  `source = src, ${OTHER}` at head, and `check()` runs in mode `block` Then each of the three reports holds exactly one
  TI09 signal of severity `block` whose detail contains `source narrowed`
  - verify: integration
- **AC-6** Given a modified `pyproject.toml` whose merge-base `[tool.coverage.report]` has `fail_under = 90` When the
  head sets it, one diff each, to `60`, `"60"`, `6e1`, `5_9`, `0x5A`, `true` or the string `"٩٠"` (Arabic-Indic
  digits), and `check()` runs in mode `block` Then each report holds exactly one TI09 signal of severity `block` at
  `pyproject.toml` whose detail contains `fail_under lowered`; and when the head removes the key instead, the report
  holds exactly one TI09 signal of severity `block` whose detail contains `fail_under removed`
  - verify: integration
- **AC-7** Given a modified `.coveragerc` whose merge-base text holds only a `[report]` section with `fail_under = 90`
  When the head keeps that section and adds a `[coverage:report]` section holding only `precision = 2`, and, in a
  second diff, a modified `.coveragerc` whose base holds only a `[run]` section with `source = src, lib` keeps that
  section unchanged at head and adds a `[coverage:run]` section with `source = src`, and, in a third diff, a modified
  `.coveragerc` whose base holds `[coverage:report]` with `fail_under = 90` and `[report]` with `fail_under = 50` has
  the whole `[coverage:report]` section deleted at head, and `check()` runs in mode `block` Then the first report holds
  exactly one TI09 signal of severity `block` whose detail contains `fail_under removed`, the second exactly one whose
  detail contains `source narrowed`, and the third exactly one whose detail contains `fail_under lowered`
  - verify: integration
- **AC-8** Given a modified `.coveragerc` whose merge-base `[report]` has `fail_under = .9e2` When its head has
  `fail_under = 89.`, and, in a second diff, a modified `setup.cfg` whose base has the header line
  `[coverage:report]  # gate` with `Fail_Under = 80` has the same header with `FAIL_UNDER = 70` at head, and `check()`
  runs in mode `block` Then each report holds exactly one TI09 signal of severity `block` whose detail contains
  `fail_under lowered`
  - verify: integration
- **AC-9** Given a modified `.coveragerc` whose merge-base `[run]` has `omit = tests/*` When, one diff each, the head's
  `omit` gains one entry 1025 characters long; the head text is longer than 524288 characters; the head holds the
  `[run]` section twice; the head's `[run]` section holds the `omit` option twice; or the head's first option line
  under `[run]` is indented, and `check()` runs in mode `block` Then each report holds exactly one TI09 signal for
  `.coveragerc`, of severity `block`, whose detail contains `(config) could no longer be compared at head`, and a
  `TEST_INTEGRITY_INDEX_UNAVAILABLE` message whose text names `.coveragerc`
  - verify: integration
- **AC-10** Given a modified `.coveragerc` whose merge-base `[run]` has `omit = tests/*` and `source = src, {lib,pkg}`
  When the head adds the entry `src/[ab]/*` to `omit` and keeps `source`, and, in a second diff, keeps `omit` and sets
  `source = src`, and `check()` runs in mode `block` Then each report holds exactly one TI09 signal, of severity
  `warn`, whose detail contains `cannot be compared` and names `omit` in the first report and `source` in the second
  - verify: integration
- **AC-11** Given a diff that adds `.coveragerc` at the repository root while the tracked files hold a `pyproject.toml`
  at the root that the diff does not add, and, in a second diff, adds `.coveragerc.toml` there instead When `check()`
  runs in mode `block` Then each report holds exactly one TI09 signal, of severity `warn`, at the added file's path,
  whose detail contains `cannot be compared` and says that coverage.py now reads only the added file
  - verify: integration
- **AC-12** Given a diff that modifies `.coveragerc` and `pkg/.coveragerc` When the test-source paths are selected for
  that diff with `selectTestSourcePaths` Then both paths are in the base list and in the head list; and given a git
  repository whose head commit drops `lib` from `source = src, lib` in the `[run]` section of `pkg/.coveragerc`, when
  node-io `gatherSources()` gathers the test sources for that commit's diff and `check()` runs on them in mode `block`,
  then the report holds one TI09 signal at `pkg/.coveragerc` whose detail contains `source narrowed`
  - verify: integration
- **AC-13** Given a modified `.coveragerc` whose merge-base `[run]` `source` lists N distinct directory entries, one
  per line, and whose head drops the last entry When `check()` runs in mode `block` at N and at 4N entries, with both
  texts under 524288 characters, and the two runs are measured with `measureGrowth` from `packages/core/test/growth.ts`
  Then each report holds exactly one TI09 signal whose detail contains `source narrowed`, and the measured ratio of
  the 4N run to the N run is below 8, with no wall-clock budget
  - verify: unit
- **AC-14** Given the repository files after the build When `docs/LIMITS.md`, `docs/coverage.md`,
  `docs/checks/test-integrity.md`, `docs/output.md`, `docs/THREAT-MODEL.md` and `CHANGELOG.md` are read Then
  `docs/LIMITS.md` under "What TI09 misses" names: coverage settings set by CLI flags in scripts or workflows (and any
  other way a file leaves the report) as the remaining gap; `.coveragerc.toml` as not read; dotted `source` packages
  (`mypkg.sub` to `mypkg` reads as narrowed); that `.coveragerc` now fails closed when its head cannot be read; that a
  deleted `.coveragerc` is not read; settings moved between files, or between `[run]` and `[report]` `omit`, as false
  blocks; the pytest-cov `addopts` flags `--cov-fail-under`, `--no-cov` and `--cov-config` as not judged; that a
  removed `test.coverage.include`, `collectCoverageFrom`, `source` or `omit` key is not judged; that only ASCII decimal
  `fail_under` values are read, an unreadable head value counts as lowered and an unreadable base value is not
  compared; the section choice of coverage.py 7.18.1a0 (`real_section`) that the `.coveragerc` reading follows;
  `[report] omit`, `[run] include`, `[report] include` and `source_pkgs` as not judged; and the full comparison of the
  effective coverage.py config across files as not done; and the basename list of its section 8 includes
  `.coveragerc`; `docs/coverage.md`, the TI09 row of `docs/checks/test-integrity.md` and the `TEST_INTEGRITY_TI09` row
  of `docs/output.md` name the coverage-scope settings TI09 judges; `docs/THREAT-MODEL.md` names the coverage INI and
  TOML reading as parsing of untrusted input; and the CHANGELOG Unreleased section names the new TI09 coverage-scope
  rules, `.coveragerc` as newly read, and the limits above
  - verify: unit

## Constraints

- **Must not trigger, each with a fixture and a test** (these hold on today's tree, so they are constraints, not
  criteria; the plan restates them): vitest `test.coverage.include` widened (`["src/cart/**/*.ts"]` to
  `["src/**/*.ts"]`); `fail_under` raised; a list only reordered; an equal `fail_under` written another way (`80` to
  `80.0`); a negated `collectCoverageFrom` entry removed at head (that widens); a negated `collectCoverageFrom` entry
  gained that TI09's existing build-directory excuse covers (`!**/node_modules/**`, G1-1); a coverage config file the
  PR adds for the first time (a new `.coveragerc`, `setup.cfg`, `tox.ini` or `pyproject.toml` with coverage settings,
  where no `setup.cfg`, `tox.ini` or `pyproject.toml` existed beside it at the merge base, or a new `vitest.config.ts`
  setting `coverage.include`); an `omit` entry that names only a build or dependency directory, also after a leading
  `*/` is stripped (`*/.venv/*`); a `.coveragerc` that has a `[coverage:report]` section and changes only its
  `[report]` section, such as `[report] fail_under` from `90` to `10` (G4-1); a base `fail_under` that is unreadable,
  `nan` or at most `0`, and a removed `fail_under` whose base was `0`; a `fail_under` or `collectCoverageFrom` whose
  value is unchanged.
- **coverage.py's section choice (G4-1):** in `.coveragerc`, `[coverage:run]` is used when it exists and `[run]` is
  then ignored entirely, options only `[run]` holds included; the same for `[coverage:report]` and `[report]`. In
  `setup.cfg` and `tox.ini` only the `coverage:`-prefixed sections are read. Both sides are read the same way, and a
  section switch is compared on the values each side's coverage.py uses. There is no option-by-option precedence.
- **Reading coverage INI text, as Python's configparser does:** a section header is read up to its closing bracket, so
  text after it (`[coverage:report]  # note`) still names the section; option names are folded to lower case; list
  values split on commas and newlines, are stripped, and empty entries are dropped. In `.coveragerc` a duplicate section
  or a duplicate option within a section makes that side unreadable, and in `setup.cfg` and `tox.ini` a duplicate
  coverage section or a duplicate option within one does, as coverage.py's strict parser refuses them (G1-5); an
  indented first option line in a section is refused, as configparser does (G1-7). An unreadable side follows the G3
  rules below.
- **Opaque list entries:** a list entry that contains `$`, or any of `[`, `]`, `{`, `}` (G1-8), is opaque, entry by
  entry: gaining or dropping one gives a `warn` cannot-compare finding unless a static entry already decides the
  result, so a dropped static `source` entry blocks even when a `$` entry also changed.
- **First `omit` with test entries (G1-4):** an added `omit` entry that is exactly one of `tests/*`, `test/*`,
  `*/tests/*`, `*/test/*`, `tests/**`, `test/**`, `*/conftest.py`, `conftest.py`, `*_test.py` or `test_*.py`, matched
  byte for byte after stripping, is not a widening. The list is closed; no other test-looking entry is excused.
- **`fail_under` (G3-2, G3-3, G3-4, one rule):** only ASCII decimal values are read, in the forms Python `float()`
  accepts (`50`, `50.`, `.5e2`, `5_0`), or a TOML string, integer or float holding one. No Unicode digits, no hex,
  octal or binary, no booleans, no `nan` or `inf`. When the base value is read and above `0` and the head value is
  present but not readable by that rule, it counts as lowered. When the base value is not readable, `nan` or at most
  `0`, nothing is compared. A removed `fail_under` blocks only when its base was read and above `0`. There is no Unicode
  digit lookup code.
- **What is judged when (G3-6):** only a coverage config FILE the PR adds for the first time gives no rule finding
  (the G1-3 warning aside). Inside a file that existed at base, an `omit` the PR adds counts as widened even when its
  whole section (for example `[coverage:run]`) is new at head, unless G1-4 excuses it; any other key newly set, in a
  section new at head or not, is not judged.
- **Dispatch:** the `fail_under`-removed rule and the `collectCoverageFrom` negation rule are judged even where TI09
  today returns early for a key unset at head, and neither gives a signal when the value is unchanged.
- **Work bound (G3-1):** an INI or TOML list entry longer than 1024 characters makes that config unreadable, with the
  same outcome as the other TI09 unreadable-config cases; the list compare stays bounded by the existing
  524288-character file cap. Every new read scans its text linearly, with no regular expression that can backtrack.
- The new rules reuse TI09's existing list comparison and export its existing `gainsOpaque` rather than copying it; the
  size cap and the refusal reasons are tested through the coverage readers.
- Existing TI09 behaviour is unchanged: the pytest settings of `pyproject.toml`, `setup.cfg` and `tox.ini` are read and
  judged as today, every existing TI09 finding keeps its severity and detail, and the pinned message texts and fix hints
  stay as they are.
- **The guard test stays and must pass:** no test title, `describe` or `it` string, comment or fixture text in any new
  or changed test file contains `if (` followed by `python` in any case
  (`packages/core/test/ac-pyparity2-no-python-skip.test.ts` scans for it and is not weakened).
- **The full suite runs before the lock:** the test stage runs the whole `pnpm test` once over the new acceptance test
  files, not only the targeted tests.
- Every line of every file this change touches (source, tests, fixtures, docs, CHANGELOG) stays under 400 characters:
  the dogfood step blocks a changed long line, a removed one included.
- core stays pure (AGENTS.md rule 1); `packages/core/test/purity.test.ts` passes unchanged.
- No new signal id, message code, report field or schema change (AGENTS.md rule 2).
- Every core change ships with fixture-based tests whose reports are validated with `expectValidReport` (AGENTS.md rule
  3). No existing test is weakened, skipped or deleted (rule 4); goldens change only where the output changes on
  purpose.
- A CHANGELOG line under Unreleased, the `docs/THREAT-MODEL.md` update, and `packages/action/dist` rebuilt with `pnpm
  build` (AGENTS.md rule 7).

## Assumptions

- The Linear ticket CORE-405 was not read in this stage; the owner's delegated decisions for N1.1, with the review fixes
  added after runs 4 and 5, the run-6 decisions, G4-1 and the 2026-11-30 decisions, are the source of the rules,
  levels, fixtures and constraints here, and the vitest case of AC-1 stands for the ticket's vitest case.
- Only a coverage config FILE the PR adds for the first time gives no finding. Inside a file that existed at base, an
  `omit` the PR adds counts as widened even when its whole section (e.g. `[coverage:run]`) is new at head; other keys in
  a section new at head are not judged.
- The G1-3 warning looks for a `setup.cfg`, `tox.ini` or `pyproject.toml` in the same directory as the added
  `.coveragerc` or `.coveragerc.toml`, because coverage.py looks for all of its config files in one directory; it gives
  the warning whether or not that file holds coverage settings, since it uses only the file list. "Existed at the merge
  base" is read from the tracked files and the diff: a tracked path the diff does not add.
- The duplicate refusal in `setup.cfg` and `tox.ini` is limited to the coverage sections, so that a duplicate in an
  unrelated section of those shared files changes neither the pytest reading nor the coverage reading; in `.coveragerc`,
  a file only coverage.py reads, any duplicate refuses the side.
- A gained negated `collectCoverageFrom` entry (`!src/billing/**`) counts as narrowed: the delegated decisions name a
  `collectCoverageFrom` negation rule, and such an entry removes files from the report; a removed negated entry is a
  widening and gives nothing.
- A removed `test.coverage.include`, `collectCoverageFrom`, `source` or `omit` key is not judged, as TI09 judges no
  removed list key today; the delegated decisions make only a removed `fail_under` an exception. It is named in
  `docs/LIMITS.md`.
- In AC-7's first case, a `[coverage:report]` section that holds no `fail_under` makes the head's effective
  `fail_under` unset, so it reads as removed; that is the G4-1 reason case.
- The detail texts follow TI09's existing shape (`<key> narrowed: <base> → <head>.`, `<key> removed: <base> →
  (unset).`, `<key> cannot be compared: …`); the criteria pin only the key name and the verb, and whether a coverage.py
  key is written with a section prefix is the plan's choice.
- The growth bound of AC-13 (below 8 at four times the size) is the limit the repository's existing growth tests use;
  the delegated decision asks for one growth test of the narrowed direction with no wall-clock budget and names no
  number.
- The `TEST_INTEGRITY_TI09` row of the message table in `docs/output.md` is updated with the new settings because it
  lists the settings TI09 judges; the code itself is unchanged.
- A file holding both pytest and coverage settings is judged on both.
- The test stage's runner is the repository's `pnpm test` (`vitest run`), which `package.json` names.
