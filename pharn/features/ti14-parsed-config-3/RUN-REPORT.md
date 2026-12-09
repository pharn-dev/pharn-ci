# RUN REPORT — ti14-parsed-config-3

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
base             2f10c0b2d457997be70cf84e20d5d5c2380a70df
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
window start       2026-12-09T14:26:59.681Z
window end         2026-12-09T16:30:01.876Z
selected session   51c21f7d-b233-4273-8ca5-e172d0727297
run context        main
run contexts       agent:a0bf72e9459725912, agent:a130f36afabaaee66, agent:a1a6879cd965705e1, agent:a20050e9f21cf5a14, agent:a4dbf8b3a4bfd4df4, agent:a510d4449cf11afe9, agent:a573ebb6d21c90bc2, agent:a9d58cfd905d55b98, agent:a9e4429bc93a2f571, agent:aaa81ea21e7e04af9, agent:ac3dc7acd59a04281, agent:ae9912e4c66510c90, main
excluded requests  344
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
(unattributed)  -     claude-fable-5-2      3      6             644               0      273549    3198                0
(unattributed)  -     claude-opus-5-5      45     90             497           50836     9477984   14295             1321
pharn-build     1     claude-opus-5-5       6     12             195            5015     1175544    2766                0
pharn-build     1     claude-sonnet-5-5    90    180          212857               0    12408014   81844            18758
pharn-grill     -     claude-opus-5-5     130    260          489569           12009    14966948  106354            59609
pharn-plan      -     claude-fable-5-2      1      2             197               0      208276    2371                0
pharn-plan      -     claude-opus-5-5     112    224          391161            9601    10518416  124939            52141
pharn-regress   1     claude-opus-5-5       2      4               0            3772      435668     442                0
pharn-regress   1     claude-sonnet-5-5     2      6            1483               0      425899    2863                0
pharn-spec      -     claude-fable-5-2     42     84          208276               0     4891384   61694            38683
pharn-spec      -     claude-opus-5-5       3      6               0            2404      498300    1722               52
pharn-test      -     claude-opus-5-5      36     72          105769            1079     3176459   28783             6129
pharn-triage    -     claude-fable-5-2     34     68          273549               0     1781079   47957            33822
pharn-triage    -     claude-opus-5-5       8     16             398            7088     1481886    3441                0
TOTAL           -     -                   514   1030         1684595           91804    61719406  482669           210515
unattributed    -     -                    48     96            1141           50836     9751533   17493             1321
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
  pharn-spec            -    1  636.5 s
  pharn-plan            -    1  611.8 s
  pharn-grill           -    1  416.9 s
  pharn-triage          -    1  286.1 s
  pharn-plan            -    2  463.9 s
  pharn-grill           -    2  432.8 s
  pharn-triage          -    2  55.8 s
  pharn-plan            -    3  345.7 s
  pharn-grill           -    3  438.2 s
  pharn-triage          -    3  218.6 s
  pharn-test            -    1  590.5 s
  pharn-build           1    1  1492.9 s
  pharn-regress         1    1  1061.9 s
  pharn-verify          1    1  15.7 s

