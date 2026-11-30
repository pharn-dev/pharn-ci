# GRILL — ti06-snapshot-launder (round 3)

`pharn/features/ti06-snapshot-launder/PLAN.md` · chain: GREEN (verified by pharn/floor/check-plan-spec-agree.mjs) · lessons: GREEN (verified by pharn/floor/check-plan-lessons.mjs)

round: 3 (pharn/floor/grill-round.mjs current: replan_from r2, 2 rounds archived)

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
  rule_id: "P7"
  severity: minor
  file: "pharn/features/ti06-snapshot-launder/PLAN.md:205"
  problem: "Step 7 edits 'What TI06 misses' but leaves its first bullet (docs/LIMITS.md line 588, 'Semantic weakening that keeps the matcher'), which says 'Only a change of the matcher class (strong to weak), a lowered guard, a literal tautology and a move ... are read'. After this change a strong matcher replaced by a snapshot matcher is read too, so the bullet the build leaves in place understates what TI06 reads."
  evidence: "- In \"What TI06 misses\" (line 593-594), replace \"Snapshot matchers are neutral too, … (follow-up CORE-619)\" with"
- id: G3-2
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/ti06-snapshot-launder/PLAN.md:29"
  problem: "An argument-less toMatchInlineSnapshot() past the 4000-character body cut stays neutral, so a strong matcher replaced by it there is not reported. Step 7 does not add toMatchInlineSnapshot to the LIMITS bullet 'Arguments past the 4000-character body cut' (docs/LIMITS.md line 601), which names only toThrow, toThrowError, toHaveProperty and toBeInstanceOf, so this miss goes unnamed."
  evidence: "- When no call is found (for example, the call lies past the 4000-character body cut), it stays neutral. This is the"
- id: G3-3
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/ti06-snapshot-launder/PLAN.md:220"
  problem: "The LIMITS miss 'a snapshot that was already in the test' does not say what goes unreported. The case is pass-snapshot-strong-dropped: a strong matcher dropped from a test that already had a snapshot matcher at the merge base gives no TI06, because the snapshot count does not rise (TI05 may still report the lost assertion). A reader cannot get that from the bullet as worded."
  evidence: "- a snapshot that was already in the test;"
```
<!-- GRILL-FINDINGS:END -->

## Summary (advisory)

Round 3 resolves both round-2 findings triaged `replan`:

- **G2-1:** Step 7 now rewords the "always gives `warn`, never `block`" opening of "What TI06 misses" (docs/LIMITS.md
  line 585) and the Skylos line "TI06 warns and never blocks" (line 1098). I checked both lines this run. No test
  pins either sentence.
- **G2-2:** the property-matcher-only inline snapshot is named as an accepted miss in Approach item 1, the Step 2 doc
  comment and the Step 7 LIMITS list. Step 6 adds a label check that pins it as neutral.

G2-3 was triaged `proceed` and is unchanged.

What I re-read this run, against the live code:

- **Signal code.** `matcherStrength.ts`, `callArguments.ts` and `ti06.ts`. Only `ti06.ts` imports `labelledAssertions`
  and `Labelled`. Only `matcherStrength.ts` uses `ARGUMENT_MATCHERS` and `readMatcherCalls`. So widening the
  `strength` union and adding a matcher to the argument scan reach nothing else.
- **The argument scan.** `matcherBefore` needs a `.` right before the name, so `toThrowErrorMatchingSnapshot(` matches
  neither `toThrow` nor `toThrowError`. `.not.` calls are dropped from the scan. Negated chains are also skipped before
  the i-th-call lookup, so the two counts stay aligned.
- **The index.** Comments are stripped from the normalized body (`TestBlock.body`). `assertionChain` writes
  `expect().toMatchSnapshot()` chains, so the snapshot labels can be computed from the chain alone.
- **Expected details.** I recomputed the expected details from `surplus` and `byCodeUnit`, and they hold:
  - AC-5: `toEqual, toHaveLength → toMatchSnapshot`
  - `warn-snapshot-with-weak`: `toEqual, toThrow(error) → toMatchSnapshot, toThrow()`
- **AC-6.** `examples/policy-strict.json` sets `"TI06": "block"`.
- **Fixture walkers.** `ac-simpler-pairing-regression.test.ts` is the only test that pins every TI06 case directory:
  its `cases()` reads `readdirSync` over TI06. `ac-ti06-ti12-docs` AC-18 needs a `change.diff` in every case and every
  other file to end in `.txt`, and the plan states both. `ac-signal-precision-ti06-weakening` pins an explicit
  `EARLIER` list, so new directories leave it alone.
- **Regress.** `/pharn-regress` (`check-regress.mjs`) reports only a test that fails at head and did not fail at base.
  So renaming the pinned test's titles is not a regression.
- **AC-7 test.** `AC-TESTS.md` reads the `### What TI06 misses` section up to the next `###` heading. LIMITS has that
  heading at line 581, and Step 7 puts the syrupy form inside it.
- **Precision.** `scripts/corpus-run.mjs` runs `git fetch ... origin` for every PR (line 429), and its clones are
  blobless. So the plan's "not re-measured offline" note is grounded.

The three new concerns are all about LIMITS wording in the section Step 7 already edits. None is a design defect:

- **G3-1:** the first bullet still says only a strong-to-weak change is read.
- **G3-2:** the body-cut bullet does not list `toMatchInlineSnapshot`, so an argument-less inline snapshot past the cut
  is a miss nobody names.
- **G3-3:** the "already in the test" miss is too vague to tell a reader what goes unreported.

Griller axes with no finding:

- **Architecture and coupling:** the change stays inside the three pure signal modules TI06 alone uses. No sibling
  gains a dependency, and there is no shared mutable state.
- **Security and privacy:** the scanners are clean. The detail holds only fixed labels, never test text.
- **Error handling:** the fail-safe direction is neutral, with no label when no call is read.
- **Observability and performance:** no prod runtime surface changes. The call scan is still one linear pass, and it
  runs only when a test has an argument matcher.
- **Testability:** each AC, each must-not-trigger case, the merged gained list and the accepted miss have a named test.
- **Comprehension and documentation:** the G1-7 and G2-2 rationales are captured. The user-facing TI06 rows in
  `docs/checks/test-integrity.md` and `docs/output.md` are G1-6, already triaged `proceed`.

ADVISORY VERDICT: 3 concerns raised (0 blocking-severity, 3 advisory) — for the human to weigh before /pharn-build. This
is model judgment; it is not a claim that the plan is sound.
