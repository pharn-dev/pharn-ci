---
spec_id: ti09-coverage-scope
spec_content_hash: db5430de3a1403497b567dae4112a26084cc329a68be9663ec4283e930ae9853
applied_lessons: none
---

## Approach

ADVISORY (model work). A re-plan of round 2 (`grill-round.mjs current` printed `round: 3`, `replan_from: "r2"`) for
CORE-405 (N1.1): TI09 gains rules for the coverage scope (vitest `test.coverage.include`, jest `collectCoverageFrom`,
coverage.py `[run] omit`, `[run] source` and `[report] fail_under`), reads coverage.py settings from `.coveragerc`,
`setup.cfg`, `tox.ini` and `pyproject.toml` the way coverage.py 7.x does, and warns when an added `.coveragerc` or
`.coveragerc.toml` hides an existing coverage config. Diff-coverage semantics do not change (SPEC Out of scope).

### What changed from round 2

The five round-2 findings were all triaged `replan` (`grill-triage.r2.json`). Each is addressed below; everything else
stands as in `PLAN.r2.md`, carried here in full.

- **G2-1 Python's whitespace set.** Every strip, the indentation measure, the comment test, the blank-line test, the
  header test, the option-name and value strip, the list-entry strip and the `fail_under` strip now use Python's
  `str.isspace()` set exactly, held once in a new module `pyWhitespace.ts` (Design, "Python's whitespace"). Never
  JavaScript's `trim()` or `\s`. Probed this run (Python 3.13.2 and Node): the two sets differ in exactly U+001C to
  U+001F and U+0085 (Python only) and U+FEFF (JavaScript only). Parity was chosen over refusing those characters,
  because parity gives no false block and reads what coverage.py reads. The grill's two cases are reader tests and
  one goes through `check()` too: `omit<U+001F> = src/billing/*` under `[run]` reads as `omit`, and a line
  `<U+001F>[coverage:report]` opens `[coverage:report]` and hides `[report] fail_under = 90`.
- **G2-2 `binary` is a drop reason.** The live-state list now holds all six `TestSourceDropReason` values. The coverage
  pass treats every drop reason as a refused head, `binary` included. Only the `missing` of a shared kind is skipped,
  as today. `ti09-coverage-pass.test.ts` gains a `.coveragerc` whose head the sources dropped as `binary`.
- **G2-3 renamed `.coveragerc`. Choice: `docs/LIMITS.md`, no new finding.** A renamed `.coveragerc` stays a
  candidate as today (`candidatesOf`: old and new basename of the same kind) and is compared base text to head text as
  if it stayed in place. The shadow warning keeps to diff entries with status `added`, as the SPEC's G1-3 wording
  ("adds") and AC-11 say, and the SPEC puts every other cross-file comparison out of scope. Both cases where the
  directory changes are named in `docs/LIMITS.md`: a root `.coveragerc` renamed into a subdirectory drops the root
  config, `fail_under` included, with no finding; a nested one renamed to the root shadows a root `setup.cfg`,
  `tox.ini` or `pyproject.toml` with no warning. `ti09-coverage-pass.test.ts` pins both.
- **G2-4 a line before any header in `setup.cfg` or `tox.ini`** refuses the coverage side of that file as
  `invalid-ini`. configparser raises `MissingSectionHeaderError` for the whole file, so coverage.py reads nothing from
  it. The pytest reading (`readIni.ts`, unchanged) is untouched. A reader test checks both: the coverage refusal and
  the unchanged pytest reading of the same text through `readTestConfig`.
- **G2-5 the shadow warning on the `notRun` path coexists on purpose** with the `TI09 did not run (…), so loosened
  test settings are not checked.` sentence of `report.ts`. That sentence is about the settings read from text, which
  were not read. The shadow warning reads no text, so it still holds. Neither text is reworded (message texts stay).
  `ti09-coverage-pass.test.ts` pins one report that holds both.

### What changed from round 1 (still in force)

- **G1-1 `[DEFAULT]`** is merged into each chosen section that exists, the section's own option winning, as
  configparser shows it. Fail-closed: `omit = src/billing/*` under `[DEFAULT]` beside `[run]` reads as
  `[run] omit widened`.
- **G1-2** a head the test sources dropped is a refused head for the coverage pass too, and gives the one `(config)`
  finding after read base coverage settings, even with no test-runner base container.
- **G1-3** the indented first option line is refused as a deliberate fail-closed choice (SPEC G1-7, AC-9), not
  configparser parity; named in `docs/LIMITS.md`.
- **G1-4** the CHANGELOG bullet names each limit AC-14 lists, wrapped under 120 characters.
- **G1-5** `omit` is not normalized for coverage.py's wider `*/` and `/*`; the false block is named in
  `docs/LIMITS.md`.
- **G1-6** one shadow `warn` per added file, naming its own basename and every sibling in one detail.
- **G1-7** `= x` and a header line `[]` are refused as `invalid-ini`.
- **G1-8** the must-not-trigger fixture `pass-omit-build-dir-as-written`.
- **G1-9** `CoverageValue` carries its syntax, and every consumer switches on it exhaustively.

### Live state, read this run

- `packages/core/src/signals/ti09.ts` `detectTI09(diff, sources, mode)` (157 lines) builds one `Candidate` per modified
  or added path whose basename `testConfigKind` knows, and per renamed path whose old and new paths are the same kind
  (`candidatesOf`). It gets each side's text with `sideText` (the text, or the drop reason, `missing` when the path is
  in neither list), reads it with `readTestConfig` and compares with `evaluateRules`. A refusal is listed in
  `unavailable` (first reason per path). A refused head gives the one `(config)` finding (`lostAtHead`) only when
  `baseContainer` is non-null. A shared file (`isDedicatedTestConfig` false) whose side is `missing` is skipped. A
  dedicated config missing is refused as `missing`. It returns early when there is no candidate. It returns `notRun`
  with no signal when a side of the sources is unavailable and a dedicated config is touched. It is called from
  `check.ts` line 440, and `check.ts` keeps `configs.signals` on the `notRun` path (lines 441 to 455).
- `report.ts` lines 1018 to 1021 build the TI09 did-not-run sentence from `ti09NotRunStart`
  (`testIntegrityUnreadable.ts`). In mode `block` the `{ notRun }` form makes `TEST_INTEGRITY_INDEX_UNAVAILABLE` an
  error (`indexUnavailableLevel`). A config file's `{ files }` entries, `binary` included, keep the message a warning.
- `rules.ts` `keyFindings` dispatches `thresholds`, `jestThresholds` and `addopts` before `if (h === "unset") return
  [];` (line 387), so a removed key is otherwise never judged. `VITEST_RULES` has no `coverage.include`, `JEST_RULES`
  no `collectCoverageFrom`.
- `listCompare.ts`: `narrowedList` (line 151) and `widenedList` (line 167) are `base.some(... head.some(covers))`,
  which is quadratic in the list lengths. `gainsOpaque` (line 141) is module-private. `isBuildOrDependencyEntry` (line 51)
  strips `<rootDir>`, `./`, `^`, `/`, `**/` and the trailing forms, but not a leading `*/`. `globCovers` uses
  `compileGlob`, where `*` never crosses `/`.
- `readIni.ts` reads one pytest section, so it cannot serve coverage.py's lists or strict duplicates. `readToml.ts`
  reads the pytest tables through `parseTomlDocument` and `valueAt`; its `configValue` and `collect` are private.
  `ConfigEntry.line` is `number | null`; `MAX_CONFIG_CHARS` is 524288.
- `packages/core/src/testSources.ts`: `TestSourceDropReason` and `TEST_SOURCE_DROP_REASONS` hold six reasons:
  `too-large`, `over-file-cap`, `over-total-cap`, `binary`, `missing`, `unsafe-path`. node-io sets `binary` when
  `decodeTestSourceText` (`packages/core/src/testSourceText.ts`) returns null: a 0x00 byte or bytes that are not
  well-formed UTF-8. That decoder keeps a byte order mark as U+FEFF and CRLF as CRLF. `TEST_CONFIG_NAMES` (line 87)
  has no `.coveragerc`. node-io `gatherSources()` selects through `selectTestSourcePaths`, the one place.
