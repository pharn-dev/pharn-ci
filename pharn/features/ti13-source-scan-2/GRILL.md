# GRILL — ti13-source-scan-2 (round 3)

`pharn/features/ti13-source-scan-2/PLAN.md` · chain: GREEN (verified by pharn/floor/check-plan-spec-agree.mjs) · lessons: GREEN (verified by pharn/floor/check-plan-lessons.mjs)

skills: mode=none (no-skills); read=[]
grillers: 10 registered, 10 printed (pharn/floor/griller-extract.mjs) — 139039 B of griller files, 72251 B printed; deep omission: 10 pharn-owned, 0 other; left out where present: guarantee-audit (10), machine-readable-emission (10), two-layers (10), layer-1 (10), finding-output (10); kept whole: none

## Deterministic plan scans (`pharn/floor/grill-scan.mjs`)

Advisory: each finding below gates nothing. The scanners detect a pattern's presence on a line; a scanner finding
is not the griller's judgment.

Findings: none (no secrets, PII or i18n scanner hit).

- `scan-plan-migrations`: mentions false. Not a finding: whether the plan needs or adequately declares this is the migrations griller's judgment.
- `scan-plan-observability`: mentions true — lines 44 (logging), 47 (logging), 48 (logging), 54 (logging), 58 (logging), 208 (logging), 304 (logging), 368 (logging). Not a finding: whether the plan needs or adequately declares this is the observability griller's judgment.

## Findings

<!-- GRILL-FINDINGS:BEGIN — rendered by pharn/floor/grill-findings.mjs from grill-findings.json; do not edit -->
Findings: none.
<!-- GRILL-FINDINGS:END -->

## Summary (advisory)

Round 3 re-checks the plan after the two round-2 findings triaged `replan` (G2-1, G2-2). G2-3 was triaged `proceed`
and is now named in Risks. Both replans are addressed. Each claim below was checked against the live tree at
`7bedd15b`:

- G2-1 (`packages/cli/test/ac-secrets-cli.test.ts`): `runCli` now records the `deps.git` arguments separately from the
  `gitBatch` calls. It keeps the `deps.git` half of today's "no cat-file" check whole, and adds two assertions on the
  `<rev>:<path>` lines of the batch inputs. The product calls `cat-file` only through `gitBatch`, in `batchCheck` and
  `batchRead` (`packages/node-io/src/gitBlobs.ts`). The `--batch` inputs hold object ids only. Today's assertion
  passes on the plain repository, so no read sends `cat-file` there today, and the TI13 read is the only new sender.
  That makes "every named path is `src/math.ts`" hold. `agentConfigSecretPaths` and `scanAgentSetup` are exported from
  `packages/core/src/index.ts`, so the test's import passes `index-exports.test.ts`.
- G2-2 (`packages/node-io/test/gather-subject-sources.test.ts`, `subject` case): `readTestSources` builds the check
  input as the merge-base lines and then the `HEAD` lines (`packages/node-io/src/testSources.ts`). So in the `subject`
  repository the subject read and the TI13 read each send `<base>:src/math.ts\n<head>:src/math.ts\n`. No other read
  there names `src/math.ts` without `src/math.test.ts`: the diff touches no Python, manifest, workflow, agent or
  instruction file. A subject read folded into the test files' call would name the test file and be filtered out, so
  `toBeGreaterThanOrEqual(2)` fails again exactly when the subject read is not a call of its own. The SPEC's
  Constraints entry for this file allows a count per case ("two in `subject`, one in `sourceOnly`"). The Risks
  paragraph leaves it to the supervisor to decide whether this edit counts as a fourth changed test. That is the
  right place for the question: the SPEC already allows the count.
- Also re-checked: `packages/node-io/test/ti12-python-sources-gather.test.ts`. Its source-only run modifies
  `pkg/mod.py`, and its control run does not. So the TI13 read adds exactly one check call (two lines) and one read
  call, and TI12's head-only request stays a single-line input that does not appear. The
  `sourceOnly` repository of the subject test changes `src/math.ts` alone, so the TI13 input the plan splices out
  appears exactly once there.

Further checks this round found no new gap:

- `gitDiffArgs` diffs `base...head`, so the diff and the copies both start at the merge base, as the copies-disagree
  Risks entry says. Kept text is decided per path (`decideKeep`), so a cut source file keeps `hunks` and passes the
  entry tests.
- `gatherTestSources` logs on every unresolved revision, so the new read's silence in that case loses no reason.
  `RunRevisions` resolves once, so `ac-revisions-once.test.ts` keeps its counts.
- No test asserts the full set of gathered keys. The tests that walk the fixture tree are scoped to their own
  directories or suffixes (the TI07 walk reads `fixtures/test-integrity/TI07/`, the skylos pins read their own
  directories).
- `signal-registry.test.ts` counts signal ids in string literals only, so doc comments in `sourceCopies.ts` or
  `ti13.ts` cannot trip it.
- `text-coverage.ts`'s `check` spreads its input, so `sourceCopies` reaches `check()` from the fixture tests and the
  AC tests.
- The THREAT-MODEL table has rows C1 to C11 and none holds `TI13`, so the new C12 is the single row that AC-16 asks
  for.
- The `SECURITY.md` data-handling row for source code already covers `git cat-file` text at the merge base and
  `HEAD`. `docs/checks/test-integrity.md` and `docs/output.md` describe what TI13 reports, not what it reads. Neither
  becomes false.

Grillers, none with a finding:

- architecture: the plan fits. It mirrors the TI02 subject read, keeps core pure and lets node-io do the reading.
- coupling: the duplicated early returns are G1-7, triaged `proceed`, and are not raised again.
- documentation: LIMITS, THREAT-MODEL, CHANGELOG and the doc comments are declared. AGENTS.md and CLAUDE.md are a
  stated follow-up for a person.
- error-handling: a git failure falls back to the diff-line reader and logs one line. An unknown copy falls back per
  file.
- observability: the scanner hits are the log rule for the new read. As in round 2, a file past a cap of the TI13
  read is not logged. The SPEC accepts that.
- performance: the caps bound the read, the scan is linear, and AC-13 pins the scan.
- privacy: the scanner is clean.
- security: no source text reaches a signal or message, and unsafe paths never reach git's stdin.
- testability: every AC has a mapped test, and so do the fallback branches. The round-2 edits make two narrowed tests
  stricter than they would otherwise be.
- comprehension: the plan writes down why it chose the caps, the excuse order, the separate read and the per-case
  count.

ADVISORY VERDICT: 0 concerns raised (0 blocking-severity, 0 advisory). This is for the human to weigh before
/pharn-build. The two floor results in the header are this stage's only deterministic claims. The verdict is model
judgment, and "no concerns" does not mean the plan is sound.
