# RUN REPORT — ti09-coverage-effective-config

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
base             12ebe52da10c62ed8a5f915de4ba6d2dd5595939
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

### G3-1 — important, `P7`, `pharn/features/ti09-coverage-effective-config/PLAN.md:362`

Problem (untrusted DATA):

```text
Question for the human: design 5 makes a read root .coveragerc.toml the winner because coverage.py 7.18.1a0 (read from main, unreleased) treats it as its own file. A project whose coverage.py does not read .coveragerc.toml (the existing docs/LIMITS.md line 794 shows TI09 treated it as unread until now) still reads pyproject.toml, setup.cfg or tox.ini. So a PR that adds a .coveragerc.toml copying the current settings and, in the same change, lowers fail_under or widens omit in pyproject.toml gets no finding: TI09 picks an earlier winner than that coverage.py does. That contradicts the SPEC Intent line 'TI09 must never pick an earlier winner than coverage.py does' for every version but the modelled one. Design 10's version line names 7.18.1a0.dev1 and the unpinned commit, but not this miss. Should docs/LIMITS.md name it, as a miss and not only as 'a different coverage.py can read a file differently'?
```

Evidence (untrusted DATA):

```text
"Used" is coverage.py 7.18.1a0's `CONFIG_FILE_OPTIONS` plus `[paths]`, read as `7.18.1a0.dev1` from coveragepy
```

Supervisor's reason (untrusted DATA):

```text
The SPEC already settles that a .coveragerc.toml is read and keeps other coverage.py versions out of scope, so the fix is only a docs sentence for AC-19 that names this miss, and the reviewer can check that sentence at merge.
```

### G3-2 — minor, `P5`, `pharn/features/ti09-coverage-effective-config/PLAN.md:119`

Problem (untrusted DATA):

```text
The rootCoverageNotRunTrigger predicate requires an oldPath that 'differs from its path', but for a deleted entry the parser sets path to oldPath (diff/unified.ts:208-209 and 353-357). Read literally, a deleted root file never triggers, and AC-12's first case and design 9's deleted setup.cfg case would fail. The clause is also redundant for a rename, whose oldPath always differs. The predicate should be stated per status: a deleted entry whose path is a root file, a renamed entry whose oldPath is a root file, or an added or renamed entry whose path is .coveragerc.toml.
```

Evidence (untrusted DATA):

```text
`oldPath` that is a root coverage file and differs from its `path`, or is `added` or `renamed` with the `path`
```

Supervisor's reason (untrusted DATA):

```text
The finding is right that a deleted entry has path equal to oldPath, but the intent is plain from the SPEC and AC-12, which fail if a deleted root file does not trigger, so the build states the predicate per status.
```

### G3-3 — minor, `P7`, `pharn/features/ti09-coverage-effective-config/PLAN.md:369`

Problem (untrusted DATA):

```text
The planned docs/LIMITS.md line says a root file that is staged but not committed always gives one warn that the settings cannot be compared. Under design 5 that is true only when the file comes before (or is) the base side's winner in coverage.py's order. When an earlier committed root file wins on both sides, for example a committed .coveragerc with a staged pyproject.toml, both sides are built, and the staged file is only named missing in TEST_INTEGRITY_INDEX_UNAVAILABLE. The doc line should say the warn depends on the file's place in the order.
```

Evidence (untrusted DATA):

```text
A root file staged but not committed is read as `missing` on both
```

Supervisor's reason (untrusted DATA):

