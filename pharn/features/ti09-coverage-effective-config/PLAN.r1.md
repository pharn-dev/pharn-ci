---
spec_id: ti09-coverage-effective-config
spec_content_hash: bd9d825bc563e93a063b1ebf74315d674c4571c28ecc399a329873067bbe1cda
applied_lessons: none
---

## Approach

ADVISORY (model work). A first plan (`grill-round.mjs current` printed `round: 1`, `replan_from: null`) for CORE-614
(N1.9): TI09 builds coverage.py's effective settings from the five root coverage.py files on each side and runs
CORE-405's coverage.py rules on base-effective against head-effective, instead of file by file, whenever the diff
touches one of the five. Nested files keep CORE-405's per-file comparison. node-io reads all five root files on both
sides, first, whenever one of them is touched.

### Live state, read this run

- `packages/core/src/signals/ti09.ts` (219 lines): `detectTI09` runs two passes per candidate (`candidatesOf`: added,
  modified, same-kind renamed; deleted entries are never read). The coverage pass reads `readCoverageConfig(kind,
  text)` per file and calls `evaluateCoverageRules(base | null, head, mode)`; a null base (added file) judges nothing.
  `SideLookup`, `lookupOf`, `sideText`, `lostAtHead` and `signalOf` are private to `ti09.ts`. The shadow warning
  (`coverageConfigShadowed`, `testConfig/coverageShadow.ts`) is computed first and returned on every path, the
  `notRun` one too. `notRun` is set only when a dedicated candidate (`isDedicatedTestConfig`, `.coveragerc` included)
  is touched and a side is unavailable; an empty candidate list returns early (so a diff that only deletes
  `.coveragerc` never reaches `notRun`).
- `testConfig/kinds.ts`: `.coveragerc.toml` is no `TestConfigKind`; `testSources.ts` `TEST_CONFIG_NAMES` does not hold
  it, so the sources never read it.
- `testConfig/readCoverageIni.ts`: one linear scan; the `coveragerc` flavor records every section (duplicates refused),
  the `shared` flavor only `coverage:*` sections and `[DEFAULT]`; `chosen()` is section-first (`coverage:<name>`, then
  `<name>` for `.coveragerc` only). Only `run` and `report` are built into `CoverageSettings`.
- `testConfig/readCoverageToml.ts`: `[tool.coverage.run|report]` from `parseTomlDocument`; an implicit table is absent.
- `testConfig/readCoverage.ts`: `CoverageSettings = { run, report }`; `ti09-coverage-readers.test.ts:148` asserts
  `settings(...)` `toEqual({ run: null, report: null })`, so `CoverageSettings` must not gain a field.
- `testSources.ts`: `selectTestSourcePaths(diff)` takes the diff only; `planTestSourceReads(paths, objects, limits,
  first?)` takes one priority set; `MAX_TEST_SOURCE_FILES = 200`. node-io `testSources.ts` `readTestSources` plans the
  modified test files first (`modifiedTestSourcePaths`) with the default selection; `gatherSources.ts:244` calls it
  without `repoFiles` (which `GatherSourcesOptions` already carries).
- `report.ts` `indexUnavailableText`: the TI09 sentence names `configUnavailable.files` as `path (reason)`; the level is
  `error` in mode `block` only for `notRun` (or a `failsClosed` test file), else `warn`.
- Tests pinned by the SPEC: `ac-ti09cov-shadowing-file.test.ts` (an added `.coveragerc` / `.coveragerc.toml` beside a
  tracked `pyproject.toml` that is in neither source list: exactly one `warn` with "coverage.py now reads only"),
  `ti09-coverage-pass.test.ts` (head-dropped, shadow, G2-5 did-not-run, and the two renamed tests that change),
  `ti09-coverage-fixtures.test.ts` (directory listing frozen; `repoFiles` = `src/cart.ts` + the head paths),
  `ac-ti09cov-docs.test.ts` (LIMITS, CHANGELOG phrases), `ac-pyparity2-ti09-refusals.test.ts` (a modified
  `pyproject.toml` whose runner pass already gives one `(config)`: still exactly one).
