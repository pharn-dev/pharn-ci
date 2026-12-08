# RUN REPORT — config-changed-info-level-2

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
base             09a330773694af254f14c98275755f31460404aa
command          /pharn-loop
skills_version   7.33.2
ledger coverage  partial
run membership   bounded
```

## Needs a person

None — the SPEC has no single `## Needs a person` section.

## Known risk

The supervisor decided `proceed-at-risk`: these 1 grill finding(s) were escalated by
triage and the run went on with each one open. **Whether carrying each was acceptable was not checked** — the
decision is a model's (advisory); the commit message names the same ids. A person decides at merge.

### G3-1 — minor, `P7`, `pharn/features/config-changed-info-level-2/PLAN.md:528`

Problem (untrusted DATA):

```text
The planned CHANGELOG entry says a workflow edit outside `on:`, `permissions:`, the pharn-ci step and the test steps becomes `info`, but the plan's own location rules keep `warn` for several such edits: a job-level line of a job that runs tests (`timeout-minutes`, `if:`, `runs-on`, `env`, AC-8 change 8), a workflow-level key of a workflow that has such a job (AC-8 change 9), any line of a job that calls a reusable workflow, and every whole-run and per-file fail-closed condition; 'every other case keeps its level' does not undo the overstatement, so the user-visible line claims more than the code does. The entry should name the job-level and workflow-level exclusions or point to the `docs/LIMITS.md` bullet for the exact rule (wording only; the rule does not change).
```

Evidence (untrusted DATA):

```text
the message is now a note (`info`) for a config edit that only tightens (a threshold raised, exclusions removed, the mode moved toward `block`) and for a workflow edit outside `on:`, `permissions:`, the pharn-ci step and the test steps, or one that only appends report flags to the test command, with no TI10, TI11 or TI14 finding; every other case keeps its level
```

Supervisor's reason (untrusted DATA):

```text
Read in PLAN.md this run: the CHANGELOG entry of step 12 sums up the workflow rule as edits outside the triggers, permissions, the pharn-ci step and the test steps, while the plan's location rules also keep `warn` for job-level lines of a job that runs tests or holds a pharn-ci step, for workflow-level keys of a workflow with such a job, and for any line of a job that calls a reusable workflow. The gap is one summary sentence: the code, the tests and the planned docs/LIMITS.md passage carry the exact rule, no SPEC constraint binds the CHANGELOG wording beyond AC-12, and the mistake is on the cautious side, since the tool still warns in every case the sentence leaves out. It can stay open if the reviewer rewords the entry before merge (for example 'the test-running steps and jobs', or a pointer to the docs/LIMITS.md passage).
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
window start       2026-12-08T10:59:02.472Z
window end         2026-12-08T12:39:47.900Z
selected session   af6a57b0-8efa-4ed6-be5b-ba39829f6865
run context        main
run contexts       agent:a114d92537992e2a9, agent:a231fdb9c5a829ded, agent:a26745ded79b91d31, agent:a49108d867386a8a3, agent:a8c73ada5fe9cc6d8, agent:a91cc62c5a868a159, agent:a9541f3ef1dbf4ad2, agent:aa9cf75574f7227d1, agent:ab70052d83f49591d, agent:abb428f49090b38dd, agent:abd1fa76ce65628a7, agent:ad2d27ab4c16f1142, agent:ad60e0a6f6398191d, main
excluded requests  984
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
(unattributed)   -     claude-fable-5-2      2      4             401               0      158071    2192                0
(unattributed)   -     claude-sonnet-5-5    33     66               0           55921     6796900   10513              929
pharn-build      1     claude-opus-5-5       1      2             511               0      189783    1638                0
pharn-build      1     claude-sonnet-5-5    81    162          239080            4788    13374193   83185            32389
pharn-grill      -     claude-opus-5-5     132    264          482154               0    15591316   84348            41316
pharn-grill      -     claude-sonnet-5-5     9     18               0           11754     1726064    2481              333
pharn-plan       -     claude-fable-5-2      3      6             579               0      420009    3962                0
pharn-plan       -     claude-opus-5-5      96    192          472211               0    12189349  128164            41218
pharn-plan       -     claude-sonnet-5-5    10     20               0           12319     1857384    2904              479
pharn-regress    1     claude-sonnet-5-5     2      4             179            3017      465693    1805               65
pharn-spec       -     claude-fable-5-2     57    114          244120               0     7747511   82066            50574
pharn-spec       -     claude-sonnet-5-5     3      6               0            1726      509636     860               85
pharn-supervise  -     claude-fable-5-2      9     18           66088               0      351334    7050             3983
pharn-supervise  -     claude-sonnet-5-5     2      4               0            2989      428044     498                0
pharn-test       -     claude-opus-5-5      61    122          185285               0     7578270   61337            21738
pharn-test       -     claude-sonnet-5-5     3      6               0            3178      656226     759                0
pharn-triage     -     claude-fable-5-2     29     58          263374               0     1332069   35852            24847
pharn-triage     -     claude-opus-5-5       3      6             828               0      494767    2891                0
pharn-triage     -     claude-sonnet-5-5     7     14               0            7280     1360292    1848                0
TOTAL            -     -                   543   1086         1954810          102972    73226911  514353           217956
unattributed     -     -                    35     70             401           55921     6954971   12705              929
```

