# RUN REPORT — ti-coverage-flag-narrowing-4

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
base             6062fe4d02ad18d5273350478d473a7e21404c0e
command          /pharn-loop
skills_version   7.33.2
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
window start       2026-12-06T16:20:38.058Z
window end         2026-12-06T17:28:56.358Z
selected session   310fa325-480a-4c95-94a2-77a9a08999a7
run context        main
run contexts       agent:a4be7598a7431bf62, agent:a7f9d6f4637102b0d, agent:acfaae00e0cf2ca5d, agent:ae3ce090f5798028a, agent:ae40e56a9f8775aac, agent:af150370539dc2bb4, main
excluded requests  572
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
(unattributed)  -     claude-fable-5-2      1      2             206               0       93132    1150                0
(unattributed)  -     claude-opus-5-5       1      2             206               0      187236    1214                0
(unattributed)  -     claude-sonnet-5-5    23     46               0           32063     4370499    7159              334
pharn-build     1     claude-opus-5-5       1      2             202               0      141065    1509                0
pharn-build     1     claude-sonnet-5-5    51    102          154524            4576     6095837   43586            12985
pharn-grill     -     claude-opus-5-5      42     84          182944               0     5730781   36590            23149
pharn-grill     -     claude-sonnet-5-5     3      6               0            3685      536419     735               24
pharn-plan      -     claude-fable-5-2      1      2             206               0      301155    1788                0
pharn-plan      -     claude-opus-5-5      60    120          252485               0     8904231   86942            52460
pharn-plan      -     claude-sonnet-5-5     4      8               0            5159      695191    1169              230
pharn-regress   1     claude-sonnet-5-5     3      8            1199            2462      505242    2223               33
pharn-spec      -     claude-fable-5-2     56    112          301155               0     9426854  117374            71138
pharn-spec      -     claude-sonnet-5-5     3      6               0            2383      510606    1711              523
pharn-test      -     claude-opus-5-5      35     70          136567               0     3478071   35223            10638
pharn-test      -     claude-sonnet-5-5     2      4               0            3027      377207     547               40
pharn-triage    -     claude-fable-5-2     13     26           93132               0      703683   12578             7500
pharn-triage    -     claude-sonnet-5-5     2      4               0            3063      368544     544                0
TOTAL           -     -                   301    604         1122826           56418    42425753  352042           179054
unattributed    -     -                    25     50             412           32063     4650867    9523              334
```

**Always-loaded instruction set — an ESTIMATE, not a measurement.**

~2300 tokens (9198 bytes over 2 file(s)), taken once at the run's start by `pharn/floor/check-instruction-files.mjs --report`. The figure is bytes / 4 (`pharn/LIMITS.md §1c`) over that checker's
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
  pharn-spec            -    1  1119.8 s
  pharn-plan            -    1  905.3 s
  pharn-grill           -    1  408.6 s
  pharn-triage          -    1  133.9 s
  pharn-test            -    1  372.9 s
  pharn-build           1    1  610.0 s
  pharn-regress         1    1  387.4 s
  pharn-verify          1    1  31.9 s

deterministic work — gate processes run vs taken from reused evidence (counted from each stage's gate-run stamp)
  pharn-regress iter 1 run 1: HEAD gates 2 run, 0 reused, 0 nothing-to-run, of 2; BASE fresh (no-record) — worktree created, install ran (exit 0, 773 ms), base gates 2 run, 0 reused, 0 nothing-to-run, of 2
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
  invocation ad1dc155: start started (call 2596 ms); lifetime 678.1 s (wall clock, start to the runner end record; placement, not CPU or gate time)
    runner 76881f: 675.5 s monotonic, 4 gate(s), ended done
    execution union: 675.5 s
    of it inside measured stage rows (wall-clock placement only — not proof both were active, not a saving): 670.7 s
    wait calls: 1 (40 ms green); union 40 ms foreground
    abort: nothing running
```

## Files