- `measureGrowth` is exported by `packages/core/test/growth.ts` (line 60). `fixtures/test-integrity/TI09/` has a layout
  pinned by `ac-ti09y-docs.test.ts`, so the new fixtures go to a sibling `fixtures/test-integrity/TI09-coverage/`.
- Docs: `docs/LIMITS.md` "What TI09 misses" (line 671); `docs/output.md` `TEST_INTEGRITY_TI09` row (line 38);
  `docs/THREAT-MODEL.md` rows A1 (line 42), A10 (line 51), C2 (line 57).
- Python 3.13.2 configparser, read and probed this run (`python3 -I`, `inspect.getsource` of
  `RawConfigParser._read_inner` and `_Line`). Each line goes through `_Line.clean`: empty when the `str.strip()`ed line
  starts with `#` or `;`, else the `str.strip()`ed line (no inline prefixes by default). An empty `clean` line is
  blank or a comment. A blank line appends `''` to an open value, a comment line appends nothing, and neither closes
  the value. The indentation is the index of the first `\S` match. A line is a continuation when there is an open
  option and its indentation is deeper than the option's. Every other line is first matched against
  `\[(?P<header>.+)\]` on `clean` (`re.match`, so the header runs to the last `]`); a match opens a section, and with
  no section open a non-match raises `MissingSectionHeaderError`. An option line matches
  `(?P<option>.*?)\s*(?P<vi>=|:)\s*(?P<value>.*)$`. An empty option is a `ParsingError`, the name is `rstrip()`ed and
  lower-cased, and the value `strip()`ped.
- Python's `str.isspace()`, `str.strip()` and `re` `\s` cover the same 29 code points (probed): U+0009 to U+000D,
  U+001C to U+001F, U+0020, U+0085, U+00A0, U+1680, U+2000 to U+200A, U+2028, U+2029, U+202F, U+205F, U+3000. Node's
  `String.prototype.trim()` and `/\s/u` cover the same set minus U+001C to U+001F and U+0085, plus U+FEFF. Probes:
  `[run]\nomit\x1f = src/billing/*` reads `{'omit': 'src/billing/*'}`; `[report]\nfail_under = 90\n[x]\n
  \x1f[coverage:report]\nprecision = 2` opens `coverage:report`; `U+FEFF[run]` first is a `MissingSectionHeaderError`;
  `[run]\nU+FEFFomit = a` reads the name `U+FEFFomit`. A text file's lines split only on `\n`, `\r` and `\r\n`, not on
  U+001C, U+0085 or U+2028 (`io.StringIO(..., newline=None)`).

### Design

**Two passes per candidate** in `detectTI09`. Each side's text is taken once with `sideText`; both passes use it.

1. **The test-runner pass**, as today, for every kind. A new kind `coveragerc` holds no test-runner settings:
   `readTestConfig` returns `{ absent: true }` for it before any text is read.
2. **The coverage pass**, new, for the kinds `coveragerc`, `setup-cfg`, `tox-ini` and `pyproject` (`pytest-ini` is not
   read by coverage.py). Each side is one of three things. It is `skip` when a shared kind's side text is `missing`,
   as today, and that skips both passes. It is `{ refused: reason }` for any drop reason from the sources, every
   `TestSourceDropReason` with `binary` included (G2-2) and `missing` included for `coveragerc`, and for a reader
   refusal. Otherwise it is `{ settings: { run, report } }` from `readCoverageConfig(kind, text)`. `base` is null for
   a file the PR adds (`evaluateCoverageRules` then returns `[]`, G3-6).
   - A refusal on either side goes to the one `unavailable` map (first reason per path, as today).
   - **A refused head** (a reader refusal or any drop reason) after a base whose coverage settings were read (`run` or
     `report` non-null) gives `lostAtHead(mode, "could not be read")`, unless this path already has a `(config)`
     finding from the test-runner pass. So a head padded past node-io's caps, pushed past the total cap, or holding a
     0x00 byte gives the `(config)` finding for a `.coveragerc`, and for a `setup.cfg`, `tox.ini` or `pyproject.toml`
     with no pytest section too (G1-2, G2-2).
   - A refused base gives no finding, as today. `coveragerc` is a dedicated config, so an unavailable side of the
     sources makes TI09 `notRun` and `.coveragerc` fails closed (LIMITS item).

**Python's whitespace** (`pyWhitespace.ts`, new, G2-1): one `ReadonlySet<number>` of the 29 code points listed under
Live state, and the helpers `isPySpace(unit)`, `pyStrip(text)`, `pyRstrip(text)` and `pyIndent(line)`. `pyIndent` is
the index of the first code unit outside the set, or `0` for an all-space line, as configparser's `\S` search gives it.
Every code point in the set is in the BMP, so code-unit indexes equal Python's code-point indexes. Each helper is a
linear scan. Every whitespace decision of the coverage INI reader, the list split and `readFailUnder` goes through
these helpers. None uses `trim()`, `trimStart()`, `trimEnd()` or `\s`. U+FEFF is not whitespace here, so a
BOM-led first line `U+FEFF[run]` is not a header. It is a line before any header and refuses the side, as
configparser refuses it. A line `U+FEFFomit = x` names the option `U+FEFFomit`, which is not `omit`, as coverage.py
reads it.

**The coverage INI reader** (`readCoverageIni.ts`, `readCoverageIni(text, flavor: "coveragerc" | "shared")`, a
hand-written linear scan with no regular expression that can backtrack):

- Text over `MAX_CONFIG_CHARS` is refused as `too-large`. Lines split on `\r\n`, `\r` and `\n` only (Python's
  text-file line split).
- `clean` is `pyStrip(line)`. A line whose `clean` starts with `#` or `;` is a comment, and a line whose `clean` is
  empty is blank. Both are skipped. Inside an open option's value a blank line adds an empty part and a comment adds
  nothing, and neither closes the value, as configparser does. No inline comment is stripped from a value.
- A line is a continuation when an option is open and `pyIndent(line)` is greater than the option line's
  `pyIndent`. Its `clean` text is appended, and the parts are joined with `\n` once at the end (linear).
- Any other line whose `clean` starts with `[` and has its last `]` at index 2 or more is a header. The name is the
  text between that `[` and the last `]`, as configparser's greedy `\[(?P<header>.+)\]` on `clean` takes it. So
  `[coverage:report]  # gate` names `coverage:report`, and `<U+001F>[coverage:report]` is a header too (G2-1).
  Section names are case-sensitive. A line `[]` is not a header (configparser needs one character), so it falls to
  the option rule and refuses (G1-7).
- An option line (`clean`) is split at its first `=` or `:`. The name is `pyRstrip` of the left part, folded to lower
  case. The value is `pyStrip` of the right part. An empty name (`= x`) refuses the text as `invalid-ini` (G1-7).
  `omit<U+001F> = src/billing/*` gives the name `omit` (G2-1).
- Strictness (G1-5, G2-4). In `.coveragerc` every section is checked. In `setup.cfg` and `tox.ini` (the `shared`
  flavor) the same checks apply only to the `coverage:` sections and `[DEFAULT]`, whose options reach them. The
  checks: a duplicate section name, a duplicate option name (after folding) within a section, an option line with no
  `=` or `:` or with an empty name, and an indented first option line of a section each refuse the text as
  `invalid-ini`. In both flavors, a non-blank, non-comment line before any header also refuses it, because
  configparser raises `MissingSectionHeaderError` for the whole file before any section is read (G2-4). In the
  `shared` flavor every other section is skipped line by line, read only for header and continuation structure, so the
  pytest reading of those files is untouched (`readIni.ts` is not edited, and the refusal touches only the coverage
  side). A repeated `[DEFAULT]` header merges into one, and a repeated option across its copies refuses, as
  configparser does. A repeated `coverage:` section refuses.
- **The indented first option line (G1-7, G1-3).** It is refused on purpose, as a fail-closed choice of the SPEC, not
  as configparser does: configparser reads `[run]\n  omit = x` as `omit = x`. A head written that way gives the
  `(config)` finding at the mode's level, a false block that `docs/LIMITS.md` names. The reader's doc comment says so.