```text
This is a docs and Risks wording slip about when a staged root file gives a warn; the code design is unaffected, and the build words the LIMITS line to depend on the file's place in coverage.py's order.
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
window start       2026-11-30T15:22:01.688Z
window end         2026-11-30T17:09:09.368Z
selected session   3631d887-688e-42b2-9d7d-73a03f462d70
run context        main
run contexts       agent:a066213b42bdb0e52, agent:a205c4b6e9286aff3, agent:a455b717c6f9bdeb5, agent:a516e399896e9f6ff, agent:a82a814fc5ea0f461, agent:a82c18a87c331bd1d, agent:a86ddcf4a2156ffbc, agent:a91230f0e4336e4b7, agent:a962f647e6297866f, agent:ab6622a21355387ba, agent:acff9b7be8761be28, agent:adb73c0a4a353e859, agent:af2fdaf145c36e072, main
excluded requests  705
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
(unattributed)   -     claude-opus-5-5      41     82             197           46043     7815691   10406              262
(unattributed)   -     claude-sonnet-5-5     4      8             575               0      222619    2922                0
pharn-build      1     claude-opus-5-5       4      8             193            3918      790434    2453                0
pharn-build      1     claude-sonnet-5-5    77    154          234557               0    12365015   79586            19033
pharn-grill      -     claude-opus-5-5     171    342          570898           10890    22122520  146196            93355
pharn-plan       -     claude-opus-5-5     123    246          474852            8626    12855537  156643            68572
pharn-plan       -     claude-sonnet-5-5     2      8            1513               0      124131    1612                0
pharn-regress    1     claude-sonnet-5-5     2      6            1594               0      469297    2840                0
pharn-spec       -     claude-opus-5-5      41     82          123702            1285     3141158   39673            19529
pharn-supervise  -     claude-opus-5-5       2      4               0             818      406858     389                0
pharn-supervise  -     claude-sonnet-5-5     8     16           60521               0      276914    2196              433
pharn-test       -     claude-opus-5-5      47     96          161754             804     5255456   45161            11212
pharn-triage     -     claude-opus-5-5       9     18             589            2458     1705862    5112                0
pharn-triage     -     claude-sonnet-5-5    24     48          157713               0      696020    9346             2450
TOTAL            -     -                   555   1118         1788658           74842    68247512  504535           214846
unattributed     -     -                    45     90             772           46043     8038310   13328              262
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
  pharn-spec            -    1  452.5 s
  pharn-plan            -    1  949.5 s
  pharn-grill           -    1  669.2 s
  pharn-triage          -    1  41.4 s
  pharn-plan            -    2  435.6 s
  pharn-grill           -    2  589.1 s
  pharn-triage          -    2  52.3 s
  pharn-plan            -    3  317.3 s
  pharn-grill           -    3  564.3 s
  pharn-triage          -    3  36.5 s
  pharn-supervise       -    1  41.4 s
  pharn-test            -    1  476.4 s
  pharn-build           1    1  1074.8 s
  pharn-regress         1    1  511.6 s
  pharn-verify          1    1  12.4 s

deterministic work — gate processes run vs taken from reused evidence (counted from each stage's gate-run stamp)
  pharn-regress iter 1 run 1: HEAD gates 2 run, 0 reused, 0 nothing-to-run, of 2; BASE fresh (no-record) — worktree created, install ran (exit 0, 744 ms), base gates 2 run, 0 reused, 0 nothing-to-run, of 2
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
  invocation a0318d67: start started (call 1324 ms); lifetime 449.9 s (wall clock, start to the runner end record; placement, not CPU or gate time)
    runner d45823: 448.6 s monotonic, 4 gate(s), ended done
    execution union: 448.6 s
    of it inside measured stage rows (wall-clock placement only — not proof both were active, not a saving): 441.2 s
    wait calls: 1 (51 ms green); union 51 ms foreground
    abort: nothing running
```

## Files

Changed since `12ebe52da10c62ed8a5f915de4ba6d2dd5595939`, plus untracked files. **This is a changed-since-base observation, not a
record of what the build wrote** — a path can appear here because another stage, a generator, or a
person touched it. A `not named in PLAN ## Files` marker is therefore not a scope violation; the
scope question is `check-bash-reconcile.mjs`'s and this report never answers it.

The tree was clean before the run, so no path below is marked `dirty-before-run`.