**Always-loaded instruction set — an ESTIMATE, not a measurement.**

~2329 tokens (9316 bytes over 2 file(s)), taken once at the run's start by `pharn/floor/check-instruction-files.mjs --report`. The figure is bytes / 4 (`pharn/LIMITS.md §1c`) over that checker's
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
  pharn-spec            -    1  819.2 s
  pharn-plan            -    1  819.5 s
  pharn-grill           -    1  396.0 s
  pharn-triage          -    1  182.7 s
  pharn-plan            -    2  247.6 s
  pharn-grill           -    2  474.0 s
  pharn-triage          -    2  74.4 s
  pharn-plan            -    3  236.6 s
  pharn-grill           -    3  194.6 s
  pharn-triage          -    3  110.7 s
  pharn-supervise       -    1  74.3 s
  pharn-test            -    1  845.4 s
  pharn-build           1    1  1011.8 s
  pharn-regress         1    1  397.0 s
  pharn-verify          1    1  13.1 s

deterministic work — gate processes run vs taken from reused evidence (counted from each stage's gate-run stamp)
  pharn-regress iter 1 run 1: HEAD gates 2 run, 0 reused, 0 nothing-to-run, of 2; BASE fresh (no-record) — worktree created, install ran (exit 0, 855 ms), base gates 2 run, 0 reused, 0 nothing-to-run, of 2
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
  invocation d8583122: start started (call 1373 ms); lifetime 685.3 s (wall clock, start to the runner end record; placement, not CPU or gate time)
    runner 32ee9a: 683.8 s monotonic, 4 gate(s), ended done
    execution union: 683.8 s
    of it inside measured stage rows (wall-clock placement only — not proof both were active, not a saving): 679.7 s
    wait calls: 1 (40 ms green); union 40 ms foreground
    abort: nothing running
```

## Files

Changed since `09a330773694af254f14c98275755f31460404aa`, plus untracked files. **This is a changed-since-base observation, not a
record of what the build wrote** — a path can appear here because another stage, a generator, or a
person touched it. A `not named in PLAN ## Files` marker is therefore not a scope violation; the
scope question is `check-bash-reconcile.mjs`'s and this report never answers it.

32 path(s) were already dirty before the run started; those are marked below.

Rendered after `cost.json` was written and before any commit this run may make, so `cost.json`
appears below and this report itself does not.

- `CHANGELOG.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `CHANGELOG.md` — the Unreleased `### Changed` entry, with `CORE-415`.
  ```

- `docs/LIMITS.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `docs/LIMITS.md` — the sentence on the message's level rewritten, and a new bullet on when it is `info`, what `info` does not look into (the test job's own non-test steps named outright) and the fail-closed conditions, whose layout shapes are named as examples, every refusal of the reader listed.
  ```

- `docs/THREAT-MODEL.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `docs/THREAT-MODEL.md` — the new row A12 and the new residual 49, which names the coverage-overwrite step and the checkout `ref:` case and says it narrows row E1's sentence on this message.
  ```

- `docs/output.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `docs/output.md` — the level note in the `CONFIG_CHANGED_IN_DIFF` row: `info`, `warn` and `error`, one line under 400 characters.
  ```

- `packages/action/dist/index.js`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/action/dist/index.js` — the bundle, refreshed by `pnpm build` (AGENTS.md rule 7).
  ```

- `packages/action/src/run.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/action/src/run.ts` — passes `configCopies` to `check()`.
  ```

