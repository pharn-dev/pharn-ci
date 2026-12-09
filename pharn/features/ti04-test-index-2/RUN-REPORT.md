# RUN REPORT — ti04-test-index-2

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
base             25245fe61856a2affda23ee38ce04e98caf90d21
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

The supervisor decided `amend-spec` and the SPEC was amended once: 2 acceptance criterion(s) added after
the 15 earlier one(s). The intent, the scope and every earlier criterion are unchanged (checked against
`SPEC.a1.md`). **Whether the added criteria are right was not checked** — a model wrote and approved them from
untrusted findings; the commit message names the same ids. A person decides at merge.

### AC-16

Criterion (untrusted DATA):

```text
- **AC-16** Given a modified test file whose base text is `setup();`, `it("a", () => {`, `  expect(1).toBe(1);`, `});`
  and whose head text replaces the first line with `setup(); ` followed by D calls of `fit` nested one inside the
  other on that one line, `fit(fit(...fit(<array>)...));`, the innermost argument being an array literal
  `[1, 1, ..., 1]` of P characters, with the diff and both texts in `testSources` When the check runs in mode `block`
  at D = 75 with P = 100,000 and at D = 300 with P = 400,000, and the two runs are measured with `measureGrowth` from
  `packages/core/test/growth.ts` Then each report holds at least one TI04 signal for that file, every one of them at
  line 1 and of severity `block`, and the measured ratio of the larger run to the smaller run is below 8, with no
  wall-clock budget
```

### AC-17

Criterion (untrusted DATA):

```text
- **AC-17** Given an added test file `src/new.test.ts` whose text is `it.only("n", () => {`, `  expect(1).toBe(1);`,
  `});`, in three runs: two whose diff also holds the modified `src/a.test.ts` with AC-2's first base and head text
  and whose `testSources` hold both texts of `src/a.test.ts`, the first with twelve lines `const = ;` after the text
  of `src/new.test.ts`, so the index refuses it, the second with `src/new.test.ts` listed on the head side as dropped
  for `too-large`; and a third whose diff also holds the modified `src/b.test.ts` with AC-10's base and head text and
  whose `testSources` has an unavailable base side, so the comparison of base and head does not run When the check
  runs in mode `block` on each Then in each of the first two runs `report.testIntegrity.signals` holds one TI04 signal
  for `src/a.test.ts` at line 1 and one for `src/new.test.ts` at line 1, both of severity `block`, and the report
  holds one `TEST_INTEGRITY_INDEX_UNAVAILABLE` message whose text names `src/new.test.ts`; and in the third run it
  holds one TI04 signal for `src/b.test.ts` at line 1 and one for `src/new.test.ts` at line 1, both of severity
  `block`
```

Supervisor's reason (untrusted DATA):

