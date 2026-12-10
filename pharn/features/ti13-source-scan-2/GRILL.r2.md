# GRILL — ti13-source-scan-2 (round 2)

`pharn/features/ti13-source-scan-2/PLAN.md` · chain: GREEN (verified by pharn/floor/check-plan-spec-agree.mjs) · lessons: GREEN (verified by pharn/floor/check-plan-lessons.mjs)

skills: mode=none (no-skills); read=[]
grillers: 10 registered, 10 printed (pharn/floor/griller-extract.mjs) — 139039 B of griller files, 72251 B printed; deep omission: 10 pharn-owned, 0 other; left out where present: guarantee-audit (10), machine-readable-emission (10), two-layers (10), layer-1 (10), finding-output (10); kept whole: none

## Deterministic plan scans (`pharn/floor/grill-scan.mjs`)

Advisory: each finding below gates nothing. The scanners detect a pattern's presence on a line; a scanner finding
is not the griller's judgment.

Findings: none (no secrets, PII or i18n scanner hit).

- `scan-plan-migrations`: mentions false. Not a finding: whether the plan needs or adequately declares this is the migrations griller's judgment.
- `scan-plan-observability`: mentions true — lines 45 (logging), 48 (logging), 49 (logging), 55 (logging), 59 (logging), 188 (logging), 284 (logging), 347 (logging). Not a finding: whether the plan needs or adequately declares this is the observability griller's judgment.

## Findings

<!-- GRILL-FINDINGS:BEGIN — rendered by pharn/floor/grill-findings.mjs from grill-findings.json; do not edit -->
```yaml
- id: G2-1
  type: FINDING
  rule_id: "P1"
  severity: minor
  file: "pharn/features/ti13-source-scan-2/PLAN.md:147"
  problem: "The ac-secrets-cli narrowing checks more loosely than it needs to. Today the assertion catFile(run.calls) covers every cat-file call made through deps.git and through deps.gitBatch, because runCli records the args of both. The narrowed assertion looks only at the <rev>:<path> lines of gitBatch inputs, so a cat-file call made through deps.git is no longer checked. The TI13 read uses gitBatch only, so the step could keep an assertion that no deps.git call has cat-file as its first argument. Then the narrowing would take out only what the TI13 read adds (AGENTS.md rule 4)."
  evidence: "`runCli` also records each `gitBatch` input whose args start with `cat-file`; for the plain repository the assertion becomes that the paths named by the `<rev>:<path>` lines of those inputs hold no agent config path"
- id: G2-2
  type: FINDING
  rule_id: "P1"
  severity: minor
  file: "pharn/features/ti13-source-scan-2/PLAN.md:368"
  problem: "In gather-subject-sources.test.ts, the subject case asserts that some batch input names src/math.ts and no test file, which is meant to show the subject read is a read of its own. In the subject repository the TI13 read sends byte-identical input, so that input alone now meets the assertion. The test's other assertions (the subjectSources files, and testSources lacking src/math.ts) do not show that a separate batch call is made. The plan notes the overlap but leaves the case as weak as the change makes it. The SPEC mentions a count per case (two in subject, one in sourceOnly), but it also allows exactly three test changes. A question for the human: accept the weaker case, or have the subject case count at least two such inputs."
  evidence: "`subject` case's \"a batch read of the source module alone\" (`toBeGreaterThan(0)`) is now also met by the TI13 read's input, and the same case still pins the subject read through the `subjectSources` files and base text it asserts"
- id: G2-3
  type: FINDING
  rule_id: "P6"
  severity: minor
  file: "pharn/features/ti13-source-scan-2/PLAN.md:378"
  problem: "The Risks list of tests that walk fixtures/ for .diff files names only ac-stream-diff. packages/core/test/diff-new-ranges.test.ts also reads every .diff under fixtures/: it checks that the reader gives the same result with and without pythonSourceRanges, and that keepPythonSourceRanges holds for every file given ranges. The new added-py/change.diff adds a Python source file, so that file gets ranges in this test. The fixture should still pass, but the plan has not checked the test, and the SPEC treats any failing test outside the plan as a stop."
  evidence: "The tests that list fixture directories recursively filter by suffix (`ac-stream-lcov` on `.info`, `ac-stream-diff` on `.diff`, and the new `.diff` files are valid git diffs)."
```
<!-- GRILL-FINDINGS:END -->

