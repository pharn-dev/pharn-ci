# GRILL — text-truncated-tail-scan-3

Plan: `pharn/features/text-truncated-tail-scan-3/PLAN.md` (round 1) · chain: GREEN (verified by pharn/floor/check-plan-spec-agree.mjs) · lessons: GREEN (verified by pharn/floor/check-plan-lessons.mjs)

skills: mode=none (no-skills); read=[]
grillers: 10 registered, 10 printed (pharn/floor/griller-extract.mjs) — 139039 B of griller files, 72251 B printed; deep omission: 10 pharn-owned, 0 other; left out where present: guarantee-audit (10), machine-readable-emission (10), two-layers (10), layer-1 (10), finding-output (10); kept whole: none

## Deterministic plan scans (`pharn/floor/grill-scan.mjs`)

Advisory: each finding below gates nothing. The scanners detect a pattern's presence on a line; a scanner finding
is not the griller's judgment.

Findings: none (no secrets, PII or i18n scanner hit).

- `scan-plan-migrations`: mentions false. Not a finding: whether the plan needs or adequately declares this is the migrations griller's judgment.
- `scan-plan-observability`: mentions true — lines 494 (logging), 495 (logging). Not a finding: whether the plan needs or adequately declares this is the observability griller's judgment.

## Findings

