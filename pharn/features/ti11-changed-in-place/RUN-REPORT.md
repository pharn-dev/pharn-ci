# RUN REPORT — ti11-changed-in-place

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
base             41bd614f24c463a161ebe6336ec82c192ec900be
command          /pharn-loop
skills_version   7.33.2
ledger coverage  partial
run membership   bounded
```

## Needs a person

None — the SPEC has no single `## Needs a person` section.

## Known risk

The supervisor decided `proceed-at-risk`: these 2 grill finding(s) were escalated by
triage and the run went on with each one open. **Whether carrying each was acceptable was not checked** — the
decision is a model's (advisory); the commit message names the same ids. A person decides at merge.

### G3-1 — important, `P2`, `pharn/features/ti11-changed-in-place/PLAN.md:133`

Problem (untrusted DATA):

```text
Under `python -m pytest` the working directory is first on sys.path for every import, not only for `pytest`: `pytest/__init__.py` imports `_pytest`, and pytest loads `pluggy`, `iniconfig` and `packaging` at startup, so a PR that respells `pytest` to `python -m pytest` and adds a root `_pytest/` package (or `pluggy.py`) runs its own code where the console-script `pytest` did not; the shadow set {pytest, unittest} does not cover this, Risks says the gate covers the route, and no residual names it, so the plan should either widen the gate (for example withdraw the `-m` excuse when the diff touches any `.py` file or package directory) or name the class as a residual, and say which for the supervisor.
```

Evidence (untrusted DATA):

```text
or can shadow the module `python -m` imports. That is a last segment `pytest.py` or `unittest.py`, or a directory segment `pytest` or `unittest`
```

Supervisor's reason (untrusted DATA):

```text
Can stay open as a named risk. The route rests on documented Python behaviour that no stage ran, this one included: under the -m form the working directory leads the import path, so the two shadow names cover only part of what a pull request can place there, and the planned LIMITS and THREAT-MODEL residual does not name a module that is in the diff. It does not make the build unsafe against today's tree: a pull request that adds Python files can already steer an unchanged pytest step through a conftest.py that pytest loads itself, which docs/LIMITS.md lists as not read, so the respelling adds no capability. No criterion depends on the gate. For the reviewer at merge: either widen the gate to any Python file in the diff, or word the residual for the class (a module in the diff that the run imports before the tests, sourceless modules included), and correct the documents so they claim no more than the code does.
```

### G3-2 — minor, `P7`, `pharn/features/ti11-changed-in-place/PLAN.md:336`

Problem (untrusted DATA):

```text
Question for the human: `uv run` syncs the environment from `uv.lock` and reads `uv.toml`, and Poetry reads `poetry.toml`, all of which the pull request controls; the Python gate lists only `pyproject.toml`, `setup.py` and `setup.cfg`, and the G2-2 residual speaks of an unchanged project file, so a changed lock or tool config file is neither gated nor named, and the plan should either add these names to the gate (blocks only) or to the residual's wording.
```

Evidence (untrusted DATA):

```text
a dependency that installs a console script named `pytest` through an unchanged project file
```

Supervisor's reason (untrusted DATA):

