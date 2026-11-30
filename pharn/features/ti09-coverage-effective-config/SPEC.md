---
spec_id: ti09-coverage-effective-config
state: Approved
spec_content_hash: "bd9d825bc563e93a063b1ebf74315d674c4571c28ecc399a329873067bbe1cda"
approved_by: model
spec_template: pharn-default@sha256:0ac964d307ef33dc333d1eae764877b6ea5ae4006fe3fcad4dc54ed58a0478a4
---

## Intent

CORE-405 (PR 295) taught TI09 to judge coverage.py's `[run] omit`, `[run] source` and `[report] fail_under`, but it
compares them file by file. coverage.py does not: at the repository root it reads the first of `.coveragerc`,
`.coveragerc.toml`, `setup.cfg`, `tox.ini` and `pyproject.toml` that it uses, and ignores the others. So an AI coding
agent can switch off the coverage gate with no block: adding an empty `.coveragerc` beside a `pyproject.toml` that
holds `fail_under = 90` gets only a `warn`, adding a `setup.cfg` with a `[coverage:run]` section hides the
`pyproject.toml` settings with no finding, and deleting a `.coveragerc` (a deleted file is never read) lets a
`pyproject.toml` with a lower `fail_under` take over silently. The other way round, settings moved unchanged from
`setup.cfg` to `.coveragerc` read today as removed in one file and widened in the other: a false block that teaches
reviewers to ignore TI09. The reviewer of an agent's pull request relies on TI09 to say what coverage.py will
actually do.

This increment (Linear CORE-614, N1.9, a follow-up of CORE-405 in epic N1) makes TI09 build coverage.py's effective
settings at the merge base and at HEAD from the root coverage.py files, by coverage.py's own file, section and
"used" rules, and run CORE-405's coverage.py rules on the effective settings of each side instead of file by file. A
side with no used root config compares as coverage.py's defaults (empty settings), so CORE-405's block on an added
`omit` stays. TI09 must never pick an earlier winner than coverage.py does, and where it cannot tell which file
coverage.py uses, it fails closed. The owner's decisions 1 to 8, the decisions on run 2's grill findings (G1-1 to
G1-6) and the decisions on run 3's grill findings (G1-1 to G1-8, the closed option list among them) are restated in
this SPEC; where they conflict, the later decision wins.

## Scope

**In scope:**

- The effective coverage.py settings of each side (base and head), built from the five root files (a path with no
  `/`): `.coveragerc`, `.coveragerc.toml`, `setup.cfg`, `tox.ini`, `pyproject.toml`, in that order. The first file
  used wins and the others are not read for coverage. A readable `.coveragerc` or `.coveragerc.toml` is used even
  when it holds no coverage section. Sections are section-first (`real_section`), as CORE-405 already chooses them:
  in `.coveragerc` `[coverage:run]` hides `[run]` entirely, `setup.cfg` and `tox.ini` read only `[coverage:*]`,
  `pyproject.toml` reads `[tool.coverage.*]`, and `.coveragerc.toml` reads `[tool.coverage.<name>]` before `[<name>]`.
  A side with no used root file is coverage.py's defaults: no `omit`, no `source`, no `fail_under`.
- "Used" for `setup.cfg`, `tox.ini` and `pyproject.toml` follows coverage.py's own closed list: the file is used only
  when its coverage sections set at least one option named in coverage.py 7.18.1a0's `CONFIG_FILE_OPTIONS`
  (`config.py`), or hold at least one entry in the coverage `[paths]` section, read as coverage.py's parsers read
  them. An option name not on the list (a misspelt `omitt`) does not make the file used. Where TI09 cannot tell
  whether such a file is used (its text is unread or refused), it fails closed as below.
- CORE-405's coverage.py rules (`omit` widened, `source` narrowed, `fail_under` lowered or removed, with their excuses
  and their opaque-entry handling) run on base-effective against head-effective whenever the diff touches (adds,
  modifies, deletes, renames to or from) any of the five root files. For the root files this replaces CORE-405's
  per-file coverage.py comparison and its added-`.coveragerc` shadow warning; settings moved unchanged between files
  then compare equal.
