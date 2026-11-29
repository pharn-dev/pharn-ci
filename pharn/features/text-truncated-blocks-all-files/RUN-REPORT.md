# RUN REPORT — text-truncated-blocks-all-files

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
base             f974b692cf071de16c618be582da6363036c3e1e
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
window start       2026-11-29T12:01:07.652Z
window end         2026-11-29T12:49:33.577Z
selected session   47ea34f8-53f0-4678-bf09-6953dfac5697
run context        main
run contexts       agent:a11efaadd63b20ea5, agent:a28d791230d79bad7, agent:a46100030ada8a80f, agent:a75ae646f5af6095d, agent:a7ee791a408e7d552, agent:a836f3b1899f6397c, agent:a89f865ee8812d8f1, agent:a9e030e9bcbce87dd, agent:ac985aaf3534b7987, agent:ad4521887158bbe87, agent:addd24b2c84074d1c, agent:ae6676a2badcb1504, main
excluded requests  18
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
(unattributed)  -     claude-opus-5-5       1      2             538               0       63728     890                0
(unattributed)  -     claude-sonnet-5-5    37     76             990           60776     6360945   10449              426
pharn-build     1     claude-opus-5-5       1      2             195               0       87773    1824                0
pharn-build     1     claude-sonnet-5-5    30     60           64448             850     1846011   12365              869
pharn-grill     -     claude-opus-5-5     128    256          379687               0    10666133   64365            24724
pharn-grill     -     claude-sonnet-5-5     6     14               0            8521     1085749    1255                0
pharn-plan      -     claude-opus-5-5      50    100          200155               0     2378682   42590             7197
pharn-plan      -     claude-sonnet-5-5     6     12               0            4004     1066667    1220                0
pharn-regress   1     claude-sonnet-5-5     1      2             184               0       68833    1114                0
pharn-spec      -     claude-opus-5-5      34     68           81503               0     1930210   17812             7929
pharn-spec      -     claude-sonnet-5-5     2      4               0            1691      326969     775               48
pharn-test      -     claude-opus-5-5      35     70           83388               0     2088643   17153             5922
pharn-test      -     claude-sonnet-5-5     2      4               0             822      397726     390                0
pharn-triage    -     claude-opus-5-5       3      6            1098               0      391908    3159                0
pharn-triage    -     claude-sonnet-5-5    27     54          112315            5014     1571783    7701             1359
TOTAL           -     -                   363    730          924501           81678    30331760  183062            48474
unattributed    -     -                    38     78            1528           60776     6424673   11339              426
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
  pharn-spec            -    1  249.1 s
  pharn-plan            -    1  212.7 s
  pharn-grill           -    1  316.3 s
  pharn-triage          -    1  33.7 s
  pharn-plan            -    2  115.2 s
  pharn-grill           -    2  245.7 s
  pharn-triage          -    2  36.4 s
  pharn-plan            -    3  121.2 s
  pharn-grill           -    3  292.3 s
  pharn-triage          -    3  32.0 s
  pharn-test            -    1  282.4 s
  pharn-build           1    1  372.6 s
  pharn-regress         1    1  418.1 s
  pharn-verify          1    1  12.7 s