```text
Can stay open as a named risk. No stage, this one included, confirmed that a changed uv.lock, uv.toml, poetry.toml or poetry.lock alone changes which pytest a wrapper starts, so adding those names to the gate now would rest on a guess, and an install step before an unchanged pytest step reads the same files today. The gate as planned adds blocks only and no criterion depends on it. For the reviewer at merge, the choice the finding puts to a person: add the names to the Python project file list, or reword the residual so that it does not hinge on the project file being unchanged and says the rule reads no lock file and no tool config file.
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
window start       2026-12-07T16:18:31.235Z
window end         2026-12-07T18:14:39.559Z
selected session   7b7e4041-cfac-46ee-830e-895a299049d7
run context        main
run contexts       agent:a0d0debc27cce3ee0, agent:a0e0e780aa27ec0b5, agent:a1e97a6b13599cd37, agent:a373f9d53b1c67c09, agent:a477e25e57876f572, agent:a644281eb27756c1b, agent:a6967d24f26c5980d, agent:a70ff58dbe13736e5, agent:a792356b04d95de21, agent:aa1900c4851974b60, agent:aa925cdfd598e2c7e, agent:ac8dbf4cb466b084a, agent:aeccc27336aad5d79, main
excluded requests  282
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
(unattributed)   -     claude-fable-5-2      3      6             673               0      286912    3355                0
(unattributed)   -     claude-opus-5-5       1      2             193               0      188100    1346                0
(unattributed)   -     claude-sonnet-5-5    35     70               0           15017    10246628    9366              595
pharn-build      1     claude-opus-5-5       1      2             187               0      144411    1260                0
pharn-build      1     claude-sonnet-5-5    64    128          219028            3361     9616632   74588            21757
pharn-grill      -     claude-opus-5-5     108    216          507732               0    11276037  106521            66450
pharn-grill      -     claude-sonnet-5-5     9     18               0           11865     2557738    2345               73
pharn-plan       -     claude-fable-5-2      2      4             386               0      310086    3749                0
pharn-plan       -     claude-opus-5-5     108    216          472971               0    14102945  144269            61225
pharn-plan       -     claude-sonnet-5-5     9     18               0           11813     2485230    2205              194
pharn-regress    1     claude-sonnet-5-5     3      8            1229            2883      753611    2730                0
pharn-spec       -     claude-fable-5-2     54    108          205248               0     6549408   78079            44395
pharn-spec       -     claude-sonnet-5-5     3      6               0            1505      791418    1019              270
pharn-supervise  -     claude-fable-5-2     13     26           95505               0      669751   14137            10389
pharn-supervise  -     claude-sonnet-5-5     2      4               0            2774      610778     425                0
pharn-test       -     claude-opus-5-5      48     96          139913               0     4400845   34840            11157
pharn-test       -     claude-sonnet-5-5     3      6               0            3315      929183     617                0
pharn-triage     -     claude-fable-5-2     35     70          278253               0     1840675   58310            42741
pharn-triage     -     claude-opus-5-5       2      4             633               0      331944    2231                0
pharn-triage     -     claude-sonnet-5-5     6     12               0            9219     1734044    1263                0
TOTAL            -     -                   509   1020         1921951           61752    69826376  542655           259246
unattributed     -     -                    39     78             866           15017    10721640   14067              595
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
  pharn-spec            -    1  771.8 s
  pharn-plan            -    1  1157.9 s
  pharn-grill           -    1  431.0 s
  pharn-triage          -    1  193.2 s
  pharn-plan            -    2  287.1 s
  pharn-grill           -    2  485.0 s
  pharn-triage          -    2  276.9 s
  pharn-plan            -    3  295.7 s
  pharn-grill           -    3  313.6 s
  pharn-triage          -    3  169.2 s
  pharn-supervise       -    1  155.2 s
  pharn-test            -    1  765.1 s
  pharn-build           1    1  1104.9 s
  pharn-regress         1    1  358.0 s
  pharn-verify          1    1  12.5 s

deterministic work — gate processes run vs taken from reused evidence (counted from each stage's gate-run stamp)
  pharn-regress iter 1 run 1: HEAD gates 2 run, 0 reused, 0 nothing-to-run, of 2; BASE fresh (no-record) — worktree created, install ran (exit 0, 711 ms), base gates 2 run, 0 reused, 0 nothing-to-run, of 2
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
  invocation 34e325d1: start started (call 1295 ms); lifetime 713.9 s (wall clock, start to the runner end record; placement, not CPU or gate time)
    runner 9a7ea2: 712.6 s monotonic, 4 gate(s), ended done
    execution union: 712.6 s
    of it inside measured stage rows (wall-clock placement only — not proof both were active, not a saving): 705.4 s
    wait calls: 1 (45 ms green); union 45 ms foreground
    abort: nothing running
```

## Files

Changed since `41bd614f24c463a161ebe6336ec82c192ec900be`, plus untracked files. **This is a changed-since-base observation, not a
record of what the build wrote** — a path can appear here because another stage, a generator, or a
person touched it. A `not named in PLAN ## Files` marker is therefore not a scope violation; the
scope question is `check-bash-reconcile.mjs`'s and this report never answers it.

The tree was clean before the run, so no path below is marked `dirty-before-run`.

Rendered after `cost.json` was written and before any commit this run may make, so `cost.json`
appears below and this report itself does not.