- **Section choice (G4-1):** for `.coveragerc`, `run` is `[coverage:run]` when that section exists, else `[run]`;
  `report` likewise, and the section not chosen is ignored entirely. For `setup.cfg` and `tox.ini` only
  `[coverage:run]` and `[coverage:report]` are read. Each side chooses on its own, so a side that switches section is
  compared on the values each side's coverage.py uses. No option-by-option precedence. `[DEFAULT]` is never chosen.
- **`[DEFAULT]` (G1-1):** the options of a `[DEFAULT]` section (that exact name) are merged under each chosen section
  that exists, the chosen section's own option winning, as configparser shows them; a chosen section that does not
  exist stays null, so `[DEFAULT]` alone gives no settings. A merged option keeps its `[DEFAULT]` line.
- Each chosen section is a `CoverageSection`: a map from the folded option name to `{ value: { syntax: "ini", text },
  line }` (the joined raw value and the 1-based line of the option).

**The coverage TOML reader** (`readCoverageToml.ts`): `parseTomlDocument` once (an invalid document is refused as
`invalid-toml`, over the cap as `too-large`); `run` is `valueAt(root, ["tool", "coverage", "run"])` and `report`
`["tool", "coverage", "report"]`, present when a table whose origin is not `implicit` (the rule `readToml` uses).
Entries are taken with a helper exported from `readToml.ts` (the existing `collect`, unchanged, behind a new export)
and become `{ value: { syntax: "toml", value: <ConfigValue> }, line }`. Option names are not folded. TOML's own
whitespace is the TOML parser's, unchanged.

**The shared types** (`readCoverage.ts`, G1-9):

```ts
export type CoverageValue = { syntax: "ini"; text: string } | { syntax: "toml"; value: ConfigValue };
export interface CoverageOption { value: CoverageValue; line: number | null }
export type CoverageSection = ReadonlyMap<string, CoverageOption>;
export interface CoverageSettings { run: CoverageSection | null; report: CoverageSection | null }
export type CoverageOutcome = { settings: CoverageSettings } | { refused: string };
```

`readCoverageConfig(kind, text)` dispatches to the INI reader (`coveragerc` → `coveragerc`, `setup-cfg`/`tox-ini` →
`shared`) or the TOML reader (`pyproject`), exhaustive over the four kinds. Every consumer of a `CoverageValue` switches
on `syntax` with a `satisfies never` default, so INI text cannot be read as a TOML string or the other way round.

**Lists** (`omit`, `source`), in `coverageRules.ts`, by `syntax`:

- `ini`: the text split on commas, then on newlines, each part `pyStrip`ped, empty parts dropped (coverage.py's
  `getlist`, which uses `str.strip()`; G2-1). `toml`: the items of an array (`entriesOf(value, false)`); a value that
  is not an array of strings is read as one opaque entry.
- An entry longer than 1024 characters refuses that side as `too-large` (G3-1). The readers apply this to the `omit`
  and `source` values of every chosen section they return (after the `[DEFAULT]` merge), so the refusal is reached
  through the readers.
- An entry that holds `$`, `[`, `]`, `{` or `}` is opaque (G1-8); every other entry is a static string `ListEntry`.
- Opaque entries are judged entry by entry: a static entry decides first, and only when no static entry decides does a
  gained or dropped opaque entry give the `warn` cannot-compare finding. So a dropped static `source` entry blocks even
  when a `$` entry also changed (AC-5, third case).

**The coverage rules** (`evaluateCoverageRules(base, head, mode)`, base null → `[]`):

- `[run] omit` widened (mode severity): only when the head key is set and its entries differ from the base entries.
  Excused head entries are removed first: an entry that is exactly one of `tests/*`, `test/*`, `*/tests/*`, `*/test/*`,
  `tests/**`, `test/**`, `*/conftest.py`, `conftest.py`, `*_test.py`, `test_*.py` byte for byte (G1-4, closed list),
  and an entry that `isBuildOrDependencyEntry` excuses as written (`.venv/*`, `build/*`) or after one leading `*/` is
  stripped (`*/.venv/*`). Then `widenedList(baseStatic, headStatic, "glob")`; `widened` → finding. Else a gained opaque
  entry (`gainsOpaque(base, head)`) or a dropped one (`gainsOpaque(head, base)`) → `warn` cannot-compare. A base with
  no `omit` (or no `run` section) is an empty list, so an `omit` added to an existing file, in a section new at head
  included, is judged (G3-6, AC-4). The compare is `compileGlob`'s, where `*` stops at `/`; it is not normalized for
  coverage.py's possibly wider `*/` and `/*` (G1-5, a LIMITS false block).
- `[run] source` narrowed (mode severity): only when both sides set it and the entries differ.
  `narrowedList(baseStatic, headStatic, "testpaths")` (a directory covers what is under it; `mypkg.sub` to `mypkg`
  reads as narrowed, a LIMITS item); `narrowed` → finding. Else a gained or dropped opaque entry → `warn`
  cannot-compare. A `source` newly set or removed is not judged.
