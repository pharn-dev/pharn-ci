---
decision: STOP_GREEN
iterations: 1
cap: 3
commit: 053e136f3c1a3dfd955b8b13a6f6da5df2aa5f03
date: 2026-12-09
isolation: {"outcome":"HOST","evidence":["cred:ssh-dir","cred:ssh-agent","cred:gh-hosts","cred:credential-helper","cred:aws-credentials","cred:npmrc-home"],"accepted_host_execution":true}
---

# LOOP — npm-pkg-base-fallback

Stopped green at iteration 1 of 3: `check-loop.mjs` exit 0, `decision: STOP_GREEN` (verify `PASS`, regress `no-regressions`).

## Outcome

- commit: committed pharn-loop/npm-pkg-base-fallback
- spec: approved by the model
- blocked: none
- ac-tests: test-first

## Stages that ran

- spec (routed, model-approved, 19 criteria), then plan, grill and triage in three rounds: round 1 triage `replan` (G1-1, G1-3),
  round 2 triage `replan` (G2-1, G2-3), round 3 triage `proceed` (G3-1, minor). No supervisor.
- Entry gates (started with `--refresh`): `lint`, `base:test`, `test` and `build` all exit 0, status green. `--allow-red-entry` was
  typed and not needed.
- test stage: `READY test-first`, a red run recorded for all 19 ACs (4 pinned test files).
- iteration 1: build (`done gate:pass`), regress (`no-regressions`), verify (`PASS`), freshness `FRESH` (checks A to J all pass),
  `check-loop.mjs` exit 0.

## Standing reds (DATA)

None. The build agent reported, in `BUILD.md`, that it wrote `docs/cli.md` with a Python script run through Bash instead of the
Edit tool (against the brief); the path is in the plan's `## Files`. It also reported that `ac-codexmcp-growth.test.ts` failed
once on a CPU-timing ratio under load and passed alone and in the later full run.

## Pointers

- `GRILL.md`, `GRILL.r1.md`, `GRILL.r2.md`, `PLAN.md`, `PLAN.r1.md`, `PLAN.r2.md`, `REGRESSION.md`, `VERIFY.md`, `BUILD.md`,
  `RUN-REPORT.md`.

## Handoff

### investigated

The build agent's Bash write to `docs/cli.md` was looked at: the file is declared in the plan's `## Files`, and the freshness
and verify checks passed afterwards, so nothing flagged it. The npm name `pharn-ci` was not checked against the registry (no
network call in this run).

### learned

Three plan rounds addressed: the window between merge and the owner's first hand publish in which the name is unclaimed
(G1-1, now stated in RELEASING.md, threat-model row G3 and residual 50), the staging script's refusals (G1-3, a build-owned
test file), Trusted Publishing only meaning no token is stored in CI (G2-1, a fourth one-time setup step) and the default
bundle path (G2-3). Open for the second commit and the owner: the release.yml npm jobs that the docs describe do not exist
yet, the test that reads release.yml must come with them, and whether the owner claims the name before the merge.

### next_steps

Add the release.yml npm jobs ("Release npm pack", "Release npm publish") as the second commit through the patch script, with a
test that reads release.yml, then rebase on origin/main, rebuild, run `pnpm test` and `pnpm lint`, and open the PR.
