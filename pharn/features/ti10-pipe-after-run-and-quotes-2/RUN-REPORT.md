# RUN REPORT — ti10-pipe-after-run-and-quotes-2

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
iterations       2
blocked          none
base             3019cf9fd40543cfbac78cac541373faab0df081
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

### G3-1 — minor, `P1`, `pharn/features/ti10-pipe-after-run-and-quotes-2/PLAN.md:325`

Problem (untrusted DATA):

```text
The Rule 1 clause that no command of the pipeline runs tests is pinned only for a later command (`vitest run && cat a | npm test`, and `ls | xargs vitest`, which `xargs` blocks anyway), never for the FIRST command of the pipeline, which the SPEC names separately ('a pipeline whose first command, or any command, runs tests'). A build that applies the test only after the first `|`, for example by setting `pipelineExcusable` in mechanic 2 and skipping mechanic 3 for that command, would excuse `vitest run && vitest run --coverage | coveralls` and `npm test && npm run test:cov | coveralls` while every planned test and AC test still passes. Run in this grill through `check()` on today's tree, on both readings: each of these two values and `vitest run && npm test | tee log` gives exactly one block TI10 at line 7 with the pipe sentence, so each can be added to step 4 as a pin that holds before and after the build.
```

Evidence (untrusted DATA):

```text
- no command of the pipeline runs tests, by the same test; ... Rule 1: ... `vitest run && cat a | npm test`; `vitest run && cat list.txt | xargs node`
```

Supervisor's reason (untrusted DATA):

```text
Read in this stage: the plan's Rule 1 and its mechanic 3 apply the no-test-run test to every command of the pipeline, the first included, so a build that follows the plan keeps the block; what is missing is a test that would catch a build that skips the first command. No acceptance criterion depends on it. It can stay open as a named risk because the check at merge is cheap and exact: read that the scan applies the test to the command that starts the pipeline, and run, or add as pins, `vitest run && vitest run --coverage | coveralls`, `npm test && npm run test:cov | coveralls` and `vitest run && npm test | tee log`, each of which must give exactly one pipe block on both readings. If one of them gives no TI10, the change loosens the gate outside the two forms and must not merge as it is.
```

### G3-4 — minor, `P7`, `pharn/features/ti10-pipe-after-run-and-quotes-2/PLAN.md:705`

Problem (untrusted DATA):

```text
The reworded closing sentence of the exit-status bullet (G2-2) says that a flag written in quotes at base excuses that flag at head only when the head writes it in quotes too, but the plan's own rule makes that false for a flag inside a quoted command string: `sh -c 'vitest run --exclude dist'` to `vitest run --exclude lib` is excused, because the old reading finds `--exclude` at base, the kept set adds it to the base quote reading, and both clauses of the report test are then false (today's result, no TI10 on both readings, re-run in this grill). The excused-by-key sentence of the same step has the exact wording ('A flag that only the quote reading finds at base'); the closing sentence should use it, so that the docs say nothing the change makes false.
```

Evidence (untrusted DATA):

```text
a pipe at base that is not counted (inside quotes, or in the pipeline after the run) excuses no pipe at head, and a flag written in quotes at base excuses that flag at head only when it is written in quotes there too
```

Supervisor's reason (untrusted DATA):

