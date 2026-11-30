# GRILL — ti09-coverage-scope (round 3)

Plan: `pharn/features/ti09-coverage-scope/PLAN.md` · chain: GREEN (verified by pharn/floor/check-plan-spec-agree.mjs) · lessons: GREEN (verified by pharn/floor/check-plan-lessons.mjs)

mode: full (`/pharn-grill ti09-coverage-scope`, run by `/pharn-loop`), round 3 (`grill-round.mjs current`: `round: 3`, `replan_from: "r2"`)

skills: mode=none (no-skills); read=[]

grillers: 10 registered, 10 printed (pharn/floor/griller-extract.mjs) — 139039 B of griller files, 72251 B printed; deep omission: 10 pharn-owned, 0 other; left out where present: guarantee-audit (10), machine-readable-emission (10), two-layers (10), layer-1 (10), finding-output (10); kept whole: none

## Deterministic plan scans (`pharn/floor/grill-scan.mjs`)

Advisory: each finding below gates nothing. The scanners detect a pattern's presence on a line; a scanner finding
is not the griller's judgment.

Findings: none (no secrets, PII or i18n scanner hit).

- `scan-plan-migrations`: mentions false. Not a finding: whether the plan needs or adequately declares this is the migrations griller's judgment.
- `scan-plan-observability`: mentions false. Not a finding: whether the plan needs or adequately declares this is the observability griller's judgment.

## Findings

