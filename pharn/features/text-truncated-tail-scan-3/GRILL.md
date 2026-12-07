# GRILL — text-truncated-tail-scan-3 (round 1, full mode)

Plan: `pharn/features/text-truncated-tail-scan-3/PLAN.md` · chain: GREEN (verified by pharn/floor/check-plan-spec-agree.mjs) · lessons: GREEN (verified by pharn/floor/check-plan-lessons.mjs)

skills: mode=none (no-skills); read=[]
grillers: 10 registered, 10 printed (pharn/floor/griller-extract.mjs) — 139039 B of griller files, 72251 B printed; deep omission: 10 pharn-owned, 0 other; left out where present: guarantee-audit (10), machine-readable-emission (10), two-layers (10), layer-1 (10), finding-output (10); kept whole: none

## Deterministic plan scans (`pharn/floor/grill-scan.mjs`)

Advisory: each finding below gates nothing. The scanners detect a pattern's presence on a line; a scanner finding
is not the griller's judgment.

Findings: none (no secrets, PII or i18n scanner hit).

- `scan-plan-migrations`: mentions false. Not a finding: whether the plan needs or adequately declares this is the migrations griller's judgment.
- `scan-plan-observability`: mentions true — lines 311 (logging), 494 (logging), 519 (logging), 700 (logging), 701 (logging). Not a finding: whether the plan needs or adequately declares this is the observability griller's judgment.

## Findings

<!-- GRILL-FINDINGS:BEGIN — rendered by pharn/floor/grill-findings.mjs from grill-findings.json; do not edit -->
```yaml
- id: G1-1
  type: FINDING
  rule_id: "P3"
  severity: minor
  file: "pharn/features/text-truncated-tail-scan-3/PLAN.md:419"
  problem: "On the live tree packages/core/src/diff/unified.ts imports only text.js, and the plan gives it a value dependency, through diff/tailScan.ts, on signals/tailTriggers.ts, signals/signalFiles.ts and ten signal modules. That reverses the direction in which signals depend on the diff reader, and from then on any change to a signal's trigger constants changes what the parser records. Section 8 argues only that the new edges close no cycle. It never states the reversal or why it is accepted (the scan needs the line while the reader holds it, and ac-stream-diff rules out an injected option), so a later maintainer could 'fix' the layering and lose the always-on scan. The tailScan.ts header comment, or section 8, should state the reversal and its reason."
  evidence: "`diff/unified.ts` imports `diff/tailScan.ts`, which imports `signals/tailTriggers.ts`, `signals/signalFiles.ts` (for"
- id: G1-2
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/text-truncated-tail-scan-3/PLAN.md:625"
  problem: "docs/THREAT-MODEL.md row A1 (Parsing untrusted input) is where each reader of untrusted diff text is listed with its linear-time control and the test that pins it. The plan records the tail scan only as a new residual 47, so row A1 neither names the new reader nor cites the AC-10 growth test that pins its linear time, and a reader of A1 gets an incomplete list of controls on diff text. Row A1 should gain one clause naming the scan and its growth test, and residual 47 should keep the drift limit."
  evidence: "- `docs/THREAT-MODEL.md`: a new residual 47 after residual 46 (see residual 16). The part of an added line past"
```
<!-- GRILL-FINDINGS:END -->

## Summary (advisory)

This is the first grill of the plan written for the amended SPEC (round 1 by `grill-round.mjs`). The plan keeps the
rule that passed the three review rounds of attempt 1 and adds what the amend asks for. I read the plan against the
live tree at `ad105d9b` (`keepLine` and `hasInkFrom` in `diff/unified.ts`, `cutFilesRead` in `signals/signalFiles.ts`,
the TI16, TI13, self-comparison and Go skip readers, `JS_SKIP_HEADS` and `JS_ONLY_HEADS`, the Python skip tables, and
the value importers of `diff/unified.ts`). I checked these points and they hold:

- **G3-1 / AC-15.** Section 1 now says the per-line ink test is `hasInkFrom` with no cap, reading to the end of the
  line. It runs before the bound rule, and `MAX_TAIL_SCAN_CHARS` limits only the scanner. Traced on all three AC-15
  diffs and on the run of 70,000 blanks alone, the order gives the outcome the SPEC asks for, and step 8 adds the case
  at the parser level.
- **One classifier.** `codeFileKind` has the same truth table as the inline predicate in `cutFilesRead`.
  `testLanguage` is non-null wherever `coverageSourceLanguage` is, so leaving out the `!isTestFile` guard changes no
  file.
- **Spellings.** The TI16 Python spellings are built from `TYPE_WORD = "type:"` and its siblings, so the atom
  sequences keep the colon. The TI13 Python prefixes cover every first word a `PY_MARKER` match can start with. `GO_SKIPS` and the
  self-comparison openers (`indexOf` with a word-boundary check) are covered by atoms and substrings that match a
  superset.
- **No cycle.** None of the signal, test-index or helper modules value-imports `report.ts`, `check.ts`,
  `chunkInputs.ts`, `index.ts` or `injection/messages.ts`, so section 8's no-cycle claim holds for direct imports.
- **No merge of `DiffFile`.** No product code merges or rebuilds a `DiffFile`, so the two new keys cannot be combined
  wrongly. Their absence is the fail-closed side.
- **Hunk-reading signals.** The signals that read hunk lines of code files are exactly the ones whose tables the plan
  lists. TI05, TI06, TI07, TI09 and TI12 read the test index or the full text at both sides, not the cut hunk lines.

The two concerns are minor and about documentation. G1-1: the diff reader now depends on the signal layer, a deliberate
reversal that the plan never names, so someone could later undo it. G1-2: the threat model's control row for diff
parsing (A1) is not updated alongside the new residual.

Griller notes: the architecture and coupling fit is recognized apart from G1-1. There is no shared mutable state: the
`tail` state lives on each entry, and the filter is a value. On security and privacy the scanners were clean. The tail
is fenced (no text kept or reported), and a full filter or an unscanned file fails closed, so no security or privacy
concern is warranted. On error handling, the failure paths are declared and fail closed (no scanner, no paths, no alias
map, a full filter). On observability, the change has no runtime of its own beyond the report the gate already writes,
the SPEC fixes the message text, and the measurement in section 7 is how its effect is seen. The scanner hits are the
`log("runs")` control lines, which are incidental. Documentation is declared in step 12, with the CHANGELOG line in
step 13. Comprehension: the bound, the filter size and the head-token choice carry their reasons. Testability: steps 8
and 8b, AC-TESTS.md and the SPEC's ACs are present and cover the risks the plan names. Performance: one pass per line,
bounded work per unit and per atom, and the uncapped ink test is a plain loop. The plan states that it stays linear.

AC-14's bar looks reachable from the table design alone. `compress.ts` and the three `code-block.tsx` files are source
files, so only the exit and coverage-ignore spellings apply to them. That is a reading of the plan, not a measurement.
The measurement in section 7 decides.

ADVISORY VERDICT: 2 concerns raised (0 blocking-severity, 2 advisory: 2 minor), for the human to weigh before
/pharn-build. The two floor results in the header are this run's only guarantees. Nothing here says the plan is sound.
