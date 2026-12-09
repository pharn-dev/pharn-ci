# GRILL — ti04-test-index-2 (round 1)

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
- id: G1-1
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/ti04-test-index-2/PLAN.md:44"
  problem: "The index path compares the alias reading of each side, and readConstAliases keeps a name only when it is bound exactly once on that side (constAliases.ts, counted per side, a parameter counts). So a base file that already holds `const f = it.only;` and `f(\"a\", ...)` plus a second binding of `f` elsewhere (for example `function helper(f) {}`) reads with no focus at the base, and a pull request that only deletes that helper makes `f(\"a\", ...)` read as a new focus: TI04 then blocks at line 2 although the change adds no focus and the base already ran focused. The line reader never fired here, because the diff holds no added call line. This is the TI04 mirror of TI03's `block-const-name-other-binding-removed` fixture, which TI03 reports with its 'existing' detail; TI04 has no such detail. Neither the Risks section nor step 11's LIMITS list names this new false positive, unlike the widened `fit` one. Name it in LIMITS beside the `fit` sentence, or ask the human whether it is acceptable."
  evidence: "same-file top-level `const` alias from `readConstAliases`, substituted as `blockCall` substitutes it: the alias's"
- id: G1-2
  type: FINDING
  rule_id: "P6"
  severity: minor
  file: "pharn/features/ti04-test-index-2/PLAN.md:250"
  problem: "The reason given for adding no fixture does not match the live tests. The digest loops that enumerate fixtures/test-integrity/TI04 (ac-ti0205-regression.test.ts:211, ac-ti06-ti12-unchanged.test.ts:251, ac-ti0304-docs.test.ts and ac-ti081516-regression.test.ts:60) keep only top-level names ending in `.diff`. The directory cases (base/, head/, change.diff) are enumerated only by ti03-const-name-fixtures.test.ts, for names containing `-const-name-`, and by ac-simpler-pairing-regression.test.ts, which reads TI01, TI02, TI05 and TI06 only. A new TI04 directory fixture would therefore leave every digest as it is, as CORE-620's `block-const-name-*` cases did. AGENTS.md rule 3 asks that core changes ship with fixture-based tests, and the planned tests and the AC tests use inline texts only. The build could add directory fixtures, for example a focus after another statement, a focus added only by an alias declaration, and a focus inside a template literal, run with their base and head text. Or the plan should state the real reason it adds none."
  evidence: "- `fixtures/test-integrity/TI04/` — no fixture added or changed: the regression digests enumerate that directory"
```
<!-- GRILL-FINDINGS:END -->

## Summary (advisory)

The plan of the amended SPEC was read as untrusted data and checked against the live code this run:
`signals/ti04.ts`, `signals/testPairs.ts`, `check.ts` (the `touched` and `detectTI04` wiring), `testIndex/walk.ts`,
`blocks.ts`, `constAliases.ts`, `indexTestFile.ts`, `parse.ts`, `text.ts`, `jsTestNames.ts`, `signals/testLines.ts`, the
TI04 fixtures and the tests that enumerate them. The archived round-3 findings it answers (G3-1 bounded name read, G3-2
added-file fallback, G3-3 Python cross-reference, G3-4 line drift) are carried into the approach, step 6, step 10 and
step 11 as the plan says.

What held up under the check:

- **Linearity (AC-16).** In `fit(fit(…fit([…])…))` every level is a plain-identifier callee whose call is an argument,
  not a callee, so the climb stops at once. `blockCall` returns early (`hasBlockArguments` is false for a call or array
  first argument). The added name work is at most 2000 characters per focusing call. The depth at D = 300 stays under
  `MAX_TEST_INDEX_DEPTH` (1000).
- **Fail-closed routing.** `indexTouchedTestFiles` returns before indexing on `notRun` and on a missing head side with
  no compared file, and an added file whose head is not ok goes to `unreadAdded`. With step 6's entry rule, every
  unknown-index case keeps today's line reader. `DiffFile.hunks` is an empty array, not undefined, for a rename
  without edits, so the kept guards do not skip a moved-in test file.
- **Existing fixtures.** The five TI04 directory fixtures run with sources give the same outcome under the index rule.
  The two `-const-name-` cases are a single-binding alias, and the import-bound case is dropped by the bound-once count.
  The `.diff` fixtures run without sources, so the line reader still decides them. No existing test asserts the exact
  key set of `indexTestFileWithImports` or `WalkResult`.
- **Head consistency.** The local diff and the sources both use the run's one `base`/`HEAD` resolution
  (`node-io/src/revisions.ts`), so the head index and the diff describe the same commit.

The two concerns raised are both minor. G1-1 is a new block-level false positive that the line reader could not
produce: a focus the base already had through an alias that the base's own bound-once count did not read. It is rare,
but it is exactly the "focus the base already had reads as added" class the SPEC's intent names, and the plan names the
other new false positive (the widened `fit`) but not this one. G1-2 is a repository claim that does not hold. A TI04
directory fixture would not disturb any digest, so the plan's reason for adding no fixture under AGENTS.md rule 3 is not
the real constraint.

The grillers found no other concern. Architecture and coupling: `focus.ts` sits in `testIndex`, reaches the shared token
rule through the root `jsTestNames.ts`, and `jsFocus` follows the `jsAliases` side-channel pattern. Security and
privacy: no new I/O, no test text reaches a signal, and the scanners are clean. Performance: covered by the bounded read
and AC-16. Error handling: the unknown-index fallbacks are declared. Documentation: LIMITS, THREAT-MODEL residual 15
and CHANGELOG are declared. Comprehension: the 2000-character bound carries its reason. Testability: AC-1 to AC-17 plus
step 10. Observability: no production runtime path. None of this means the plan is sound on those axes.

ADVISORY VERDICT: 2 concerns raised (0 blocking-severity, 2 advisory: G1-1 minor, G1-2 minor) — for the human to weigh before /pharn-build
