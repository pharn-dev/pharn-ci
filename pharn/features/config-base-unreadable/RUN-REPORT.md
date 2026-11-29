# RUN REPORT — config-base-unreadable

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
base             abe0f8109b61498c7bc151a6b4c322ea0af1246c
command          /pharn-loop
skills_version   7.27.1
ledger coverage  partial
run membership   bounded
```

## Needs a person

None — the SPEC has no single `## Needs a person` section.

## Known risk

None — no finding was carried past an escalation in this run.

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
window start       2026-11-29T19:59:35.129Z
window end         2026-11-29T20:52:40.332Z
selected session   e24bd3ed-75f9-49e7-abfb-c4cf53c03607
run context        main
run contexts       agent:a1a5da91d371f8f81, agent:a52b752fb6ef18e32, agent:a5a5a9f53ea97afb6, agent:a63a536bf8b6b32bd, agent:a7316875927e3b83f, agent:a8dc4cce65c0a0ace, agent:a9f1380c1ccd12274, agent:ab97964014786033a, agent:ade91349c78f51fa7, main
excluded requests  870
```

Copied from `cost.json`'s stored views, never recomputed here — `check-cost-ledger.mjs` already
holds those views to a recompute from `requests[]`, so this is one number with one owner.

**TOKENS ONLY.** There is no price table here or in `cost.json`; money is the reader's own
multiplication against their own list, and `output_thinking` is a SUBSET of `output`, not a seventh
class. `unattributed` is an honest STAGE bucket — run requests before the first stage marker — never
folded into a neighbouring stage.

```text
stage           iter  model              reqs  input  cache_write_5m  cache_write_1h  cache_read  output  output_thinking
--------------  ----  -----------------  ----  -----  --------------  --------------  ----------  ------  ---------------
(unattributed)  -     claude-sonnet-5-5    28     58             899           27601     6362320    9583              337
pharn-build     1     claude-opus-5-5       1      2             185               0      118428    1557                0
pharn-build     1     claude-sonnet-5-5    29     58           70424            1004     1967558   12289              328
pharn-grill     -     claude-opus-5-5     116    232          310166               0    11971487   57940            25322
pharn-grill     -     claude-sonnet-5-5     4      8               0            1999      997001     810                0
pharn-plan      -     claude-opus-5-5      94    188          263889               0     8605758   56436            14698
pharn-plan      -     claude-sonnet-5-5     5     12             795            3482     1030267    1554                0
pharn-regress   1     claude-sonnet-5-5     1      4             910               0       74984    1038                0
pharn-spec      -     claude-opus-5-5      30     60           94085               0     1859075   20108             9528
pharn-spec      -     claude-sonnet-5-5     2      4               0            1335      476873     627                0
pharn-test      -     claude-opus-5-5      48     96          114043               0     3929617   28804             6467
pharn-test      -     claude-sonnet-5-5     2      4               0            2243      524028     381                0
pharn-triage    -     claude-opus-5-5       2      4             374               0      318562    2481                0
pharn-triage    -     claude-sonnet-5-5    20     40           93041            1924     1438631    6210             1263
TOTAL           -     -                   382    770          948811           39588    39674589  199818            57943
unattributed    -     -                    28     58             899           27601     6362320    9583              337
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
  pharn-spec            -    1  257.8 s
  pharn-plan            -    1  403.8 s
  pharn-grill           -    1  405.6 s
  pharn-triage          -    1  39.9 s
  pharn-plan            -    2  264.7 s
  pharn-grill           -    2  378.3 s
  pharn-triage          -    2  35.8 s
  pharn-test            -    1  422.6 s
  pharn-build           1    1  426.6 s
  pharn-regress         1    1  418.8 s
  pharn-verify          1    1  11.6 s