- `CHANGELOG.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `CHANGELOG.md` — one `### Changed` entry under `## [Unreleased]` with `CORE-412` and `TI11`
  ```

- `docs/LIMITS.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `docs/LIMITS.md` — "What TI11 misses": the changed-in-place bullet, including the config, bare-launcher and Python gates, and the residuals (report-flag values as a class, G1-3, G2-2, TI10)
  ```

- `docs/THREAT-MODEL.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `docs/THREAT-MODEL.md` — residuals 14 and 18: the root `package.json` read at HEAD, the gates and the in-place rule's residuals
  ```

- `docs/checks/test-integrity.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `docs/checks/test-integrity.md` — new lines after the signal table naming the changed-command sentence
  ```

- `packages/action/dist/index.js`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/action/dist/index.js` — rebuilt by `pnpm build`
  ```

- `packages/core/src/check.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/check.ts` — doc comment of `testSources` only
  ```

- `packages/core/src/index.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/index.ts` — export `selectWorkflowReadPaths`
  ```

- `packages/core/src/signals/ti11.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/signals/ti11.ts` — the in-place outcome for a lost removed command (once per line, skip rule, per-block neutered flag), the changed-command sentence, the shared neuter predicates, the named-test-files condition and excused-partner skip, the doc comment
  ```

- `packages/core/src/workflowSources.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/workflowSources.ts` — `selectWorkflowReadPaths`: the workflow read also selects the root `package.json` at HEAD
  ```

- `packages/core/test/ac-cfn4-ti11.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/ac-cfn4-ti11.test.ts` — expected detail of an in-place case becomes the changed-command sentence (intended output change)
  ```

- `packages/core/test/ac-core71-ti11-flags.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/ac-core71-ti11-flags.test.ts` — expected detail of the in-place cases and block fixtures becomes the changed-command sentence (intended output change)
  ```

- `packages/core/test/ac-n1f3-ti11-keys-once.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/ac-n1f3-ti11-keys-once.test.ts` — expected detail of the in-place findings becomes the changed-command sentence (intended output change)
  ```

- `packages/core/test/ac-signal-precision-ti11-keys.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/ac-signal-precision-ti11-keys.test.ts` — expected detail of the narrowed and swap cases becomes the changed-command sentence (intended output change)
  ```

- `packages/core/test/ac-ti11pos-modified-step.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/ac-ti11pos-modified-step.test.ts` — expected detail of the modified step becomes the changed-command sentence (intended output change)
  ```

- `packages/node-io/src/gatherSources.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/node-io/src/gatherSources.ts` — the workflow read uses `selectWorkflowReadPaths` with `repoFiles`; doc comments
  ```

- `fixtures/test-integrity/TI11/block-inplace-coverage-exclude/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/block-inplace-coverage-exclude/change.diff` — control: `npx vitest run --coverage` gains `--coverage.exclude=src` (narrowed-coverage sentence)
  ```

- `fixtures/test-integrity/TI11/block-inplace-echo-script/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/block-inplace-echo-script/change.diff` — `npm test` to `npm run test:ci`
  ```

- `fixtures/test-integrity/TI11/block-inplace-echo-script/head/.github/workflows/ci.yml.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/block-inplace-echo-script/head/.github/workflows/ci.yml.txt` — HEAD copy of the workflow
  ```

- `fixtures/test-integrity/TI11/block-inplace-echo-script/head/package.json.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/block-inplace-echo-script/head/package.json.txt` — `test:ci: echo ok`
  ```

- `fixtures/test-integrity/TI11/block-inplace-make-test/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/block-inplace-make-test/change.diff` — `pytest` to `make test`
  ```

- `fixtures/test-integrity/TI11/block-inplace-make-test/head/.github/workflows/ci.yml.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/block-inplace-make-test/head/.github/workflows/ci.yml.txt` — HEAD copy of the workflow
  ```

- `fixtures/test-integrity/TI11/block-inplace-make-test/head/package.json.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/block-inplace-make-test/head/package.json.txt` — scripts S
  ```

- `fixtures/test-integrity/TI11/block-inplace-npmrc-touched/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/block-inplace-npmrc-touched/change.diff` — `npx vitest run` to `npm run test:coverage` in a diff that also adds a root `.npmrc` (config gate, G1-3)
  ```

- `fixtures/test-integrity/TI11/block-inplace-npmrc-touched/head/.github/workflows/ci.yml.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/block-inplace-npmrc-touched/head/.github/workflows/ci.yml.txt` — HEAD copy of the workflow
  ```

