---
decision: STOP_GREEN
iterations: 1
cap: 3
commit: 3019cf9fd40543cfbac78cac541373faab0df081
date: 2026-12-08
isolation: {"outcome":"HOST","evidence":["cred:ssh-dir","cred:ssh-agent","cred:gh-hosts","cred:credential-helper","cred:aws-credentials","cred:npmrc-home"],"accepted_host_execution":true}
---

# LOOP — policy-codex-mcp

- Stages that ran: spec (model-approved), plan, grill, triage, plan (re-plan round 2), grill, triage, plan (re-plan round 3), grill, triage (verdict `proceed`), test (test-first), build, regress, verify. The entry gates (lint, base:test, test, build) were all green at the final read.
- Iteration 1: verify `PASS`, regress `no-regressions`; `check-loop.mjs` exit 0, decision `STOP_GREEN`. Freshness `FRESH` at the decision.
- Standing reds: none.
- Pointers: `GRILL.md` (round 3) with the archives `GRILL.r1.md` and `GRILL.r2.md`; `PLAN.r1.md` and `PLAN.r2.md`; `REGRESSION.md`; `VERIFY.md`; `BUILD.md` for the build's deviations.

## Outcome

- commit: committed pharn-loop/policy-codex-mcp
- spec: approved by the model
- blocked: none
- ac-tests: test-first

## Handoff

### investigated

The first run of this intent stopped at entry on a red `test` gate under host load (stuck point S14); its files were set aside, and this run re-measured the gates with `--refresh-entry`. In this run the grill and triage needed two re-plan rounds: a missing test for the `literalString` rewrite, for `enabled = false` and for an escaped `mcp_servers` key inside a multi-line string, then an escape that the plan text lost when it was written, and two docs statements that still said policy mode reads JSON only.

### learned

The Write tool decodes a backslash-u escape into the plain character, so a fixture or a plan that needs a real backslash must spell it in words or use the eight-digit form; the build used `\U00000061` in `violates-key-forms`, and a test asserts the fixture holds a backslash. P09 and P11 are not the pattern rules the decisions file says: P08 and P11 take patterns. `isPolicyMcpPath` is shared with P13, so `.codex/config.toml` got its own predicate.

### next_steps

Do the precision count (only at host load under 25), rebase onto origin/main if it moved and rebuild dist, then push the branch and open the pull request. Its body names the build's deviations from `BUILD.md`, decisions D1 to D12 from the plan, the `POLICY_SETTINGS_INVALID` wording that speaks of Claude Code, and the skills' policy-doc copies as a follow-up.
