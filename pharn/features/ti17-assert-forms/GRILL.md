# GRILL — ti17-assert-forms (round 3)

Plan `pharn/features/ti17-assert-forms/PLAN.md` · chain: GREEN (verified by pharn/floor/check-plan-spec-agree.mjs) · lessons: GREEN (verified by pharn/floor/check-plan-lessons.mjs)

skills: mode=none (no-skills); read=[]
grillers: 10 registered, 10 printed (pharn/floor/griller-extract.mjs) — 139039 B of griller files, 72251 B printed; deep omission: 10 pharn-owned, 0 other; left out where present: guarantee-audit (10), machine-readable-emission (10), two-layers (10), layer-1 (10), finding-output (10); kept whole: none

Round 3 interrogates the re-plan (`PLAN.r2.md` → `PLAN.md`) made for G2-1 and G2-2, both triaged `replan` in
`grill-triage.r2.json`. The findings triaged `proceed` in earlier rounds are not raised again, and the round-1 re-plan
for G1-4 and G1-5 was interrogated in round 2.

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
  rule_id: "P7"
  severity: minor
  file: "pharn/features/ti17-assert-forms/PLAN.md:238"
  problem: "The widened NaN case names only Python == and three chai spellings, but unittest's assertEqual(nan, nan) also fails (probed this run on python3 3.13.2: AssertionError 'nan != nan') and assertEquals is its alias up to 3.11, so the G2-1 line 'Up to Python 3.11, the alias exists and the line passes' is not true for a NaN operand; whether the existing 'a NaN compared with == in Python' wording is meant to cover assertEqual and assertEquals is a question for the human (the assertEqual half predates this change)."
  evidence: "`NaN`: chai's `assert.equal` and `assert.strictEqual`, and `.to.equal`. Name only those three. Do not name"
```
<!-- GRILL-FINDINGS:END -->

## Summary (advisory)

The two re-plan edits were checked against the live tree and the workspace runtimes this run:

- **G2-2.** Re-probed chai 6.3.0 (`node_modules/.pnpm/chai@6.3.0`) and `node:assert` on Node 24.13.1 with `NaN` on both
  sides. chai's `assert.equal`, `assert.strictEqual` and `expect(…).to.equal` fail. chai's `assert.deepEqual`,
  `assert.deepStrictEqual`, `.to.eql` and `.to.deep.equal` pass, and so do all four `node:assert` methods. That matches
  the plan's list exactly. `JS_LITERALS` (`selfComparison.ts` line 43) holds only `true`, `false`, `null` and
  `undefined`, so `NaN` is read as an identifier, as the plan says.
- **G2-1.** `python3` 3.13.2 gives `hasattr(unittest.TestCase, "assertEquals") == False` and `assertIs` `True`, as the
  plan says. The clause the plan rewrites is at `docs/LIMITS.md` line 1399, as cited. No docs test pins
  "wrong rather than missed" or "Python 3.12". The only negative pins on the section are the "never block(s)" and
  `follow-up CORE-623` checks, which the plan already avoids. So the widened clause breaks no pin, and AC-12's
  required texts all stay.

The one concern (G3-1) is about how complete the same "wrong rather than missed" clause is. unittest's `assertEqual`
compares with `==`, so on a `NaN` operand it fails. This run probed that: `self.assertEqual(nan, nan)` fails, while
`self.assertIs(nan, nan)` and `assert nan is nan` pass. Up to 3.11, `assertEquals` is the same method. So the G2-1
sentence "Up to Python 3.11, the alias exists and the line passes" holds only for a non-`NaN` operand. Whether today's
"a `NaN` compared with `==` in Python" is meant to cover the unittest spellings is unclear, so the finding is raised as
a question. The `assertEqual` half of the gap predates this change.

One further note, not raised as a finding because this run could not check it: since Python 3.2, unittest's deprecated
aliases emit a `DeprecationWarning`. A project that turns warnings into errors (pytest `filterwarnings = error`, or
`-W error`) would see `assertEquals` fail on 3.11 and earlier too. Only Python 3.13.2 is installed here. The build's
planned `python3` probe cannot check an older version either.

For the rest of this round's delta, the grillers found nothing new. The delta is docs text in `docs/LIMITS.md`, which
`## Files` already declares, plus the plan's own Risks entries:

- architecture and coupling: no code or file change;
- documentation: the change is in a declared file;
- comprehension: the plan writes down the WHY of both additions (the probes and the alias removal);
- error-handling, observability, performance, privacy, security: not touched by a docs-only delta;
- testability: the plan has the build re-probe each runtime claim before writing it, and re-run the docs-pin tests.

ADVISORY VERDICT: 1 concern raised (0 blocking-severity, 1 advisory: 1 minor) — for the human to weigh before /pharn-build. This is model judgment and makes no claim about the plan's quality.
