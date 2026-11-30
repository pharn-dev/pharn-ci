---
spec_id: ti09-coverage-effective-config
spec_content_hash: bd9d825bc563e93a063b1ebf74315d674c4571c28ecc399a329873067bbe1cda
applied_lessons: none
---

## Approach

ADVISORY (model work). This is round 3 of the re-plan (`grill-round.mjs current` printed `round: 3`, `replan_from: "r2"`)
of CORE-614 (N1.9). TI09 builds coverage.py's effective settings from the five root coverage.py files on each side. It
then runs CORE-405's coverage.py rules on base-effective against head-effective, instead of file by file, whenever the
diff touches one of the five. Nested files keep CORE-405's per-file comparison. When one root file is touched, node-io
reads all five on both sides, before anything else.

This round keeps `PLAN.r2.md`'s design. It revises that design for the five round-2 findings, all triaged `replan`
(G2-1 to G2-5). The archived plan, findings and triage were read as data (P2). The SPEC is unchanged: the
`check-spec-approved.mjs` gate is GREEN on the same pin.

### What changed from round 2

- **G2-1 (did-not-run narrowed).** Round 2 read the SPEC's "reach … the did-not-run branch" literally, for every
  touched root coverage.py file. node-io marks the test sources unavailable in PR-number mode and for a compare-API diff
  (`gatherSources.ts` `baseAndHeadUnread`, read this run: `pr-number mode: the diff came from the GitHub API`, `the
  diff came from the GitHub compare API`). Under that reading, a dependency bump in a root `pyproject.toml` would newly
  fail in mode `block`. Now, when a side of the sources is unavailable, `notRun` is set only for three cases. The
  first is a dedicated candidate, as today. The second is a root coverage.py file that leaves the root: an entry
  `deleted`, or `renamed` away, whose `oldPath` is one of the five. The third is a root `.coveragerc.toml` that
  arrives: an entry `added`, or `renamed` in, whose `path` is `.coveragerc.toml`. A modified or added root `setup.cfg`,
  `tox.ini` or `pyproject.toml` keeps today's silent rule. The trigger is one pure function,
  `rootCoverageNotRunTrigger` (design 1). Design 6 uses it, and design 9's tests pin both sides of the line.
- **G2-2 (CHANGELOG).** The new Unreleased line also names the user-visible error. With the test sources unavailable
  (PR-number mode, a compare-API diff, no merge base), a deleted root coverage.py file or an added `.coveragerc.toml`
  now makes TI09 report that it did not run, an error in mode `block` (design 10).
- **G2-3 (the limit text).** Round 2 named a truncated GitHub tree in PR-number mode as the case where an unlisted root
  file hides a loosened setting. That cannot happen: in PR-number mode node-io reads no test sources, so TI09 compares
  no text there. The `docs/LIMITS.md` sentence now says what really happens. In PR-number mode and with a compare-API
  diff, TI09 compares no coverage.py text. It says it did not run for a dedicated config, a deleted root coverage.py
  file or an added `.coveragerc.toml`, and it is silent for a modified or added root `setup.cfg`, `tox.ini` or
  `pyproject.toml`. The unlisted-file limit is narrowed to where it can happen: test sources read while the file list
  lacks a root file the change touches (G2-4) (design 10, Risks).
- **G2-4 (the file list is the index).** The CLI runs `git ls-files` (`cli/src/main.ts:397`, read this run), which lists
  the index, while the sources come from HEAD. The action outside PR-number mode runs `git ls-files` of a fresh
  checkout, where the index is HEAD. Two local CLI cases follow, both named in `docs/LIMITS.md` and in Risks. First, a
  root `.coveragerc` that is staged but not committed enters the head list and, not being in the commit diff, the base
  list too. node-io drops it as `missing` on both sides (an absent object is `missing` in `planTestSourceReads`, read
  this run), so the base side is unbuilt at that file. The outcome is one `warn` that says the settings cannot be
  compared and names the file as `missing`, not a `(config)` block. The grill expected a block, but the base-unbuilt
  rule of design 5 comes first. A new test pins this outcome (design 9). Second, a staged `git rm setup.cfg` leaves out
  a file coverage.py reads at HEAD. It is not consulted, which is the unlisted-file limit, and the G1-2 test pins it.
- **G2-5 (the vendored skipped message).** A vendored root `.coveragerc` that the effective comparison reads, and blocks
  at, also gets `TEST_INTEGRITY_VENDORED_SKIPPED`, whose frozen text says `No test-integrity signal read` it
  (`report.ts:1113` `vendoredSkippedText`, read this run). The text stays (message texts are stable). The G1-1 test in
  design 9 asserts both messages as they are. `docs/LIMITS.md` says that the skipped message does not hold for a root
  coverage.py file the effective comparison consulted to decide which file coverage.py reads (design 10).

### Carried from rounds 1 and 2 (unchanged unless marked)

- **G1-1 (vendored root files).** `detectTI09` takes the whole parsed diff as a fifth argument (`existenceDiff`), used
  only for `rootCoverageFilesBySide`. `check.ts` passes `parsedDiff`, the same array the CLI and the action hand to
  `gatherSources()`. The trigger, the did-not-run branch and the per-file skip keep reading `signalDiff`. The agreement
  is ADVISORY, backed by a test (design 9) and named in `docs/LIMITS.md`.
- **G1-2 (a touched root file missing from the file list).** The SPEC's file-existence constraint is kept word for
  word. A root file the diff touches but `repoFiles` does not list is not consulted. This is a named limit, pinned by
  a test. Its production exposure is corrected by G2-3 and G2-4 above.
- **G1-3 (did-not-run for the root files).** Narrowed by G2-1 above.
- **G1-4 (wording).** The frozen `TEST_INTEGRITY_INDEX_UNAVAILABLE` sentence stays. `docs/output.md` and
  `docs/LIMITS.md` each say that the list can name a root coverage.py file the change did not touch.
- **G1-5 (one `(config)` per path).** An effective finding of kind `head-lost` or `base-warn` is dropped when the
  test-runner loop already gave a `(config)` finding at that path.
- **G1-6 (branch tests).** Two build-owned tests: base and head both unbuilt, and the base `warn` at the base stop file.

### Live state, read this run

- `packages/core/src/signals/ti09.ts` (219 lines): `detectTI09(diff, sources, mode, repoFiles)`. The shadow warning
  (`coverageConfigShadowed`) is computed first and returned on every path. An empty candidate list returns early (line
  135). When a side is unavailable, `notRun` is set only when a candidate is dedicated (lines 137-144). Otherwise the
  result is silent. In the loop, a shared candidate missing from a side's list is skipped by both passes (line 158).
  The coverage pass adds its head `(config)` only when no `(config)` finding is already at that path (line 202).
  `SideLookup`, `lookupOf`, `sideText`, `lostAtHead` and `signalOf` are private.
