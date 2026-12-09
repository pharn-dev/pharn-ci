# GRILL — ti04-test-index-2 (round 2)

Plan: `pharn/features/ti04-test-index-2/PLAN.md` · chain: GREEN (verified by pharn/floor/check-plan-spec-agree.mjs) · lessons: GREEN (verified by pharn/floor/check-plan-lessons.mjs)

mode: full · round: 2 (`grill-round.mjs current`: round 2, replan_from r1)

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
  severity: important
  file: "pharn/features/ti04-test-index-2/PLAN.md:145"
  problem: "Step 11's LIMITS residual list leaves out the call shapes the plan deliberately does not read on the indexed path: escaped words (\\u0069t.only), a ?. chain or optional call, element access (it[\"only\"]), a parenthesized or comma callee ((0, it.only)) and a tagged-template .each. Risks names some of them only as parity choices. Once LIMITS says that TI04 compares the focus the parsed index records, a reader will assume every spelling TypeScript parses is caught. These are cheap, runnable evasions, so LIMITS should name them as residuals. Question for the human: should the index path read some of them (the parser already decodes escapes) even though the SPEC's non-goals keep line-reader parity?"
  evidence: "Escaped words, `?.`, element access and a tagged-template `.each` (``it.only.each`table`(…)``, which the line reader does not read either) are not read, which keeps parity there."
- id: G2-2
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/ti04-test-index-2/PLAN.md:54"
  problem: "The name climb follows any parent call whose callee is the current node, but blockCall accepts a call link only after a callable member (each, for, skipIf, runIf). So for it.only(\"a\", fn)() or fit(x)(y) the record takes its name from the outer call (empty or y), while the block index records no block at all. The claim that the record's name is the name text the block index records then fails. Base and head use the same rule, so identity stays consistent. Either climb only past a callable member, as blockCall does, or state the difference."
  evidence: "Starting at C, the walk climbs while the parent is a `CallExpression` whose callee is the current node. The name comes from the first argument of the outermost call reached"
```
<!-- GRILL-FINDINGS:END -->

## Summary (advisory)

Round 2 addresses all five round-1 findings triaged `replan`, and I checked each fix against the live code. Step 3
treats `fit` and `fdescribe` as a focus whatever members follow (this matches `parseLiteralJsTestCall`, `testLines.ts`
lines 150 to 158, and `TEST_WORDS` in `testIndex/blocks.ts`) (G1-1). The `fit` helper false positive is kept in LIMITS,
widened to any call position (G1-2). The syntax-error residual is stated: the index refuses a file only above
`MAX_TEST_INDEX_SYNTAX_ERRORS` = 10 (`indexTestFile.ts` line 84) (G1-3). The name comes from the outer call, as
`blockCall`/`nameFromArgument` names it (G1-4). The 20-signal cap stays stated for every file (G1-5).

I also checked these claims against the code and found them true: `parse.ts` sets parent nodes; `testPairs.ts` has
an alias side map that only TI03 and TI04 read, and the new `jsFocus` copies that pattern; `check.ts` builds `touched`
from the same `signalDiff` TI04 reads, so the index and TI04 cover the same files; the early `notRun` returns carry no
`jsFocus`, so a run with an unavailable side falls back; the CLI diffs `base...HEAD` from commits only (`main.ts`), so
AC-12's dirty working tree cannot reach the index. No test compares the whole return of `indexTestFileWithImports` or
`indexTouchedTestFiles` with `toEqual`, so the added `focus` and `jsFocus` keys break no existing assertion. The TI04
directory fixtures that carry base and head text (`block-const-name-it-only`, `block-const-name-only-member`,
`block-test-mts-it-only`, `pass-const-name-import-bound`, `pass-const-name-only-kept`) will now go through the index
path. Traced by hand, each gives the result it gives today. Each AC (AC-1 to AC-12) traces to the planned rule; AC-13
to AC-15 trace to step 11, and `CHANGELOG.md`'s Unreleased section has a `### Changed` heading.

Concerns:

- **G2-1 (important):** the plan intentionally does not read some runnable focus forms on the indexed path: escaped
  identifiers, `?.`, element access, a parenthesized or comma callee, and a tagged-template `.each`. The line reader
  misses them too, so nothing regresses, but step 11 does not list them as residuals. The new LIMITS wording frames
  TI04 as reading the parsed index, so it would overstate what TI04 covers. Whether the index path should read some of
  these is a SPEC scope question for the human.
- **G2-2 (minor):** the name climb is wider than the block index's own call-link rule. Identity stays consistent,
  because both sides use the same rule, but the plan's claim that the names are the same is imprecise.

Two SPEC questions from round 1 are still open, and the plan's Risks carry them as triaged. They are not raised again
here: whether `fit`/`fdescribe` should need block-like arguments (G1-2), and whether a side with 1 to 10 syntax errors
should fall back to the line reader (G1-3).

Griller notes: architecture fits (the token rule joins the shared root module `jsTestNames.ts`, `testIndex/focus.ts`
reads that module and its own `testIndex` neighbours `blocks.ts` and `constAliases.ts`, as `walk.ts` already does, and the signals layer reads the index as it already does). Coupling: the
seams are clean, since `jsFocus` is immutable data passed explicitly. Security and privacy: the scanners are clean;
focus records carry test names but never reach the report, and the plan says so. Performance: no scaling risk, since
it is one check per call expression and only the innermost call climbs. Testability: a verification approach is
present (step 10 unit test plus AC-1 to AC-15). Error handling, observability and migrations: not applicable to a pure
core change with defined fallbacks. Documentation and comprehension: covered by G2-1 and G2-2.

ADVISORY VERDICT: 2 concerns raised (0 blocking-severity, 1 important, 1 minor) — for the human to weigh before /pharn-build