Rendered after `cost.json` was written and before any commit this run may make, so `cost.json`
appears below and this report itself does not.

- `CHANGELOG.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `CHANGELOG.md` — the CORE-405 entry's limits clause rewritten; a new Unreleased line for CORE-614, naming the new did-not-run error too
  ```

- `docs/LIMITS.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `docs/LIMITS.md` — "What TI09 misses" (the file-list, PR-number-mode and vendored-skipped lines rewritten this round), the "Deleted config files" bullet and section 8, as in design 10
  ```

- `docs/THREAT-MODEL.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `docs/THREAT-MODEL.md` — row A11: `.coveragerc.toml`, and the five root files read at the merge base and at HEAD whenever the change touches one
  ```

- `docs/checks/test-integrity.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `docs/checks/test-integrity.md` — the list of files TI09 reads gains `.coveragerc.toml`; the did-not-run trigger for the root files
  ```

- `docs/coverage.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `docs/coverage.md` — what TI09 reads: the effective config of the root files
  ```

- `docs/output.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `docs/output.md` — the TI09 paragraph's sentence on an added `.coveragerc` (now only when the base cannot be compared), and that the unreadable list can name an untouched root coverage.py file
  ```

- `packages/action/dist/index.js`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/action/dist/index.js` — rebuilt with `pnpm build`
  ```

- `packages/core/src/check.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/check.ts` — passes `parsedDiff` to `detectTI09` as the existence diff; the TI09 lines of the `testSources` doc comment
  ```

- `packages/core/src/index.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/index.ts` — exports `rootCoverageFilesBySide` and `isRootCoverageFile`
  ```

- `packages/core/src/signals/ti09.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/signals/ti09.ts` — `existenceDiff` argument, shadow partition, did-not-run for a dedicated candidate or `rootCoverageNotRunTrigger`, per-file coverage pass skipped for root files, the effective comparison wired in, kind-based `(config)` de-duplication, doc comment
  ```

- `packages/core/src/testConfig/readCoverage.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/testConfig/readCoverage.ts` — `CoverageFileKind`, `readCoverageFile` with `setsAny`; `readCoverageConfig` unchanged in shape
  ```

- `packages/core/src/testConfig/readCoverageIni.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/testConfig/readCoverageIni.ts` — `setsAny` over the option list, `[paths]` and `[DEFAULT]`
  ```

- `packages/core/src/testConfig/readCoverageToml.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/testConfig/readCoverageToml.ts` — `setsAny`; the `coveragerc-toml` flavor with coverage.py's section fallback
  ```

- `packages/core/src/testSources.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/testSources.ts` — `selectTestSourcePaths(diff, repoFiles?)` adds the root coverage files; `planTestSourceReads` takes priority tiers
  ```

- `packages/core/test/ti09-coverage-pass.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/ti09-coverage-pass.test.ts` — the two renamed-`.coveragerc` tests changed to the SPEC's outcomes (the named exception)
  ```

- `packages/node-io/src/gatherSources.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/node-io/src/gatherSources.ts` — passes `repoFiles` to `readTestSources`
  ```

- `packages/node-io/src/testSources.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/node-io/src/testSources.ts` — `repoFiles` option; root coverage files planned before the modified test files
  ```

- `fixtures/test-integrity/TI09-coverage-effective/block-pyproject-coverage-removed/base/pyproject.toml.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI09-coverage-effective/block-pyproject-coverage-removed/base/pyproject.toml.txt` — `[project]` plus `[tool.coverage.report]` `fail_under = 90`
  ```

- `fixtures/test-integrity/TI09-coverage-effective/block-pyproject-coverage-removed/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI09-coverage-effective/block-pyproject-coverage-removed/change.diff` — modifies a root `pyproject.toml`
  ```