- `packages/node-io/src/gatherSources.ts`: `baseAndHeadUnread` returns a reason in PR-number mode, for a `{ text }` diff
  (compare API), for an unavailable diff and without revisions. `gatherTestSources` then returns
  `unavailableTestSources(…)`. Otherwise it calls `readTestSources(deps, { revisions, diff: diff.parsed })` without
  `repoFiles`.
- `packages/node-io/src/testSources.ts` (101 lines): `readTestSources` runs one `cat-file --batch-check` per side and
  plans the modified test files first (`modifiedTestSourcePaths`). It passes a single priority set to
  `planTestSourceReads`. A given `select` keeps its order.
- `packages/core/src/testSources.ts` `planTestSourceReads(paths, objects, limits, first?)`: an object that is absent or
  not a blob is dropped `missing`, and the caps are `too-large`, `over-file-cap` and `over-total-cap`.
  `MAX_TEST_SOURCE_FILES = 200`.
- `packages/cli/src/main.ts:397`: `git ls-files -z --full-name -- :/`, the index. The diff is of commits only
  (`base...HEAD`, the comment at line 307).
- `packages/action/src/run.ts` `trackedFiles`: `git ls-files -z` of the checkout, or the GitHub tree of the PR head in
  PR-number mode, which can be truncated (a warning is logged). `getDiff` falls back to the compare API (`{ text }`,
  checkout `unknown`) for a base that does not resolve locally.
- `packages/core/src/signals/vendoredFiles.ts` `splitVendoredFiles`: a vendored entry selected by name (a test-config
  name included) is named in `skipped`. `report.ts:1113` `vendoredSkippedText`: `No test-integrity signal read …`.
- `packages/core/src/check.ts`: `detectTI09(signalDiff, input.testSources, comparedMode, input.repoFiles)` is its only
  caller. `signalDiff` comes from `splitVendoredFiles`.
- `report.ts:1024`: `TI09 could not read these touched test-config files, …`.
- `testConfig/kinds.ts`: `.coveragerc.toml` is no `TestConfigKind`. `testSources.ts` `TEST_CONFIG_NAMES` does not hold
  it. `readCoverageIni.ts` (`MAX_COVERAGE_ENTRY_CHARS = 1024`) and `readCoverageToml.ts` are as `PLAN.r2.md` described.
- The tests that must stay are those `PLAN.r2.md` listed (`ac-ti09y-unreadable.test.ts`, the `TI09-coverage`, `ti09y`
  and `pyparity2` fixture tests, every `ac-ti09cov-*` test). `ti09-coverage-pass.test.ts:197` is the existing
  did-not-run case: an added `.coveragerc`, which is dedicated, so it is unchanged by G2-1.
- `pharn/features/ti09-coverage-effective-config/AC-TESTS.md` (written in round 1) maps all 20 ACs. No round-2
  finding touches the mapping (AC-12 names only a deleted `.coveragerc` and an added `.coveragerc.toml`, both inside
  the narrowed trigger), so it is kept and re-checked.
- `pharn/memory-bank/lessons-learned.md`: `check-lessons-index.mjs --verdict` printed `NO_CANON`.

### Design

**1. One list of root files and their existence per side, in `packages/core/src/testConfig/rootCoverage.ts` (new).**

- `ROOT_COVERAGE_FILES = [".coveragerc", ".coveragerc.toml", "setup.cfg", "tox.ini", "pyproject.toml"] as const`
  (coverage.py's order) and `type RootCoverageFile`. `isRootCoverageFile(path)` is exact membership (a path with no
  `/`).
- `touchesRootCoverage(diff)`: true when some entry's `path` or `oldPath` is a root coverage file, in any status.
- `rootCoverageNotRunTrigger(diff)` (new this round, G2-1): true when some entry is `deleted` or `renamed` with an
  `oldPath` that is a root coverage file and differs from its `path`, or is `added` or `renamed` with the `path`
  `.coveragerc.toml`. The doc comment says why the line is drawn there. These are the SPEC's "a deleted root
  `.coveragerc`, a deleted root `setup.cfg`, `tox.ini` or `pyproject.toml`, and an added `.coveragerc.toml`". A rename
  away from the root is read as a deletion at the root path, and a rename to `.coveragerc.toml` as its addition. A
  modified or added shared root file is not a trigger, so a dependency bump in a root `pyproject.toml` stays silent
  where node-io reads no sources. It uses no regex.
- `rootCoverageFilesBySide(diff, repoFiles): { base: RootCoverageFile[]; head: RootCoverageFile[] } | null`: null when
  the diff touches no root file. Head is the root coverage files in `repoFiles`. Base is the head list, minus each
  `path` of an `added` or `renamed` entry, plus each `oldPath` of a `deleted` or `renamed` entry that is a root
  coverage file. Both lists are in coverage.py's order. The function is pure and linear, with no regex.
- A doc comment says three things. The function reads only root coverage entries and `repoFiles`. `repoFiles` is the
  caller's tracked-file list (the CLI lists the index, so staged changes enter it; G2-4). TI09 and the source selection
  must call it with the same whole parsed diff and the same `repoFiles` to agree. This is ADVISORY: nothing on the
  floor checks the callers, and the test in design 9 does.

**2. coverage.py's option list, in `packages/core/src/testConfig/coverageOptions.ts` (new).** It is a
`ReadonlyMap<string, ReadonlySet<string>>` copied from the `where` column (section:option) of coverage.py 7.18.1a0's
`CONFIG_FILE_OPTIONS`. A comment names the source and the version:

- `run`: `branch`, `command_line`, `concurrency`, `context`, `core`, `cover_pylib`, `data_file`, `debug`, `debug_file`,
  `disable_warnings`, `dynamic_context`, `parallel`, `patch`, `plugins`, `relative_files`, `include`, `omit`,
  `sigterm`, `source`, `source_pkgs`, `source_dirs`, `timid`, `_crash` (23)
- `report`: `exclude_lines`, `exclude_also`, `fail_under`, `format`, `ignore_errors`, `include_namespace_packages`,
  `partial_branches_always`, `partial_branches`, `partial_also`, `precision`, `contexts`, `include`, `omit`,
  `show_missing`, `skip_covered`, `skip_empty`, `sort` (17)
