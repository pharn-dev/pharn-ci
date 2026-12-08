---
decision: STOP_GREEN
iterations: 2
cap: 3
commit: 3019cf9fd40543cfbac78cac541373faab0df081
date: 2026-12-08
isolation: {"outcome":"HOST","evidence":["cred:ssh-dir","cred:ssh-agent","cred:gh-hosts","cred:credential-helper","cred:aws-credentials","cred:npmrc-home"],"accepted_host_execution":true}
---

# LOOP — ti10-pipe-after-run-and-quotes-2

- Stages: spec (model-approved), plan, grill and triage over three rounds (r1 replan, r2 replan, r3 replan with no
  round left), supervisor (`proceed-at-risk`), test (test-first READY, 9 ACs red before the build), then two loop
  iterations of build → regress → verify.
- Iteration 1: build `done gate:pass`; regress `no-regressions`; verify `INCOMPLETE` (completeness: the planned
  `docs/precision/core-591/review.csv` was missing); `check-loop-fresh.mjs` FRESH; `check-loop.mjs` exit 3 `CONTINUE`.
- Iteration 2: build `done gate:pass` (wrote the CSV); regress `no-regressions`; verify `PASS`; `check-loop-fresh.mjs`
  FRESH; `check-loop.mjs` exit 0 `STOP_GREEN`.
- Entry gates (lint, base:test, test, build) were green on the starting tree.
- No standing reds.
- Pointers: `GRILL.md` (round 3), `GRILL.r1.md`, `GRILL.r2.md`, `grill-triage.json` and its round archives,
  `SUPERVISOR.json`, `REGRESSION.md`, `VERIFY.md`, `BUILD.md`.

## Outcome

commit: committed pharn-loop/ti10-pipe-after-run-and-quotes-2
spec: approved by the model
blocked: none
ac-tests: test-first

## Known risk

- G3-1 — see `SUPERVISOR.json` for the supervisor's reason and `RUN-REPORT.md` `## Known risk` for the finding's text.
- G3-4 — see `SUPERVISOR.json` for the supervisor's reason and `RUN-REPORT.md` `## Known risk` for the finding's text.

## Handoff

### investigated

Run 1 of this intent (archived at /tmp/pharn-n6/stopped-runs/core-591-run1/) stopped at S16 after three re-plan
rounds; the owner decided its escalated findings (amendment items 7-12 of /tmp/pharn-n6/N6-591.md). This run's three
rounds moved the findings from important to minor: the kept-from-old-reading kinds inside quotes (G1-1, decided
strictest by the orchestrator), corpus attribution against the 4d4e37a baseline (G1-2), the emptied fixture directory
(G1-6), per-word control-word pins (G2-1) and the LIMITS wording (G2-2, G2-4).

### learned

A routed build cannot transcribe a 1,200-row corpus CSV by hand; a second iteration copied it from the scratch file
with the Write tool. Host load from parallel sessions (load average up to 130) caused vitest 5 s timeouts inside the
build gate; a re-run after the load dropped was green.

### next_steps

Before merge, close the two carried risks: add pins for a pipeline whose first command runs tests
(`vitest run && vitest run --coverage | coveralls`, `npm test && npm run test:cov | coveralls`,
`vitest run && npm test | tee log`, each one pipe block on both readings), and reword the closing sentence of the
docs/LIMITS.md exit-status bullet to speak of "a flag that only the quote reading finds at base".
