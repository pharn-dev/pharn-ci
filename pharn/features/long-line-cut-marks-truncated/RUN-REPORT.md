# RUN REPORT — long-line-cut-marks-truncated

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
base             33ebb9d574a3bd368042af90bc2daeae82264df2
command          /pharn-loop
skills_version   7.26.2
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
window start       2026-11-29T14:47:09.551Z
window end         2026-11-29T16:16:26.293Z
selected session   ca523aff-55a8-4137-9c20-3d9c70be77ee
run context        main
run contexts       agent:a27b8af2a4ca73fe1, agent:a316cecaeba744e3b, agent:a394f65ccf1ad7983, agent:a678da8ebc14fc927, agent:a7c3071a8bba4ec94, agent:ab37da08e5f3f14ee, agent:ab48818a29f13311a, agent:ac5acb531c2328582, agent:ad16abd115566b636, main
excluded requests  17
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
(unattributed)  -     claude-opus-5-5       1      2             484               0       86217    1581                0
(unattributed)  -     claude-sonnet-5-5    34     70             816           54459     6142834    8300              261
pharn-build     1     claude-opus-5-5       1      2             195               0      114188    1711                0
pharn-build     1     claude-sonnet-5-5    76    152          145677            3962     8072996   42154             4211
pharn-grill     -     claude-opus-5-5      71    142          288893               0     6605143   47481            21437
pharn-grill     -     claude-sonnet-5-5     4      8               0            4221      731791     827                0
pharn-plan      -     claude-opus-5-5      71    142          235207               0     5828336   67548            21934
pharn-plan      -     claude-sonnet-5-5     4      8               0            1650      717339     788                0
pharn-regress   1     claude-sonnet-5-5     1      2             185               0      150062    1391                0
pharn-spec      -     claude-opus-5-5      47     94          126937               0     3646737   34554            20128
pharn-spec      -     claude-sonnet-5-5     2      4               0            2614      338778    2216              148
pharn-test      -     claude-opus-5-5      48     96          109803               0     3867828   25039             5614
pharn-test      -     claude-sonnet-5-5     3      6               0            1015      589939     558                0
pharn-triage    -     claude-opus-5-5       2      4             648               0      297464    2105                0
pharn-triage    -     claude-sonnet-5-5    21     42           90815            5830     1271303    6541             1446
TOTAL           -     -                   386    774          999660           73751    38460955  242794            75179
unattributed    -     -                    35     72            1300           54459     6229051    9881              261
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
  pharn-spec            -    1  480.8 s
  pharn-plan            -    1  542.6 s
  pharn-grill           -    1  325.6 s
  pharn-triage          -    1  55.0 s
  pharn-plan            -    2  402.6 s
  pharn-grill           -    2  386.9 s
  pharn-triage          -    2  45.6 s
  pharn-test            -    1  857.9 s
  pharn-build           1    1  1589.0 s
  pharn-regress         1    1  471.2 s
  pharn-verify          1    1  20.5 s

