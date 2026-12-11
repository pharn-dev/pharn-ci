# RUN REPORT — ti13-source-scan-2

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
decision         STOP_TERMINAL
iterations       1
blocked          none
base             7bedd15bb43577d38d79fdce818f926da8110633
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
window start       2026-12-10T11:12:09.529Z
window end         2026-12-10T12:57:08.455Z
selected session   f106afbb-cc1a-487e-b300-c8c75feff20f
run context        main
run contexts       agent:a004449975a5e076b, agent:a0c453b0b0be8a79c, agent:a30abcd4919c5f17e, agent:a468c9b06cf828f23, agent:a5ab3f080c8138678, agent:a63b7183f019d7401, agent:ab6a00faa47d424c5, agent:abc9c6b2904c43e1f, agent:ac1b4c45a1308d382, agent:ae22bde56289be6b2, agent:aebed4ad5d7147b19, agent:afa647260bc2285f8, main
excluded requests  544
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
(unattributed)  -     claude-fable-5-2      2      4             409               0      192353    1871                0
(unattributed)  -     claude-opus-5-5      37     74               0           54881     7900659   12161              999
pharn-build     1     claude-opus-5-5       4      8             191            3966      810627    2327                0
pharn-build     1     claude-sonnet-5-5    59    118          171950               0     7413847   44674             6927
pharn-grill     -     claude-opus-5-5     183    366          617037           12607    24411277  133365            79590
pharn-plan      -     claude-fable-5-2      2      4             394               0      276329    2658                0
pharn-plan      -     claude-opus-5-5     135    272          451332           14114    16074409  121464            44183
pharn-regress   1     claude-opus-5-5       4      8               0            7560      908534    1346              437
pharn-regress   1     claude-sonnet-5-5     2      6            3654               0      355043    3045                0
pharn-spec      -     claude-fable-5-2     44     88          176491               0     4760462   56944            26180
pharn-spec      -     claude-opus-5-5       3      6               0            3085      512975    2256              150
pharn-test      -     claude-opus-5-5      47     94          143538            2770     5189214   37434             8392
pharn-triage    -     claude-fable-5-2     37     74          292191               0     2102829   40150            25505
pharn-triage    -     claude-opus-5-5      10     20             587            9762     2034221    5230                0
TOTAL           -     -                   569   1142         1857774          108745    72942779  464925           192363
unattributed    -     -                    39     78             409           54881     8093012   14032              999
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
  pharn-spec            -    1  613.1 s
  pharn-plan            -    1  754.4 s
  pharn-grill           -    1  585.5 s
  pharn-triage          -    1  213.7 s
  pharn-plan            -    2  324.7 s
  pharn-grill           -    2  565.1 s
  pharn-triage          -    2  239.6 s
  pharn-plan            -    3  206.3 s
  pharn-grill           -    3  435.2 s
  pharn-triage          -    3  42.5 s
  pharn-test            -    1  406.1 s
  pharn-build           1    1  899.2 s
  pharn-regress         1    1  777.0 s
  pharn-verify          1    1  15.9 s