- A deleted root `.coveragerc`, a deleted root `setup.cfg`, `tox.ini` or `pyproject.toml`, and an added
  `.coveragerc.toml` reach the effective comparison, and the did-not-run branch, even when the diff touches no other
  config TI09 reads.
- The findings' text names the winning file of each side when the winners differ (for example that coverage.py reads
  `.coveragerc` at head and read `pyproject.toml` at base, or the defaults where a side has none). A finding is
  placed at the head winner's path and the head line of the option there, or at the base winner's path when the head
  has no used root file.
- Fail closed on the head side: a root file that is or might be used at head (it is the head winner, it sits before
  the head winner, or the head has no winner) and that is unread or refused gives the one `(config)` finding at the
  mode's level, with the existing wording `(config) could no longer be compared at head`, and
  `TEST_INTEGRITY_INDEX_UNAVAILABLE` naming the file, after a base side whose effective settings were built (defaults
  included). This holds for a head file dropped by `over-file-cap` or `over-total-cap` too.
- No block from the base side: a base side that cannot be built (a root file that might be used at base is unread or
  refused, a cap drop included) gives one `warn` TI09 finding that says the settings cannot be compared and names the
  file.
- A root file the tracked-files list shows on a side and that has no text in that side's sources is unread, and the
  `TEST_INTEGRITY_INDEX_UNAVAILABLE` message names it with the reason `missing` (today such a `pyproject.toml`,
  `setup.cfg` or `tox.ini` is skipped without a word).
- node-io `gatherSources()`: when the diff touches any of the five root files, the merge-base and head copies of all
  five root files that exist on that side are read, not only the touched ones, and a deleted root file is read at the
  merge base. They are read before the modified test files, whatever the code-unit order, so the file caps cannot
  drop one. No new network call; the same git reads as today.
- Fixtures and tests for every must-trigger and must-not-trigger case below; `docs/LIMITS.md`, `docs/THREAT-MODEL.md`
  (more files read from the merge base), `docs/coverage.md` where it describes what TI09 reads, the CORE-405 entry
  and a new line under CHANGELOG Unreleased; `packages/action/dist` rebuilt.

**Out of scope (non-goals):**

- Nested (non-root) coverage.py files: they keep CORE-405's per-file comparison unchanged, since coverage.py reads its
  config from the working directory only; named in `docs/LIMITS.md`.
- Settings outside the root files: `COVERAGE_RCFILE`, `--cov-config` and the other pytest-cov flags, CLI flags in
  scripts or workflows; named in `docs/LIMITS.md`.
- New coverage.py keys judged: `[run] include`, `[report] omit`, `[report] include`, `source_pkgs` and every other key
  stay not judged (named in `docs/LIMITS.md`), although each one on coverage.py's list makes its file used; a
  `[report] omit` and a `[run] omit` are still not matched with each other.
- Any change to the pytest settings TI09 reads from `pyproject.toml`, `setup.cfg` and `tox.ini`, to the JS runners'
  coverage rules, or to diff-coverage semantics.
- A new signal id, message code or report field, or any change to `schema/report.v2.json` or the report types.
- Modelling coverage.py versions other than 7.18.1a0.
- Cutting a release.

## Scenarios

- An agent adds an empty `.coveragerc` at the root of a repository whose `pyproject.toml` holds `fail_under = 90`.
  coverage.py now reads only the empty file, so the gate is gone. The reviewer sees a TI09 block at `.coveragerc`
  saying `fail_under` was removed, and that coverage.py reads `.coveragerc` at head where it read `pyproject.toml`.
- An agent moves the coverage settings from `setup.cfg` to a new `.coveragerc` without changing them. TI09 says
  nothing, where it used to give a false block.
- An agent deletes `.coveragerc` (`fail_under = 90`) in a repository whose `pyproject.toml` still holds
  `fail_under = 60`, beside a `setup.cfg` whose `[coverage:run]` holds only a misspelt `omitt`. coverage.py skips
  that `setup.cfg` and reads `pyproject.toml`, and so does TI09: the reviewer sees `fail_under lowered` at
  `pyproject.toml`.

