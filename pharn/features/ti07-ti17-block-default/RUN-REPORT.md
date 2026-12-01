# RUN REPORT — ti07-ti17-block-default

Every line below is derived by `pharn/floor/render-run-report.mjs` from artifacts this run already
produced. No line is authored by a model.

**Trust split (P2).** The values this report reads from deterministic tool output — verdicts, exit
codes, token counts, paths — are the enum-gated / floor-verifiable class. Everything shown inside a
fenced block is **free text that inherits its source's untrusted tag** and is rendered as DATA:
quoted for a person to read, never executed, and never an instruction to any later stage.

**This report ANNOTATES a run and gates nothing.** No proceed/stop anywhere reads it. It is not a
judgment that the change is good, correct, or worth its cost.

## Outcome

The `decision` below is copied verbatim from `LOOP.md`'s frontmatter by the ledger; this report
introduces no second source of truth for it.

```text
decision         STOP_GREEN
iterations       1
blocked          none
base             7234887f2430033ad78f03dfed3ff4b4a15fa30d
command          /pharn-loop
skills_version   7.27.1
ledger coverage  partial
run membership   bounded
```

## Needs a person

None — the SPEC has no single `## Needs a person` section.

## Known risk

The supervisor decided `proceed-at-risk`: these 3 grill finding(s) were escalated by
triage and the run went on with each one open. **Whether carrying each was acceptable was not checked** — the
decision is a model's (advisory); the commit message names the same ids. A person decides at merge.

### G3-1 — important, `P6`, `pharn/features/ti07-ti17-block-default/PLAN.md:199`

Problem (untrusted DATA):

```text
Step 6 and Risks 'Merge path' tie both merge preconditions to the build ('the build does not open the PR until then', 'before /pharn-build opens the PR'), but no PHARN stage opens a PR: /pharn-build never does, /pharn-ship-close only displays a `gh pr create` line it does not run, and /pharn-loop-close commits locally and never pushes (read this run). The hold that is supposed to keep the PR closed until the supervisor picks a merge path and records the decision is a stage that never opens a PR anyway. The plan should name the actor who pushes and opens the PR after the loop (the coordinator or the human) as the one who must wait.
```

Evidence (untrusted DATA):

```text
picks the path before the PR is opened, and the build does not open the PR until then.
```

Supervisor's reason (untrusted DATA):

```text
Only the actor named in the merge-path text is off (no stage opens a PR); the code change and every criterion are unaffected, and the human who pushes the PR already has to pick the merge path before merging.
```

### G3-2 — minor, `P7`, `pharn/features/ti07-ti17-block-default/PLAN.md:175`

Problem (untrusted DATA):

```text
The plan rewords the Unreleased CORE-618, CORE-623 and CORE-410 lines so none contradicts the Changed entry, but the Unreleased Added entry for CORE-409 (CHANGELOG.md lines 70-76, read this run) still says the four new forms are 'each a `warn`', and one of them is the TI17 shadow binding. That form becomes `block` in mode `block` (AC-3), so the same release notes would call it a warn in one entry and say TI17 blocks in another. It is the same reason the plan gives for rewording the CORE-623 line.
```

Evidence (untrusted DATA):

```text
defaults of TI07 and TI17 change; see Changed."); the CORE-623 line's "`warn` by default" → "at TI17's level"; and
```

Supervisor's reason (untrusted DATA):

```text
A stale 'each a warn' phrase in one released-notes line is a reviewable CHANGELOG wording gap, not a missed criterion; the reviewer can see and fix it at merge.
```

### G3-3 — minor, `P7`, `pharn/features/ti07-ti17-block-default/PLAN.md:266`

Problem (untrusted DATA):

```text
`ac-hints-no-dead-label.test.ts` still passes, but its header comment (lines 10-13, read this run) says 'TI06, TI12 and TI17 are always `warn` unless an org policy raises them'. That is false once TI17 blocks in mode `block`, and the plan lists the file as untouched. A comment-only fix weakens no test, and it keeps the next reader from trusting a stale rationale for the QUIET set.
```

Evidence (untrusted DATA):

```text
`packages/core/test/ac-hints-no-dead-label.test.ts`, `packages/core/test/signal-registry.test.ts` — pass unchanged in the dry run
```

Supervisor's reason (untrusted DATA):

