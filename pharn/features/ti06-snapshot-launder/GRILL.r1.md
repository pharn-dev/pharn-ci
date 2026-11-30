# GRILL — ti06-snapshot-launder

pharn/features/ti06-snapshot-launder/PLAN.md · chain: GREEN (verified by pharn/floor/check-plan-spec-agree.mjs) · lessons: GREEN (verified by pharn/floor/check-plan-lessons.mjs)

skills: mode=none (no-skills); read=[]
grillers: 10 registered, 10 printed (pharn/floor/griller-extract.mjs) — 139039 B of griller files, 72251 B printed; deep omission: 10 pharn-owned, 0 other; left out where present: guarantee-audit (10), machine-readable-emission (10), two-layers (10), layer-1 (10), finding-output (10); kept whole: none

## Deterministic plan scans (`pharn/floor/grill-scan.mjs`)

Advisory: each finding below gates nothing. The scanners detect a pattern's presence on a line; a scanner finding
is not the griller's judgment.

```yaml
- type: FINDING
  rule_id: "P7"
  severity: important
  file: "pharn/features/ti06-snapshot-launder/PLAN.md:84"
  problem: "a hardcoded user-facing string appears in the plan (scan-plan-i18n, i18n griller's deterministic half)"
  evidence: "scan-plan-i18n matched kind jsx-text-literal on line 84"
- type: FINDING
  rule_id: "P7"
  severity: important
  file: "pharn/features/ti06-snapshot-launder/PLAN.md:150"
  problem: "a hardcoded user-facing string appears in the plan (scan-plan-i18n, i18n griller's deterministic half)"
  evidence: "scan-plan-i18n matched kind jsx-text-literal on line 150"
```

- `scan-plan-migrations`: mentions false. Not a finding: whether the plan needs or adequately declares this is the migrations griller's judgment.
- `scan-plan-observability`: mentions false. Not a finding: whether the plan needs or adequately declares this is the observability griller's judgment.

## Findings

<!-- GRILL-FINDINGS:BEGIN — rendered by pharn/floor/grill-findings.mjs from grill-findings.json; do not edit -->
```yaml
- id: G1-1
  type: FINDING
  rule_id: "P7"
  severity: important
  file: "pharn/features/ti06-snapshot-launder/PLAN.md:84"
  problem: "a hardcoded user-facing string appears in the plan (scan-plan-i18n, i18n griller's deterministic half)"
  evidence: "scan-plan-i18n matched kind jsx-text-literal on line 84"
- id: G1-2
  type: FINDING
  rule_id: "P7"
  severity: important
  file: "pharn/features/ti06-snapshot-launder/PLAN.md:150"
  problem: "a hardcoded user-facing string appears in the plan (scan-plan-i18n, i18n griller's deterministic half)"
  evidence: "scan-plan-i18n matched kind jsx-text-literal on line 150"
- id: G1-3
  type: FINDING
  rule_id: "P1"
  severity: important
  file: "pharn/features/ti06-snapshot-launder/PLAN.md:92"
  problem: "No must-not-trigger fixture tells a snapshot surplus apart from mere snapshot presence: in all five pass cases either the base has no strong label, the head has no snapshot label, or the strong count does not fall, so an implementation that fires on any head snapshot (instead of more snapshots than the base) passes every fixture; a case where the base holds toEqual(42) and toMatchSnapshot() and the head drops toEqual(42) but keeps the snapshot would catch it (it may draw a TI05 fewer-assertions finding, so assert only no TI06)."
  evidence: "`pass-snapshot-kept`: `src/cart.test.ts`. The base test has `expect(total(cart)).toEqual(42)` and `expect(cart).toMatchSnapshot()`. At head it keeps both and gains one arrange line"
- id: G1-4
  type: FINDING
  rule_id: "P1"
  severity: minor
  file: "pharn/features/ti06-snapshot-launder/PLAN.md:203"
  problem: "AC-3 and AC-4 say the detail names both toThrow / toThrowError and toThrowErrorMatchingSnapshot, but the gained label alone contains both substrings, so a contains-check passes even when the lost side is missing or wrong; the AC tests should compare the whole detail string the plan already gives."
  evidence: "The detail `toThrow(error) → toThrowErrorMatchingSnapshot` names both."
- id: G1-5
  type: FINDING
  rule_id: "P5"
  severity: minor
  file: "pharn/features/ti06-snapshot-launder/PLAN.md:227"
  problem: "The plan reports toThrowErrorMatchingSnapshot replacing any strong matcher (toEqual included), while the SPEC's Scope sentence lists it only as replacing toThrow(<arg>) or toThrowError(<arg>); the plan names this in its risks but no one has decided it, so it is a question for the human before the build."
  evidence: "`toThrowErrorMatchingSnapshot` replacing a non-throw strong matcher (for example `toEqual`) also triggers under the uniform rule \"strong lost, snapshot gained\"."
- id: G1-6
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/ti06-snapshot-launder/PLAN.md:186"
  problem: "TI06 gains a case users can rely on, but the user-facing descriptions of TI06 (the TI06 row of the signal table in docs/checks/test-integrity.md, and the TEST_INTEGRITY_TI06 row of docs/output.md, which gives toBe(5) by toBeTruthy() as its one example) are left unchanged, so only LIMITS and the CHANGELOG say snapshot replacement is now reported; decide whether those rows should mention it."
  evidence: "`docs/output.md` — the `TEST_INTEGRITY_TI06` message text does not change (SPEC Assumptions)"
- id: G1-7
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/ti06-snapshot-launder/PLAN.md:231"
  problem: "The plan keeps toMatchInlineSnapshot(<value>) neutral only by decision and does not write down why (the value then stands in the test and in the diff, as a toEqual argument does), while the argument-less form it does report is one a test run normally fills in before commit; the doc comment in matcherStrength.ts and the LIMITS entry should carry that reason so a later maintainer does not read it as an oversight."
  evidence: "It stays neutral by decision, and LIMITS must say so plainly."
- id: G1-8
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/ti06-snapshot-launder/PLAN.md:101"
  problem: "After the new case directories are left out of the walk, the pinned test's describe and it titles still say every TI06 fixture gives its base-commit signals, which is no longer true; the plan should say whether the comment beside the set is enough or the titles say every pinned fixture."
  evidence: "add a `ReadonlySet` of the 10 new `TI06/<name>` cases with a comment naming CORE-619, and skip them in `cases()`. `EXPECTED`, `DIGEST` and every other line stay as they are."
- id: G1-9
  type: FINDING
  rule_id: "P1"
  severity: minor
  file: "pharn/features/ti06-snapshot-launder/PLAN.md:31"
  problem: "The new gained list merges the weak surplus with the snapshot surplus and sorts them, but no fixture or label check has both a weak and a snapshot label gained in one pair, so the merge and its order are untested."
  evidence: "The gained list is the weak surplus together with the snapshot surplus, sorted by code unit."
```
<!-- GRILL-FINDINGS:END -->