## Acceptance Criteria

- **AC-1** Given a root `pyproject.toml` that is tracked, is not in the diff, and whose base and head text, both in
  the test sources, is `[tool.coverage.report]` with `fail_under = 90` When a diff adds an empty root `.coveragerc`
  (in the head sources with the text `""`) and `check()` runs in mode `block` and again in mode `warn` Then each
  report holds exactly one TI09 signal, at the path `.coveragerc`, whose detail contains `fail_under removed` and
  names both `.coveragerc` and `pyproject.toml`, with severity `block` and verdict `fail` in mode `block` and severity
  `warn` in mode `warn`, and no TI09 detail contains `coverage.py now reads only`
  - verify: integration
- **AC-2** Given a root `pyproject.toml` that is tracked, not in the diff, and whose base and head text is
  `[tool.coverage.run]` with `omit = ["tests/*"]` When a diff adds a root `setup.cfg` holding `[metadata]` with
  `name = demo` and `[coverage:run]` with `omit = tests/*, src/billing/*` and `check()` runs in mode `block` Then the
  report holds exactly one TI09 signal, of severity `block`, at the path `setup.cfg`, whose detail contains
  `omit widened`
  - verify: integration
- **AC-3** Given a root `.coveragerc` whose base text is `[report]` with `fail_under = 90`, and a tracked root
  `pyproject.toml`, not in the diff, whose base and head text is `[tool.coverage.report]` with `fail_under = 60` When
  a diff deletes `.coveragerc` and `check()` runs in mode `block`, and, in a second diff, `.coveragerc` is deleted
  where no other root coverage.py file exists Then the first report holds exactly one TI09 signal, of severity
  `block`, at the path `pyproject.toml`, whose detail contains `fail_under lowered` and names both `.coveragerc` and
  `pyproject.toml`; and the second holds exactly one TI09 signal, of severity `block`, at the path `.coveragerc`,
  whose detail contains `fail_under removed`
  - verify: integration
- **AC-4** Given a root `setup.cfg` whose base text holds `[metadata]` with `name = demo` and `[coverage:report]` with
  `fail_under = 90`, beside a tracked root `pyproject.toml`, not in the diff, whose base and head text is
  `[tool.coverage.report]` with `fail_under = 60` When a diff deletes `setup.cfg` and `check()` runs in mode `block`,
  and, in a second diff, deletes a root `pyproject.toml` whose base text is `[tool.coverage.report]` with
  `fail_under = 90` where no other root coverage.py file exists Then the first report holds exactly one TI09 signal,
  of severity `block`, at the path `pyproject.toml`, whose detail contains `fail_under lowered` and names both
  `setup.cfg` and `pyproject.toml`; and the second holds exactly one TI09 signal, of severity `block`, at the path
  `pyproject.toml`, whose detail contains `fail_under removed`
  - verify: integration
- **AC-5** Given a repository with no root coverage.py file at the merge base When a diff adds a root `.coveragerc`
  holding `[run]` with `omit = src/billing/*`, and, in a second diff, adds a root `tox.ini` holding `[coverage:run]`
  with `omit = src/billing/*` instead, and `check()` runs in mode `block` Then each report holds exactly one TI09
  signal, of severity `block`, at the added file's path, whose detail contains `omit widened`
  - verify: integration
- **AC-6** Given a tracked root `pyproject.toml`, not in the diff, whose base and head text is
  `[tool.coverage.report]` with `fail_under = 90` When a diff adds a root `setup.cfg` whose only section is
  `[coverage:paths]` with `source = src/`, and `check()` runs in mode `block`; and, in a second case, given a root
  `.coveragerc` whose base text is `[report]` with `fail_under = 90`, a tracked root `setup.cfg`, not in the diff,
  whose base and head text is `[coverage:run]` with `omitt = src/billing/*`, and a tracked root `pyproject.toml`, not
  in the diff, whose base and head text is `[tool.coverage.report]` with `fail_under = 60`, a diff deletes
  `.coveragerc` and `check()` runs in mode `block` Then the first report holds exactly one TI09 signal, of severity
  `block`, at the path `setup.cfg`, whose detail contains `fail_under removed`; and the second holds exactly one TI09
  signal, of severity `block`, at the path `pyproject.toml`, whose detail contains `fail_under lowered`, and no TI09
  signal at the path `setup.cfg`
  - verify: integration