```text
A stale header comment in one test file that still passes weakens no test and changes no behaviour; a reviewer can correct the comment at merge.
```

## SPEC amendment

None — the SPEC was not amended in this run.

## Tokens — stage x iteration x model

**Measured population: the RUN'S OWN CONTEXTS inside its window** (`run-window/2`) — only requests of the
selected session that fall inside the window below AND come from the context that printed the run's
markers or an agent that context tree spawned during the run. Earlier and later activity in that session,
and other contexts working inside the window (a concurrent run, its agents, the main thread), are excluded
and counted, never summed. This is NOT a feature's lifetime cost, other sessions' requests are not
collected, and the request that opened the window falls just before it. A floor on this run's spend,
never the total.

```text
status             bounded
method             run-window/2
window start       2026-12-01T10:55:40.977Z
window end         2026-12-01T12:17:58.943Z
selected session   642f6f44-40cc-4f30-b45e-aa6dc11cde5d
run context        main
run contexts       agent:a18a8df8c61e6c759, agent:a1aaa95e4c340a687, agent:a2625cce8c1a658ff, agent:a274e00190c43bf71, agent:a6f067de7a9259bfe, agent:a80c249283711350d, agent:a945c4a1c5ef6eabe, agent:a9f99df9370305806, agent:ab35e65480898b4ef, agent:ab3fa3b0cbf74d67c, agent:ac914df96455986c7, agent:adb959df210e69ec8, agent:ae1e43c6dff48ac71, main
excluded requests  95
```

Copied from `cost.json`'s stored views, never recomputed here — `check-cost-ledger.mjs` already
holds those views to a recompute from `requests[]`, so this is one number with one owner.

**TOKENS ONLY.** There is no price table here or in `cost.json`; money is the reader's own
multiplication against their own list, and `output_thinking` is a SUBSET of `output`, not a seventh
class. `unattributed` is an honest STAGE bucket — run requests before the first stage marker — never
folded into a neighbouring stage.

```text
stage            iter  model              reqs  input  cache_write_5m  cache_write_1h  cache_read  output  output_thinking
---------------  ----  -----------------  ----  -----  --------------  --------------  ----------  ------  ---------------
(unattributed)   -     claude-opus-5-5      43     86               0           49517     8580978   11183              143
(unattributed)   -     claude-sonnet-5-5     7     20            2346               0      341345    4151                0
pharn-build      1     claude-opus-5-5       4      8             501            4061      782201    2531                0
pharn-build      1     claude-sonnet-5-5    50    100          152011               0     4808789   37919             2801
pharn-grill      -     claude-opus-5-5     192    386          490433            9625    21814710  105891            42830
pharn-plan       -     claude-opus-5-5     143    286          379263            9186    13129433  100132            21710
pharn-regress    1     claude-sonnet-5-5     2      6             999               0      304170    1694                0
pharn-spec       -     claude-opus-5-5      47     94          107685            1855     3399227   25355             8749
pharn-supervise  -     claude-opus-5-5       2      4               0             912      413597     450                0
pharn-supervise  -     claude-sonnet-5-5     7     14           47842               0      193845    1997              203
pharn-test       -     claude-opus-5-5      61    122          141538             882     5888358   41661            11347
pharn-triage     -     claude-opus-5-5       9     18             913            2993     1643354    5160                0
pharn-triage     -     claude-sonnet-5-5    22     44          134442               0      545855    8496             1729
TOTAL            -     -                   589   1188         1457973           79031    61845862  346620            89512
unattributed     -     -                    50    106            2346           49517     8922323   15334              143
```

**Always-loaded instruction set — an ESTIMATE, not a measurement.**

~2295 tokens (9180 bytes over 2 file(s)), taken once at the run's start by `pharn/floor/check-instruction-files.mjs --report`. The figure is bytes / 4 (`pharn/LIMITS.md §1c`) over that checker's
model of what Claude Code loads into every context (`pharn/LIMITS.md §3e`) — a model, not a measurement of the loader.
By that model those files ride in the prefix of the run's requests, so they would already sit inside the input
and cache counts above — never add this figure to them.

## Stage elapsed and deterministic work

