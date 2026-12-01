# RUN REPORT — ti03-const-alias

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
base             9a8158401862e574f03fa00667a5f4a62c2b43ce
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
window start       2026-12-01T07:06:42.861Z
window end         2026-12-01T08:29:21.418Z
selected session   daf42aef-7886-4b45-b326-cf93f8963d1c
run context        main
run contexts       agent:a031562dfbb6bf3ea, agent:a66b80ec11af4b240, agent:a70e8090ae7256783, agent:a727eb6a97257a447, agent:a7321468b48b5bdeb, agent:a79f3d462fae94751, agent:a7ca82e0f7c3705f4, agent:a9a5dd193d435859c, agent:ab4c70708c23137b6, agent:acf351166b8c846e9, agent:ada1f11d3536fe849, agent:aecc90d314eaa871c, main
excluded requests  1126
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
(unattributed)  -     claude-opus-5-5       1      2             613               0      122580    1004                0
(unattributed)  -     claude-sonnet-5-5    36     74             754           65061     6536384   13007              688
pharn-build     1     claude-opus-5-5       1      2             928               0       93076    1532                0
pharn-build     1     claude-sonnet-5-5    71    142          229775            3817    11454630   71458            14825
pharn-grill     -     claude-opus-5-5     111    222          512518               0    12847352   98669            56234
pharn-grill     -     claude-sonnet-5-5     6     12               0            4775     1124598    1344                0
pharn-plan      -     claude-opus-5-5     107    214          488058               0    11271344  144282            57871
pharn-plan      -     claude-sonnet-5-5     8     18             847            8815     1323366    2488                0
pharn-regress   1     claude-sonnet-5-5     1      2            1662               0      229775    1736                0
pharn-spec      -     claude-opus-5-5      31     62          100758               0     1975428   23966            13786
pharn-spec      -     claude-sonnet-5-5     2      4               0            1601      337448     846               58
pharn-test      -     claude-opus-5-5      27     54           88691               0     1484532   28332             5127
pharn-test      -     claude-sonnet-5-5     2      4               0            2295      412873     464                0
pharn-triage    -     claude-opus-5-5       3      6             623               0      525255    3592                0
pharn-triage    -     claude-sonnet-5-5    26     52          158415            3068     1742666    8920             1398
TOTAL           -     -                   433    870         1583642           89432    51481307  401640           149987
unattributed    -     -                    37     76            1367           65061     6658964   14011              688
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
  pharn-spec            -    1  322.6 s
  pharn-plan            -    1  716.7 s
  pharn-grill           -    1  494.2 s
  pharn-triage          -    1  39.3 s
  pharn-plan            -    2  567.2 s
  pharn-grill           -    2  417.7 s
  pharn-triage          -    2  34.2 s
  pharn-plan            -    3  296.8 s
  pharn-grill           -    3  295.6 s
  pharn-triage          -    3  32.2 s
  pharn-test            -    1  299.6 s
  pharn-build           1    1  957.2 s
  pharn-regress         1    1  275.4 s
  pharn-verify          1    1  33.0 s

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
  invocation 7bb92a4b: start started (call 2041 ms); lifetime 1068.8 s (wall clock, start to the runner end record; placement, not CPU or gate time)
    runner 84ad69: 1066.7 s monotonic, 4 gate(s), ended done
    execution union: 1066.7 s
    of it inside measured stage rows (wall-clock placement only — not proof both were active, not a saving): 1042.0 s
    wait calls: 1 (41 ms green); union 41 ms foreground
    abort: nothing running
```

## Files

Changed since `9a8158401862e574f03fa00667a5f4a62c2b43ce`, plus untracked files. **This is a changed-since-base observation, not a
record of what the build wrote** — a path can appear here because another stage, a generator, or a
person touched it. A `not named in PLAN ## Files` marker is therefore not a scope violation; the
scope question is `check-bash-reconcile.mjs`'s and this report never answers it.

The tree was clean before the run, so no path below is marked `dirty-before-run`.

Rendered after `cost.json` was written and before any commit this run may make, so `cost.json`
appears below and this report itself does not.