deterministic work — gate processes run vs taken from reused evidence (counted from each stage's gate-run stamp)
  pharn-regress iter 1 run 1: HEAD gates 2 run, 0 reused, 0 nothing-to-run, of 2; BASE fresh (no-record) — worktree created, install ran (exit 0, 937 ms), base gates 2 run, 0 reused, 0 nothing-to-run, of 2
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
  invocation aa936d78: start started (call 977 ms); lifetime 455.0 s (wall clock, start to the runner end record; placement, not CPU or gate time)
    runner 848ea2: 454.0 s monotonic, 4 gate(s), ended done
    execution union: 454.0 s
    of it inside measured stage rows (wall-clock placement only — not proof both were active, not a saving): 440.4 s
    wait calls: 1 (174 ms green); union 173 ms foreground
    abort: nothing running
```

## Files

Changed since `abe0f8109b61498c7bc151a6b4c322ea0af1246c`, plus untracked files. **This is a changed-since-base observation, not a
record of what the build wrote** — a path can appear here because another stage, a generator, or a
person touched it. A `not named in PLAN ## Files` marker is therefore not a scope violation; the
scope question is `check-bash-reconcile.mjs`'s and this report never answers it.

The tree was clean before the run, so no path below is marked `dirty-before-run`.

Rendered after `cost.json` was written and before any commit this run may make, so `cost.json`
appears below and this report itself does not.

- `CHANGELOG.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `CHANGELOG.md` — one line under Unreleased, Changed
  ```

- `SECURITY.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `SECURITY.md` — the "Paths and refs quoted in messages" row adds the config path in `CONFIG_BASE_UNREADABLE`
  ```

- `docs/LIMITS.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `docs/LIMITS.md` — the two passages on the config at the merge base state the new error and its availability cost
  ```

- `docs/THREAT-MODEL.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `docs/THREAT-MODEL.md` — row C10, row E1 and residual 37 rewritten to what remains, the workflow-edit route included
  ```

- `docs/action.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `docs/action.md` — the `config` input row names the new error and `fetch-depth: 0`
  ```

- `docs/config.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `docs/config.md` — the unreadable-copy bullet states the new error, the shallow fix and the non-regular-file case
  ```

- `docs/output.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `docs/output.md` — code-table row for `CONFIG_BASE_UNREADABLE` (level `error`, both causes, names `fetch-depth: 0`)
  ```

- `docs/quick-start.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `docs/quick-start.md` — the no-`fetch-depth: 0` paragraph says a config-editing pull request fails in every mode
  ```

- `packages/action/dist/index.js`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/action/dist/index.js` — rebuilt bundle (`pnpm build`)
  ```

- `packages/cli/test/ac-config-at-merge-base-table.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/cli/test/ac-config-at-merge-base-table.test.ts` — the unreadable state is verdict `fail` in every cell, and holds exactly one `CONFIG_BASE_UNREADABLE` error, which other states lack
  ```

- `packages/core/src/check.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/check.ts` — doc comment of `CheckInput.configSource` names the new message (comment only)
  ```

- `packages/core/src/fix/table.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/fix/table.ts` — `MESSAGE_FIXES.CONFIG_BASE_UNREADABLE`, kind `none`, hint naming `fetch-depth: 0` and a regular base copy
  ```

- `packages/core/src/report.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/report.ts` — `CONFIG_BASE_UNREADABLE` in `MessageCode`; `buildReport` pushes it as an error when the config in use is changed and its source is `unreadable`; doc comments updated
  ```

- `packages/core/test/ac-fix-hints-mapping.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/ac-fix-hints-mapping.test.ts` — add `CONFIG_BASE_UNREADABLE` to the `OPERATIONAL` (kind `none`) list
  ```

- `packages/action/test/ac-config-base-unreadable-shallow.test.ts` — _not named in PLAN ## Files_
- `packages/cli/test/ac-config-base-unreadable-symlink.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-config-base-unreadable-check.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-config-base-unreadable-docs.test.ts` — _not named in PLAN ## Files_
- `pharn/features/config-base-unreadable/AC-TESTS.lock.json` — _not named in PLAN ## Files_
- `pharn/features/config-base-unreadable/AC-TESTS.md` — _not named in PLAN ## Files_
- `pharn/features/config-base-unreadable/BUILD.md` — _not named in PLAN ## Files_
- `pharn/features/config-base-unreadable/GRILL.md` — _not named in PLAN ## Files_
- `pharn/features/config-base-unreadable/GRILL.r1.md` — _not named in PLAN ## Files_
- `pharn/features/config-base-unreadable/LOOP.md` — _not named in PLAN ## Files_
- `pharn/features/config-base-unreadable/PLAN.md` — _not named in PLAN ## Files_
- `pharn/features/config-base-unreadable/PLAN.r1.md` — _not named in PLAN ## Files_
- `pharn/features/config-base-unreadable/REGRESSION.md` — _not named in PLAN ## Files_
- `pharn/features/config-base-unreadable/SPEC.md` — _not named in PLAN ## Files_
- `pharn/features/config-base-unreadable/VERIFY.md` — _not named in PLAN ## Files_
- `pharn/features/config-base-unreadable/cost.json` — _not named in PLAN ## Files_
- `pharn/features/config-base-unreadable/grill-findings.json` — _not named in PLAN ## Files_
- `pharn/features/config-base-unreadable/grill-findings.r1.json` — _not named in PLAN ## Files_
- `pharn/features/config-base-unreadable/grill-triage.json` — _not named in PLAN ## Files_
- `pharn/features/config-base-unreadable/grill-triage.r1.json` — _not named in PLAN ## Files_
- `pharn/features/config-base-unreadable/regression-report.json` — _not named in PLAN ## Files_
- `pharn/features/config-base-unreadable/verify-report.json` — _not named in PLAN ## Files_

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
  AC-1  unit  passed  delivered  packages/core/test/ac-config-base-unreadable-check.test.ts::CORE-408: an unreadable merge-base copy of a changed config is a CONFIG_BASE_UNREADABLE error › AC-1: a modified and a deleted .pharn/ci.yml with an unreadable base copy, no threshold, mode warn: one error naming the path and fetch-depth: 0, verdict fail, schema-valid
  AC-2  unit  passed  delivered  packages/core/test/ac-config-base-unreadable-check.test.ts::CORE-408: an unreadable merge-base copy of a changed config is a CONFIG_BASE_UNREADABLE error › AC-2: under every threshold (none, 0, 80) and every mode (off, warn, block) the unreadable base copy is one error and the verdict fail; CONFIG_CHANGED_IN_DIFF keeps its level
  AC-3  unit  passed  delivered  packages/core/test/ac-config-base-unreadable-check.test.ts::CORE-408: an unreadable merge-base copy of a changed config is a CONFIG_BASE_UNREADABLE error › AC-3: only the unreadable source on a change to the config fires it; merge-base, absent, no source, or a workflow-only change do not
  AC-4  integration  passed  delivered  packages/action/test/ac-config-base-unreadable-shallow.test.ts::CORE-408: the Action on a depth-1 checkout fails a change to the config whose base copy it cannot read › AC-4: a comment line appended to .pharn/ci.yml (threshold 80 at the base), no threshold input: one CONFIG_BASE_UNREADABLE error naming the path and fetch-depth: 0, verdict fail, step failed, one compare call, no fetch
  AC-5  integration  passed  delivered  packages/action/test/ac-config-base-unreadable-shallow.test.ts::CORE-408: the Action on a depth-1 checkout fails a change to the config whose base copy it cannot read › AC-5: the delete variant fails with the error; a change that leaves the config alone is graded against 80 from the working tree; a config the change adds gets no error
  AC-6  integration  passed  delivered  packages/cli/test/ac-config-base-unreadable-symlink.test.ts::CORE-408: a symbolic link at the merge base, edited by the pull request, in the Action and the CLI › AC-6: .pharn/ci.yml and a config named by the config input / --config: one CONFIG_BASE_UNREADABLE error naming the path, verdict fail, CLI exit 1, same messages
  AC-7  integration  passed  delivered  packages/action/test/ac-config-base-unreadable-shallow.test.ts::CORE-408: the Action on a depth-1 checkout fails a change to the config whose base copy it cannot read › AC-7: with a test file deleted too, mode block and the accept label from a reviewer who is not the author: TEST_INTEGRITY_ACCEPTED, CONFIG_BASE_UNREADABLE stays an error, verdict fail
  AC-8  unit  passed  delivered  packages/core/test/ac-config-base-unreadable-docs.test.ts::CORE-408: docs/output.md documents CONFIG_BASE_UNREADABLE › AC-8: the code table has a CONFIG_BASE_UNREADABLE row that states the level error and names fetch-depth: 0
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
The entry gates were green this time (the earlier S14 stops were 5 s test timeouts under host load). Round 1 of grill and
triage sent five findings to a re-plan: the error text and docs named only the shallow checkout, while a symlink, a
copy over 1 MiB, non-UTF-8 text or no common history also give an unreadable base copy; `docs/quick-start.md` and
`SECURITY.md` needed the new behaviour; the skill references lag upstream; residual 37 needed the `config`-input bypass.
Round 2 dispositioned its two remaining findings `proceed`.
```

### learned

```text
The decisions stand: always an error, never lowered by the accept label, `CONFIG_CHANGED_IN_DIFF` unchanged (a gated
run shows both), and `merge_group` and `push` runs given a base on a depth-1 checkout fail too. A base copy that is not a
regular UTF-8 file of at most 1 MiB cannot be cleared by `fetch-depth: 0`; the `config` input is the recovery. The AC
tests compare message codes through widened strings, so they typecheck before the build adds the code to `MessageCode`.
```

### next_steps

```text
A person reviews the branch before merging. The PR description should explain that the table-test cell moved from
`warn` to `fail` on purpose (AGENTS.md rule 4), say why the error is always an error, mention the leftover
`CONFIG_CHANGED_IN_DIFF` wording, and name the upstream skills follow-up.
```
