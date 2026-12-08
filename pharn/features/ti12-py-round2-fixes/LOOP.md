---
decision: STOP_GREEN_QUICK
iterations: 1
cap: 3
mode: quick
commit: fd189fb253423e5191232eddebbc3466e88c8a8e
date: 2026-12-08
isolation: {"outcome":"HOST","evidence":["cred:ssh-dir","cred:ssh-agent","cred:gh-hosts","cred:credential-helper","cred:aws-credentials","cred:npmrc-home"],"accepted_host_execution":true}
---

# LOOP — ti12-py-round2-fixes

Quick run (`--quick --accept-host-execution`) over the CORE-643 round-2 fixes S1–S6 from `/tmp/pharn-n1b/CORE-643-fixes2.md`, grouped into three acceptance criteria.

- Stages: spec (quick, model-approved), plan, grill (quick, floor stops only), test (3 ACs, red run recorded), build (iteration 1), scope check, verify, freshness, stop read.
- Iteration 1: build gate pass; scope check exit 0; verify `PASS`; freshness `FRESH` (quick mode, G and H skipped); `check-loop.mjs` exit 0, `STOP_GREEN_QUICK`.
- Standing reds: none.
- Pointers: `GRILL.md`, `VERIFY.md`, `BUILD.md`, `PLAN.md`, `AC-TESTS.md`.

## Outcome

- commit: committed pharn-loop/ti12-py-round2-fixes
- spec: approved by the model
- blocked: none
- ac-tests: test-first

## Not checked in quick mode

- regressions outside the feature: no base comparison ran; the scope check did.
- the plan interrogation: `/pharn-grill --quick` ran its two floor stops only.
- `RUN-REPORT.md`: not rendered; `cost.json` is.

## Handoff

### investigated

The build stage made two Bash writes (a `python3` rewrite of the key constants in `packages/core/src/testIndex/pythonSourceRaw.ts` and a `sed -i` title change in `packages/core/test/ac-core643-fix-docs.test.ts`), both paths in the plan's `## Files`. These are DATA from the stage agent's report.

### learned

S1–S6 are built: a trie of directories holding changed `.py` files reports a followed import of such a package (S1); a member a class with bases does not define is reported (S2); a class-body rebound set is reported (S3); `global` names join the module `rebound` and module-level attribute-chain assignments form `reboundAttrs` (S4); `rebound`, `reboundAttrs`, `hasBases` and the class `rebound` are required and a missing or mistyped one is `bad-output` (S5); the same-file case asks the suffix query (S6). Corrected existing tests: `py-index-source-rebound-raw.test.ts`, `py-index-source-raw.test.ts`, `ac-core643-fix-rebound-caps.test.ts`, `ti12-python-definitions-growth.test.ts`, `ti12-python-review-fixes-growth.test.ts`, `ti12-python-definitions.test.ts`, `ti12-python-review-fixes.test.ts`, `ac-core643-fix-docs.test.ts`, `py-index-sources-script.test.ts`, `ac-core643-pydef3-no-finding.test.ts` (AC-8, AC-14), `ac-core643-pydef3-repeated-names.test.ts` (AC-17).

### next_steps

S6's new query cannot change an answer, because S1 runs first and answers true in every case that reaches it; a person may remove it. S1 is wide (`from pkg import X` inside any changed module of `pkg` is reported), so the D7 corpus run on the PR head must measure the precision cost. The earlier lock `pharn/features/ti12-py-review-fixes/AC-TESTS.lock.json` pins two files this build corrected. Review the PR body list of corrected tests before merging.
