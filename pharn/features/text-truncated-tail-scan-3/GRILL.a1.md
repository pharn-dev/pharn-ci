# GRILL — text-truncated-tail-scan-3

Plan: `pharn/features/text-truncated-tail-scan-3/PLAN.md` (round 3, re-plan from `r2`) · chain: GREEN (verified by pharn/floor/check-plan-spec-agree.mjs) · lessons: GREEN (verified by pharn/floor/check-plan-lessons.mjs)

skills: mode=none (no-skills); read=[]
grillers: 10 registered, 10 printed (pharn/floor/griller-extract.mjs) — 139039 B of griller files, 72251 B printed; deep omission: 10 pharn-owned, 0 other; left out where present: guarantee-audit (10), machine-readable-emission (10), two-layers (10), layer-1 (10), finding-output (10); kept whole: none

## Deterministic plan scans (`pharn/floor/grill-scan.mjs`)

Advisory: each finding below gates nothing. The scanners detect a pattern's presence on a line; a scanner finding
is not the griller's judgment.

Findings: none (no secrets, PII or i18n scanner hit).

- `scan-plan-migrations`: mentions false. Not a finding: whether the plan needs or adequately declares this is the migrations griller's judgment.
- `scan-plan-observability`: mentions true — lines 508 (logging), 688 (logging), 689 (logging). Not a finding: whether the plan needs or adequately declares this is the observability griller's judgment.

## Findings

<!-- GRILL-FINDINGS:BEGIN — rendered by pharn/floor/grill-findings.mjs from grill-findings.json; do not edit -->
```yaml
- id: G3-1
  type: FINDING
  rule_id: "P1"
  severity: important
  file: "pharn/features/text-truncated-tail-scan-3/PLAN.md:89"
  problem: "The plan calls the new ink test on each long added line 'bounded' and runs it before the over-the-bound rule, without saying how far it reads. If the builder caps it at MAX_TAIL_SCAN_CHARS, a line of blanks to past index 65,536 followed by a marker is skipped as blank-tailed. In a file whose earlier cut line already set the tail state to clean, the file then keeps textAddedTailClean while textAddedLineCut (set by today's uncapped hasInkFrom) holds, and the padded marker loses the cut error. That breaks the SPEC's fail-closed Constraint, and no step 8 case covers it: AC-7's lines have ink right after index 400, and the step 8 bound cases name no blank padding. The plan should say that this ink test reads to the line's end exactly like today's hasInkFrom (it is CORE-406's existing read, not the 64 KiB token scan), and step 8 should add a case: one clean cut line (420 spaces and log(\"runs\")) followed by a line of 70,000 spaces and the padded focus call, in one test file, is named by lineCutSignalFiles."
  evidence: "Then, while `tail` is `unseen` or `clean` and the line has ink past 400 (one bounded `hasInkFrom` pass per such line; today's pass stops after the first hit, so this one runs on its own):"
```
<!-- GRILL-FINDINGS:END -->

## Summary (advisory)

What was read against the live tree at `ad105d9b`, as data, in this round:

- **The round 3 delta.** `diff PLAN.r2.md PLAN.md` shows only the changes the plan declares: the G2-1 TI08 probe
  (step 8b, the step 8b preamble, section 6, Risks, the Acceptance mapping and the `## Files` note), the G2-2 filter
  rationale (section 2 and step 3), and wording that moves "read in this run" to "read in round 2". Nothing else
  changed.
- **G2-1, the TI08 probe.** Checked against `signals/ti08.ts`: `MIN_INLINE_REWRITES = 10` (line 13), the check at
  line 113, and `includes(INLINE_CALL)` at lines 84 and 95. Ten removed lines `expect(view<i>).<spelling>"old<i>");` and
  ten added lines `..."new<i>");` all hold the spelling, and no added line equals a removed one after trimming. So
  `rewritten = min(10, 10) = 10`, and `detectTI08` gives exactly one TI08 signal at `src/snap.test.ts`. The control
  takes the slot out of the added lines only, which leaves nothing rewritten and gives no signal. Rules (a) and (c)
  cannot fire on that input. Answered.