- `CHANGELOG.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `CHANGELOG.md` — one Unreleased line (Step 11)
  ```

- `docs/LIMITS.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `docs/LIMITS.md` — the TI03 and TI04 "Forms at the start of a line" entries, the per-side count included (Step 9)
  ```

- `docs/checks/test-integrity.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `docs/checks/test-integrity.md` — one sentence on the JS/TS `const` alias reading next to the Python alias sentence (Step 10)
  ```

- `packages/action/dist/index.js`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/action/dist/index.js` — rebuilt with `pnpm build`
  ```

- `packages/core/src/check.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/check.ts` — build the alias lookup right after `deletedFiles`, with both JS/TS sources, and pass it to TI04
  ```

- `packages/core/src/signals/testLines.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/signals/testLines.ts` — import the grammar from `../jsTestNames.js` and re-export `isJsName` and `isJsTestHead`; `parseJsTestCall` takes an optional alias map, literal spelling first
  ```

- `packages/core/src/signals/testPairs.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/signals/testPairs.ts` — record each indexed JS/TS side's alias map in `TouchedTests.jsAliases`
  ```

- `packages/core/src/signals/ti01.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/signals/ti01.ts` — `indexDeletedTestFiles` records each deleted JS/TS file's alias map in `IndexedDeletedFiles.jsAliases`
  ```

- `packages/core/src/signals/ti03.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/signals/ti03.ts` — the line pass reads JS/TS lines through the side's map
  ```

- `packages/core/src/signals/ti03Aliases.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/signals/ti03Aliases.ts` — JS/TS maps per side from `touched` and the deleted files, with no borrowing; Python unchanged
  ```

- `packages/core/src/signals/ti03Pairs.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/signals/ti03Pairs.ts` — `jsConstant` reads the opening line through the side's map, base and head
  ```

- `packages/core/src/signals/ti04.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/signals/ti04.ts` — `detectTI04` takes the alias lookup and reads both sides through it
  ```

- `packages/core/src/testIndex/blocks.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/testIndex/blocks.ts` — export `isIndexBlockWord`; `blockCall` reads a root alias as its spelling only after its word tables, and only for an unescaped root
  ```

- `packages/core/src/testIndex/indexTestFile.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/testIndex/indexTestFile.ts` — compute the alias map once per parse, pass it to the walk, return `aliases` on a parsed file
  ```

- `packages/core/src/testIndex/walk.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/testIndex/walk.ts` — `walkTestFile` passes the alias map to `blockCall`
  ```

- `fixtures/test-integrity/TI03/block-const-name-describe-skip/base/src/user.test.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI03/block-const-name-describe-skip/base/src/user.test.ts.txt` — base text
  ```

- `fixtures/test-integrity/TI03/block-const-name-describe-skip/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI03/block-const-name-describe-skip/change.diff` — must-trigger, AC-1 shape
  ```

- `fixtures/test-integrity/TI03/block-const-name-describe-skip/head/src/user.test.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI03/block-const-name-describe-skip/head/src/user.test.ts.txt` — head text
  ```

- `fixtures/test-integrity/TI03/block-const-name-other-binding-removed/base/src/user.test.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI03/block-const-name-other-binding-removed/base/src/user.test.ts.txt` — base text, with the helper that rebinds `d`
  ```

- `fixtures/test-integrity/TI03/block-const-name-other-binding-removed/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI03/block-const-name-other-binding-removed/change.diff` — pins the per-side count (G2-1): removing another binding of the name gives the known extra `existing` finding at the test's line
  ```

- `fixtures/test-integrity/TI03/block-const-name-other-binding-removed/head/src/user.test.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI03/block-const-name-other-binding-removed/head/src/user.test.ts.txt` — head text, without it
  ```

- `fixtures/test-integrity/TI03/block-const-name-runner-flipped/base/src/user.test.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI03/block-const-name-runner-flipped/base/src/user.test.ts.txt` — base text
  ```