Changed since `6062fe4d02ad18d5273350478d473a7e21404c0e`, plus untracked files. **This is a changed-since-base observation, not a
record of what the build wrote** — a path can appear here because another stage, a generator, or a
person touched it. A `not named in PLAN ## Files` marker is therefore not a scope violation; the
scope question is `check-bash-reconcile.mjs`'s and this report never answers it.

28 path(s) were already dirty before the run started; those are marked below.

Rendered after `cost.json` was written and before any commit this run may make, so `cost.json`
appears below and this report itself does not.

- `CHANGELOG.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `CHANGELOG.md` — one bullet under `## [Unreleased]` / `### Changed`
  ```

- `docs/LIMITS.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `docs/LIMITS.md` — "No coverable changes passes", What TI09 misses, What TI10 misses, What TI11 misses (the "Report flags added" bullet rewritten in place)
  ```

- `docs/checks/test-integrity.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `docs/checks/test-integrity.md` — the TI11 row rewritten in place
  ```

- `docs/coverage.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `docs/coverage.md` — one paragraph: TI10 and TI11 report a coverage scope narrowed by a command-line flag
  ```

- `docs/output.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `docs/output.md` — the `TEST_INTEGRITY_TI10` and `TEST_INTEGRITY_TI11` rows name a narrowed coverage scope flag
  ```

- `packages/action/dist/index.js`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/action/dist/index.js` — rebuilt with `pnpm build`
  ```

- `packages/action/test/ac-accept-signoff-regression.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/action/test/ac-accept-signoff-regression.test.ts` — the nine new fixture names appended to `ADDED_AFTER_BASE`; nothing else
  ```

- `packages/core/src/signals/scriptPositionals.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/signals/scriptPositionals.ts` — `commandsOf` exported, and `--cov` taken from `coverageFlags.ts`; the positional reading unchanged
  ```

- `packages/core/src/signals/ti10.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/signals/ti10.ts` — the `coverage-narrowed` kind and sentence, in both comparisons, with the 16-reading bound on the fallback
  ```

- `packages/core/src/signals/ti11.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/signals/ti11.ts` — `REPORT_FLAGS` built from the module, the workflow coverage sentence, `classify`, the per-file pass and the warn gate
  ```

- `packages/core/test/ac-ti0205-regression.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/ac-ti0205-regression.test.ts` — the nine new fixture names appended to `CORE621_ADDED`; nothing else
  ```

- `packages/core/test/ac-ti06-ti12-unchanged.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/ac-ti06-ti12-unchanged.test.ts` — the nine new fixture names appended to `CORE621_ADDED`; nothing else
  ```

- `fixtures/test-integrity/TI10/block-collect-coverage-from-added.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI10/block-collect-coverage-from-added.diff` — new fixture (AC-2)
  ```

- `fixtures/test-integrity/TI10/block-coverage-include-added.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI10/block-coverage-include-added.diff` — new fixture (AC-1)
  ```

- `fixtures/test-integrity/TI10/pass-coverage-first-adoption.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI10/pass-coverage-first-adoption.diff` — new fixture (AC-7)
  ```

- `fixtures/test-integrity/TI10/pass-coverage-flags-kept.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI10/pass-coverage-flags-kept.diff` — new fixture (AC-7)
  ```

- `fixtures/test-integrity/TI10/pass-coverage-include-widened.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI10/pass-coverage-include-widened.diff` — new fixture (AC-7)
  ```

- `fixtures/test-integrity/TI11/block-cov-source-narrowed.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/block-cov-source-narrowed.diff` — new fixture (AC-11)
  ```

- `fixtures/test-integrity/TI11/block-coverage-include-narrowed.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/block-coverage-include-narrowed.diff` — new fixture (AC-11)
  ```

- `fixtures/test-integrity/TI11/pass-coverage-flags-reordered.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/pass-coverage-flags-reordered.diff` — new fixture (AC-13)
  ```

- `fixtures/test-integrity/TI11/pass-coverage-include-widened.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/pass-coverage-include-widened.diff` — new fixture (AC-13)
  ```

