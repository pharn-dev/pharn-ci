---
decision: STOP_GREEN
iterations: 1
cap: 3
commit: 33ebb9d574a3bd368042af90bc2daeae82264df2
date: 2026-11-29
isolation: {"outcome":"HOST","evidence":["cred:ssh-dir","cred:ssh-agent","cred:gh-hosts","cred:credential-helper","cred:aws-credentials","cred:npmrc-home"],"accepted_host_execution":true}
---

# LOOP — long-line-cut-marks-truncated

- Stages that ran: spec (model-approved), plan, grill, triage (round 1: replan), re-plan, grill, triage (round 2: proceed), test, build, regress, verify.
- Iteration 1: verify PASS, regress no-regressions; `check-loop.mjs` exit 0, decision STOP_GREEN. Freshness FRESH.
- Standing reds: none.
- Pointers: GRILL.md, GRILL.r1.md, REGRESSION.md, VERIFY.md, BUILD.md.

## Outcome

- commit: committed (closeout decides)
- spec: approved by the model
- blocked: none
- ac-tests: test-first

## Handoff

### investigated

Whether reusing `textTruncated` for the long-line cut was possible: it breaks `ac-ti01-diff-caps`, so a separate `DiffFile.textLineCut` flag was added and `textCutSignalFiles` reads both. Whether TI08, TI16, TI17 and the Go line pass need a LIMITS entry: they read kept diff lines of files the message already names, so each gets a padded fixture instead.

### learned

A cut counts only when the part past character 400 holds a character other than space, tab or CR (decision of the SPEC stage). TI14 now compares the merge-base and head `coverage.exclude` lists through the new optional `CheckInput.baseConfigExclude`. Existing tests and fixtures with padded lines now gain a `TEST_INTEGRITY_TEXT_TRUNCATED` error without failing. The frozen-corpus count of added lines over 400 characters in signal-read files is still owed for the PR description.

### next_steps

Create branch `claude/core-406-<slug>`, run `pnpm build`, `pnpm lint`, `pnpm test`, open the PR, watch the six required checks, then count the corpus and name the intended output changes in the PR body.