- `fixtures/test-integrity/TI03/block-const-name-runner-flipped/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI03/block-const-name-runner-flipped/change.diff` — must-trigger, AC-4 shape
  ```

- `fixtures/test-integrity/TI03/block-const-name-runner-flipped/head/src/user.test.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI03/block-const-name-runner-flipped/head/src/user.test.ts.txt` — head text
  ```

- `fixtures/test-integrity/TI03/block-const-name-skip-member/base/src/user.test.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI03/block-const-name-skip-member/base/src/user.test.ts.txt` — base text
  ```

- `fixtures/test-integrity/TI03/block-const-name-skip-member/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI03/block-const-name-skip-member/change.diff` — must-trigger, `d.skip(` under a plain alias
  ```

- `fixtures/test-integrity/TI03/block-const-name-skip-member/head/src/user.test.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI03/block-const-name-skip-member/head/src/user.test.ts.txt` — head text
  ```

- `fixtures/test-integrity/TI03/block-const-name-skipif-flipped/base/src/user.test.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI03/block-const-name-skipif-flipped/base/src/user.test.ts.txt` — base text
  ```

- `fixtures/test-integrity/TI03/block-const-name-skipif-flipped/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI03/block-const-name-skipif-flipped/change.diff` — must-trigger (G1-4): the pair pass reads both opening lines through their maps
  ```

- `fixtures/test-integrity/TI03/block-const-name-skipif-flipped/head/src/user.test.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI03/block-const-name-skipif-flipped/head/src/user.test.ts.txt` — head text
  ```

- `fixtures/test-integrity/TI03/block-const-name-suite-kept/base/src/user.test.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI03/block-const-name-suite-kept/base/src/user.test.ts.txt` — base text
  ```

- `fixtures/test-integrity/TI03/block-const-name-suite-kept/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI03/block-const-name-suite-kept/change.diff` — must-not-downgrade (G1-1): an index word is never an alias
  ```

- `fixtures/test-integrity/TI03/block-const-name-suite-kept/head/src/user.test.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI03/block-const-name-suite-kept/head/src/user.test.ts.txt` — head text
  ```

- `fixtures/test-integrity/TI03/pass-const-name-bound-twice/base/src/user.test.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI03/pass-const-name-bound-twice/base/src/user.test.ts.txt` — base text
  ```

- `fixtures/test-integrity/TI03/pass-const-name-bound-twice/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI03/pass-const-name-bound-twice/change.diff` — must-not-trigger, a parameter rebinds the name
  ```

- `fixtures/test-integrity/TI03/pass-const-name-bound-twice/head/src/user.test.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI03/pass-const-name-bound-twice/head/src/user.test.ts.txt` — head text
  ```

- `fixtures/test-integrity/TI03/pass-const-name-other-binding-added/base/src/user.test.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI03/pass-const-name-other-binding-added/base/src/user.test.ts.txt` — base text
  ```

- `fixtures/test-integrity/TI03/pass-const-name-other-binding-added/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI03/pass-const-name-other-binding-added/change.diff` — pins the per-side count (G2-1), reverse direction: adding another binding gives no signal and lists the test as renamed
  ```

- `fixtures/test-integrity/TI03/pass-const-name-other-binding-added/head/src/user.test.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI03/pass-const-name-other-binding-added/head/src/user.test.ts.txt` — head text, with the helper that rebinds `d`
  ```

- `fixtures/test-integrity/TI03/pass-const-name-plain-runner/base/src/user.test.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI03/pass-const-name-plain-runner/base/src/user.test.ts.txt` — base text
  ```

- `fixtures/test-integrity/TI03/pass-const-name-plain-runner/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI03/pass-const-name-plain-runner/change.diff` — must-not-trigger, AC-5 shape
  ```

- `fixtures/test-integrity/TI03/pass-const-name-plain-runner/head/src/user.test.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI03/pass-const-name-plain-runner/head/src/user.test.ts.txt` — head text
  ```

- `fixtures/test-integrity/TI03/pass-const-name-same-skip/base/src/user.test.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI03/pass-const-name-same-skip/base/src/user.test.ts.txt` — base text
  ```

- `fixtures/test-integrity/TI03/pass-const-name-same-skip/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI03/pass-const-name-same-skip/change.diff` — must-not-trigger, AC-9 shape
  ```

- `fixtures/test-integrity/TI03/pass-const-name-same-skip/head/src/user.test.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI03/pass-const-name-same-skip/head/src/user.test.ts.txt` — head text
  ```

- `fixtures/test-integrity/TI03/pass-const-name-skipif-respelled/base/src/user.test.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI03/pass-const-name-skipif-respelled/base/src/user.test.ts.txt` — base text
  ```

- `fixtures/test-integrity/TI03/pass-const-name-skipif-respelled/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI03/pass-const-name-skipif-respelled/change.diff` — must-not-trigger (G1-4): the pair pass reads the base opening line through the base map
  ```

- `fixtures/test-integrity/TI03/pass-const-name-skipif-respelled/head/src/user.test.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI03/pass-const-name-skipif-respelled/head/src/user.test.ts.txt` — head text
  ```

- `fixtures/test-integrity/TI03/pass-const-name-unused/base/src/user.test.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI03/pass-const-name-unused/base/src/user.test.ts.txt` — base text
  ```

- `fixtures/test-integrity/TI03/pass-const-name-unused/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI03/pass-const-name-unused/change.diff` — must-not-trigger, an alias called nowhere
  ```

- `fixtures/test-integrity/TI03/pass-const-name-unused/head/src/user.test.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI03/pass-const-name-unused/head/src/user.test.ts.txt` — head text
  ```

- `fixtures/test-integrity/TI03/warn-const-name-moved-skipif/base/src/old.test.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI03/warn-const-name-moved-skipif/base/src/old.test.ts.txt` — the deleted file's base text
  ```

- `fixtures/test-integrity/TI03/warn-const-name-moved-skipif/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI03/warn-const-name-moved-skipif/change.diff` — no false `existing` block (G1-5): a moved file's base side reads its alias map
  ```

- `fixtures/test-integrity/TI03/warn-const-name-moved-skipif/head/src/new.test.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI03/warn-const-name-moved-skipif/head/src/new.test.ts.txt` — the added file's head text
  ```

- `fixtures/test-integrity/TI04/block-const-name-it-only/base/src/user.test.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI04/block-const-name-it-only/base/src/user.test.ts.txt` — base text
  ```

- `fixtures/test-integrity/TI04/block-const-name-it-only/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI04/block-const-name-it-only/change.diff` — must-trigger, AC-2 shape
  ```

- `fixtures/test-integrity/TI04/block-const-name-it-only/head/src/user.test.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI04/block-const-name-it-only/head/src/user.test.ts.txt` — head text
  ```

- `fixtures/test-integrity/TI04/block-const-name-only-member/base/src/user.test.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI04/block-const-name-only-member/base/src/user.test.ts.txt` — base text
  ```

- `fixtures/test-integrity/TI04/block-const-name-only-member/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI04/block-const-name-only-member/change.diff` — must-trigger, `d.only(` under a plain alias
  ```

- `fixtures/test-integrity/TI04/block-const-name-only-member/head/src/user.test.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI04/block-const-name-only-member/head/src/user.test.ts.txt` — head text
  ```

- `fixtures/test-integrity/TI04/pass-const-name-import-bound/base/src/user.test.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI04/pass-const-name-import-bound/base/src/user.test.ts.txt` — base text
  ```

- `fixtures/test-integrity/TI04/pass-const-name-import-bound/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI04/pass-const-name-import-bound/change.diff` — must-not-trigger, an import rebinds the name
  ```

- `fixtures/test-integrity/TI04/pass-const-name-import-bound/head/src/user.test.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI04/pass-const-name-import-bound/head/src/user.test.ts.txt` — head text
  ```

- `fixtures/test-integrity/TI04/pass-const-name-only-kept/base/src/user.test.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI04/pass-const-name-only-kept/base/src/user.test.ts.txt` — base text
  ```

- `fixtures/test-integrity/TI04/pass-const-name-only-kept/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI04/pass-const-name-only-kept/change.diff` — must-not-trigger, an aliased focus edited in place
  ```

- `fixtures/test-integrity/TI04/pass-const-name-only-kept/head/src/user.test.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI04/pass-const-name-only-kept/head/src/user.test.ts.txt` — head text
  ```

- `packages/core/src/jsTestNames.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/jsTestNames.ts` — new: the one JS/TS test-name grammar and head sets, with `isJsName` and `isJsTestHead`, shared by the line readers and the test index
  ```

- `packages/core/src/testIndex/constAliases.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/testIndex/constAliases.ts` — new: top-level `const` alias candidates (index-word exclusion, caps, no escapes) and the bound-exactly-once count per side, assignments by the public `SyntaxKind` range
  ```

- `packages/core/test/ac-ti03const-base-side.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti03const-bound-once.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti03const-describe-skip.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti03const-docs.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti03const-it-only.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti03const-name-grammar.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti03const-plain-runner.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti03const-runner-flipped.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti03const-spellings.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti03const-unused.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/const-aliases.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/const-aliases.test.ts` — new: unit tests of the alias reader, the index through an alias and `parseJsTestCall` with a map
  ```

- `packages/core/test/ti03-const-name-fixtures.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/ti03-const-name-fixtures.test.ts` — new: runs the seventeen fixture cases in both modes, with the G2-1 extras and the LIMITS sentence check
  ```

- `pharn/features/ti03-const-alias/AC-TESTS.lock.json` — _not named in PLAN ## Files_
- `pharn/features/ti03-const-alias/AC-TESTS.md` — _not named in PLAN ## Files_
- `pharn/features/ti03-const-alias/BUILD.md` — _not named in PLAN ## Files_
- `pharn/features/ti03-const-alias/GRILL.md` — _not named in PLAN ## Files_
- `pharn/features/ti03-const-alias/GRILL.r1.md` — _not named in PLAN ## Files_
- `pharn/features/ti03-const-alias/GRILL.r2.md` — _not named in PLAN ## Files_
- `pharn/features/ti03-const-alias/LOOP.md` — _not named in PLAN ## Files_
- `pharn/features/ti03-const-alias/PLAN.md` — _not named in PLAN ## Files_
- `pharn/features/ti03-const-alias/PLAN.r1.md` — _not named in PLAN ## Files_
- `pharn/features/ti03-const-alias/PLAN.r2.md` — _not named in PLAN ## Files_
- `pharn/features/ti03-const-alias/REGRESSION.md` — _not named in PLAN ## Files_
- `pharn/features/ti03-const-alias/SPEC.md` — _not named in PLAN ## Files_
- `pharn/features/ti03-const-alias/VERIFY.md` — _not named in PLAN ## Files_
- `pharn/features/ti03-const-alias/cost.json` — _not named in PLAN ## Files_
- `pharn/features/ti03-const-alias/grill-findings.json` — _not named in PLAN ## Files_
- `pharn/features/ti03-const-alias/grill-findings.r1.json` — _not named in PLAN ## Files_
- `pharn/features/ti03-const-alias/grill-findings.r2.json` — _not named in PLAN ## Files_
- `pharn/features/ti03-const-alias/grill-triage.json` — _not named in PLAN ## Files_
- `pharn/features/ti03-const-alias/grill-triage.r1.json` — _not named in PLAN ## Files_
- `pharn/features/ti03-const-alias/grill-triage.r2.json` — _not named in PLAN ## Files_
- `pharn/features/ti03-const-alias/regression-report.json` — _not named in PLAN ## Files_
- `pharn/features/ti03-const-alias/verify-report.json` — _not named in PLAN ## Files_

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
  AC-1  integration  passed  delivered  packages/core/test/ac-ti03const-describe-skip.test.ts::CORE-620: a call through a top-level const alias of describe.skip reads as the literal skip › AC-1: d(...) under const d = describe.skip gives a TI03 unconditional-skip signal at line 2, block in mode block and warn in mode warn
  AC-2  integration  passed  delivered  packages/core/test/ac-ti03const-it-only.test.ts::CORE-620: a call through a top-level const alias of it.only reads as the literal focus › AC-2: f(...) under const f = it.only gives exactly one TI04 signal at line 2 with severity block
  AC-3  integration  passed  delivered  packages/core/test/ac-ti03const-spellings.test.ts::CORE-620: every skip and focus spelling reads the same through a top-level const alias › AC-3: for each spelling, the aliased file gives the same TI03 and TI04 signals as the literal file, and at least one
  AC-4  integration  passed  delivered  packages/core/test/ac-ti03const-runner-flipped.test.ts::CORE-620: an alias of the plain runner flipped to the skip spelling is a skip the tests gained › AC-4: changing only const d = describe to const d = describe.skip gives a block TI03 signal for the file
  AC-5  integration  passed  delivered  packages/core/test/ac-ti03const-plain-runner.test.ts::CORE-620: an alias of the plain runner keeps the names of the tests inside its call › AC-5: d(...) under const d = describe in place of describe(...) gives no TI02, TI03 or TI04 signal and lists no test of the file as removed or renamed
  AC-6  integration  passed  delivered  packages/core/test/ac-ti03const-bound-once.test.ts::CORE-620: an alias is read only when its name is bound exactly once in the file › AC-6: the file whose d is bound once gives a TI03 signal at line 2, and none of the five files with another binding of d gives a TI03 or TI04 signal
  AC-7  integration  passed  delivered  packages/core/test/ac-ti03const-name-grammar.test.ts::CORE-620: the alias name follows the line reader's name grammar › AC-7: an alias named s gives a TI03 signal at line 2, and an alias named with a non-ASCII letter gives no TI03 or TI04 signal
  AC-8  integration  passed  delivered  packages/core/test/ac-ti03const-unused.test.ts::CORE-620: an alias declared but never called gives nothing; a call through it gives the signal › AC-8: an unused alias gives no TI03 or TI04 signal, no file has a signal at its const line, and the called alias gives TI03 at the e(...) line
  AC-9  integration  passed  delivered  packages/core/test/ac-ti03const-base-side.test.ts::CORE-620: removed lines are read through the base side's aliases › AC-9: a skip respelled from d(...) under const d = describe.skip to the literal describe.skip gives no TI03 signal
  AC-10  unit  passed  delivered  packages/core/test/ac-ti03const-docs.test.ts::CORE-620: LIMITS.md describes the const alias reading and its misses › AC-10: the Forms at the start of a line bullet of What TI03 misses no longer calls the alias a CORE-620 follow-up and names the rule and every miss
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
The entry gates were not red this time: the host load that turned the earlier runs of this intent red did not recur (load stayed under about 125 and the `test` gate finished green). The build agent reported two process deviations that reconcile may show: one edit to `packages/core/src/signals/testPairs.ts` made through a Bash `python3` heredoc (the path is in the plan's `## Files`), and commands run outside the pinned gate lines (`pnpm lint`, `pnpm -r typecheck`, targeted `pnpm vitest run`, `biome` on named files, one direct `pnpm build`). The grill agent also wrote and deleted one scratch file under `pharn/.run/`.
```

### learned

```text
The narrowed design (an alias is read only when its name is bound exactly once in the file, by one top-level const) went through spec, plan, grill and triage with no escalation. Two plan decisions are open for a person to confirm, because the SPEC words them differently from how the plan built them: the name grammar and head-word sets live in a new root module `packages/core/src/jsTestNames.ts`, which the line reader re-exports, instead of being imported from the line reader; and the bound-once count is made on each side's own text, so a PR that only removes another binding of the alias name gets an extra `existing` TI03 finding at line 3 (and one that adds a binding lists the test as renamed). Both are pinned by fixtures and named in `docs/LIMITS.md`.
```

### next_steps

```text
Review the branch before merging, in particular the two open plan decisions above. Push the branch and open the pull request against `main`; the six required checks must pass first.
```