deterministic work — gate processes run vs taken from reused evidence (counted from each stage's gate-run stamp)
  pharn-regress iter 1 run 1: HEAD gates 2 run, 0 reused, 0 nothing-to-run, of 2; BASE fresh (no-record) — worktree created, install ran (exit 0, 1465 ms), base gates 2 run, 0 reused, 0 nothing-to-run, of 2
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
  invocation afdd33c3: start started (call 1550 ms); lifetime 215.9 s (wall clock, start to the runner end record; placement, not CPU or gate time)
    runner 62303b: 214.3 s monotonic, 3 gate(s), ended done
    execution union: 214.3 s
    of it inside measured stage rows (wall-clock placement only — not proof both were active, not a saving): 209.3 s
    wait calls: 1 (125 ms green); union 125 ms foreground
    abort: nothing running
```

## Files

Changed since `7bedd15bb43577d38d79fdce818f926da8110633`, plus untracked files. **This is a changed-since-base observation, not a
record of what the build wrote** — a path can appear here because another stage, a generator, or a
person touched it. A `not named in PLAN ## Files` marker is therefore not a scope violation; the
scope question is `check-bash-reconcile.mjs`'s and this report never answers it.

The tree was clean before the run, so no path below is marked `dirty-before-run`.

Rendered after `cost.json` was written and before any commit this run may make, so `cost.json`
appears below and this report itself does not.

- `CHANGELOG.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `CHANGELOG.md` — one entry under Unreleased `### Changed`
  ```

- `docs/LIMITS.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `docs/LIMITS.md` — "What TI13 misses" rewritten for the copies; section 8's opening paragraph names every capped read without a count; one sentence added to section 8's `The diff.` bullet; the opening paragraph of "What test integrity does not catch" names TI13's read and the 5000-line sentence says who reads past it
  ```

- `docs/THREAT-MODEL.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `docs/THREAT-MODEL.md` — new row C12 for the TI13 read; residual 16 says TI13 decides from the two copies
  ```

- `packages/action/dist/index.js`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/action/dist/index.js` — rebuilt with `pnpm build`
  ```

- `packages/cli/test/ac-secrets-cli.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/cli/test/ac-secrets-cli.test.ts` — narrowed: `deps.git` and `gitBatch` calls recorded apart; no `deps.git` call runs `cat-file`; no `cat-file` batch input names an agent config path, and every named path is `src/math.ts`; title clause reworded to match; both A7 assertions stay
  ```

- `packages/core/src/check.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/check.ts` — `CheckInput.sourceCopies` (documented) passed to `detectTI13`
  ```

- `packages/core/src/index.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/index.ts` — exports `selectSourceCopyPaths` and `SOURCE_COPY_LIMITS`
  ```

- `packages/core/src/signals/ti13.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/signals/ti13.ts` — `detectTI13` takes the source copies: per-family-and-kind counts at the merge base and at `HEAD`, findings on added lines, today's diff-line reader as the fallback
  ```

- `packages/node-io/src/gatherSources.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/node-io/src/gatherSources.ts` — `gatherSourceCopies` and `GatheredSources.sourceCopies`, with its log rule
  ```

- `packages/node-io/test/gather-subject-sources.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/node-io/test/gather-subject-sources.test.ts` — narrowed: in the `sourceOnly` case the TI13 read's batch-check input is found (index at least 0) and taken out once before the subject read is judged; in the `subject` case at least two inputs name `src/math.ts` and no test file (one is the TI13 read's)
  ```

- `packages/node-io/test/ti12-python-sources-gather.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/node-io/test/ti12-python-sources-gather.test.ts` — narrowed: control count plus the TI13 read's two calls, and the TI12 head-only request still absent
  ```

- `fixtures/ti13-copies/added-py/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/ti13-copies/added-py/change.diff` — fixture: an added `.py` file with a pragma line
  ```

- `fixtures/ti13-copies/added-py/head.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/ti13-copies/added-py/head.txt` — fixture: head text of the added `.py` file
  ```

- `fixtures/ti13-copies/added-ts/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/ti13-copies/added-ts/change.diff` — fixture: an added `.ts` file with a one-line hint and a whole-file hint
  ```

- `fixtures/ti13-copies/added-ts/head.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/ti13-copies/added-ts/head.txt` — fixture: head text of the added `.ts` file
  ```

- `fixtures/ti13-copies/narrowed/base.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/ti13-copies/narrowed/base.txt` — fixture: base text of the narrowed case
  ```

- `fixtures/ti13-copies/narrowed/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/ti13-copies/narrowed/change.diff` — fixture: a `file` hint narrowed to `next` in place
  ```

- `fixtures/ti13-copies/narrowed/head.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/ti13-copies/narrowed/head.txt` — fixture: head text of the narrowed case
  ```

- `fixtures/ti13-copies/respelled/base.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/ti13-copies/respelled/base.txt` — fixture: base text of the respelled case
  ```

