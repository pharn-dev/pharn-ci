---
decision: STOP_GREEN
iterations: 1
cap: 3
commit: 9a8158401862e574f03fa00667a5f4a62c2b43ce
date: 2026-12-01
isolation: {"outcome":"HOST","evidence":["cred:ssh-dir","cred:ssh-agent","cred:gh-hosts","cred:credential-helper","cred:aws-credentials","cred:npmrc-home"],"accepted_host_execution":true}
---

# LOOP — ti17-self-compare-2

Green stop at iteration 1 of 3: `check-loop.mjs` exit `0`, decision `STOP_GREEN` (verify `PASS`, regress `no-regressions`). Run 5 of CORE-623; runs 1 to 4 (`ti17-self-compare`) stopped blocked at entry gates under host load and left no code.

## Outcome

- commit: committed pharn-loop/ti17-self-compare-2
- spec: approved by the model
- blocked: none
- ac-tests: test-first

## What ran

- Step 1a entry steps with `--refresh-entry` and `--accept-host-execution` on a clean tree at origin/main 9a815840. Entry gates (lint, base:test, test, build) started at 07:06 local time.
- `/pharn-spec --model-approve` (agent:opus): SPEC approved by the model, 10 acceptance criteria.
- `/pharn-plan` (agent:opus), `/pharn-grill` (agent:opus) and `/pharn-triage` (agent:sonnet), two rounds. Round 1: 5 grill findings, triage `replan` (G1-1, G1-2, G1-3 escalated). Round 2: 2 grill findings, triage `proceed`. No supervisor ran. Round-1 archives: `GRILL.r1.md`, `PLAN.r1.md`, `grill-findings.r1.json`, `grill-triage.r1.json`.
- Entry gates, final read: `lint`, `test` and `build` exited 0; `base:test` exited 1 (1 of 4253 tests failed: `ac-stream-diff.test.ts` AC-2, `TestTimeoutError` at 120000 ms, while load was above 100) and is not counted as a red gate of this tree (`red` empty, `unmeasured` empty, `mutated` empty).
- `/pharn-test --unattended` (agent:opus): 10 AC test files (`packages/core/test/ac-ti17selfcmp-*.test.ts`), each failed before the build; `check-test-stage.mjs --require-test-first` READY.
- Iteration 1: `/pharn-build` (agent:sonnet), gate pass; `/pharn-regress` (inline): `no-regressions`; `/pharn-verify` (inline): `PASS`, gates build, instruction-growth, lint, reconcile and test exit 0, AC gate `PASS`. `check-loop-fresh.mjs` FRESH.

## Verdicts

- iteration 1: verify `PASS`, regress `no-regressions`, `check-loop.mjs` exit 0, `STOP_GREEN`.
- standing reds: none. Gates not measured: none.
- pointers: `SPEC.md`, `PLAN.md`, `GRILL.md` (round 2), `GRILL.r1.md`, `BUILD.md`, `REGRESSION.md`, `VERIFY.md`, `RUN-REPORT.md` and `cost.json` (rendered by the closeout).

## Handoff

### investigated

Read each stage's closed finish line and the floor checkers' output (spec-approved, plan-spec-agree, plan-lessons, grill-findings, grill-triage, test-stage, freshness, loop stop). Read the verify and regress renders. Did not read the stage agents' transcripts and did not re-run any test by hand.

### learned

The two entry-gate attempts differ only in host load: run 4's gates ran while load climbed to 100–180 and timed out, run 5's `test` gate finished green with load peaking near 120 and falling to single digits by the end. The plan's round-1 grill raised three plan gaps (a nested-opener fixture the LIMITS text contradicted, the `assertEqual(` reader being wider than `self.assertEqual`, and the TI06 bullet's bold opener that the AC-9 test finds by line start); round 2 raised two minor ones, both triaged `proceed`: no Python fixture runs with a Python test index (the scanner takes only a diff file, so it cannot differ), and the LIMITS list of unread shapes is not exhaustive. The SPEC assumes "not new" is judged from the diff alone, so a self-comparison moved to another test in the same file does not warn. The build deviated from the plan in one spot: growth case (b) pads its self-comparison lines to 380 characters, not 400, to stay under the 400-character changed-line limit.

### next_steps

A person reviews the branch `pharn-loop/ti17-self-compare-2`: the SPEC was approved by the model, not a person. Then push and open a PR against main, rebuild `packages/action/dist` if main moves, and get the six required checks green before merging.
