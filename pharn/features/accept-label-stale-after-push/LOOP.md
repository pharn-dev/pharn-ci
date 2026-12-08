---
decision: STOP_GREEN
iterations: 1
cap: 3
commit: 3019cf9fd40543cfbac78cac541373faab0df081
date: 2026-12-08
isolation: {"outcome":"HOST","evidence":["cred:ssh-dir","cred:ssh-agent","cred:gh-hosts","cred:credential-helper","cred:aws-credentials","cred:npmrc-home"],"accepted_host_execution":true}
---

# LOOP — accept-label-stale-after-push

CORE-589 (N6.1): the accept label stops covering commits pushed after the sign-off. A full run, one iteration, green.

## Outcome

- commit: committed pharn-loop/accept-label-stale-after-push
- spec: approved by the model
- blocked: none
- ac-tests: test-first

## What ran

- Entry: isolation `HOST` with `--accept-host-execution`; entry gates measured again (`--refresh-entry`) and read green.
- SPEC approved by the model (13 criteria). Plan, grill and triage ran three rounds: round 1 and 2 `replan`, round 3
  `replan` with no round left, so the supervisor decided `proceed-at-risk` (`SUPERVISOR.json`). Round archives:
  `GRILL.r1.md`, `GRILL.r2.md`, `PLAN.r1.md`, `PLAN.r2.md`.
- Test stage: 13 AC tests written, all red before the build, lock recorded (`AC-TESTS.lock.json`).
- Iteration 1: build gate pass; `/pharn-regress` `no-regressions` (`REGRESSION.md`); `/pharn-verify` `PASS` (`VERIFY.md`);
  freshness `FRESH`; `check-loop.mjs` exit 0 `STOP_GREEN`.
- No standing reds.

## Known risk

- G3-2 (see `SUPERVISOR.json` for the reason and `RUN-REPORT.md` for the text).

## Handoff

### investigated

The reading of `pull_request.updated_at` on a `synchronize` payload: GitHub's docs give it no meaning beyond its type
and do not contradict reading it as the push time. A concurrency group with `cancel-in-progress` can let another
label's `labeled` run cancel the push's run before it removes the label (the SPEC widened LIMITS limit (ii) to say so).

### learned

The build made `GitHubApi.removeLabel` optional in `packages/action/src/run.ts`, because a fake API in
`packages/node-io/test/ac-gather-sources-parity.test.ts` builds a full `GitHubApi` without it and that test is outside the
plan's files. The plan wanted it required (`BUILD.md` records this). The build agent also made two Bash writes under
`pharn/.run/` (an empty file and a gate log, both deleted).

### next_steps

A person reviews the branch. Open for review: the optional `removeLabel`; the G3-2 wording in `docs/LIMITS.md` (say a
push run reports the label as ignored when it has a block finding or one of the two liftable unreadable errors the
Accept label section of `docs/action.md` names); one captured `synchronize` payload would confirm `updated_at`.