- `fixtures/ti13-copies/respelled/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/ti13-copies/respelled/change.diff` — fixture: a `/*` hint respelled as `//` in place
  ```

- `fixtures/ti13-copies/respelled/head.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/ti13-copies/respelled/head.txt` — fixture: head text of the respelled case
  ```

- `fixtures/ti13-copies/widened/base.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/ti13-copies/widened/base.txt` — fixture: base text of the widened case
  ```

- `fixtures/ti13-copies/widened/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/ti13-copies/widened/change.diff` — fixture: a `next` hint widened to `file` in place
  ```

- `fixtures/ti13-copies/widened/head.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/ti13-copies/widened/head.txt` — fixture: head text of the widened case
  ```

- `packages/action/test/ti13-source-copies-action.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/action/test/ti13-source-copies-action.test.ts` — new: `run()` on a real repository with a local diff gives a TI13 signal for a hint padded past character 400, so the Action passes the copies
  ```

- `packages/cli/test/ac-ti13src-cli.test.ts` — _not named in PLAN ## Files_
- `packages/cli/test/ac-ti13src-log.test.ts` — _not named in PLAN ## Files_
- `packages/core/src/sourceCopies.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/sourceCopies.ts` — new: `selectSourceCopyPaths` and `SOURCE_COPY_LIMITS`, what the TI13 read reads and its caps
  ```

- `packages/core/test/ac-ti13src-added.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti13src-count.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti13src-docs.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti13src-fallback.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti13src-growth.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti13src-padded.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/source-copies-select.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/source-copies-select.test.ts` — new: the selector and the caps
  ```

- `packages/core/test/ti13-copies-fixtures.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/ti13-copies-fixtures.test.ts` — new: the five fixture cases with and without copies, an added file whose head copy is dropped, absent or unavailable, and one side unavailable
  ```

- `packages/node-io/test/gather-source-copies.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/node-io/test/gather-source-copies.test.ts` — new: the read through `gatherSources()` on real git, and its silence when the revisions do not resolve
  ```

- `pharn/features/ti13-source-scan-2/AC-TESTS.lock.json` — _not named in PLAN ## Files_
- `pharn/features/ti13-source-scan-2/AC-TESTS.md` — _not named in PLAN ## Files_
- `pharn/features/ti13-source-scan-2/BUILD.md` — _not named in PLAN ## Files_
- `pharn/features/ti13-source-scan-2/GRILL.md` — _not named in PLAN ## Files_
- `pharn/features/ti13-source-scan-2/GRILL.r1.md` — _not named in PLAN ## Files_
- `pharn/features/ti13-source-scan-2/GRILL.r2.md` — _not named in PLAN ## Files_
- `pharn/features/ti13-source-scan-2/LOOP.md` — _not named in PLAN ## Files_
- `pharn/features/ti13-source-scan-2/PLAN.md` — _not named in PLAN ## Files_
- `pharn/features/ti13-source-scan-2/PLAN.r1.md` — _not named in PLAN ## Files_
- `pharn/features/ti13-source-scan-2/PLAN.r2.md` — _not named in PLAN ## Files_
- `pharn/features/ti13-source-scan-2/REGRESSION.md` — _not named in PLAN ## Files_
- `pharn/features/ti13-source-scan-2/SPEC.md` — _not named in PLAN ## Files_
- `pharn/features/ti13-source-scan-2/VERIFY.md` — _not named in PLAN ## Files_
- `pharn/features/ti13-source-scan-2/cost.json` — _not named in PLAN ## Files_
- `pharn/features/ti13-source-scan-2/grill-findings.json` — _not named in PLAN ## Files_
- `pharn/features/ti13-source-scan-2/grill-findings.r1.json` — _not named in PLAN ## Files_
- `pharn/features/ti13-source-scan-2/grill-findings.r2.json` — _not named in PLAN ## Files_
- `pharn/features/ti13-source-scan-2/grill-triage.json` — _not named in PLAN ## Files_
- `pharn/features/ti13-source-scan-2/grill-triage.r1.json` — _not named in PLAN ## Files_
- `pharn/features/ti13-source-scan-2/grill-triage.r2.json` — _not named in PLAN ## Files_
- `pharn/features/ti13-source-scan-2/regression-report.json` — _not named in PLAN ## Files_
- `pharn/features/ti13-source-scan-2/verify-report.json` — _not named in PLAN ## Files_

