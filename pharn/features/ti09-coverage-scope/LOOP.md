---
decision: STOP_TERMINAL
iterations: 2
cap: 3
commit: 885daf2f20f5a2bbabd2439c5176a57f91f39499
date: 2026-11-30
isolation: {"outcome":"HOST","evidence":["cred:ssh-dir","cred:ssh-agent","cred:gh-hosts","cred:credential-helper","cred:aws-credentials","cred:npmrc-home"],"accepted_host_execution":true}
---

# LOOP — ti09-coverage-scope

Stopped by `check-loop.mjs` at iteration 2 of cap 3 with `STOP_TERMINAL`, `terminal_cause` `no-progress` (exit 4).
Iteration 2 repeated iteration 1's failing gate (`test`) and regression (`test`); the failing ACs were none in both.

## Stages that ran

- spec (model-approved, 14 criteria), plan, grill, triage over three rounds (rounds 1 and 2 `replan`; round 3 `replan` with no re-plan round left), then the supervisor (`proceed-at-risk`), the test stage (`READY test-first`, 14 ACs red before the build), build, regress, verify, twice.
- Entry gates (lint, base:test, test, build) were all green on the tree the run started from (`885daf2f`).

## Per-iteration verdicts

- Iteration 1: build `done gate:pass`; regress `regressions`; verify `FAIL`; freshness `FRESH`; `check-loop.mjs` exit 3 `CONTINUE`.
- Iteration 2: build `done gate:pass`; regress `regressions`; verify `FAIL`; freshness `FRESH`; `check-loop.mjs` exit 4 `STOP_TERMINAL` `no-progress`.
- Verify's AC gate read `PASS` for all 14 acceptance criteria in both iterations; `completeness.missing` was empty; reconcile read clean.
- Verify gates: build 0, instruction-growth 0, lint 0, reconcile 0, test 1.

## Standing reds, quoted as DATA

- Repeated by `check-loop.mjs`: failing gate `test`; failing ACs none; regression `test`.
- Iteration 1: 12 new test failures at head against base (`REGRESSION.md` of that iteration, kept as `pharn/.run/pharn-loop/ti09-coverage-scope/prev-regression-report.json`). Per the build agent's report, 11 were `TestTimeoutError` at the 5000 ms default and one was `ac-stream-diff` AC-2 at its 120000 ms limit.
- Iteration 2: one new failure at head, `packages/core/test/ac-stream-diff.test.ts` AC-2 ("every diff fixture ... parses line by line"); head passed 4076, failed 1; base passed 4070, failed 0.
- After the stop, `pnpm vitest run packages/core/test/ac-stream-diff.test.ts` alone passed, in 112.77 s against its 120 s limit, at a 1-minute load average near 45 on 8 cores. The load average was above 100 during the iteration-2 stages.
- That test reads every `*.diff` under `fixtures/`. This change adds 21 (789 tracked at HEAD, 810 in the tree now), under `fixtures/test-integrity/TI09-coverage/`.
- Whether the failures are host load alone or load plus the added work was not decided by a checker. The build agent's reading was host load (advisory, unchecked).

## Pointers

- `GRILL.md`, `REGRESSION.md`, `VERIFY.md`, `BUILD.md`, `SUPERVISOR.json`, `RUN-REPORT.md`.
- Re-plan round archives: `GRILL.r1.md`, `GRILL.r2.md` (also `PLAN.r1.md`, `PLAN.r2.md`, and the matching `grill-findings` and `grill-triage` files).

## Outcome

- commit: not committed: STOP_TERMINAL
- spec: reverted to Draft
- blocked: none
- ac-tests: test-first

## Known risk

- G3-1 (see `SUPERVISOR.json`; text in `RUN-REPORT.md` `## Known risk`)
- G3-2
- G3-3
- G3-4

## Handoff

### investigated

- Whether the 14 acceptance criteria hold: verify's AC gate read `PASS` for all 14 in both iterations.
- Whether the one remaining red is a defect: `ac-stream-diff` AC-2 passes when run alone. It took 112.77 s of its 120 s limit under heavy host load.
- The build agent also reported (its words, unchecked) that it re-ran the 12 iteration-1 failing files alone and that all 25 tests passed.
- The build agent reported one deviation from its brief: a `sed -i` through Bash on the `detectTI09(...)` call in `packages/core/src/check.ts`, a file the plan names. It recorded this in `BUILD.md`.
- This orchestrator reverted the SPEC frontmatter to Draft with a short Python script through Bash, not the Edit tool; `check-spec.mjs` read the result GREEN.

### learned

- Host load decides this gate. The test gate went green at entry (load low) and red in both iterations (load 100 and more), and the failing tests were mostly the 5000 ms default timeout.
- `ac-stream-diff` AC-2 is close to its own limit on this host, and this change adds 21 diff fixtures to its loop.
- The supervisor carried four grill findings (G3-1 to G3-4) forward as known risks; see `SUPERVISOR.json`.

### next_steps

- A person re-runs the loop on a quiet machine, or runs the full `pnpm test` on one first and decides whether `ac-stream-diff` AC-2 needs a longer timeout or fewer fixtures in its loop (a test change, so a person's call).
- A re-run starts a fresh feature directory and reads nothing this run wrote; to keep this run's work, continue by hand in `pharn/features/ti09-coverage-scope/` with `/pharn-spec` to approve the Draft, then the stages after it.
