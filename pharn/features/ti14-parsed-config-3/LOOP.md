---
decision: STOP_TERMINAL
iterations: 1
cap: 3
commit: 2f10c0b2d457997be70cf84e20d5d5c2380a70df
date: 2026-12-09
isolation: {"outcome":"HOST","evidence":["cred:ssh-dir","cred:ssh-agent","cred:gh-hosts","cred:credential-helper","cred:aws-credentials","cred:npmrc-home"],"accepted_host_execution":true}
---

# LOOP — ti14-parsed-config-3

- Stages run: spec (model-approved), then plan → grill → triage over three rounds. Round 1 was `replan` (G1-1, G1-2, G1-3, G1-5), round 2 was `replan` (G2-1, G2-2) and round 3 was `proceed`. Then the entry gates (green), test (test-first, 9 ACs red before the build) and build iteration 1 (`done gate:fail`).
- Iteration 1: regress `inconclusive` (`per-test-record-refused`), verify `FAIL` (failing gate `test`, every AC gate row passed AC-1..AC-9). `check-loop-fresh.mjs` exit 0 FRESH. `check-loop.mjs` exit 4 `STOP_TERMINAL`, `terminal_cause: unmeasured`.
- Standing reds, quoted as DATA. HEAD `test` gate exit 1: three tests timed out under the full run: `packages/core/test/ac-stream-diff.test.ts` AC-2 at 120000 ms, `packages/core/test/ti12-python-definitions-growth.test.ts` at 5000 ms, and `packages/core/test/ti12-python-round2-growth.test.ts` at 5000 ms. All three pass when run alone afterwards (3 files, 10 tests, 15 s); the machine's load average was about 80 during the run. Regress refused the per-test compare because of `duplicate-test-id` ×3 in `packages/core/test/ti17-assert-forms-growth.test.ts`. The base record holds the same three duplicates, so they predate this change.
- Pointers: `GRILL.md` (round 3), `GRILL.r1.md`, `GRILL.r2.md`, `REGRESSION.md`, `VERIFY.md`, `BUILD.md`.

## Outcome

commit: not committed: STOP_TERMINAL
spec: reverted to Draft
blocked: none
ac-tests: test-first

## Handoff

### investigated

Whether the HEAD test-gate failures come from this change. The three failing tests are a diff-parser test and two TI12 Python growth tests. This change does not touch the code paths any of them exercise. Each failure is a timeout, not an assertion, and all three pass alone on the built tree. Whether the regress refusal is new: the base test-results record already carries the same three duplicate test ids in `ti17-assert-forms-growth.test.ts`.

### learned

The build delivers every acceptance criterion: the verify AC gate passed AC-1 to AC-9. The stop came from suite timeouts under heavy machine load (load average about 80). Regress then could not compare the tests one by one, because of duplicate test ids that already exist at base. The build agent reports that the precision-corpus comparison was not run (it needs network clones).

### next_steps

Re-run the full suite on the working tree when the machine is less loaded. If it is green, the orchestrator decides whether to commit the built tree by hand or re-run the loop. The working tree holds the uncommitted build.