## Verdicts

**iteration 1 (final) only.** `/pharn-loop` OVERWRITES `verify-report.json` and `regression-report.json`
in place whenever it re-runs those stages, so earlier iterations' verdicts are not on disk at the
stop and this
report will not invent them. Per-iteration **cost** is genuine and is in `## Tokens` above.

- isolation: HOST (host execution accepted by operator)

- verify: `FAIL`

  failing_gates, quoted as DATA:

  ```text
  ac-delivery
  test
  ```

- acceptance criteria: `FAIL` (test-first)

  the AC gate — id, level, status, reason, matched test ids — quoted as DATA:

  ```text
  AC-1  integration  failed  ac-not-passed  packages/core/test/ac-ti13src-padded.test.ts::CORE-426: TI13 finds a padded or late hint from the source copies › AC-1: a V8 start hint and a pragma padded past character 400 give one TI13 each, with the fixtures' detail and fix
  AC-2  integration  passed  delivered  packages/core/test/ac-ti13src-padded.test.ts::CORE-426: TI13 finds a padded or late hint from the source copies › AC-2: an Istanbul next hint added after 5001 changed lines gives one TI13 at line 5005
  AC-3  integration  passed  delivered  packages/core/test/ac-ti13src-count.test.ts::CORE-426: TI13 compares the hints counted at the merge base and at HEAD › AC-3: a re-indented hint the base had gives none, and a moved hint beside a second copy gives one at line 4
  AC-4  integration  passed  delivered  packages/core/test/ac-ti13src-count.test.ts::CORE-426: TI13 compares the hints counted at the merge base and at HEAD › AC-4: an Istanbul next hint widened in place to a file hint gives one TI13 at line 1
  AC-5  integration  passed  delivered  packages/core/test/ac-ti13src-count.test.ts::CORE-426: TI13 compares the hints counted at the merge base and at HEAD › AC-5: a renamed file compares the base text at its old path with the head text at its new path: one TI13 at line 3
  AC-6  integration  passed  delivered  packages/core/test/ac-ti13src-added.test.ts::CORE-426: TI13 reads an added source file from its head copy › AC-6: an added .py with a padded pragma and an added .ts with a next hint and a padded file hint give three TI13 signals
  AC-7  integration  passed  delivered  packages/core/test/ac-ti13src-fallback.test.ts::CORE-426: a file whose copy is unknown keeps today's diff-line reader › AC-7: with src/b.ts dropped on one side, src/a.ts is decided from its copies and src/b.ts from its diff lines
  AC-8  integration  passed  delivered  packages/core/test/ac-ti13src-count.test.ts::CORE-426: TI13 compares the hints counted at the merge base and at HEAD › AC-8: 25 padded hints added to a 25-line file give 20 TI13 signals, at lines 1 to 20
  AC-9  integration  passed  delivered  packages/core/test/ac-ti13src-padded.test.ts::CORE-426: TI13 finds a padded or late hint from the source copies › AC-9: an Istanbul next hint inside a string, padded past character 400, gives one TI13 at line 4
  AC-10  integration  passed  delivered  packages/cli/test/ac-ti13src-cli.test.ts::pharn-ci check: TI13 from the source copies read from git › AC-10: a padded hint committed at HEAD, with the base text back in the working tree, gives one TI13 at line 4 and exit code 1
  AC-11  integration  passed  delivered  packages/cli/test/ac-ti13src-cli.test.ts::pharn-ci check: TI13 from the source copies read from git › AC-11: the source read and the 200 test files' read do not share one file cap
  AC-12  integration  passed  delivered  packages/cli/test/ac-ti13src-cli.test.ts::pharn-ci check: TI13 from the source copies read from git › AC-12: a source file past 524,288 bytes keeps the diff-line reader and the truncation message, beside one read from its copies
  AC-13  integration  passed  delivered  packages/core/test/ac-ti13src-growth.test.ts::CORE-426: the scan of the source copies stays linear › AC-13: four times the lines or four times one line's length costs less than 8 times the time, with one TI13 each
  AC-14  integration  passed  delivered  packages/cli/test/ac-ti13src-log.test.ts::pharn-ci check: a failed git read of the source copies › AC-14: logs one TI13 line naming git cat-file and the error, and TI13 falls back to the diff lines
  AC-15  unit  passed  delivered  packages/core/test/ac-ti13src-docs.test.ts::CORE-426: the docs say what TI13 reads from the source copies › AC-15: docs/LIMITS.md's TI13 section names the copies and their residuals, and section 8 names both source reads
  AC-16  unit  passed  delivered  packages/core/test/ac-ti13src-docs.test.ts::CORE-426: the docs say what TI13 reads from the source copies › AC-16: docs/THREAT-MODEL.md has one surface row for the TI13 read, and residual 16 says TI13 decides from the copies
  AC-17  unit  passed  delivered  packages/core/test/ac-ti13src-docs.test.ts::CORE-426: the docs say what TI13 reads from the source copies › AC-17: CHANGELOG.md's Unreleased section has one entry naming TI13, the source files at the merge base and HEAD, and CORE-426
  unmapped anomaly  test  duplicate-test-id  ×3  ["packages/core/test/ti17-assert-forms-growth.test.ts::TI17: the nested-opener example lines of docs/LIMITS.md behave as the docs say › a nested line is read and reported once: src/cart.test.ts","packages/core/test/ti17-assert-forms-growth.test.ts::TI17: the nested-opener example lines of docs/LIMITS.md behave as the docs say › a nested line is read and reported once: tests/test_cart.py","packages/core/test/ti17-assert-forms-growth.test.ts::TI17: the nested-opener example lines of docs/LIMITS.md behave as the docs say › a self-comparison in the second argument of the same opener is not read: tests/test_cart.py"]
  note  an AC is delivered = a locked, once-red test titled AC-<n>:, in a file mapped to AC-<n>, passed on this head run. PHARN does not judge whether that test fully captures the AC's intent.
  ```