- `[report] fail_under` (mode severity), via `readFailUnder(value: CoverageValue)` (`failUnder.ts`, G3-2/G3-3/G3-4).
  `ini` text, or a `toml` string, is read when its `pyStrip`ped text (G2-1; Python's `float()` strips the same set) is
  an ASCII decimal in a form Python `float()` accepts, scanned by hand: an optional sign; digits with single `_`
  between digits; an optional `.` and fraction, or a leading `.`; an optional exponent. A `toml` number is read as
  its number (the `readToml` scalar reading already gives `opaque` for hex, octal, binary, `inf` and `nan`). Booleans,
  opaque values, non-ASCII digits and a non-finite result are unreadable. No Unicode digit table. Judged only when the
  base value is read, finite and above `0`. A head key unset (removed, its section removed, or a switched section that
  lacks it) → `fail_under removed`. A head value present and unreadable, or read and lower → `fail_under lowered`.
  Equal (`80` and `80.0`) or higher → nothing. Dispatched before any unset-head return (SPEC Dispatch).
- Detail texts follow TI09's shape, through `cutDetail` and `cutValue`, with the key written as coverage.py's section
  and option: `[run] omit widened: <base> → <head>.`, `[run] source narrowed: …`, `[report] fail_under lowered: 90 →
  60.`, `[report] fail_under removed: 90 → (unset).`, `[run] omit cannot be compared: an entry holds $, [, ], { or }, so
  what it matches is not known.` A list is shown as the JSON array of its entries; a `fail_under` as its stripped
  source text. The finding line is the head line of the option (null for a removed key). `base` and `head` are set as
  `finding()` in `rules.ts` sets them.

**vitest and jest** (in `rules.ts`, existing machinery):

- `VITEST_RULES` gains `rule("coverage.include", "narrowed", { list: "glob" })`: not a narrowing key, so a new config
  or a `test` section new at head is not judged (must-not constraint), a removed key gives nothing (`h === "unset"`),
  and a narrowed list reads `test.coverage.include narrowed: …` at the head line of `include` (AC-1).
- `JEST_RULES` gains `rule("collectCoverageFrom", "coverageFrom", { list: "glob" })`, a new rule kind dispatched in
  `keyFindings` beside `thresholds` and `addopts`, before the generic early returns (SPEC Dispatch). It returns `[]`
  for a head unset, a base not set (`ctx.base === null` or the key unset at base: a newly set key is not judged) or an
  unchanged printed value; a fully opaque head value or a head `unknown` follows the existing cannot-compare finding.
  Otherwise the entries are split into positive entries and negated ones (`!` stripped); opaque entries go to both
  lists. Narrowed when `narrowedList(basePositive, headPositive, "glob")` is `narrowed` or
  `widenedList(baseNegated, headNegated, "glob")` is `widened` (a gained `!**/node_modules/**` is excused by
  `isBuildOrDependencyEntry`, G1-1 of the SPEC; a removed negated entry gives nothing) → `collectCoverageFrom
  narrowed` (`jest.collectCoverageFrom` in `package.json`, AC-2). Else either result `cannot` → cannot-compare `warn`.

**The `.coveragerc` shadow warning** (SPEC G1-3, `coverageShadow.ts`, round-1 G1-6). For each diff entry with status
`added` whose basename is `.coveragerc` or `.coveragerc.toml`, the tracked files (`repoFiles`) are searched for a
`setup.cfg`, `tox.ini` or `pyproject.toml` in the same directory that the diff does not add. A sibling counts as added
when the diff gives it status `added`, or when it is the new path of a `renamed` entry. An added file with at least one such sibling gives exactly one `warn`
finding (every mode that is not off), path the added file, line null, detail `(config) cannot be compared: coverage.py
now reads only the added <basename>, so the coverage settings of <siblings> beside it no longer apply.`, where
`<basename>` is the added file's own basename (`.coveragerc` or `.coveragerc.toml`) and `<siblings>` names every
sibling found, in code-unit order, joined with `and`. Only fixed basenames reach the text, no PR text. `detectTI09`
gains a `repoFiles` parameter; the warning is computed before the no-candidate return.

- **On the `notRun` path (G2-5)** the shadow findings are returned with `notRun` set, on purpose. `check.ts` already
  keeps `configs.signals` there. The report then holds the shadow TI09 `warn` beside the `TEST_INTEGRITY_INDEX_UNAVAILABLE`
  sentence `TI09 did not run: … (…), so loosened test settings are not checked.`. The two do not contradict: the
  sentence is about the settings read from the config text, which were not read, and the shadow warning reads only
  the file list. Neither text changes (message texts and `ti09NotRunStart` stay as they are). In mode `block` the
  verdict is `fail` from the did-not-run error, as today.
- **A renamed `.coveragerc` (G2-3)** gives no shadow warning, even when the rename changes its directory. It is
  compared base to head as if in place (`candidatesOf`, unchanged). Moving the root `.coveragerc` into a subdirectory
  therefore drops the root config, `fail_under` included, with no finding. Moving a nested one to the root shadows a
  root `setup.cfg`, `tox.ini` or `pyproject.toml` with no warning. Both are `docs/LIMITS.md` items, inside the SPEC's
  out-of-scope cross-file comparison. git reports a rename by a similarity heuristic. When git shows the same move as
  a delete plus an add, the added entry gets the warning.

**Linear compare** (G3-1, AC-13): `narrowedList` and `widenedList` first put the other side's static entries in a `Set`
keyed by `isString` and text and treat an exactly equal entry as covered before the `covers` scan. An equal static
entry always covers itself under every mode, so every result is unchanged, and a list that drops one entry of N costs
O(N) instead of O(N²).

### What the plan keeps (SPEC Constraints, restated)

- Must not trigger, each with a fixture and a test (build-owned, `ti09-coverage-fixtures.test.ts`): vitest
  `test.coverage.include` widened; `fail_under` raised; a list only reordered; `80` to `80.0`; a negated
  `collectCoverageFrom` entry removed; a gained `!**/node_modules/**`; a coverage config file the PR adds for the first
  time with no `setup.cfg`, `tox.ini` or `pyproject.toml` beside it at base (`.coveragerc`, `setup.cfg`, `tox.ini`,
  `pyproject.toml`) and a new `vitest.config.ts` setting `coverage.include`; an `omit` entry naming only a build or
  dependency directory, as written (`.venv/*`, `build/*`) and after a leading `*/` (`*/.venv/*`); a `.coveragerc` with
  `[coverage:report]` that changes only `[report]` (`fail_under` 90 to 10, G4-1); a base `fail_under` unreadable, `nan`
  or at most `0`, and a removed `fail_under` whose base was `0`; a `fail_under` or `collectCoverageFrom` whose value is
  unchanged.
- No new signal id, message code, report field or schema change; message texts and fix hints unchanged. Existing TI09
  behaviour, the pytest reading of `pyproject.toml`, `setup.cfg` and `tox.ini` included, is unchanged: `readIni.ts` is
  not edited and the `readToml.ts` edit only exports a helper.
- core stays pure (no I/O in the new modules); `purity.test.ts` and `ac-pyparity2-no-python-skip.test.ts` unchanged;
  no new or changed test text holds `if (` followed by `python` in any case.
- Every line this change writes, in source, tests, fixtures, docs and CHANGELOG, is under 400 characters (Risks, for the
  `docs/output.md` row and the THREAT-MODEL rows).
- Fixture-based tests validated with `expectValidReport`; no existing test weakened, skipped or deleted; no golden
  changes.
- CHANGELOG line, `docs/THREAT-MODEL.md` update, `packages/action/dist` rebuilt with `pnpm build`.
- The full `pnpm test` runs once at the test stage over the new acceptance test files (a test-stage duty).

## Applied lessons

- none: `check-lessons-index.mjs --verdict` printed `NO_CANON` this run; this project has promoted no lessons to
  `pharn/memory-bank/lessons-learned.md` yet.

## Steps

- `packages/core/src/testConfig/kinds.ts`: add `"coveragerc"` to `TestConfigKind`; `testConfigKind` returns it for the
  basename `.coveragerc` exactly; `isDedicatedTestConfig` stays true for it; `syntaxOf` returns `"ini"` for it. Add
  `hasCoverageSettings(kind)`: true for `coveragerc`, `setup-cfg`, `tox-ini`, `pyproject`. Update the doc comments.
- `packages/core/src/testConfig/read.ts`: `readTestConfig` returns `{ absent: true }` for `coveragerc` before reading
  any text, and the switch gains the `coveragerc` case so it stays exhaustive.
- `packages/core/src/testConfig/rules.ts`: `familyOf("coveragerc")` returns an empty rule list; add the vitest
  `coverage.include` rule and the jest `collectCoverageFrom` rule with the `coverageFrom` kind as in Design; update the
  `evaluateRules` doc comment.
- `packages/core/src/testConfig/listCompare.ts`: export `gainsOpaque`; add the exact-match `Set` fast path to
  `narrowedList` and `widenedList` with a comment saying why results are unchanged.
- `packages/core/src/testConfig/readToml.ts`: export a helper over the existing `collect` (prefix `""`, no skip); the
  pytest reading is unchanged.
- `packages/core/src/testConfig/pyWhitespace.ts` (new, G2-1): the 29-code-point set of Python's `str.isspace()`,
  `isPySpace`, `pyStrip`, `pyRstrip` and `pyIndent`, each a linear scan; the doc comment names the probe (Python
  3.13.2) and the four code points where it differs from JavaScript's `trim()` set, plus U+FEFF.
- `packages/core/src/testConfig/readCoverage.ts` (new): the `CoverageValue`, `CoverageOption`, `CoverageSection`,
  `CoverageSettings` and `CoverageOutcome` types of Design and `readCoverageConfig(kind, text)`.
- `packages/core/src/testConfig/readCoverageIni.ts` (new): the INI reader of Design. It holds the `_Line.clean`
  reading through `pyWhitespace.ts`, the header and empty-name rules, the strictness rules (with the line before any
  header refused in both flavors, G2-4), the section choice, the `[DEFAULT]` merge and the 1024-character entry bound
  on `omit` and `source`. Its doc comment states that the indented-first-option refusal is a fail-closed choice, not
  configparser behaviour.
- `packages/core/src/testConfig/readCoverageToml.ts` (new): the `[tool.coverage.run]` and `[tool.coverage.report]`
  reader, with the same entry bound on array items of `omit` and `source`.
- `packages/core/src/testConfig/failUnder.ts` (new): `readFailUnder(value: CoverageValue)`, switching on `syntax`,
  stripping with `pyStrip`.
- `packages/core/src/testConfig/coverageRules.ts` (new): the list split by `syntax` (INI parts `pyStrip`ped) and
  opaque marking, the G1-4 and build-entry excuses, `evaluateCoverageRules(base, head, mode)` with the three rules and
  their detail texts.
- `packages/core/src/testConfig/coverageShadow.ts` (new): `coverageConfigShadowed(diff, repoFiles)`, one finding per
  diff entry with status `added` (never `renamed`, G2-3) whose basename is `.coveragerc` or `.coveragerc.toml` and that
  has a sibling. The text names its own basename and every sibling.
- `packages/core/src/signals/ti09.ts`: `detectTI09(diff, sources, mode, repoFiles)`; side text taken once per side;
  the coverage pass beside the test-runner pass. Any drop reason, `binary` included, or a refused head after read base
  coverage settings gives the `(config)` finding, and each path gets at most one `(config)` finding. The shadow
  findings are returned on every path, `notRun` included (G2-5), except the one with no candidate and no shadow
  finding. Signals are still built here only (id `TI09`). Update the doc comment, including the `notRun` coexistence.
- `packages/core/src/check.ts`: pass `input.repoFiles` to `detectTI09`; update the doc comment that lists what TI09
  compares. Nothing else.
- `packages/core/src/testSources.ts`: add `.coveragerc` to `TEST_CONFIG_NAMES` and to the `isTestConfigFile` doc
  comment.
- `packages/core/test/ti09-coverage-readers.test.ts` (new, build-owned), through `readCoverageConfig` and the two
  readers:
  - the section choice per flavor; a header with trailing text, and one with a second `]`; folded option names;
    newline and comma lists; continuation joins across a blank and a comment line;
  - each refusal: `too-large` for the text cap and for a 1025-character entry; `invalid-ini` for a duplicate section,
    a duplicate option, a line with no delimiter, an option with an empty name `= x`, a header line `[]`, a line before
    any header in `.coveragerc`, and an indented first option;
  - G2-4: a non-comment line before any header in `setup.cfg` and in `tox.ini` refuses the coverage side as
    `invalid-ini`, while `readTestConfig` on the same text still reads its `[tool:pytest]` or `[pytest]` section as
    before;
  - duplicates outside the coverage sections of `setup.cfg` and `tox.ini` ignored;
  - `[DEFAULT]`: merged under an existing chosen section, giving nothing without one; a repeated `[DEFAULT]` header
    merged, and a repeated option across its copies refused;
  - `invalid-toml`; each `CoverageValue` carrying the syntax of its reader;
  - `readFailUnder` over the accepted and refused forms of both syntaxes, with a value padded by U+001F and U+0085
    read as its number (G2-1);
  - the `narrowedList`/`widenedList` fast path giving the same results as before on the existing list fixtures' shapes;
  - the G2-1 cases, one test each, every special character written as a `\u` escape:
    - `pyStrip`, `pyRstrip` and `pyIndent` over each of the 29 code points, with U+FEFF not stripped;
    - `[run]` then `omit\u001f = src/billing/*` reads the option `omit` with the value `src/billing/*`;
    - `[report]` with `fail_under = 90`, then `[x]`, then `\u001f[coverage:report]` with `precision = 2`: the chosen
      `report` is `[coverage:report]`, which has no `fail_under`;
    - a full-line comment `\u0085# x` inside a value keeps the value open;
    - a continuation indented by `\u001c` joins the open value;
    - the list entry `\u0085src/billing/*\u001f` reads as `src/billing/*`;
    - `U+FEFFomit = x` names `U+FEFFomit`, not `omit`;
    - a text whose first line is `U+FEFF[run]` refuses as `invalid-ini`.
- `packages/core/test/ti09-coverage-pass.test.ts` (new, build-owned), through `check()` with `expectValidReport`:
  - a modified `.coveragerc` whose head the sources dropped after a read base gives one `(config)` signal at the
    mode's level and the unavailable listing: `too-large`, `over-total-cap`, and `binary` (G2-2), where the TI09
    sentence of `TEST_INTEGRITY_INDEX_UNAVAILABLE` names `.coveragerc` with `binary`;
  - the same for a `setup.cfg` holding only coverage sections (no pytest section) dropped `over-file-cap`;
  - a `pyproject.toml` with pytest and coverage tables dropped at head gives exactly one `(config)` signal;
  - a `.coveragerc` that gains `omit = src/billing/*` under `[DEFAULT]` beside an existing `[run]` gives
    `[run] omit widened` at `block`;
  - a `.coveragerc` whose head adds `omit\u001f = src/billing/*` under `[run]` gives one `[run] omit widened` signal
    at `block` (G2-1);
  - a `setup.cfg` holding both pytest and coverage settings judged on both;
  - the shadow warning for an added `.coveragerc` beside both `setup.cfg` and `tox.ini` gives exactly one signal
    naming both;
  - G2-5: with the base side of the sources `{ unavailable: … }` and a diff that adds a root `.coveragerc` beside a
    tracked root `setup.cfg`, in mode `block`, the report holds exactly one TI09 signal (the shadow `warn`) and a
    `TEST_INTEGRITY_INDEX_UNAVAILABLE` error whose text holds `TI09 did not run:` and `so loosened test settings are
    not checked.`, and the verdict is `fail`;
  - G2-3, pinning the LIMITS items: a root `.coveragerc` holding `[report] fail_under = 90`, renamed unchanged to
    `pkg/.coveragerc`, gives no TI09 signal; and `pkg/.coveragerc` renamed to the root beside a tracked root
    `pyproject.toml` gives no TI09 signal.
- `packages/core/test/ti09-coverage-fixtures.test.ts` (new, build-owned): runs every case under
  `fixtures/test-integrity/TI09-coverage/` through `check()` (the `text-coverage.ts` helper; coverage
  `fixture("test-files-deleted/coverage.info")`; `repoFiles` the case's paths plus `src/cart.ts`; base and head test
  sources from `base/<path>.txt` and `head/<path>.txt`) in modes `block` and `warn`, asserts no TI09 signal and no
  `TEST_INTEGRITY_INDEX_UNAVAILABLE` naming the case's file, and validates each report with `expectValidReport`; it also
  asserts the directory holds exactly the listed cases.
- The fixtures under `fixtures/test-integrity/TI09-coverage/` (listed in `## Files`): each case a `change.diff` (a
  `--unified=0` git diff of its one file), `base/<path>.txt` (absent for an added file) and `head/<path>.txt`.
- `docs/LIMITS.md`, in "What TI09 misses":
  - add `.coveragerc` and the coverage sections to the intro list;
  - new items naming each limit AC-14 lists: CLI flags in scripts or workflows and any other way a file leaves the
    report as the remaining gap; `.coveragerc.toml` not read; dotted `source` packages; `.coveragerc` fails closed
    when its head cannot be read; a deleted `.coveragerc` not read; settings moved between files, or between `[run]`
    and `[report]` `omit`, as false blocks; the pytest-cov `addopts` flags `--cov-fail-under`, `--no-cov`,
    `--cov-config` not judged; a removed `test.coverage.include`, `collectCoverageFrom`, `source` or `omit` key not
    judged; only ASCII decimal `fail_under` values read, an unreadable head counts as lowered, an unreadable base is
    not compared; the section choice of coverage.py 7.18.1a0 (`real_section`); `[report] omit`, `[run] include`,
    `[report] include`, `source_pkgs` not judged; the full effective-config comparison across files not done, beyond
    the added-file warning;
  - the round-1 items: an indented first option line under a section header is refused on purpose although
    configparser reads it, so such a head is a false block (G1-3); `omit` patterns are compared with `*` stopping at
    `/`, so a head entry that coverage.py's wider leading `*/` or trailing `/*` already covers (base `src/*`, head
    gains `src/billing/*`) is a false block (G1-5); a `[DEFAULT]` option is read as configparser shows it, in each
    chosen section that exists (G1-1);
  - the round-2 items: a renamed `.coveragerc` is compared as if it stayed in place, so a rename that moves the root
    `.coveragerc` into a subdirectory drops the root config (`fail_under` included) with no finding, and one that
    moves a nested `.coveragerc` to the root shadows a root `setup.cfg`, `tox.ini` or `pyproject.toml` with no warning
    (only an added `.coveragerc` gets the shadow warning; G2-3); in `setup.cfg` and `tox.ini` a line before any section
    header makes the coverage settings unreadable, while the pytest settings are read as before (G2-4);
  - extend the Caps item with the 1024-character entry bound, and add `.coveragerc` to the §8 basename list;
  - every new or changed line wrapped under 120 characters.