## Summary (advisory)

Round 2 re-checks the plan after the five round-1 findings triaged `replan` (G1-1, G1-2, G1-3, G1-4, G1-6). Each one
is addressed in the revised plan. Each claim below was checked against the live tree at `7bedd15b`:

- G1-1: step 10 now edits the opening paragraph of "What test integrity does not catch" and adds one sentence to
  section 8's `The diff.` bullet. Only `ac-ti0717blk-docs.test.ts` reads that section, and it reads only the list
  items. No existing row of the THREAT-MODEL section 2 table holds `TI13`, so AC-16's one-row rule can hold with the
  new C12. `CHANGELOG.md` has `### Changed` under Unreleased, and no Unreleased entry names TI13.
- G1-2: step 6 checks that the TI13 input was found before removing it. The input it looks for,
  `<base>:src/math.ts\n<head>:src/math.ts\n`, is what `batchCheck` builds from `readTestSources` (base requests
  first, the merge base equal to the base commit in that linear repository).
- G1-3: the title clause and the assertion label are reworded.
- G1-4: step 10b adds an Action test, built like `ac-long-line-cut-action.test.ts`. That test pads a V8 hint in
  `src/app.ts` and asserts only the failed step and the truncation message, so the new TI13 signal there does not
  break it.
- G1-6: step 7 adds an added file whose head copy is dropped, absent or unavailable, and the respelled case with one
  side unavailable.

The plan's core claims also hold against the code:

- `detectTI13` is called directly from `check.ts:472`, not through the registry.
- `markerOf` and the two patterns are linear: no nested quantifier, and the reach word is read one character at a time.
- `addedLines` has no 5000 cap (`unified.ts:423`). `oldPath` is always set on a `DiffFile`.
- The one `cat-file --batch` call for both sides fits under the 64 MiB batch buffer at the 2 × 16 MiB caps.
- The TI12 test's extra calls are exactly two, because `pkg/mod.py` is modified, so the TI13 check input has two
  lines and is told apart from TI12's single-line head request.
- A count per family and reach cannot rise by more than the added lines that hold such a hint when both copies and
  the diff come from the same commits. Unchanged lines give equal counts on both sides, so the plan's excuse order
  places every finding on an added line in a real run.

The three new concerns are all about test strength and how complete the plan's discovery is. None is about the
product code.

- G2-1: the ac-secrets-cli narrowing could keep the check on the `deps.git` channel.
- G2-2: a fourth assertion in `gather-subject-sources.test.ts` (the subject case) is weakened by the new read without
  being edited. This is a question for the human, because the SPEC caps the changed tests at three.
- G2-3: `diff-new-ranges.test.ts` also reads the new `.diff` fixtures and is not named in the plan. It should pass.

Grillers:

- No finding, with a reason for each:
  - architecture: fit recognized. It mirrors the TI02 subject read, with core pure and node-io reading.
  - coupling: the duplicated early returns are G1-7, triaged `proceed`, and are not raised again.
  - documentation: LIMITS, THREAT-MODEL, CHANGELOG and the doc comments are declared. AGENTS.md and CLAUDE.md are a
    stated follow-up for a person.
  - error-handling: a git failure falls back to the diff-line reader and logs one line. An unknown copy falls back
    per file.
  - performance: the read is bounded by the caps, the scan is linear, and AC-13 pins the scan.
  - privacy: the scanner is clean and no personal data is handled.
  - security: no source text reaches a signal or message, and unsafe paths never reach git's stdin.
  - testability: tests are declared for every AC and for each fallback branch.
  - comprehension: the WHY of the caps, the excuse order and the separate read is captured.
- Observability, noted but not raised: a file that falls back because it passed a cap of the TI13 read is not logged
  or marked in the report. The other committed reads behave the same way, and the SPEC accepts it ("a file past a cap
  loses nothing").

ADVISORY VERDICT: 3 concerns raised (0 blocking-severity, 3 advisory; all minor), for the human to weigh before
/pharn-build. The two floor results in the header are this stage's only deterministic claims. This verdict is model
judgment and does not mean the plan is sound.
