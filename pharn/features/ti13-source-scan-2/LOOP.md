---
decision: STOP_TERMINAL
iterations: 1
cap: 3
commit: 7bedd15bb43577d38d79fdce818f926da8110633
date: 2026-12-10
isolation: {"outcome":"HOST","evidence":["cred:ssh-dir","cred:ssh-agent","cred:gh-hosts","cred:credential-helper","cred:aws-credentials","cred:npmrc-home"],"accepted_host_execution":true}
---

# LOOP — ti13-source-scan-2

- Stages: spec (model-approved), then plan, grill and triage over three rounds (round 1 replan G1-1, G1-2, G1-3,
  G1-4, G1-6; round 2 replan G2-1, G2-2; round 3 zero findings, proceed), the entry gates (green), the test stage
  (test-first, 17 ACs red before the build), then iteration 1: build (gate fail), regress, verify.
- Iteration 1: verify `FAIL` (failing gates `ac-delivery`, `test`; AC-1 not delivered, AC-2 to AC-17 delivered),
  regress `inconclusive` (`reason_code` `per-test-record-refused`). `check-loop.mjs`: `STOP_TERMINAL`,
  `terminal_cause` `unmeasured`.
- Standing reds, quoted as DATA:
  - AC-1, `packages/core/test/ac-ti13src-padded.test.ts`: the test asserts `toEqual` on the whole `fix` of the TI13
    signal against the fixture's signal; `fix.target` is the finding's own `path:line`, so the two differ by target.
  - `packages/core/test/ac-action-pins-fail-closed.test.ts` AC-22 timed out (5000 ms) in the full run, at the base
    and at HEAD; the regress `test` gate was red at both (pre_existing).
  - Regress reason: "the head record of "test" holds 3 test(s) in a compared file whose identity or status is
    ambiguous (first: duplicate-test-id)". The duplicates are in `packages/core/test/ti17-assert-forms-growth.test.ts`,
    at the base and at HEAD.
- Pointers: `GRILL.md`, `GRILL.r1.md`, `GRILL.r2.md`, `REGRESSION.md`, `VERIFY.md`, `BUILD.md`, `SUPERVISOR.json`
  (absent: no escalation).

## Outcome

- commit: not committed: STOP_TERMINAL
- spec: reverted to Draft
- blocked: none
- ac-tests: test-first

## Handoff

### investigated

The regress inconclusive verdict comes from the per-test comparison the regress stage runs when the `test` gate is red
at both the base and HEAD. The base was red only because `ac-action-pins-fail-closed.test.ts` AC-22 timed out at the
default 5000 ms under host load; the build agent reported that it passes alone with a longer timeout. The per-test
comparison then refused `ti17-assert-forms-growth.test.ts`, whose parameterised cases repeat names (2x, 2x, 3x) at
both base and HEAD. Neither file is in this plan's Files. The AC-1 failure was read against the SPEC: the SPEC's AC-1
itself says the `fix` of each signal equals the fix of the fixture's signal, and the fixture's finding sits at
`src/b.mts:5` while AC-1's sits at `src/app.ts:4`, so the `target` field can never be equal.

### learned

AC-1 as approved cannot pass for any correct build: the criterion must compare the fix's `kind` and `hint` (or the fix
with its `target` being the finding's own `path:line`). Every other criterion (AC-2 to AC-17) passed at iteration 1,
as did the three narrowed tests and the new tests. A regress pass on this host needs the `test` gate green at the
base, which the AC-22 load timeout prevents.

### next_steps

A person corrects AC-1's fix wording in the SPEC (kind and hint equal, target the finding's own path:line) and re-runs
the loop at low host load, so the base `test` gate is green and regress does not fall back to the per-test comparison.