deterministic work — gate processes run vs taken from reused evidence (counted from each stage's gate-run stamp)
  pharn-regress iter 1 run 1: HEAD gates 2 run, 0 reused, 0 nothing-to-run, of 2; BASE from the entry gates (no worktree, no install, 0 base gate processes; 2 results from this run's entry check)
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
  invocation 2d286e47: start started (call 1048 ms); lifetime 559.3 s (wall clock, start to the runner end record; placement, not CPU or gate time)
    runner bb1204: 558.2 s monotonic, 4 gate(s), ended done
    execution union: 558.2 s
    of it inside measured stage rows (wall-clock placement only — not proof both were active, not a saving): 542.9 s
    wait calls: 1 (644 ms green); union 643 ms foreground
    abort: nothing running
```

## Files

Changed since `33ebb9d574a3bd368042af90bc2daeae82264df2`, plus untracked files. **This is a changed-since-base observation, not a
record of what the build wrote** — a path can appear here because another stage, a generator, or a
person touched it. A `not named in PLAN ## Files` marker is therefore not a scope violation; the
scope question is `check-bash-reconcile.mjs`'s and this report never answers it.

The tree was clean before the run, so no path below is marked `dirty-before-run`.

Rendered after `cost.json` was written and before any commit this run may make, so `cost.json`
appears below and this report itself does not.

- `CHANGELOG.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `CHANGELOG.md` — one line under `## [Unreleased]` / `### Changed`
  ```

- `docs/LIMITS.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `docs/LIMITS.md` — section 8 `The diff.` item, `What TI14 misses`, and the sentences that state the old behaviour
  ```

- `docs/checks/test-integrity.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `docs/checks/test-integrity.md` — the 5000-changed-lines sentence also names the long-line cut
  ```

- `docs/output.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `docs/output.md` — the `TEST_INTEGRITY_TEXT_TRUNCATED` row
  ```

- `packages/action/dist/index.js`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/action/dist/index.js` — rebuilt with `pnpm build` (AGENTS.md rule 7)
  ```

- `packages/action/src/run.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/action/src/run.ts` — pass `baseConfigExclude` into `check()`
  ```

- `packages/cli/src/main.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/cli/src/main.ts` — pass `baseConfigExclude` into `check()`
  ```

- `packages/core/src/check.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/check.ts` — compute `textLineCutFiles`; add `CheckInput.baseConfigExclude`; pass `copies` to TI14
  ```

- `packages/core/src/diff/unified.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/diff/unified.ts` — mark `textLineCut` when a kept line's part past 400 characters holds a non-whitespace character
  ```

- `packages/core/src/report.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/report.ts` — the long-line text of `TEST_INTEGRITY_TEXT_TRUNCATED`; the `textLineCutFiles` input
  ```

- `packages/core/src/signals/signalFiles.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/signals/signalFiles.ts` — name long-line-cut files in `textCutSignalFiles`; add `lineCutSignalFiles`
  ```

- `packages/core/src/signals/ti01.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/signals/ti01.ts` — a deleted test file cut at a long line counts as cut code
  ```

- `packages/core/src/signals/ti14.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/signals/ti14.ts` — compare the base and head `coverage.exclude` lists when both are given
  ```

- `packages/node-io/src/configFile.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/node-io/src/configFile.ts` — `loadConfigInUse` returns `baseConfigExclude` for a merge-base or added config
  ```

- `packages/action/test/ac-long-line-cut-action.test.ts` — _not named in PLAN ## Files_
- `packages/cli/test/ac-long-line-cut-cli.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-long-line-cut-docs.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-long-line-cut.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/diff-long-line-cut.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/diff-long-line-cut.test.ts` — new: the parser mark, the two cut-file lists, and TI01 on a deleted test file cut at a long line (G1-3)
  ```

- `packages/core/test/ti14-exclude-copies.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/ti14-exclude-copies.test.ts` — new: TI14's comparison of the two config copies
  ```

- `packages/node-io/test/config-base-exclude.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/node-io/test/config-base-exclude.test.ts` — new: `loadConfigInUse`'s `baseConfigExclude`
  ```

- `pharn/features/long-line-cut-marks-truncated/AC-TESTS.lock.json` — _not named in PLAN ## Files_
- `pharn/features/long-line-cut-marks-truncated/AC-TESTS.md` — _not named in PLAN ## Files_
- `pharn/features/long-line-cut-marks-truncated/BUILD.md` — _not named in PLAN ## Files_
- `pharn/features/long-line-cut-marks-truncated/GRILL.md` — _not named in PLAN ## Files_
- `pharn/features/long-line-cut-marks-truncated/GRILL.r1.md` — _not named in PLAN ## Files_
- `pharn/features/long-line-cut-marks-truncated/LOOP.md` — _not named in PLAN ## Files_
- `pharn/features/long-line-cut-marks-truncated/PLAN.md` — _not named in PLAN ## Files_
- `pharn/features/long-line-cut-marks-truncated/PLAN.r1.md` — _not named in PLAN ## Files_
- `pharn/features/long-line-cut-marks-truncated/REGRESSION.md` — _not named in PLAN ## Files_
- `pharn/features/long-line-cut-marks-truncated/SPEC.md` — _not named in PLAN ## Files_
- `pharn/features/long-line-cut-marks-truncated/VERIFY.md` — _not named in PLAN ## Files_
- `pharn/features/long-line-cut-marks-truncated/cost.json` — _not named in PLAN ## Files_
- `pharn/features/long-line-cut-marks-truncated/grill-findings.json` — _not named in PLAN ## Files_
- `pharn/features/long-line-cut-marks-truncated/grill-findings.r1.json` — _not named in PLAN ## Files_
- `pharn/features/long-line-cut-marks-truncated/grill-triage.json` — _not named in PLAN ## Files_
- `pharn/features/long-line-cut-marks-truncated/grill-triage.r1.json` — _not named in PLAN ## Files_
- `pharn/features/long-line-cut-marks-truncated/regression-report.json` — _not named in PLAN ## Files_
- `pharn/features/long-line-cut-marks-truncated/verify-report.json` — _not named in PLAN ## Files_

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
  AC-1  unit  passed  delivered  packages/core/test/ac-long-line-cut.test.ts::CORE-406: a changed line cut at 400 characters marks the file as cut › AC-1: a modified .github/workflows/ci.yml with one added line padded past 400 characters gives one error naming it, and the verdict is fail | packages/core/test/ac-long-line-cut.test.ts::CORE-406: a changed line cut at 400 characters marks the file as cut › AC-1: a modified package.json with one added line padded past 400 characters gives one error naming it, and the verdict is fail | packages/core/test/ac-long-line-cut.test.ts::CORE-406: a changed line cut at 400 characters marks the file as cut › AC-1: a modified pkg/math_test.go with one added line padded past 400 characters gives one error naming it, and the verdict is fail | packages/core/test/ac-long-line-cut.test.ts::CORE-406: a changed line cut at 400 characters marks the file as cut › AC-1: a modified pyproject.toml with one added line padded past 400 characters gives one error naming it, and the verdict is fail | packages/core/test/ac-long-line-cut.test.ts::CORE-406: a changed line cut at 400 characters marks the file as cut › AC-1: a modified src/app.ts with one added line padded past 400 characters gives one error naming it, and the verdict is fail | packages/core/test/ac-long-line-cut.test.ts::CORE-406: a changed line cut at 400 characters marks the file as cut › AC-1: a modified src/focus.test.ts with one added line padded past 400 characters gives one error naming it, and the verdict is fail
  AC-2  unit  passed  delivered  packages/core/test/ac-long-line-cut.test.ts::CORE-406: a changed line cut at 400 characters marks the file as cut › AC-2: a padded test file is named; a long line in a file no signal reads and a whitespace-only tail are not
  AC-3  unit  passed  delivered  packages/core/test/ac-long-line-cut.test.ts::CORE-406: a changed line cut at 400 characters marks the file as cut › AC-3: in mode warn the message names the padded test file at level warn, and the verdict is not fail
  AC-4  unit  passed  delivered  packages/core/test/ac-long-line-cut.test.ts::CORE-406: a changed line cut at 400 characters marks the file as cut › AC-4: a minified 600-character line in a test file is an error in mode block, and the accept label lowers it to warn
  AC-5  unit  passed  delivered  packages/core/test/ac-long-line-cut.test.ts::CORE-406: a changed line cut at 400 characters marks the file as cut › AC-5: the message for a file cut at a long line says test integrity reads the first 400 characters
  AC-6  integration  passed  delivered  packages/cli/test/ac-long-line-cut-cli.test.ts::CORE-406: a long-line cut through the CLI and the Action over a real repository › AC-6: a one-line exclusion list whose "**" sits past character 400 gives one TI14 for .pharn/ci.yml in the CLI and the Action
  AC-7  integration  passed  delivered  packages/cli/test/ac-long-line-cut-cli.test.ts::CORE-406: a long-line cut through the CLI and the Action over a real repository › AC-7: three files padded past character 400 make the CLI exit 1 with one error naming all three
  AC-8  integration  passed  delivered  packages/action/test/ac-long-line-cut-action.test.ts::action: a long-line cut in mode block fails the step › AC-8: three files padded past character 400, no accept label: the step fails and one error names all three
  AC-9  unit  passed  delivered  packages/core/test/ac-long-line-cut-docs.test.ts::CORE-406: the docs say a file cut at a long line is named, and how TI14 finds an added exclusion › AC-9: LIMITS.md section 8, What TI14 misses and the output.md row state the long-line cut and the comparison of the two copies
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
Whether reusing `textTruncated` for the long-line cut was possible: it breaks `ac-ti01-diff-caps`, so a separate `DiffFile.textLineCut` flag was added and `textCutSignalFiles` reads both. Whether TI08, TI16, TI17 and the Go line pass need a LIMITS entry: they read kept diff lines of files the message already names, so each gets a padded fixture instead.
```

### learned

```text
A cut counts only when the part past character 400 holds a character other than space, tab or CR (decision of the SPEC stage). TI14 now compares the merge-base and head `coverage.exclude` lists through the new optional `CheckInput.baseConfigExclude`. Existing tests and fixtures with padded lines now gain a `TEST_INTEGRITY_TEXT_TRUNCATED` error without failing. The frozen-corpus count of added lines over 400 characters in signal-read files is still owed for the PR description.
```

### next_steps

```text
Create branch `claude/core-406-<slug>`, run `pnpm build`, `pnpm lint`, `pnpm test`, open the PR, watch the six required checks, then count the corpus and name the intended output changes in the PR body.
```