deterministic work — gate processes run vs taken from reused evidence (counted from each stage's gate-run stamp)
  pharn-regress iter 1 run 1: HEAD gates 2 run, 0 reused, 0 nothing-to-run, of 2; BASE fresh (no-record) — worktree created, install ran (exit 0, 1864 ms), base gates 2 run, 0 reused, 0 nothing-to-run, of 2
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
  invocation af5dc3ec: start started (call 1599 ms); lifetime 232.6 s (wall clock, start to the runner end record; placement, not CPU or gate time)
    runner 626749: 230.9 s monotonic, 3 gate(s), ended done
    execution union: 230.9 s
    of it inside measured stage rows (wall-clock placement only — not proof both were active, not a saving): 225.5 s
    wait calls: 1 (213 ms green); union 212 ms foreground
    abort: nothing running
```

## Files

Changed since `2f10c0b2d457997be70cf84e20d5d5c2380a70df`, plus untracked files. **This is a changed-since-base observation, not a
record of what the build wrote** — a path can appear here because another stage, a generator, or a
person touched it. A `not named in PLAN ## Files` marker is therefore not a scope violation; the
scope question is `check-bash-reconcile.mjs`'s and this report never answers it.

The tree was clean before the run, so no path below is marked `dirty-before-run`.

Rendered after `cost.json` was written and before any commit this run may make, so `cost.json`
appears below and this report itself does not.

- `CHANGELOG.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `CHANGELOG.md` — one Unreleased line under `### Fixed` naming TI14 and CORE-426, the emptied threshold and the exclusion line
  ```

- `docs/LIMITS.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `docs/LIMITS.md` — `### What TI14 misses`: the committed copies decide; the fallback cases (a link, file or submodule on the way at HEAD among them); the line-reading misses only in the fallback; the emptied threshold; how a parsed number is written
  ```

- `docs/THREAT-MODEL.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `docs/THREAT-MODEL.md` — row C10: the first cell's "only when" and the third cell's call count and links-on-the-way sentences corrected; the read of the config's copy at HEAD from git objects, with the merge-base read's bounds
  ```

- `docs/config.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `docs/config.md` — the TI14 sentence states the committed copies at the merge base and at HEAD
  ```

- `packages/action/dist/index.js`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/action/dist/index.js` — rebuilt by `pnpm build` (AGENTS.md rule 7)
  ```

- `packages/action/src/run.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/action/src/run.ts` — pass `committedConfigCopies` from `loadConfigInUse` to `check()`
  ```

- `packages/cli/src/main.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/cli/src/main.ts` — pass `committedConfigCopies` from `loadConfigInUse` to `check()`
  ```

- `packages/cli/test/ac-config-at-merge-base-table.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/cli/test/ac-config-at-merge-base-table.test.ts` — the recorded exception: pass each scenario's head copy to the fake; expectations unchanged
  ```

- `packages/cli/test/config-git-fake.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/cli/test/config-git-fake.ts` — the recorded exception: optional committed HEAD tree (`headFiles`)
  ```

- `packages/core/src/check.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/check.ts` — new optional `CheckInput.committedConfigCopies` (TI14 only), passed to `detectTI14`
  ```

- `packages/core/src/signals/ti14.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/signals/ti14.ts` — the committed copies decide the threshold and exclusion findings when both are known and parse, with the diff lines as the fallback and the line source; `plainDecimal`; the doc comment updated
  ```

- `packages/node-io/src/configFile.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/node-io/src/configFile.ts` — `readConfigFileAt` option `at: "merge-base" | "head"`, the head read's prefix walk (a link, file or submodule on the way is unreadable; absent only when a read tree lacks the name); `ConfigInUse.committedConfigCopies` computed by `loadConfigInUse`
  ```

- `fixtures/ti14-committed-copies/README.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/ti14-committed-copies/README.txt` — new: what each fixture is
  ```

- `fixtures/ti14-committed-copies/base.yml`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/ti14-committed-copies/base.yml` — new: the base config (threshold 90 on line 4, two exclusions)
  ```

- `fixtures/ti14-committed-copies/decimals-base.yml`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/ti14-committed-copies/decimals-base.yml` — new: threshold `90.50`
  ```

- `fixtures/ti14-committed-copies/decimals-head.yml`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/ti14-committed-copies/decimals-head.yml` — new: threshold `080`
  ```

- `fixtures/ti14-committed-copies/decimals.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/ti14-committed-copies/decimals.diff` — new: `decimals-base.yml` to `decimals-head.yml`
  ```

- `fixtures/ti14-committed-copies/emptied.yml`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/ti14-committed-copies/emptied.yml` — new: the base with an empty `threshold:` on line 4
  ```

- `fixtures/ti14-committed-copies/lowered.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/ti14-committed-copies/lowered.diff` — new: `base.yml` to `lowered.yml` at `.pharn/ci.yml`
  ```

- `fixtures/ti14-committed-copies/lowered.yml`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/ti14-committed-copies/lowered.yml` — new: the base with threshold 50
  ```

- `fixtures/ti14-committed-copies/mixed-base.yml`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/ti14-committed-copies/mixed-base.yml` — new: `coverage.file` and `coverage.exclude` lists, `src/gen/**` excluded
  ```

- `fixtures/ti14-committed-copies/mixed-head.yml`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/ti14-committed-copies/mixed-head.yml` — new: `src/gen/**` appended to `coverage.file` (line 4) and `src/legacy/**` to `coverage.exclude` (line 7)
  ```

- `fixtures/ti14-committed-copies/mixed.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/ti14-committed-copies/mixed.diff` — new: `mixed-base.yml` to `mixed-head.yml` at `.pharn/ci.yml`
  ```

- `fixtures/ti14-committed-copies/removed.yml`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/ti14-committed-copies/removed.yml` — new: the base without its threshold line
  ```

- `fixtures/ti14-committed-copies/renamed-lowered.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/ti14-committed-copies/renamed-lowered.diff` — new: a rename onto `.pharn/ci.yml` that lowers the threshold
  ```

- `fixtures/ti14-committed-copies/unparseable.yml`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/ti14-committed-copies/unparseable.yml` — new: threshold 50 and a `coverage.exclude` the config refuses
  ```

- `packages/cli/test/ac-ti14-copies-exclusion.test.ts` — _not named in PLAN ## Files_
- `packages/cli/test/ac-ti14-copies-threshold.test.ts` — _not named in PLAN ## Files_
- `packages/cli/test/ac-ti14-copies-worktree.test.ts` — _not named in PLAN ## Files_
- `packages/cli/test/ti14-committed-changes.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/cli/test/ti14-committed-changes.test.ts` — new: the emptied threshold (removed) and the mixed exclusion line over real repositories through the CLI and the Action
  ```

- `packages/cli/test/ti14-committed-constraints.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/cli/test/ti14-committed-constraints.test.ts` — new: AC-10 and AC-11 (SPEC Constraints) over real repositories through the CLI and the Action
  ```

- `packages/cli/test/ti14-committed-fallback.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/cli/test/ti14-committed-fallback.test.ts` — new: shallow clone, head copy over 1 MiB, head copy that does not parse, symbolic link at HEAD, config directory replaced by a committed link, head copy that is not UTF-8, CLI without `--base`, each giving today's finding
  ```

- `packages/core/test/ac-ti14-copies-docs.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ti14-committed-copies.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/ti14-committed-copies.test.ts` — new: `check()` with the copies; identity, emptied, mixed exclusion and plain-decimal cases; each fallback gives today's signals
  ```

- `packages/node-io/test/config-committed-copies.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/node-io/test/config-committed-copies.test.ts` — new: `loadConfigInUse` sets `committedConfigCopies` only when both copies are known; no field for a config directory replaced by a link; a missing head object keeps today's TI14 signal through `check()`
  ```

- `packages/node-io/test/config-file-at-head.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/node-io/test/config-file-at-head.test.ts` — new: the head read over a real repository, its bounds, its `absent` cases and its `unreadable` cases (a link, a file and a submodule on the way included); the merge-base read unchanged
  ```

- `pharn/features/ti14-parsed-config-3/AC-TESTS.lock.json` — _not named in PLAN ## Files_
- `pharn/features/ti14-parsed-config-3/AC-TESTS.md` — _not named in PLAN ## Files_
- `pharn/features/ti14-parsed-config-3/BUILD.md` — _not named in PLAN ## Files_
- `pharn/features/ti14-parsed-config-3/GRILL.md` — _not named in PLAN ## Files_
- `pharn/features/ti14-parsed-config-3/GRILL.r1.md` — _not named in PLAN ## Files_
- `pharn/features/ti14-parsed-config-3/GRILL.r2.md` — _not named in PLAN ## Files_
- `pharn/features/ti14-parsed-config-3/LOOP.md` — _not named in PLAN ## Files_
- `pharn/features/ti14-parsed-config-3/PLAN.md` — _not named in PLAN ## Files_
- `pharn/features/ti14-parsed-config-3/PLAN.r1.md` — _not named in PLAN ## Files_
- `pharn/features/ti14-parsed-config-3/PLAN.r2.md` — _not named in PLAN ## Files_
- `pharn/features/ti14-parsed-config-3/REGRESSION.md` — _not named in PLAN ## Files_
- `pharn/features/ti14-parsed-config-3/SPEC.md` — _not named in PLAN ## Files_
- `pharn/features/ti14-parsed-config-3/VERIFY.md` — _not named in PLAN ## Files_
- `pharn/features/ti14-parsed-config-3/cost.json` — _not named in PLAN ## Files_
- `pharn/features/ti14-parsed-config-3/grill-findings.json` — _not named in PLAN ## Files_
- `pharn/features/ti14-parsed-config-3/grill-findings.r1.json` — _not named in PLAN ## Files_
- `pharn/features/ti14-parsed-config-3/grill-findings.r2.json` — _not named in PLAN ## Files_
- `pharn/features/ti14-parsed-config-3/grill-triage.json` — _not named in PLAN ## Files_
- `pharn/features/ti14-parsed-config-3/grill-triage.r1.json` — _not named in PLAN ## Files_
- `pharn/features/ti14-parsed-config-3/grill-triage.r2.json` — _not named in PLAN ## Files_
- `pharn/features/ti14-parsed-config-3/regression-report.json` — _not named in PLAN ## Files_
- `pharn/features/ti14-parsed-config-3/verify-report.json` — _not named in PLAN ## Files_

## Verdicts

**iteration 1 (final) only.** `/pharn-loop` OVERWRITES `verify-report.json` and `regression-report.json`
in place whenever it re-runs those stages, so earlier iterations' verdicts are not on disk at the
stop and this
report will not invent them. Per-iteration **cost** is genuine and is in `## Tokens` above.

- isolation: HOST (host execution accepted by operator)

- verify: `FAIL`

  failing_gates, quoted as DATA:

  ```text
  test
  ```

- acceptance criteria: `PASS` (test-first)

  the AC gate — id, level, status, reason, matched test ids — quoted as DATA:

  ```text
  AC-1  integration  passed  delivered  packages/cli/test/ac-ti14-copies-threshold.test.ts::CORE-426: TI14 compares the committed copies of a padded threshold, through the CLI and the Action › AC-1: a padded base threshold 90 lowered to 50 gives one TI14 at line 2 in block and in warn
  AC-2  integration  passed  delivered  packages/cli/test/ac-ti14-copies-threshold.test.ts::CORE-426: TI14 compares the committed copies of a padded threshold, through the CLI and the Action › AC-2: a padded base threshold 90 removed, or its config deleted, gives one TI14 removed at line 2
  AC-3  integration  passed  delivered  packages/cli/test/ac-ti14-copies-threshold.test.ts::CORE-426: TI14 compares the committed copies of a padded threshold, through the CLI and the Action › AC-3: base 80 to a padded head 50 is lowered at line 2, and to a padded head 90 gives no TI14
  AC-4  integration  passed  delivered  packages/cli/test/ac-ti14-copies-exclusion.test.ts::CORE-426: TI14 compares the committed exclusion lists, through the CLI and the Action › AC-4: an item appended to coverage.file that equals an exclusion pattern gives no TI14
  AC-5  integration  passed  delivered  packages/cli/test/ac-ti14-copies-exclusion.test.ts::CORE-426: TI14 compares the committed exclusion lists, through the CLI and the Action › AC-5: ./dist/** appended beside dist/** gives no TI14
  AC-6  integration  passed  delivered  packages/cli/test/ac-ti14-copies-worktree.test.ts::CORE-426: an uncommitted config edit does not change TI14, through the CLI and the Action › AC-6: a committed lowering 90 to 50 restored only in the working tree still gives one TI14 at line 2
  AC-7  integration  passed  delivered  packages/cli/test/ac-ti14-copies-worktree.test.ts::CORE-426: an uncommitted config edit does not change TI14, through the CLI and the Action › AC-7: a committed exclusion dropped only in the working tree still gives one TI14 at line 4
  AC-8  integration  passed  delivered  packages/cli/test/ac-ti14-copies-worktree.test.ts::CORE-426: an uncommitted config edit does not change TI14, through the CLI and the Action › AC-8: an exclusion added only in the working tree beside a comment-only commit gives no TI14
  AC-9  unit  passed  delivered  packages/core/test/ac-ti14-copies-docs.test.ts::CORE-426: the docs say TI14 compares the config's committed copies › AC-9: LIMITS, THREAT-MODEL row C10 and the Unreleased CHANGELOG say what TI14 reads and when it falls back
  unmapped anomaly  test  duplicate-test-id  ×3  ["packages/core/test/ti17-assert-forms-growth.test.ts::TI17: the nested-opener example lines of docs/LIMITS.md behave as the docs say › a nested line is read and reported once: src/cart.test.ts","packages/core/test/ti17-assert-forms-growth.test.ts::TI17: the nested-opener example lines of docs/LIMITS.md behave as the docs say › a nested line is read and reported once: tests/test_cart.py","packages/core/test/ti17-assert-forms-growth.test.ts::TI17: the nested-opener example lines of docs/LIMITS.md behave as the docs say › a self-comparison in the second argument of the same opener is not read: tests/test_cart.py"]
  note  an AC is delivered = a locked, once-red test titled AC-<n>:, in a file mapped to AC-<n>, passed on this head run. PHARN does not judge whether that test fully captures the AC's intent.
  ```

- regress: `inconclusive`

  regressions, quoted as DATA:

  ```text
  test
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
Whether the HEAD test-gate failures come from this change. The three failing tests are a diff-parser test and two TI12 Python growth tests. This change does not touch the code paths any of them exercise. Each failure is a timeout, not an assertion, and all three pass alone on the built tree. Whether the regress refusal is new: the base test-results record already carries the same three duplicate test ids in `ti17-assert-forms-growth.test.ts`.
```

### learned

```text
The build delivers every acceptance criterion: the verify AC gate passed AC-1 to AC-9. The stop came from suite timeouts under heavy machine load (load average about 80). Regress then could not compare the tests one by one, because of duplicate test ids that already exist at base. The build agent reports that the precision-corpus comparison was not run (it needs network clones).
```

### next_steps

```text
Re-run the full suite on the working tree when the machine is less loaded. If it is green, the orchestrator decides whether to commit the built tree by hand or re-run the loop. The working tree holds the uncommitted build.
```