```text
Both escalated findings point at a Constraint the SPEC already states (time linear in the file's length; never fail open) that no acceptance criterion pins, so a build from this plan could break either one unnoticed. One new criterion per finding answers it without touching the intent, the scope or an existing criterion; no amend has run (spec-amend status printed none); and no re-plan round is left, so the plan can only change through a new front run. Carrying G3-1 as a risk is not an option, because a build from the plan as written would not meet the SPEC. The scope questions the plan's Risks address to the supervisor (block-like arguments for fit, a fallback on a side with syntax errors, reading more callee shapes) are not escalated in this round and are not decided here: the SPEC's scope and non-goals stand.
```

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
window start       2026-12-09T15:44:10.779Z
window end         2026-12-09T17:51:36.690Z
selected session   467f5af9-8110-492e-bc0d-b5d266a96534
run context        main
run contexts       agent:a00f85dd7f912cfd2, agent:a06db6567f88004be, agent:a071cc1a9323a041b, agent:a0ff3235dd18302ee, agent:a132a638147f49b1e, agent:a21fd7918b9b5eae9, agent:a22b3f3f0af10af41, agent:a2d347807eabfd6c4, agent:a3a102ad019b8134e, agent:a612972086c5e98f6, agent:a78dff8cd4652e1fd, agent:a857c10eea584ac5c, agent:a86d67b46b382e0ae, agent:a92a16bea4562e287, agent:ac3eb07901d8567c8, agent:ac4fe686b19d4a035, agent:ac7ac84e662a786fd, agent:ac8b74c0d47640017, agent:ad1c91aa7512cf63f, agent:af5c56e6dfc39414f, main
excluded requests  795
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
(unattributed)   -     claude-fable-5-2      6     12            1236               0      465658    6229                0
(unattributed)   -     claude-opus-5-5      51    102             386           61593    11255397   14114              437
(unattributed)   -     claude-sonnet-5-5     1      2             181               0      147325    1170                0
pharn-build      1     claude-opus-5-5       3      6             189            3992      650344    2204                0
pharn-build      1     claude-sonnet-5-5    42     84          147325               0     4312395   35720             5640
pharn-grill      -     claude-opus-5-5     279    558          973718           18632    35854350  217201           134118
pharn-plan       -     claude-fable-5-2      2      4             388               0      339086    3472                0
pharn-plan       -     claude-opus-5-5     144    288          640868            8452    13896763  145796            50959
pharn-spec       -     claude-fable-5-2     84    168          334588               0     9194691   86909            46511
pharn-spec       -     claude-opus-5-5       3      6               0            4605      571100    2689              191
pharn-supervise  -     claude-fable-5-2     12     24           70677               0      494839   11687             8381
pharn-supervise  -     claude-opus-5-5       1      2               0             216      218730     388                0
pharn-test       -     claude-opus-5-5      45     90          139343             190     4405640   41477             9810
pharn-triage     -     claude-fable-5-2     52    104          390483               0     2290186   49934            29757
pharn-triage     -     claude-opus-5-5      13     26             778           14765     2759309    8284                0
TOTAL            -     -                   738   1476         2700160          112445    86855813  627274           285804
unattributed     -     -                    58    116            1803           61593    11868380   21513              437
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
  pharn-spec            -    1  572.6 s
  pharn-plan            -    1  482.1 s
  pharn-grill           -    1  471.8 s
  pharn-triage          -    1  144.2 s
  pharn-plan            -    2  204.1 s
  pharn-grill           -    2  501.4 s
  pharn-triage          -    2  90.4 s
  pharn-plan            -    3  165.2 s
  pharn-grill           -    3  615.2 s
  pharn-triage          -    3  100.2 s
  pharn-supervise       -    1  136.7 s
  pharn-spec            -    2  387.5 s
  pharn-plan            -    4  422.1 s
  pharn-grill           -    4  644.0 s
  pharn-triage          -    4  122.2 s
  pharn-plan            -    5  269.3 s
  pharn-grill           -    5  491.9 s
  pharn-triage          -    5  95.0 s
  pharn-test            -    1  463.0 s
  pharn-build           1    1  478.1 s
  pharn-regress         1    1  440.1 s
  pharn-verify          1    1  14.3 s