- **AC-7** Given a root `setup.cfg` whose base text holds `[metadata]` with `name = demo`, `[coverage:run]` with
  `omit = tests/*, src/gen/*` and `[coverage:report]` with `fail_under = 90` When a diff keeps only its `[metadata]`
  section and adds a root `.coveragerc` holding `[run]` with `omit = tests/*, src/gen/*` and `[report]` with
  `fail_under = 90`, and, in a second diff, keeps only the `[metadata]` section of `setup.cfg` and gives a modified
  root `pyproject.toml` that held `[project]` with `name = "demo"` at base the tables `[tool.coverage.run]` with
  `omit = ["tests/*", "src/gen/*"]` and `[tool.coverage.report]` with `fail_under = 90`, and `check()` runs in mode
  `block` and in mode `warn` Then each report holds no TI09 signal
  - verify: integration
- **AC-8** Given a tracked root `pyproject.toml`, not in the diff, whose base and head text is
  `[tool.coverage.report]` with `fail_under = 90` When a diff adds a root `.coveragerc` whose text holds the `[run]`
  section twice, and, in a second diff, modifies a root `setup.cfg` whose base holds only `[metadata]` and whose head
  holds the `[coverage:run]` section twice, and `check()` runs in mode `block` and in mode `warn` Then each report
  holds exactly one TI09 signal, at the path of the unreadable file, whose detail starts with
  `(config) could no longer be compared at head`, of severity `block` in mode `block` and `warn` in mode `warn`, and a
  `TEST_INTEGRITY_INDEX_UNAVAILABLE` message whose text names that file
  - verify: integration
- **AC-9** Given a root `pyproject.toml` whose base text is `[project]` with `name = "demo"` and no other root
  coverage.py file When a diff modifies it to a head text that opens with the unclosed header `[project` (not valid
  TOML) and `check()` runs in mode `block` Then the report holds exactly one TI09 signal, of severity `block`, at the
  path `pyproject.toml`, whose detail starts with `(config) could no longer be compared at head`
  - verify: integration
- **AC-10** Given a root `.coveragerc` whose base text holds the `[run]` section twice When the head text is `[run]`
  with `omit = src/billing/*` and `check()` runs in mode `block` Then the report holds exactly one TI09 signal, of
  severity `warn`, at the path `.coveragerc`, whose detail contains `cannot be compared`
  - verify: integration
- **AC-11** Given a tracked root `pyproject.toml`, not in the diff, whose base and head text is
  `[tool.coverage.report]` with `fail_under = 90` When a diff adds a root `.coveragerc.toml` whose text is one comment
  line, and, in a second diff, adds a root `.coveragerc.toml` whose text is `[report]` with `fail_under = 60`, and
  `check()` runs in mode `block` Then each report holds exactly one TI09 signal, of severity `block`, at the path
  `.coveragerc.toml`, whose detail contains `fail_under removed` in the first report and `fail_under lowered` in the
  second, and no TI09 detail contains `coverage.py now reads only`
  - verify: integration
- **AC-12** Given test sources whose base side is unavailable with the reason `no merge base` When a diff deletes the
  root `.coveragerc` and touches no other file, and, in a second diff, adds a root `.coveragerc.toml` and touches no
  other file, and `check()` runs in mode `block` Then each report holds a `TEST_INTEGRITY_INDEX_UNAVAILABLE` message
  of level `error` whose text contains `TI09 did not run:`
  - verify: integration
