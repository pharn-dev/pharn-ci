---
decision: STOP_GREEN
iterations: 1
cap: 3
commit: 9eaf9cf9cb709a17b6c47eb12d74f4a7aca31c41
date: 2026-12-06
isolation: {"outcome":"HOST","evidence":["cred:ssh-dir","cred:ssh-agent","cred:gh-hosts","cred:credential-helper","cred:aws-credentials","cred:npmrc-home"],"accepted_host_execution":true}
---

# LOOP — ti17-assert-forms

- Stages that ran: spec (model-approved, 12 criteria), plan, grill, triage, three plan rounds (round 1 triaged replan on G1-4 and G1-5, round 2 on G2-1 and G2-2, round 3 on G3-1 with no round left), supervisor (proceed-at-risk), test (test-first), build, regress, verify.
- Iteration 1: build gate pass, regress `no-regressions`, verify `PASS`; `check-loop-fresh.mjs` FRESH; `check-loop.mjs` exit 0, `STOP_GREEN`.
- Standing reds: none.
- Pointers: `GRILL.md` (round archives `GRILL.r1.md`, `GRILL.r2.md`), `REGRESSION.md`, `VERIFY.md`, `BUILD.md`, `SUPERVISOR.json`.

## Outcome

- commit: committed pharn-loop/ti17-assert-forms
- spec: approved by the model
- blocked: none
- ac-tests: test-first

## Known risk

- G3-1 (see `SUPERVISOR.json` for the reason and `RUN-REPORT.md`'s `## Known risk` for the text)

## Handoff

### investigated

The nested-opener miss (an opener inside another call's arguments) was probed by the spec stage and by the build on the built scanner and kept unfixed, as run 4's decisions say. The negations and the `.resolves` and `.rejects` forms were checked against the new openers and none contains one as a substring.

### learned

The scanner reads the six new two-argument openers with the same cursor rule as `assertEqual`, so the same nested second-argument miss applies and LIMITS names it. chai fails `NaN` on `assert.equal`, `assert.strictEqual` and `.to.equal`; node:assert fails on none. `TestCase.assertEquals` is gone in Python 3.12 and later. G3-1 stays open: a `NaN` case for unittest `assertEqual` and `assertEquals` up to 3.11 is not named in the LIMITS sentence.

### next_steps

Review the LIMITS clause "wrong rather than missed" and decide whether to name unittest `assertEqual` beside Python `==` for `NaN`. Then run both corpus measurements and review the TI17 block rows as true or false positives.