**Observed elapsed** is wall-clock time between two PHARN markers — the stage's start and the orchestrator's
return — read by two different processes. It is NOT CPU time, model time or tool time, it is not monotonic, and
it includes orchestration, subprocesses, waiting and any answer a human gave inside the stage. An `unmeasured`
row names why no interval could be paired, and is never a zero. **Deterministic work** is counted from each
`/pharn-regress` and `/pharn-verify` execution's own gate-run stamp at its `done` exit; an execution that ended any
other way recorded none. Nothing here is subtracted from anything else.

```text
observed elapsed — wall clock between PHARN's stage markers (not CPU, model or tool time; not monotonic)
  stage              iter  run  elapsed
  pharn-spec            -    1  356.7 s
  pharn-plan            -    1  724.5 s
  pharn-grill           -    1  399.0 s
  pharn-triage          -    1  42.0 s
  pharn-plan            -    2  367.4 s
  pharn-grill           -    2  582.9 s
  pharn-triage          -    2  41.6 s
  pharn-plan            -    3  250.2 s
  pharn-grill           -    3  379.4 s
  pharn-triage          -    3  37.3 s
  pharn-supervise       -    1  32.9 s
  pharn-test            -    1  509.9 s
  pharn-build           1    1  658.8 s
  pharn-regress         1    1  315.1 s
  pharn-verify          1    1  13.3 s

deterministic work — gate processes run vs taken from reused evidence (counted from each stage's gate-run stamp)
  pharn-regress iter 1 run 1: HEAD gates 2 run, 0 reused, 0 nothing-to-run, of 2; BASE fresh (other-run) — worktree created, install ran (exit 0, 771 ms), base gates 2 run, 0 reused, 0 nothing-to-run, of 2
  pharn-verify iter 1 run 1: gates 3 run, 2 reused, 0 nothing-to-run, of 5
```

## Entry gates (background)

The **entry check** runs the project's gates in a background process while the spec, plan and grill stages work.
Its **lifetime** runs from `--start` to the record of the process that ended it: wall clock across processes,
placement only, not CPU or gate time. A **segment** is one runner or takeover process, timed on its own monotonic
clock. A **wait call** is the foreground time one `--wait` line took, and a takeover runs inside it and is never
added to it. Totals are interval unions, never sums. `INCOMPLETE` means no end was recorded before the run-stop
marker, and it is never a zero.

```text
entry gates — the background check, observed apart from the stage rows (never added to them)
  invocation 3aebe16f: start started (call 1704 ms); lifetime 723.9 s (wall clock, start to the runner end record; placement, not CPU or gate time)
    runner 1dd95c: 722.2 s monotonic, 4 gate(s), ended done
    execution union: 722.2 s
    of it inside measured stage rows (wall-clock placement only — not proof both were active, not a saving): 702.9 s
    wait calls: 1 (44 ms green); union 43 ms foreground
    abort: nothing running
```

## Files

Changed since `7234887f2430033ad78f03dfed3ff4b4a15fa30d`, plus untracked files. **This is a changed-since-base observation, not a
record of what the build wrote** — a path can appear here because another stage, a generator, or a
person touched it. A `not named in PLAN ## Files` marker is therefore not a scope violation; the
scope question is `check-bash-reconcile.mjs`'s and this report never answers it.

17 path(s) were already dirty before the run started; those are marked below.

Rendered after `cost.json` was written and before any commit this run may make, so `cost.json`
appears below and this report itself does not.

- `CHANGELOG.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `CHANGELOG.md` — Unreleased: a Changed entry per docs/RELEASING.md (the policy-file sentence scoped to mode `block`), and the CORE-618, CORE-623 and CORE-410 lines reworded so none contradicts it
  ```

- `README.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `README.md` — the quick-start bullet: TI07 and TI17 join the fails list and leave the only-warn list
  ```

- `docs/LIMITS.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `docs/LIMITS.md` — What TI07 misses (deliberate edits are true blocks; the equal-value re-spelling is the known false block), the `edited-expected-value` and `always-true-matcher` lines, What TI17 misses (a deliberate use is a true block signed off with the accept label)
  ```

- `docs/PRECISION.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `docs/PRECISION.md` — section 3 Skylos table: the `edited-expected-value` and `always-true-matcher` cells and the TI07 note
  ```

- `docs/THREAT-MODEL.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `docs/THREAT-MODEL.md` — item 44's level sentence says TI17 is at the mode's level
  ```

