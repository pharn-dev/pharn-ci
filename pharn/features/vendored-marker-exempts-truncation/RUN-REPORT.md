# RUN REPORT — vendored-marker-exempts-truncation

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
base             ca630be666773daa71cd6f33de4369f85b1a675d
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
window start       2026-11-30T06:39:47.314Z
window end         2026-11-30T08:04:18.683Z
selected session   7bd2328d-a4e3-48d5-b795-f0f7851521f4
run context        main
run contexts       agent:a03b129ac9d95c9e5, agent:a16711d99df53882c, agent:a2d678408e83cbb2d, agent:a2fa27c15b5a0be3d, agent:a58cd6246e4502fea, agent:a5d8cdebf1171128c, agent:a6e18705348fe1891, agent:a797a3a77e1af362e, agent:a85694ecdeda96522, agent:aa44584a3afe85368, agent:ad6b439a722132db6, agent:ae5f838974aaa3b83, main
excluded requests  57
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
(unattributed)  -     claude-opus-5-5       2      4             394               0      256624    2273                0
(unattributed)  -     claude-sonnet-5-5    36     72             550           27680     8602345   11525              677
pharn-build     1     claude-opus-5-5       1      2             195               0      103663    1215                0
pharn-build     1     claude-sonnet-5-5    84    168          196054            3900    11369282   60233            11922
pharn-grill     -     claude-opus-5-5     128    256          459368               0    12409939   92605            48756
pharn-grill     -     claude-sonnet-5-5     6     12               0            6839     1498989    1237                0
pharn-plan      -     claude-opus-5-5     102    204          381260               0     9000909  107352            39973
pharn-plan      -     claude-sonnet-5-5     6     12               0            5173     1481591    1232               29
pharn-regress   1     claude-sonnet-5-5     1      2             257               0      196054    2352                0
pharn-spec      -     claude-opus-5-5      19     38           70197               0      901722   17068             7895
pharn-spec      -     claude-sonnet-5-5     2      4               0            1649      463708     837              128
pharn-test      -     claude-opus-5-5      36     72           99278               0     2694630   20494             4985
pharn-test      -     claude-sonnet-5-5     2      4               0             823      539015     393                0
pharn-triage    -     claude-opus-5-5       2      4             649               0      330018    2444                0
pharn-triage    -     claude-sonnet-5-5    29     58          163875            5237     2179148   11666             3863
TOTAL           -     -                   456    912         1372077           51301    52027637  332926           118228
unattributed    -     -                    38     76             944           27680     8858969   13798              677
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
  pharn-spec            -    1  215.9 s
  pharn-plan            -    1  517.5 s
  pharn-grill           -    1  333.5 s
  pharn-triage          -    1  48.7 s
  pharn-plan            -    2  387.2 s
  pharn-grill           -    2  416.4 s
  pharn-triage          -    2  39.3 s
  pharn-plan            -    3  262.7 s
  pharn-grill           -    3  455.8 s
  pharn-triage          -    3  48.7 s
  pharn-test            -    1  375.0 s
  pharn-build           1    1  1317.4 s
  pharn-regress         1    1  433.7 s
  pharn-verify          1    1  21.9 s

