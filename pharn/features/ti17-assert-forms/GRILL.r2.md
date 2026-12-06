# GRILL — ti17-assert-forms (round 2)

Plan `pharn/features/ti17-assert-forms/PLAN.md` · chain: GREEN (verified by pharn/floor/check-plan-spec-agree.mjs) · lessons: GREEN (verified by pharn/floor/check-plan-lessons.mjs)

skills: mode=none (no-skills); read=[]
grillers: 10 registered, 10 printed (pharn/floor/griller-extract.mjs) — 139039 B of griller files, 72251 B printed; deep omission: 10 pharn-owned, 0 other; left out where present: guarantee-audit (10), machine-readable-emission (10), two-layers (10), layer-1 (10), finding-output (10); kept whole: none

Round 2 interrogates the re-plan (`PLAN.r1.md` → `PLAN.md`) made for G1-4 and G1-5, both triaged `replan` in
`grill-triage.r1.json`. The five round-1 findings triaged `proceed` (G1-1, G1-2, G1-3, G1-6, G1-7) are not raised
again.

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
  rule_id: "P7"
  severity: important
  file: "pharn/features/ti17-assert-forms/PLAN.md:196"
  problem: "unittest removed the assertEquals alias in Python 3.12 (this run's python3 3.13.2 has no TestCase.assertEquals), so a reported self.assertEquals(r, r) raises AttributeError and fails there instead of always passing, and the plan's LIMITS text names assertEquals only as read, never under 'wrong rather than missed' (question for the human whether the docs or the CHANGELOG line should say so)."
  evidence: "- `assertIs` and `assertEquals`, with any receiver and an optional message;"
- id: G2-2
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/ti17-assert-forms/PLAN.md:228"
  problem: "chai's assert.equal (==), assert.strictEqual and expect().to.equal (===) fail on NaN, and NaN is not in JS_LITERALS so expect(NaN).to.equal(NaN) is read and reported, yet LIMITS names NaN as 'wrong rather than missed' only for Python ==, and the plan keeps that sentence as is although the SPEC Assumptions say LIMITS already covers the chai case."
  evidence: "Remove the text `` `node:assert`, chai, `assertIs`, `assertEquals` ``. Every other sentence stays where it is still true."
```
<!-- GRILL-FINDINGS:END -->

## Summary (advisory)

The two re-plan edits hold up against the scanner as read this run (`packages/core/src/signals/selfComparison.ts`):

- **G1-4.** `openerHit` counts an opener after any non-word character, so `// assert.strictEqual(x, x)`, a JS/TS
  string holding a new spelling and `# self.assertIs(r, r)` are read. `pythonAssertHit` requires `assert` to open the
  line, so `# assert x is x` is not. The planned sentence matches that. No docs test pins the "read unevenly" sentence
  or its "a `warn` false positive" words (searched this run), so the rewrite breaks no pin.
- **G1-5.** `jsAttempt` requires `)` directly after each operand, so both chai message forms stay unread, as the plan
  says.

Opener substring claims re-checked: no negated or longer spelling contains a new opener (`assertIs(` / `assertIsNot(`,
`assertEqual(` / `assertEquals(`, `assert.equal(` / `assert.notEqual(` / `assert.strict.equal(`). For the JS
`assert.*` openers the cursor argument still holds. An operand read that consumes `assert.equal` as root plus member
stops on its `(`, so the opener begins exactly length minus one before that stop. The only skip is the
second-argument same-opener case the plan documents. The fixture names fit `pathOf` once `assertis` is added. The
`pass-self-python-is-*` names are pass cases, so the path mapping does not apply to them. All 41 names match the
`ac-ti17-fixtures` name rule and collide with no existing fixture.

The two concerns are both about the honesty of the "wrong rather than missed" list in `docs/LIMITS.md`. Each is a
false finding the new spellings bring in that the planned text does not name:

- **G2-1.** On Python 3.12 and later, `assertEquals` no longer exists, so the reported line errors instead of passing.
  This is a question for the human: the SPEC records the owner's delegate's decision to add `assertEquals`. The
  question is only whether the docs say where that finding is wrong.
- **G2-2.** chai's `==`/`===` spellings fail on a NaN value. The SPEC Assumptions entry says LIMITS already covers this,
  but the LIMITS sentence names only Python `==`.

Both fixes would be text in `docs/LIMITS.md`, a file the plan already declares.

The grillers found nothing else:

- architecture: fits the existing scanner, with no new module;
- coupling: no shared state;
- documentation: declared (LIMITS, the test-integrity table, THREAT-MODEL, CHANGELOG, the header comments);
- error-handling: pure string scanning with no I/O;
- observability: no production runtime of its own;
- performance: a fixed set of at most five linear passes, with the 5000-line bound tested in step 6(b);
- privacy and security: the scanners came back clean. The untrusted diff text stays linear, has no regex with a
  nested quantifier, and is named in THREAT-MODEL item 44;
- testability: steps 3 to 6, the AC mapping and step 8.

ADVISORY VERDICT: 2 concerns raised (0 blocking-severity, 2 advisory: 1 important, 1 minor) — for the human to weigh before /pharn-build. This is model judgment and makes no claim about the plan's quality.
