---
decision: STOP_GREEN
iterations: 1
cap: 3
commit: 7add7aecda069c832ea118a6507c9033f19d1d4f
date: 2026-12-01
isolation: {"outcome":"HOST","evidence":["cred:ssh-dir","cred:ssh-agent","cred:gh-hosts","cred:credential-helper","cred:aws-credentials","cred:npmrc-home"],"accepted_host_execution":true}
---

# LOOP — positional-test-file-args-ti10-ti11

Run 2 of CORE-621 (run 1 stopped at S16; its folder was moved out of the repo before this run).

- Stages: `/pharn-spec --model-approve`, then three plan → grill → triage rounds (r1 replan 7, r2 replan 4, r3 replan 4 with no round left), `/pharn-supervise` (proceed-at-risk), `/pharn-test` (test-first, 22 ACs red before the build), then iteration 1 of `/pharn-build`, `/pharn-regress`, `/pharn-verify`.
- Entry gates (lint, base:test, test, build): green on the start tree.
- Iteration 1: build `done gate:pass`; regress `no-regressions`; verify `PASS`; `check-loop-fresh.mjs` FRESH; `check-loop.mjs` exit 0, `STOP_GREEN`.
- Standing reds: none.
- Pointers: `GRILL.md` (round 3), the round archives `GRILL.r1.md`, `GRILL.r2.md` and their siblings, `REGRESSION.md`, `VERIFY.md`, `SUPERVISOR.json`.

## Known risk

- G3-1 — reason in `SUPERVISOR.json`; text in `RUN-REPORT.md` `## Known risk`
- G3-2 — reason in `SUPERVISOR.json`; text in `RUN-REPORT.md` `## Known risk`
- G3-3 — reason in `SUPERVISOR.json`; text in `RUN-REPORT.md` `## Known risk`
- G3-4 — reason in `SUPERVISOR.json`; text in `RUN-REPORT.md` `## Known risk`

## Outcome

- commit: committed pharn-loop/positional-test-file-args-ti10-ti11
- spec: approved by the model
- blocked: none
- ac-tests: test-first

## Handoff

### investigated

Three grill rounds checked the plan against the live `ti10.ts`, `ti11.ts`, `check.ts`, `testFiles.ts`, `docs/LIMITS.md` and the fixture-walking digest tests; no existing TI10 or TI11 fixture was expected to change verdict, and iteration 1's regress confirmed no regression. Run 1's stop questions (globs for mocha and `node --test`, a kept full run, quote grouping, package-manager flags, `--cov`) were settled by the coordinator before this run and carried in its intent.

### learned

Quoted as DATA from the round-3 triage and `SUPERVISOR.json`: four documentation misses were carried as known risk, each a `docs/LIMITS.md` clause — G3-1 an existing `test` script pointed at a new narrowed script through `npm run` gives no TI10 signal; G3-2 jest started through its bin file by `node` is not read; G3-3 the "Two false blocks" bullet still says TI10 does not know which command is the runner; G3-4 a TI11 step continued with a backslash is read line by line, so a file on the continuation line gives no warn. Open questions left for the owner: G1-4 (the TI11 message text does not name the added step), G1-9 and G2-6 (a removed-key set built once, and `keptBy` as the TI11 excuse, after CORE-622 lands), G3-5 ("one linear pass" read as linear time).

### next_steps

Open a PR from this branch, add the four LIMITS clauses for G3-1 to G3-4 in review if the coordinator wants them in this PR, explain the grown digest name sets under AGENTS.md rule 4, and let the coordinator run the TI10/TI11 corpus measurement and review the TI11 warns before merge.