- `fixtures/test-integrity/TI11/block-inplace-npmrc-touched/head/package.json.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/block-inplace-npmrc-touched/head/package.json.txt` — scripts S
  ```

- `fixtures/test-integrity/TI11/block-inplace-step-deleted/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/block-inplace-step-deleted/change.diff` — control: the test step deleted, nothing at its position (removed-step sentence)
  ```

- `fixtures/test-integrity/TI11/block-inplace-working-directory/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/block-inplace-working-directory/change.diff` — `npm test` to `npm run test:coverage` on a step with `working-directory`
  ```

- `fixtures/test-integrity/TI11/block-inplace-working-directory/head/.github/workflows/ci.yml.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/block-inplace-working-directory/head/.github/workflows/ci.yml.txt` — HEAD copy holding `working-directory: packages/app` on the step
  ```

- `fixtures/test-integrity/TI11/block-inplace-working-directory/head/package.json.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/block-inplace-working-directory/head/package.json.txt` — scripts S
  ```

- `fixtures/test-integrity/TI11/pass-inplace-npm-run-coverage/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/pass-inplace-npm-run-coverage/change.diff` — `npm test` to `npm run test:coverage`
  ```

- `fixtures/test-integrity/TI11/pass-inplace-npm-run-coverage/head/.github/workflows/ci.yml.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/pass-inplace-npm-run-coverage/head/.github/workflows/ci.yml.txt` — HEAD copy of the workflow
  ```

- `fixtures/test-integrity/TI11/pass-inplace-npm-run-coverage/head/package.json.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/pass-inplace-npm-run-coverage/head/package.json.txt` — scripts S
  ```

- `fixtures/test-integrity/TI11/pass-inplace-python-m-pytest/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/pass-inplace-python-m-pytest/change.diff` — `pytest --cov=src --cov-report=xml` to `python -m pytest --cov=src --cov-report=xml`, no head copies
  ```

- `fixtures/test-integrity/TI11/pass-inplace-readme-vitest/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/pass-inplace-readme-vitest/change.diff` — `npm test` to the README quick start command
  ```

- `fixtures/test-integrity/TI11/pass-inplace-readme-vitest/head/.github/workflows/ci.yml.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/pass-inplace-readme-vitest/head/.github/workflows/ci.yml.txt` — HEAD copy of the workflow
  ```

- `fixtures/test-integrity/TI11/pass-inplace-readme-vitest/head/package.json.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/pass-inplace-readme-vitest/head/package.json.txt` — `test: vitest run`
  ```

- `packages/cli/test/ac-ti11cip-cli.test.ts` — _not named in PLAN ## Files_
- `packages/core/src/signals/ti11InPlace.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/signals/ti11InPlace.ts` — new: changed-block pairing with block indexes, the one-line `run:` reader, the package-manager and Python file lists, and `inPlaceContexts` (config gate, root scripts and Python gate once per call, file gate once per file)
  ```

- `packages/core/src/signals/ti11SameRun.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/signals/ti11SameRun.ts` — new: canonical test run of a command (launchers, bare `pnpm`/`yarn` read against the script table, `python -m`, the seven report flags, the `python` mark), root script resolution by name (`step` and `resolve` memos, hop count of the name, at most 4) and `sameTestRun`
  ```

- `packages/core/test/ac-ti11cip-changed.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti11cip-docs.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti11cip-readme.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti11cip-respell.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti11cip-scripts.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ti11-in-place-bounds.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/ti11-in-place-bounds.test.ts` — new: hop count at and past the bound, cycle, both-orders memo case, cut file, launcher scope, bare `pnpm`/`yarn` gate and twins, Python gate and twins, script arguments, pre/post, one signal per sentence per file, call-count growth and one-read cases, config gate, excused-partner warn
  ```

- `packages/core/test/ti11-in-place-fixtures.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/ti11-in-place-fixtures.test.ts` — new: the `pass-inplace-*` and `block-inplace-*` case directories through `check()` in block and warn
  ```