```text
Traced in this stage from the plan's report test: for the base `sh -c 'vitest run --exclude dist'` the old reading finds the flag, the kept set puts its kind in the base's quote reading, and an unquoted `--exclude` at head is then not reported, so the planned closing sentence of the exit-status bullet claims a block for this pair that TI10 does not give. The behaviour equals today's and neither docs criterion (AC-8, AC-9) reads that sentence, so the build can go on; the cost is one docs sentence that is too broad, beside a bullet that already has the exact wording. It can stay open as a named risk: before merge the sentence in docs/LIMITS.md, and the CHANGELOG line if it says the same, is reworded to speak of a flag that only the quote reading finds at base, so that the docs say nothing the change makes false (a SPEC constraint, which the build as planned would not meet for this one sentence).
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
window start       2026-12-08T17:20:54.113Z
window end         2026-12-08T20:46:01.052Z
selected session   51050ce3-e19c-4e05-98c5-0057cd1e6e2a
run context        main
run contexts       agent:a0b38222713ff624b, agent:a1181a6b5790b93fa, agent:a1d976bff539f9d67, agent:a1dab4f1a1a2f15b2, agent:a20dc2f0bb93e093d, agent:a50be0e79193af040, agent:a579279d51d062710, agent:a65a0fc21a3e84ab0, agent:a87903024444d5a5f, agent:a8f37e2dee2f92b55, agent:aaa56568c3c06bf68, agent:adbd8cde01e4dd06f, agent:ae99b91e5ac1bd752, agent:af4a8ff61bffa7e92, main
excluded requests  357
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
(unattributed)   -     claude-fable-5-2      3      6             636               0      361199    3304                0
(unattributed)   -     claude-opus-5-5      30     60               0           54595     6865628    8280              749
(unattributed)   -     claude-sonnet-5-5    14     28               0            5517     2517403    3086              177
pharn-build      1     claude-opus-5-5       7     14             207            5186     1522464    3030                0
pharn-build      1     claude-sonnet-5-5    70    140          202953               0     9937314   66774            18860
pharn-build      2     claude-opus-5-5       6     12               0            2611     1451627    1218                0
pharn-build      2     claude-sonnet-5-5    35     70          136823               0     3673131   35485             1220
pharn-grill      -     claude-opus-5-5     131    266          828304          165234    18421091  167776           115114
pharn-grill      -     claude-sonnet-5-5     7     14               0            8484     1315522    1635                0
pharn-plan       -     claude-fable-5-2      2      4             422               0      347511    3669                0
pharn-plan       -     claude-opus-5-5      99    200          590249             836    11819916  210506            75022
pharn-plan       -     claude-sonnet-5-5     8     16               0           10202     1453988    2883              852
pharn-regress    1     claude-opus-5-5       1      2               0            3077      233090     447              121
pharn-regress    1     claude-sonnet-5-5     1      2             197               0      202953    1648                0
pharn-regress    2     claude-opus-5-5       1      2               0            2036      243306     317               26
pharn-regress    2     claude-sonnet-5-5     2      6             941               0      273950    1204                0
pharn-spec       -     claude-fable-5-2     41     82          236827               0     5463276   94091            58777
pharn-spec       -     claude-sonnet-5-5     3      6               0            1852      511474     877               85
pharn-supervise  -     claude-fable-5-2     13     26          108311               0      788823   17922            13381
pharn-supervise  -     claude-opus-5-5       2      4               0             976      444098     411                0
pharn-test       -     claude-opus-5-5      42     84          141526            3087     4118247   33412            13672
pharn-triage     -     claude-fable-5-2     34     68          359074               0     2170525   59949            42726
pharn-triage     -     claude-opus-5-5       9     18             631            7541     1874176    5540                0
pharn-triage     -     claude-sonnet-5-5     3      6               0            3351      550206     720               35
TOTAL            -     -                   564   1136         2607101          274585    76560918  724184           340817
unattributed     -     -                    47     94             636           60112     9744230   14670              926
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
  pharn-spec            -    1  906.0 s
  pharn-plan            -    1  789.1 s
  pharn-grill           -    1  500.9 s
  pharn-triage          -    1  179.0 s
  pharn-plan            -    2  701.9 s
  pharn-grill           -    2  1926.3 s
  pharn-triage          -    2  182.0 s
  pharn-plan            -    3  423.1 s
  pharn-grill           -    3  620.8 s
  pharn-triage          -    3  246.5 s
  pharn-supervise       -    1  181.3 s
  pharn-test            -    1  383.7 s
  pharn-build           1    1  1846.8 s
  pharn-regress         1    1  567.7 s
  pharn-verify          1    1  23.8 s
  pharn-build           2    1  2321.5 s
  pharn-regress         2    1  268.0 s
  pharn-verify          2    1  12.7 s

deterministic work — gate processes run vs taken from reused evidence (counted from each stage's gate-run stamp)
  pharn-regress iter 1 run 1: HEAD gates 2 run, 0 reused, 0 nothing-to-run, of 2; BASE fresh (no-record) — worktree created, install ran (exit 0, 800 ms), base gates 2 run, 0 reused, 0 nothing-to-run, of 2
  pharn-verify iter 1 run 1: gates 3 run, 2 reused, 0 nothing-to-run, of 5
  pharn-regress iter 2 run 1: HEAD gates 2 run, 0 reused, 0 nothing-to-run, of 2; BASE REUSED (no worktree, no install, 0 base gate processes; 2 results from earlier evidence)
  pharn-verify iter 2 run 1: gates 3 run, 2 reused, 0 nothing-to-run, of 5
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
  invocation e5a5329f: start started (call 1354 ms); lifetime 375.7 s (wall clock, start to the runner end record; placement, not CPU or gate time)
    runner 31b873: 374.3 s monotonic, 4 gate(s), ended done
    execution union: 374.3 s
    of it inside measured stage rows (wall-clock placement only — not proof both were active, not a saving): 369.7 s
    wait calls: 1 (48 ms green); union 47 ms foreground
    abort: nothing running
```