- `html`: `extra_css`, `directory`, `skip_covered`, `skip_empty`, `title`, `show_contexts` (6)
- `xml`: `output`, `package_depth` (2)
- `json`: `output`, `pretty_print`, `show_contexts` (3)
- `lcov`: `output`, `line_checksums` (2)

It also holds the constant section name `paths`. The list is used for membership only (P5): no classification decides
"used".

**3. The readers report whether a file sets anything, beside the settings.**

- `readCoverageIni(text, flavor)` returns `{ settings, setsAny }`. `setsAny` is true in two cases. The first is a
  section on the option list where `chosen(sections, section, flavor)` exists and it or `[DEFAULT]` holds one of that
  section's options. The second is a `chosen(sections, "paths", flavor)` that exists and holds at least one option in
  itself or in `[DEFAULT]` (configparser's `options()` includes the defaults). Option names are already folded to
  lower case. The refusals are unchanged.
- `readCoverageToml(text, flavor: "pyproject" | "coveragerc-toml")` returns `{ settings, setsAny }`.
  - `pyproject`: as today, plus `setsAny` over the real (not implicit) tables `tool.coverage.<section>`. A table key
    named in that section's list counts, and so does any key in `tool.coverage.paths`.
  - `coveragerc-toml`: each section is chosen by key presence, as coverage.py's `_get_section` does. It is
    `tool.coverage.<name>` when that key path exists (an implicit table included), else the top-level `<name>`. A
    chosen value that is not a table reads as absent. `run` and `report` are built from the chosen tables the way
    `pyproject` builds them, and `setsAny` is computed as above.
  - TOML keys are not folded.
- `readCoverage.ts` gains `CoverageFileKind = CoverageKind | "coveragerc-toml"` and `readCoverageFile(kind, text):
  { settings: CoverageSettings; setsAny: boolean } | { refused: string }`. `readCoverageConfig(kind, text)` keeps its
  signature and its `{ settings } | { refused }` result, so every existing caller and reader test is unchanged.
  `CoverageSettings` gains no field.

**4. The shared TI09 module, `packages/core/src/signals/ti09Shared.ts` (new).**

- `UnreadConfigFile`, `SideLookup`, `lookupOf`, `sideText`, `lostAtHead` and `signalOf` move here from `ti09.ts`. Their
  behaviour is unchanged.
- The `UnreadConfigFile` doc comment changes from "A touched test-config file that was not read" to "a test-config
  file TI09 could not read": a touched one, or a root coverage.py file it consulted for the effective settings.
- `ti09.ts` and the effective-config module both import the shared module. The effective module imports nothing from
  `ti09.ts`, and `ti09.ts` only calls `compareRootCoverage`, so there is no cycle.
- `ti09.ts` re-exports `UnreadConfigFile` and `TI09Result`, so no import path changes.

**5. The effective comparison, in `packages/core/src/signals/ti09Effective.ts` (new).**
`compareRootCoverage(sides, base: SideLookup, head: SideLookup, mode, rootShadow)` takes the non-null result of
`rootCoverageFilesBySide` and returns `{ findings: EffectiveFinding[]; unavailable: UnreadConfigFile[] }`, where
`EffectiveFinding = RuleFinding & { path: string; kind: "rule" | "head-lost" | "base-warn" }`. This design is unchanged
from round 2.

- **Scan one side** over its root files in coverage.py's order. Each file has four outcomes.
  - No text in the side's sources: `sideText` gives a drop reason, or `missing`. The scan stops, and the side is
    **unbuilt** at that file with that reason.
  - The reader refuses the text: the scan stops, unbuilt, with the refusal code. The reader is `readCoverageFile`, with
    the kind of the name: `.coveragerc` → `coveragerc`, `.coveragerc.toml` → `coveragerc-toml`, `setup.cfg` →
    `setup-cfg`, `tox.ini` → `tox-ini`, `pyproject.toml` → `pyproject`.
  - The file is read and is `.coveragerc` or `.coveragerc.toml` (coverage.py's own file), or it is read and `setsAny`
    is true: it is the **winner**, with its settings.
  - The file is read and is not used: the scan goes on to the next file.

  When no file is left, the winner is **the defaults**: `{ run: null, report: null }`, with no path. There are at most
  five reads per side, each linear under the existing caps.
- **unavailable** lists two kinds of file, with the first reason per path, base before head. The first kind is every
  root file the side's list shows whose text the side's sources lack, with its drop reason or `missing` (applied to
  all five files on that side). The second is every file the scan read and refused, with the refusal code.
- **Base unbuilt** gives exactly one finding, of kind `base-warn`, and nothing else from this comparison. This holds
  whatever the head is: built, the defaults, or unbuilt too (then no `(config)`).
  - The warn is the root shadow finding, unchanged (CORE-405's wording, naming its siblings), when three things hold:
    the base stop file has no text (missing or dropped), the head winner is a root `.coveragerc` or
    `.coveragerc.toml` that the diff added, and `rootShadow` holds a finding at that path.
  - Otherwise it is a new `warn` with line null, at the head winner's path, or at the base stop file when the head has
    no used root file (the head is the defaults or unbuilt). The detail is `(config) cannot be compared: coverage.py's
    settings at base are not known, because <file> could not be read at base (<reason>).` Only fixed file names and
    reason codes reach it.
- **Base built, head unbuilt** gives exactly one finding, of kind `head-lost`, at the head stop file:
  `lostAtHead(mode, "could not be read")` (the existing `(config) could no longer be compared at head` wording), at
  the mode's severity. This holds when the base is the defaults (AC-9), and for any head drop reason, `over-file-cap`
  and `over-total-cap` included (AC-13).
- **Both built** runs `evaluateCoverageRules(baseSettings, headSettings, mode)`, and each finding is of kind `rule`.
  - The base is never null here (the defaults are empty settings), so a root file new at head is judged against the
    defaults.
  - Each finding goes at the head winner's path, or at the base winner's path when the head is the defaults. When both
    sides are the defaults, the rules find nothing.
  - The rules' `line` is the head line of the option, as today.
  - **Same winner** (the same file name on both sides): the findings are exactly CORE-405's.
  - **Different winners**: each detail becomes `cutDetail(<rule detail> + " " + <winners>)`, where `<winners>` is
    `coverage.py reads <head> at head and read <base> at base.` A defaults side reads `no config file (its
    defaults)`. The longest rule detail is about 187 code units, and the sentence about 90, under the cap of 300, so
    the names survive the cut.
- **Root shadows** are consumed here. A comment on `compareRootCoverage` and on the partition in `ti09.ts` states the
  contract. The caller passes only the root shadow findings, and the function either returns one of them as the
  base-side warn or drops it. The nested ones never reach it, and `ti09.ts` returns them unchanged. No shadow is lost
  or doubled. There is at most one `head-lost` and at most one `base-warn` per comparison, and never both, by
  construction.

**6. `ti09.ts`.**

- Signature: `detectTI09(diff, sources, mode, repoFiles, existenceDiff: readonly DiffFile[] = diff)`. `diff` is the
  signal diff. `existenceDiff` is the whole parsed diff, read only by `rootCoverageFilesBySide` (G1-1). The default of
  `diff` keeps every direct caller's result.
- `coverageConfigShadowed(diff, repoFiles)` is partitioned once. `rootShadow` holds the findings whose path is a root
  coverage file, and `nestedShadow` holds the rest.
- `const sides = touchesRootCoverage(diff) ? rootCoverageFilesBySide(existenceDiff, repoFiles) : null`.
  `existenceDiff` holds every entry of `diff`, so `sides` is non-null whenever the signal diff touches a root file.
- The early return: `candidates.length === 0 && sides === null` returns `{ signals: all shadows, unavailable: [],
  notRun: null }`, as today.
- **The did-not-run branch (narrowed this round, G2-1).** When a side of the sources is unavailable, `notRun` is set
  when a candidate is dedicated, as today, **or** `rootCoverageNotRunTrigger(diff)` holds on the signal diff.
  Otherwise the result is `{ signals: all shadows, unavailable: [], notRun: null }`, which is today's silent result.
  So a deleted root `.coveragerc`, `setup.cfg`, `tox.ini` or `pyproject.toml`, a rename of one away from the root, and
  an added `.coveragerc.toml` give the did-not-run sentence. A modified or added root `setup.cfg`, `tox.ini` or
  `pyproject.toml`, and every nested shared file, stay silent. All shadows (root and nested) are returned on that path,
  unchanged (the existing G2-5 test keeps its single message).
- The per-candidate loop is unchanged for the test-runner pass. The per-file coverage pass is skipped for a candidate
  whose `path` or `oldPath` is a root coverage file, a rename into or out of the root included (AC-18). Nested
  candidates keep the per-file pass.
- After the loop, when `sides !== null`, the function calls `compareRootCoverage(sides, …, rootShadow)`. Its
  unavailable entries join the map, with the first reason per path and the loop's first. **De-duplication (G1-5):** an
  effective finding of kind `head-lost` or `base-warn` is dropped when the loop already gave a finding starting with
  `(config)` at that path. `rule` findings are kept. So a path holds at most one `(config)`, from either pass.
- The signals come in this order: the loop's, then the kept effective findings, then `nestedShadow`.
- The doc comment is rewritten. It says that the coverage pass for the five root files is the effective comparison,
  covering: the order, "used", the defaults, the fail-closed head, the base warn, the winners in the detail, existence
  from the whole diff and `repoFiles`, and that a root file the list does not show is not consulted. Nested files are
  compared per file, as before. The did-not-run trigger is a dedicated candidate, a root coverage.py file that leaves
  the root, or an arriving `.coveragerc.toml`. The sentence "A `package.json`, `pyproject.toml`, `setup.cfg` or
  `tox.ini` in neither list of a side is skipped without a word" is replaced. Such a file is skipped by the
  test-runner pass, while a root coverage.py file the tracked files list on a side, but absent from that side's
  sources, is unread and named `missing` in `TEST_INTEGRITY_INDEX_UNAVAILABLE`.

**7. `check.ts`.**

- The call becomes `detectTI09(signalDiff, input.testSources, comparedMode, input.repoFiles, parsedDiff)`, with a
  one-line comment: the root coverage.py files' existence per side is read from the whole diff, as node-io selects
  them, so a vendored root file still counts for which file coverage.py reads.
- The TI09 lines of the `testSources` doc comment are updated.
- `parsedDiff` is non-null inside that branch, since `signalDiff !== null` implies it.

**8. Reading the root files first, in core `testSources.ts` and node-io.**

- `selectTestSourcePaths(diff, repoFiles?)`: with `repoFiles` given and `rootCoverageFilesBySide` non-null, the base
  and head lists are added to the selection (still de-duplicated and sorted by code unit). Without `repoFiles` the
  result is today's, so every existing caller and test is unchanged. A root `.coveragerc.toml` enters only through
  this rule. It stays out of `TEST_CONFIG_NAMES`, so a nested `.coveragerc.toml` is still not read.
- `planTestSourceReads(paths, objects, limits, first?)`: `first` also accepts an array of sets, taken as tiers in
  order, each tier in code-unit order, then the rest. A single set behaves exactly as today.
- node-io `readTestSources` gains `ReadTestSourcesOptions.repoFiles?`.
  - The default selection is `selectTestSourcePaths(diff, repoFiles)`.
  - The plan's tiers per side are `[root coverage files of that side, modified test files of that side]`, so the
    200-file and total caps reach a root file only after the other root files (AC-16).
  - A given `select` (P13, dependencies) is unchanged.
- `gatherSources.ts` `gatherTestSources` passes `repoFiles: options.repoFiles` and the same `diff.parsed` it passes
  today, which is the array `check()` reads as `parsedDiff`.
- The git reads are the same `git cat-file` reads, and there is no new network call.

**9. Build-owned tests for the round-1 and round-2 findings.** They go in `ti09-coverage-effective.test.ts`. Each report
is validated with `expectValidReport`, inputs are inline, and message codes are compared as strings.

- **G1-1 and G2-5, a vendored root file.**
  - Input: `baseGitattributes` `.coveragerc linguist-vendored`, and a diff that adds an empty root `.coveragerc` and
    changes a `[project]` field of a tracked root `pyproject.toml` (`fail_under = 90` on both sides). `repoFiles` holds
    both. The sources hold what node-io would read: the base `pyproject.toml`, and the head `.coveragerc` and
    `pyproject.toml`.
  - Expect one block TI09 at `.coveragerc` with `fail_under removed`, and no `TEST_INTEGRITY_INDEX_UNAVAILABLE` naming
    `.coveragerc`.
  - Expect also (G2-5) a `TEST_INTEGRITY_VENDORED_SKIPPED` message whose text, unchanged, contains `No test-integrity
    signal read` and `.coveragerc`. A comment says that the two messages disagree, and that `docs/LIMITS.md` names it.
  - Beside it, `selectTestSourcePaths(diff, repoFiles)` on the whole parsed diff gives exactly those base and head root
    files, so core consults what node-io reads.
  - A second case: a diff that touches only the vendored `.coveragerc` gives no effective comparison (it is exempt, as
    today).
- **G1-2, a touched root file the list does not show (the named limit; a staged `git rm` locally, G2-4).** A modified
  root `pyproject.toml` lowers `fail_under` from 90 to 60, with both texts in the sources and `repoFiles`
  `["src/cart.ts"]`. Expect no TI09 signal. The test title and a comment say it pins the limit `docs/LIMITS.md` names.
- **G2-4, a staged but uncommitted root file.**
  - Input: `repoFiles` holds `.coveragerc` and `pyproject.toml`. The diff modifies only `pyproject.toml`, with
    `fail_under = 90` on both sides. The sources hold `pyproject.toml` on both sides and drop `.coveragerc` as
    `missing` on both, which is what node-io gives for an object absent at the merge base and at HEAD.
  - Expect exactly one TI09 signal: a `warn` at `.coveragerc` whose detail contains `cannot be compared`. Expect none
    starting `(config) could no longer`, and a `TEST_INTEGRITY_INDEX_UNAVAILABLE` naming `.coveragerc` with `missing`.
  - Run in mode `block`, and expect the verdict not to be `fail` from TI09.
  - The test title says it pins the CLI's staged-file case that `docs/LIMITS.md` names.
- **G1-3 and G2-1, did-not-run.** The base is `{ unavailable: "no merge base" }` throughout.
  - These give one `TEST_INTEGRITY_INDEX_UNAVAILABLE` of level `error` containing `TI09 did not run:`: a diff that only
    deletes a root `setup.cfg` holding `[coverage:report]` `fail_under = 90`, and a diff that only renames a root
    `pyproject.toml` to `pkg/pyproject.toml`.
  - These give no `TI09 did not run:` text and no TI09 signal (today's silent rule kept): a diff that only modifies a
    root `pyproject.toml` (a dependency bump under `[project]`), one that only modifies a root `tox.ini`, one that only
    adds a root `setup.cfg`, and one that only modifies a nested `pkg/setup.cfg`.
  - Beside them, unit cases of `rootCoverageNotRunTrigger` cover every status: added, modified, deleted, renamed in,
    renamed away, and renamed between two root names, for each of the five names and for a nested path.
- **G1-5, one `(config)` per path.**
  - Input: a modified root `pyproject.toml`. Its base holds `[tool.pytest.ini_options]` `testpaths = ["tests"]` and
    `[tool.coverage.run]` with an `omit` entry over the coverage reader's bound, so the coverage reader refuses it
    `too-large` and the pytest reader reads it. Its head is invalid TOML.
  - Expect exactly one TI09 at `pyproject.toml`, severity `block`, detail starting `(config) could no longer be
    compared at head`, and no TI09 detail containing `cannot be compared:`.
  - Before relying on the input, the build confirms that the coverage reader refuses the base and the pytest reader
    reads it.
- **G1-6, both sides unbuilt.** A modified root `.coveragerc` whose base and head each hold `[run]` twice. Expect
  exactly one TI09, severity `warn`, at `.coveragerc`, detail containing `cannot be compared`, and none starting
  `(config) could no longer`.
- **G1-6, the base warn at the base stop file.**
  - A root `.coveragerc` whose base holds `[run]` twice, deleted by the diff, with no other root file. Expect exactly
    one `warn` TI09 at `.coveragerc`, containing `cannot be compared`.
  - A root `setup.cfg` whose base copy is dropped `over-total-cap`, deleted by the diff, with no other root file.
    Expect one `warn` at `setup.cfg`, naming `setup.cfg`.

**10. Docs.**

`docs/LIMITS.md`, "What TI09 misses":

- The intro names `.coveragerc.toml` and the effective comparison.
- The bullets this feature makes untrue are rewritten: "`.coveragerc.toml` is not read", "A renamed `.coveragerc` is
  compared as if it stayed in place", the moved-settings false block, "A deleted file is never read" and "CORE-614
  tracks…". Every phrase `ac-ti09cov-docs.test.ts` pins is kept, and each stays true:
  - settings moved between root files compare equal
  - an `omit` moved between `[run]` and `[report]` is still a false block
  - `.coveragerc`, and every root file, fails closed at head
  - a deleted `.coveragerc` and the other root files are read at the merge base
- New lines:
  - `COVERAGE_RCFILE` and `--cov-config` are not read.
  - Nested coverage.py files are compared file by file.
  - A side with no used root file is coverage.py's defaults.
  - "Used" is coverage.py 7.18.1a0's `CONFIG_FILE_OPTIONS` plus `[paths]`, read as `7.18.1a0.dev1` from coveragepy
    `main`, no commit was pinned.
  - A head the readers refuse after a base built from the defaults is a false block.
  - A root file absent from a side's sources is named `missing`, so the `TEST_INTEGRITY_INDEX_UNAVAILABLE` list can
    name a root file the change did not touch (G1-4).
  - **(rewritten, G2-3 and G2-4)** A root coverage.py file the tracked-file list does not show is not consulted, even
    when the change touches it. The CLI lists the index (`git ls-files`), so a root file removed with a staged
    `git rm` but still committed is not consulted. A root file staged but not committed is read as `missing` on both
    sides, and gives one `warn` that the settings cannot be compared.
  - **(new, G2-3)** In the action's PR-number mode and with a compare-API diff, no test or config text is read, so
    TI09 compares no coverage.py setting there. It says it did not run when the change touches a dedicated config,
    deletes a root coverage.py file (or renames it away) or adds a `.coveragerc.toml`. It is silent for a modified or
    added root `setup.cfg`, `tox.ini` or `pyproject.toml`.
  - A vendored root coverage.py file is exempt, like every vendored file, when it is the only root file touched. It
    still counts for which file coverage.py reads when another root file is touched (G1-1). **(new, G2-5)** In that
    case the `TEST_INTEGRITY_VENDORED_SKIPPED` message, whose text says no signal read the file, does not hold for it:
    the effective comparison consulted it.
- The "Deleted config files" bullet names the five root files as read at the merge base when deleted.
- Section 8 names the five root files as read first, on both sides, when one is touched. They are read before the
  modified test files, so `over-file-cap` reaches them last.

Other docs:

- `docs/THREAT-MODEL.md` row A11 adds `.coveragerc.toml`, and says that the five root files are read at the merge base
  and at HEAD whenever the change touches one of them.
- `docs/coverage.md` is corrected.
- `docs/output.md` is corrected: the TI09 paragraph's shadow sentence, and one sentence that the unreadable list can
  name an untouched root coverage.py file.
- `docs/checks/test-integrity.md` is corrected: the list of files TI09 reads, and the did-not-run trigger for the root
  files.

`CHANGELOG.md`:

- The CORE-405 Unreleased entry's limits clause is rewritten around its pinned phrases.
- A new Unreleased line names TI09, coverage.py's effective config, `CONFIG_FILE_OPTIONS`, `COVERAGE_RCFILE` and the
  root files read at the merge base.
- **(G2-2)** The new line also says that, with the test sources unavailable (the action's PR-number mode, a
  compare-API diff, no merge base), a deleted root coverage.py file or an added `.coveragerc.toml` now makes TI09
  report that it did not run, an error in mode `block`.

### What the plan keeps (SPEC Constraints, restated)

- **Must not trigger**, each with a fixture and a test. The test is build-owned `ti09-coverage-effective-fixtures.test.ts`
  over `fixtures/test-integrity/TI09-coverage-effective/`. The cases:
  - an unrelated `[project]` edit of a root `pyproject.toml` that holds coverage settings
  - a root `setup.cfg` with no coverage section, added beside a root `pyproject.toml` with coverage settings
  - a root `setup.cfg` whose only coverage option is `omitt = x`, added beside a root `pyproject.toml` with
    `fail_under = 90`
  - every passing case of `TI09-coverage` (its own test, unchanged)
- **Must trigger and already does**, each with a fixture and a test:
  - a modified root `pyproject.toml`, `setup.cfg` and `tox.ini`, each with no coverage settings at base, that gains a
    non-excused `omit` (block; the base side is the defaults)
  - a modified root `pyproject.toml` with `fail_under = 90` at base whose coverage tables are removed at head (block;
    the head side is the defaults)
- **Existing tests stay unchanged**, except the two renamed-file tests of `ti09-coverage-pass.test.ts`. The first
  changes to AC-18's block at `.coveragerc`, and the second to one `warn` "cannot be compared" naming `pyproject.toml`.
  Neither is deleted or skipped, and the PR description says why. Any other existing test that changes is a stop, not
  an edit.
- There is at most one `(config)` per path from either pass, and at most one base-side `warn` per comparison (designs
  5 and 6).
- No new signal id, message code, report field or schema change. Message texts and fix hints are unchanged, and core
  stays pure.
- Every report in a new test is validated with `expectValidReport`. No test text has `if (` followed by `python`.
- Every touched line is under 400 characters. A BOM or bidi character is written as an escape.
- The full `pnpm lint` and `pnpm test` run before the lock, and `pnpm build` rebuilds `packages/action/dist/index.js`.

## Applied lessons

- none: `check-lessons-index.mjs --verdict` printed `NO_CANON`. The project has no promoted lessons in
  `pharn/memory-bank/lessons-learned.md` yet, so there is nothing to apply.

## Steps

- Write `testConfig/rootCoverage.ts` (design 1, `rootCoverageNotRunTrigger` included) and `testConfig/coverageOptions.ts`
  (design 2).
- Extend `readCoverageIni.ts` and `readCoverageToml.ts` with `setsAny` and the `coveragerc-toml` flavor (design 3). Add
  `CoverageFileKind` and `readCoverageFile` to `readCoverage.ts`, keeping `readCoverageConfig`'s result shape.
- Move `UnreadConfigFile`, `SideLookup`, `lookupOf`, `sideText`, `lostAtHead` and `signalOf` into
  `signals/ti09Shared.ts`, correcting the `UnreadConfigFile` comment (design 4). Import them in `ti09.ts`.
- Write `signals/ti09Effective.ts` (design 5) and wire it into `ti09.ts` (design 6). This covers the `existenceDiff`
  argument, the shadow partition and its comment, the narrowed did-not-run trigger, the per-file skip for root files,
  the kind-based de-duplication and the rewritten doc comment.
- Pass `parsedDiff` to `detectTI09` in `check.ts`, and update its TI09 doc lines (design 7).
- Extend `selectTestSourcePaths` and `planTestSourceReads` in `testSources.ts`. Export `rootCoverageFilesBySide` and
  `isRootCoverageFile` from `packages/core/src/index.ts`. Pass `repoFiles` and the tiers in node-io `testSources.ts`
  and `gatherSources.ts` (design 8).
- Change the two "a renamed .coveragerc (a named limit)" tests of `ti09-coverage-pass.test.ts` to the outcomes above.
  The describe title drops "(a named limit)", and a comment says why.
- Write the fixtures and `ti09-coverage-effective-fixtures.test.ts`.
  - It is a table of cases, each run in mode `block` and in mode `warn`, with `repoFiles` set to `src/cart.ts` plus the
    head paths, and the base and head texts as the sources.
  - A `pass-*` case gives no TI09 and no `TEST_INTEGRITY_INDEX_UNAVAILABLE` naming a head file.
  - A `block-*` case gives exactly one TI09 at the named path, with the mode's severity and a detail containing the
    named rule text.
- Write `ti09-coverage-effective.test.ts`, with these cases:
  - `setsAny` for each flavor: an option on the list, a misspelt one, `[paths]` with and without entries, an empty
    `[coverage:paths]`, `[DEFAULT]` reaching an existing section and not a missing one, `[coverage:html] directory`,
    and TOML keys not folded
  - the `.coveragerc.toml` section choice: `[tool.coverage.report]` over `[report]`, and an implicit
    `tool.coverage.run` winning over `[run]`
  - `rootCoverageFilesBySide`: modified, added, deleted, renamed in and out, nested paths ignored, and null when no
    root file is touched
  - `rootCoverageNotRunTrigger`, for every status
  - the `planTestSourceReads` tiers: a root file kept while 200 modified test files fill the cap, and a single set
    unchanged
  - `selectTestSourcePaths` with and without `repoFiles`
  - through `check()`: the same winner keeps CORE-405's detail byte for byte, and different winners append the
    sentence
  - a nested `pkg/.coveragerc` and `pkg/setup.cfg` keep the per-file comparison and the nested shadow warn
  - a modified root `pyproject.toml` in neither source list gives the base warn and names it `missing`
  - every case of design 9: G1-1 with G2-5, G1-2, G2-4, G1-3 with G2-1, G1-5 and G1-6
- Write the docs and the CHANGELOG (design 10), keeping every pinned phrase of `ac-ti09cov-docs.test.ts`.
- Run `pnpm format` on the touched files one by one, then `pnpm lint` and the whole `pnpm test`. Then run
  `pnpm build` and commit `packages/action/dist/index.js`.

## Files

- `packages/core/src/testConfig/rootCoverage.ts` — new: the five root coverage.py file names in coverage.py's order, `isRootCoverageFile`, `touchesRootCoverage`, `rootCoverageNotRunTrigger` (a root file leaving the root, or a `.coveragerc.toml` arriving), `rootCoverageFilesBySide(diff, repoFiles)`
- `packages/core/src/testConfig/coverageOptions.ts` — new: coverage.py 7.18.1a0's `CONFIG_FILE_OPTIONS` names by section and the `paths` section name
- `packages/core/src/testConfig/readCoverage.ts` — `CoverageFileKind`, `readCoverageFile` with `setsAny`; `readCoverageConfig` unchanged in shape
- `packages/core/src/testConfig/readCoverageIni.ts` — `setsAny` over the option list, `[paths]` and `[DEFAULT]`
- `packages/core/src/testConfig/readCoverageToml.ts` — `setsAny`; the `coveragerc-toml` flavor with coverage.py's section fallback
- `packages/core/src/signals/ti09Shared.ts` — new: `UnreadConfigFile` (comment corrected), `SideLookup`, `lookupOf`, `sideText`, `lostAtHead`, `signalOf`, shared by both TI09 modules
- `packages/core/src/signals/ti09Effective.ts` — new: the effective coverage.py comparison of the root files, findings tagged by kind
- `packages/core/src/signals/ti09.ts` — `existenceDiff` argument, shadow partition, did-not-run for a dedicated candidate or `rootCoverageNotRunTrigger`, per-file coverage pass skipped for root files, the effective comparison wired in, kind-based `(config)` de-duplication, doc comment
- `packages/core/src/check.ts` — passes `parsedDiff` to `detectTI09` as the existence diff; the TI09 lines of the `testSources` doc comment
- `packages/core/src/testSources.ts` — `selectTestSourcePaths(diff, repoFiles?)` adds the root coverage files; `planTestSourceReads` takes priority tiers
- `packages/core/src/index.ts` — exports `rootCoverageFilesBySide` and `isRootCoverageFile`
- `packages/node-io/src/testSources.ts` — `repoFiles` option; root coverage files planned before the modified test files
- `packages/node-io/src/gatherSources.ts` — passes `repoFiles` to `readTestSources`
- `packages/core/test/ti09-coverage-pass.test.ts` — the two renamed-`.coveragerc` tests changed to the SPEC's outcomes (the named exception)
- `packages/core/test/ti09-coverage-effective.test.ts` — new: readers' `setsAny`, section fallback, existence per side, the did-not-run trigger, tiers, selection, winners text, nested files, and the round-1 and round-2 cases (vendored root file with the skipped message, unlisted root file, staged uncommitted root file, did-not-run narrowed, one `(config)` per path, both sides unbuilt, base warn at the base stop file)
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
- `docs/LIMITS.md` — "What TI09 misses" (the file-list, PR-number-mode and vendored-skipped lines rewritten this round), the "Deleted config files" bullet and section 8, as in design 10
- `docs/THREAT-MODEL.md` — row A11: `.coveragerc.toml`, and the five root files read at the merge base and at HEAD whenever the change touches one
- `docs/coverage.md` — what TI09 reads: the effective config of the root files
- `docs/output.md` — the TI09 paragraph's sentence on an added `.coveragerc` (now only when the base cannot be compared), and that the unreadable list can name an untouched root coverage.py file
- `docs/checks/test-integrity.md` — the list of files TI09 reads gains `.coveragerc.toml`; the did-not-run trigger for the root files
- `CHANGELOG.md` — the CORE-405 entry's limits clause rewritten; a new Unreleased line for CORE-614, naming the new did-not-run error too
- `packages/action/dist/index.js` — rebuilt with `pnpm build`

### Explicitly not touched

- `schema/report.v2.json`, `packages/core/src/report.ts` — no field, code, type or message-text change (the `TEST_INTEGRITY_VENDORED_SKIPPED` text stays as it is, G2-5)
- `packages/core/src/testConfig/coverageRules.ts` — the rules run unchanged on the effective settings
- `packages/core/src/testConfig/coverageShadow.ts` — reused as is, and partitioned by its caller
- `packages/core/src/testConfig/kinds.ts` — `.coveragerc.toml` stays out of `TestConfigKind`
- `packages/core/src/signals/vendoredFiles.ts` — the vendored split is unchanged; TI09 reads the whole diff for existence only
- `packages/action/src/run.ts`, `packages/cli/src/main.ts` — they already pass one `diff` and one `repoFiles` to `gatherSources()` and `check()`; the CLI's index-based `git ls-files` is a named limit, not changed here
- `packages/core/test/ac-ti09cov-shadowing-file.test.ts`, `packages/core/test/ac-ti09cov-docs.test.ts`, `packages/core/test/ti09-coverage-fixtures.test.ts`, `packages/core/test/ac-ti09y-unreadable.test.ts` — pinned, never edited
- `fixtures/test-integrity/TI09-coverage/` — its listing is pinned; new cases go in a new directory
- `packages/core/test/purity.test.ts`, `packages/core/test/ac-pyparity2-no-python-skip.test.ts` — guards, must pass unchanged
- `pharn/features/ti09-coverage-effective-config/AC-TESTS.md` and its lock — written by `/pharn-plan` and `/pharn-test`, never by the build

## Acceptance mapping

- AC-1 → design 5: both sides are built with different winners (`.coveragerc` with empty settings against
  `pyproject.toml` with 90), so `fail_under removed` appears at `.coveragerc` with the winners sentence. The root shadow
  is consumed, so there is no "coverage.py now reads only".
- AC-2 → design 3 (`setup.cfg` is used because of `omit`) and design 5: `omit widened` at `setup.cfg`.
- AC-3 → design 1 (a deleted `.coveragerc` is a base file) and design 5: `fail_under lowered` at `pyproject.toml`. In the
  second case the head is the defaults, so `fail_under removed` appears at the base winner `.coveragerc`.
- AC-4 → the same, for a deleted `setup.cfg` (used at base) and a deleted `pyproject.toml`.
- AC-5 → design 5: a root file added where none was used is judged against the defaults (`omit widened`).
- AC-6 → design 3: `[coverage:paths]` with an entry makes `setup.cfg` used, and `omitt` does not.
- AC-7 → design 5: equal effective settings in different files give nothing, and the per-file pass no longer runs on
  root files (design 6).
- AC-8 → design 5: the base is built and the head is unbuilt by a refusal, so one `(config)` appears at the refused
  file, at the mode's level, and the file is named in `TEST_INTEGRITY_INDEX_UNAVAILABLE`.
- AC-9 → design 5: the base is the defaults (a `pyproject.toml` with no coverage option is not used) and the head is
  refused, so a `(config)` block appears at `pyproject.toml`.
- AC-10 → design 5: the base is unbuilt, so one `warn` "cannot be compared" appears at `.coveragerc`.
- AC-11 → design 3 (`.coveragerc.toml` is read as coverage.py's own file, with the section fallback to `[report]`) and
  design 5.
- AC-12 → designs 1 and 6: a deleted root `.coveragerc` and an added `.coveragerc.toml` are both in
  `rootCoverageNotRunTrigger`, so with a side unavailable `notRun` is set. The deleted `.coveragerc` is not a
  candidate, and the added `.coveragerc.toml` is no `TestConfigKind`, so the dedicated-candidate rule alone would set
  neither.
- AC-13 → design 5: a head cap drop of a file that might be used fails closed, and the file is named with
  `over-file-cap`.
- AC-14 → design 5: a base cap drop gives one `warn` naming `pyproject.toml`.
- AC-15 → design 5: the base `pyproject.toml`, absent from the sources, is unbuilt and named `missing`. The head winner
  is an added `.coveragerc`, so the one warn is the shadow finding at `.coveragerc`.
- AC-16 → design 8: the three root files are read on both sides as the first tier, and the 199 modified test files then
  hit the cap.
- AC-17 → design 8, then design 5: `pyproject.toml` is read at the merge base although it is untouched, and
  `fail_under removed` follows.
- AC-18 → design 1 (renames into and out of the root), design 5 and design 6 (no per-file pass for a rename that touches
  the root).
- AC-19 → design 10, `docs/LIMITS.md`.
- AC-20 → design 10: `docs/THREAT-MODEL.md` row A11 and the new CHANGELOG line.

## Risks & open questions

- **The did-not-run line (G2-1) is drawn at "leaves the root" and "a `.coveragerc.toml` arrives".** That follows the
  SPEC's named cases and the triage. Two readings go slightly past the SPEC's word "deleted" and "added", and a person
  may want to confirm them.
  - A rename of a root `setup.cfg`, `tox.ini` or `pyproject.toml` away from the root counts as a deletion at the root.
    Git may show a move as a rename, and coverage.py stops reading the file either way.
  - A rename to a root `.coveragerc.toml` counts as its addition.

  The cost is a rare did-not-run error, in mode `block`, for a PR that moves its root `pyproject.toml` into a
  subdirectory in PR-number mode or with a compare-API diff. A modified root `pyproject.toml`, the common case, stays
  silent there, as today.
- **A modified or added root `setup.cfg`, `tox.ini` or `pyproject.toml` stays silent when the sources are unavailable.**
  This keeps today's rule, so in PR-number mode and with a compare-API diff a loosened `fail_under` in a root
  `pyproject.toml` is not seen, as today. The effect is named in `docs/LIMITS.md` (design 10).
- **The unlisted-file limit (G1-2) fails open in one local case.** In the CLI, a root coverage.py file removed with a
  staged but uncommitted `git rm` is left out of `repoFiles`, so it is not consulted while coverage.py reads it at
  HEAD. In the action outside PR-number mode the list is `git ls-files` of a fresh checkout, which matches HEAD. In
  PR-number mode no text is compared at all. The limit is named in `docs/LIMITS.md` and pinned by a test. A fix (taking
  the diff's head-present root paths, or listing HEAD's tree instead of the index) departs from the approved
  file-existence constraint, or changes the CLI's file list for every check. A person can specify it as a follow-up.
- **A staged but uncommitted root file gives a `warn`, not a block (G2-4).** It is read as `missing` on both sides, so
  the base is unbuilt and design 5 gives the base `warn`. That is noisy for a local run but never a silent pass. It is
  pinned by a test and named in `docs/LIMITS.md`.
- **The vendored skipped message contradicts a block (G2-5).** It is kept, because message texts are stable API. The
  test asserts both messages, and `docs/LIMITS.md` names the disagreement. Changing the text, or leaving the file out
  of `skipped`, would be a change to `report.ts` or `vendoredFiles.ts`, which this SPEC does not ask for.
- **An existing test may change.** The effective comparison gives new outputs in three cases, where a root `setup.cfg`,
  `tox.ini` or `pyproject.toml` is in the diff and in `repoFiles`:
  - it is absent from a side's sources: a new base warn and a `missing` name
  - its coverage text is refused at base: a new base warn
  - its coverage text is refused at head after a base the comparison no longer needs to have read: a new `(config)`,
    de-duplicated against the runner pass

  The tests read this run list the touched file in `repoFiles` and give it text. Narrowing the did-not-run trigger
  (G2-1) removes round 2's risk of a new error in existing tests. The SPEC makes any other change a stop for the plan,
  not an edit, and the build runs the whole suite and reports it.
- **The existence agreement is ADVISORY.** Core and node-io agree because both call `rootCoverageFilesBySide` with the
  same whole parsed diff and the same `repoFiles`. Nothing on the floor checks a future caller.
- **The `missing` rule names every root file of a side** that the list shows and the sources lack, even one after that
  side's winner. In real runs node-io reads all five, so the name appears only when git reports a file absent, as for
  a staged uncommitted file.
- **coverage.py errors TI09 does not model.** These include a duplicated non-coverage section in `setup.cfg` or
  `tox.ini`, a value of the wrong type, and a non-table at `tool.coverage`. coverage.py raises and stops on each, while
  TI09 reads those files as it does today. coverage.py failing loudly is not a silent loosening, so this is noted, not
  handled (P7).
- **Plugin sections.** coverage.py also counts a section named by `[run] plugins`. `plugins` is on the list, so this
  adds nothing to "used" (a SPEC assumption), and the plan does not model it.
- **A vendored root `.coveragerc.toml`** that is the only root file touched leaves the signal diff without being named
  in the vendored skipped list, since it is not a test-config name. It is named in `docs/LIMITS.md` with the vendored
  line.
- **A head refused after a defaults base is a block** (AC-9's rule). So a PR that adds an unreadable root `.coveragerc`
  where nothing was configured now blocks. This is named in `docs/LIMITS.md` as a false block.
- **The coverage.py source** behind the option list was read from coveragepy `main` (`7.18.1a0.dev1`), with no commit
  pinned. The build copies the list given in design 2.