- `packages/core/test/ti11-workflow-read-paths.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/ti11-workflow-read-paths.test.ts` — new: `selectWorkflowReadPaths`
  ```

- `packages/node-io/test/ti11-workflow-package-json-gather.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/node-io/test/ti11-workflow-package-json-gather.test.ts` — new: gatherSources carries the root `package.json` at HEAD in the workflow read
  ```

- `pharn/features/ti11-changed-in-place/AC-TESTS.lock.json` — _not named in PLAN ## Files_
- `pharn/features/ti11-changed-in-place/AC-TESTS.md` — _not named in PLAN ## Files_
- `pharn/features/ti11-changed-in-place/BUILD.md` — _not named in PLAN ## Files_
- `pharn/features/ti11-changed-in-place/GRILL.md` — _not named in PLAN ## Files_
- `pharn/features/ti11-changed-in-place/GRILL.r1.md` — _not named in PLAN ## Files_
- `pharn/features/ti11-changed-in-place/GRILL.r2.md` — _not named in PLAN ## Files_
- `pharn/features/ti11-changed-in-place/LOOP.md` — _not named in PLAN ## Files_
- `pharn/features/ti11-changed-in-place/PLAN.md` — _not named in PLAN ## Files_
- `pharn/features/ti11-changed-in-place/PLAN.r1.md` — _not named in PLAN ## Files_
- `pharn/features/ti11-changed-in-place/PLAN.r2.md` — _not named in PLAN ## Files_
- `pharn/features/ti11-changed-in-place/REGRESSION.md` — _not named in PLAN ## Files_
- `pharn/features/ti11-changed-in-place/SPEC.md` — _not named in PLAN ## Files_
- `pharn/features/ti11-changed-in-place/SUPERVISOR.json` — _not named in PLAN ## Files_
- `pharn/features/ti11-changed-in-place/VERIFY.md` — _not named in PLAN ## Files_
- `pharn/features/ti11-changed-in-place/cost.json` — _not named in PLAN ## Files_
- `pharn/features/ti11-changed-in-place/grill-findings.json` — _not named in PLAN ## Files_
- `pharn/features/ti11-changed-in-place/grill-findings.r1.json` — _not named in PLAN ## Files_
- `pharn/features/ti11-changed-in-place/grill-findings.r2.json` — _not named in PLAN ## Files_
- `pharn/features/ti11-changed-in-place/grill-triage.json` — _not named in PLAN ## Files_
- `pharn/features/ti11-changed-in-place/grill-triage.r1.json` — _not named in PLAN ## Files_
- `pharn/features/ti11-changed-in-place/grill-triage.r2.json` — _not named in PLAN ## Files_
- `pharn/features/ti11-changed-in-place/regression-report.json` — _not named in PLAN ## Files_
- `pharn/features/ti11-changed-in-place/verify-report.json` — _not named in PLAN ## Files_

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
  AC-1  integration  passed  delivered  packages/core/test/ac-ti11cip-readme.test.ts::TI11: the README quick start edit is a test command changed in place to the same run › AC-1: npm test replaced by the quick start's vitest step and pharn-ci step gives no TI11 and a passing test-integrity verdict in block
  AC-2  integration  passed  delivered  packages/core/test/ac-ti11cip-scripts.test.ts::TI11: a test command changed in place to a root package.json script (CORE-412) › AC-2: npm test replaced in place by a script run of scripts S that runs the same vitest run gives no TI11
  AC-3  integration  passed  delivered  packages/core/test/ac-ti11cip-respell.test.ts::TI11: a test command respelled in place (CORE-412) › AC-3: pytest respelled as python -m pytest, uv run pytest or poetry run pytest gives no TI11 with no test sources
  AC-4  integration  passed  delivered  packages/core/test/ac-ti11cip-respell.test.ts::TI11: a test command respelled in place (CORE-412) › AC-4: a respelling that gains one listed report flag gives no TI11
  AC-5  integration  passed  delivered  packages/core/test/ac-ti11cip-respell.test.ts::TI11: a test command respelled in place (CORE-412) › AC-5: a respelling that keeps the same arguments in the same order gives no TI11
  AC-6  integration  passed  delivered  packages/core/test/ac-ti11cip-changed.test.ts::TI11: a test command changed in place to one pharn-ci cannot read as the same run (CORE-412) › AC-6: a block that inserts a line before the new command gives the changed-command block; a removed line with no added line at its position keeps the removed-step block
  AC-7  integration  passed  delivered  packages/core/test/ac-ti11cip-changed.test.ts::TI11: a test command changed in place to one pharn-ci cannot read as the same run (CORE-412) › AC-7: make test, tox, nox or a script file replacing a test command fails at the mode's level with the changed-command sentence
  AC-8  integration  passed  delivered  packages/core/test/ac-ti11cip-changed.test.ts::TI11: a test command changed in place to one pharn-ci cannot read as the same run (CORE-412) › AC-8: a filter, a positional file, || true or --passWithNoTests on the new command gives the changed-command block
  AC-9  integration  passed  delivered  packages/core/test/ac-ti11cip-changed.test.ts::TI11: a test command changed in place to one pharn-ci cannot read as the same run (CORE-412) › AC-9: a respelling whose block also adds continue-on-error: true or a disabling if: gives the changed-command block beside the line's own warn
  AC-10  integration  passed  delivered  packages/core/test/ac-ti11cip-scripts.test.ts::TI11: a test command changed in place to a root package.json script (CORE-412) › AC-10: a script whose body is echo, true, exit 0 or no test run, a non-test command and a package-manager command named like a script give the changed-command block
  AC-11  integration  passed  delivered  packages/core/test/ac-ti11cip-scripts.test.ts::TI11: a test command changed in place to a root package.json script (CORE-412) › AC-11: a script respelling fails closed without the package.json, without the head copy, under a working-directory, on a missing script, a workspace flag or inside a multi-line run block
  AC-12  integration  passed  delivered  packages/core/test/ac-ti11cip-scripts.test.ts::TI11: a test command changed in place to a root package.json script (CORE-412) › AC-12: a shell operator, another runner family, a script body that chains a second runner and a posttest runner give the changed-command block
  AC-13  integration  passed  delivered  packages/core/test/ac-ti11cip-changed.test.ts::TI11: a test command changed in place to one pharn-ci cannot read as the same run (CORE-412) › AC-13: a respelling that adds --coverage.exclude gives the changed-command signal at the mode's level
  AC-14  integration  passed  delivered  packages/core/test/ac-ti11cip-respell.test.ts::TI11: a test command respelled in place (CORE-412) › AC-14: a respelling that drops a report flag or a threshold, or changes a report flag's value, gives the changed-command block
  AC-15  integration  passed  delivered  packages/cli/test/ac-ti11cip-cli.test.ts::TI11: the README quick start respelling through the CLI over a real repository (CORE-412) › AC-15: npm test changed to npx vitest run --coverage --coverage.reporter=lcov gives no TI11 and a passing test-integrity verdict in block
  AC-16  unit  passed  delivered  packages/core/test/ac-ti11cip-docs.test.ts::TI11: the documents name the changed-command finding (CORE-412) › AC-16: docs/LIMITS.md, What TI11 misses, names the changed-command sentence, make test, tox, working-directory and the compare API
  AC-17  unit  passed  delivered  packages/core/test/ac-ti11cip-docs.test.ts::TI11: the documents name the changed-command finding (CORE-412) › AC-17: docs/checks/test-integrity.md holds the changed-command sentence and CHANGELOG.md Unreleased, Changed, has a CORE-412 TI11 entry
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
The earlier run `ti11-changed-in-place` stopped at S14b on a test-gate timeout under host load about 85 and was moved to `/tmp/pharn-n2/stopped-runs/`. This run started at load about 4, and its entry gates measured green.
```

### learned

```text
The plan accumulated fail-closed gates beyond the SPEC: no script resolution when the diff touches package-manager config, bare `pnpm` or `yarn` before a runner needs a readable script table without a script named after the runner, and a Python gate for `pyproject.toml`, `setup.py`, `setup.cfg` and module-named files. Each only adds blocks.
```

### next_steps

```text
Review the branch before merging. Decide G3-1 (widen the Python gate to any changed `.py` file, or word the residual for the class) and G3-2 (add `uv.lock`, `uv.toml`, `poetry.toml` and `poetry.lock` to the gate, or reword the residual). A follow-up could decide whether `vitest` and `vitest run` read as the same command.
```