deterministic work — gate processes run vs taken from reused evidence (counted from each stage's gate-run stamp)
  pharn-regress iter 1 run 1: HEAD gates 2 run, 0 reused, 0 nothing-to-run, of 2; BASE fresh (no-record) — worktree created, install ran (exit 0, 1089 ms), base gates 2 run, 0 reused, 0 nothing-to-run, of 2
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
  invocation 1c2d66c9: start started (call 4002 ms); lifetime 1232.4 s (wall clock, start to the runner end record; placement, not CPU or gate time)
    runner 201650: 1228.3 s monotonic, 4 gate(s), ended done
    execution union: 1228.3 s
    of it inside measured stage rows (wall-clock placement only — not proof both were active, not a saving): 1169.6 s
    wait calls: 1 (67 ms green); union 68 ms foreground
    abort: nothing running
```

## Files

Changed since `ca630be666773daa71cd6f33de4369f85b1a675d`, plus untracked files. **This is a changed-since-base observation, not a
record of what the build wrote** — a path can appear here because another stage, a generator, or a
person touched it. A `not named in PLAN ## Files` marker is therefore not a scope violation; the
scope question is `check-bash-reconcile.mjs`'s and this report never answers it.

4 path(s) were already dirty before the run started; those are marked below.

Rendered after `cost.json` was written and before any commit this run may make, so `cost.json`
appears below and this report itself does not.

- `CHANGELOG.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `CHANGELOG.md` — one line under Unreleased
  ```

- `docs/LIMITS.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `docs/LIMITS.md` — §8 `The diff.` rewrapped and scoped, the removed-side sentence, and a new `Vendored files.` item on what is still not seen
  ```

- `docs/THREAT-MODEL.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `docs/THREAT-MODEL.md` — surface row A10 and residual 46 for the merge-base `.gitattributes` read
  ```

- `docs/checks/test-integrity.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `docs/checks/test-integrity.md` — the added-side rule, the generated-file sentence scoped to files a signal reads, and a new paragraph on the vendored exemption
  ```

- `docs/output.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `docs/output.md` — new `TEST_INTEGRITY_VENDORED_SKIPPED` row; `TEST_INTEGRITY_TEXT_TRUNCATED` row rewritten to 400 characters or fewer
  ```

- `packages/action/dist/index.js`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/action/dist/index.js` — rebuilt bundle (AGENTS.md rule 7)
  ```

- `packages/core/src/check.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/check.ts` — `CheckInput.baseGitattributes`; the signals, `binaryTouchedTestFiles` and the cut lists read `signalDiff`; the tests-exercise check reads `exerciseTouched` from the full diff; pass the skipped paths to the report
  ```

- `packages/core/src/diff/unified.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/diff/unified.ts` — add `DiffFile.textAddedLineCut`, set by its own statement for an added kept line cut at 400 characters, independent of `lineCut`
  ```

- `packages/core/src/fix/table.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/fix/table.ts` — fix entry (kind `none`) for `TEST_INTEGRITY_VENDORED_SKIPPED`
  ```

- `packages/core/src/report.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/report.ts` — `TEST_INTEGRITY_VENDORED_SKIPPED` code, `BuildReportInput.vendoredSkippedFiles`, an uncapped path-list helper and the info message
  ```

- `packages/core/src/signals/signalFiles.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/signals/signalFiles.ts` — the cut lists read `textAddedLineCut` instead of `textLineCut`
  ```

- `packages/core/test/ac-fix-hints-mapping.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/ac-fix-hints-mapping.test.ts` — add `TEST_INTEGRITY_VENDORED_SKIPPED` to the `OPERATIONAL` list
  ```

- `packages/node-io/src/gatherSources.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/node-io/src/gatherSources.ts` — read `.gitattributes` at the merge base into `GatheredSources.baseGitattributes`
  ```

- `fixtures/vendored-marker/binary-test.diff.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/vendored-marker/binary-test.diff.txt` — new: a diff in which `vendor/x.test.ts` is binary
  ```

- `fixtures/vendored-marker/forms.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/vendored-marker/forms.txt` — new: one line per pattern form and marker state
  ```

- `fixtures/vendored-marker/poisoned-prefixed-value.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/vendored-marker/poisoned-prefixed-value.txt` — new: a vendored directory and the prefixed tokens that carry a value
  ```

- `fixtures/vendored-marker/poisoned.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/vendored-marker/poisoned.txt` — new: a vendored directory followed by an uninterpretable unsetting line
  ```

- `fixtures/vendored-marker/this-repo.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/vendored-marker/this-repo.txt` — new: a copy of this repository's `.gitattributes`
  ```

- `packages/cli/test/ac-vendored-marker-cli.test.ts` — _not named in PLAN ## Files_
- `packages/core/src/gitattributes.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/gitattributes.ts` — new: parse the root `.gitattributes` for `linguist-vendored` and match a path (five forms, four exact tokens, a malformed token poisons, fail closed)
  ```

- `packages/core/src/signals/vendoredFiles.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/signals/vendoredFiles.ts` — new: split the parsed diff into the signals' diff and the exempted paths (rename rule, skipped list over every by-name selector, config path and repo root)
  ```

- `packages/core/test/ac-removed-long-line.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-vendored-marker-exempt.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-vendored-marker-patterns.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/check-vendored-exempt.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/check-vendored-exempt.test.ts` — new: `check()` cases for a removed then added long line, a binary vendored test file, seven named skipped files, vendored test-config files, the tests-exercise check over a vendored test file, and mode `off`
  ```

- `packages/core/test/diff-added-line-cut.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/diff-added-line-cut.test.ts` — new: `textAddedLineCut` beside `textLineCut`, both line orders in one file
  ```

- `packages/core/test/gitattributes-vendored.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/gitattributes-vendored.test.ts` — new: parser, matcher and split tests over fixtures, including the malformed-token cases
  ```

- `packages/node-io/test/gather-gitattributes.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/node-io/test/gather-gitattributes.test.ts` — new: when the merge-base `.gitattributes` is read and what is returned
  ```

- `pharn/features/generated-files-exempt-truncation/LOOP.md` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/generated-files-exempt-truncation/RUN-REPORT.md` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/generated-files-exempt-truncation/SPEC.md` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/generated-files-exempt-truncation/cost.json` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/vendored-marker-exempts-truncation/AC-TESTS.lock.json` — _not named in PLAN ## Files_
- `pharn/features/vendored-marker-exempts-truncation/AC-TESTS.md` — _not named in PLAN ## Files_
- `pharn/features/vendored-marker-exempts-truncation/BUILD.md` — _not named in PLAN ## Files_
- `pharn/features/vendored-marker-exempts-truncation/GRILL.md` — _not named in PLAN ## Files_
- `pharn/features/vendored-marker-exempts-truncation/GRILL.r1.md` — _not named in PLAN ## Files_
- `pharn/features/vendored-marker-exempts-truncation/GRILL.r2.md` — _not named in PLAN ## Files_
- `pharn/features/vendored-marker-exempts-truncation/LOOP.md` — _not named in PLAN ## Files_
- `pharn/features/vendored-marker-exempts-truncation/PLAN.md` — _not named in PLAN ## Files_
- `pharn/features/vendored-marker-exempts-truncation/PLAN.r1.md` — _not named in PLAN ## Files_
- `pharn/features/vendored-marker-exempts-truncation/PLAN.r2.md` — _not named in PLAN ## Files_
- `pharn/features/vendored-marker-exempts-truncation/REGRESSION.md` — _not named in PLAN ## Files_
- `pharn/features/vendored-marker-exempts-truncation/SPEC.md` — _not named in PLAN ## Files_
- `pharn/features/vendored-marker-exempts-truncation/VERIFY.md` — _not named in PLAN ## Files_
- `pharn/features/vendored-marker-exempts-truncation/cost.json` — _not named in PLAN ## Files_
- `pharn/features/vendored-marker-exempts-truncation/grill-findings.json` — _not named in PLAN ## Files_
- `pharn/features/vendored-marker-exempts-truncation/grill-findings.r1.json` — _not named in PLAN ## Files_
- `pharn/features/vendored-marker-exempts-truncation/grill-findings.r2.json` — _not named in PLAN ## Files_
- `pharn/features/vendored-marker-exempts-truncation/grill-triage.json` — _not named in PLAN ## Files_
- `pharn/features/vendored-marker-exempts-truncation/grill-triage.r1.json` — _not named in PLAN ## Files_
- `pharn/features/vendored-marker-exempts-truncation/grill-triage.r2.json` — _not named in PLAN ## Files_
- `pharn/features/vendored-marker-exempts-truncation/regression-report.json` — _not named in PLAN ## Files_
- `pharn/features/vendored-marker-exempts-truncation/verify-report.json` — _not named in PLAN ## Files_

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
  AC-1  unit  passed  delivered  packages/core/test/ac-vendored-marker-exempt.test.ts::CORE-603: a file the merge base marks linguist-vendored is exempt › AC-1: a vendored dist with a 600-character added line gives no cut message, one info message naming it, and no fail
  AC-2  unit  passed  delivered  packages/core/test/ac-vendored-marker-exempt.test.ts::CORE-603: a file the merge base marks linguist-vendored is exempt › AC-2: a vendored dist with more than 5000 short added lines gives no cut message naming it, and no fail
  AC-3  integration  passed  delivered  packages/cli/test/ac-vendored-marker-cli.test.ts::CORE-603: only the merge-base .gitattributes exempts a file, through the CLI over a real repository › AC-3: a bundle marked at the merge base exits 0 uncut; one marked only by the pull request exits 1 with the cut error
  AC-4  unit  passed  delivered  packages/core/test/ac-vendored-marker-patterns.test.ts::CORE-603: which .gitattributes lines mark a file linguist-vendored › AC-4: the five pattern forms set the marker; =false, unset, unspecified, a class pattern and linguist-generated do not
  AC-5  unit  passed  delivered  packages/core/test/ac-vendored-marker-exempt.test.ts::CORE-603: a file the merge base marks linguist-vendored is exempt › AC-5: a coverage-ignore comment added to the vendored dist gives no test-integrity finding on its path
  AC-6  unit  passed  delivered  packages/core/test/ac-vendored-marker-exempt.test.ts::CORE-603: a file the merge base marks linguist-vendored is exempt › AC-6: the dist is exempt with the merge-base .gitattributes, and cut, with an error and a fail, without it
  AC-7  unit  passed  delivered  packages/core/test/ac-removed-long-line.test.ts::CORE-603: a long line only on the removed side does not cut the file › AC-7: removing a 594-character line gives no cut message; adding a 600-character line gives an error and a fail
  AC-8  unit  passed  delivered  packages/core/test/ac-vendored-marker-patterns.test.ts::CORE-603: which .gitattributes lines mark a file linguist-vendored › AC-8: lib/** exempts lib/b.js alone; a following uninterpretable line that unsets the marker leaves it cut
  AC-9  unit  passed  delivered  packages/core/test/ac-vendored-marker-exempt.test.ts::CORE-603: a file the merge base marks linguist-vendored is exempt › AC-9: a file renamed into the vendored dist is still cut, while the vendored dist itself is not named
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
The earlier run of this intent (`generated-files-exempt-truncation`) stopped at S6b on the marker question. This run was given the answer: the marker is `linguist-vendored` read from the merge-base `.gitattributes`, and `linguist-generated=false` on the dist stays. The grill's findings in rounds 1 to 3 (cut check behind `!e.lineCut`, test-config files skipped silently, tests-exercise evidence, prefixed marker tokens with a value) were folded into the plan; their dispositions are in `grill-triage.json`.
```

### learned

```text
The build departed from the plan once: the merge-base `.gitattributes` read is skipped when `repoFiles` is non-empty, holds no root `.gitattributes` and the diff does not touch one, because a locked CORE-408 test (`ac-secrets-cli`) asserts no `cat-file` call in that case. `BUILD.md` records it. The build also made two Bash writes to `check.ts`; reconcile reported none that failed the stop.
```

### next_steps

```text
A person reviews branch `pharn-loop/vendored-marker-exempts-truncation`, then opens the pull request. Check in review: the three locked docs passages stay silent on the exemption by design (AGENTS.md rule 4, no locked test edited); the `TEST_INTEGRITY_VENDORED_SKIPPED` info list is uncapped; a removed long line can still hide a removal from TI10 or TI11, which `docs/LIMITS.md` should name in wide enough words.
```
