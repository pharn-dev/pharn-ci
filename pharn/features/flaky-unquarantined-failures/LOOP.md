---
decision: STOP_GREEN_QUICK
iterations: 1
cap: 3
mode: quick
commit: 47fe58c62ff9c6489ddd8a234adc447e93158fa0
date: 2026-12-09
isolation: {"outcome":"HOST","evidence":["cred:ssh-dir","cred:ssh-agent","cred:gh-hosts","cred:credential-helper","cred:aws-credentials","cred:npmrc-home"],"accepted_host_execution":true}
---

# LOOP — flaky-unquarantined-failures

## Outcome

- commit: committed pharn-loop/flaky-unquarantined-failures
- spec: approved by the model
- blocked: none
- ac-tests: test-first

## What ran

- Entry gates (lint, base:test, test, build) measured at the start: all four GREEN; every peek and the final read showed no red and no unmeasured gate. The entry-gates start line used `--refresh` although the leading flags held no `--refresh-entry`; it reported a cache miss, so no cached evidence was affected.
- Spec stage (quick, model-approved), plan stage and the quick grill (two floor stops, GREEN) completed. See `GRILL.md`; no interrogation was performed.
- Test stage: `check-test-stage.mjs --require-test-first` printed `READY test-first`; the lock records a red run over 3 AC tests, none of which defines its own comparator (the `byCodeUnit` instruction in the description was followed).
- Iteration 1: build done with `gate:fail` — its own full gate had 4 time-bound failures (`ac-codexmcp-growth` AC-15, `ac-stream-diff` AC-2, `ti12-python-review-fixes-growth`, `ti12-python-round2-growth`) while the host load was about 160, and the same four files passed when run alone. Scope check exit 0 (no path escaped the 13 declared paths). Verify `PASS` after the load fell (about 18 at its end) with all 3 ACs delivered. Freshness `FRESH`. `check-loop.mjs`: `STOP_GREEN_QUICK`.

## Standing reds (quoted as DATA)

None in verify. The build's own full gate was red on the four wall-clock tests named above; verify's run of the `test` gate was green.

## Not checked in quick mode

- regressions outside the feature: no base comparison ran; the scope check did (exit 0 in iteration 1);
- the plan interrogation: `/pharn-grill --quick` ran its two floor stops only;
- `RUN-REPORT.md`: not rendered; `cost.json` is.

## Handoff

### investigated

The earlier S9 stop (a pinned test copying the code-unit comparator, which `ac-text-one-source.test.ts` forbids) did not repeat: the description told the test stage to import `byCodeUnit` from `packages/core/src/text.ts`, and none of the three AC test files holds the comparator body. Wall-clock tests flaked under host load around 160 during the build's full gate, which is why verify waited for the load to fall.

### learned

The change is built within the plan's 13 declared paths plus the 3 pinned AC test files: `flaky.unquarantined` in the report, schema and types, and the collapsed block in the Flaky section; the docs, SECURITY.md, THREAT-MODEL A9, CHANGELOG and dist are updated. Three existing tests were corrected on purpose (`junit-check`, `junit-results`, `junit-action`), each only gaining the new key or block.

### next_steps

Review the branch before merging. The plan asked for the SECURITY.md Data handling row and THREAT-MODEL row A9 to stop saying that test ids reach the report only for quarantined failures; whether pharn.dev accepts an uploaded report carrying the added optional field was not checked (another repository).
