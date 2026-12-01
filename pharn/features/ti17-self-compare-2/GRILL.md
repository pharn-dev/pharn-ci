# GRILL — ti17-self-compare-2 (round 2)

Plan: `pharn/features/ti17-self-compare-2/PLAN.md` · chain: GREEN (verified by pharn/floor/check-plan-spec-agree.mjs) · lessons: GREEN (verified by pharn/floor/check-plan-lessons.mjs)

mode: full (round 2 of a /pharn-loop re-plan; `grill-round.mjs current` gave `round: 2, replan_from: "r1"`)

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
  file: "pharn/features/ti17-self-compare-2/PLAN.md:194"
  problem: "The SPEC Constraints require the same finding with or without base and head test sources or the Python index, but step 6 re-runs only one TypeScript warn fixture with testSources and no Python fixture with a pythonTestIndex, so the Python-index half of the constraint rests on the structural argument alone (detectTI17 reads touched only for the shadow form) with no test that would catch a later change."
  evidence: "one TS warn fixture is run again with `testSources` (base and head text inline, the `switched-off-fixtures.test.ts` shape) and gives the same signal."
- id: G2-2
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/ti17-self-compare-2/PLAN.md:230"
  problem: "The LIMITS list of shapes that are not read leaves out several that the planned grammar also refuses: a non-ASCII identifier (a word start is only [A-Za-z_$], so a Python name such as `größe` is never read), a Python `assert x == x;` (the terminators are only end of line, `,` and `#`), a blank between `)` and `.toBe(`, and a TypeScript type argument on the matcher (`.toEqual<T>(x)`), so a reader of the docs cannot tell these pass."
  evidence: "So a TypeScript `cart!.total` or `x as T`, `expect<T>(x)`, a `#private` field, a parenthesized operand or `assert (x == x)`, `def test_a(): assert x == x`, `xs[-1]`, `a?.[0]`, a slice, a key with an escape, and the same key quoted two ways are not read."
```
<!-- GRILL-FINDINGS:END -->

## Summary (advisory)

The round-1 findings triaged `replan` (G1-1, G1-2, G1-3) are taken up in this plan. The nested, dot-prefixed opener
and any `assertEqual` receiver are now documented as read and pinned by warn fixtures. The TI06 bullet keeps its bold
opener, which the AC-9 test looks for. G1-4 and G1-5 were triaged `proceed` and are not raised again.

What was checked against the live tree this run (read as data, not taken from the plan's own claims):

- No tracked fixture or test holds a non-literal self-comparison on one line (a scan of `fixtures/` and
  `packages/*/test`). So no fixture outside `ADDED_AFTER_BASE` can start giving TI17, and `BEFORE_DIGEST` and
  `BEFORE_COUNT` in `ac-accept-signoff-regression.test.ts` hold. That digest covers signal details, and no fixture
  outside `ADDED_AFTER_BASE` gives a TI17 signal today, so the detail rewording cannot move it either.
- The old TI17 detail sentence is pinned only in `ti17.ts` and the dist. The docs that pin phrases
  (`ac-switched-off-docs.test.ts` TI17_MISSES, the `| TI17 |` row) keep them under the planned edits. Nothing pins the
  which-cheats-fail row or the words "three" and "fourth".
- `ac-ti17-fixtures.test.ts` requires every `warn-*` fixture to give at least one TI17 signal and every `pass-*` to
  give none. The planned `self` detection word and fixture names fit its pattern once `self` is added.
- The resumption rule (`max(i + 1, end - (L - 1))`) was traced on the nested-opener, quoted-key and unclosed-key
  fixtures. It finds the inner opener where the plan says it does and skips an opener inside a consumed string key.
  `pass-self-quoted-key` would catch a builder who resets `end` on refusal.

The two concerns are minor:

- **G2-1:** the Python-index half of the purity constraint has no test.
- **G2-2:** a handful of shapes the grammar refuses are not in the planned list of shapes LIMITS says are not read.

Griller axes with no concern:

- **Architecture and coupling:** the new scanner file reuses the `alwaysTrue.ts` helpers as `wildcardExpected.ts`
  does, and joins TI17's one `Set`.
- **Documentation and comprehension:** the docs edits are declared, and the linear bound and the detail wording state
  their reasons.
- **Error handling:** covered by unclosed keys, truncated lines and refusal paths.
- **Performance:** the linear bound is argued and has a growth test.
- **Security and privacy:** the detail is fixed text over untrusted diff input, and the scanners found nothing.
- **Observability:** the change has no runtime of its own beyond the report.

None of these griller results means the plan is sound on that axis.

ADVISORY VERDICT: 2 concerns raised (0 blocking-severity, 2 advisory: both minor). For the human to weigh before
/pharn-build. The two floor results in the header are this run's only deterministic grill claims.