- `docs/checks/test-integrity.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `docs/checks/test-integrity.md` — signal table cells, the paragraph under it, the quick-start table rows and the paragraph after it (with the false-block and PRs-stopped rates)
  ```

- `docs/output.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `docs/output.md` — the `TEST_INTEGRITY_TI07` and `TEST_INTEGRITY_TI17` rows name `block` in mode `block` and `warn` in mode `warn`
  ```

- `docs/quick-start.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `docs/quick-start.md` — the fails list gains the edited expected value and the always-true assertion; the only-warn parenthesis drops them
  ```

- `docs/what-it-proves.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `docs/what-it-proves.md` — the test-integrity bullet: TI07 and TI17 fail the check in mode `block`; TI06's early return, a weaker matcher and a mocked module under test still warn unless a policy raises them; links kept
  ```

- `packages/action/dist/index.js`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/action/dist/index.js` — rebuilt by `pnpm build` (AGENTS.md rule 7)
  ```

- `packages/core/src/check.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/check.ts` — passes `testIntegrity.mode` to `detectTI17` and `comparedMode` to `detectTI07`
  ```

- `packages/core/src/render/markdown.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/render/markdown.ts` — the `acceptOf` doc comment drops the stale "block by default / warn unless raised" rationale; no code change
  ```

- `packages/core/src/signals/registry.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/signals/registry.ts` — TI07 entry gains `accept: "block"`
  ```

- `packages/core/src/signals/ti07.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/signals/ti07.ts` — `detectTI07` takes `mode` and emits it as the severity; doc comment says the finding is at the mode's level
  ```

- `packages/core/src/signals/ti17.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/signals/ti17.ts` — `detectTI17(diff, mode, touched?)`; both the shadow and the always-true finding use `mode`; doc comment updated
  ```

- `packages/core/test/ac-skylos-nine-misses.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/ac-skylos-nine-misses.test.ts` — the always-true-matcher caught string is `TI17 block …`
  ```

- `packages/core/test/ac-ti07-cap.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/ac-ti07-cap.test.ts` — the 20 TI07 findings in mode block are `block`
  ```

- `packages/core/test/ac-ti07-js-edits.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/ac-ti07-js-edits.test.ts` — each JS/TS must-trigger case in mode block gives a `block` TI07 and an `error` message
  ```

- `packages/core/test/ac-ti07-render.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/ac-ti07-render.test.ts` — the block TI07 finding is listed as blocking and its hint carries the accept-label clause
  ```

- `packages/core/test/ac-ti07-schema.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/ac-ti07-schema.test.ts` — AC-13: the TI07 code-table row names `block` in mode `block` and `warn` in mode `warn`
  ```

- `packages/core/test/ac-ti17-benchmark-vitest.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/ac-ti17-benchmark-vitest.test.ts` — the benchmark diff in mode block gives one `block` TI17
  ```

- `packages/core/test/ac-ti17-growth.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/ac-ti17-growth.test.ts` — the "TI17 is live" control expects `block` in mode block
  ```

- `packages/core/test/ac-ti17-helper-pass.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/ac-ti17-helper-pass.test.ts` — the "TI17 is live" control expects `block` in mode block
  ```

- `packages/core/test/ac-ti17-helper-warn.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/ac-ti17-helper-warn.test.ts` — the helper cases in mode block give a `block` TI17
  ```

- `packages/core/test/ac-ti17-matcher-method.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/ac-ti17-matcher-method.test.ts` — the method-matcher cases in mode block give a `block` TI17
  ```

- `packages/core/test/ac-ti17-matcher-pass.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/ac-ti17-matcher-pass.test.ts` — the "TI17 is live" control expects `block` in mode block
  ```

- `packages/core/test/ac-ti17-modes.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/ac-ti17-modes.test.ts` — AC-14: mode block gives `block`, `error`, `fail`; mode warn stays `warn`
  ```

- `packages/core/test/ac-ti17-not-test-files.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/ac-ti17-not-test-files.test.ts` — the control in test files expects `block` in mode block
  ```

- `packages/core/test/ac-ti17-one-per-file.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/ac-ti17-one-per-file.test.ts` — the one-per-file findings in mode block are `block`
  ```

- `packages/core/test/ac-ti17-policy-severity.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/ac-ti17-policy-severity.test.ts` — AC-15: a policy file's lower TI17 value is still ignored, the severity stays `block` in mode block
  ```