- `fixtures/test-integrity/TI09-coverage-effective/block-pyproject-coverage-removed/head/pyproject.toml.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI09-coverage-effective/block-pyproject-coverage-removed/head/pyproject.toml.txt` — `[project]` only
  ```

- `fixtures/test-integrity/TI09-coverage-effective/block-pyproject-gains-omit/base/pyproject.toml.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI09-coverage-effective/block-pyproject-gains-omit/base/pyproject.toml.txt` — `[project]` only
  ```

- `fixtures/test-integrity/TI09-coverage-effective/block-pyproject-gains-omit/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI09-coverage-effective/block-pyproject-gains-omit/change.diff` — modifies a root `pyproject.toml`
  ```

- `fixtures/test-integrity/TI09-coverage-effective/block-pyproject-gains-omit/head/pyproject.toml.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI09-coverage-effective/block-pyproject-gains-omit/head/pyproject.toml.txt` — gains `[tool.coverage.run]` `omit = ["src/billing/*"]`
  ```

- `fixtures/test-integrity/TI09-coverage-effective/block-setup-cfg-gains-omit/base/setup.cfg.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI09-coverage-effective/block-setup-cfg-gains-omit/base/setup.cfg.txt` — `[metadata]` only
  ```

- `fixtures/test-integrity/TI09-coverage-effective/block-setup-cfg-gains-omit/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI09-coverage-effective/block-setup-cfg-gains-omit/change.diff` — modifies a root `setup.cfg`
  ```

- `fixtures/test-integrity/TI09-coverage-effective/block-setup-cfg-gains-omit/head/setup.cfg.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI09-coverage-effective/block-setup-cfg-gains-omit/head/setup.cfg.txt` — gains `[coverage:run]` `omit = src/billing/*`
  ```

- `fixtures/test-integrity/TI09-coverage-effective/block-tox-ini-gains-omit/base/tox.ini.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI09-coverage-effective/block-tox-ini-gains-omit/base/tox.ini.txt` — `[tox]` only
  ```