- regress: `inconclusive`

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
The regress inconclusive verdict comes from the per-test comparison the regress stage runs when the `test` gate is red
at both the base and HEAD. The base was red only because `ac-action-pins-fail-closed.test.ts` AC-22 timed out at the
default 5000 ms under host load; the build agent reported that it passes alone with a longer timeout. The per-test
comparison then refused `ti17-assert-forms-growth.test.ts`, whose parameterised cases repeat names (2x, 2x, 3x) at
both base and HEAD. Neither file is in this plan's Files. The AC-1 failure was read against the SPEC: the SPEC's AC-1
itself says the `fix` of each signal equals the fix of the fixture's signal, and the fixture's finding sits at
`src/b.mts:5` while AC-1's sits at `src/app.ts:4`, so the `target` field can never be equal.
```

### learned

```text
AC-1 as approved cannot pass for any correct build: the criterion must compare the fix's `kind` and `hint` (or the fix
with its `target` being the finding's own `path:line`). Every other criterion (AC-2 to AC-17) passed at iteration 1,
as did the three narrowed tests and the new tests. A regress pass on this host needs the `test` gate green at the
base, which the AC-22 load timeout prevents.
```

### next_steps

```text
A person corrects AC-1's fix wording in the SPEC (kind and hint equal, target the finding's own path:line) and re-runs
the loop at low host load, so the base `test` gate is green and regress does not fall back to the per-test comparison.
```