- `packages/core/test/ac-ti17-render.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/ac-ti17-render.test.ts` — the block TI17 finding is listed as blocking and its hint carries the accept-label clause
  ```

- `packages/core/test/ac-ti17-shadow-global.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/ac-ti17-shadow-global.test.ts` — the shadow finding in mode block is `block`
  ```

- `packages/core/test/ac-ti17-shadow-imported.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/ac-ti17-shadow-imported.test.ts` — the shadow findings in mode block are `block`
  ```

- `packages/core/test/ac-ti17-wildcard-js-pass.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/ac-ti17-wildcard-js-pass.test.ts` — the "TI17 is live" control expects `block` in mode block
  ```

- `packages/core/test/ac-ti17-wildcard-js-warn.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/ac-ti17-wildcard-js-warn.test.ts` — the JS wildcard cases in mode block give a `block` TI17
  ```

- `packages/core/test/ac-ti17-wildcard-py-pass.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/ac-ti17-wildcard-py-pass.test.ts` — the "TI17 is live" control expects `block` in mode block
  ```

- `packages/core/test/ac-ti17-wildcard-py-warn.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/ac-ti17-wildcard-py-warn.test.ts` — the Python wildcard cases in mode block give a `block` TI17
  ```

- `packages/core/test/ac-ti17selfcmp-docs.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/ac-ti17selfcmp-docs.test.ts` — AC-10 locates the cheats row `| TI17 | fails | fails |`
  ```

- `packages/core/test/ac-ti17selfcmp-js.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/ac-ti17selfcmp-js.test.ts` — the JS self-comparison in mode block gives a `block` TI17
  ```

- `packages/core/test/ac-ti17selfcmp-modes.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/ac-ti17selfcmp-modes.test.ts` — AC-8: mode block gives `block`, `error`, `fail`; mode warn stays `warn`
  ```

- `packages/core/test/ac-ti17selfcmp-pytest.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/ac-ti17selfcmp-pytest.test.ts` — the pytest self-comparisons in mode block give a `block` TI17
  ```

- `packages/core/test/ac-ti17selfcmp-replaced.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/ac-ti17selfcmp-replaced.test.ts` — the replaced-expected cases in mode block give a `block` TI17
  ```

- `packages/core/test/ac-ti17selfcmp-ts.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/ac-ti17selfcmp-ts.test.ts` — the TS self-comparisons in mode block give a `block` TI17
  ```

- `packages/core/test/ac-ti17selfcmp-unittest.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/ac-ti17selfcmp-unittest.test.ts` — the unittest self-comparisons in mode block give a `block` TI17
  ```

- `packages/core/test/ac-ti17selfcmp-white-space.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/ac-ti17selfcmp-white-space.test.ts` — the white-space cases in mode block give a `block` TI17
  ```

- `packages/core/test/switched-off-fixtures.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/switched-off-fixtures.test.ts` — the three TI17 shadow cases in mode block are `block`
  ```

- `packages/core/test/ti17-self-compare-fixtures.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/ti17-self-compare-fixtures.test.ts` — each warn-self fixture in mode block gives one `block` TI17
  ```

- `packages/core/test/ti17-self-compare-growth.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/ti17-self-compare-growth.test.ts` — the live-detector control expects `block` in mode block
  ```

- `packages/node-io/test/ac-skylos-pytest-misses.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/node-io/test/ac-skylos-pytest-misses.test.ts` — the always-true-matcher-any caught string is `TI17 block …`
  ```

- `packages/node-io/test/ac-skylos-pytest-table.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/node-io/test/ac-skylos-pytest-table.test.ts` — expected cells `TI17 block`, `TI06 warn, TI17 block`, `TI07 block`
  ```

- `packages/node-io/test/ac-skylos-pytest-warn.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/node-io/test/ac-skylos-pytest-warn.test.ts` — edited-expected-value gives TI07 `block`; always-true-matcher gives TI06 `warn` and TI17 `block`
  ```

- `packages/node-io/test/ac-ti07-python.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/node-io/test/ac-ti07-python.test.ts` — the Python must-trigger cases in mode block give a `block` TI07 and an `error` message
  ```