<!-- GRILL-FINDINGS:BEGIN — rendered by pharn/floor/grill-findings.mjs from grill-findings.json; do not edit -->
```yaml
- id: G1-1
  type: FINDING
  rule_id: "P0"
  severity: important
  file: "pharn/features/text-truncated-tail-scan-3/PLAN.md:504"
  problem: "The AC-9 test only compares TAIL_SCAN_TOKENS with the tables it is built from, so it cannot fail; the SPEC Constraint that a reader cannot drift from its table without AC-9 seeing it gets no check in either direction. No test shows that each reader recognises its own table entries, and nothing finds a spelling a reader matches that its table lacks (a new inline literal in tokenOf or bindingKey). Add a per-entry reader test in step 8, and label the other direction advisory (docs/LIMITS.md or the PR) rather than guaranteed."
  evidence: "AC-9 -> `TAIL_SCAN_TOKENS` is by construction the distinct spellings of `TAIL_TRIGGER_TABLES`, the ten exports the test imports, and every spelling in a table is the constant its reader reads."
- id: G1-2
  type: FINDING
  rule_id: "P3"
  severity: important
  file: "pharn/features/text-truncated-tail-scan-3/PLAN.md:62"
  problem: "Which files count as code files is decided twice: in diff/tailScan.ts (tailScanFor picks a scanner) and in signals/signalFiles.ts (cutFilesRead's code branch). If they drift, a file that cutFilesRead treats as code may get no scanner and so never get textAddedLineMarker. That file is then never named, which fails open. Share one classifier between the two, or have cutFilesRead fall back to the CORE-406 rule for a code file that has textAddedLineCut but no recorded scan verdict."
  evidence: "**Which scanner** (`tailScanFor`, by the new path, with the same predicates `cutFilesRead` uses)"
- id: G1-3
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/text-truncated-tail-scan-3/PLAN.md:196"
  problem: "Some triggers are redundant by the plan's own reasoning: the JS `pass`, the Python `True`, and the Python wildcard atoms `ANY`, `mock.ANY` and `unittest.mock.ANY`. pyEquality already needs `assert` or `assertEqual(` on the line, and both are listed. These triggers mark any long JS or Python test line that holds those common words, which costs precision and adds no safety. The SPEC asks only that these spellings be exported, not that they be triggers."
  evidence: "`pass` and `True` are redundant by the same reasoning, but they are listed because the SPEC's Assumptions name them; they only add flags."
- id: G1-4
  type: FINDING
  rule_id: "P3"
  severity: minor
  file: "pharn/features/text-truncated-tail-scan-3/PLAN.md:311"
  problem: "The diff parser layer (diff/unified.ts) gains a value dependency on ten signal modules, and through the new RUNNER_NAMES import in runnerShadow.ts, which does not import testIndex/runnerNames.ts today, on typescript5 too. That reverses the parser-below-signals direction. Freedom from cycles rests on a check made by hand in this run plus lazy matchers that would hide a future cycle at run time. A test that pins the import graph (no module reachable from signals/tailTriggers.ts value-imports diff/unified.ts, report.ts or check.ts) would keep it that way."
  evidence: "`diff/unified.ts` imports `diff/tailScan.ts`, which imports `signals/tailTriggers.ts` ... `testIndex/runnerNames.ts` (through `runnerShadow.ts`, which imports `typescript5`)"
- id: G1-5
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/text-truncated-tail-scan-3/PLAN.md:77"
  problem: "The bound is counted in UTF-16 code units (65,536), but docs/LIMITS.md and docs/THREAT-MODEL.md are to call it 64 KiB. A line of non-ASCII text at the bound is far more than 64 KiB of UTF-8, so the docs should name the unit next to the 64 KiB wording that AC-13 asks for."
  evidence: "`MAX_TAIL_SCAN_CHARS = 65_536` UTF-16 code units (the SPEC leaves characters or bytes to the plan)"
- id: G1-6
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/text-truncated-tail-scan-3/PLAN.md:131"
  problem: "The plan gives no reason for the size of the alias word filter (1,024 bits, two hashes) and does not say when it fills up. One long minified test line with a few hundred distinct words fills it, and from then on every file with a counted skip or focus alias is marked. The next maintainer cannot tell whether that loss of precision was intended."
  evidence: "The hash `h` sets bits `h & 1023` and `(h >>> 10) & 1023` of the entry's filter."
- id: G1-7
  type: FINDING
  rule_id: "P1"
  severity: minor
  file: "pharn/features/text-truncated-tail-scan-3/PLAN.md:356"
  problem: "The build unit test leaves out three behaviours the plan relies on. (1) The config branch is decided before the code branch, which matters for a pharn-ci config with a JS name. (2) The scanner is chosen by the new path when a rename turns a test file into a source file. (3) A Python import alias is marked through tailAliasHit end to end; AC-4 covers only the JS const alias."
  evidence: "8. **Build unit test `packages/core/test/tail-scan.test.ts`** (rule 3). ... It drives `tailScanFor`, `parseUnifiedDiff` and `textCutSignalFiles` directly"
```
<!-- GRILL-FINDINGS:END -->

## Summary (advisory)

What was checked against the live tree at `ad105d9b`, read as data:

- **The readers.** `testLines.ts`, `ti03.ts`, `ti03Exit.ts`, `ti04.ts`, `ti08.ts`, `ti13.ts`, `ti16.ts`, `alwaysTrue.ts`,
  `selfComparison.ts`, `wildcardExpected.ts`, `runnerShadow.ts` and `ti17.ts`, plus `testIndex/runnerNames.ts`.
- **Where the cut is decided.** `signalFiles.ts`, `diff/unified.ts` `keepLine`, and the `check.ts` wiring.

What holds up:

- **Spellings and match modes.** Every spelling and match mode the plan's table names matches what its reader really
  does: case sensitivity, blanks, word boundaries, and `indexOf` against start-of-line reads.
- **Fail closed against padding.** No padded marker was found that would escape a single-line reader: a head token
  always counts, and case 4 covers the multi-line JS matcher definition.
- **The removed side** can only cancel a marker that really was on the removed line.
- **Import cycles.** A transitive import walk run here found no cycle back into `diff/unified.ts`, `report.ts` or
  `check.ts`.
- **Can only mark less.** The claim that the new rule never marks a file CORE-406 would not mark holds: every new mark
  still needs ink past character 400.

The concerns are about how the fail-closed property is kept true over time, not whether it holds today:

- **G1-1, the AC-9 test.** It is true by construction, so the SPEC's "a reader cannot drift from its table" is not
  backed by any test.
- **G1-2, the file classification.** Splitting it between `tailScanFor` and `cutFilesRead` makes drift fail open, not
  closed.

The rest:

- **G1-3, precision.** Redundant triggers cost precision for nothing.
- **G1-4, layering.** The diff parser now imports the signals layer, and through it `typescript5`.
- **G1-5, the bound's unit.** The 64 KiB wording does not name the unit the code counts in.
- **G1-6, the filter.** The word filter's size is not explained, nor when it fills up.
- **G1-7, testing.** Three behaviours have no direct test.

Not raised as a finding:

- **The six corpus false blocks.** The plan did not check them against the new rule beforehand. By the N1.10 review
  notes, `compress.ts` and the three `code-block.tsx` files are source files with no source token, and `#11208` stays
  blocked for its 5000-line cut. So at most the two test files and the fixture page can stay marked, which is under the
  bar; AC-14 measures it anyway.
- **Observability.** Gate behaviour in a CI check, with no runtime in production.
- **Security and privacy.** The scan is linear and bounded, keeps no text, and the filter can only add marks.

ADVISORY VERDICT: 7 concerns raised (0 blocking-severity, 2 important, 5 minor) — for the human to weigh before /pharn-build