## Summary (advisory)

What I checked against the live repo this run, so the plan's claims are not taken on trust:

- `labelledAssertions` has one caller, `ti06.ts` (grep over `packages/core/src` and the tests). Widening
  `Labelled.strength` therefore reaches nothing else.
- `matcherBefore` in `callArguments.ts` matches a name as a suffix ending right before `(` with a `.` in front of it.
  So `toThrowErrorMatchingSnapshot(` matches neither `toThrow` nor `toThrowError`, and adding `toMatchInlineSnapshot`
  collides with no other name. The plan's claim holds.
- The TS index writes `expect().toMatchSnapshot()` as an assertion chain (`ac-ts-index-jest.test.ts`). Snapshot
  assertions are therefore counted, and TI05 stays quiet when one assertion replaces another.
- Only `ac-simpler-pairing-regression.test.ts` walks every `fixtures/test-integrity/TI06/` case directory. The other
  TI06 tests name their cases one by one, and `ac-ti0304-docs.test.ts` walks TI03 and TI04 only. One exclusion set is
  enough.
- No fixture anywhere under `fixtures/` replaces a strong matcher with a snapshot matcher. The only snapshot matchers
  are in `TI07/pass-snap-file` and `TI07/pass-snapshot-hint`, where the snapshot is kept and the strong count does not
  fall, and in the ts-index jest fixture. The new rule therefore adds no finding to an existing fixture, golden file
  or Skylos result. That holds more widely than the plan's own grep, which covered three directories.
- `scripts/corpus-run.mjs` fetches each PR's commits from `https://github.com/{repo}.git` (line 8 and line 141).
  The PRECISION note's reason is grounded.
- Nothing in the tests pins the "follow-up CORE-619" phrase. The `TI06_MISSES` phrases in
  `ac-switched-off-docs.test.ts` are not touched by the planned LIMITS edits.

Concerns, highest first:

- **G1-3 (important).** None of the must-not-trigger fixtures tests the one new condition: more snapshot labels at
  HEAD than at the base. A presence-based implementation would pass all five. A sixth pass case in which the strong
  matcher is dropped while an existing snapshot is kept closes this.
- **G1-5 (question for the human).** The plan reports `toThrowErrorMatchingSnapshot` replacing any strong matcher. The
  SPEC's Scope sentence pairs it only with `toThrow(<arg>)` and `toThrowError(<arg>)`. The plan reads the broader rule
  out of the SPEC's first clause and says so in its risks. Someone should confirm that reading before the build.
- **G1-4 and G1-9 (test precision).** For AC-3 and AC-4, a substring check is vacuous, so assert the exact detail. The
  merged gained list (a weak label and a snapshot label gained in one pair) is never exercised.
- **G1-6, G1-7 and G1-8 (honest scope and comprehension).** The user-facing TI06 descriptions are unchanged. The reason
  a valued inline snapshot stays neutral is not written down. The pinned test's title will overstate what it covers.
- **G1-1 and G1-2 are scanner hits.** Both are false positives: the "JSX text" the i18n scanner matched is the
  fixture string `"<b>hi</b>"` that SPEC AC-2 prescribes. It is test data, not a user-facing string. They are kept
  here verbatim because the scanner produced them.

Fit checks with no finding:

- **Architecture and coupling.** The change stays inside the TI06 signal modules, with no new module and no sibling
  reference.
- **Error handling.** The fail-safe is declared: past the 4000-character body cut, or with no call found, the matcher
  stays neutral.
- **Security and privacy.**
  - The detail holds only labels from a fixed table.
  - No new host, input or output is added.
  - The same linear bracket scan reads one more matcher name, so the THREAT-MODEL A1 linearity claim is unchanged.
  - The scanners are clean apart from the two i18n hits above.
- **Performance.** The scan is still one linear pass.
- **Observability.** Nothing to observe at runtime beyond the finding itself.
- **Documentation.** LIMITS, PRECISION and the CHANGELOG are declared. For the gap, see G1-6.

ADVISORY VERDICT: 9 concerns raised (0 blocking-severity, 9 advisory: 3 important, 6 minor), for the human to weigh before /pharn-build. This verdict is model judgment and makes no claim that the plan is sound.
