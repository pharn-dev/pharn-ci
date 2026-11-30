# GRILL — ti06-snapshot-launder (round 2)

`pharn/features/ti06-snapshot-launder/PLAN.md` · chain: GREEN (verified by pharn/floor/check-plan-spec-agree.mjs) · lessons: GREEN (verified by pharn/floor/check-plan-lessons.mjs)

round: 2 (pharn/floor/grill-round.mjs current: replan_from r1, 1 round archived)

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
  rule_id: "P7"
  severity: minor
  file: "pharn/features/ti06-snapshot-launder/PLAN.md:190"
  problem: "Step 7 rewrites the 'What TI06 misses' section but keeps its opening claim that TI06 'always gives `warn`, never `block`' (docs/LIMITS.md line 585). AC-6 contradicts that claim (examples/policy-strict.json raises TI06 to block), so the edited section would still misstate the limit it sits under."
  evidence: "In \"What TI06 misses\" (line 593), replace \"Snapshot matchers are neutral too, … (follow-up CORE-619)\" with what is"
- id: G2-2
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/ti06-snapshot-launder/PLAN.md:26"
  problem: "`toMatchInlineSnapshot({ id: expect.any(Number) })`, with property matchers and no inline value, counts as one argument and stays neutral, yet like the argument-less form it puts no expected value in the test. The plan does not label it and does not add it to the misses Step 7 writes into LIMITS."
  evidence: "arguments it is `{ strength: \"snapshot\", label: \"toMatchInlineSnapshot\" }`. With 1 or more it stays neutral."
- id: G2-3
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/ti06-snapshot-launder/PLAN.md:210"
  problem: "The CHANGELOG line says only 'at TI06's level', so a team using examples/policy-strict.json is not told that a PR moving exact values to toMatchSnapshot() now fails its check, and fails without a re-measured precision. One clause naming the block under a policy that raises TI06 would tell them."
  evidence: "9. `CHANGELOG.md`: one line under `## [Unreleased]` → `### Added`. It says that TI06 now reports a strong matcher"
```
<!-- GRILL-FINDINGS:END -->

## Summary (advisory)

Round 2 resolves all five round-1 findings triaged `replan` (G1-3, G1-4, G1-7, G1-8, G1-9). I checked each fix against
the live code:

- `pass-snapshot-strong-dropped` tells a snapshot surplus apart from a snapshot that is merely present.
- The AC-1 to AC-5 tests compare the whole detail string. `AC-TESTS.md` says so for each of them.
- The reason a valued inline snapshot stays neutral is written down in the plan, and Steps 2 and 7 require it in the
  doc comment and in LIMITS.
- Step 5 rewords the titles of the pinned test.
- `warn-snapshot-with-weak` tests the merged, sorted list of gained labels. I worked through the expected strings by
  hand from the live `surplus`/`byCodeUnit` logic in `packages/core/src/signals/ti06.ts`, and they hold:
  - `toEqual, toThrow(error) → toMatchSnapshot, toThrow()`
  - `toEqual, toHaveLength → toMatchSnapshot`

What I read this run:

- **Exclusion set.** Every test that walks the fixture directories. Only `ac-simpler-pairing-regression.test.ts` pins
  every TI06 case directory: 43 directories and 86 `TI06/` lines in `EXPECTED`, as the plan says. These walkers do not
  pick up new TI06 case directories:
  - `ac-accept-signoff-regression` lists top-level `.diff` files only.
  - `ac-ti06-ti12-unchanged` reads TI02 and TI05 only.
  - `ac-pyparity2-fixtures` reads Python cases only.

  So the one exclusion set the plan adds is enough.
- **Phrase in LIMITS.** No test pins the phrase "follow-up CORE-619", so removing it breaks nothing.
- **Existing snapshot fixtures.** The ones that use snapshot matchers (TI07 `pass-inline-snapshot` and
  `pass-snapshot-hint`, and the TI08 diffs) keep the same snapshot matcher at base and head and lose no strong label.
  TI06 stays quiet on them.
- **TI08.** It reads inline rewrites only where a removed line already holds the inline call, so the new fixtures do not
  trigger it.
- **Precision.** `scripts/corpus-run.mjs` fetches both commits of every PR from GitHub before it checks them
  (lines 429-444), which confirms the plan's reason for not re-measuring TI06 offline.

The three new concerns are documentation and honest-scope points, not design defects:

- **G2-1:** a stale "never `block`" sentence in the section Step 7 already edits.
- **G2-2:** an inline snapshot that holds only property matchers stays neutral, and LIMITS does not say so.
- **G2-3:** the CHANGELOG does not tell strict-policy users that this case can now fail their check.

Griller axes with no finding:

- **Architecture and coupling:** the change stays inside the three pure signal modules TI06 alone uses, and no sibling
  module gains a dependency.
- **Security and privacy:** the scanners are clean. The detail holds only fixed labels, never test text.
- **Error handling:** the fail-safe direction is neutral (a call past the 4000-character body cut gets no label).
- **Observability and performance:** no prod runtime surface changes, and the call scan stays one linear pass.
- **Testability:** each AC and each must-not-trigger case has a named test.
- **Comprehension and documentation:** the G1-7 rationale is now captured, and the user-facing docs are G1-6, already
  triaged as proceed.

ADVISORY VERDICT: 3 concerns raised (0 blocking-severity, 3 advisory) — for the human to weigh before /pharn-build. This
is model judgment; it is not a claim that the plan is sound.