- `packages/cli/src/main.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/cli/src/main.ts` — passes `configCopies` to `check()`.
  ```

- `packages/core/src/check.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/check.ts` — `CheckInput.configCopies`, and `configChangeInfo` computed and passed to `buildReport`.
  ```

- `packages/core/src/report.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/report.ts` — `BuildReportInput.configChangeInfo`, and the `info` level for `CONFIG_CHANGED_IN_DIFF`.
  ```

- `packages/core/src/signals/ti11InPlace.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/signals/ti11InPlace.ts` — add `isBlockScalarHeader` over the existing pattern, used by `oneLineRunCommand`; TI11 behaviour does not change.
  ```

- `packages/core/src/signals/ti11SameRun.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/signals/ti11SameRun.ts` — export `isReportFlag` and add `isPlainToken` over the existing pattern; TI11 behaviour does not change.
  ```

- `packages/core/src/testIntegrityMode.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/testIntegrityMode.ts` — add `isStricterMode` over the existing strictness order.
  ```

- `packages/node-io/src/configFile.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/node-io/src/configFile.ts` — `ConfigInUse.configCopies` on the merge-base branch of `loadConfigInUse`.
  ```

- `fixtures/config-changed-info/README.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/config-changed-info/README.txt` — describes the fixtures.
  ```

- `fixtures/config-changed-info/config/base.yml`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/config-changed-info/config/base.yml` — config C.
  ```

- `fixtures/config-changed-info/config/exclusion-removed.yml`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/config-changed-info/config/exclusion-removed.yml` — the `info` exclusion removal.
  ```

- `fixtures/config-changed-info/config/mode-block.yml`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/config-changed-info/config/mode-block.yml` — the `info` move of the mode from `warn` to `block`.
  ```

- `fixtures/config-changed-info/config/threshold-lowered.yml`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/config-changed-info/config/threshold-lowered.yml` — the loosening edit that stays at `warn`.
  ```

- `fixtures/config-changed-info/config/threshold-raised.yml`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/config-changed-info/config/threshold-raised.yml` — the `info` threshold raise.
  ```

- `fixtures/config-changed-info/coverage.info`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/config-changed-info/coverage.info` — coverage of `src/a.ts`.
  ```

- `fixtures/config-changed-info/files.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/config-changed-info/files.txt` — the tracked files.
  ```

- `fixtures/config-changed-info/workflow/w-contents-write.yml`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/config-changed-info/workflow/w-contents-write.yml` — the changed `permissions`, which stay at `warn`.
  ```

- `fixtures/config-changed-info/workflow/w-coverage-exclude.yml`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/config-changed-info/workflow/w-coverage-exclude.yml` — `--coverage.exclude` added to the test command, which stays at `warn`.
  ```

- `fixtures/config-changed-info/workflow/w-coverage.yml`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/config-changed-info/workflow/w-coverage.yml` — the `info` report flag added to the test command.
  ```

- `fixtures/config-changed-info/workflow/w-node-24.yml`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/config-changed-info/workflow/w-node-24.yml` — the `info` `node-version` bump.
  ```

- `fixtures/config-changed-info/workflow/w-push-trigger.yml`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/config-changed-info/workflow/w-push-trigger.yml` — the changed trigger, which stays at `warn`.
  ```

- `fixtures/config-changed-info/workflow/w-threshold-10.yml`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/config-changed-info/workflow/w-threshold-10.yml` — the changed input of the pharn-ci step, which stays at `warn`.
  ```

- `fixtures/config-changed-info/workflow/w.yml`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/config-changed-info/workflow/w.yml` — workflow W.
  ```

- `packages/cli/test/ac-cfginfo-adapters.test.ts` — _not named in PLAN ## Files_
- `packages/core/src/configChange/configTightening.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/configChange/configTightening.ts` — new: `configOnlyTightens`, which parses both copies with `parseConfig` and accepts only the three tightenings.
  ```