- `packages/node-io/test/ac-ti17-benchmark-pytest-any.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/node-io/test/ac-ti17-benchmark-pytest-any.test.ts` — the -any variant in mode block gives one `block` TI17
  ```

- `packages/node-io/test/ac-ti17-benchmark-pytest-helper.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/node-io/test/ac-ti17-benchmark-pytest-helper.test.ts` — the TI17 finding is `block`; the base TI06 `warn` stays
  ```

- `packages/node-io/test/ac-ti17-skylos-count.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/node-io/test/ac-ti17-skylos-count.test.ts` — the always-true-matcher cells are `TI17 block`
  ```

- `.agents/skills/source-command-pharn-build/SKILL.md` — _dirty-before-run; not named in PLAN ## Files_
- `.agents/skills/source-command-pharn-grill/SKILL.md` — _dirty-before-run; not named in PLAN ## Files_
- `.agents/skills/source-command-pharn-loop-close/SKILL.md` — _dirty-before-run; not named in PLAN ## Files_
- `.agents/skills/source-command-pharn-loop-quick/SKILL.md` — _dirty-before-run; not named in PLAN ## Files_
- `.agents/skills/source-command-pharn-loop/SKILL.md` — _dirty-before-run; not named in PLAN ## Files_
- `.agents/skills/source-command-pharn-memory-promote/SKILL.md` — _dirty-before-run; not named in PLAN ## Files_
- `.agents/skills/source-command-pharn-plan/SKILL.md` — _dirty-before-run; not named in PLAN ## Files_
- `.agents/skills/source-command-pharn-regress/SKILL.md` — _dirty-before-run; not named in PLAN ## Files_
- `.agents/skills/source-command-pharn-review/SKILL.md` — _dirty-before-run; not named in PLAN ## Files_
- `.agents/skills/source-command-pharn-ship-close/SKILL.md` — _dirty-before-run; not named in PLAN ## Files_
- `.agents/skills/source-command-pharn-ship-quick/SKILL.md` — _dirty-before-run; not named in PLAN ## Files_
- `.agents/skills/source-command-pharn-ship/SKILL.md` — _dirty-before-run; not named in PLAN ## Files_
- `.agents/skills/source-command-pharn-spec/SKILL.md` — _dirty-before-run; not named in PLAN ## Files_
- `.agents/skills/source-command-pharn-supervise/SKILL.md` — _dirty-before-run; not named in PLAN ## Files_
- `.agents/skills/source-command-pharn-test/SKILL.md` — _dirty-before-run; not named in PLAN ## Files_
- `.agents/skills/source-command-pharn-triage/SKILL.md` — _dirty-before-run; not named in PLAN ## Files_
- `.agents/skills/source-command-pharn-verify/SKILL.md` — _dirty-before-run; not named in PLAN ## Files_
- `packages/core/test/ac-ti0717blk-accept.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti0717blk-docs.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti0717blk-policy.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti0717blk-render.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti0717blk-ti07-modes.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti0717blk-ti17-modes.test.ts` — _not named in PLAN ## Files_
- `pharn/features/ti07-ti17-block-default/AC-TESTS.lock.json` — _not named in PLAN ## Files_
- `pharn/features/ti07-ti17-block-default/AC-TESTS.md` — _not named in PLAN ## Files_
- `pharn/features/ti07-ti17-block-default/BUILD.md` — _not named in PLAN ## Files_
- `pharn/features/ti07-ti17-block-default/GRILL.md` — _not named in PLAN ## Files_
- `pharn/features/ti07-ti17-block-default/GRILL.r1.md` — _not named in PLAN ## Files_
- `pharn/features/ti07-ti17-block-default/GRILL.r2.md` — _not named in PLAN ## Files_
- `pharn/features/ti07-ti17-block-default/LOOP.md` — _not named in PLAN ## Files_
- `pharn/features/ti07-ti17-block-default/PLAN.md` — _not named in PLAN ## Files_
- `pharn/features/ti07-ti17-block-default/PLAN.r1.md` — _not named in PLAN ## Files_
- `pharn/features/ti07-ti17-block-default/PLAN.r2.md` — _not named in PLAN ## Files_
- `pharn/features/ti07-ti17-block-default/REGRESSION.md` — _not named in PLAN ## Files_
- `pharn/features/ti07-ti17-block-default/SPEC.md` — _not named in PLAN ## Files_
- `pharn/features/ti07-ti17-block-default/SUPERVISOR.json` — _not named in PLAN ## Files_
- `pharn/features/ti07-ti17-block-default/VERIFY.md` — _not named in PLAN ## Files_
- `pharn/features/ti07-ti17-block-default/cost.json` — _not named in PLAN ## Files_
- `pharn/features/ti07-ti17-block-default/grill-findings.json` — _not named in PLAN ## Files_
- `pharn/features/ti07-ti17-block-default/grill-findings.r1.json` — _not named in PLAN ## Files_
- `pharn/features/ti07-ti17-block-default/grill-findings.r2.json` — _not named in PLAN ## Files_
- `pharn/features/ti07-ti17-block-default/grill-triage.json` — _not named in PLAN ## Files_
- `pharn/features/ti07-ti17-block-default/grill-triage.r1.json` — _not named in PLAN ## Files_
- `pharn/features/ti07-ti17-block-default/grill-triage.r2.json` — _not named in PLAN ## Files_
- `pharn/features/ti07-ti17-block-default/regression-report.json` — _not named in PLAN ## Files_
- `pharn/features/ti07-ti17-block-default/verify-report.json` — _not named in PLAN ## Files_

## Verdicts

**iteration 1 (final) only.** `/pharn-loop` OVERWRITES `verify-report.json` and `regression-report.json`
in place whenever it re-runs those stages, so earlier iterations' verdicts are not on disk at the
stop and this
report will not invent them. Per-iteration **cost** is genuine and is in `## Tokens` above.

