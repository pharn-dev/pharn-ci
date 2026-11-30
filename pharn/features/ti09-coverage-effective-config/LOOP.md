---
decision: STOP_GREEN
iterations: 1
cap: 3
commit: 12ebe52da10c62ed8a5f915de4ba6d2dd5595939
date: 2026-11-30
isolation: {"outcome":"HOST","evidence":["cred:ssh-dir","cred:ssh-agent","cred:gh-hosts","cred:credential-helper","cred:aws-credentials","cred:npmrc-home"],"accepted_host_execution":true}
---

# LOOP — ti09-coverage-effective-config

- Stages: spec (model-approved, 20 ACs), then plan → grill → triage for three rounds (round 1: 6 findings, `replan`; round 2: 5 findings, `replan`; round 3: 3 findings, `replan`, no round left). Then the supervisor (`proceed-at-risk`), the entry gates (green: lint, base:test, test, build), test (test-first, 20 ACs red as required), and iteration 1: build (gate pass), regress, verify.
- Iteration 1: verify `PASS`, regress `no-regressions`. `check-loop.mjs` exit 0 gave `STOP_GREEN`. `check-loop-fresh.mjs --front` came back `FRESH`.
- Standing reds: none.
- Pointers: `GRILL.md` (round 3), round archives `GRILL.r1.md` and `GRILL.r2.md` with their `PLAN.r*.md`, `grill-findings.r*.json` and `grill-triage.r*.json` siblings, `SUPERVISOR.json`, `REGRESSION.md`, `VERIFY.md`, `BUILD.md`.

## Outcome

commit: committed pharn-loop/ti09-coverage-effective-config
spec: approved by the model
blocked: none
ac-tests: test-first

## Known risk

- G3-1: see `SUPERVISOR.json` for the reason, and `RUN-REPORT.md` `## Known risk` for the text.
- G3-2: see `SUPERVISOR.json` for the reason, and `RUN-REPORT.md` `## Known risk` for the text.
- G3-3: see `SUPERVISOR.json` for the reason, and `RUN-REPORT.md` `## Known risk` for the text.

## Handoff

### investigated

- Earlier runs 2 and 3 of this intent stopped at S16, both on SPEC-level "used" questions. This run's description settled those: the coverage.py closed option list (7.18.1a0), and defaults for a side with no used root config.
- Three re-plan rounds narrowed the design:
  - The vendored-diff mismatch: the whole parsed diff now decides which root files exist.
  - The did-not-run trigger is narrowed to a root file leaving the root, or `.coveragerc.toml` arriving.
  - One `(config)` per path.
  - Docs for limits involving the CLI's index-based file list and PR-number mode.

### learned

- The build dropped the `isRootCoverageFile` export from `packages/core/src/index.ts`, because `index-exports.test.ts` requires every export to have a consumer.
- Two existing tests in `ti09-coverage-pass.test.ts` (the renamed-`.coveragerc` limit) were rewritten to the SPEC's outcomes. Neither was deleted or skipped. The PR description must say why.
- The build agent edited `readCoverageIni.ts` with a Bash script rather than the Edit tool, inside the plan's scope (recorded in `BUILD.md`).

### next_steps

Review the branch. When opening the PR, check the docs for the three known-risk wordings:
- G3-1: the LIMITS miss for a coverage.py version that does not read `.coveragerc.toml`.
- G3-2: the per-status did-not-run predicate.
- G3-3: the staged-root-file warn depends on the file's place in the order.