## Files

Changed since `3019cf9fd40543cfbac78cac541373faab0df081`, plus untracked files. **This is a changed-since-base observation, not a
record of what the build wrote** — a path can appear here because another stage, a generator, or a
person touched it. A `not named in PLAN ## Files` marker is therefore not a scope violation; the
scope question is `check-bash-reconcile.mjs`'s and this report never answers it.

The tree was clean before the run, so no path below is marked `dirty-before-run`.

Rendered after `cost.json` was written and before any commit this run may make, so `cost.json`
appears below and this report itself does not.

- `CHANGELOG.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `CHANGELOG.md` — one line under the existing `### Fixed` of Unreleased
  ```

- `docs/LIMITS.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `docs/LIMITS.md` — "What TI10 misses": the escapes bullet (examples in words), the Quotes bullet (the switches, what a quoted command string still hides and what is still read in it, `cmd.exe`, a script shell chosen by `.npmrc` or yarn), the excused pipe and the honest pipes that still block, the reworded closing sentence of the exit-status bullet, the one false block left, the excused-by-key sentences
  ```

- `docs/PRECISION.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `docs/PRECISION.md` — a new section for the corpus re-run after this rule change, with how its rows were attributed and the attribution's blind spot (only when the build runs the corpus)
  ```

- `docs/checks/test-integrity.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `docs/checks/test-integrity.md` — the TI10 row of the signal table
  ```

- `fixtures/test-integrity/TI10/block-pipe-after-and-upload/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI10/block-pipe-after-and-upload/change.diff` (delete) — renamed on purpose to `pass-pipe-after-and-upload`; after `apply-plan-deletions.mjs` and before the Step 4 gate the build runs `rmdir` on the emptied directory, or stops and reports it (step 2)
  ```

- `packages/action/dist/index.js`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/action/dist/index.js` — rebuilt with `pnpm build`
  ```

- `packages/core/src/signals/ti10.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/signals/ti10.ts` — `BACKSLASH`, `CONTROL_WORDS` and `quoteModel` (the backslash-`u` rule, the quote runs, the switches, the brackets, the control-word test, a doc comment naming the other two quote readers), the quote state and the pipe-after-the-run pipeline logic in the scan, the kinds kept from the old reading, both readings per value, the two-reading report test in both comparisons, and the doc comments of `scanKinds` and `detectTI10`
  ```

- `packages/core/test/ti10-case-fixtures.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/ti10-case-fixtures.test.ts` — remove the `block-pipe-after-and-upload` entry and its comment from `DOCUMENTED_LIMITS`, nothing else
  ```

- `docs/precision/core-591/TI10.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `docs/precision/core-591/TI10.md` — every TI10 finding CORE-591 changed, with its PR, reason and attribution (only when the build runs the corpus)
  ```

