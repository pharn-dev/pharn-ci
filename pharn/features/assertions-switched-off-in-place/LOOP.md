---
decision: STOP_GREEN
iterations: 1
cap: 3
commit: 33ebb9d574a3bd368042af90bc2daeae82264df2
date: 2026-11-29
isolation: {"outcome":"HOST","evidence":["cred:ssh-dir","cred:ssh-agent","cred:gh-hosts","cred:credential-helper","cred:aws-credentials","cred:npmrc-home"],"accepted_host_execution":true}
---

# LOOP — assertions-switched-off-in-place

`check-loop.mjs` stopped the run at iteration 1 with `STOP_GREEN`: `/pharn-verify` `PASS` and `/pharn-regress`
`no-regressions`.

- Stages that ran: spec (approved by the model), plan, grill and triage in three rounds (round 1: 9 findings, `replan`;
  round 2: 4 findings, `replan`; round 3: 3 findings, `replan` with no re-plan round left), the supervisor
  (`proceed-at-risk`, known risk G3-1), the test stage (`check-test-stage.mjs --require-test-first` printed READY
  test-first; all 10 ACs failed before the build, and the full `pnpm test` ran once before the lock with only the 10 new
  tests red), then one build, regress and verify iteration.
- Entry gates: `lint`, `base:test`, `test` and `build` all measured green on the tree the run started from; the final
  read exited `0`.
- Iteration 1: the build reported `done gate:fail`. The build agent's report says its full-gate `test` run had 21
  `TestTimeoutError` failures under a host load average of 50 to 140, none an assertion failure, and that the 21 files
  passed when re-run directly with a longer timeout. Regress then measured `no-regressions` and verify `PASS`; freshness
  `FRESH`; `check-loop.mjs` exit `0`, `STOP_GREEN`.
- Standing reds: none measured.
- Pointers: `SPEC.md`, `PLAN.md` (round 3; `PLAN.r1.md`, `PLAN.r2.md`), `GRILL.md` (`GRILL.r1.md`, `GRILL.r2.md`),
  `grill-triage.json` (and `.r1`, `.r2`), `SUPERVISOR.json`, `AC-TESTS.md`, `AC-TESTS.lock.json`, `BUILD.md`,
  `REGRESSION.md`, `VERIFY.md`.

## Known risk

- G3-1 (see `SUPERVISOR.json` for the reason, `RUN-REPORT.md`'s `## Known risk` for the text)

## Outcome

- commit: committed pharn-loop/assertions-switched-off-in-place
- spec: approved by the model
- blocked: none
- ac-tests: test-first

## Handoff

### investigated

Whether the build's red full gate hides a real failure: the build agent's report names 21 timeouts under heavy host load
and none an assertion failure, and the later regress and verify runs measured `no-regressions` and `PASS`. The precision
corpus was not run: it needs a hand rating, so the in-body skip of an existing test ships at `warn` under the SPEC's
"cannot measure" rule.

### learned

An earlier run of this intent stopped on a guard test that reads test titles for `if (` followed by `python`; this run's
SPEC and plan carried that rule and the AC tests passed. A policy that sets TI03 to `block` also raises the new exit and
in-body-skip findings, as it does TI03's other warnings; this is documented and pinned in a test.

### next_steps

A person reviews the branch. The PR description should say that the precision corpus was not re-run and that the in-body
skip of an existing test ships at `warn`, and should name G3-1: an added `const assert = require("node:assert")` in a
modified CommonJS test file gets a TI17 warning.
