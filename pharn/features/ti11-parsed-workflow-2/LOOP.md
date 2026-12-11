---
decision: STOP_TERMINAL
iterations: 1
cap: 3
commit: 7bedd15bb43577d38d79fdce818f926da8110633
date: 2026-12-10
isolation: {"outcome":"HOST","evidence":["cred:ssh-dir","cred:ssh-agent","cred:gh-hosts","cred:credential-helper","cred:aws-credentials","cred:npmrc-home"],"accepted_host_execution":true}
---

# LOOP — ti11-parsed-workflow-2

- Stages: spec (model-approved), plan r1, grill r1, triage r1 (`replan`: G1-1, G1-2, G1-3), plan r2, grill r2,
  triage r2 (`spec`: G2-4, G2-5), supervisor (`proceed-at-risk`), entry gates read green, test (`READY test-first`,
  23 ACs red before the build), build iteration 1 (`done gate:pass`), regress, verify.
- Iteration 1: verify `FAIL` (failing gate `test`; AC gate `PASS`, completeness `complete`), regress `inconclusive`
  (`reason_code` `per-test-record-refused`). Freshness `FRESH`. `check-loop.mjs` exit 4: `STOP_TERMINAL`,
  `terminal_cause` `unmeasured`.
- Standing reds, quoted as DATA:
  - verify gate `test` (exit 1): one failed test, outside the plan's files and untouched by this change —
    `packages/core/test/ac-action-pins-fail-closed.test.ts` "AC-22: reads a tracked file from its blob, so no git
    attribute or edit of the work tree hides a uses", `TestTimeoutError: Test timed out in 5000ms` (5879 ms). 6210 of
    6211 tests passed. Load average at the stop: 72.69 117.63 92.85.
  - regress: not measured per test. The head record of `test` holds 3 tests in a compared file whose identity is
    ambiguous (`duplicate-test-id`): `packages/core/test/ti17-assert-forms-growth.test.ts`, an existing file this change
    does not touch, whose duplicate titles are present at the base too. The base `test` gate also exited 1
    (`pre_existing: ["test"]`, 1 failed of 6139).
- Pointers: `GRILL.md`, `GRILL.r1.md`, `grill-triage.json`, `grill-triage.r1.json`, `SUPERVISOR.json`,
  `REGRESSION.md`, `VERIFY.md`, `BUILD.md`.

## Outcome

- commit: not committed: STOP_TERMINAL
- spec: reverted to Draft
- blocked: none
- ac-tests: test-first

## Known risk

- G2-4 — reason in `SUPERVISOR.json`; text in `RUN-REPORT.md` `## Known risk`
- G2-5 — reason in `SUPERVISOR.json`; text in `RUN-REPORT.md` `## Known risk`

## Handoff

### investigated

The test gate's only failure is a 5 s wall-clock timeout in a CORE-425 test, outside the plan's files and identical
to the base run's failure class under a load average near 100. The regress refusal comes from duplicate test titles
in `ti17-assert-forms-growth.test.ts`, which exist at the base as well; no file of this change is involved. All 23 AC
tests pass, and the build's own full gate (test, lint, build) passed before regress.

### learned

On this machine at this load, the full suite's timing-sensitive tests and the per-test regress comparison (which
refuses duplicate test ids in any compared file) both stop a loop for reasons outside the change. The duplicate
titles in `ti17-assert-forms-growth.test.ts` make every regress over this repository inconclusive until they are made
unique.

### next_steps

A person decides between a hand commit of the working tree after a clean full test run at low load, and a re-run
once the duplicate TI17 test titles are fixed on main. The working tree holds the build; SPEC.md is a Draft again.
