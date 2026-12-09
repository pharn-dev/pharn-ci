# GRILL — ti04-test-index-2 (round 2, re-plan from r1)

Plan: `pharn/features/ti04-test-index-2/PLAN.md` · chain: GREEN (verified by pharn/floor/check-plan-spec-agree.mjs) · lessons: GREEN (verified by pharn/floor/check-plan-lessons.mjs)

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
- id: G2-1
  type: FINDING
  rule_id: "P1"
  severity: minor
  file: "pharn/features/ti04-test-index-2/PLAN.md:165"
  problem: "touchedTestEntries (signals/testPairs.ts) puts a `renamed` entry whose old path is not a test file into the added set, so under step 6 such a file gets a jsFocus entry with base [] and every focus anywhere in its HEAD text, including the unchanged lines git shows only as rename similarity, now gives TI04 where today's line reader reads only the added hunk lines. The SPEC's Assumptions name this case as intended, but no AC, no case of test-index-focus.test.ts or ti04-index-fixtures.test.ts, and no CHANGELOG or LIMITS sentence pins or names it: the mapping covers only an `added` entry (AC-9). The build could add one fixture case or unit assertion for a file renamed into a test path that already held a focus, so the new firing stays deliberate."
  evidence: "for an added JS/TS file whose head indexed (base `[]`)"
```
<!-- GRILL-FINDINGS:END -->

## Summary (advisory)

This round re-grills a plan that revised `PLAN.r1.md` for the two r1 findings triaged `replan`. Both are addressed in
the plan's text: r1 G1-1 (the false positive when another binding of an alias name is removed) is in Risks, step 2,
step 11 and fixture case 4; r1 G1-2 (no fixture, for a reason that was wrong) is now six `-index-` case directories
and `ti04-index-fixtures.test.ts`. Its claims about the tests that list `fixtures/test-integrity/TI04/` were checked
against the live tree this run: the digest tests keep only top-level `.diff` names, and `ti03-const-name-fixtures.test.ts`
lists only names that hold `-const-name-`. The case 4 behaviour it pins follows from `readConstAliases`, which counts a
parameter as a binding.

Checked against the live code this run, with no finding:

- `walkTestFile` visits every node through `forEachChild` and parses with parent nodes set, so a per-`CallExpression`
  check sees every call, and the climb can read `node.parent`.
- A refusal from `indexTestFileWithImports` stays exactly `{ result, imports }`, which `exercise-imports.test.ts`
  pins. No existing test deep-equals a parsed result or a `TouchedTests` object, so the new `focus` and `jsFocus`
  fields break none.
- The existing TI04 case directories run with both sides (`block-const-name-it-only`, `block-const-name-only-member`,
  `pass-const-name-only-kept`, `pass-const-name-import-bound`, `block-test-mts-it-only`) keep their expected result
  under the identity comparison. No TI03 const-name case holds a focus spelling.
- The CORE-620 alias AC tests (`ac-ti03const-spellings`, `-bound-once`, `-name-grammar`, `-plain-runner`, `-unused`)
  keep their result on the index path.
- The fallback stays the same with `notRun`, a head side that is unavailable, and an added file that is refused or
  dropped.
- AC-16's nesting depth (300) is under `MAX_TEST_INDEX_DEPTH` (1000). `blockCall` reads no name for a call whose
  arguments are not block-like.

The one concern (G2-1, minor) is a testing gap. A file renamed into the test paths from a path that is not a test file
counts as added. Its whole HEAD text is then read for a focus, which today's line reader never did. The SPEC means
this, but nothing pins it or names it for users.

The grillers raise nothing further: architecture, coupling and comprehension found no misfit, and the 2000-character
bound has its reason written down. Documentation, error handling (never fail open) and testability are declared.
Observability, privacy and security have no surface here.

Note for the build: CI runs this PR's own action (`uses: ./`, `test-integrity: block`). The new test files are
therefore judged by the indexed TI04, which reads calls rather than line starts. Focus spellings kept inside strings,
as the plan says, stay safe there.

ADVISORY VERDICT: 1 concern raised (0 blocking-severity, 1 advisory) — for the human to weigh before /pharn-build
