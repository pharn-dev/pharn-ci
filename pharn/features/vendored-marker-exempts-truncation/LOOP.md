---
decision: STOP_GREEN
iterations: 1
cap: 3
commit: ca630be666773daa71cd6f33de4369f85b1a675d
date: 2026-11-30
isolation: {"outcome":"HOST","evidence":["cred:ssh-dir","cred:ssh-agent","cred:gh-hosts","cred:credential-helper","cred:aws-credentials","cred:npmrc-home"],"accepted_host_execution":true}
---

# LOOP — vendored-marker-exempts-truncation

- Stages that ran: spec (approved by the model), plan, grill and triage in three rounds (two re-plan rounds), test (all 9 criteria red before the build), then one build, regress and verify pass.
- Iteration 1: verify `PASS`, regress `no-regressions`, freshness `FRESH`; `check-loop.mjs` exit 0 with `decision: STOP_GREEN`.
- No standing reds. Entry gates finished green (lint, base:test, test, build).
- Pointers: `GRILL.md` (round 3; earlier rounds in `GRILL.r1.md` and `GRILL.r2.md`), `REGRESSION.md`, `VERIFY.md`, `BUILD.md`.

## Outcome

- commit: committed pharn-loop/vendored-marker-exempts-truncation
- spec: approved by the model
- blocked: none
- ac-tests: test-first

## Handoff

### investigated

The earlier run of this intent (`generated-files-exempt-truncation`) stopped at S6b on the marker question. This run was given the answer: the marker is `linguist-vendored` read from the merge-base `.gitattributes`, and `linguist-generated=false` on the dist stays. The grill's findings in rounds 1 to 3 (cut check behind `!e.lineCut`, test-config files skipped silently, tests-exercise evidence, prefixed marker tokens with a value) were folded into the plan; their dispositions are in `grill-triage.json`.

### learned

The build departed from the plan once: the merge-base `.gitattributes` read is skipped when `repoFiles` is non-empty, holds no root `.gitattributes` and the diff does not touch one, because a locked CORE-408 test (`ac-secrets-cli`) asserts no `cat-file` call in that case. `BUILD.md` records it. The build also made two Bash writes to `check.ts`; reconcile reported none that failed the stop.

### next_steps

A person reviews branch `pharn-loop/vendored-marker-exempts-truncation`, then opens the pull request. Check in review: the three locked docs passages stay silent on the exemption by design (AGENTS.md rule 4, no locked test edited); the `TEST_INTEGRITY_VENDORED_SKIPPED` info list is uncapped; a removed long line can still hide a removal from TI10 or TI11, which `docs/LIMITS.md` should name in wide enough words.