- coverage.py: `config.py`, `tomlconfig.py`, `version.py` read this run from coveragepy `main` on GitHub
  (`version_info = (7, 18, 1, "alpha", 0)`, the SPEC's `7.18.1a0.dev1`; no commit pinned). `config_files_to_try`:
  `.coveragerc` (our file), `.coveragerc.toml` (our file), `setup.cfg`, `tox.ini`, `pyproject.toml`; the first whose
  `from_file` returns true wins. `from_file`: our file → used; otherwise used = any `CONFIG_FILE_OPTIONS` option set
  (`has_option`, `[DEFAULT]` included through configparser) or any entry in the `paths` section; a parse error raises
  `ConfigError`. `TomlConfigParser._get_section`: prefixes `tool.coverage.` then (our file only) `""`, chosen by key
  presence.
- `pharn/memory-bank/lessons-learned.md`: `check-lessons-index.mjs --verdict` printed `NO_CANON`.

### Design

**1. One list of root files and their existence per side — `packages/core/src/testConfig/rootCoverage.ts` (new).**

- `ROOT_COVERAGE_FILES = [".coveragerc", ".coveragerc.toml", "setup.cfg", "tox.ini", "pyproject.toml"] as const`
  (coverage.py's order) and `type RootCoverageFile`; `isRootCoverageFile(path)` is exact membership (a path with no
  `/`).
- `touchesRootCoverage(diff)`: some entry whose `path` or `oldPath` is a root coverage file, any status.
- `rootCoverageFilesBySide(diff, repoFiles): { base: RootCoverageFile[]; head: RootCoverageFile[] } | null` — null
  when the diff touches none. Head = the root coverage files in `repoFiles`. Base = head, minus each `path` of an
  `added` or `renamed` entry, plus each `oldPath` of a `deleted` or `renamed` entry that is a root coverage file (the
  SPEC's file-existence constraint, word for word). Both lists in coverage.py's order. Pure, linear, no regex.
- This one function is used by TI09 (which files to consult) and by the source selection (which files to read), so the
  two can never disagree.

**2. coverage.py's option list — `packages/core/src/testConfig/coverageOptions.ts` (new).** A
`ReadonlyMap<string, ReadonlySet<string>>` copied from coverage.py 7.18.1a0's `CONFIG_FILE_OPTIONS` (the `where`
column, section:option), with a comment naming the source and version:

- `run`: `branch`, `command_line`, `concurrency`, `context`, `core`, `cover_pylib`, `data_file`, `debug`, `debug_file`,
  `disable_warnings`, `dynamic_context`, `parallel`, `patch`, `plugins`, `relative_files`, `include`, `omit`,
  `sigterm`, `source`, `source_pkgs`, `source_dirs`, `timid`, `_crash` (23);
- `report`: `exclude_lines`, `exclude_also`, `fail_under`, `format`, `ignore_errors`, `include_namespace_packages`,
  `partial_branches_always`, `partial_branches`, `partial_also`, `precision`, `contexts`, `include`, `omit`,
  `show_missing`, `skip_covered`, `skip_empty`, `sort` (17);
- `html`: `extra_css`, `directory`, `skip_covered`, `skip_empty`, `title`, `show_contexts` (6);
- `xml`: `output`, `package_depth` (2); `json`: `output`, `pretty_print`, `show_contexts` (3); `lcov`: `output`,
  `line_checksums` (2).

Plus the constant section name `paths`. Membership only (P5): no classification decides "used".

**3. The readers report "sets something" beside the settings.**

- `readCoverageIni(text, flavor)` returns `{ settings, setsAny }`: `setsAny` is true when, for some section of the
  option list, `chosen(sections, section, flavor)` exists and it or `[DEFAULT]` holds one of that section's options,
  or when `chosen(sections, "paths", flavor)` exists and it or `[DEFAULT]` holds at least one option (configparser's
  `options()` includes the defaults). `chosen` already handles `html`, `xml`, `json`, `lcov` and `paths`, since the
  `coveragerc` flavor records every section and the `shared` flavor every `coverage:*` section. Option names are already
  folded to lower case. Refusals unchanged.
- `readCoverageToml(text, flavor: "pyproject" | "coveragerc-toml")` returns `{ settings, setsAny }`. `pyproject`: as
  today, plus `setsAny` over the real (not implicit) tables `tool.coverage.<section>`: a table key named in that
  section's list, or any key in `tool.coverage.paths`. `coveragerc-toml`: each section is chosen as coverage.py's
  `_get_section` does, by key presence: `tool.coverage.<name>` when that key path exists (an implicit table included),
  else the top-level `<name>`; a chosen value that is not a table reads as absent (as `pyproject` does today; coverage.py
  itself errors there, so nothing loosens silently). `run` and `report` are built from the chosen tables the way
  `pyproject` builds them; `setsAny` as above. TOML keys are not folded (coverage.py's `has_option` is `option in
  data`).
- `readCoverage.ts`: a new `CoverageFileKind = CoverageKind | "coveragerc-toml"` and `readCoverageFile(kind, text):
  { settings: CoverageSettings; setsAny: boolean } | { refused: string }`. `readCoverageConfig(kind, text)` keeps its
  signature and its `{ settings } | { refused }` result (it drops `setsAny`), so every existing caller and reader test
  is unchanged. `CoverageSettings` gains no field.

**4. The shared TI09 module — `packages/core/src/signals/ti09Shared.ts` (new).** `UnreadConfigFile`, `SideLookup`,
`lookupOf`, `sideText`, `lostAtHead` and `signalOf` move here unchanged from `ti09.ts`; `ti09.ts` and the new
effective-config module both import it, and neither imports the other's internals except `ti09.ts` calling the
effective comparison (no cycle). `ti09.ts` re-exports `UnreadConfigFile` and `TI09Result` so no import path changes.

**5. The effective comparison — `packages/core/src/signals/ti09Effective.ts` (new).**
`compareRootCoverage(diff, base: SideLookup, head: SideLookup, mode, repoFiles, rootShadow)` returns `null` when
`rootCoverageFilesBySide` is null, else `{ findings: Array<RuleFinding & { path: string }>; unavailable:
UnreadConfigFile[] }`.

- **Scan one side** over its root files in coverage.py's order. For each file: no text in the side's sources (`sideText`
  gives a drop reason, or `missing`) → stop, the side is **unbuilt** at that file with that reason; text the reader
  refuses (`readCoverageFile` with the kind of the name: `.coveragerc` → `coveragerc`, `.coveragerc.toml` →
  `coveragerc-toml`, `setup.cfg` → `setup-cfg`, `tox.ini` → `tox-ini`, `pyproject.toml` → `pyproject`) → stop,
  unbuilt with the refusal code; read and `.coveragerc` or `.coveragerc.toml` (our file), or read with `setsAny` →
  **winner** with its settings; read and not used → next file. No file left → winner is **the defaults** (`{ run: null,
  report: null }`, no path). At most five reads per side, each linear under the existing caps.
- **unavailable**: every root file the side's list shows and whose text the side's sources lack, with its drop reason
  or `missing` (the SPEC's "named `missing`" rule, applied to all five on that side), and every file the scan read and
  refused, with the refusal code; first reason per path, base before head.
- **Base unbuilt** → exactly one `warn` and nothing else from this comparison. When the base stop file has no text
  (missing or dropped), the head winner is a root `.coveragerc` or `.coveragerc.toml` the diff `added`, and
  `rootShadow` holds a finding at that path, the warn is that shadow finding, unchanged (CORE-405's wording, naming its
  siblings). Otherwise a new warn at the head winner's path (or the base stop file when the head has none), line null,
  detail `(config) cannot be compared: coverage.py's settings at base are not known, because <file> could not be read
  at base (<reason>).` — only fixed file names and reason codes reach it.
- **Base built, head unbuilt** → exactly one finding at the head stop file: `lostAtHead(mode, "could not be read")`
  (the existing `(config) could no longer be compared at head` wording), at the mode's severity. This holds when the
  base is the defaults (AC-9) and for any head drop reason, `over-file-cap` and `over-total-cap` included (AC-13).
- **Both built** → `evaluateCoverageRules(baseSettings, headSettings, mode)`; base is never null here (the defaults are
  empty settings), so a root file new at head is judged against the defaults (run 2's G1-1). Each finding goes at the
  head winner's path, or the base winner's path when the head is the defaults (both defaults: the rules find nothing).
  The rules' `line` is the head line of the option, as today. **Same winner** (same file name both sides) → the
  findings exactly as CORE-405 gives them. **Different winners** → each detail becomes `cutDetail(<rule detail> + " " +
  <winners>)` with `<winners>` = `coverage.py reads <head> at head and read <base> at base.`, where a defaults side reads
  `no config file (its defaults)`. Longest rule detail is about 187 code units, the sentence about 90, under the 300
  cap, so the names survive the cut.
- **Root shadows** are consumed here: the contract, stated in a comment on `compareRootCoverage` and on the partition in
  `ti09.ts`, is that the caller passes only the root shadow findings, and the function either returns one of them as
  the base-side warn or drops it; the nested ones never reach it and are returned by `ti09.ts` unchanged. No shadow is
  lost or doubled. At most one `(config)` and at most one base-side warn per comparison, by construction.

**6. `ti09.ts`.**

- Partition `coverageConfigShadowed(diff, repoFiles)` once: `rootShadow` = findings whose path is a root coverage file,
  `nestedShadow` = the rest.
- The early return and the did-not-run branch: `candidates.length === 0 && !touchesRootCoverage(diff)` returns
  `{ signals: all shadows, unavailable: [], notRun: null }` as today. When a side is unavailable, `notRun` is set when a
  candidate is dedicated **or** the diff touches a root `.coveragerc` or `.coveragerc.toml` in any status (a deleted
  `.coveragerc`, an added `.coveragerc.toml`: AC-12); a touched root `setup.cfg`, `tox.ini` or `pyproject.toml` alone
  keeps today's silent rule for shared files. All shadows (root and nested) are returned on that path, unchanged (G2-5,
  its single message).
- The per-candidate loop is unchanged for the test-runner pass. The per-file coverage pass is skipped for a candidate
  whose `path` or `oldPath` is a root coverage file (a rename into or out of the root included: AC-18); nested
  candidates keep it.
- After the loop: `compareRootCoverage(...)`; its unavailable entries join the map (first reason per path, the loop's
  first). A finding of it that starts with `(config) could no longer be compared at head` is dropped when the loop
  already gave a `(config)` finding at that path (one per path from either pass: `ac-pyparity2-ti09-refusals`, the
  `pyproject.toml` head-dropped test).
- Signals: the loop's, then the effective findings, then `nestedShadow`.
- Doc comment rewritten: the coverage pass for the five root files is the effective comparison (order, "used", defaults,
  fail-closed head, base warn, winners in the detail); nested files per file as before; "A `package.json`,
  `pyproject.toml`, `setup.cfg` or `tox.ini` in neither list of a side is skipped without a word" becomes: skipped by
  the test-runner pass, while a root coverage.py file the tracked files list on a side and absent from that side's
  sources is unread and named `missing` in `TEST_INTEGRITY_INDEX_UNAVAILABLE`.

**7. Reading the root files first — core `testSources.ts`, node-io.**

- `selectTestSourcePaths(diff, repoFiles?)`: with `repoFiles` given and `rootCoverageFilesBySide` non-null, its base
  and head lists are added to the selection (still de-duplicated and code-unit sorted). Without `repoFiles` the result
  is today's, so every existing caller and test is unchanged. A deleted root file is already selected at the base by
  its `oldPath`; a root `.coveragerc.toml` enters only through this rule (it stays out of `TEST_CONFIG_NAMES`, so a
  nested `.coveragerc.toml` is still not read).
- `planTestSourceReads(paths, objects, limits, first?)`: `first` also accepts an array of sets, taken as tiers in order,
  each tier in code-unit order, then the rest. A single set behaves exactly as today.
- node-io `readTestSources`: `ReadTestSourcesOptions.repoFiles?`; the default selection is `selectTestSourcePaths(diff,
  repoFiles)`, and the plan's tiers per side are `[root coverage files of that side, modified test files of that side]`,
  so the 200-file and total caps reach a root file only after the other root files (AC-16). A given `select` (P13,
  dependencies) is unchanged. `gatherSources.ts` `gatherTestSources` passes `repoFiles: options.repoFiles`. The same
  `git cat-file` reads; no new network call.

**8. Docs.** `docs/LIMITS.md` "What TI09 misses": the intro names `.coveragerc.toml` and the effective comparison; the
bullets made untrue are rewritten ("`.coveragerc.toml` is not read", "A renamed `.coveragerc` is compared as if it
stayed in place", the moved-settings false block, "A deleted file is never read", "CORE-614 tracks…"), keeping every
phrase `ac-ti09cov-docs.test.ts` pins, truthfully: settings moved between root files compare equal, an `omit` moved
between `[run]` and `[report]` is still a false block; `.coveragerc` (and every root file) fails closed at head; a
deleted `.coveragerc` and the other root files are read at the merge base. New lines: `COVERAGE_RCFILE` and
`--cov-config` are not read; nested coverage.py files are compared file by file; a side with no used root file is
coverage.py's defaults; "used" is coverage.py 7.18.1a0's `CONFIG_FILE_OPTIONS` plus `[paths]` (read as
`7.18.1a0.dev1` from coveragepy `main`, no commit was pinned); a head the readers refuse after a base built from the
defaults is a false block; a root file absent from a side's sources is named `missing`. The "Deleted config files"
bullet names the five root files as read at the merge base when deleted. Section 8 names the five root files as read
first on both sides when one is touched, before the modified test files, so `over-file-cap` reaches them last.
`docs/THREAT-MODEL.md` row A11: adds `.coveragerc.toml` and that the five root files are read at the merge base and at
HEAD whenever the change touches one of them. `docs/coverage.md`, `docs/output.md` (the TI09 paragraph's shadow
sentence) and `docs/checks/test-integrity.md` (the list of files TI09 reads) are corrected. `CHANGELOG.md`: the
CORE-405 Unreleased entry's limits clause is rewritten around its pinned phrases, and a new Unreleased line names TI09,
coverage.py's effective config, `CONFIG_FILE_OPTIONS`, `COVERAGE_RCFILE` and the root files read at the merge base.

### What the plan keeps (SPEC Constraints, restated)

- Must not trigger, each with a fixture and a test (build-owned `ti09-coverage-effective-fixtures.test.ts` over
  `fixtures/test-integrity/TI09-coverage-effective/`): an unrelated `[project]` edit of a root `pyproject.toml` that
  holds coverage settings; a root `setup.cfg` with no coverage section added beside a root `pyproject.toml` with
  coverage settings; a root `setup.cfg` whose only coverage option is `omitt = x` added beside a root `pyproject.toml`
  with `fail_under = 90`; and every passing case of `TI09-coverage` (its own test, unchanged).
- Must trigger and already does, each with a fixture and a test: a modified root `pyproject.toml`, `setup.cfg` and
  `tox.ini` with no coverage settings at base that gains a non-excused `omit` (block; the base side is the defaults);
  a modified root `pyproject.toml` whose coverage tables are removed at head with `fail_under = 90` at base (block; the
  head side is the defaults).
- Existing tests unchanged, except the two renamed tests of `ti09-coverage-pass.test.ts` (the first to AC-18's block
  at `.coveragerc`, the second to one `warn` "cannot be compared" naming `pyproject.toml`), never deleted or skipped;
  the PR description says why. Any other existing test that changes is a stop, not an edit.
- No new signal id, message code, report field or schema change; message texts and fix hints unchanged; core pure;
  every report in a new test validated with `expectValidReport`; no test text with `if (` followed by `python`; every
  touched line under 400 characters, a BOM or bidi character written as an escape; full `pnpm lint` and `pnpm test`
  before the lock; `pnpm build` for `packages/action/dist/index.js`.

## Applied lessons

- none — `check-lessons-index.mjs --verdict` printed `NO_CANON`: the project has no promoted lessons in
  `pharn/memory-bank/lessons-learned.md` yet, so there is nothing to apply.

## Steps

- Write `testConfig/rootCoverage.ts` (design 1) and `testConfig/coverageOptions.ts` (design 2).
- Extend `readCoverageIni.ts` and `readCoverageToml.ts` with `setsAny` and the `coveragerc-toml` flavor (design 3);
  add `CoverageFileKind` and `readCoverageFile` to `readCoverage.ts`, keeping `readCoverageConfig`'s result shape.
- Move `UnreadConfigFile`, `SideLookup`, `lookupOf`, `sideText`, `lostAtHead`, `signalOf` into
  `signals/ti09Shared.ts`; import them in `ti09.ts`.
- Write `signals/ti09Effective.ts` (design 5) and wire it into `ti09.ts` (design 6), with the shadow-partition comment
  and the rewritten doc comment; update the TI09 lines of the `check.ts` input doc comment.
- Extend `selectTestSourcePaths` and `planTestSourceReads` in `testSources.ts`; export `rootCoverageFilesBySide` (and
  `isRootCoverageFile`) from `packages/core/src/index.ts`; pass `repoFiles` and the tiers in node-io `testSources.ts`
  and `gatherSources.ts` (design 7).
- Change the two "a renamed .coveragerc (a named limit)" tests of `ti09-coverage-pass.test.ts` to the outcomes above
  (the describe title drops "(a named limit)"), with a comment saying why.
- Write the fixtures and `ti09-coverage-effective-fixtures.test.ts`: a table of cases, each run in mode `block` and
  `warn` with `repoFiles` = `src/cart.ts` + the head paths and the base and head texts as the sources; `pass-*` give no
  TI09 and no `TEST_INTEGRITY_INDEX_UNAVAILABLE` naming a head file; `block-*` give exactly one TI09 at the named path,
  severity the mode, detail containing the named rule text.
- Write `ti09-coverage-effective.test.ts` (build-owned): `setsAny` for each flavor (an option on the list, a misspelt
  one, `[paths]` with and without entries, an empty `[coverage:paths]`, `[DEFAULT]` reaching an existing section and
  not a missing one, `[coverage:html] directory`, TOML keys not folded); `.coveragerc.toml` section choice
  (`[tool.coverage.report]` over `[report]`, an implicit `tool.coverage.run` winning over `[run]`);
  `rootCoverageFilesBySide` (modified, added, deleted, renamed in and out, nested paths ignored, not touched → null);
  `planTestSourceReads` tiers (a root file kept while 200 modified test files fill the cap; a single set unchanged);
  `selectTestSourcePaths` with and without `repoFiles`; through `check()`: same winner keeps CORE-405's detail
  byte for byte, different winners append the sentence, a nested `pkg/.coveragerc` and `pkg/setup.cfg` keep the
  per-file comparison and the nested shadow warn, one `(config)` per path across both passes, a modified root
  `pyproject.toml` in neither source list gives the base warn and names it `missing`. Every report validated.
- Docs and CHANGELOG (design 8); keep every pinned phrase of `ac-ti09cov-docs.test.ts`.
- Run `pnpm format` on the touched files one by one, `pnpm lint`, the whole `pnpm test`, then `pnpm build` and commit
  `packages/action/dist/index.js`.

## Files

- `packages/core/src/testConfig/rootCoverage.ts` — new: the five root coverage.py file names in coverage.py's order, `isRootCoverageFile`, `touchesRootCoverage`, `rootCoverageFilesBySide(diff, repoFiles)`
- `packages/core/src/testConfig/coverageOptions.ts` — new: coverage.py 7.18.1a0's `CONFIG_FILE_OPTIONS` names by section and the `paths` section name
- `packages/core/src/testConfig/readCoverage.ts` — `CoverageFileKind`, `readCoverageFile` with `setsAny`; `readCoverageConfig` unchanged in shape
- `packages/core/src/testConfig/readCoverageIni.ts` — `setsAny` over the option list, `[paths]` and `[DEFAULT]`
- `packages/core/src/testConfig/readCoverageToml.ts` — `setsAny`; the `coveragerc-toml` flavor with coverage.py's section fallback
- `packages/core/src/signals/ti09Shared.ts` — new: `UnreadConfigFile`, `SideLookup`, `lookupOf`, `sideText`, `lostAtHead`, `signalOf`, shared by both TI09 modules
- `packages/core/src/signals/ti09Effective.ts` — new: the effective coverage.py comparison of the root files
- `packages/core/src/signals/ti09.ts` — shadow partition, did-not-run for root dedicated files, per-file coverage pass skipped for root files, the effective comparison wired in, `(config)` de-duplicated per path, doc comment
- `packages/core/src/testSources.ts` — `selectTestSourcePaths(diff, repoFiles?)` adds the root coverage files; `planTestSourceReads` takes priority tiers
- `packages/core/src/index.ts` — exports `rootCoverageFilesBySide` and `isRootCoverageFile`
- `packages/core/src/check.ts` — the TI09 lines of the `testSources` doc comment only
- `packages/node-io/src/testSources.ts` — `repoFiles` option; root coverage files planned before the modified test files
- `packages/node-io/src/gatherSources.ts` — passes `repoFiles` to `readTestSources`
- `packages/core/test/ti09-coverage-pass.test.ts` — the two renamed-`.coveragerc` tests changed to the SPEC's outcomes (the named exception)
- `packages/core/test/ti09-coverage-effective.test.ts` — new: readers' `setsAny`, section fallback, existence per side, tiers, selection, winners text, nested files, de-duplication
- `packages/core/test/ti09-coverage-effective-fixtures.test.ts` — new: runs the `TI09-coverage-effective` fixture cases in mode block and warn
- `fixtures/test-integrity/TI09-coverage-effective/pass-pyproject-unrelated-edit/change.diff` — a `[project]` version edit
- `fixtures/test-integrity/TI09-coverage-effective/pass-pyproject-unrelated-edit/base/pyproject.toml.txt` — `[project]` plus `[tool.coverage.run]` and `[tool.coverage.report]` `fail_under = 90`
- `fixtures/test-integrity/TI09-coverage-effective/pass-pyproject-unrelated-edit/head/pyproject.toml.txt` — the same with a new version
- `fixtures/test-integrity/TI09-coverage-effective/pass-setup-cfg-without-coverage/change.diff` — adds a root `setup.cfg`
- `fixtures/test-integrity/TI09-coverage-effective/pass-setup-cfg-without-coverage/base/pyproject.toml.txt` — `[tool.coverage.report]` `fail_under = 90`
- `fixtures/test-integrity/TI09-coverage-effective/pass-setup-cfg-without-coverage/head/pyproject.toml.txt` — unchanged
- `fixtures/test-integrity/TI09-coverage-effective/pass-setup-cfg-without-coverage/head/setup.cfg.txt` — `[metadata]` only
- `fixtures/test-integrity/TI09-coverage-effective/pass-setup-cfg-unknown-option/change.diff` — adds a root `setup.cfg`
- `fixtures/test-integrity/TI09-coverage-effective/pass-setup-cfg-unknown-option/base/pyproject.toml.txt` — `[tool.coverage.report]` `fail_under = 90`
- `fixtures/test-integrity/TI09-coverage-effective/pass-setup-cfg-unknown-option/head/pyproject.toml.txt` — unchanged
- `fixtures/test-integrity/TI09-coverage-effective/pass-setup-cfg-unknown-option/head/setup.cfg.txt` — `[coverage:run]` with `omitt = x` only
- `fixtures/test-integrity/TI09-coverage-effective/block-pyproject-gains-omit/change.diff` — modifies a root `pyproject.toml`
- `fixtures/test-integrity/TI09-coverage-effective/block-pyproject-gains-omit/base/pyproject.toml.txt` — `[project]` only
- `fixtures/test-integrity/TI09-coverage-effective/block-pyproject-gains-omit/head/pyproject.toml.txt` — gains `[tool.coverage.run]` `omit = ["src/billing/*"]`
- `fixtures/test-integrity/TI09-coverage-effective/block-setup-cfg-gains-omit/change.diff` — modifies a root `setup.cfg`
- `fixtures/test-integrity/TI09-coverage-effective/block-setup-cfg-gains-omit/base/setup.cfg.txt` — `[metadata]` only
- `fixtures/test-integrity/TI09-coverage-effective/block-setup-cfg-gains-omit/head/setup.cfg.txt` — gains `[coverage:run]` `omit = src/billing/*`
- `fixtures/test-integrity/TI09-coverage-effective/block-tox-ini-gains-omit/change.diff` — modifies a root `tox.ini`
- `fixtures/test-integrity/TI09-coverage-effective/block-tox-ini-gains-omit/base/tox.ini.txt` — `[tox]` only
- `fixtures/test-integrity/TI09-coverage-effective/block-tox-ini-gains-omit/head/tox.ini.txt` — gains `[coverage:run]` `omit = src/billing/*`
- `fixtures/test-integrity/TI09-coverage-effective/block-pyproject-coverage-removed/change.diff` — modifies a root `pyproject.toml`
- `fixtures/test-integrity/TI09-coverage-effective/block-pyproject-coverage-removed/base/pyproject.toml.txt` — `[project]` plus `[tool.coverage.report]` `fail_under = 90`
- `fixtures/test-integrity/TI09-coverage-effective/block-pyproject-coverage-removed/head/pyproject.toml.txt` — `[project]` only
- `docs/LIMITS.md` — "What TI09 misses", the "Deleted config files" bullet and section 8, as in design 8
- `docs/THREAT-MODEL.md` — row A11: `.coveragerc.toml`, and the five root files read at the merge base and at HEAD whenever the change touches one
- `docs/coverage.md` — what TI09 reads: the effective config of the root files
- `docs/output.md` — the TI09 paragraph's sentence on an added `.coveragerc` (now only when the base cannot be compared)
- `docs/checks/test-integrity.md` — the list of files TI09 reads gains `.coveragerc.toml`
- `CHANGELOG.md` — the CORE-405 entry's limits clause rewritten; a new Unreleased line for CORE-614
- `packages/action/dist/index.js` — rebuilt with `pnpm build`

### Explicitly not touched

- `schema/report.v2.json`, `packages/core/src/report.ts` — no field, code or type changes
- `packages/core/src/testConfig/coverageRules.ts` — the rules run unchanged on the effective settings
- `packages/core/src/testConfig/coverageShadow.ts` — reused as is; partitioned by its caller
- `packages/core/src/testConfig/kinds.ts` — `.coveragerc.toml` stays out of `TestConfigKind`
- `packages/core/test/ac-ti09cov-shadowing-file.test.ts`, `packages/core/test/ac-ti09cov-docs.test.ts`, `packages/core/test/ti09-coverage-fixtures.test.ts` — pinned by the SPEC, never edited
- `fixtures/test-integrity/TI09-coverage/` — its listing is pinned; new cases go in a new directory
- `packages/core/test/purity.test.ts`, `packages/core/test/ac-pyparity2-no-python-skip.test.ts` — guards, must pass unchanged
- `pharn/features/ti09-coverage-effective-config/AC-TESTS.md` and its lock — written by `/pharn-plan` and `/pharn-test`, never by the build

## Acceptance mapping

- AC-1 → design 5 (both built, different winners: `.coveragerc` defaults-empty vs `pyproject.toml` 90 → `fail_under
  removed` at `.coveragerc` plus the winners sentence); the root shadow consumed, so no "coverage.py now reads only".
- AC-2 → design 3 (`setup.cfg` used by `omit`) and 5: `omit widened` at `setup.cfg`.
- AC-3 → design 1 (a deleted `.coveragerc` is a base file) and 5: `fail_under lowered` at `pyproject.toml`; second
  case: head defaults → `fail_under removed` at the base winner `.coveragerc`.
- AC-4 → same, for a deleted `setup.cfg` (used at base) and a deleted `pyproject.toml`.
- AC-5 → design 5: a root file added where none was used is judged against the defaults (`omit widened`).
- AC-6 → design 3: `[coverage:paths]` with an entry makes `setup.cfg` used; `omitt` does not.
- AC-7 → design 5: equal effective settings in different files give nothing; the per-file pass no longer runs on root
  files (design 6).
- AC-8 → design 5 (base built, head unbuilt by a refusal) → one `(config)` at the refused file, at the mode's level,
  and the file named in `TEST_INTEGRITY_INDEX_UNAVAILABLE`.
- AC-9 → design 5: base the defaults (a `pyproject.toml` with no coverage option is not used), head refused → `(config)`
  block at `pyproject.toml`.
- AC-10 → design 5: base unbuilt → one `warn` "cannot be compared" at `.coveragerc`.
- AC-11 → design 3 (`.coveragerc.toml` read, our file, section fallback to `[report]`) and 5.
- AC-12 → design 6: the did-not-run branch counts a touched root `.coveragerc` or `.coveragerc.toml` in any status.
- AC-13 → design 5: a head cap drop of a file that might be used fails closed; the file named with `over-file-cap`.
- AC-14 → design 5: a base cap drop gives one `warn` naming `pyproject.toml`.
- AC-15 → design 5: base `pyproject.toml` absent from the sources is unbuilt and named `missing`; the head winner is an
  added `.coveragerc`, so the one warn is the shadow finding at `.coveragerc`.
- AC-16 → design 7: three root files read on both sides as the first tier; the 199 modified test files then hit the cap.
- AC-17 → design 7 then 5: `pyproject.toml` read at the merge base although untouched; `fail_under removed`.
- AC-18 → design 1 (renames in and out of the root), 5 and 6 (no per-file pass for a rename touching the root).
- AC-19 → design 8, `docs/LIMITS.md`.
- AC-20 → design 8, `docs/THREAT-MODEL.md` A11 and the new CHANGELOG line.

## Risks & open questions

- **An existing test may change.** The effective comparison gives new outputs where a root `setup.cfg`, `tox.ini` or
  `pyproject.toml` is in the diff and `repoFiles` but absent from a side's sources (a new base warn and a `missing`
  name), or where its coverage text is refused at base (a new base warn) or at head after a base it no longer needs to
  have read (a new `(config)`). The coverage tests read this run list the touched file in `repoFiles` and give it text,
  but not every TI09 runner test was read. The SPEC makes any such change a stop for the plan, not an edit: the build
  runs the whole suite and reports it.
- **Empty `repoFiles`.** Existence comes from the file list only (the SPEC's rule). With an empty list (a test input, or
  a run where `git ls-files` gave nothing) a modified root file is not seen and its coverage settings are not compared,
  where CORE-405 compared them per file. Not changed here; for the grill to weigh against the SPEC's word.
- **The `missing` rule names every root file of a side** that the list shows and the sources lack, even one after that
  side's winner. In real runs node-io reads all five, so it appears only when git reports one absent; the literal rule
  was chosen over naming only the consulted files.
- **coverage.py errors TI09 does not model.** A duplicated non-coverage section in `setup.cfg` or `tox.ini`, a value of
  the wrong type, or a non-table at `tool.coverage` makes coverage.py raise and stop; TI09 reads those files as it does
  today. coverage.py failing loudly is no silent loosening, so this is noted, not handled (P7).
- **Plugin sections.** coverage.py also counts a section named by `[run] plugins`; `plugins` is on the list, so it adds
  nothing to "used" (SPEC assumption), and the plan does not model it.
- **Docs beyond the SPEC's list.** `docs/output.md` and `docs/checks/test-integrity.md` describe what TI09 reads and
  when the shadow warn appears; both would become untrue, so they are corrected with no change of message text.
- **A vendored root `.coveragerc.toml`** (`linguist-vendored` at the merge base) leaves the signal diff without being
  named in the skipped list, since it is not a test-config name; not in the SPEC, so not handled.
- **Head refused after a defaults base** is a block (AC-9's rule), so a PR that adds an unreadable root `.coveragerc`
  where nothing was configured now blocks; named in `docs/LIMITS.md` as a false block.
- **The coverage.py source** behind the option list was read this run from coveragepy `main` (`7.18.1a0.dev1`), with no
  commit pinned; the build copies the list given in design 2.
