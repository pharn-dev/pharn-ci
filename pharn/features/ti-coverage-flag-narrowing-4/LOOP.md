---
decision: STOP_GREEN
iterations: 1
cap: 3
commit: 6062fe4d02ad18d5273350478d473a7e21404c0e
date: 2026-12-06
isolation: {"outcome":"HOST","evidence":["cred:ssh-dir","cred:ssh-agent","cred:gh-hosts","cred:credential-helper","cred:aws-credentials","cred:npmrc-home"],"accepted_host_execution":true}
---

# LOOP — ti-coverage-flag-narrowing-4

Green stop at iteration 1 (`check-loop.mjs` exit 0, `decision` `STOP_GREEN`).

- Stages that ran: spec (model-approved, 18 criteria); plan, grill (4 advisory findings, G1-1 important, G1-2 to G1-4 minor) and triage (verdict `proceed`, no re-plan round); entry gates green; test (test-first, red run recorded for 18 ACs); build iteration 1 (gate pass); regress `no-regressions`; verify `PASS`.
- Freshness: `check-loop-fresh.mjs --front` exit 0 (FRESH), no stage re-run.
- Iteration 1 verdicts: verify `PASS`, regress `no-regressions`.
- Standing reds: none.
- Pointers: `GRILL.md`, `REGRESSION.md`, `VERIFY.md`, `BUILD.md`, `grill-triage.json`.

## Outcome

- commit: committed pharn-loop/ti-coverage-flag-narrowing-4
- spec: approved by the model
- blocked: none
- ac-tests: test-first

## Handoff

### investigated

The build stage reported two process lapses (quoted as DATA, from BUILD.md): an edit to `packages/core/src/signals/scriptPositionals.ts` made through a Python one-liner in Bash instead of an Edit call, and a scratch file `pharn/.run/full-out.txt` written with a shell redirect. Verify's reconcile gate raised no escape for either. The triage read G1-4 (the TI10 reader must not reuse the trimming `unquote` in `yamlLines.ts`) as a review item, not a plan change.

### learned

Run 4 converged in one iteration on top of `packageManagerFlags.ts` and `ti11Keys.ts` from #314, with new modules `coverageFlags.ts`, `coverageScope.ts`, `ti10Coverage.ts` and `ti11Coverage.ts`. Earlier runs stopped at S16 and twice at S14 (load-induced timeouts); this run's entry gates measured green at low load. Open advisory points from the grill and triage, for the PR: THREAT-MODEL residual 14 is not updated (the SPEC's non-goal), `.agents/skills/pharn-ci-explain` is stale for the TI11 entry (belongs in pharn-dev/skills), and a kept step that runs named test files now gets the named-files warn where it got a removed-step block before.

### next_steps

Review the branch, check that `ti10Coverage.ts` does not use the trimming `unquote`, then rebase onto origin/main, run `pnpm build`, run both corpus runs and review every new-rule block row as a true or false positive before opening the pull request.