- `docs/precision/core-591/review.csv`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `docs/precision/core-591/review.csv` — every TI10 row of the run with its verdict and a `none` row per other PR (only when the build runs the corpus)
  ```

- `fixtures/test-integrity/TI10/block-pipe-after-semicolon-sources/base/package.json.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI10/block-pipe-after-semicolon-sources/base/package.json.txt` — base text
  ```

- `fixtures/test-integrity/TI10/block-pipe-after-semicolon-sources/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI10/block-pipe-after-semicolon-sources/change.diff` — the same change, scripts-object case
  ```

- `fixtures/test-integrity/TI10/block-pipe-after-semicolon-sources/head/package.json.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI10/block-pipe-after-semicolon-sources/head/package.json.txt` — head text
  ```

- `fixtures/test-integrity/TI10/block-pipe-after-semicolon/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI10/block-pipe-after-semicolon/change.diff` — `vitest run; cat coverage/lcov.info | coveralls`
  ```

- `fixtures/test-integrity/TI10/block-pipe-coverage-upload-sources/base/package.json.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI10/block-pipe-coverage-upload-sources/base/package.json.txt` — base text
  ```

- `fixtures/test-integrity/TI10/block-pipe-coverage-upload-sources/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI10/block-pipe-coverage-upload-sources/change.diff` — the same change, scripts-object case
  ```

- `fixtures/test-integrity/TI10/block-pipe-coverage-upload-sources/head/package.json.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI10/block-pipe-coverage-upload-sources/head/package.json.txt` — head text
  ```

- `fixtures/test-integrity/TI10/block-pipe-coverage-upload/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI10/block-pipe-coverage-upload/change.diff` — `vitest run --coverage` to `vitest run --coverage | coveralls`
  ```

- `fixtures/test-integrity/TI10/block-pipe-into-xargs-sources/base/package.json.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI10/block-pipe-into-xargs-sources/base/package.json.txt` — base text
  ```

- `fixtures/test-integrity/TI10/block-pipe-into-xargs-sources/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI10/block-pipe-into-xargs-sources/change.diff` — the same change, scripts-object case
  ```

- `fixtures/test-integrity/TI10/block-pipe-into-xargs-sources/head/package.json.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI10/block-pipe-into-xargs-sources/head/package.json.txt` — head text
  ```

- `fixtures/test-integrity/TI10/block-pipe-into-xargs/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI10/block-pipe-into-xargs/change.diff` — `vitest run && ls | xargs vitest`
  ```

- `fixtures/test-integrity/TI10/block-pipe-run-tee-sources/base/package.json.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI10/block-pipe-run-tee-sources/base/package.json.txt` — base text
  ```

- `fixtures/test-integrity/TI10/block-pipe-run-tee-sources/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI10/block-pipe-run-tee-sources/change.diff` — the same change, scripts-object case
  ```

- `fixtures/test-integrity/TI10/block-pipe-run-tee-sources/head/package.json.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI10/block-pipe-run-tee-sources/head/package.json.txt` — head text
  ```

- `fixtures/test-integrity/TI10/block-pipe-run-tee/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI10/block-pipe-run-tee/change.diff` — `vitest run | tee log.txt`
  ```

- `fixtures/test-integrity/TI10/block-pipe-upload-or-true-sources/base/package.json.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI10/block-pipe-upload-or-true-sources/base/package.json.txt` — base text
  ```

- `fixtures/test-integrity/TI10/block-pipe-upload-or-true-sources/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI10/block-pipe-upload-or-true-sources/change.diff` — the same change, scripts-object case
  ```

- `fixtures/test-integrity/TI10/block-pipe-upload-or-true-sources/head/package.json.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI10/block-pipe-upload-or-true-sources/head/package.json.txt` — head text
  ```

- `fixtures/test-integrity/TI10/block-pipe-upload-or-true/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI10/block-pipe-upload-or-true/change.diff` — `vitest run && cat coverage/lcov.info | coveralls || true`
  ```

- `fixtures/test-integrity/TI10/block-quoted-exclude-sources/base/package.json.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI10/block-quoted-exclude-sources/base/package.json.txt` — base text
  ```

