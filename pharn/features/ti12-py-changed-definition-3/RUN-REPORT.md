# RUN REPORT — ti12-py-changed-definition-3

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
base             2af2e4058529a3a0a5310bbbd48dac31d523d90f
command          /pharn-loop
skills_version   7.33.2
ledger coverage  partial
run membership   bounded
```

## Needs a person

Copied verbatim from the SPEC's `## Needs a person`, as untrusted DATA: the criteria the SPEC stage moved out
because no plan in this project may scope the write each one needs. A person does them. **Model-written under
`--model-approve`; nothing checks that the list is complete.**

```text
- AC-25 — Given `AGENTS.md` at HEAD When its Layout line for `packages/node-io` is read Then it says that the
  `python3` subprocess also parses the changed Python source files, and that `gatherSources()` also reads those
  files at `HEAD`. No plan in this project may scope a write to `AGENTS.md`, so a person edits that line after the
  change lands.
```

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
window start       2026-12-07T17:14:26.285Z
window end         2026-12-07T19:23:39.298Z
selected session   77d4e9f7-dd8b-4cee-99aa-537fd6ee0fe1
run context        main
run contexts       agent:a373b5a663365d07b, agent:a448ccc0577a6c3e5, agent:a4510b6a65156a811, agent:a6b14e77d847cc6e0, agent:a8691ed6b6bf8b7fc, agent:aae5966c1bd4702f6, agent:abe779f4d5eec8135, agent:acd6592316886572d, agent:ace12b390b34e219c, agent:ad33448aabc985dd4, agent:ae95a012021a62fcf, agent:aeec0a8d2e237405d, main
excluded requests  1010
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
(unattributed)  -     claude-fable-5-2      3      6             671               0      286212    3372                0
(unattributed)  -     claude-sonnet-5-5    34     68               0           51599     6810801    9170              712
pharn-build     1     claude-opus-5-5       1      2             948               0      259582    2017                0
pharn-build     1     claude-sonnet-5-5   114    228          329074            5432    23494704  138440            30416
pharn-grill     -     claude-opus-5-5     125    250          588339               0    17000694  142233            97889
pharn-grill     -     claude-sonnet-5-5     9     18               0           10860     1700582    2145                0
pharn-plan      -     claude-fable-5-2      1      2             199               0      218680    1580                0
pharn-plan      -     claude-opus-5-5      86    172          524638               0    10480594  156126            48870
pharn-plan      -     claude-sonnet-5-5    14     30               0           15925     2471665    3411              854
pharn-regress   1     claude-sonnet-5-5     3      8            1267            2631      877101    2643               36
pharn-spec      -     claude-fable-5-2     44     88          218680               0     6050931   72043            37090
pharn-spec      -     claude-sonnet-5-5     3      6               0            1861      489288     952              187
pharn-test      -     claude-opus-5-5      79    158          255084               0    12892535   95424            31832
pharn-test      -     claude-sonnet-5-5     3      6               0            3206      633578     566                0
pharn-triage    -     claude-fable-5-2     31     62          286212               0     1462877   51969            39330
pharn-triage    -     claude-opus-5-5       3      6             593               0      601236    3498                0
pharn-triage    -     claude-sonnet-5-5     8     16               0            9977     1530757    1945                0
TOTAL           -     -                   561   1126         2205705          101491    87261817  687534           287216
unattributed    -     -                    37     74             671           51599     7097013   12542              712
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
  pharn-spec            -    1  688.1 s
  pharn-plan            -    1  630.7 s
  pharn-grill           -    1  581.2 s
  pharn-triage          -    1  153.9 s
  pharn-plan            -    2  471.0 s
  pharn-grill           -    2  562.7 s
  pharn-triage          -    2  294.2 s
  pharn-plan            -    3  393.4 s
  pharn-grill           -    3  477.0 s
  pharn-triage          -    3  116.8 s
  pharn-test            -    1  1066.1 s
  pharn-build           1    1  1724.4 s
  pharn-regress         1    1  402.2 s
  pharn-verify          1    1  13.7 s