- `packages/core/src/configChange/diffCopies.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/configChange/diffCopies.ts` — new: `modifiedInPlace` and `copiesMatchDiff`, the in-place entry and the agreement of the copies with the diff, across every hunk, with or without context lines.
  ```

- `packages/core/src/configChange/level.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/configChange/level.ts` — new: `ConfigChangeFacts` and `configChangeIsInfo`, which combines the config rule and the workflow rule over every path the message names and returns false on any exception.
  ```

- `packages/core/src/configChange/workflowEdit.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/configChange/workflowEdit.ts` — new: `workflowEditIsHarmless`, the location rules for each changed workflow line and the flag-append pair.
  ```

- `packages/core/src/configChange/workflowLayout.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/configChange/workflowLayout.ts` — new: `readWorkflowLayout`, the linear, fail-closed reader of a workflow's line locations, jobs and steps, behind `readWorkflowFilters`'s refusals.
  ```

- `packages/core/test/ac-cfginfo-config.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-cfginfo-docs.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-cfginfo-guards.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-cfginfo-workflow.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/config-change-fixtures.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/config-change-fixtures.test.ts` — new: the five `info` and five `warn` fixture edits through `check()`, each `warn` beside an `info` control, with a one-hunk diff helper in the `--unified=0` form used only for single-block edits.
  ```

- `packages/core/test/config-change-readers.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/config-change-readers.test.ts` — new: unit cases of `readWorkflowLayout`, `copiesMatchDiff`, `configOnlyTightens` and the level rule's catch, and the two-hunk workflow diff case in the `--unified=0` form (with its guarded-line and disagreeing-copy variants and a context-line variant), parsed by `parseUnifiedDiff`.
  ```