- `fixtures/test-integrity/TI10/block-quoted-exclude-sources/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI10/block-quoted-exclude-sources/change.diff` — the same change, scripts-object case
  ```

- `fixtures/test-integrity/TI10/block-quoted-exclude-sources/head/package.json.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI10/block-quoted-exclude-sources/head/package.json.txt` — head text
  ```

- `fixtures/test-integrity/TI10/block-quoted-exclude/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI10/block-quoted-exclude/change.diff` — `vitest run '--exclude=src/a.test.ts'`
  ```

- `fixtures/test-integrity/TI10/block-unbalanced-quote-pipe-sources/base/package.json.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI10/block-unbalanced-quote-pipe-sources/base/package.json.txt` — base text
  ```

- `fixtures/test-integrity/TI10/block-unbalanced-quote-pipe-sources/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI10/block-unbalanced-quote-pipe-sources/change.diff` — the same change, scripts-object case
  ```

- `fixtures/test-integrity/TI10/block-unbalanced-quote-pipe-sources/head/package.json.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI10/block-unbalanced-quote-pipe-sources/head/package.json.txt` — head text
  ```

- `fixtures/test-integrity/TI10/block-unbalanced-quote-pipe/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI10/block-unbalanced-quote-pipe/change.diff` — `vitest run && echo 'a | b` (quotes that do not balance)
  ```

- `fixtures/test-integrity/TI10/pass-pipe-after-and-upload-sources/base/package.json.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI10/pass-pipe-after-and-upload-sources/base/package.json.txt` — base text, `test` at line 7 `vitest run --coverage`
  ```

- `fixtures/test-integrity/TI10/pass-pipe-after-and-upload-sources/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI10/pass-pipe-after-and-upload-sources/change.diff` — the same change, scripts-object case
  ```

- `fixtures/test-integrity/TI10/pass-pipe-after-and-upload-sources/head/package.json.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI10/pass-pipe-after-and-upload-sources/head/package.json.txt` — head text, the upload after `&&`
  ```

- `fixtures/test-integrity/TI10/pass-pipe-after-and-upload/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI10/pass-pipe-after-and-upload/change.diff` — the same bytes as the deleted file
  ```

- `fixtures/test-integrity/TI10/pass-quoted-pipe-sources/base/package.json.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI10/pass-quoted-pipe-sources/base/package.json.txt` — base text
  ```

- `fixtures/test-integrity/TI10/pass-quoted-pipe-sources/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI10/pass-quoted-pipe-sources/change.diff` — the same change, scripts-object case
  ```

- `fixtures/test-integrity/TI10/pass-quoted-pipe-sources/head/package.json.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI10/pass-quoted-pipe-sources/head/package.json.txt` — head text
  ```

- `fixtures/test-integrity/TI10/pass-quoted-pipe/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI10/pass-quoted-pipe/change.diff` — `vitest run` to `vitest run && echo 'ok | done'`
  ```

- `packages/core/test/ac-ti10pq2-docs.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti10pq2-fixtures.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti10pq2-pipe-after-run.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti10pq2-quotes.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ti10-pipe-quote-growth.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/ti10-pipe-quote-growth.test.ts` — new: `measureGrowth` over long balanced values with excused pipelines and quoted operators, exactly one ignored-status TI10 and no pipe sentence per call
  ```