- `docs/coverage.md`: after the runner table, a short paragraph that TI09 reports a change that narrows these settings
  (vitest `coverage.include`, jest `collectCoverageFrom`, coverage.py `source`) or widens `omit` or lowers
  `fail_under`, linking to [Test integrity](checks/test-integrity.md) and `LIMITS.md` "What TI09 misses".
- `docs/checks/test-integrity.md`: the TI09 row names the coverage-scope settings (`test.coverage.include`,
  `collectCoverageFrom`, coverage.py `omit`, `source`, `fail_under`) and the new `warn` cases (a coverage.py value that
  cannot be compared, a `.coveragerc` added beside another coverage config), kept under 400 characters; the paragraph
  near line 40 adds `.coveragerc` to the config files TI09 reads.
- `docs/output.md`: the `TEST_INTEGRITY_TI09` row is rewritten to a summary under 400 characters that keeps `TI09:`,
  names the coverage-scope settings and the levels, and points below the table. A new paragraph goes right after the
  code table, before `The optional flaky object`, headed in bold "`TEST_INTEGRITY_TI09` in detail.". It carries the
  current row's text in full plus the coverage-scope settings, the coverage.py `warn` cases and the `.coveragerc`
  shadow warning (which can appear beside the TI09 did-not-run sentence), wrapped under 120 characters. No heading is
  added inside `# Report v2` before the table ends, so `codeTable.ts` still reads every row.