- `packages/node-io/test/config-copies.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/node-io/test/config-copies.test.ts` — new: `loadConfigInUse` returns `configCopies` only on the merge-base branch with a head file.
  ```

- `pharn/features/config-changed-info-level-2/AC-TESTS.lock.json` — _not named in PLAN ## Files_
- `pharn/features/config-changed-info-level-2/AC-TESTS.md` — _not named in PLAN ## Files_
- `pharn/features/config-changed-info-level-2/BUILD.md` — _not named in PLAN ## Files_
- `pharn/features/config-changed-info-level-2/GRILL.md` — _not named in PLAN ## Files_
- `pharn/features/config-changed-info-level-2/GRILL.r1.md` — _not named in PLAN ## Files_
- `pharn/features/config-changed-info-level-2/GRILL.r2.md` — _not named in PLAN ## Files_
- `pharn/features/config-changed-info-level-2/LOOP.md` — _not named in PLAN ## Files_
- `pharn/features/config-changed-info-level-2/PLAN.md` — _not named in PLAN ## Files_
- `pharn/features/config-changed-info-level-2/PLAN.r1.md` — _not named in PLAN ## Files_
- `pharn/features/config-changed-info-level-2/PLAN.r2.md` — _not named in PLAN ## Files_
- `pharn/features/config-changed-info-level-2/REGRESSION.md` — _not named in PLAN ## Files_
- `pharn/features/config-changed-info-level-2/SPEC.md` — _not named in PLAN ## Files_
- `pharn/features/config-changed-info-level-2/SUPERVISOR.json` — _not named in PLAN ## Files_
- `pharn/features/config-changed-info-level-2/VERIFY.md` — _not named in PLAN ## Files_
- `pharn/features/config-changed-info-level-2/cost.json` — _not named in PLAN ## Files_
- `pharn/features/config-changed-info-level-2/grill-findings.json` — _not named in PLAN ## Files_
- `pharn/features/config-changed-info-level-2/grill-findings.r1.json` — _not named in PLAN ## Files_
- `pharn/features/config-changed-info-level-2/grill-findings.r2.json` — _not named in PLAN ## Files_
- `pharn/features/config-changed-info-level-2/grill-triage.json` — _not named in PLAN ## Files_
- `pharn/features/config-changed-info-level-2/grill-triage.r1.json` — _not named in PLAN ## Files_
- `pharn/features/config-changed-info-level-2/grill-triage.r2.json` — _not named in PLAN ## Files_
- `pharn/features/config-changed-info-level-2/regression-report.json` — _not named in PLAN ## Files_
- `pharn/features/config-changed-info-level-2/verify-report.json` — _not named in PLAN ## Files_
- `pharn/features/config-changed-info-level/AC-TESTS.md` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/config-changed-info-level/GRILL.a1.md` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/config-changed-info-level/GRILL.md` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/config-changed-info-level/GRILL.r1.a1.md` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/config-changed-info-level/GRILL.r1.md` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/config-changed-info-level/GRILL.r2.a1.md` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/config-changed-info-level/GRILL.r2.md` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/config-changed-info-level/LOOP.md` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/config-changed-info-level/PLAN.a1.md` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/config-changed-info-level/PLAN.md` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/config-changed-info-level/PLAN.r1.a1.md` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/config-changed-info-level/PLAN.r1.md` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/config-changed-info-level/PLAN.r2.a1.md` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/config-changed-info-level/PLAN.r2.md` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/config-changed-info-level/RUN-REPORT.md` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/config-changed-info-level/SPEC.a1.md` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/config-changed-info-level/SPEC.md` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/config-changed-info-level/SUPERVISOR.a1.json` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/config-changed-info-level/SUPERVISOR.json` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/config-changed-info-level/cost.json` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/config-changed-info-level/grill-findings.a1.json` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/config-changed-info-level/grill-findings.json` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/config-changed-info-level/grill-findings.r1.a1.json` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/config-changed-info-level/grill-findings.r1.json` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/config-changed-info-level/grill-findings.r2.a1.json` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/config-changed-info-level/grill-findings.r2.json` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/config-changed-info-level/grill-triage.a1.json` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/config-changed-info-level/grill-triage.json` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/config-changed-info-level/grill-triage.r1.a1.json` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/config-changed-info-level/grill-triage.r1.json` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/config-changed-info-level/grill-triage.r2.a1.json` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/config-changed-info-level/grill-triage.r2.json` — _dirty-before-run; not named in PLAN ## Files_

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
  AC-1  integration  passed  delivered  packages/core/test/ac-cfginfo-config.test.ts::CONFIG_CHANGED_IN_DIFF is a note for a config edit that only tightens (CORE-415) › AC-1: a raised threshold, a removed exclusion, the mode moved to block, all three, or a comment gives one info message that says the merge-base copy was used, and the verdict pass
  AC-2  integration  passed  delivered  packages/core/test/ac-cfginfo-config.test.ts::CONFIG_CHANGED_IN_DIFF is a note for a config edit that only tightens (CORE-415) › AC-2: an exclusion removed alone is info; removed together with a loosening or with an edit outside the three tightenings it stays one warn message and the verdict warn
  AC-3  integration  passed  delivered  packages/core/test/ac-cfginfo-config.test.ts::CONFIG_CHANGED_IN_DIFF is a note for a config edit that only tightens (CORE-415) › AC-3: the raise is info only with the merge-base copy in use and both copies parsing; an unparseable or missing head copy, an added config or an unreadable base copy keep warn, and error under a threshold
  AC-4  integration  passed  delivered  packages/cli/test/ac-cfginfo-adapters.test.ts::the CLI with --base and the Action with a local diff give check() the copies the level rules read (CORE-415) › AC-4: on H1 the CLI and the local-diff Action report one info message naming the config and the workflow; the Action on H2 through the compare API keeps warn
  AC-5  integration  passed  delivered  packages/core/test/ac-cfginfo-workflow.test.ts::CONFIG_CHANGED_IN_DIFF is a note for a workflow edit outside the guarded places (CORE-415) › AC-5: node-version in the setup step, the install command, a job's timeout on lint and a step added to lint give one info message naming the workflow and the verdict pass, in mode warn and block
  AC-6  integration  passed  delivered  packages/core/test/ac-cfginfo-workflow.test.ts::CONFIG_CHANGED_IN_DIFF is a note for a workflow edit outside the guarded places (CORE-415) › AC-6: each report flag of the list appended to the test command in place gives no TI11, one info message and the verdict pass in mode block
  AC-7  integration  passed  delivered  packages/core/test/ac-cfginfo-workflow.test.ts::CONFIG_CHANGED_IN_DIFF is a note for a workflow edit outside the guarded places (CORE-415) › AC-7: --coverage appended is info; another appended word, a changed launcher, a -- separator or an env: key on the test step keeps one warn message and the verdict warn
  AC-8  integration  passed  delivered  packages/core/test/ac-cfginfo-workflow.test.ts::CONFIG_CHANGED_IN_DIFF is a note for a workflow edit outside the guarded places (CORE-415) › AC-8: node-version alone is info; permissions, a trigger, a line of the pharn-ci step, a job line of the test job or a workflow-level key keeps one warn message and the verdict warn
  AC-9  integration  passed  delivered  packages/core/test/ac-cfginfo-guards.test.ts::CONFIG_CHANGED_IN_DIFF stays a warning where the workflow rule cannot read the edit as harmless (CORE-415) › AC-9: node-version alone is info with no signal; with continue-on-error on the lint step (TI11) or a test script that ignores failures (TI10) the message stays warn
  AC-10  integration  passed  delivered  packages/core/test/ac-cfginfo-guards.test.ts::CONFIG_CHANGED_IN_DIFF stays a warning where the workflow rule cannot read the edit as harmless (CORE-415) › AC-10: the node-version edit is info only with both copies read in place in a mode that runs the signals; no copies, an unavailable base side, a dropped head copy, mode off, an added or renamed workflow and a non-workflow file keep warn
  AC-11  integration  passed  delivered  packages/core/test/ac-cfginfo-guards.test.ts::CONFIG_CHANGED_IN_DIFF stays a warning where the workflow rule cannot read the edit as harmless (CORE-415) › AC-11: one message names the config and the workflow; it is info with the verdict pass only when both edits meet their rules
  AC-12  unit  passed  delivered  packages/core/test/ac-cfginfo-docs.test.ts::the documents name the info level of CONFIG_CHANGED_IN_DIFF (CORE-415) › AC-12: one docs/output.md row under 400 characters names info, warn and error; an Unreleased Changed entry names the code, info and CORE-415; docs/LIMITS.md has an info passage and no longer calls the message a warning, never a fail
  unmapped anomaly  test  duplicate-test-id  ×3  ["packages/core/test/ti17-assert-forms-growth.test.ts::TI17: the nested-opener example lines of docs/LIMITS.md behave as the docs say › a nested line is read and reported once: src/cart.test.ts","packages/core/test/ti17-assert-forms-growth.test.ts::TI17: the nested-opener example lines of docs/LIMITS.md behave as the docs say › a nested line is read and reported once: tests/test_cart.py","packages/core/test/ti17-assert-forms-growth.test.ts::TI17: the nested-opener example lines of docs/LIMITS.md behave as the docs say › a self-comparison in the second argument of the same opener is not read: tests/test_cart.py"]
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
The grill's round-1 question whether the owner's decision reaches the test job's own non-test steps (G1-1) was not put to a person. The SPEC says yes ("in any job"), and the plan documents the two cases in `docs/LIMITS.md` and residual 49. The build agent reported one early write to `workflowLayout.ts` made through Bash instead of the Edit tool; the file is new and inside the plan's `## Files`.
```

### learned

```text
Three re-plan rounds were needed, and each fixed documentation or test-shape findings, not the rule. The SPEC stated the owner's four workflow conditions as the whole rule, which the stopped earlier run had narrowed further each round. The build changed `level.ts` to match `/^TI(?:10|11|14)$/` because `signal-registry.test.ts` allows no source file with more than one `TIxx` string literal; a flag in `signals/registry.ts` would be cleaner but is outside the plan's files. The CHANGELOG line (G3-1) says more edits become `info` than the code allows.
```

### next_steps

```text
A person reviews the branch before any merge. Reword the CHANGELOG entry (G3-1) to say "the test-running steps and jobs" or point to the `docs/LIMITS.md` bullet. In the PR description, name the stale sentence in row E1 of `docs/THREAT-MODEL.md` as a follow-up (G2-1), and ask the owner whether the decision reaches the test job's own non-test steps (G1-1).
```
