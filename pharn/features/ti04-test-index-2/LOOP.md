---
decision: STOP_GREEN
iterations: 1
cap: 3
commit: 25245fe61856a2affda23ee38ce04e98caf90d21
date: 2026-12-09
isolation: {"outcome":"HOST","evidence":["cred:ssh-dir","cred:ssh-agent","cred:gh-hosts","cred:credential-helper","cred:aws-credentials","cred:npmrc-home"],"accepted_host_execution":true}
---

# LOOP — ti04-test-index-2

- Stages: spec (model-approved, 15 ACs), then plan, grill and triage over three re-plan rounds (r1 replan G1-1..G1-5, r2 replan G2-1, r3 replan G3-1 and G3-2 with no round left). The supervisor decided `amend-spec`: the SPEC gained AC-16 and AC-17. The front ran again over the amended SPEC: plan, grill, triage (replan G1-1, G1-2), then plan, grill, triage `proceed`. Then the entry gates (green), the test stage (READY test-first, 17 ACs red before the build), and iteration 1: build (gate pass), regress, verify.
- Iteration 1: `/pharn-verify` PASS, `/pharn-regress` no-regressions; `check-loop-fresh.mjs` FRESH; `check-loop.mjs` exit 0, decision STOP_GREEN.
- Standing reds: none.
- Pointers: GRILL.md, REGRESSION.md, VERIFY.md, BUILD.md; round archives of the amended front (GRILL.r1.md, PLAN.r1.md and siblings) and of the front before the amend (the `*.a1.*` files, SUPERVISOR.a1.json).

## Outcome

commit: committed pharn-loop/ti04-test-index-2
spec: approved by the model
blocked: none
ac-tests: test-first

## SPEC amendment

- AC-16 — see SPEC.a1.md (the SPEC before the amend) and RUN-REPORT.md `## SPEC amendment`
- AC-17 — see SPEC.a1.md (the SPEC before the amend) and RUN-REPORT.md `## SPEC amendment`

## Handoff

### investigated

The grill and triage rounds checked the plan against the live code: every line-reader piece is still used by the per-file fallback, so the deletion clause deleted nothing; the existing TI04 directory fixtures give the same result on the index path; the digest tests read only top-level `.diff` names, so new `-index-` fixture directories change no digest.

### learned

TI04 now decides from a per-call focus record kept beside the test index, compared by kind plus own name, for files indexed on both sides (or added and indexed at head). Named residuals: a helper named `fit` anywhere in an indexed file, a removed second binding of an alias name, a side parsed with 1 to 10 syntax errors, unread callee shapes (escapes, `?.`, element access, parenthesized or comma callee, non-null assertion, tagged-template `.each`), and line drift on a lone CR or U+2028/U+2029. The build applied one edit of `packages/core/src/signals/testPairs.ts` through a Bash-run script (inside the plan's files; recorded in BUILD.md).

### next_steps

A person reviews branch pharn-loop/ti04-test-index-2 against the open scope questions the plan's Risks list (block-like arguments for `fit`/`fdescribe`, fallback on a side with syntax errors, reading more callee shapes), and the PR body lists the precision-corpus differences.