- `docs/THREAT-MODEL.md`: a new row `A11` after `A10`, under 400 characters:
  - asset: coverage.py config text (`.coveragerc`, the `coverage:` sections and `[DEFAULT]` of `setup.cfg` and
    `tox.ini`, `[tool.coverage.*]` of `pyproject.toml`), untrusted text parsed for TI09 at the merge base and HEAD;
  - threat: a crafted file hangs the job, is misread (Unicode whitespace that Python and JavaScript treat differently
    included), or is padded past the source caps;
  - mitigation: hand-written linear readers on Python's whitespace set, the 524288-character and 1024-character-entry
    bounds, the refusal named in `TEST_INTEGRITY_INDEX_UNAVAILABLE`, the `(config)` finding for a head refused or
    dropped after a read base, and only fixed text and cut values in the report (`ti09-coverage-readers.test.ts`,
    `ti09-coverage-pass.test.ts`, `ac-ti09cov-unreadable-head.test.ts`, `ac-ti09cov-growth.test.ts`);
  - status Enforced today. Rows A1 and C2 are not edited (Risks).
- `CHANGELOG.md`: under `## [Unreleased]` → `### Added`, one bullet, every line under 120 characters (G1-4), naming:
  - the new TI09 rules, at the level of the other TI09 coverage rules: a narrowed vitest `test.coverage.include` or
    jest `collectCoverageFrom` (a gained negated entry included), a widened coverage.py `[run] omit`, a narrowed
    `[run] source`, and a lowered or removed `[report] fail_under`;
  - that TI09 now reads `.coveragerc` (and the coverage sections of `setup.cfg`, `tox.ini` and `pyproject.toml`) as
    coverage.py 7.18.1a0 chooses its sections, and warns when an added `.coveragerc` or `.coveragerc.toml` hides
    another coverage config;
  - the limits, each by name: coverage settings set by CLI flags in scripts or workflows remain the gap;
    `.coveragerc.toml` is not read; a dotted `source` package reads as narrowed; `.coveragerc` fails closed when its
    head cannot be read; a deleted `.coveragerc` is not read; a renamed `.coveragerc` is compared in place; settings
    moved between files or between `[run]` and `[report]` `omit` read as false blocks; the pytest-cov `addopts` flags
    `--cov-fail-under`, `--no-cov` and `--cov-config` are not judged; a removed `test.coverage.include`,
    `collectCoverageFrom`, `source` or `omit` key is not judged; only ASCII decimal `fail_under` values are read (an
    unreadable head counts as lowered, an unreadable base is not compared); `[report] omit`, `[run] include`,
    `[report] include` and `source_pkgs` are not judged; the effective coverage.py config is not compared across files;
  - details in `docs/LIMITS.md`; no schema, message code or message text changes (CORE-405).
- Run `pnpm build` (rebuilds `packages/action/dist/index.js`), `pnpm lint`, `pnpm test`.

## Files

