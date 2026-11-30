# GRILL — ti09-coverage-scope (round 1)

Plan: `pharn/features/ti09-coverage-scope/PLAN.md` · chain: GREEN (verified by pharn/floor/check-plan-spec-agree.mjs) · lessons: GREEN (verified by pharn/floor/check-plan-lessons.mjs)

skills: mode=none (no-skills); read=[]
grillers: 10 registered, 10 printed (pharn/floor/griller-extract.mjs) — 139039 B of griller files, 72251 B printed; deep omission: 10 pharn-owned, 0 other; left out where present: guarantee-audit (10), machine-readable-emission (10), two-layers (10), layer-1 (10), finding-output (10); kept whole: none

## Deterministic plan scans (`pharn/floor/grill-scan.mjs`)

Advisory: each finding below gates nothing. The scanners detect a pattern's presence on a line; a scanner finding
is not the griller's judgment.

Findings: none (no secrets, PII or i18n scanner hit).

- `scan-plan-migrations`: mentions false. Not a finding: whether the plan needs or adequately declares this is the migrations griller's judgment.
- `scan-plan-observability`: mentions false. Not a finding: whether the plan needs or adequately declares this is the observability griller's judgment.

## Findings

The `problem` and `evidence` fields below quote or describe the plan, which is untrusted. They are data for the human
to read, not instructions to anyone.

