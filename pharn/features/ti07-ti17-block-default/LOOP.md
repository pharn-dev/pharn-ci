---
decision: STOP_GREEN
iterations: 1
cap: 3
commit: 7234887f2430033ad78f03dfed3ff4b4a15fa30d
date: 2026-12-01
isolation: {"outcome":"HOST","evidence":["cred:ssh-dir","cred:ssh-agent","cred:gh-hosts","cred:credential-helper","cred:aws-credentials","cred:npmrc-home"],"accepted_host_execution":true}
---

# LOOP — ti07-ti17-block-default

- Stages: spec (model-approved), plan → grill → triage over three rounds (r1: 9 findings, r2: 5, r3: 3, each
  triaged `replan`), supervisor `proceed-at-risk` after round 3, test (test-first, 14 ACs red), then iteration 1:
  build (gate pass), regress, verify.
- Iteration 1: verify `PASS`, regress `no-regressions`; `check-loop-fresh.mjs` FRESH; `check-loop.mjs` exit 0,
  `STOP_GREEN`.
- Entry gates (lint, base:test, test, build) green on the base tree; nothing excluded.
- No standing reds.
- Pointers: `GRILL.md` (round 3), `GRILL.r1.md`, `GRILL.r2.md`, `REGRESSION.md`, `VERIFY.md`, `SUPERVISOR.json`.

## Outcome

commit: committed pharn-loop/ti07-ti17-block-default
spec: approved by the model
blocked: none
ac-tests: test-first

## Known risk

- G3-1 — reason in `SUPERVISOR.json`; text in `RUN-REPORT.md` `## Known risk`
- G3-2 — reason in `SUPERVISOR.json`; text in `RUN-REPORT.md` `## Known risk`
- G3-3 — reason in `SUPERVISOR.json`; text in `RUN-REPORT.md` `## Known risk`

## Handoff

### investigated

Three plan rounds settled the doc scope: every live document stating the old TI07/TI17 level (README,
quick-start, what-it-proves, LIMITS, output, PRECISION section 3, THREAT-MODEL item 44, CHANGELOG lines for
CORE-618, CORE-623, CORE-410). The vendored `.agents/skills/pharn-ci-explain/references/codes.md` was ruled out of
this PR because it is hash-pinned from upstream.

### learned

The PR's own test edits (`"warn"` to `"block"` expected values next to a source change) are what TI07 reports, so
the repo's dogfood `ci` job in block mode will likely fail on this PR. Only a `pharn/accepted` label from a
non-author GitHub user clears it, and the repo has one collaborator.

### next_steps

Before merge, a person picks the merge path (second account applies `pharn/accepted`, a different PR author, or an
owner-authorized admin merge) and records the 2026-12-01 default-level decision upstream. Known-risk wording gaps
G3-2 (CHANGELOG CORE-409 line calls the TI17 shadow form `warn`) and G3-3 (`ac-hints-no-dead-label.test.ts` header
comment) can be fixed in the PR.