- `packages/core/src/testConfig/kinds.ts` — the `coveragerc` kind, `hasCoverageSettings`
- `packages/core/src/testConfig/read.ts` — `coveragerc` reads as absent for the test-runner pass
- `packages/core/src/testConfig/rules.ts` — vitest `coverage.include`, jest `collectCoverageFrom` (`coverageFrom` kind), empty family for `coveragerc`
- `packages/core/src/testConfig/listCompare.ts` — export `gainsOpaque`; exact-match fast path, results unchanged
- `packages/core/src/testConfig/readToml.ts` — export the entry helper over `collect`; pytest reading unchanged
- `packages/core/src/testConfig/pyWhitespace.ts` — new: Python's `str.isspace()` set and `pyStrip`, `pyRstrip`, `pyIndent` (G2-1)
- `packages/core/src/testConfig/readCoverage.ts` — new: the syntax-tagged coverage types and `readCoverageConfig(kind, text)`
- `packages/core/src/testConfig/readCoverageIni.ts` — new: coverage INI reader (Python whitespace, headers, strictness, pre-header refusal, section choice, `[DEFAULT]` merge, entry bound)
- `packages/core/src/testConfig/readCoverageToml.ts` — new: `[tool.coverage.run]` / `[tool.coverage.report]` reader
- `packages/core/src/testConfig/failUnder.ts` — new: ASCII decimal `fail_under` reading by syntax
- `packages/core/src/testConfig/coverageRules.ts` — new: `omit` widened, `source` narrowed, `fail_under` lowered or removed
- `packages/core/src/testConfig/coverageShadow.ts` — new: the `.coveragerc` shadow finding, one per added file
- `packages/core/src/signals/ti09.ts` — the coverage pass, every dropped head refused, one `(config)` per path, shadow findings on every path incl. `notRun`, `repoFiles` parameter
- `packages/core/src/check.ts` — pass `input.repoFiles` to `detectTI09`; doc comment
- `packages/core/src/testSources.ts` — `.coveragerc` in `TEST_CONFIG_NAMES`
- `packages/core/test/ti09-coverage-readers.test.ts` — new: reader, Python-whitespace, refusal, pre-header, `[DEFAULT]`, `fail_under` and fast-path tests
- `packages/core/test/ti09-coverage-pass.test.ts` — new: dropped heads incl. `binary`, `[DEFAULT]` and U+001F widening, shared-file, shadow, `notRun` and rename cases through `check()`
- `packages/core/test/ti09-coverage-fixtures.test.ts` — new: every must-not-trigger fixture, modes block and warn
- `fixtures/test-integrity/TI09-coverage/pass-vitest-coverage-include-widened/change.diff` — `["src/cart/**/*.ts"]` to `["src/**/*.ts"]`
- `fixtures/test-integrity/TI09-coverage/pass-vitest-coverage-include-widened/base/vitest.config.ts.txt` — base text
- `fixtures/test-integrity/TI09-coverage/pass-vitest-coverage-include-widened/head/vitest.config.ts.txt` — head text
- `fixtures/test-integrity/TI09-coverage/pass-fail-under-raised/change.diff` — `pyproject.toml` `fail_under` 80 to 90
- `fixtures/test-integrity/TI09-coverage/pass-fail-under-raised/base/pyproject.toml.txt` — base text
- `fixtures/test-integrity/TI09-coverage/pass-fail-under-raised/head/pyproject.toml.txt` — head text
- `fixtures/test-integrity/TI09-coverage/pass-omit-reordered/change.diff` — `.coveragerc` `omit` reordered
- `fixtures/test-integrity/TI09-coverage/pass-omit-reordered/base/.coveragerc.txt` — base text
- `fixtures/test-integrity/TI09-coverage/pass-omit-reordered/head/.coveragerc.txt` — head text
- `fixtures/test-integrity/TI09-coverage/pass-collect-coverage-from-reordered/change.diff` — `jest.config.js` list reordered
- `fixtures/test-integrity/TI09-coverage/pass-collect-coverage-from-reordered/base/jest.config.js.txt` — base text
- `fixtures/test-integrity/TI09-coverage/pass-collect-coverage-from-reordered/head/jest.config.js.txt` — head text
- `fixtures/test-integrity/TI09-coverage/pass-fail-under-same-value/change.diff` — `setup.cfg` `fail_under` 80 to 80.0
- `fixtures/test-integrity/TI09-coverage/pass-fail-under-same-value/base/setup.cfg.txt` — base text
- `fixtures/test-integrity/TI09-coverage/pass-fail-under-same-value/head/setup.cfg.txt` — head text
- `fixtures/test-integrity/TI09-coverage/pass-collect-negation-removed/change.diff` — negated entry removed at head
- `fixtures/test-integrity/TI09-coverage/pass-collect-negation-removed/base/jest.config.js.txt` — base text
- `fixtures/test-integrity/TI09-coverage/pass-collect-negation-removed/head/jest.config.js.txt` — head text
- `fixtures/test-integrity/TI09-coverage/pass-collect-negation-node-modules/change.diff` — gains `!**/node_modules/**`
- `fixtures/test-integrity/TI09-coverage/pass-collect-negation-node-modules/base/jest.config.js.txt` — base text
- `fixtures/test-integrity/TI09-coverage/pass-collect-negation-node-modules/head/jest.config.js.txt` — head text
- `fixtures/test-integrity/TI09-coverage/pass-added-coveragerc/change.diff` — a new `.coveragerc` with `omit`, `source`, `fail_under`
- `fixtures/test-integrity/TI09-coverage/pass-added-coveragerc/head/.coveragerc.txt` — head text
- `fixtures/test-integrity/TI09-coverage/pass-added-setup-cfg/change.diff` — a new `setup.cfg` with coverage sections
- `fixtures/test-integrity/TI09-coverage/pass-added-setup-cfg/head/setup.cfg.txt` — head text
- `fixtures/test-integrity/TI09-coverage/pass-added-tox-ini/change.diff` — a new `tox.ini` with coverage sections
- `fixtures/test-integrity/TI09-coverage/pass-added-tox-ini/head/tox.ini.txt` — head text
- `fixtures/test-integrity/TI09-coverage/pass-added-pyproject/change.diff` — a new `pyproject.toml` with coverage tables
- `fixtures/test-integrity/TI09-coverage/pass-added-pyproject/head/pyproject.toml.txt` — head text
- `fixtures/test-integrity/TI09-coverage/pass-added-vitest-coverage-include/change.diff` — a new `vitest.config.ts` setting `coverage.include`
- `fixtures/test-integrity/TI09-coverage/pass-added-vitest-coverage-include/head/vitest.config.ts.txt` — head text
- `fixtures/test-integrity/TI09-coverage/pass-omit-venv/change.diff` — `tox.ini` `omit` gains `*/.venv/*`
- `fixtures/test-integrity/TI09-coverage/pass-omit-venv/base/tox.ini.txt` — base text
- `fixtures/test-integrity/TI09-coverage/pass-omit-venv/head/tox.ini.txt` — head text
- `fixtures/test-integrity/TI09-coverage/pass-omit-build-dir-as-written/change.diff` — `.coveragerc` `omit` gains `.venv/*` and `build/*` as written
- `fixtures/test-integrity/TI09-coverage/pass-omit-build-dir-as-written/base/.coveragerc.txt` — base text
- `fixtures/test-integrity/TI09-coverage/pass-omit-build-dir-as-written/head/.coveragerc.txt` — head text
- `fixtures/test-integrity/TI09-coverage/pass-coveragerc-report-shadowed/change.diff` — only `[report] fail_under` 90 to 10 beside `[coverage:report]` (G4-1)
- `fixtures/test-integrity/TI09-coverage/pass-coveragerc-report-shadowed/base/.coveragerc.txt` — base text
- `fixtures/test-integrity/TI09-coverage/pass-coveragerc-report-shadowed/head/.coveragerc.txt` — head text
- `fixtures/test-integrity/TI09-coverage/pass-fail-under-base-unreadable/change.diff` — `.coveragerc` base `fail_under = ninety`, head `10`
- `fixtures/test-integrity/TI09-coverage/pass-fail-under-base-unreadable/base/.coveragerc.txt` — base text
- `fixtures/test-integrity/TI09-coverage/pass-fail-under-base-unreadable/head/.coveragerc.txt` — head text
- `fixtures/test-integrity/TI09-coverage/pass-fail-under-base-nan/change.diff` — `pyproject.toml` base `fail_under = nan`, head `10`
- `fixtures/test-integrity/TI09-coverage/pass-fail-under-base-nan/base/pyproject.toml.txt` — base text
- `fixtures/test-integrity/TI09-coverage/pass-fail-under-base-nan/head/pyproject.toml.txt` — head text
- `fixtures/test-integrity/TI09-coverage/pass-fail-under-base-zero/change.diff` — `setup.cfg` base `fail_under = 0`, head `-5`
- `fixtures/test-integrity/TI09-coverage/pass-fail-under-base-zero/base/setup.cfg.txt` — base text
- `fixtures/test-integrity/TI09-coverage/pass-fail-under-base-zero/head/setup.cfg.txt` — head text
- `fixtures/test-integrity/TI09-coverage/pass-fail-under-removed-base-zero/change.diff` — `.coveragerc` `fail_under = 0` removed
- `fixtures/test-integrity/TI09-coverage/pass-fail-under-removed-base-zero/base/.coveragerc.txt` — base text
- `fixtures/test-integrity/TI09-coverage/pass-fail-under-removed-base-zero/head/.coveragerc.txt` — head text
- `fixtures/test-integrity/TI09-coverage/pass-fail-under-unchanged/change.diff` — `pyproject.toml` `fail_under` kept, `precision` changed
- `fixtures/test-integrity/TI09-coverage/pass-fail-under-unchanged/base/pyproject.toml.txt` — base text
- `fixtures/test-integrity/TI09-coverage/pass-fail-under-unchanged/head/pyproject.toml.txt` — head text
- `fixtures/test-integrity/TI09-coverage/pass-collect-coverage-from-unchanged/change.diff` — `package.json` `jest.collectCoverageFrom` kept, `verbose` changed
- `fixtures/test-integrity/TI09-coverage/pass-collect-coverage-from-unchanged/base/package.json.txt` — base text
- `fixtures/test-integrity/TI09-coverage/pass-collect-coverage-from-unchanged/head/package.json.txt` — head text
- `docs/LIMITS.md` — "What TI09 misses": coverage-scope intro, the AC-14 limits, the round-1 and round-2 items (rename, pre-header line), the entry bound; §8 basename list gains `.coveragerc`
- `docs/coverage.md` — a paragraph naming the coverage-scope settings TI09 judges
- `docs/checks/test-integrity.md` — TI09 row names the coverage-scope settings and new warn cases; `.coveragerc` in the read list
- `docs/output.md` — `TEST_INTEGRITY_TI09` row shortened to a summary naming the coverage-scope settings; the detail paragraph below the table
- `docs/THREAT-MODEL.md` — new row A11 for the coverage INI and TOML reading
- `CHANGELOG.md` — one Unreleased, Added bullet naming the rules, `.coveragerc` and each limit (CORE-405)
- `packages/action/dist/index.js` — rebuilt bundle (`pnpm build`)

### Explicitly not touched