<!-- GRILL-FINDINGS:BEGIN — rendered by pharn/floor/grill-findings.mjs from grill-findings.json; do not edit -->
```yaml
- id: G3-1
  type: FINDING
  rule_id: "P2"
  severity: important
  file: "pharn/features/ti09-coverage-scope/PLAN.md:233"
  problem: "`[run] source` is compared with narrowedList in the `testpaths` mode, where `*` and `?` are glob characters, but coverage.py reads each `source` entry literally as a directory or a package name (its documented behaviour, not verified from coverage.py source in this run), so a head that replaces `lib` with `l*` or `li?` keeps every base entry covered while coverage.py stops measuring `lib`; probed this run, the live narrowedList([src, lib], [src, l*], \"testpaths\") and narrowedList([src, lib], [src, li?], \"testpaths\") both return null, so the change gets no TI09 finding and untested code under lib leaves the report; the plan should compare `source` entries without glob matching (equal, or a parent directory) or treat a `source` entry holding `*` or `?` as opaque so the dropped static entry decides (a human call if that is read as widening the SPEC's G1-8 list), with a test for each form."
  evidence: "`narrowedList(baseStatic, headStatic, \"testpaths\")` (a directory covers what is under it; `mypkg.sub` to `mypkg`"
- id: G3-2
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/ti09-coverage-scope/PLAN.md:283"
  problem: "A rename between two coverage config kinds, such as `setup.cfg` or `tox.ini` renamed to `.coveragerc` (where coverage.py still reads the moved `[coverage:run]` and `[coverage:report]` sections), is skipped entirely: candidatesOf keeps a rename only when the old and new basenames are the same kind, and the shadow warning ignores renamed entries, so such a rename can drop `fail_under` or narrow `source` with no finding; the planned docs/LIMITS.md rename item names only a renamed `.coveragerc`, so the cross-kind rename should be named there too (or given the cannot-compare warn, a human call)."
  evidence: "**A renamed `.coveragerc` (G2-3)** gives no shadow warning, even when the rename changes its directory. It is"
- id: G3-3
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/ti09-coverage-scope/PLAN.md:430"
  problem: "coverage.py reads the first of `.coveragerc`, `setup.cfg`, `tox.ini` and `pyproject.toml` that holds its settings (its documented order, not verified from source in this run), so a `setup.cfg` or `tox.ini` that the PR adds with coverage sections, or that gains a coverage section setting no judged key, beside a `tox.ini` or `pyproject.toml` holding coverage settings hides those settings, `fail_under` included, with no finding, since only an added `.coveragerc` gets the shadow warning; the planned LIMITS wording 'beyond the added-file warning' lets a reader assume the warning covers shadowing in general, so this case should be named concretely in docs/LIMITS.md."
  evidence: "`[report] include`, `source_pkgs` not judged; the full effective-config comparison across files not done, beyond"
- id: G3-4
  type: FINDING
  rule_id: "P3"
  severity: minor
  file: "pharn/features/ti09-coverage-scope/PLAN.md:213"
  problem: "The 1024-character entry bound needs the INI list split (commas and newlines, each part stripped), which the plan places in coverageRules.ts, yet the readers apply the bound, so either the readers re-implement the split or a reader imports the rules module; the plan should name one home for the split (for example readCoverage.ts) that both the readers' bound and the rules use, so the entries that are bounded and the entries that are compared cannot drift apart."
  evidence: "An entry longer than 1024 characters refuses that side as `too-large` (G3-1). The readers apply this to the `omit`"
```
<!-- GRILL-FINDINGS:END -->

## Summary (advisory, model judgment)

Round 3 checked the five round-2 replans against the live tree and found each one addressed in the plan. G2-1 is
addressed by `pyWhitespace.ts` with the 29-code-point set, counted again this run. G2-2 is addressed by all six drop
reasons, `binary` included. G2-3 is addressed by the same-kind rename as a named LIMITS item. G2-4 is addressed by the
pre-header refusal of the coverage side only. G2-5 is addressed by the shadow warning coexisting with the did-not-run
sentence. Live reads this run backed the plan's claims about `ti09.ts`
(`candidatesOf`, `sideText`, `lostAtHead`, the `notRun` branch), `read.ts` (the exhaustive kind switch),
`kinds.ts`, `readIni.ts` (left unedited), `listCompare.ts` (the fast path keeps every result: an equal static entry
covers itself in every mode) and `testSources.ts`. `detectTI09` has only one caller, `check.ts`, so the new
`repoFiles` parameter breaks no test.

The one important concern is G3-1. The `source` rule reuses the `testpaths` list mode, which glob-matches `*` and
`?`. coverage.py's `source` names directories or packages literally, so a crafted head entry such as `l*` evades the
narrowed rule. That is a fail-open path through the rule this increment adds. The probe was run on the live
`narrowedList`. That coverage.py does not glob `source` comes from its documentation: coverage.py is not installed
here, so it was not read from source. G3-2 and G3-3 are honest-scope gaps for the LIMITS text: a rename between coverage
config kinds, and shadowing by an added or newly coverage-bearing `setup.cfg` or `tox.ini`. Both sit inside the SPEC's
out-of-scope cross-file comparison, but the planned LIMITS wording does not name them. G3-4 asks for one home for the
INI list split, so that the entry bound and the comparison read the same entries.

Grillers. Testability: a verification approach is present (AC-TESTS mapping, three build-owned test files, the
fixtures), and the adequacy gap is G3-1. Architecture and coupling: the new modules stay under `testConfig/`, no shared
mutable state, and the one concern is G3-4. Security: the scanners were clean, and the concern is G3-1. Error
handling: refusal paths are declared for every reader, with the `(config)` finding and the unavailable listing.
Documentation: docs, LIMITS, THREAT-MODEL and CHANGELOG are declared, and the additions are G3-2 and G3-3.
Comprehension: the 1024 and 29-code-point constants carry their rationale (G3-1 of the SPEC and the Python 3.13.2
probe). Performance: linear readers plus the exact-match fast path, measured by AC-13. Observability: not applicable
(pure core, no runtime service). Privacy and i18n: no concern.

ADVISORY VERDICT: 4 concerns raised (0 blocking-severity, 1 important, 3 minor). These are for the human to weigh
before /pharn-build. The floor results in the header are this run's only deterministic grill claims. This log makes no
claim that the plan is sound.
