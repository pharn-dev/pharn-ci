# GRILL — ti13-source-scan-2 (round 1)

`pharn/features/ti13-source-scan-2/PLAN.md` · chain: GREEN (verified by pharn/floor/check-plan-spec-agree.mjs) · lessons: GREEN (verified by pharn/floor/check-plan-lessons.mjs)

skills: mode=none (no-skills); read=[]
grillers: 10 registered, 10 printed (pharn/floor/griller-extract.mjs) — 139039 B of griller files, 72251 B printed; deep omission: 10 pharn-owned, 0 other; left out where present: guarantee-audit (10), machine-readable-emission (10), two-layers (10), layer-1 (10), finding-output (10); kept whole: none

## Deterministic plan scans (`pharn/floor/grill-scan.mjs`)

Advisory: each finding below gates nothing. The scanners detect a pattern's presence on a line; a scanner finding
is not the griller's judgment.

Findings: none (no secrets, PII or i18n scanner hit).

- `scan-plan-migrations`: mentions false. Not a finding: whether the plan needs or adequately declares this is the migrations griller's judgment.
- `scan-plan-observability`: mentions true — lines 31 (logging), 34 (logging), 35 (logging), 40 (logging), 44 (logging), 146 (logging), 197 (logging), 254 (logging). Not a finding: whether the plan needs or adequately declares this is the observability griller's judgment.

## Findings

<!-- GRILL-FINDINGS:BEGIN — rendered by pharn/floor/grill-findings.mjs from grill-findings.json; do not edit -->
```yaml
- id: G1-1
  type: FINDING
  rule_id: "P7"
  severity: important
  file: "pharn/features/ti13-source-scan-2/PLAN.md:281"
  problem: "The plan leaves two docs/LIMITS.md passages stale for a reason that does not hold. The opening of 'What test integrity does not catch' (LIMITS.md:1618-1626) lists which signals also read file text, leaves TI13 out, and says 'A file whose changed lines run past 5000 is read only up to that point'. Section 8's 'The diff.' bullet says 'A finding past the cut is not seen'. Both become wrong for a TI13 file whose copies are read. The reason given is that ac-ti0717blk-docs.test.ts reads that section, but that test only picks the list items that start with '- `<name>` ' (lines 162-172) and never reads the opening paragraph. So the paragraph can be edited safely, and adding a sentence to 'The diff.' bullet keeps every phrase that ac-tail-cap-docs and ac-long-line-cut-docs require."
  evidence: "there, and `ac-ti0717blk-docs.test.ts` reads that section, so it is left alone."
- id: G1-2
  type: FINDING
  rule_id: "P1"
  severity: minor
  file: "pharn/features/ti13-source-scan-2/PLAN.md:118"
  problem: "The gather-subject-sources narrowing removes the TI13 batch-check input with indexOf and splice but never checks that indexOf found it. If it returns -1, splice(-1, 1) quietly removes the last recorded input instead. Checking that the index is at least 0 asserts only that the input appears at least once, which the SPEC allows; it does not assert that it appears exactly once."
  evidence: "with `indexOf` and `splice`; then assert that no remaining input names `src/math.ts`."
- id: G1-3
  type: FINDING
  rule_id: "P1"
  severity: minor
  file: "pharn/features/ti13-source-scan-2/PLAN.md:126"
  problem: "The ac-secrets-cli narrowing changes the assertion but keeps the test title ('a repo with no scannable path makes no cat-file call') and the assertion label 'no cat-file call'. After the change the plain repository does make cat-file calls (the TI13 read of src/math.ts), so both describe a property the test no longer checks. They should name what it checks now: no cat-file input names an agent config path."
  evidence: "`packages/cli/test/ac-secrets-cli.test.ts`, line 107: `runCli` also records each `gitBatch` input; for the plain"
- id: G1-4
  type: FINDING
  rule_id: "P1"
  severity: minor
  file: "pharn/features/ti13-source-scan-2/PLAN.md:268"
  problem: "No planned test shows that the Action passes sourceCopies to check(). Every real-git criterion (AC-10, AC-11, AC-12, AC-14) runs the CLI. The CLI/Action parity test filters on a fixed GATHERED list that leaves out the new key, and the SPEC freezes that test. So the Action path rests only on the '...gathered' spread at run.ts:486, which is true today but nothing guards it. One new Action-side test would cover it, for example a TI13 finding on a padded hint with a local diff."
  evidence: "`ac-gather-sources-parity.test.ts` compares only a fixed list of gathered keys that does not include the new one;"
- id: G1-5
  type: FINDING
  rule_id: "P0"
  severity: minor
  file: "pharn/features/ti13-source-scan-2/PLAN.md:264"
  problem: "The Risks section says that copies disagreeing with the diff 'cannot happen' in a real run. That is stated as a guarantee, but it rests on reasoning about the code (diffEnds and the read share one RunRevisions resolution) with no floor primitive and no test behind it. Label it advisory, or pin it with a real-git test through gatherSources() and check() of the shape where the copies change the result: a re-indented existing hint (AC-3's src/a.ts) gives no finding. AC-10 to AC-12 only append lines, so they cannot catch a misaligned base copy."
  evidence: "base, and the copies are read at the merge base and at `HEAD` of the same resolution), so this cannot happen there."
- id: G1-6
  type: FINDING
  rule_id: "P1"
  severity: minor
  file: "pharn/features/ti13-source-scan-2/PLAN.md:130"
  problem: "Two branches of the known-or-unknown decision have no core-level test in the plan. One is an added file whose head copy is dropped or absent: it must fall back to the diff-line reader with today's new-file severities (warn for a one-line hint), but AC-7 covers only modified files. The other is a copies side that is { unavailable } passed straight to check(): it is reached only through the CLI in AC-14, and there both sides are unavailable at once."
  evidence: "7. **Fixture-based tests of the new path (AGENTS.md rule 3).** Four cases under `fixtures/ti13-copies/`, each a"
- id: G1-7
  type: FINDING
  rule_id: "P3"
  severity: minor
  file: "pharn/features/ti13-source-scan-2/PLAN.md:44"
  problem: "gatherSourceCopies repeats the checks that readChangedSources already makes (the effective mode, baseAndHeadUnread, an empty selection, then readTestSources and a log line when the base side is unavailable), differing only in staying silent when the revisions do not resolve. That makes a second copy of an established helper that can drift from it. One option on readChangedSources (stay silent when the revisions are unresolved) would keep one helper; the callers that already use it would not change. This is a judgment call for the human."
  evidence: "`GatheredSources.sourceCopies`. `readChangedSources` is not reused because it logs for an unresolved revision too."
```
<!-- GRILL-FINDINGS:END -->