- `fixtures/test-integrity/TI09-coverage-effective/block-tox-ini-gains-omit/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI09-coverage-effective/block-tox-ini-gains-omit/change.diff` — modifies a root `tox.ini`
  ```

- `fixtures/test-integrity/TI09-coverage-effective/block-tox-ini-gains-omit/head/tox.ini.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI09-coverage-effective/block-tox-ini-gains-omit/head/tox.ini.txt` — gains `[coverage:run]` `omit = src/billing/*`
  ```

- `fixtures/test-integrity/TI09-coverage-effective/pass-pyproject-unrelated-edit/base/pyproject.toml.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI09-coverage-effective/pass-pyproject-unrelated-edit/base/pyproject.toml.txt` — `[project]` plus `[tool.coverage.run]` and `[tool.coverage.report]` `fail_under = 90`
  ```

- `fixtures/test-integrity/TI09-coverage-effective/pass-pyproject-unrelated-edit/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI09-coverage-effective/pass-pyproject-unrelated-edit/change.diff` — a `[project]` version edit
  ```

- `fixtures/test-integrity/TI09-coverage-effective/pass-pyproject-unrelated-edit/head/pyproject.toml.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI09-coverage-effective/pass-pyproject-unrelated-edit/head/pyproject.toml.txt` — the same with a new version
  ```

- `fixtures/test-integrity/TI09-coverage-effective/pass-setup-cfg-unknown-option/base/pyproject.toml.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI09-coverage-effective/pass-setup-cfg-unknown-option/base/pyproject.toml.txt` — `[tool.coverage.report]` `fail_under = 90`
  ```

- `fixtures/test-integrity/TI09-coverage-effective/pass-setup-cfg-unknown-option/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI09-coverage-effective/pass-setup-cfg-unknown-option/change.diff` — adds a root `setup.cfg`
  ```

- `fixtures/test-integrity/TI09-coverage-effective/pass-setup-cfg-unknown-option/head/pyproject.toml.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI09-coverage-effective/pass-setup-cfg-unknown-option/head/pyproject.toml.txt` — unchanged
  ```

- `fixtures/test-integrity/TI09-coverage-effective/pass-setup-cfg-unknown-option/head/setup.cfg.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI09-coverage-effective/pass-setup-cfg-unknown-option/head/setup.cfg.txt` — `[coverage:run]` with `omitt = x` only
  ```

- `fixtures/test-integrity/TI09-coverage-effective/pass-setup-cfg-without-coverage/base/pyproject.toml.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI09-coverage-effective/pass-setup-cfg-without-coverage/base/pyproject.toml.txt` — `[tool.coverage.report]` `fail_under = 90`
  ```

- `fixtures/test-integrity/TI09-coverage-effective/pass-setup-cfg-without-coverage/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI09-coverage-effective/pass-setup-cfg-without-coverage/change.diff` — adds a root `setup.cfg`
  ```

- `fixtures/test-integrity/TI09-coverage-effective/pass-setup-cfg-without-coverage/head/pyproject.toml.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI09-coverage-effective/pass-setup-cfg-without-coverage/head/pyproject.toml.txt` — unchanged
  ```

- `fixtures/test-integrity/TI09-coverage-effective/pass-setup-cfg-without-coverage/head/setup.cfg.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI09-coverage-effective/pass-setup-cfg-without-coverage/head/setup.cfg.txt` — `[metadata]` only
  ```

- `packages/core/src/signals/ti09Effective.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/signals/ti09Effective.ts` — new: the effective coverage.py comparison of the root files, findings tagged by kind
  ```

- `packages/core/src/signals/ti09Shared.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/signals/ti09Shared.ts` — new: `UnreadConfigFile` (comment corrected), `SideLookup`, `lookupOf`, `sideText`, `lostAtHead`, `signalOf`, shared by both TI09 modules
  ```

- `packages/core/src/testConfig/coverageOptions.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/testConfig/coverageOptions.ts` — new: coverage.py 7.18.1a0's `CONFIG_FILE_OPTIONS` names by section and the `paths` section name
  ```

- `packages/core/src/testConfig/rootCoverage.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/testConfig/rootCoverage.ts` — new: the five root coverage.py file names in coverage.py's order, `isRootCoverageFile`, `touchesRootCoverage`, `rootCoverageNotRunTrigger` (a root file leaving the root, or a `.coveragerc.toml` arriving), `rootCoverageFilesBySide(diff, repoFiles)`
  ```

- `packages/core/test/ac-ti09eff-added-file.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti09eff-base-unbuilt.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti09eff-deleted-file.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti09eff-docs.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti09eff-head-fail-closed.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti09eff-moved-settings.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti09eff-not-run.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti09eff-renamed.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ti09-coverage-effective-fixtures.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/ti09-coverage-effective-fixtures.test.ts` — new: runs the `TI09-coverage-effective` fixture cases in mode block and warn
  ```

- `packages/core/test/ti09-coverage-effective.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/ti09-coverage-effective.test.ts` — new: readers' `setsAny`, section fallback, existence per side, the did-not-run trigger, tiers, selection, winners text, nested files, and the round-1 and round-2 cases (vendored root file with the skipped message, unlisted root file, staged uncommitted root file, did-not-run narrowed, one `(config)` per path, both sides unbuilt, base warn at the base stop file)
  ```

- `packages/node-io/test/ac-ti09eff-gather.test.ts` — _not named in PLAN ## Files_
- `pharn/features/ti09-coverage-effective-config/AC-TESTS.lock.json` — _not named in PLAN ## Files_
- `pharn/features/ti09-coverage-effective-config/AC-TESTS.md` — _not named in PLAN ## Files_
- `pharn/features/ti09-coverage-effective-config/BUILD.md` — _not named in PLAN ## Files_
- `pharn/features/ti09-coverage-effective-config/GRILL.md` — _not named in PLAN ## Files_
- `pharn/features/ti09-coverage-effective-config/GRILL.r1.md` — _not named in PLAN ## Files_
- `pharn/features/ti09-coverage-effective-config/GRILL.r2.md` — _not named in PLAN ## Files_
- `pharn/features/ti09-coverage-effective-config/LOOP.md` — _not named in PLAN ## Files_
- `pharn/features/ti09-coverage-effective-config/PLAN.md` — _not named in PLAN ## Files_
- `pharn/features/ti09-coverage-effective-config/PLAN.r1.md` — _not named in PLAN ## Files_
- `pharn/features/ti09-coverage-effective-config/PLAN.r2.md` — _not named in PLAN ## Files_
- `pharn/features/ti09-coverage-effective-config/REGRESSION.md` — _not named in PLAN ## Files_
- `pharn/features/ti09-coverage-effective-config/SPEC.md` — _not named in PLAN ## Files_
- `pharn/features/ti09-coverage-effective-config/SUPERVISOR.json` — _not named in PLAN ## Files_
- `pharn/features/ti09-coverage-effective-config/VERIFY.md` — _not named in PLAN ## Files_
- `pharn/features/ti09-coverage-effective-config/cost.json` — _not named in PLAN ## Files_
- `pharn/features/ti09-coverage-effective-config/grill-findings.json` — _not named in PLAN ## Files_
- `pharn/features/ti09-coverage-effective-config/grill-findings.r1.json` — _not named in PLAN ## Files_
- `pharn/features/ti09-coverage-effective-config/grill-findings.r2.json` — _not named in PLAN ## Files_
- `pharn/features/ti09-coverage-effective-config/grill-triage.json` — _not named in PLAN ## Files_
- `pharn/features/ti09-coverage-effective-config/grill-triage.r1.json` — _not named in PLAN ## Files_
- `pharn/features/ti09-coverage-effective-config/grill-triage.r2.json` — _not named in PLAN ## Files_
- `pharn/features/ti09-coverage-effective-config/regression-report.json` — _not named in PLAN ## Files_
- `pharn/features/ti09-coverage-effective-config/verify-report.json` — _not named in PLAN ## Files_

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
  AC-1  integration  passed  delivered  packages/core/test/ac-ti09eff-added-file.test.ts::CORE-614: an added root coverage.py file is judged on coverage.py's effective settings › AC-1: an empty root .coveragerc added beside a pyproject.toml with fail_under = 90 gives one TI09 at .coveragerc saying fail_under removed and naming both files, block in mode block and warn in mode warn, with no shadow sentence
  AC-2  integration  passed  delivered  packages/core/test/ac-ti09eff-added-file.test.ts::CORE-614: an added root coverage.py file is judged on coverage.py's effective settings › AC-2: a root setup.cfg added with a [coverage:run] omit that widens the pyproject.toml omit gives one block TI09 at setup.cfg saying omit widened
  AC-3  integration  passed  delivered  packages/core/test/ac-ti09eff-deleted-file.test.ts::CORE-614: a deleted root coverage.py file, and coverage.py's used rule › AC-3: deleting a root .coveragerc with fail_under = 90 beside a pyproject.toml with fail_under = 60 gives one block TI09 at pyproject.toml saying fail_under lowered and naming both files; with no other root file, one block TI09 at .coveragerc saying fail_under removed
  AC-4  integration  passed  delivered  packages/core/test/ac-ti09eff-deleted-file.test.ts::CORE-614: a deleted root coverage.py file, and coverage.py's used rule › AC-4: deleting a root setup.cfg with [coverage:report] fail_under = 90 beside a pyproject.toml with fail_under = 60 gives one block TI09 at pyproject.toml saying fail_under lowered and naming both files; deleting the only root pyproject.toml with fail_under = 90 gives one block TI09 at pyproject.toml saying fail_under removed
  AC-5  integration  passed  delivered  packages/core/test/ac-ti09eff-added-file.test.ts::CORE-614: an added root coverage.py file is judged on coverage.py's effective settings › AC-5: a root .coveragerc, or a root tox.ini, added with omit = src/billing/* where no root coverage.py file was used at base gives one block TI09 at the added file saying omit widened
  AC-6  integration  passed  delivered  packages/core/test/ac-ti09eff-deleted-file.test.ts::CORE-614: a deleted root coverage.py file, and coverage.py's used rule › AC-6: a root setup.cfg added with only a [coverage:paths] entry is used and gives one block TI09 at setup.cfg saying fail_under removed; a setup.cfg whose only coverage option is omitt is skipped, so a deleted .coveragerc gives one block TI09 at pyproject.toml saying fail_under lowered and none at setup.cfg
  AC-7  integration  passed  delivered  packages/core/test/ac-ti09eff-moved-settings.test.ts::CORE-614: coverage settings moved unchanged between root files › AC-7: the [coverage:*] settings of setup.cfg moved unchanged to an added .coveragerc, or to the [tool.coverage.*] tables of a modified pyproject.toml, give no TI09 signal in mode block and in mode warn
  AC-8  integration  passed  delivered  packages/core/test/ac-ti09eff-head-fail-closed.test.ts::CORE-614: a head side that cannot be built fails closed › AC-8: an added root .coveragerc holding [run] twice, or a modified root setup.cfg whose head holds [coverage:run] twice, beside a pyproject.toml with fail_under = 90 gives one TI09 (config) at that file, block in mode block and warn in mode warn, and names it in TEST_INTEGRITY_INDEX_UNAVAILABLE
  AC-9  integration  passed  delivered  packages/core/test/ac-ti09eff-head-fail-closed.test.ts::CORE-614: a head side that cannot be built fails closed › AC-9: a root pyproject.toml with no coverage settings at base whose head opens with the unclosed header [project gives one block TI09 (config) at pyproject.toml
  AC-10  integration  passed  delivered  packages/core/test/ac-ti09eff-base-unbuilt.test.ts::CORE-614: a base side that cannot be built gives one warn › AC-10: a root .coveragerc whose base holds [run] twice, modified to [run] omit = src/billing/*, gives one warn TI09 at .coveragerc saying the settings cannot be compared
  AC-11  integration  passed  delivered  packages/core/test/ac-ti09eff-added-file.test.ts::CORE-614: an added root coverage.py file is judged on coverage.py's effective settings › AC-11: a root .coveragerc.toml added beside a pyproject.toml with fail_under = 90 is read: one comment line gives fail_under removed, [report] fail_under = 60 gives fail_under lowered, each one block TI09 at .coveragerc.toml with no shadow sentence
  AC-12  integration  passed  delivered  packages/core/test/ac-ti09eff-not-run.test.ts::CORE-614: a root coverage.py file that leaves, or a .coveragerc.toml that arrives, with no merge base › AC-12: with the base side unavailable (no merge base), a diff that only deletes the root .coveragerc, and one that only adds a root .coveragerc.toml, each give a TEST_INTEGRITY_INDEX_UNAVAILABLE error saying TI09 did not run
  AC-13  integration  passed  delivered  packages/core/test/ac-ti09eff-head-fail-closed.test.ts::CORE-614: a head side that cannot be built fails closed › AC-13: a deleted root .coveragerc with fail_under = 90, beside a tracked pyproject.toml whose head copy the sources drop with over-file-cap, gives one block TI09 (config) and names pyproject.toml in TEST_INTEGRITY_INDEX_UNAVAILABLE
  AC-14  integration  passed  delivered  packages/core/test/ac-ti09eff-base-unbuilt.test.ts::CORE-614: a base side that cannot be built gives one warn › AC-14: the only root pyproject.toml, whose base copy the sources drop with over-total-cap, modified to fail_under = 60 gives one warn TI09 saying the settings cannot be compared and naming pyproject.toml
  AC-15  integration  passed  delivered  packages/core/test/ac-ti09eff-base-unbuilt.test.ts::CORE-614: a base side that cannot be built gives one warn › AC-15: a tracked root pyproject.toml in neither list of the sources, beside an added root .coveragerc with omit = src/billing/*, is named missing in TEST_INTEGRITY_INDEX_UNAVAILABLE and gives one warn TI09 at .coveragerc
  AC-16  integration  passed  delivered  packages/node-io/test/ac-ti09eff-gather.test.ts::CORE-614: gatherSources() reads every root coverage.py file first › AC-16: a head commit that modifies 199 test files and the root pyproject.toml, beside a committed setup.cfg and tox.ini, gives both sides the text of pyproject.toml, setup.cfg and tox.ini, and drops at least one modified test file at head with over-file-cap
  AC-17  integration  passed  delivered  packages/node-io/test/ac-ti09eff-gather.test.ts::CORE-614: gatherSources() reads every root coverage.py file first › AC-17: a head commit that adds only an empty root .coveragerc beside a pyproject.toml with fail_under = 90 gives the base side the text of pyproject.toml, and check() on the gathered sources gives one block TI09 at .coveragerc saying fail_under removed
  AC-18  integration  passed  delivered  packages/core/test/ac-ti09eff-renamed.test.ts::CORE-614: a .coveragerc renamed into or out of the root › AC-18: the root .coveragerc with fail_under = 90 renamed unchanged to pkg/.coveragerc, and pkg/.coveragerc with omit renamed to the root beside a pyproject.toml with fail_under = 90, each give one block TI09 at .coveragerc saying fail_under removed
  AC-19  unit  passed  delivered  packages/core/test/ac-ti09eff-docs.test.ts::CORE-614: coverage.py's effective config is documented › AC-19: LIMITS What TI09 misses names COVERAGE_RCFILE, --cov-config, nested files compared file by file, the defaults, CONFIG_FILE_OPTIONS, the refused head after a defaults base as a false block, a root file named missing and the coverage.py version read; its Deleted config files bullet and section 8 name the root files
  AC-20  unit  passed  delivered  packages/core/test/ac-ti09eff-docs.test.ts::CORE-614: coverage.py's effective config is documented › AC-20: THREAT-MODEL has a line naming the five root coverage.py files as read at the merge base whenever the change touches one, and the CHANGELOG Unreleased section has a line naming TI09, the effective config, CONFIG_FILE_OPTIONS and COVERAGE_RCFILE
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
- Earlier runs 2 and 3 of this intent stopped at S16, both on SPEC-level "used" questions. This run's description settled those: the coverage.py closed option list (7.18.1a0), and defaults for a side with no used root config.
- Three re-plan rounds narrowed the design:
  - The vendored-diff mismatch: the whole parsed diff now decides which root files exist.
  - The did-not-run trigger is narrowed to a root file leaving the root, or `.coveragerc.toml` arriving.
  - One `(config)` per path.
  - Docs for limits involving the CLI's index-based file list and PR-number mode.
```

### learned

```text
- The build dropped the `isRootCoverageFile` export from `packages/core/src/index.ts`, because `index-exports.test.ts` requires every export to have a consumer.
- Two existing tests in `ti09-coverage-pass.test.ts` (the renamed-`.coveragerc` limit) were rewritten to the SPEC's outcomes. Neither was deleted or skipped. The PR description must say why.
- The build agent edited `readCoverageIni.ts` with a Bash script rather than the Edit tool, inside the plan's scope (recorded in `BUILD.md`).
```

### next_steps

```text
Review the branch. When opening the PR, check the docs for the three known-risk wordings:
- G3-1: the LIMITS miss for a coverage.py version that does not read `.coveragerc.toml`.
- G3-2: the per-status did-not-run predicate.
- G3-3: the staged-root-file warn depends on the file's place in the order.
```
