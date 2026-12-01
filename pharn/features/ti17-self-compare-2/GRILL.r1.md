# GRILL — ti17-self-compare-2 (round 1)

Plan: `pharn/features/ti17-self-compare-2/PLAN.md` · chain: GREEN (verified by pharn/floor/check-plan-spec-agree.mjs) · lessons: GREEN (verified by pharn/floor/check-plan-lessons.mjs)

mode: full (/pharn-grill ti17-self-compare-2)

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
  severity: important
  file: "pharn/features/ti17-self-compare-2/PLAN.md:145"
  problem: "The must-trigger fixture warn-self-nested-opener pins a self-comparison nested inside another assertion as reported, while the SPEC lists the nested forms out of scope and the plan's own LIMITS bullet (step 8) names 'the mirrored or nested forms' as missed, so the fixture and the docs would contradict each other; either LIMITS says a nested self-comparison behind a dot-prefixed opener is read, or the resumption is pinned another way."
  evidence: "`warn-self-nested-opener` (`expect(a).toBe(b.expect(c).toBe(c));`, pins the `L - 1` resumption) ... the other spellings out of scope (`.resolves`/`.rejects`, `node:assert`, chai, `assertIs`, `assertEquals`, the mirrored or nested forms)"
- id: G1-2
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/ti17-self-compare-2/PLAN.md:87"
  problem: "The assertEqual reader accepts any receiver and a bare call (any `assertEqual(` after a non-word character), wider than the SPEC's `self.assertEqual(E, E)`, and the planned LIMITS bullet does not say so; a reader of the docs cannot tell that `tc.assertEqual(r, r)` or a bare `assertEqual(r, r)` also warns."
  evidence: "for each `assertEqual(` whose preceding character is not a word character (`self.assertEqual(` and a bare `assertEqual(`)"
- id: G1-3
  type: FINDING
  rule_id: "P1"
  severity: minor
  file: "pharn/features/ti17-self-compare-2/PLAN.md:176"
  problem: "Step 8 says to rewrite the TI06 tautology bullet but does not say its bold opener stays, while the AC-9 test in AC-TESTS.md finds that bullet by the line starting `- **Tautologies are literal.**`; a rewrite that renames the bullet fails AC-9 for a reason unrelated to the behaviour."
  evidence: "Rewrite the TI06 \"Tautologies are literal\" bullet: `expect(x).toBe(x)` and `assert x == x` are not TI06's; TI17 reports them"
- id: G1-4
  type: FINDING
  rule_id: "P1"
  severity: minor
  file: "pharn/features/ti17-self-compare-2/PLAN.md:191"
  problem: "SPEC AC-9 asks LIMITS to name a comparison that can fail at run time 'as missed', but the plan writes it 'as wrong rather than missed ... still reported', which is the accurate description of a false positive; the human should confirm which wording AC-9 means so the AC test and the doc agree."
  evidence: "and, as wrong rather than missed, a comparison that can fail at run time (a `NaN` compared with `==` in Python, a custom `__eq__`, a getter that returns a new value), which is still reported."
- id: G1-5
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/ti17-self-compare-2/PLAN.md:277"
  problem: "docs/PRECISION.md reports TI17 at 0 findings over its measured corpus, which was measured before this form existed; the plan neither updates nor mentions it, so a reader may take the 0 as covering the self-comparison form."
  evidence: "`docs/LIMITS.md` — TI06 tautology bullet; ... `docs/output.md` ... `docs/checks/test-integrity.md` ... `docs/THREAT-MODEL.md` ... `CHANGELOG.md` (no docs/PRECISION.md entry in ## Files)"
```
<!-- GRILL-FINDINGS:END -->

## Summary (advisory)

The plan's live-state claims were re-read this run and hold: `ti17.ts` builds one `Set` of always-true lines from
three diff-only scanners and has a fixed detail with a count; `fixtures/test-integrity/TI17/` holds 35 `.diff` files,
all 35 listed in `ADDED_AFTER_BASE`; `ac-ti17-fixtures.test.ts` has `DETECTIONS = ["matcher", "helper", "wildcard"]`;
`docs/LIMITS.md` holds `follow-up CORE-623` once (line 647); the old TI17 detail sentence is pinned by no test. The
`BEFORE_DIGEST` of `ac-accept-signoff-regression.test.ts` hashes the signals of the 216 earlier fixtures. TI17 did
not exist at that base, so none of them gives a TI17 signal, and the change to the detail wording cannot move the
digest.

Recognized without a finding: the scanner lives in its own file and reuses `alwaysTrue.ts` helpers the way
`wildcardExpected.ts` already does (architecture and coupling fit); the detail, message and hint stay fixed text, and
`docs/THREAT-MODEL.md` item 44 is updated for the new parse of untrusted diff text (security, privacy); the
`max(i + 1, end - (L - 1))` resumption and the one-pass pairing keep the scan linear, and the growth test measures it
at the kept-text cap with the detector live (performance); the plan states the reader's failure paths (an unclosed key,
a refused operand, a missing terminator) and never needs to throw (error handling); there is no runtime outside the
report, so observability does not apply; every AC maps to a fixture and a test (testability).

Concerns: the main one (G1-1) is an inconsistency, not a defect in the scan. The fixture that pins the `L - 1`
resumption is a self-comparison nested inside another assertion. That is a form the SPEC puts out of scope and the
plan's own LIMITS text names as missed, while the fixture asserts it is reported. Any fixture that exercises this
resumption is nested by construction, so the more likely fix is for LIMITS to say what is read, not to drop the
fixture. The minor ones: the `assertEqual` reader is wider than the SPEC says, and the docs do not say so (G1-2); the
bold opener of the TI06 bullet that the AC-9 test looks for must survive the rewrite (G1-3); "missed" against "wrong,
still reported" for a comparison that can fail at run time (G1-4), a question for the human; and `docs/PRECISION.md`'s
TI17 count predates the form (G1-5).

ADVISORY VERDICT: 5 concerns raised (0 blocking-severity, 1 important, 4 minor), for the human to weigh before
/pharn-build. This is model judgment and gates nothing.