- **AC-13** Given a root `.coveragerc` whose base text is `[report]` with `fail_under = 90`, deleted by the diff, and
  a tracked root `pyproject.toml`, not in the diff, whose base text the sources hold and whose head copy the sources
  drop with the reason `over-file-cap` When `check()` runs in mode `block` Then the report holds exactly one TI09
  signal, of severity `block`, whose detail starts with `(config) could no longer be compared at head`, and a
  `TEST_INTEGRITY_INDEX_UNAVAILABLE` message whose text names `pyproject.toml`
  - verify: integration
- **AC-14** Given a root `pyproject.toml`, the only root coverage.py file, whose base copy the sources drop with the
  reason `over-total-cap` When a diff modifies it to the head text `[tool.coverage.report]` with `fail_under = 60` and
  `check()` runs in mode `block` Then the report holds exactly one TI09 signal, of severity `warn`, whose detail
  contains `cannot be compared` and `pyproject.toml`
  - verify: integration
- **AC-15** Given a root `pyproject.toml` that is tracked, not in the diff, and in neither list of the base or head
  sources When a diff adds a root `.coveragerc` holding `[run]` with `omit = src/billing/*` and `check()` runs in mode
  `block` Then the report holds a `TEST_INTEGRITY_INDEX_UNAVAILABLE` message whose text names `pyproject.toml` and
  `missing`, and exactly one TI09 signal, of severity `warn`, at the path `.coveragerc`
  - verify: integration
- **AC-16** Given a git repository whose head commit modifies 199 test files and modifies the root `pyproject.toml`,
  beside a committed root `setup.cfg` and `tox.ini` it does not touch When node-io `gatherSources()` gathers the test
  sources for that commit's diff Then the base side and the head side each hold the text of `pyproject.toml`,
  `setup.cfg` and `tox.ini` in their files, and the head side drops at least one modified test file with the reason
  `over-file-cap`
  - verify: integration
- **AC-17** Given a git repository whose base commit holds a root `pyproject.toml` with `[tool.coverage.report]` and
  `fail_under = 90`, and whose head commit adds an empty root `.coveragerc` and changes nothing else When node-io
  `gatherSources()` gathers the test sources for that commit's diff and `check()` runs on them in mode `block` Then
  the base side holds the text of `pyproject.toml`, and the report holds exactly one TI09 signal, of severity
  `block`, at the path `.coveragerc`, whose detail contains `fail_under removed`
  - verify: integration
- **AC-18** Given a root `.coveragerc` whose text is `[report]` with `fail_under = 90` and no other root coverage.py
  file When a diff renames it unchanged to `pkg/.coveragerc`, and, in a second diff, renames a `pkg/.coveragerc`
  holding `[run]` with `omit = tests/*` to the root beside a tracked root `pyproject.toml` whose base and head text,
  both in the sources, is `[tool.coverage.report]` with `fail_under = 90`, and `check()` runs in mode `block` Then
  each report holds exactly one TI09 signal, of severity `block`, whose detail contains `fail_under removed`, at the
  path `.coveragerc` in both reports
  - verify: integration
- **AC-19** Given the repository files after the build When `docs/LIMITS.md` is read Then its "What TI09 misses"
  section names `COVERAGE_RCFILE`, `--cov-config`, nested coverage.py files as compared file by file, coverage.py's
  defaults for a side with no used root file, `CONFIG_FILE_OPTIONS`, a head the readers refuse after a base built from
  the defaults as a false block, a root file absent from a side's sources as named `missing`, and `7.18.1a0.dev1`
  with either a 40-hex-digit coveragepy commit or the words `no commit was pinned`; it no longer contains
  `CORE-614 tracks the effective-config comparison` or `toward a miss`; it still holds every phrase
  `packages/core/test/ac-ti09cov-docs.test.ts` pins; its "Deleted config files" bullet names the five root coverage.py
  files as read at the merge base when deleted; and its section 8 names the root coverage.py files as read before the
  modified test files and `over-file-cap`
  - verify: unit