- **G2-2, the filter rationale.** The figures are right for 1,024 bits with two positions per word: about 18 % of bits
  set at 100 words (a 3 % false hit for a one-atom name), about 62 % at 500 (about 39 %), about 98 % at 2,000.
  Answered.
- **Anchors.** Every line number the round 3 Approach names matches the tree. That covers `MAX_KEPT_LINE_CHARS` (102),
  `keepLine` (249) and `addedLineCut` (258) in `diff/unified.ts`; the cut functions in `signalFiles.ts` (87, 100 and
  105); `textTruncatedLevel` (1095); `EXTEND_CALL` (65 and 222); and the two cut calls in `check.ts` (550 and 551).
  Neither new test file nor `fixtures/tail-scan/` exists yet.
- **The step 8b readers exist and are exported.** `exitCallLines`, `detectTI13`, `detectTI16`,
  `selfComparisonLines`, `alwaysTrueMatcherLines`, `alwaysTrueHelperLines`, `wildcardReplacementLines`,
  `shadowBindingLines` and `parsePythonSkip` all have the signatures the probes use.

Spot checks with no finding:

- **Python tables.** `PYTHON_DECORATORS`, `PYTHON_CALLS`, `PYTHON_RAISES` and `PYTEST_MARKS` (`testLines.ts` lines
  201 to 222) hold only dotted names. So the no-alias control of step 8's Python alias case, `pt.skip`, matches no table
  spelling, as round 2 found. `tailAliasNames`' prefix rule gives the expected names for `canonicalPython`'s
  first-segment resolution (`pt`, `m`, `si`).
- **JS alias names.** `parseJsTestCall` resolves an alias by the head word at the line start and reads the spelling with
  no map, so `parseJsTestCall(`${spelling}()`)` in `tailAliasNames` gives the same token TI03 and TI04 would.
- **The new import edge to `typescript5`.** `runnerShadow.ts` will value-import `testIndex/runnerNames.ts`, which
  imports `typescript5`. Core has one entry point (`packages/core/package.json` `exports["."]`), and `runnerNames.ts` is
  already in the graph through the test index. The Action aliases `typescript5` to its loader (`scripts/bundle.mjs`,
  `packages/action/package.json` `pharnBundle`). So no bundle gains a module, as section 8 says.
- **Other tests that name the cut message.** `ac-unreadable-fails-level-table`, `ac-unreadable-fails-truncated`,
  `ac-ti081516-selector`, `ac-cfn4-growth`, the upload tests and `ac-fix-hints-mapping` assert the 5000-line cut, a
  config file, the absence of the message, or a seeded message. None rests on a token-free long code line, which fits
  step 9's list. No fixture or golden holds the code apart from `fixtures/release/codes.txt`.

Griller axes:

- **Architecture and coupling.** Fit recognized. The parser-to-signals edge is G1-4, triaged proceed. The memoized
  matchers are computed once and read through one module, so no shared mutable state couples two modules.
- **Comprehension.** Rationale recognized. With G2-2 answered, the filter's size and fill point are written down.
- **Documentation.** Declaration recognized: the four passages, the THREAT-MODEL residual and the pull request
  description.
- **Error handling.** Present. An unscanned file falls back to CORE-406, the measurement has a stop rule, and a probe
  with no hit stops the build. G3-1 is the one edge where a vague bound could fail open.
- **Performance.** No scaling risk recognized. Each cut line gets one left-to-right pass bounded at 65,536 units, and a
  long atom uses constant memory. AC-10 measures it.
- **Observability.** Not needed: this is a CI check with no production runtime. The scanner's mention lines are
  incidental.
- **Privacy and security.** The scanners came back clean, and no concern was warranted. The new read of untrusted diff
  text keeps no text, and the filter can only add marks.
- **Testability.** Present and broad. G3-1 asks for one more case.

ADVISORY VERDICT: 1 concern raised (0 blocking-severity, 1 important) — for the human to weigh before /pharn-build