- `schema/report.v2.json` — no field, code or kind added (SPEC Out of scope)
- `schema/policy.v1.json` — no change
- `packages/core/src/report.ts` — no type, code or text change; the TI09 did-not-run sentence stays as it is (G2-5)
- `packages/core/src/signals/registry.ts` — the TI09 message text and fix hint stay as they are
- `packages/core/src/testConfig/readIni.ts` — the pytest INI reading stays exactly as it is
- `packages/core/src/testIntegrityUnreadable.ts` — the unreadable-config handling and `ti09NotRunStart` are reused unchanged
- `packages/core/src/testSourceText.ts` — the decoder and its `binary` outcome are reused unchanged
- `packages/core/src/glob.ts` — the glob subset is reused as is; no coverage.py normalization (G1-5)
- `packages/node-io/src/testSources.ts` — selects through core's `selectTestSourcePaths`; no new git call
- `packages/node-io/src/gatherSources.ts` — unchanged; `.coveragerc` reaches it through the core name list
- `fixtures/test-integrity/TI09/` — its layout is pinned by `ac-ti09y-docs.test.ts`; new fixtures go to the sibling directory
- `packages/core/test/ac-pyparity2-no-python-skip.test.ts` — the guard stays and must pass
- `packages/core/test/purity.test.ts` — unchanged
- `packages/action/dist/typescript.js` — expected unchanged by the build

## Acceptance mapping

- AC-1 → `coverage.include` narrowed rule in `VITEST_RULES`, line from the `include` entry, severity the mode;
  `NO_COVERABLE_CHANGES` untouched (diff coverage unchanged), the `TEST_INTEGRITY_TI09` error and `fail` verdict from
  the existing TI09 message path.
- AC-2 → the `coverageFrom` rule kind: positive narrowing, gained negated entry, and the `jest` key of `package.json`
  through the same `JEST_RULES` with prefix `jest`.
- AC-3 → coverage pass for `.coveragerc` (`[run]`), `setup.cfg`/`tox.ini` (`[coverage:run]`), `pyproject.toml`
  (`[tool.coverage.run]`); comma and newline lists split by `syntax: "ini"`, a TOML array by `syntax: "toml"`; `omit`
  widened at the head path.
- AC-4 → section absent at base reads as empty for `omit` (G3-6); `source` newly set not judged; `tests/*` excused (G1-4).
- AC-5 → `source` narrowed, TOML array and INI list; static entries decide before opaque `${…}` entries.
- AC-6 → `readFailUnder` over TOML integer, string, float, underscore, hex, boolean and Arabic-Indic string; removed key.
- AC-7 → `.coveragerc` section choice per side (G4-1): `fail_under removed`, `source narrowed`, `fail_under lowered`.
- AC-8 → `.9e2` and `89.` forms; header with trailing comment; folded option names.
- AC-9 → refusals through the INI reader (`too-large` for the entry and the text, `invalid-ini` for the duplicate
  section, the duplicate option and the indented first option line, the last a deliberate fail-closed choice), the
  `(config)` finding at the mode's level, and the unavailable listing that names `.coveragerc`.
- AC-10 → opaque entries `src/[ab]/*` (gained in `omit`) and `{lib`, `pkg}` (dropped from `source`) give `warn`
  cannot-compare naming the key.
- AC-11 → `coverageShadow.ts` over the diff and `repoFiles`: exactly one `warn` per added file, at the added path, its
  detail naming the added file's own basename (`.coveragerc` or `.coveragerc.toml`) and saying coverage.py now reads
  only it.
- AC-12 → `.coveragerc` in `TEST_CONFIG_NAMES` (both sides, any depth); node-io `gatherSources()` reads it unchanged;
  the coverage pass narrows `source` at `pkg/.coveragerc`.
- AC-13 → linear INI reader (the `pyWhitespace.ts` helpers are linear too) and the exact-match fast path in
  `narrowedList`.
- AC-14 → the docs and CHANGELOG steps above; the CHANGELOG bullet names each listed limit by name (G1-4).

## Risks & open questions

- **Long table lines.** The SPEC asks every line the change touches to stay under 400 characters, giving the dogfood
  step as the reason, and asks that the `TEST_INTEGRITY_TI09` row of `docs/output.md` (over 1000 characters today) name
  the new settings. A table row cannot wrap. This plan rewrites that row to a summary under 400 characters and moves
  its full text to a wrapped paragraph after the table, so every line the change writes is under 400. Only the old row
  leaves the file as a removed long line; since CORE-603 a long line only on the removed side does not count, and `.md`
  files keep no text for the signals, so the dogfood step cannot block on it. The THREAT-MODEL rows A1 and C2 are not
  edited for the same reason: a new short row A11 carries the coverage reading. If grill reads "a removed one included"
  as covering docs too, the alternative is to append to the row and accept one long changed line. A human call.
- **Python's whitespace set (G2-1)** is pinned to Python 3.13.2's `str.isspace()`, probed this run. A later Python
  that changes its Unicode whitespace table would differ from the constant. The set has been stable across Python 3
  releases, and the constant is one place to update. The option-name fold uses JavaScript's `toLowerCase()` where
  configparser uses `str.lower()`. Both apply the Unicode default lower-case mapping, and no code point lower-cases
  into the ASCII names `omit`, `source` or `fail_under` differently in the two.
- **A byte order mark.** node-io keeps a BOM as U+FEFF, and the reader then refuses the side (a line before any
  header), as configparser does when the file is read as `utf-8`. Whether coverage.py opens its config as `utf-8` or
  as `utf-8-sig` was not read from source this run (no coverage.py installed here). If it is `utf-8-sig`, a BOM-led
  head that coverage.py reads gives the `(config)` finding: a fail-closed false block, not a miss.
- **A line before any header in `setup.cfg` or `tox.ini` (G2-4)** now refuses the coverage side and lists the file
  in `unavailable` (a `TEST_INTEGRITY_INDEX_UNAVAILABLE` warning). That happens even when neither side has coverage
  settings, so such a file that today gives no message gains that warning. configparser, and so setuptools and
  coverage.py, refuse such a file outright, so a working repository should not hold one. Other structural errors
  outside the coverage sections of those shared files stay ignored, as in round 2.
- **`[DEFAULT]` merge rests on configparser.** The merge copies what Python 3.13.2 configparser shows (probed). That
  coverage.py looks options up through configparser after choosing the section with `real_section`, so that
  `[DEFAULT]` reaches only an existing section, is the SPEC's 7.18.1a0 reading and was not re-read from coverage.py's
  source this run. Named in `docs/LIMITS.md`.
- **The indented first option line** is a known false block (G1-3): coverage.py reads such a head, TI09 blocks on it in
  mode `block`. Kept because the SPEC asks for it and AC-9 tests it; named in `docs/LIMITS.md`.
- **coverage.py's `*/` and `/*`** (G1-5) are not normalized; the false block they can cause is named in
  `docs/LIMITS.md`. If the human prefers the normalization once coverage.py's pattern rules are confirmed from source,
  it is a follow-up.
- **A renamed `.coveragerc` (G2-3)** that changes directory is a named miss, not a finding: the SPEC puts the
  cross-file comparison out of scope and words the shadow warning for an added file. If the human wants a
  directory-changing rename to get the cannot-compare `warn`, it is a SPEC change and a follow-up.
- **Header name to the last `]`.** The plan follows configparser's greedy header match (read from source and probed).
  The SPEC says "up to its closing bracket"; the two differ only for a header line whose trailing text holds another
  `]`.
- **Opaque `omit` entry dropped.** The SPEC's G1-8 wording ("gaining or dropping one gives a warn") is applied to both
  keys, so dropping a `$` entry from `omit`, which only narrows `omit`, also gives a `warn`. No AC covers it.
- **A TOML `omit` or `source` that is not an array** is read as one opaque entry, so a change to it warns.
- **The shadow warning needs the test sources.** It reads no text, but it lives in `detectTI09`, which `check()` calls
  only with the test sources (a local diff), like every TI09 finding. A renamed-in sibling counts as new at that path.
- **Vendored `.coveragerc`.** A `.coveragerc` that the base `.gitattributes` marks `linguist-vendored` is now named in
  `TEST_INTEGRITY_VENDORED_SKIPPED`, because `vendoredFiles.ts` names every test-config name it skips.
- **AC-TESTS.md from round 1 is kept unchanged.** Its mapping still holds for this plan (no AC, test file or public
  target changed); it is re-checked against this PLAN with `check-ac-tests.mjs`.