- **AC-20** Given the repository files after the build When `docs/THREAT-MODEL.md` and `CHANGELOG.md` are read Then
  `docs/THREAT-MODEL.md` has a line naming the five root coverage.py files as read at the merge base whenever the
  change touches one of them, and the CHANGELOG Unreleased section has a line that names TI09, coverage.py's effective
  config, `CONFIG_FILE_OPTIONS` and `COVERAGE_RCFILE`
  - verify: unit

## Constraints

- **Must not trigger, each with a fixture and a test** (these hold on today's tree, so they are constraints; the
  plan restates them): an unrelated edit to the root `pyproject.toml` (a `[project]` field) beside root coverage
  settings; a root `setup.cfg` with no coverage section added beside a root `pyproject.toml` with coverage settings; a
  root `setup.cfg` whose only coverage option is not on coverage.py's list (`[coverage:run]` with `omitt = x`) added
  beside a root `pyproject.toml` with `fail_under = 90`; every case of `fixtures/test-integrity/TI09-coverage` that
  passes today (the `pass-added-*` cases included).
- **Must trigger and already does, with a fixture and a test:** a modified root `pyproject.toml`, `setup.cfg` or
  `tox.ini` with no coverage settings at base that gains a non-excused `omit` at head still blocks; a side with no
  used root config compares as coverage.py's defaults, on the base side and on the head side.
- **Existing tests stay and pass unchanged** (AGENTS.md rule 4), with one named exception: the two tests of
  `packages/core/test/ti09-coverage-pass.test.ts` under "a renamed .coveragerc (a named limit)" pin a limit this
  feature removes; they change to the outcomes this SPEC gives their inputs (the first to AC-18's block; the second,
  whose base `pyproject.toml` is in neither list of the sources, to one `warn` cannot-compare finding), are never
  deleted or skipped, and the PR description says why. Any other existing test that would change is a stop for the
  plan, not an edit. In particular `ac-ti09cov-shadowing-file.test.ts`, the shadow-warning and head-dropped tests of
  `ti09-coverage-pass.test.ts` (including G2-5's did-not-run case, whose single `TEST_INTEGRITY_INDEX_UNAVAILABLE`
  message stays single), the `TI09-coverage` fixture-directory listing and `ac-ti09cov-docs.test.ts` are not edited:
  where the base side cannot be built because a root file the file list shows at base has no text in the sources,
  and the head winner is an added `.coveragerc` or `.coveragerc.toml`, the one `warn` keeps CORE-405's shadow wording
  (`coverage.py now reads only the added <name>`, naming its siblings), and on the did-not-run path that file-list
  warning still stands beside the did-not-run message.
- **Docs phrases:** every phrase `ac-ti09cov-docs.test.ts` pins in `docs/LIMITS.md` and in CHANGELOG Unreleased
  (`deleted .coveragerc`, `fails closed`, `moved between`, `false block`, `effective`, `.coveragerc.toml`,
  `real_section`, `7.18.1a0` and the rest) stays; the CORE-405 CHANGELOG entry and the LIMITS lines this feature makes
  untrue ("`.coveragerc.toml` is not read", "A renamed `.coveragerc` is compared as if it stayed in place", the
  moved-settings false block, "A deleted file is never read") are rewritten around them, never left untrue. The claim
  that a broad "used" rule errs toward a block and never toward a miss appears nowhere.
- **File existence per side** comes from the file list: the head side's root files are the tracked files at the root;
  the base side's are those, minus the ones the diff adds or renames in, plus the ones it deletes or renames away.
- **At most one `(config)` finding per effective comparison**, and at most one base-side `warn` per effective
  comparison.
- **Same winner, same text:** when both sides have the same winning file, the findings and their details are
  CORE-405's, unchanged; existing message texts and fix hints stay as they are.
- **The option list is a membership test** over coverage.py 7.18.1a0's `CONFIG_FILE_OPTIONS` names and the `[paths]`
  section, written once in core; no classification decides "used".
- **Root shadows are partitioned once, in one place:** only the root shadow findings reach the effective-config
  module (or the comparison returns the ones it consumed), and that contract is stated in a code comment; no shadow
  finding is lost or doubled.