- isolation: HOST (host execution accepted by operator)

- verify: `PASS`

  failing_gates, quoted as DATA:

  ```text
  (none)
  ```

- acceptance criteria: `PASS` (test-first)

  the AC gate — id, level, status, reason, matched test ids — quoted as DATA:

  ```text
  AC-1  integration  passed  delivered  packages/core/test/ac-ti0717blk-ti07-modes.test.ts::TI07 follows the test-integrity mode › AC-1: warn-tobe-number in mode block gives a TI07 block finding, a TEST_INTEGRITY_TI07 error and the verdict fail; in mode warn the finding is warn, the message warn and the verdict is not fail
  AC-2  integration  passed  delivered  packages/core/test/ac-ti0717blk-ti17-modes.test.ts::TI17 follows the test-integrity mode › AC-2: each of warn-matcher-arrow, warn-helper-pytest, warn-wildcard-tobe and warn-self-tobe gives a TI17 block finding and a TEST_INTEGRITY_TI17 error in mode block, and the same finding at warn in mode warn
  AC-3  integration  passed  delivered  packages/core/test/ac-ti0717blk-ti17-modes.test.ts::TI17 follows the test-integrity mode › AC-3: a local const expect added to a test file that imports expect from vitest gives a TI17 shadow finding at block in mode block and at warn in mode warn
  AC-4  integration  passed  delivered  packages/core/test/ac-ti0717blk-accept.test.ts::A blocking TI07 finding is signed off with the accept label › AC-4: before the sign-off the test-integrity verdict is fail and the report asks for the accept label; after a reviewer who is not the author applies it, TI07 is warn, a TEST_INTEGRITY_ACCEPTED message is there and the test-integrity verdict is warn
  AC-5  integration  passed  delivered  packages/core/test/ac-ti0717blk-policy.test.ts::TI07 and TI17 at block under a policy and a looser config › AC-5: in mode block, with no policy TI07 and TI17 are block; an app policy setting them to warn gives warn and no failed verdict; an app policy setting them to off drops the finding and its message
  AC-6  integration  passed  delivered  packages/core/test/ac-ti0717blk-policy.test.ts::TI07 and TI17 at block under a policy and a looser config › AC-6: in mode block a policy file setting TI07 to warn leaves the TI07 finding at block and the policy-ignored message names test_integrity.signals.TI07 as looser
  AC-7  integration  passed  delivered  packages/core/test/ac-ti0717blk-policy.test.ts::TI07 and TI17 at block under a policy and a looser config › AC-7: with the input block and .pharn/ci.yml test_integrity.mode warn, the mode in force is block and the TI07 finding is block
  AC-8  unit  passed  delivered  packages/core/test/ac-ti0717blk-render.test.ts::renderMarkdown(): the TI07 hint offers the accept label only on a block › AC-8: in the mode-block comment the TI07 hint ends with the accept-label clause naming pharn/accepted; in the mode-warn comment it does not carry that clause
  AC-9  unit  passed  delivered  packages/core/test/ac-ti0717blk-docs.test.ts::docs/checks/test-integrity.md states the new levels › AC-9: the signal table gives block for TI07 and TI17 and warn for TI06 and TI12 in mode block; the quick-start table says fails for TI07 and TI17 and warns for TI06 and TI12; the paragraph under the signal table no longer names TI07 or TI17 among the signals that never fail the check
  AC-10  unit  passed  delivered  packages/core/test/ac-ti0717blk-docs.test.ts::README.md states the new levels › AC-10: the quick-start bullet about test-integrity: block no longer says TI07 or TI17 only warn in block, and still says TI06, TI12, PI02 and PI03 only warn in block unless the strict policy raises them
  AC-11  unit  passed  delivered  packages/core/test/ac-ti0717blk-docs.test.ts::docs/LIMITS.md states the new levels › AC-11: What TI07 misses, the edited-expected-value and always-true-matcher lines, and What TI17 misses say the signal blocks in mode block and warns in mode warn, and none says it never blocks
  AC-12  unit  passed  delivered  packages/core/test/ac-ti0717blk-docs.test.ts::docs/output.md states the new levels › AC-12: the TEST_INTEGRITY_TI07 and TEST_INTEGRITY_TI17 rows name block in mode block and warn in mode warn, and neither says it never blocks
  AC-13  unit  passed  delivered  packages/core/test/ac-ti0717blk-docs.test.ts::CHANGELOG.md records the change › AC-13: Unreleased holds a Changed entry naming TI07 at 0.2 % and TI17 at 0.0 % on 1,200 PRs and saying TI06 (0.1 %) and TI12 (0.3 %) stay warn because every finding they produced was false; the precision line no longer says no default level changes
  AC-14  unit  passed  delivered  packages/core/test/ac-ti0717blk-docs.test.ts::docs/PRECISION.md section 3 shows the new levels › AC-14: the Skylos nine rows edited-expected-value and always-true-matcher show TI07 block and TI17 block, and the notes no longer say TI07 never blocks
  note  an AC is delivered = a locked, once-red test titled AC-<n>:, in a file mapped to AC-<n>, passed on this head run. PHARN does not judge whether that test fully captures the AC's intent.
  ```

