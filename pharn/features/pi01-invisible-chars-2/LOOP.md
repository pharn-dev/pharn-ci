---
decision: STOP_GREEN
iterations: 1
cap: 3
commit: 3019cf9fd40543cfbac78cac541373faab0df081
date: 2026-12-08
isolation: {"outcome":"HOST","evidence":["cred:ssh-dir","cred:ssh-agent","cred:gh-hosts","cred:credential-helper","cred:aws-credentials","cred:npmrc-home"],"accepted_host_execution":true}
---

# LOOP — pi01-invisible-chars-2

- Stages that ran: spec (model-approved), plan, grill and triage over three rounds (round 1 and 2 triaged `replan`, round
  3 raised no finding and triaged `proceed`), test (21 criteria, red run recorded), build, regress, verify.
- Iteration 1: regress `no-regressions`, verify `PASS`; freshness `FRESH`; `check-loop.mjs` exit 0, `STOP_GREEN`.
- Pointers: `GRILL.md`, `GRILL.r1.md`, `GRILL.r2.md`, `REGRESSION.md`, `VERIFY.md`, `BUILD.md`.
- The Precision corpus run (SPEC decision 7) is not part of the loop: the PLAN assigns it to whoever opens the PR.

## Outcome

- commit: committed pharn-loop/pi01-invisible-chars-2
- spec: approved by the model
- blocked: none
- ac-tests: test-first

## Handoff

### investigated

Round 1 and 2 grill findings (quoted DATA): the LIMITS draft understated what the never-flagged code points carry
(G1-2), the Khmer U+17B4/U+17B5 reason was ungrounded (G1-3), the corpus step lacked a collection method (G1-7), who
runs the corpus (G2-1), the shared corpus cache (G2-2) and whether THREAT-MODEL residual 41 belongs to row A8 (G2-3).
All were fixed in the plan; the plan counts residual 41 as part of row A8, so the build aligned it.

### learned

U+180B-U+180D, U+180F, U+1BCA0-U+1BCA3 and U+1D173-U+1D17A stay unflagged by decision (AC-16 pins it), so a run of them
passes anywhere in a line. `.agents/skills/pharn-ci-explain/references/codes.md` still describes the old PI01 table and
is re-pinned from upstream. `packages/core/src/diff/unified.ts` line 509 holds raw U+2028 and U+2029, which a later PR
re-adding that line would trip.

### next_steps

Run the precision corpus (PLAN Step 8) at load under 25, list and judge each new PI01 finding in the PR body, and update
docs/PRECISION.md per its convention. A false block needs a SPEC amend, not a build-time edit.