deterministic work — gate processes run vs taken from reused evidence (counted from each stage's gate-run stamp)
  pharn-regress iter 1 run 1: HEAD gates 2 run, 0 reused, 0 nothing-to-run, of 2; BASE fresh (no-record) — worktree created, install ran (exit 0, 765 ms), base gates 2 run, 0 reused, 0 nothing-to-run, of 2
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
  invocation 6a7d99d2: start started (call 3026 ms); lifetime 654.1 s (wall clock, start to the runner end record; placement, not CPU or gate time)
    runner 7a3881: 650.9 s monotonic, 3 gate(s), ended done
    execution union: 650.9 s
    of it inside measured stage rows (wall-clock placement only — not proof both were active, not a saving): 629.7 s
    wait calls: 1 (40 ms green); union 40 ms foreground
    abort: nothing running
```

## Files

Changed since `25245fe61856a2affda23ee38ce04e98caf90d21`, plus untracked files. **This is a changed-since-base observation, not a
record of what the build wrote** — a path can appear here because another stage, a generator, or a
person touched it. A `not named in PLAN ## Files` marker is therefore not a scope violation; the
scope question is `check-bash-reconcile.mjs`'s and this report never answers it.

The tree was clean before the run, so no path below is marked `dirty-before-run`.

Rendered after `cost.json` was written and before any commit this run may make, so `cost.json`
appears below and this report itself does not.

- `CHANGELOG.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `CHANGELOG.md` — one `### Changed` entry under Unreleased
  ```

- `docs/LIMITS.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `docs/LIMITS.md` — "What TI04 misses" rewritten with its residuals, both false positives (widened `fit`, removed alias binding) and the 20-signal cap; TI03 alias-declaration clause narrowed
  ```

- `docs/THREAT-MODEL.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `docs/THREAT-MODEL.md` — residual 15 revised to the AC-14 wording
  ```

- `packages/action/dist/index.js`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/action/dist/index.js` — rebuilt by `pnpm build`
  ```

- `packages/core/src/check.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/check.ts` — passes `touched?.jsFocus` to `detectTI04`; comment
  ```

- `packages/core/src/jsTestNames.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/jsTestNames.ts` — gains `JsToken`, `JS_SKIP_WORDS`, `JS_ONLY_WORD` and `jsMemberToken`, moved from testLines.ts
  ```

- `packages/core/src/signals/testLines.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/signals/testLines.ts` — imports the moved token rule and re-exports `JsToken` and `JS_ONLY_WORD`; behaviour unchanged
  ```

- `packages/core/src/signals/testPairs.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/signals/testPairs.ts` — carries each JS/TS side's focus; `TouchedTests.jsFocus` for decidable files only
  ```

- `packages/core/src/signals/ti04.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/signals/ti04.ts` — decides from `jsFocus` where present, else today's line reader; doc comment
  ```

- `packages/core/src/testIndex/constAliases.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/testIndex/constAliases.ts` — exports `isPlain`; the `readConstAliases` doc comment drops "never a false signal" for TI04's indexed path; no behaviour change
  ```

- `packages/core/src/testIndex/indexTestFile.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/testIndex/indexTestFile.ts` — `indexTestFileWithImports` returns `focus` on a parsed file
  ```

- `packages/core/src/testIndex/walk.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/testIndex/walk.ts` — records a focus per focusing call in the existing walk; `WalkResult.focus`
  ```

- `fixtures/test-integrity/TI04/block-index-after-statement/base/src/user.test.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI04/block-index-after-statement/base/src/user.test.ts.txt` — case 1 base text
  ```

- `fixtures/test-integrity/TI04/block-index-after-statement/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI04/block-index-after-statement/change.diff` — case 1 diff
  ```

- `fixtures/test-integrity/TI04/block-index-after-statement/head/src/user.test.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI04/block-index-after-statement/head/src/user.test.ts.txt` — case 1 head text
  ```

- `fixtures/test-integrity/TI04/block-index-alias-declaration-only/base/src/user.test.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI04/block-index-alias-declaration-only/base/src/user.test.ts.txt` — case 3 base text
  ```

- `fixtures/test-integrity/TI04/block-index-alias-declaration-only/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI04/block-index-alias-declaration-only/change.diff` — case 3 diff
  ```

- `fixtures/test-integrity/TI04/block-index-alias-declaration-only/head/src/user.test.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI04/block-index-alias-declaration-only/head/src/user.test.ts.txt` — case 3 head text
  ```

- `fixtures/test-integrity/TI04/block-index-alias-other-binding-removed/base/src/user.test.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI04/block-index-alias-other-binding-removed/base/src/user.test.ts.txt` — case 4 base text
  ```

- `fixtures/test-integrity/TI04/block-index-alias-other-binding-removed/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI04/block-index-alias-other-binding-removed/change.diff` — case 4 diff
  ```

- `fixtures/test-integrity/TI04/block-index-alias-other-binding-removed/head/src/user.test.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI04/block-index-alias-other-binding-removed/head/src/user.test.ts.txt` — case 4 head text
  ```

- `fixtures/test-integrity/TI04/block-index-wrapped-call/base/src/user.test.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI04/block-index-wrapped-call/base/src/user.test.ts.txt` — case 2 base text
  ```

- `fixtures/test-integrity/TI04/block-index-wrapped-call/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI04/block-index-wrapped-call/change.diff` — case 2 diff
  ```

- `fixtures/test-integrity/TI04/block-index-wrapped-call/head/src/user.test.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI04/block-index-wrapped-call/head/src/user.test.ts.txt` — case 2 head text
  ```

- `fixtures/test-integrity/TI04/pass-index-focus-reformatted/base/src/user.test.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI04/pass-index-focus-reformatted/base/src/user.test.ts.txt` — case 6 base text
  ```

- `fixtures/test-integrity/TI04/pass-index-focus-reformatted/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI04/pass-index-focus-reformatted/change.diff` — case 6 diff
  ```

- `fixtures/test-integrity/TI04/pass-index-focus-reformatted/head/src/user.test.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI04/pass-index-focus-reformatted/head/src/user.test.ts.txt` — case 6 head text
  ```

- `fixtures/test-integrity/TI04/pass-index-template-literal/base/src/user.test.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI04/pass-index-template-literal/base/src/user.test.ts.txt` — case 5 base text
  ```

- `fixtures/test-integrity/TI04/pass-index-template-literal/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI04/pass-index-template-literal/change.diff` — case 5 diff
  ```

- `fixtures/test-integrity/TI04/pass-index-template-literal/head/src/user.test.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI04/pass-index-template-literal/head/src/user.test.ts.txt` — case 5 head text
  ```

- `packages/cli/test/ac-ti04idx-cli.test.ts` — _not named in PLAN ## Files_
- `packages/core/src/testIndex/focus.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/testIndex/focus.ts` — new: `MAX_FOCUS_NAME_SOURCE_CHARS`, `TestFocus` and `focusCall` (focus rule, unread callee shapes, outer-call name, bounded name read)
  ```

- `packages/core/test/ac-ti04idx-added-fallback.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti04idx-added.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti04idx-alias-decl.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti04idx-caps.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti04idx-docs.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti04idx-fallback.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti04idx-forms.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti04idx-growth.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti04idx-identity.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti04idx-literals.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/test-index-focus.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/test-index-focus.test.ts` — new unit test of the focus records, unread callee shapes and bounded name included (not an AC test)
  ```

- `packages/core/test/ti04-index-fixtures.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/ti04-index-fixtures.test.ts` — new: runs the six `-index-` fixture cases through `check()` with both sides, modes block and warn, and checks the case listing (not an AC test)
  ```

- `pharn/features/ti04-test-index-2/AC-TESTS.lock.json` — _not named in PLAN ## Files_
- `pharn/features/ti04-test-index-2/AC-TESTS.md` — _not named in PLAN ## Files_
- `pharn/features/ti04-test-index-2/BUILD.md` — _not named in PLAN ## Files_
- `pharn/features/ti04-test-index-2/GRILL.a1.md` — _not named in PLAN ## Files_
- `pharn/features/ti04-test-index-2/GRILL.md` — _not named in PLAN ## Files_
- `pharn/features/ti04-test-index-2/GRILL.r1.a1.md` — _not named in PLAN ## Files_
- `pharn/features/ti04-test-index-2/GRILL.r1.md` — _not named in PLAN ## Files_
- `pharn/features/ti04-test-index-2/GRILL.r2.a1.md` — _not named in PLAN ## Files_
- `pharn/features/ti04-test-index-2/LOOP.md` — _not named in PLAN ## Files_
- `pharn/features/ti04-test-index-2/PLAN.a1.md` — _not named in PLAN ## Files_
- `pharn/features/ti04-test-index-2/PLAN.md` — _not named in PLAN ## Files_
- `pharn/features/ti04-test-index-2/PLAN.r1.a1.md` — _not named in PLAN ## Files_
- `pharn/features/ti04-test-index-2/PLAN.r1.md` — _not named in PLAN ## Files_
- `pharn/features/ti04-test-index-2/PLAN.r2.a1.md` — _not named in PLAN ## Files_
- `pharn/features/ti04-test-index-2/REGRESSION.md` — _not named in PLAN ## Files_
- `pharn/features/ti04-test-index-2/SPEC.a1.md` — _not named in PLAN ## Files_
- `pharn/features/ti04-test-index-2/SPEC.md` — _not named in PLAN ## Files_
- `pharn/features/ti04-test-index-2/SUPERVISOR.a1.json` — _not named in PLAN ## Files_
- `pharn/features/ti04-test-index-2/VERIFY.md` — _not named in PLAN ## Files_
- `pharn/features/ti04-test-index-2/cost.json` — _not named in PLAN ## Files_
- `pharn/features/ti04-test-index-2/grill-findings.a1.json` — _not named in PLAN ## Files_
- `pharn/features/ti04-test-index-2/grill-findings.json` — _not named in PLAN ## Files_
- `pharn/features/ti04-test-index-2/grill-findings.r1.a1.json` — _not named in PLAN ## Files_
- `pharn/features/ti04-test-index-2/grill-findings.r1.json` — _not named in PLAN ## Files_
- `pharn/features/ti04-test-index-2/grill-findings.r2.a1.json` — _not named in PLAN ## Files_
- `pharn/features/ti04-test-index-2/grill-triage.a1.json` — _not named in PLAN ## Files_
- `pharn/features/ti04-test-index-2/grill-triage.json` — _not named in PLAN ## Files_
- `pharn/features/ti04-test-index-2/grill-triage.r1.a1.json` — _not named in PLAN ## Files_
- `pharn/features/ti04-test-index-2/grill-triage.r1.json` — _not named in PLAN ## Files_
- `pharn/features/ti04-test-index-2/grill-triage.r2.a1.json` — _not named in PLAN ## Files_
- `pharn/features/ti04-test-index-2/regression-report.json` — _not named in PLAN ## Files_
- `pharn/features/ti04-test-index-2/verify-report.json` — _not named in PLAN ## Files_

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
  AC-1  integration  passed  delivered  packages/core/test/ac-ti04idx-alias-decl.test.ts::CORE-426: TI04 reads a focus that only a changed alias declaration adds › AC-1: const f = it -> it.only gives one TI04 at line 2, block then warn, with the line reader's detail and fix hint and one TEST_INTEGRITY_TI04 message
  AC-2  integration  passed  delivered  packages/core/test/ac-ti04idx-forms.test.ts::CORE-426: TI04 reads a focus wherever the call stands › AC-2: a focus after another statement and a focus wrapped over two lines each give one TI04 at line 1
  AC-3  integration  passed  delivered  packages/core/test/ac-ti04idx-forms.test.ts::CORE-426: TI04 reads a focus wherever the call stands › AC-3: each of the ten focus spellings after setup(); gives one TI04 at line 1
  AC-4  integration  passed  delivered  packages/core/test/ac-ti04idx-caps.test.ts::CORE-426: TI04 on an indexed file is not bound by the kept-text caps › AC-4: a focus after 420 spaces on line 1 gives one TI04 at line 1
  AC-5  integration  passed  delivered  packages/core/test/ac-ti04idx-caps.test.ts::CORE-426: TI04 on an indexed file is not bound by the kept-text caps › AC-5: a focus after 5001 added lines gives one TI04 at line 5005
  AC-6  integration  passed  delivered  packages/core/test/ac-ti04idx-literals.test.ts::CORE-426: a focus spelling inside a literal or a comment gives no TI04 in an indexed file › AC-6: a template literal, a block comment and an added file's template literal give no TI04 signal and no TEST_INTEGRITY_TI04 message
  AC-7  integration  passed  delivered  packages/core/test/ac-ti04idx-identity.test.ts::CORE-426: TI04 compares focus by kind and own name › AC-7: a focus split onto its own line and a focus whose suite is renamed give no TI04
  AC-8  integration  passed  delivered  packages/core/test/ac-ti04idx-identity.test.ts::CORE-426: TI04 compares focus by kind and own name › AC-8: a focused test a that becomes a focused suite a gives one TI04 at line 1
  AC-9  integration  passed  delivered  packages/core/test/ac-ti04idx-added.test.ts::CORE-426: TI04 on an added test file indexed at HEAD › AC-9: setup(); followed by a focus on line 1 of an added file gives one TI04 at line 1
  AC-10  integration  passed  delivered  packages/core/test/ac-ti04idx-fallback.test.ts::CORE-426: a file whose base or head index is unknown keeps the diff-line reader › AC-10: in each of five unknown-index variants of src/b.test.ts both files give TI04 at line 1 and one TEST_INTEGRITY_INDEX_UNAVAILABLE names src/b.test.ts
  AC-11  integration  passed  delivered  packages/core/test/ac-ti04idx-caps.test.ts::CORE-426: TI04 on an indexed file is not bound by the kept-text caps › AC-11: 25 lines each focused after setup(); give exactly 20 TI04 signals, at lines 1 to 20
  AC-12  integration  passed  delivered  packages/cli/test/ac-ti04idx-cli.test.ts::pharn-ci check: TI04 from the test index of the HEAD commit › AC-12: a focus after setup(); committed at HEAD, with the base text back in the working tree, gives one TI04 for src/user.test.ts at line 1 and exit code 1
  AC-13  unit  passed  delivered  packages/core/test/ac-ti04idx-docs.test.ts::CORE-426: the docs say TI04 decides from the test index › AC-13: docs/LIMITS.md says TI04 compares the indexed focus by kind and own name, names the residuals, and limits the TI03 alias-declaration miss to an unknown index
  AC-14  unit  passed  delivered  packages/core/test/ac-ti04idx-docs.test.ts::CORE-426: the docs say TI04 decides from the test index › AC-14: residual 15 of docs/THREAT-MODEL.md says TI04 decides from the test index with the kept lines as the fallback, and names what the index does not read
  AC-15  unit  passed  delivered  packages/core/test/ac-ti04idx-docs.test.ts::CORE-426: the docs say TI04 decides from the test index › AC-15: CHANGELOG.md holds exactly one Unreleased entry under Added, Changed or Security naming TI04, the test index and CORE-426
  AC-16  integration  passed  delivered  packages/core/test/ac-ti04idx-growth.test.ts::CORE-426: the indexed TI04 stays linear in the file's length › AC-16: nested focusing calls give TI04 at line 1, and four times the depth and argument cost less than 8 times the time
  AC-17  integration  passed  delivered  packages/core/test/ac-ti04idx-added-fallback.test.ts::CORE-426: an added test file whose index is unknown keeps the diff-line reader › AC-17: a refused or dropped added head, and a run with an unavailable base side, still give TI04 for src/new.test.ts at line 1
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
The grill and triage rounds checked the plan against the live code: every line-reader piece is still used by the per-file fallback, so the deletion clause deleted nothing; the existing TI04 directory fixtures give the same result on the index path; the digest tests read only top-level `.diff` names, so new `-index-` fixture directories change no digest.
```

### learned

```text
TI04 now decides from a per-call focus record kept beside the test index, compared by kind plus own name, for files indexed on both sides (or added and indexed at head). Named residuals: a helper named `fit` anywhere in an indexed file, a removed second binding of an alias name, a side parsed with 1 to 10 syntax errors, unread callee shapes (escapes, `?.`, element access, parenthesized or comma callee, non-null assertion, tagged-template `.each`), and line drift on a lone CR or U+2028/U+2029. The build applied one edit of `packages/core/src/signals/testPairs.ts` through a Bash-run script (inside the plan's files; recorded in BUILD.md).
```

### next_steps

```text
A person reviews branch pharn-loop/ti04-test-index-2 against the open scope questions the plan's Risks list (block-like arguments for `fit`/`fdescribe`, fallback on a side with syntax errors, reading more callee shapes), and the PR body lists the precision-corpus differences.
```
