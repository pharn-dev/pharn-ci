---
decision: STOP_GREEN
iterations: 1
cap: 3
commit: 996d91168a96e6c1fce1f6eedf4468161c23230a
date: 2026-12-01
isolation: {"outcome":"HOST","evidence":["cred:ssh-dir","cred:ssh-agent","cred:gh-hosts","cred:credential-helper","cred:aws-credentials","cred:npmrc-home"],"accepted_host_execution":true}
---

# LOOP — ti11-total-path-filter

- Stages that ran:
  - spec (agent:opus);
  - three plan → grill → triage rounds (plan and grill agent:opus, triage agent:sonnet), each ending `replan`;
  - the supervisor (agent:sonnet), which decided `amend-spec`;
  - the amend's spec stage (agent:opus), which added AC-20 to AC-22;
  - three more plan → grill → triage rounds over the amended SPEC (`replan`, `replan`, then `proceed`);
  - the test stage (agent:opus), `READY test-first` over 22 ACs;
  - one build (agent:sonnet, `done gate:pass`), regress and verify (inline by policy).
- The entry gates were green on the final read (lint, base:test, test, build), measured fresh with `--refresh-entry`.
- Iteration 1: `/pharn-verify` PASS, `/pharn-regress` no-regressions. `check-loop-fresh.mjs` FRESH. `check-loop.mjs`
  exit 0, `STOP_GREEN`.
- No standing reds.
- Pointers:
  - `GRILL.md` (round 3 of the amended front) and `GRILL.r1.md`, `GRILL.r2.md` with their `PLAN.r<n>.md`,
    `grill-findings.r<n>.json` and `grill-triage.r<n>.json` siblings;
  - the first front's archives with the `.a1` infix and `SUPERVISOR.a1.json`;
  - `REGRESSION.md`, `VERIFY.md`, `BUILD.md`.

## Outcome

commit: committed pharn-loop/ti11-total-path-filter
spec: approved by the model
blocked: none
ac-tests: test-first

## SPEC amendment

- AC-20 — the SPEC before the amend is `SPEC.a1.md`; the criterion text is in `RUN-REPORT.md` `## SPEC amendment`
- AC-21 — the SPEC before the amend is `SPEC.a1.md`; the criterion text is in `RUN-REPORT.md` `## SPEC amendment`
- AC-22 — the SPEC before the amend is `SPEC.a1.md`; the criterion text is in `RUN-REPORT.md` `## SPEC amendment`

## Handoff

### investigated

- The earlier runs' environmental red (a vitest timeout under a load of ~47) did not recur: the entry gates were green
  on a fresh measure.
- The first front escalated three times on documentation and reader-rule gaps: YAML comments, a space before a
  key's colon, and the section 8 "Only" wording. The supervisor answered them with three added criteria, not a stop.

### learned

- The build agent reported (DATA, unchecked) one Bash-authored edit, a Python one-off on
  `packages/core/src/signals/workflowFilters.ts` inside the declared scope. It also reported running
  `check-plan-spec-agree.mjs` after the build rather than before it. Verify's reconcile gate passed.
- The plan routes workflow copies through a separate node-io read, with its own 200-file / 16 MiB budget, and merges
  them into the test sources.

### next_steps

Open the PR from this branch. Two follow-ups were named by the grill and the plan (DATA):

- The existing "Moved steps" bullet in `docs/LIMITS.md` is wrong for a local reusable workflow added in the same
  diff. It needs a person's decision: fix it in this PR, or file a follow-up ticket.
- The TI11 row of the private `product/TEST-INTEGRITY-SPEC.md` needs updating for the coordinator.