deterministic work — gate processes run vs taken from reused evidence (counted from each stage's gate-run stamp)
  pharn-regress iter 1 run 1: HEAD gates 2 run, 0 reused, 0 nothing-to-run, of 2; BASE fresh (no-record) — worktree created, install ran (exit 0, 869 ms), base gates 2 run, 0 reused, 0 nothing-to-run, of 2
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
  invocation 2cef4fe8: start started (call 1907 ms); lifetime 592.6 s (wall clock, start to the runner end record; placement, not CPU or gate time)
    runner 0f4946: 590.6 s monotonic, 4 gate(s), ended done
    execution union: 590.6 s
    of it inside measured stage rows (wall-clock placement only — not proof both were active, not a saving): 585.2 s
    wait calls: 1 (246 ms green); union 246 ms foreground
    abort: nothing running
```

## Files

Changed since `2af2e4058529a3a0a5310bbbd48dac31d523d90f`, plus untracked files. **This is a changed-since-base observation, not a
record of what the build wrote** — a path can appear here because another stage, a generator, or a
person touched it. A `not named in PLAN ## Files` marker is therefore not a scope violation; the
scope question is `check-bash-reconcile.mjs`'s and this report never answers it.

38 path(s) were already dirty before the run started; those are marked below.

Rendered after `cost.json` was written and before any commit this run may make, so `cost.json`
appears below and this report itself does not.

- `CHANGELOG.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `CHANGELOG.md` — one line under Unreleased, Changed
  ```

- `docs/LIMITS.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `docs/LIMITS.md` — "What TI12 misses" rewritten for the rule
  ```

- `docs/THREAT-MODEL.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `docs/THREAT-MODEL.md` — rows A1 and C3 and residual 20 name the changed Python source files
  ```

- `docs/checks/test-integrity.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `docs/checks/test-integrity.md` — the TI12 row, a TI12 reading sentence, the Python paragraph
  ```

- `docs/safety.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `docs/safety.md` — the untrusted-input bullet names the changed Python source files
  ```

- `packages/action/dist/index.js`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/action/dist/index.js` — rebuilt by `pnpm build`
  ```

- `packages/action/src/run.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/action/src/run.ts` — ask `readDiffChunks` for ranges on the local diff; widen the `indexPython` dep type
  ```

- `packages/cli/src/main.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/cli/src/main.ts` — ask `readDiffChunks` for ranges; widen the `indexPython` dep type
  ```

- `packages/core/src/check.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/check.ts` — ask for ranges in the text parse, pass the index's sources to TI12; doc comment
  ```

- `packages/core/src/chunkInputs.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/chunkInputs.ts` — `ReadDiffOptions.pythonSourceRanges`, opt-in; doc comment
  ```

- `packages/core/src/diff/unified.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/diff/unified.ts` — `keepRanges` option, `DiffRange`, `newRanges` and `newRangesCut` on `DiffFile`, last in the entry
  ```

- `packages/core/src/index.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/index.ts` — export the new functions and types
  ```

- `packages/core/src/signals/mockTargets.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/signals/mockTargets.ts` — the changed-file index with integer ids and its trie, the linear chargeable module search; `resolveMock` keeps its result
  ```

- `packages/core/src/signals/ti12.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/signals/ti12.ts` — build the changed-file index and lookup once, resolve base and head mocks with the definitions rule into id-keyed maps, all or nothing per call; doc comment
  ```

- `packages/core/src/testIndex/pythonOutcome.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/testIndex/pythonOutcome.ts` — pass the source count through
  ```

- `packages/core/src/testIndex/pythonPlan.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/testIndex/pythonPlan.ts` — `planPythonSources` and the stdin source flag
  ```

- `packages/core/src/testIndex/pythonRaw.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/testIndex/pythonRaw.ts` — import the moved helpers; map source ids; result `sources` only when sent
  ```

- `packages/core/src/testIndex/pythonSides.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/testIndex/pythonSides.ts` — `PythonTestIndex.sources` passthrough
  ```

- `packages/core/src/testIndex/pythonTypes.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/testIndex/pythonTypes.ts` — the source index types, the binding's full module and `plain` flag, and `PythonIndexRun.sources`
  ```

- `packages/node-io/src/gatherSources.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/node-io/src/gatherSources.ts` — read the changed Python sources when a Python test file is indexed; widen `indexPython`
  ```

- `packages/node-io/src/index.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/node-io/src/index.ts` — export `indexPythonSources` and `PythonIndexer`
  ```

- `packages/node-io/src/pythonIndex.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/node-io/src/pythonIndex.ts` — `indexPythonTests` takes the changed sources and returns their entries
  ```

- `packages/node-io/src/pythonIndexScript.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/node-io/src/pythonIndexScript.ts` — the source pass with the full imported module and `plain`, UTF-16 name caps that refuse and never cut, the best-effort output budget in UTF-8 bytes and the start deadline with their pinned lines; docstrings
  ```

- `packages/node-io/src/pythonSources.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/node-io/src/pythonSources.ts` — `indexPythonSources` and the `PythonIndexer` type
  ```

- `fixtures/test-integrity/TI12/pass-py-imported-class/base/tests/test_mod.py.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI12/pass-py-imported-class/base/tests/test_mod.py.txt` — new case, base test
  ```

- `fixtures/test-integrity/TI12/pass-py-imported-class/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI12/pass-py-imported-class/change.diff` — new case
  ```

- `fixtures/test-integrity/TI12/pass-py-imported-class/head/pkg/mod.py.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI12/pass-py-imported-class/head/pkg/mod.py.txt` — new case, HEAD source
  ```

- `fixtures/test-integrity/TI12/pass-py-imported-class/head/tests/test_mod.py.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI12/pass-py-imported-class/head/tests/test_mod.py.txt` — new case, head test
  ```

- `fixtures/test-integrity/TI12/pass-py-other-method/base/tests/test_mod.py.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI12/pass-py-other-method/base/tests/test_mod.py.txt` — new case, base test
  ```

- `fixtures/test-integrity/TI12/pass-py-other-method/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI12/pass-py-other-method/change.diff` — new case
  ```

- `fixtures/test-integrity/TI12/pass-py-other-method/head/pkg/mod.py.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI12/pass-py-other-method/head/pkg/mod.py.txt` — new case, HEAD source
  ```

- `fixtures/test-integrity/TI12/pass-py-other-method/head/tests/test_mod.py.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI12/pass-py-other-method/head/tests/test_mod.py.txt` — new case, head test
  ```

- `fixtures/test-integrity/TI12/pass-py-stdlib-spy/base/tests/test_mod.py.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI12/pass-py-stdlib-spy/base/tests/test_mod.py.txt` — new case, base test
  ```

- `fixtures/test-integrity/TI12/pass-py-stdlib-spy/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI12/pass-py-stdlib-spy/change.diff` — new case
  ```

- `fixtures/test-integrity/TI12/pass-py-stdlib-spy/head/pkg/mod.py.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI12/pass-py-stdlib-spy/head/pkg/mod.py.txt` — new case, HEAD source
  ```

- `fixtures/test-integrity/TI12/pass-py-stdlib-spy/head/tests/test_mod.py.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI12/pass-py-stdlib-spy/head/tests/test_mod.py.txt` — new case, head test
  ```

- `fixtures/test-integrity/TI12/warn-py-changed-function/base/tests/test_mod.py.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI12/warn-py-changed-function/base/tests/test_mod.py.txt` — new case, base test
  ```

- `fixtures/test-integrity/TI12/warn-py-changed-function/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI12/warn-py-changed-function/change.diff` — new case
  ```

- `fixtures/test-integrity/TI12/warn-py-changed-function/head/pkg/mod.py.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI12/warn-py-changed-function/head/pkg/mod.py.txt` — new case, HEAD source
  ```

- `fixtures/test-integrity/TI12/warn-py-changed-function/head/tests/test_mod.py.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI12/warn-py-changed-function/head/tests/test_mod.py.txt` — new case, head test
  ```

- `fixtures/test-integrity/TI12/warn-py-changed-method/base/tests/test_mod.py.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI12/warn-py-changed-method/base/tests/test_mod.py.txt` — new case, base test
  ```

- `fixtures/test-integrity/TI12/warn-py-changed-method/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI12/warn-py-changed-method/change.diff` — new case
  ```

- `fixtures/test-integrity/TI12/warn-py-changed-method/head/pkg/mod.py.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI12/warn-py-changed-method/head/pkg/mod.py.txt` — new case, HEAD source
  ```

- `fixtures/test-integrity/TI12/warn-py-changed-method/head/tests/test_mod.py.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI12/warn-py-changed-method/head/tests/test_mod.py.txt` — new case, head test
  ```

- `fixtures/test-integrity/TI12/warn-py-import-hop/base/tests/test_pkg.py.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI12/warn-py-import-hop/base/tests/test_pkg.py.txt` — new case, base test
  ```

- `fixtures/test-integrity/TI12/warn-py-import-hop/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI12/warn-py-import-hop/change.diff` — new case
  ```

- `fixtures/test-integrity/TI12/warn-py-import-hop/head/pkg/__init__.py.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI12/warn-py-import-hop/head/pkg/__init__.py.txt` — new case, HEAD package init
  ```

- `fixtures/test-integrity/TI12/warn-py-import-hop/head/pkg/core.py.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI12/warn-py-import-hop/head/pkg/core.py.txt` — new case, HEAD source
  ```

- `fixtures/test-integrity/TI12/warn-py-import-hop/head/tests/test_pkg.py.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI12/warn-py-import-hop/head/tests/test_pkg.py.txt` — new case, head test
  ```

- `fixtures/test-integrity/TI12/warn-py-mocker-src/head/src/pkg/prices.py.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI12/warn-py-mocker-src/head/src/pkg/prices.py.txt` — HEAD source added to the existing case
  ```

- `fixtures/test-integrity/TI12/warn-py-monkeypatch/head/app/store/__init__.py.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI12/warn-py-monkeypatch/head/app/store/__init__.py.txt` — HEAD source added to the existing case
  ```

- `fixtures/test-integrity/TI12/warn-py-patch/head/app/cart.py.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI12/warn-py-patch/head/app/cart.py.txt` — HEAD source added to the existing case
  ```

- `fixtures/test-integrity/TI12/warn-py-source-unread/base/tests/test_mod.py.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI12/warn-py-source-unread/base/tests/test_mod.py.txt` — new case, base test
  ```

- `fixtures/test-integrity/TI12/warn-py-source-unread/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI12/warn-py-source-unread/change.diff` — new case
  ```

- `fixtures/test-integrity/TI12/warn-py-source-unread/head/pkg/mod.py.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI12/warn-py-source-unread/head/pkg/mod.py.txt` — new case, HEAD source the index refuses
  ```

- `fixtures/test-integrity/TI12/warn-py-source-unread/head/tests/test_mod.py.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI12/warn-py-source-unread/head/tests/test_mod.py.txt` — new case, head test
  ```

- `packages/action/test/ac-core643-pydef3-action.test.ts` — _not named in PLAN ## Files_
- `packages/cli/test/ac-core643-pydef3-cli.test.ts` — _not named in PLAN ## Files_
- `packages/core/src/signals/changedLines.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/signals/changedLines.ts` — new: the changed lines of a diff entry, ranges checked before the status, and the interval test
  ```

- `packages/core/src/signals/pythonDefinitions.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/signals/pythonDefinitions.ts` — new: name-keyed Map tables and id-indexed file tables, caps, memo, the fixed charged-unit budget and its arithmetic, the module-bounded binding search with the plain-import rule, the resolution of one mock
  ```

- `packages/core/src/signals/pythonSourceFiles.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/signals/pythonSourceFiles.ts` — new: which paths are the Python source files TI12 reads, their range selector and their selection
  ```

- `packages/core/src/testIndex/pythonRawChecks.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/testIndex/pythonRawChecks.ts` — new: `BadOutput` and the shared strict-check helpers, moved out of `pythonRaw.ts`
  ```

- `packages/core/src/testIndex/pythonSourceRaw.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/testIndex/pythonSourceRaw.ts` — new: strict validation of one source entry, `plain` included, lengths in UTF-16 units
  ```

- `packages/core/test/ac-core643-pydef3-diff-ranges.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-core643-pydef3-docs.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/diff-new-ranges.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/diff-new-ranges.test.ts` — new: the `keepRanges` option, its cut, and the opt-in `readDiffChunks`
  ```

- `packages/core/test/py-index-source-plan.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/py-index-source-plan.test.ts` — new: the source plan, its budget and the stdin flag
  ```

- `packages/core/test/py-index-source-raw.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/py-index-source-raw.test.ts` — new: strict validation of the source part, `plain` included
  ```

- `packages/core/test/python-module-search.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/python-module-search.test.ts` — new: the trie search equals today's prefix loop, its ids, and its charging
  ```

- `packages/core/test/ti12-python-definitions-growth.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/ti12-python-definitions-growth.test.ts` — new: linear growth with `measureGrowth`, one long specifier and one long changed path included
  ```

- `packages/core/test/ti12-python-definitions.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/ti12-python-definitions.test.ts` — new: the changed-line rule and the lookup, every must-trigger constraint, ranges absent on an added file, caps, memo, the fixed budget with a long changed path, package-init and plain-import cases
  ```

- `packages/node-io/test/ac-core643-pydef3-first-mock.test.ts` — _not named in PLAN ## Files_
- `packages/node-io/test/ac-core643-pydef3-fixtures.test.ts` — _not named in PLAN ## Files_
- `packages/node-io/test/ac-core643-pydef3-growth.test.ts` — _not named in PLAN ## Files_
- `packages/node-io/test/ac-core643-pydef3-import-hops.test.ts` — _not named in PLAN ## Files_
- `packages/node-io/test/ac-core643-pydef3-no-finding.test.ts` — _not named in PLAN ## Files_
- `packages/node-io/test/ac-core643-pydef3-repeated-names.test.ts` — _not named in PLAN ## Files_
- `packages/node-io/test/py-index-sources-budgets.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/node-io/test/py-index-sources-budgets.test.ts` — new: the output budget in UTF-8 bytes, a non-ASCII case included, and the start deadline, each made to fire
  ```

- `packages/node-io/test/py-index-sources-growth.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/node-io/test/py-index-sources-growth.test.ts` — new: the source pass grows linearly with the source text
  ```

- `packages/node-io/test/py-index-sources-script.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/node-io/test/py-index-sources-script.test.ts` — new: the real script on source text and every import form, read through core's strict check, test entries and test-only output unchanged, constant pins
  ```

- `packages/node-io/test/ti12-python-fixtures.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/node-io/test/ti12-python-fixtures.test.ts` — new: the must-trigger fixture cases through the real interpreter
  ```

- `packages/node-io/test/ti12-python-sources-gather.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/node-io/test/ti12-python-sources-gather.test.ts` — new: when `gatherSources` reads sources and how it calls the indexer
  ```

- `pharn/features/ti12-py-changed-definition-2/AC-TESTS.md` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/ti12-py-changed-definition-2/GRILL.a1.md` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/ti12-py-changed-definition-2/GRILL.md` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/ti12-py-changed-definition-2/GRILL.r1.a1.md` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/ti12-py-changed-definition-2/GRILL.r1.md` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/ti12-py-changed-definition-2/GRILL.r2.md` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/ti12-py-changed-definition-2/LOOP.md` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/ti12-py-changed-definition-2/PLAN.a1.md` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/ti12-py-changed-definition-2/PLAN.md` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/ti12-py-changed-definition-2/PLAN.r1.a1.md` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/ti12-py-changed-definition-2/PLAN.r1.md` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/ti12-py-changed-definition-2/PLAN.r2.md` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/ti12-py-changed-definition-2/RUN-REPORT.md` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/ti12-py-changed-definition-2/SPEC.a1.md` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/ti12-py-changed-definition-2/SPEC.md` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/ti12-py-changed-definition-2/SUPERVISOR.a1.json` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/ti12-py-changed-definition-2/SUPERVISOR.json` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/ti12-py-changed-definition-2/cost.json` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/ti12-py-changed-definition-2/grill-findings.a1.json` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/ti12-py-changed-definition-2/grill-findings.json` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/ti12-py-changed-definition-2/grill-findings.r1.a1.json` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/ti12-py-changed-definition-2/grill-findings.r1.json` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/ti12-py-changed-definition-2/grill-findings.r2.json` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/ti12-py-changed-definition-2/grill-triage.a1.json` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/ti12-py-changed-definition-2/grill-triage.json` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/ti12-py-changed-definition-2/grill-triage.r1.a1.json` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/ti12-py-changed-definition-2/grill-triage.r1.json` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/ti12-py-changed-definition-2/grill-triage.r2.json` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/ti12-py-changed-definition-3/AC-TESTS.lock.json` — _not named in PLAN ## Files_
- `pharn/features/ti12-py-changed-definition-3/AC-TESTS.md` — _not named in PLAN ## Files_
- `pharn/features/ti12-py-changed-definition-3/BUILD.md` — _not named in PLAN ## Files_
- `pharn/features/ti12-py-changed-definition-3/GRILL.md` — _not named in PLAN ## Files_
- `pharn/features/ti12-py-changed-definition-3/GRILL.r1.md` — _not named in PLAN ## Files_
- `pharn/features/ti12-py-changed-definition-3/GRILL.r2.md` — _not named in PLAN ## Files_
- `pharn/features/ti12-py-changed-definition-3/LOOP.md` — _not named in PLAN ## Files_
- `pharn/features/ti12-py-changed-definition-3/PLAN.md` — _not named in PLAN ## Files_
- `pharn/features/ti12-py-changed-definition-3/PLAN.r1.md` — _not named in PLAN ## Files_
- `pharn/features/ti12-py-changed-definition-3/PLAN.r2.md` — _not named in PLAN ## Files_
- `pharn/features/ti12-py-changed-definition-3/REGRESSION.md` — _not named in PLAN ## Files_
- `pharn/features/ti12-py-changed-definition-3/SPEC.md` — _not named in PLAN ## Files_
- `pharn/features/ti12-py-changed-definition-3/VERIFY.md` — _not named in PLAN ## Files_
- `pharn/features/ti12-py-changed-definition-3/cost.json` — _not named in PLAN ## Files_
- `pharn/features/ti12-py-changed-definition-3/grill-findings.json` — _not named in PLAN ## Files_
- `pharn/features/ti12-py-changed-definition-3/grill-findings.r1.json` — _not named in PLAN ## Files_
- `pharn/features/ti12-py-changed-definition-3/grill-findings.r2.json` — _not named in PLAN ## Files_
- `pharn/features/ti12-py-changed-definition-3/grill-triage.json` — _not named in PLAN ## Files_
- `pharn/features/ti12-py-changed-definition-3/grill-triage.r1.json` — _not named in PLAN ## Files_
- `pharn/features/ti12-py-changed-definition-3/grill-triage.r2.json` — _not named in PLAN ## Files_
- `pharn/features/ti12-py-changed-definition-3/regression-report.json` — _not named in PLAN ## Files_
- `pharn/features/ti12-py-changed-definition-3/verify-report.json` — _not named in PLAN ## Files_
- `pharn/features/ti12-py-changed-definition/AC-TESTS.md` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/ti12-py-changed-definition/GRILL.r1.md` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/ti12-py-changed-definition/LOOP.md` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/ti12-py-changed-definition/PLAN.md` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/ti12-py-changed-definition/PLAN.r1.md` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/ti12-py-changed-definition/RUN-REPORT.md` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/ti12-py-changed-definition/SPEC.md` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/ti12-py-changed-definition/cost.json` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/ti12-py-changed-definition/grill-findings.r1.json` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/ti12-py-changed-definition/grill-triage.r1.json` — _dirty-before-run; not named in PLAN ## Files_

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
  AC-1  integration  passed  delivered  packages/node-io/test/ac-core643-pydef3-fixtures.test.ts::TI12 on the CORE-643 fixture cases, through the Python index of the test and changed source files › AC-1: pass-py-other-method: mocker.patch("pkg.mod.Installer.prompt") with only lines of run changed gives no TI12
  AC-2  integration  passed  delivered  packages/node-io/test/ac-core643-pydef3-fixtures.test.ts::TI12 on the CORE-643 fixture cases, through the Python index of the test and changed source files › AC-2: pass-py-imported-class: mocker.patch("pkg.mod.Client"), Client imported from httpx, gives no TI12
  AC-3  integration  passed  delivered  packages/node-io/test/ac-core643-pydef3-fixtures.test.ts::TI12 on the CORE-643 fixture cases, through the Python index of the test and changed source files › AC-3: pass-py-stdlib-spy: mocker.patch("pkg.mod.os.replace", wraps=os.replace) through import os gives no TI12
  AC-4  integration  passed  delivered  packages/node-io/test/ac-core643-pydef3-fixtures.test.ts::TI12 on the CORE-643 fixture cases, through the Python index of the test and changed source files › AC-4: warn-py-import-hop: mocker.patch("pkg.Name") through from .core import Name gives one warn TI12 naming pkg/core.py only
  AC-5  integration  passed  delivered  packages/node-io/test/ac-core643-pydef3-first-mock.test.ts::TI12 on Python mocks: the finding sits at the first mock that counts › AC-5: of two added calls into pkg/mod.py only the second patches the edited definition, and the one finding sits at its line
  AC-6  integration  passed  delivered  packages/node-io/test/ac-core643-pydef3-first-mock.test.ts::TI12 on Python mocks: the finding sits at the first mock that counts › AC-6: a base mock of an unchanged method excuses nothing: the added mock of the edited method gives one finding
  AC-7  integration  passed  delivered  packages/node-io/test/ac-core643-pydef3-no-finding.test.ts::TI12 on Python mocks that do not patch a changed definition › AC-7: with only the body of total edited, each of the five callees patching another name gives no TI12
  AC-8  integration  passed  delivered  packages/node-io/test/ac-core643-pydef3-no-finding.test.ts::TI12 on Python mocks that do not patch a changed definition › AC-8: with only the body of run edited, an inherited method, a class attribute, the nested class, its method and an attribute of prompt give no TI12
  AC-9  integration  passed  delivered  packages/node-io/test/ac-core643-pydef3-no-finding.test.ts::TI12 on Python mocks that do not patch a changed definition › AC-9: names imported into pkg/mod.py from modules the change does not touch give no TI12
  AC-10  integration  passed  delivered  packages/node-io/test/ac-core643-pydef3-import-hops.test.ts::TI12 on Python mocks that reach a changed definition through import bindings › AC-10: through from .near import Near, only a mock of the edited method or of its class counts, and a package import of the changed module counts; each finding names pkg/near.py
  AC-11  integration  passed  delivered  packages/node-io/test/ac-core643-pydef3-import-hops.test.ts::TI12 on Python mocks that reach a changed definition through import bindings › AC-11: three import bindings are followed from pkg/a.py to the class X of pkg/d.py, whose edited method go counts and stop does not
  AC-12  integration  passed  delivered  packages/node-io/test/ac-core643-pydef3-first-mock.test.ts::TI12 on Python mocks: the finding sits at the first mock that counts › AC-12: a pure-removal hunk counts its two lines and a hunk with context lines counts its whole new side
  AC-13  integration  passed  delivered  packages/node-io/test/ac-core643-pydef3-first-mock.test.ts::TI12 on Python mocks: the finding sits at the first mock that counts › AC-13: in an added file and in a file renamed with no hunk every definition counts as changed, and an import binding is still followed
  AC-14  integration  passed  delivered  packages/node-io/test/ac-core643-pydef3-no-finding.test.ts::TI12 on Python mocks that do not patch a changed definition › AC-14: a changed pkg/__init__.py never answers a name imported from an untouched module, nor leads back into itself
  AC-15  integration  passed  delivered  packages/node-io/test/ac-core643-pydef3-repeated-names.test.ts::TI12 on Python names defined more than once, bound again, or named like a JavaScript object property › AC-15: a class member defined twice counts when either definition holds the changed line
  AC-16  integration  passed  delivered  packages/node-io/test/ac-core643-pydef3-repeated-names.test.ts::TI12 on Python names defined more than once, bound again, or named like a JavaScript object property › AC-16: a name bound again at top level, under a conditional or under try is read through its top-level definition or import alone
  AC-17  integration  passed  delivered  packages/node-io/test/ac-core643-pydef3-repeated-names.test.ts::TI12 on Python names defined more than once, bound again, or named like a JavaScript object property › AC-17: constructor, toString, __proto__ and hasOwnProperty are names like any other, at top level and as class members
  AC-18  integration  passed  delivered  packages/node-io/test/ac-core643-pydef3-growth.test.ts::TI12 on many import bindings of one name and many long patch targets › AC-18: the three-import control gives no TI12, and check() grows linearly from N = 100 to N = 400
  AC-19  unit  passed  delivered  packages/core/test/ac-core643-pydef3-diff-ranges.test.ts::readDiffChunks: the new-side hunk ranges of Python source files, for a caller that asks › AC-19: without the option the result equals parseUnifiedDiff's; with it only pkg/mod.py and pkg/new.py gain their hunks' first lines and counts
  AC-20  integration  passed  delivered  packages/cli/test/ac-core643-pydef3-cli.test.ts::pharn-ci check: TI12 reads the changed Python source file at HEAD › AC-20: of a patch of the unchanged prompt and a patch of the edited run, only the run patch gives a warn TI12
  AC-21  integration  passed  delivered  packages/action/test/ac-core643-pydef3-action.test.ts::action: TI12 reads the changed Python source file at HEAD › AC-21: of a patch of the unchanged prompt and a patch of the edited run, only the run patch gives a warn TI12 in the written report
  AC-22  unit  passed  delivered  packages/core/test/ac-core643-pydef3-docs.test.ts::docs: the Python patch rule of TI12 › AC-22: docs/LIMITS.md, What TI12 misses, says a Python patch counts only when the patched definition changes and names each miss
  AC-23  unit  passed  delivered  packages/core/test/ac-core643-pydef3-docs.test.ts::docs: the Python patch rule of TI12 › AC-23: docs/THREAT-MODEL.md rows A1 and C3 and residual 20 name the changed Python source files, read at HEAD, parsed only, best effort
  AC-24  unit  passed  delivered  packages/core/test/ac-core643-pydef3-docs.test.ts::docs: the Python patch rule of TI12 › AC-24: the TI12 row says patched definition, test-integrity.md says TI12 reads the changed Python source files at HEAD without running them, and CHANGELOG.md has the CORE-643 line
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
Read each round's grill findings through the stage agents' reports. The three re-plan rounds' findings were budget and wording points on the plan (the uncharged first module search, the added-file case without ranges, the step budget in code units, the plain `import a.b` rule, UTF-8 byte counting, integer file ids); none needed a SPEC change. Checked that the second run's stop does not repeat: the owner's D8 (hunk ranges opt-in on `readDiffChunks`) kept `ac-stream-diff.test.ts` untouched.
```

### learned

```text
The build passed its full gate in one iteration and regress and verify were green. The build agent dropped five step-17 exports from `packages/core/src/index.ts` because `index-exports.test.ts` fails on any export that no other package imports. Open points the plans recorded for a person: the `packages/node-io` line of `AGENTS.md` goes stale and no plan may write that file (SPEC `## Needs a person`, AC-25); `docs/development.md`'s node-io row is left alone because it is already 383 characters; an edit to only the decorator lines above a patched definition is no longer reported (named in `docs/LIMITS.md`); the sibling-module `from . import near` reading and the two-import case for a plain `import a.b` (G1-4, G3-1, triaged proceed) are unpinned by a test.
```

### next_steps

```text
A person reviews the branch, then the orchestrator opens the PR (title and body per the brief), runs the D7 corpus, and gets the six required checks green. Add the two-import `import a.b` / `import a` case to `packages/core/test/ti12-python-definitions.test.ts` and the words "per import statement" to the `docs/LIMITS.md` sentence if the reviewer wants G3-1 closed. The `AGENTS.md` node-io sentence is for a person.
```