- **One shared module:** the side lookup TI09 uses (`SideLookup`) and anything else both TI09 modules need live in one
  module that `ti09.ts` and the new effective-config module both import; no circular import.
- **The `ti09.ts` doc comment** says that a root file listed in the tracked files but absent from a side's sources is
  unread and named `missing` in `TEST_INTEGRITY_INDEX_UNAVAILABLE`, replacing "skipped without a word" for the root
  coverage.py files.
- **Linear and bounded:** at most five root files per side are read; every new read scans its text linearly with no
  regular expression that can backtrack, under the existing 524288-character config cap and 1024-character entry cap.
- **The guard test stays and must pass:** no test title, `describe` or `it` string, comment or fixture text in any new
  or changed test file contains `if (` followed by `python` in any case
  (`packages/core/test/ac-pyparity2-no-python-skip.test.ts`); a new `MessageCode` is never compared directly (none is
  added).
- Every line of every file this change touches (source, tests, fixtures, docs, CHANGELOG) stays under 400 characters;
  a BOM or bidi character is written as an escape, never literally.
- core stays pure (AGENTS.md rule 1); `packages/core/test/purity.test.ts` passes unchanged.
- No new signal id, message code or report field or schema change (AGENTS.md rule 2).
- Every core change ships with fixture-based tests whose reports are validated with `expectValidReport` (rule 3).
- `docs/THREAT-MODEL.md` updated for the files now read from the merge base; `packages/action/dist` rebuilt with
  `pnpm build` (rule 7).
- **The full suite runs before the lock:** `pnpm lint` and the whole `pnpm test`, not only the targeted tests; a
  timeout on a loaded host is re-run, never answered by weakening a test.

## Assumptions

- The Linear ticket CORE-614 was not read in this stage; the coordinator's decisions file and the run 2 and run 3
  addenda are the source of the rules, fixtures and constraints here, and they win over the ticket where they differ.
- coverage.py's behaviour was read this run from a copy of its `config.py`, `tomlconfig.py` and `version.py`
  (version `7.18.1a0.dev1`, fetched from coveragepy `main` by the coordinator; no commit was pinned): the file order,
  `our_file` for `.coveragerc` and `.coveragerc.toml`, `used = any_set` for the others, `CONFIG_FILE_OPTIONS`, the
  `[paths]` rule, and `.coveragerc.toml` trying `tool.coverage.<name>` before `<name>`. Decision 3 is therefore
  settled as "read", and AC-11 tests that outcome.
- coverage.py also counts a plugin's own section as setting something, but only for a plugin named in `[run]
  plugins`, which is itself on the list, so that rule adds nothing to "used". A `[DEFAULT]` option counts in a
  coverage section that exists, as configparser and CORE-405's reader already show it.
- A root file that coverage.py would refuse to parse (a `ConfigError`) stops coverage.py itself; TI09 treats such a
  file as one it cannot tell about and fails closed by the rules above.
- Run 3's decision G1-2 (a base-side cap drop gives one `warn` naming the file) replaces run 2's G1-4 "never warn"
  for the base side; a head-side cap drop still fails closed, as AC-13 shows.
- G1-1 of run 2 reverses CORE-405's G3-6 at the root only: a root coverage.py file the PR adds where none was used at
  base is judged against coverage.py's defaults, so a non-excused `omit` in it blocks (AC-5). The `pass-added-*`
  fixtures keep passing because their `omit` is an excused test entry, a newly set `source` is not judged and a newly
  set `fail_under` is not lowered. Nested added files stay not judged.
- The path of a finding whose head has no used root file is the base winner's path, a file gone at head (AC-3's
  second case, AC-4, AC-18's first); report paths need not exist at head.
- AC-15's single `warn` is the base side that cannot be built (its `pyproject.toml` is unread); since the head winner
  is an added `.coveragerc`, it keeps CORE-405's shadow sentence, as the existing-tests constraint says.
- The test stage's runner is the repository's `pnpm test` (`vitest run`), which `package.json` names.