<!-- GRILL-FINDINGS:BEGIN — rendered by pharn/floor/grill-findings.mjs from grill-findings.json; do not edit -->
```yaml
- id: G1-1
  type: FINDING
  rule_id: "P2"
  severity: important
  file: "pharn/features/ti09-coverage-scope/PLAN.md:93"
  problem: "The coverage INI reading ignores the configparser [DEFAULT] section, whose options Python's configparser shows in every existing section, so a PR that adds omit = src/billing/* under [DEFAULT] next to an existing [run] or [coverage:run] widens coverage.py's omit with no TI09 finding (probed this run: Python 3.13.2 configparser has_option('run','omit') is True and get returns the DEFAULT value); the SPEC does not name [DEFAULT] either, so the human decides: merge [DEFAULT] into each chosen section as configparser does, treat a [DEFAULT] omit/source/fail_under as a cannot-compare warn, or name it in docs/LIMITS.md."
  evidence: "Section choice (G4-1): for `.coveragerc`, `run` is `[coverage:run]` when that section exists, else `[run]`; `report` likewise, and the section not chosen is ignored entirely. For `setup.cfg` and `tox.ini` only `[coverage:run]` and `[coverage:report]` are read."
- id: G1-2
  type: FINDING
  rule_id: "P7"
  severity: important
  file: "pharn/features/ti09-coverage-scope/PLAN.md:69"
  problem: "The plan does not say that the coverage pass treats a head the test sources dropped (sideText reasons too-large, over-file-cap, over-total-cap, unsafe-path, or missing for the dedicated .coveragerc) as refused; in today's loop that refusal yields lostAtHead only when the test-runner baseContainer is non-null, which it never is for .coveragerc or for a setup.cfg/tox.ini/pyproject.toml with no pytest section, so a head padded past node-io's caps (or pushed past the total cap by other test files) would give no (config) finding in production while the text-based AC-9 tests still pass; name the dropped-head path and add a test with a dropped head entry."
  evidence: "given at most once per path: the coverage pass adds `lostAtHead` only when the base coverage settings were read (a `run` or `report` section present) and the head is refused, and only if the test-runner pass did not already add one."
- id: G1-3
  type: FINDING
  rule_id: "P6"
  severity: important
  file: "pharn/features/ti09-coverage-scope/PLAN.md:89"
  problem: "The plan, following the SPEC's G1-7, refuses an indented first option line \"as configparser does\", but a probe this run shows Python 3.13.2 configparser accepts '[run]\\n  omit = x\\n' as {'run': {'omit': 'x'}}, so AC-9's fifth case would make TI09 block on a config coverage.py reads normally; this is a document-versus-live-behaviour mismatch for the human to settle (keep G1-7 as a deliberate fail-closed choice and reword its rationale, or drop the refusal and that AC-9 case)."
  evidence: "before any header, or an indented first option line of a section refuses the text as `invalid-ini`."
- id: G1-4
  type: FINDING
  rule_id: "P1"
  severity: important
  file: "pharn/features/ti09-coverage-scope/PLAN.md:291"
  problem: "AC-14 asks the CHANGELOG Unreleased section to name the new TI09 coverage-scope rules, .coveragerc as newly read, and the limits listed above it, but the planned bullet names only the fail-closed limit and points to docs/LIMITS.md for the others, so an AC-14 test that looks for the named limits in the CHANGELOG can fail, or the test has to be loosened to a pointer."
  evidence: "coverage config; `.coveragerc` fails closed when its head cannot be read; the limits are in `docs/LIMITS.md`; no schema, message code or message text changes (CORE-405)."
- id: G1-5
  type: FINDING
  rule_id: "P6"
  severity: minor
  file: "pharn/features/ti09-coverage-scope/PLAN.md:123"
  problem: "omit is compared with compileGlob, where * never crosses /, but coverage.py's file patterns (as documented, not verified against the source in this run) treat a leading */ as **/ and a trailing /* as /**, so a base */migrations/* or src/* already covers a head src/app/migrations/* or src/billing/* in coverage.py while compileGlob reports widened, a false block; the plan should either normalize these two forms before the glob compare or name the false block in docs/LIMITS.md."
  evidence: "Then `widenedList(baseStatic, headStatic, \"glob\")`; `widened` → finding. Else a gained opaque entry"
- id: G1-6
  type: FINDING
  rule_id: "P1"
  severity: minor
  file: "pharn/features/ti09-coverage-scope/PLAN.md:167"
  problem: "The shadow-warning detail is written with the fixed text \"the added .coveragerc\" although AC-11's second case adds .coveragerc.toml and requires the detail to say coverage.py now reads only the added file; also \"Each hit gives one warn finding\" conflicts with naming every sibling in one detail joined with \"and\", so the number of findings per added file is ambiguous next to AC-11's \"exactly one\"."
  evidence: "line null, detail `(config) cannot be compared: coverage.py now reads only the added .coveragerc, so the coverage settings of pyproject.toml beside it no longer apply.` (the siblings named in code-unit order, joined with `and`; only fixed basenames, no PR text)."
- id: G1-7
  type: FINDING
  rule_id: "P6"
  severity: minor
  file: "pharn/features/ti09-coverage-scope/PLAN.md:84"
  problem: "Two configparser refusals are not mirrored by the INI reader: an option line with an empty name (\"= x\", a ParsingError in Python 3.13.2, probed this run) and a header line \"[]\" (SECTCRE needs at least one character, so configparser parses it as an option line and refuses it), while the plan's header rule (starts with [ and holds a ]) would take \"[]\" as a section with an empty name."
  evidence: "An option line is split at its first `=` or `:`; the name is stripped and folded to lower case, the value stripped."
- id: G1-8
  type: FINDING
  rule_id: "P1"
  severity: minor
  file: "pharn/features/ti09-coverage-scope/PLAN.md:344"
  problem: "The SPEC's must-not-trigger constraint covers an omit entry naming only a build or dependency directory as written and also after a leading */ is stripped, but the fixture list has only the */.venv/* form, so the as-written form (for example .venv/* or build/*) has no must-not fixture."
  evidence: "`fixtures/test-integrity/TI09-coverage/pass-omit-venv/change.diff` — `tox.ini` `omit` gains `*/.venv/*`"
- id: G1-9
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/ti09-coverage-scope/PLAN.md:97"
  problem: "The INI reader returns options as { text, line } and the TOML reader as a ConfigValue with a line, but the shared CoverageSection type in readCoverage.ts is not specified, and the list rules differ by syntax (an INI string is split on commas and newlines, a TOML string is one opaque entry), so the type must carry the syntax or the INI text risks being read as a TOML string."
  evidence: "Each chosen section is a map from the folded option name to `{ text, line }` (the joined raw value and the 1-based line of the option)."
```
<!-- GRILL-FINDINGS:END -->

## Summary (advisory)

The plan holds together and builds on what is already in the code. I checked its claims about live state this run: the
`detectTI09` loop and its `lostAtHead` handling, `keyFindings` returning early when the head is unset, the order inside
`narrowedList` (opaque entries first) that the plan works around by comparing static entries only, `gainsOpaque` being
private, `TEST_CONFIG_NAMES`, `check.ts:440` and `measureGrowth` at `growth.ts:60`. All of them match. The vitest and
jest rules fit the existing rule table. The coverage.py work sits in new single-purpose modules beside `readToml`/`readIni`,
and the list compare is reused. The exact-match `Set` shortcut is what makes AC-13 linear, and its no-change argument holds:
an entry equal to itself is covered under every mode.

The four important concerns:

- **`[DEFAULT]` (G1-1).** configparser shows `[DEFAULT]` options in every section that exists. The plan reads only the
  chosen sections, so adding `omit` under `[DEFAULT]` escapes the rule this feature adds. The SPEC is silent on it, so the
  human picks: merge, warn, or name it as a limit.
- **A head the sources dropped (G1-2).** In production the size and count caps can drop a padded `.coveragerc` (or a
  setup.cfg holding only coverage settings) from the test sources. Today that refusal gives the `(config)` finding only
  when the pytest pass read a base container. The plan has to route the dropped-head outcome into the coverage pass too,
  or this config fails open in production even though the AC-9 tests pass.
- **G1-7 against the live configparser (G1-3).** Python 3.13.2 accepts an indented first option line. Refusing it is a
  false fail-closed. This is the owner's decision G1-7, so the human decides whether to keep it, with an honest rationale,
  or drop it.
- **CHANGELOG and AC-14 (G1-4).** The bullet points to LIMITS.md instead of naming the limits.

The minor items: coverage.py's `*/` and `/*` pattern forms (G1-5, a possible false block), the shadow detail text for
`.coveragerc.toml` and how many findings each added file gives (G1-6), two configparser edge cases (G1-7), one missing
must-not fixture (G1-8), and the unspecified `CoverageSection` value shape (G1-9).

Two of the plan's own open questions, for the human:

- **Header name.** The plan's open question about the header name is settled by a probe this run. Python's configparser
  takes the header name up to the last `]` on the line (`[coverage:report]  # gate ]x` names `coverage:report]  # gate `),
  which matches the plan.
- **The long-line question** (rewriting the 1074-character `TEST_INTEGRITY_TI09` row of `docs/output.md` to a summary
  plus a paragraph) stays a human call, as the plan flags. Only `ac-ti09y-docs.test.ts` reads that row, and it checks for
  `TI09:` only. So the rewrite breaks no existing test, provided the new row still names the coverage-scope settings for
  AC-14.

The griller axes where I raised nothing: architecture (fit recognized), coupling (clean seams; the single `unavailable`
map and the one-`(config)`-per-path rule are explicit), documentation (declared), observability (no runtime service;
refusals surface in `TEST_INTEGRITY_INDEX_UNAVAILABLE`), performance (linear readers and compare, covered by AC-13),
privacy (nothing), security (scanner clean; G1-1 is the one security concern), testability (present; adequacy gaps are
G1-2 and G1-8).

ADVISORY VERDICT: 9 concerns raised (0 blocking-severity, 4 important, 5 minor), for the human to weigh before /pharn-build. This is model judgment, not a guarantee about the plan's quality.