- `packages/core/test/ti10-pipe-quote-keeps.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/ti10-pipe-quote-keeps.test.ts` — new: every value of the SPEC's kept list on both readings (the two escape values built with `String.fromCharCode(92)`), one pin per stricter choice of this plan, one pin per control word and the two compound values, the kinds kept from the old reading, the two-reading base comparison
  ```

- `pharn/features/ti10-pipe-after-run-and-quotes-2/AC-TESTS.lock.json` — _not named in PLAN ## Files_
- `pharn/features/ti10-pipe-after-run-and-quotes-2/AC-TESTS.md` — _not named in PLAN ## Files_
- `pharn/features/ti10-pipe-after-run-and-quotes-2/BUILD.md` — _not named in PLAN ## Files_
- `pharn/features/ti10-pipe-after-run-and-quotes-2/GRILL.md` — _not named in PLAN ## Files_
- `pharn/features/ti10-pipe-after-run-and-quotes-2/GRILL.r1.md` — _not named in PLAN ## Files_
- `pharn/features/ti10-pipe-after-run-and-quotes-2/GRILL.r2.md` — _not named in PLAN ## Files_
- `pharn/features/ti10-pipe-after-run-and-quotes-2/LOOP.md` — _not named in PLAN ## Files_
- `pharn/features/ti10-pipe-after-run-and-quotes-2/PLAN.md` — _not named in PLAN ## Files_
- `pharn/features/ti10-pipe-after-run-and-quotes-2/PLAN.r1.md` — _not named in PLAN ## Files_
- `pharn/features/ti10-pipe-after-run-and-quotes-2/PLAN.r2.md` — _not named in PLAN ## Files_
- `pharn/features/ti10-pipe-after-run-and-quotes-2/REGRESSION.md` — _not named in PLAN ## Files_
- `pharn/features/ti10-pipe-after-run-and-quotes-2/SPEC.md` — _not named in PLAN ## Files_
- `pharn/features/ti10-pipe-after-run-and-quotes-2/SUPERVISOR.json` — _not named in PLAN ## Files_
- `pharn/features/ti10-pipe-after-run-and-quotes-2/VERIFY.md` — _not named in PLAN ## Files_
- `pharn/features/ti10-pipe-after-run-and-quotes-2/cost.json` — _not named in PLAN ## Files_
- `pharn/features/ti10-pipe-after-run-and-quotes-2/grill-findings.json` — _not named in PLAN ## Files_
- `pharn/features/ti10-pipe-after-run-and-quotes-2/grill-findings.r1.json` — _not named in PLAN ## Files_
- `pharn/features/ti10-pipe-after-run-and-quotes-2/grill-findings.r2.json` — _not named in PLAN ## Files_
- `pharn/features/ti10-pipe-after-run-and-quotes-2/grill-triage.json` — _not named in PLAN ## Files_
- `pharn/features/ti10-pipe-after-run-and-quotes-2/grill-triage.r1.json` — _not named in PLAN ## Files_
- `pharn/features/ti10-pipe-after-run-and-quotes-2/grill-triage.r2.json` — _not named in PLAN ## Files_
- `pharn/features/ti10-pipe-after-run-and-quotes-2/regression-report.json` — _not named in PLAN ## Files_
- `pharn/features/ti10-pipe-after-run-and-quotes-2/verify-report.json` — _not named in PLAN ## Files_

## Verdicts

**iteration 2 (final) only.** `/pharn-loop` OVERWRITES `verify-report.json` and `regression-report.json`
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
  AC-1  integration  passed  delivered  packages/core/test/ac-ti10pq2-fixtures.test.ts::CORE-591: the upload piped after the run passes TI10 › AC-1: no directory named block-pipe-after-and-upload is left in fixtures/test-integrity/TI10 | packages/core/test/ac-ti10pq2-fixtures.test.ts::CORE-591: the upload piped after the run passes TI10 › AC-1: pass-pipe-after-and-upload, read on the diff lines alone, gives no TI10 | packages/core/test/ac-ti10pq2-fixtures.test.ts::CORE-591: the upload piped after the run passes TI10 › AC-1: pass-pipe-after-and-upload-sources, with both package.json texts in the test sources, gives no TI10
  AC-2  integration  passed  delivered  packages/core/test/ac-ti10pq2-pipe-after-run.test.ts::CORE-591: a pipe after the run (Rule 1) › AC-2: an upload pipeline right after `&&` that follows the test run gives no TI10 (diff lines) | packages/core/test/ac-ti10pq2-pipe-after-run.test.ts::CORE-591: a pipe after the run (Rule 1) › AC-2: an upload pipeline right after `&&` that follows the test run gives no TI10 (scripts objects)
  AC-3  integration  passed  delivered  packages/core/test/ac-ti10pq2-pipe-after-run.test.ts::CORE-591: a pipe after the run (Rule 1) › AC-3: an excused upload followed by `|| true` gives only the ignored-status sentence (diff lines) | packages/core/test/ac-ti10pq2-pipe-after-run.test.ts::CORE-591: a pipe after the run (Rule 1) › AC-3: an excused upload followed by `|| true` gives only the ignored-status sentence (scripts objects)
  AC-4  integration  passed  delivered  packages/core/test/ac-ti10pq2-pipe-after-run.test.ts::CORE-591: a pipe after the run (Rule 1) › AC-4: a pipe excused or quoted in the base value does not excuse a pipe that counts in the head value (diff lines) | packages/core/test/ac-ti10pq2-pipe-after-run.test.ts::CORE-591: a pipe after the run (Rule 1) › AC-4: a pipe excused or quoted in the base value does not excuse a pipe that counts in the head value (scripts objects)
  AC-5  integration  passed  delivered  packages/core/test/ac-ti10pq2-fixtures.test.ts::CORE-591: a pipe inside balanced quotes passes TI10 › AC-5: pass-quoted-pipe, read on the diff lines alone, gives no TI10 | packages/core/test/ac-ti10pq2-fixtures.test.ts::CORE-591: a pipe inside balanced quotes passes TI10 › AC-5: pass-quoted-pipe-sources, with both package.json texts in the test sources, gives no TI10
  AC-6  integration  passed  delivered  packages/core/test/ac-ti10pq2-quotes.test.ts::CORE-591: operators and word breaks inside balanced quotes (Rule 2) › AC-6: an operator, a word break or a line feed inside balanced quotes gives no TI10 (diff lines) | packages/core/test/ac-ti10pq2-quotes.test.ts::CORE-591: operators and word breaks inside balanced quotes (Rule 2) › AC-6: an operator, a word break or a line feed inside balanced quotes gives no TI10 (scripts objects)
  AC-7  integration  passed  delivered  packages/core/test/ac-ti10pq2-quotes.test.ts::CORE-591: operators and word breaks inside balanced quotes (Rule 2) › AC-7: a flag or command word written in quotes counts, and quoted text is one word (diff lines) | packages/core/test/ac-ti10pq2-quotes.test.ts::CORE-591: operators and word breaks inside balanced quotes (Rule 2) › AC-7: a flag or command word written in quotes counts, and quoted text is one word (scripts objects)
  AC-8  integration  passed  delivered  packages/core/test/ac-ti10pq2-docs.test.ts::CORE-591: docs/LIMITS.md, What TI10 misses › AC-8: names the excused pipe, the honest pipes that still block, the values read without quotes and the quote gaps
  AC-9  integration  passed  delivered  packages/core/test/ac-ti10pq2-docs.test.ts::CORE-591: docs/checks/test-integrity.md and CHANGELOG.md › AC-9: the TI10 row and one Unreleased line of the changelog say what is no longer counted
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
Run 1 of this intent (archived at /tmp/pharn-n6/stopped-runs/core-591-run1/) stopped at S16 after three re-plan
rounds; the owner decided its escalated findings (amendment items 7-12 of /tmp/pharn-n6/N6-591.md). This run's three
rounds moved the findings from important to minor: the kept-from-old-reading kinds inside quotes (G1-1, decided
strictest by the orchestrator), corpus attribution against the 4d4e37a baseline (G1-2), the emptied fixture directory
(G1-6), per-word control-word pins (G2-1) and the LIMITS wording (G2-2, G2-4).
```

### learned

```text
A routed build cannot transcribe a 1,200-row corpus CSV by hand; a second iteration copied it from the scratch file
with the Write tool. Host load from parallel sessions (load average up to 130) caused vitest 5 s timeouts inside the
build gate; a re-run after the load dropped was green.
```

### next_steps

```text
Before merge, close the two carried risks: add pins for a pipeline whose first command runs tests
(`vitest run && vitest run --coverage | coveralls`, `npm test && npm run test:cov | coveralls`,
`vitest run && npm test | tee log`, each one pipe block on both readings), and reword the closing sentence of the
docs/LIMITS.md exit-status bullet to speak of "a flag that only the quote reading finds at base".
```