## Summary (advisory)

I checked the plan against the live tree at `7bedd15b`. These claims hold:

- **Wiring.** `check.ts:472` calls `detectTI13(signalDiff, mode)` directly; the registry entry holds no call signature. `cli/main.ts:450` and `action/run.ts:486` spread `...gathered` into the input.
- **The reader.** `readTestSources` makes one batch-check and one batch read, catches every git step as `unavailable`, and makes no call for an empty request.
- **Line numbers.** `DiffFile.addedLines` is filled for every added line, with no cap of 5000.
- **Same revisions.** The CLI diff is `git diff <base>...<head>` with `--find-renames`, using the commit ids that `diffEnds` resolved from the same `RunRevisions` the read uses.
- **Decoding.** `decodeTestSourceText` returns null for a NUL byte or for text that is not UTF-8. Such a file is dropped as `binary` and falls back to the diff-line reader, so the check stays closed.
- **The three narrowed tests.** Their inputs match the plan's arithmetic. In `sourceOnly` the TI13 batch-check input is exactly `<base>:src/math.ts\n<head>:src/math.ts\n`. The TI12 test gains exactly two calls, because the blobs of `pkg/mod.py` differ between base and head. The `--batch` read input names object ids only.
- **The excuse rule.** It reproduces every SPEC example by hand: AC-3, AC-4, AC-5 and AC-8.
- **Scan time.** The patterns stay linear: `JS_MARKER` and `PY_MARKER` only have a bounded run of spaces after each anchor.
- **No new collisions.** No existing test reads "What TI13 misses" or "Four reads". THREAT-MODEL has no row C12 yet and no section 2 row names TI13. CHANGELOG Unreleased has `### Changed` and no entry naming TI13.

The concerns, by weight:

- **G1-1, docs that become false.** Two passages in `docs/LIMITS.md` will be wrong after the build: the opening of "What test integrity does not catch" and the "The diff." bullet of section 8. The plan's reason for leaving them alone does not match what `ac-ti0717blk-docs.test.ts` actually reads.
- **G1-2, G1-3, test-narrowing details.** One is a missing guard on `indexOf`; the other is a test title and label that become untrue.
- **G1-4, G1-5, G1-6, coverage gaps.**
  - The Action path for the new input has no test.
  - The safety claim that findings sit only on added lines is stated as a guarantee, with no test and no advisory label.
  - Two fallback branches are not reached by a core-level test: an added file with an unknown head copy, and a side that is `unavailable`.
- **G1-7, design judgment.** The plan duplicates the checks of `readChangedSources` where one option on that helper would do.

Out of scope, and the plan already defers them:

- `AGENTS.md` and `CLAUDE.md` describe what `gatherSources()` reads; that sentence stays out of date until a person updates it.
- The precision-corpus re-run and the PR-body items are done outside the pipeline.

ADVISORY VERDICT: 7 concerns raised (0 blocking-severity, 1 important, 6 minor). These are model judgment for the human to weigh before /pharn-build, not a statement about the plan's quality.