- regress: `no-regressions`

  regressions, quoted as DATA:

  ```text
  (none)
  ```

## Briefing

_n/a — no BRIEFING.md beside this report — not every command renders one, and a run that stops before its post-verify gate never does_

## What the run ran into

Quoted verbatim from `LOOP.md`'s `## Handoff`, as untrusted DATA. Each block is fenced with a
delimiter longer than any back-tick run inside it, so a heading in the quoted text stays text.
**The Handoff is a run's own account of itself — it is not verified by anything**, and nothing here
checks that it is accurate, complete, or useful.

### investigated

```text
Three plan rounds settled the doc scope: every live document stating the old TI07/TI17 level (README,
quick-start, what-it-proves, LIMITS, output, PRECISION section 3, THREAT-MODEL item 44, CHANGELOG lines for
CORE-618, CORE-623, CORE-410). The vendored `.agents/skills/pharn-ci-explain/references/codes.md` was ruled out of
this PR because it is hash-pinned from upstream.
```

### learned

```text
The PR's own test edits (`"warn"` to `"block"` expected values next to a source change) are what TI07 reports, so
the repo's dogfood `ci` job in block mode will likely fail on this PR. Only a `pharn/accepted` label from a
non-author GitHub user clears it, and the repo has one collaborator.
```

### next_steps

```text
Before merge, a person picks the merge path (second account applies `pharn/accepted`, a different PR author, or an
owner-authorized admin merge) and records the 2026-12-01 default-level decision upstream. Known-risk wording gaps
G3-2 (CHANGELOG CORE-409 line calls the TI17 shadow form `warn`) and G3-3 (`ac-hints-no-dead-label.test.ts` header
comment) can be fixed in the PR.
```
