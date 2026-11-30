# GRILL — ti09-coverage-scope (round 2)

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
- id: G2-1
  type: FINDING
  rule_id: "P2"
  severity: important
  file: "pharn/features/ti09-coverage-scope/PLAN.md:113"
  problem: "The coverage INI reader says names, values and header lines are 'stripped' without saying by which whitespace set, and JavaScript trim() and the \\s class differ from Python's str.strip() and configparser's indentation test: Python treats U+001C to U+001F and U+0085 as whitespace and U+FEFF not, JavaScript the reverse; probed this run (Python 3.13.2 configparser), the head line 'omit<U+001F> = src/billing/*' under [run] reads as omit = src/billing/* while trim() leaves the name 'omit<U+001F>', and a line '<U+001F>[coverage:report]' right after another header opens a [coverage:report] section that hides [report] fail_under = 90, which a trim()-based header test does not see, so a crafted head silently widens omit or drops the fail_under gate; the plan should define strip, the indentation measure, the comment test and the header test on Python's whitespace set exactly (or refuse a line holding U+001C to U+001F, U+0085 or U+FEFF as invalid-ini) and add a reader test for each."
  evidence: "An option line is split at its first `=` or `:`; the name is stripped and folded to lower case, the value stripped."
- id: G2-2
  type: FINDING
  rule_id: "P6"
  severity: minor
  file: "pharn/features/ti09-coverage-scope/PLAN.md:71"
  problem: "The live-state list of test-source drop reasons omits `binary`, which core's TestSourceDropReason holds and node-io sets when a blob has a 0x00 byte or is not well-formed UTF-8 (testSourceText.ts), and the G1-2 dropped-head enumeration and the planned ti09-coverage-pass.test.ts cases name only too-large, over-file-cap and over-total-cap; a NUL byte in a .coveragerc comment line drops the head as binary while coverage.py still reads the file, so the coverage pass must treat every drop reason, binary included, as a refused head, and a binary dropped head deserves its own test."
  evidence: "The drop reasons are `unsafe-path`, `missing`, `too-large`, `over-file-cap`, `over-total-cap`."
- id: G2-3
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/ti09-coverage-scope/PLAN.md:215"
  problem: "A renamed .coveragerc is compared base text to head text as if it stayed in place, and the shadow warning looks only at entries with status added, yet coverage.py reads only the .coveragerc of the directory it runs in, so renaming the root .coveragerc into a subdirectory drops its whole config (fail_under included) with no finding, and renaming a nested one to the root shadows a root setup.cfg, tox.ini or pyproject.toml with no warning; docs/LIMITS.md 'Moving a config' covers delete-plus-add only, so the plan should name both rename cases in docs/LIMITS.md (or ask the human whether a rename that changes the directory should get the cannot-compare warn)."
  evidence: "for each diff entry with status `added` whose basename is `.coveragerc` or `.coveragerc.toml`"
- id: G2-4
  type: FINDING
  rule_id: "P5"
  severity: minor
  file: "pharn/features/ti09-coverage-scope/PLAN.md:116"
  problem: "The strictness rule lists 'a line before any header' among the checks that in setup.cfg and tox.ini apply only to the coverage: sections and [DEFAULT], but a line before any header belongs to no section, so the plan leaves open whether such a line refuses the coverage reading of a shared file; configparser, and therefore coverage.py, refuses the whole file for it, so the fail-closed choice is to refuse the coverage side (the pytest reading stays untouched), stated and tested."
  evidence: "Strictness (G1-5): in `.coveragerc` every section is checked, and a duplicate section name, a duplicate option name (after folding) within a section, an option line with no `=` or `:` or with an empty name, a line before any header,"
- id: G2-5
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/ti09-coverage-scope/PLAN.md:223"
  problem: "Returning the shadow finding on the notRun path puts a TI09 warn beside report.ts's 'TI09 did not run (...), so loosened test settings are not checked' sentence in the same report, and adding a .coveragerc is itself a touched dedicated config that makes TI09 notRun when a side of the sources is unavailable, so this pairing is the common case of that path; the plan should say the two coexist on purpose (and that the sentence is not reworded, since message texts stay) or drop the shadow finding on notRun, and pin the choice in a test."
  evidence: "the warning is computed before the no-candidate return and is also returned on the `notRun` path, since it reads no text."
```
<!-- GRILL-FINDINGS:END -->

## Summary (advisory)

Round 2 re-plans all nine round-1 findings (`grill-triage.r1.json`, every one `replan`), and each is addressed in the
plan's "What changed from round 1": the `[DEFAULT]` merge, dropped heads routed to the coverage pass, the indented
first option kept as a stated fail-closed choice, the CHANGELOG bullet naming each AC-14 limit, the `*/` and `/*`
false block named in LIMITS, the shadow text naming the added file's own basename, the empty-name and `[]` refusals,
the as-written build-directory fixture, and the syntax-tagged `CoverageValue`. The live-state claims checked this run
hold (`ti09.ts` loop and `lostAtHead` gate, `keyFindings` early return, quadratic `narrowedList`/`widenedList`,
private `gainsOpaque`, `TEST_CONFIG_NAMES`, `measureGrowth`, `readToml`'s `NUMBER` regex giving `opaque` for `0x5A`),
except the drop-reason list (G2-2). The exact-match fast path keeps every result: an equal static entry covers itself
under all three list modes.

The one important concern is G2-1: the new INI reader is meant to read text the way Python's configparser does, but
"stripped" is not tied to Python's whitespace set. Python strips U+001C to U+001F and U+0085 and keeps U+FEFF, and
JavaScript does the opposite. A probe this run showed an invisible control character letting a head widen `omit` or
add a `[coverage:report]` section (dropping `fail_under`) that a `trim()`-based reader does not see. That is a silent
pass, not a false block. The four minor concerns: `binary` is missing from the dropped-head list and its tests (G2-2);
a `.coveragerc` renamed across directories is not judged and not named in LIMITS (G2-3); it is unclear whether a line
before any header refuses the coverage reading of `setup.cfg` or `tox.ini` (G2-4); and the shadow warning sits beside
the "TI09 did not run" sentence on the notRun path (G2-5).

The plan's own open questions stay for the human: the long `docs/output.md` row moved to a paragraph, a dropped opaque
`omit` entry warning, the `[DEFAULT]` merge resting on the configparser probe, and the header name taken up to the
last `]`.

Grillers: architecture, coupling, documentation, comprehension, error-handling, observability, performance, privacy
and security raised nothing separate (new modules sit under `testConfig/` and are reached from `ti09.ts`; the docs
and refusals are declared; the scans are linear and the growth test bounds them; no PII or secret); testability found
a verification approach present, and its adequacy gaps are G2-1 and G2-2.

ADVISORY VERDICT: 5 concerns raised (0 blocking-severity, 1 important, 4 minor), for the human to weigh before
/pharn-build. The floor results in the header are separate from these counts.