- `packages/core/src/signals/coverageFlags.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/signals/coverageFlags.ts` — new: the coverage switch and scope flag names written once, `coverageWordOf`, `isPlainValue`
  ```

- `packages/core/src/signals/coverageScope.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/signals/coverageScope.ts` — new: `CoverageScope`, `emptyScope`, `addCoverageWord`, `narrowsScope`, `switchesOff`, `sameFamilies`, `carriesCoverage`
  ```

- `packages/core/src/signals/ti10Coverage.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/signals/ti10Coverage.ts` — new: `scriptCoverage` (TI10's reading of a script value) and `scriptCoverageNarrowed`
  ```

- `packages/core/src/signals/ti11Coverage.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/signals/ti11Coverage.ts` — new: `workflowCoverage` (TI11's certain reading of a key and its stripped key)
  ```

- `packages/core/test/ac-cfn4-docs.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-cfn4-growth.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-cfn4-ti10-kept.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-cfn4-ti10-narrowed.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-cfn4-ti11.test.ts` — _not named in PLAN ## Files_
- `pharn/features/ti-coverage-flag-narrowing-2/LOOP.md` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/ti-coverage-flag-narrowing-2/RUN-REPORT.md` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/ti-coverage-flag-narrowing-2/SPEC.md` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/ti-coverage-flag-narrowing-2/cost.json` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/ti-coverage-flag-narrowing-3/AC-TESTS.md` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/ti-coverage-flag-narrowing-3/GRILL.r1.md` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/ti-coverage-flag-narrowing-3/GRILL.r2.md` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/ti-coverage-flag-narrowing-3/LOOP.md` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/ti-coverage-flag-narrowing-3/PLAN.md` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/ti-coverage-flag-narrowing-3/PLAN.r1.md` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/ti-coverage-flag-narrowing-3/PLAN.r2.md` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/ti-coverage-flag-narrowing-3/RUN-REPORT.md` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/ti-coverage-flag-narrowing-3/SPEC.md` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/ti-coverage-flag-narrowing-3/cost.json` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/ti-coverage-flag-narrowing-3/grill-findings.r1.json` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/ti-coverage-flag-narrowing-3/grill-findings.r2.json` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/ti-coverage-flag-narrowing-3/grill-triage.r1.json` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/ti-coverage-flag-narrowing-3/grill-triage.r2.json` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/ti-coverage-flag-narrowing-4/AC-TESTS.lock.json` — _not named in PLAN ## Files_
- `pharn/features/ti-coverage-flag-narrowing-4/AC-TESTS.md` — _not named in PLAN ## Files_
- `pharn/features/ti-coverage-flag-narrowing-4/BUILD.md` — _not named in PLAN ## Files_
- `pharn/features/ti-coverage-flag-narrowing-4/GRILL.md` — _not named in PLAN ## Files_
- `pharn/features/ti-coverage-flag-narrowing-4/LOOP.md` — _not named in PLAN ## Files_
- `pharn/features/ti-coverage-flag-narrowing-4/PLAN.md` — _not named in PLAN ## Files_
- `pharn/features/ti-coverage-flag-narrowing-4/REGRESSION.md` — _not named in PLAN ## Files_
- `pharn/features/ti-coverage-flag-narrowing-4/SPEC.md` — _not named in PLAN ## Files_
- `pharn/features/ti-coverage-flag-narrowing-4/VERIFY.md` — _not named in PLAN ## Files_
- `pharn/features/ti-coverage-flag-narrowing-4/cost.json` — _not named in PLAN ## Files_
- `pharn/features/ti-coverage-flag-narrowing-4/grill-findings.json` — _not named in PLAN ## Files_
- `pharn/features/ti-coverage-flag-narrowing-4/grill-triage.json` — _not named in PLAN ## Files_
- `pharn/features/ti-coverage-flag-narrowing-4/regression-report.json` — _not named in PLAN ## Files_
- `pharn/features/ti-coverage-flag-narrowing-4/verify-report.json` — _not named in PLAN ## Files_
- `pharn/features/ti-coverage-flag-narrowing/AC-TESTS.md` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/ti-coverage-flag-narrowing/GRILL.md` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/ti-coverage-flag-narrowing/LOOP.md` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/ti-coverage-flag-narrowing/PLAN.md` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/ti-coverage-flag-narrowing/RUN-REPORT.md` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/ti-coverage-flag-narrowing/SPEC.md` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/ti-coverage-flag-narrowing/SUPERVISOR.json` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/ti-coverage-flag-narrowing/cost.json` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/ti-coverage-flag-narrowing/grill-findings.json` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/ti-coverage-flag-narrowing/grill-triage.json` — _dirty-before-run; not named in PLAN ## Files_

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
  AC-1  integration  passed  delivered  packages/core/test/ac-cfn4-ti10-narrowed.test.ts::TI10: a test script whose coverage flags narrow the scope (N1.11) › AC-1: an include flag added to a script that carried --coverage gives one TI10 at the mode's level, and a changed file the report does not track still passes as NO_COVERABLE_CHANGES
  AC-2  integration  passed  delivered  packages/core/test/ac-cfn4-ti10-narrowed.test.ts::TI10: a test script whose coverage flags narrow the scope (N1.11) › AC-2: a --collectCoverageFrom flag added to a script that carried jest --coverage gives one block TI10
  AC-3  integration  passed  delivered  packages/core/test/ac-cfn4-ti10-narrowed.test.ts::TI10: a test script whose coverage flags narrow the scope (N1.11) › AC-3: an include value replaced, dropped from a set or added where the base had none gives one block TI10
  AC-4  integration  passed  delivered  packages/core/test/ac-cfn4-ti10-narrowed.test.ts::TI10: a test script whose coverage flags narrow the scope (N1.11) › AC-4: an exclude value or an all-off word the base lacked gives one block TI10
  AC-5  integration  passed  delivered  packages/core/test/ac-cfn4-ti10-narrowed.test.ts::TI10: a test script whose coverage flags narrow the scope (N1.11) › AC-5: a narrowed --cov source and a --cov-config added, changed, removed or reordered give one block TI10
  AC-6  integration  passed  delivered  packages/core/test/ac-cfn4-ti10-narrowed.test.ts::TI10: a test script whose coverage flags narrow the scope (N1.11) › AC-6: a script that no longer switches coverage on gives one block TI10
  AC-7  integration  passed  delivered  packages/core/test/ac-cfn4-ti10-kept.test.ts::TI10: a widened, kept or first-adopted coverage scope is not a narrowed one (N1.11) › AC-7: the widened, flags-kept and first-adoption fixtures give no TI10, and the widened change the other way round gives one
  AC-8  integration  passed  delivered  packages/core/test/ac-cfn4-ti10-kept.test.ts::TI10: a widened, kept or first-adopted coverage scope is not a narrowed one (N1.11) › AC-8: a removed exclude, include or all-off word, a reordered set, an added --cov value, a bare --cov, a first adoption, an empty value and a new key give no TI10; a bare --cov narrowed to a value gives one
  AC-9  integration  passed  delivered  packages/core/test/ac-cfn4-ti10-kept.test.ts::TI10: a widened, kept or first-adopted coverage scope is not a narrowed one (N1.11) › AC-9: an include value that is not plain gives one TI10; a * in the flag's own word, quoted or not, and an unchanged unknown value give none
  AC-10  integration  passed  delivered  packages/core/test/ac-cfn4-ti10-kept.test.ts::TI10: a widened, kept or first-adopted coverage scope is not a narrowed one (N1.11) › AC-10: with both package.json texts in the test sources, a reflowed scripts object gives one TI10 at the head line of the narrowed test script and none at test:cov
  AC-11  integration  passed  delivered  packages/core/test/ac-cfn4-ti11.test.ts::TI11: a narrowed coverage scope on a workflow test command (N1.11) › AC-11: the two narrowed fixtures give one TI11 with the workflow coverage sentence at the removed step's line, at the mode's level, and none in mode off
  AC-12  integration  passed  delivered  packages/core/test/ac-cfn4-ti11.test.ts::TI11: a narrowed coverage scope on a workflow test command (N1.11) › AC-12: a narrowed include, exclude, all-off word, --cov source or --cov-config on a command read with certainty gives one block TI11 with the workflow coverage sentence
  AC-13  integration  passed  delivered  packages/core/test/ac-cfn4-ti11.test.ts::TI11: a narrowed coverage scope on a workflow test command (N1.11) › AC-13: a widened, reordered or removed scope flag, a bare --cov and the report flags today's rule keeps give no TI11 in either mode
  AC-14  integration  passed  delivered  packages/core/test/ac-cfn4-ti11.test.ts::TI11: a narrowed coverage scope on a workflow test command (N1.11) › AC-14: a command not read with certainty, a switch dropped or a first adoption keeps the removed-step signal at the mode's level; a * in the include flag's own word is a widening
  AC-15  integration  passed  delivered  packages/core/test/ac-cfn4-growth.test.ts::the coverage-flag readers stay linear (N1.11) › AC-15: n narrowed pytest --cov steps give one block TI11 at line 10 with the workflow coverage sentence, no truncation, and grow linearly
  AC-16  integration  passed  delivered  packages/core/test/ac-cfn4-growth.test.ts::the coverage-flag readers stay linear (N1.11) › AC-16: n narrowed test script lines on the diff-line fallback give 20 block TI10 signals with the script coverage sentence, no truncation, and grow linearly
  AC-17  unit  passed  delivered  packages/core/test/ac-cfn4-docs.test.ts::the docs name the coverage flags TI10 and TI11 read (N1.11) › AC-17: docs/LIMITS.md says what TI10 and TI11 read of the coverage flags, what they miss, and that diff coverage still does not count an absent file
  AC-18  unit  passed  delivered  packages/core/test/ac-cfn4-docs.test.ts::the docs name the coverage flags TI10 and TI11 read (N1.11) › AC-18: docs/coverage.md, the TI10 and TI11 code rows, the TI11 signal row and the CHANGELOG name a narrowed coverage scope flag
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
The build stage reported two process lapses (quoted as DATA, from BUILD.md): an edit to `packages/core/src/signals/scriptPositionals.ts` made through a Python one-liner in Bash instead of an Edit call, and a scratch file `pharn/.run/full-out.txt` written with a shell redirect. Verify's reconcile gate raised no escape for either. The triage read G1-4 (the TI10 reader must not reuse the trimming `unquote` in `yamlLines.ts`) as a review item, not a plan change.
```

### learned

```text
Run 4 converged in one iteration on top of `packageManagerFlags.ts` and `ti11Keys.ts` from #314, with new modules `coverageFlags.ts`, `coverageScope.ts`, `ti10Coverage.ts` and `ti11Coverage.ts`. Earlier runs stopped at S16 and twice at S14 (load-induced timeouts); this run's entry gates measured green at low load. Open advisory points from the grill and triage, for the PR: THREAT-MODEL residual 14 is not updated (the SPEC's non-goal), `.agents/skills/pharn-ci-explain` is stale for the TI11 entry (belongs in pharn-dev/skills), and a kept step that runs named test files now gets the named-files warn where it got a removed-step block before.
```

### next_steps

```text
Review the branch, check that `ti10Coverage.ts` does not use the trimming `unquote`, then rebase onto origin/main, run `pnpm build`, run both corpus runs and review every new-rule block row as a true or false positive before opening the pull request.
```
