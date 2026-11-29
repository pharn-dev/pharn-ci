---
decision: STOP_GREEN
iterations: 1
cap: 3
commit: abe0f8109b61498c7bc151a6b4c322ea0af1246c
date: 2026-11-29
isolation: {"outcome":"HOST","evidence":["cred:ssh-dir","cred:ssh-agent","cred:gh-hosts","cred:credential-helper","cred:aws-credentials","cred:npmrc-home"],"accepted_host_execution":true}
---

# LOOP — config-base-unreadable

Linear CORE-408 (N1.4): a change that edits, deletes or renames away the config in use while its merge-base copy cannot
be read now reports the new error `CONFIG_BASE_UNREADABLE` (always an `error`, the accept label does not lower it) with
a `fetch-depth: 0` hint, in core only: no adapter change, no new network or git call. Fourth attempt; runs 1 to 3 are
set aside in the scratchpad. Started from origin/main abe0f810 (CORE-406 merged).

- Stages that ran: spec (agent:opus), plan (agent:opus, two rounds), grill (agent:opus, two rounds), triage
  (agent:sonnet, two rounds; round 1 verdict `replan` with five findings, round 2 verdict `proceed`), test
  (agent:opus), build (agent:sonnet, iteration 1), regress and verify inline. All four entry gates were green.
- Iteration 1: build gate pass, regress `no-regressions`, verify `PASS`, freshness `FRESH`, `check-loop.mjs`
  `STOP_GREEN`.
- Files changed: `packages/core/src/report.ts`, `packages/core/src/fix/table.ts`, `packages/core/src/check.ts`
  (comment), two re-pinned tests (`ac-fix-hints-mapping.test.ts`, `ac-config-at-merge-base-table.test.ts`: the
  unreadable, no-threshold, `warn` cell moves from `warn` to `fail`), four new AC test files, docs (`docs/output.md`,
  `docs/config.md`, `docs/action.md`, `docs/quick-start.md`, `docs/LIMITS.md`, `docs/THREAT-MODEL.md`, `SECURITY.md`),
  `CHANGELOG.md` and the rebuilt `packages/action/dist/index.js`.
- Not touched on purpose: the vendored skill references under `.agents/skills/` (pinned upstream; the `pharn-ci`
  plugin needs a `CONFIG_BASE_UNREADABLE` entry in `pharn-ci-explain/references/codes.md` and under `## none` in
  `pharn-ci-fix/references/kinds.md`).
- Pointers: `SPEC.md`, `PLAN.md` (round 2; `PLAN.r1.md`), `GRILL.md` (`GRILL.r1.md`), `grill-triage.json`, `BUILD.md`,
  `VERIFY.md`, `REGRESSION.md`.

## Outcome

- commit: committed pharn-loop/config-base-unreadable
- spec: approved by the model
- blocked: none
- ac-tests: test-first

## Handoff

### investigated

The entry gates were green this time (the earlier S14 stops were 5 s test timeouts under host load). Round 1 of grill and
triage sent five findings to a re-plan: the error text and docs named only the shallow checkout, while a symlink, a
copy over 1 MiB, non-UTF-8 text or no common history also give an unreadable base copy; `docs/quick-start.md` and
`SECURITY.md` needed the new behaviour; the skill references lag upstream; residual 37 needed the `config`-input bypass.
Round 2 dispositioned its two remaining findings `proceed`.

### learned

The decisions stand: always an error, never lowered by the accept label, `CONFIG_CHANGED_IN_DIFF` unchanged (a gated
run shows both), and `merge_group` and `push` runs given a base on a depth-1 checkout fail too. A base copy that is not a
regular UTF-8 file of at most 1 MiB cannot be cleared by `fetch-depth: 0`; the `config` input is the recovery. The AC
tests compare message codes through widened strings, so they typecheck before the build adds the code to `MessageCode`.

### next_steps

A person reviews the branch before merging. The PR description should explain that the table-test cell moved from
`warn` to `fail` on purpose (AGENTS.md rule 4), say why the error is always an error, mention the leftover
`CONFIG_CHANGED_IN_DIFF` wording, and name the upstream skills follow-up.