deterministic work — gate processes run vs taken from reused evidence (counted from each stage's gate-run stamp)
  pharn-regress iter 1 run 1: HEAD gates 2 run, 0 reused, 0 nothing-to-run, of 2; BASE fresh (no-record) — worktree created, install ran (exit 0, 752 ms), base gates 2 run, 0 reused, 0 nothing-to-run, of 2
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
  invocation b02975fa: start started (call 2581 ms); lifetime 427.1 s (wall clock, start to the runner end record; placement, not CPU or gate time)
    runner 5ba39b: 424.4 s monotonic, 4 gate(s), ended done
    execution union: 424.4 s
    of it inside measured stage rows (wall-clock placement only — not proof both were active, not a saving): 410.4 s
    wait calls: 1 (203 ms green); union 203 ms foreground
    abort: nothing running
```

## Files

Changed since `f974b692cf071de16c618be582da6363036c3e1e`, plus untracked files. **This is a changed-since-base observation, not a
record of what the build wrote** — a path can appear here because another stage, a generator, or a
person touched it. A `not named in PLAN ## Files` marker is therefore not a scope violation; the
scope question is `check-bash-reconcile.mjs`'s and this report never answers it.

The tree was clean before the run, so no path below is marked `dirty-before-run`.

Rendered after `cost.json` was written and before any commit this run may make, so `cost.json`
appears below and this report itself does not.

- `CHANGELOG.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `CHANGELOG.md` — one line under Unreleased, Changed (CORE-407), naming a modified or renamed `package.json`
  ```

- `docs/LIMITS.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `docs/LIMITS.md` — section 8 `The diff.` bullet and the section 2 bullet state the new level, and section 8 names the accept label (Action only) and mode `warn` as ways past a cut generated file
  ```

- `docs/checks/test-integrity.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `docs/checks/test-integrity.md` — the paragraph about files cut past 5000 changed lines, with the anchor wording, the added-test-file sentence (AC-6) and the CLI's lack of an accept label
  ```

- `docs/output.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `docs/output.md` — the `TEST_INTEGRITY_TEXT_TRUNCATED` row states the new level, the ways past a cut generated file, and that the CLI has no accept label
  ```

- `packages/action/dist/index.js`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/action/dist/index.js` — rebuilt with `pnpm build` (AGENTS.md rule 7)
  ```

- `packages/core/src/check.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/check.ts` — drop the `textTruncatedTestFiles` computation, its pass-through and the `textCutModifiedTestFiles` import; update the comment
  ```

- `packages/core/src/report.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/report.ts` — the `TEST_INTEGRITY_TEXT_TRUNCATED` level is `error` in mode `block` whenever the cut list is not empty; the `textTruncatedTestFiles` input is removed; doc comments updated
  ```

- `packages/core/src/signals/signalFiles.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/signals/signalFiles.ts` — delete `textCutModifiedTestFiles` and its doc comment; `textCutSignalFiles` unchanged
  ```

- `packages/core/test/ac-text-truncated.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/ac-text-truncated.test.ts` — header comment and inline CORE-69 comment brought in line with the new rule; assertions unchanged
  ```

- `packages/core/test/ac-unreadable-fails-level-table.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/ac-unreadable-fails-level-table.test.ts` — the cut added test file and the cut source file rows now expect `error` in mode `block`; test title reworded (intended output change)
  ```

- `packages/core/test/ac-cut-blocks-all-files-docs.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-cut-blocks-all-files.test.ts` — _not named in PLAN ## Files_
- `pharn/features/text-truncated-blocks-all-files/AC-TESTS.lock.json` — _not named in PLAN ## Files_
- `pharn/features/text-truncated-blocks-all-files/AC-TESTS.md` — _not named in PLAN ## Files_
- `pharn/features/text-truncated-blocks-all-files/BUILD.md` — _not named in PLAN ## Files_
- `pharn/features/text-truncated-blocks-all-files/GRILL.md` — _not named in PLAN ## Files_
- `pharn/features/text-truncated-blocks-all-files/GRILL.r1.md` — _not named in PLAN ## Files_
- `pharn/features/text-truncated-blocks-all-files/GRILL.r2.md` — _not named in PLAN ## Files_
- `pharn/features/text-truncated-blocks-all-files/LOOP.md` — _not named in PLAN ## Files_
- `pharn/features/text-truncated-blocks-all-files/PLAN.md` — _not named in PLAN ## Files_
- `pharn/features/text-truncated-blocks-all-files/PLAN.r1.md` — _not named in PLAN ## Files_
- `pharn/features/text-truncated-blocks-all-files/PLAN.r2.md` — _not named in PLAN ## Files_
- `pharn/features/text-truncated-blocks-all-files/REGRESSION.md` — _not named in PLAN ## Files_
- `pharn/features/text-truncated-blocks-all-files/SPEC.md` — _not named in PLAN ## Files_
- `pharn/features/text-truncated-blocks-all-files/VERIFY.md` — _not named in PLAN ## Files_
- `pharn/features/text-truncated-blocks-all-files/cost.json` — _not named in PLAN ## Files_
- `pharn/features/text-truncated-blocks-all-files/grill-findings.json` — _not named in PLAN ## Files_
- `pharn/features/text-truncated-blocks-all-files/grill-findings.r1.json` — _not named in PLAN ## Files_
- `pharn/features/text-truncated-blocks-all-files/grill-findings.r2.json` — _not named in PLAN ## Files_
- `pharn/features/text-truncated-blocks-all-files/grill-triage.json` — _not named in PLAN ## Files_
- `pharn/features/text-truncated-blocks-all-files/grill-triage.r1.json` — _not named in PLAN ## Files_
- `pharn/features/text-truncated-blocks-all-files/grill-triage.r2.json` — _not named in PLAN ## Files_
- `pharn/features/text-truncated-blocks-all-files/regression-report.json` — _not named in PLAN ## Files_
- `pharn/features/text-truncated-blocks-all-files/verify-report.json` — _not named in PLAN ## Files_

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
  AC-1  unit  passed  delivered  packages/core/test/ac-cut-blocks-all-files.test.ts::CORE-407: TEST_INTEGRITY_TEXT_TRUNCATED is an error in mode block for every file it names › AC-1: a modified .github/workflows/ci.yml cut past 5000 changed lines gives one error naming it, and the verdict is fail | packages/core/test/ac-cut-blocks-all-files.test.ts::CORE-407: TEST_INTEGRITY_TEXT_TRUNCATED is an error in mode block for every file it names › AC-1: a modified .pharn/ci.yml cut past 5000 changed lines gives one error naming it, and the verdict is fail | packages/core/test/ac-cut-blocks-all-files.test.ts::CORE-407: TEST_INTEGRITY_TEXT_TRUNCATED is an error in mode block for every file it names › AC-1: a modified package.json cut past 5000 changed lines gives one error naming it, and the verdict is fail | packages/core/test/ac-cut-blocks-all-files.test.ts::CORE-407: TEST_INTEGRITY_TEXT_TRUNCATED is an error in mode block for every file it names › AC-1: a modified pyproject.toml cut past 5000 changed lines gives one error naming it, and the verdict is fail | packages/core/test/ac-cut-blocks-all-files.test.ts::CORE-407: TEST_INTEGRITY_TEXT_TRUNCATED is an error in mode block for every file it names › AC-1: a modified src/app.ts cut past 5000 changed lines gives one error naming it, and the verdict is fail
  AC-2  unit  passed  delivered  packages/core/test/ac-cut-blocks-all-files.test.ts::CORE-407: TEST_INTEGRITY_TEXT_TRUNCATED is an error in mode block for every file it names › AC-2: an added test file src/cutnew.test.ts cut past 5000 added lines gives an error naming it, and the verdict is fail
  AC-3  unit  passed  delivered  packages/core/test/ac-cut-blocks-all-files.test.ts::CORE-407: TEST_INTEGRITY_TEXT_TRUNCATED is an error in mode block for every file it names › AC-3: the accept label lowers the cut-workflow error to warn, the verdict to warn, and testIntegrity.accepted names the label and the reviewer
  AC-4  unit  passed  delivered  packages/core/test/ac-cut-blocks-all-files.test.ts::CORE-407: TEST_INTEGRITY_TEXT_TRUNCATED is an error in mode block for every file it names › AC-4: a parsed diff with a cut binary src/blob.ts and a cut src/app.ts gives one error naming src/app.ts and not src/blob.ts
  AC-5  unit  passed  delivered  packages/core/test/ac-cut-blocks-all-files-docs.test.ts::CORE-407: the docs say a cut file is an error in mode block for every file the message names › AC-5: LIMITS.md section 8, the output.md row and the test-integrity.md paragraph each state the new level, name the accept label and mode warn as ways past a cut generated file, and name no exclude or .gitattributes
  AC-6  unit  passed  delivered  packages/core/test/ac-cut-blocks-all-files-docs.test.ts::CORE-407: the docs say a cut file is an error in mode block for every file the message names › AC-6: test-integrity.md no longer says an added JS/TS test file stays a warning without qualification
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
Whether the error should also cover files only a warn-level signal reads (Python/Go test files, pytest config); the
plan followed the increment description's list and names every file the message names. The corpus measurement was not
re-run in this run (the earlier run measured 1 new error in 1200 frozen PRs).
```

### learned

```text
Two re-plan rounds were needed, both over docs wording the AC-5 test matches by substring: the wording must carry the
shared anchor phrase in all three passages and must not say "only", since splitting a PR and a binary entry also avoid
the cut.
```

### next_steps

```text
Branch from the loop's commit, run build, lint and test, add the CHANGELOG line, push and open the PR; the PR text
should explain the two moved rows in `ac-unreadable-fails-level-table.test.ts` and name the follow-ups (the fix hint
still says "test lines"; the vendored skill reference `codes.md` is stale since CORE-69).
```
