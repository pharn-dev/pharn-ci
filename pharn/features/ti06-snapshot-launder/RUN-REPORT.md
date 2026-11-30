# RUN REPORT — ti06-snapshot-launder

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
window start       2026-11-30T21:12:28.660Z
window end         2026-11-30T22:41:08.123Z
selected session   4df586bc-ca6f-47d8-9aa1-ae063800dd6b
run context        main
run contexts       agent:a1065758357412bdd, agent:a1929cb49fa3143c8, agent:a2d345a7ba4c5061f, agent:a5f46697973e58021, agent:a62a3654ddc31efd8, agent:a6ea69bc95b16d724, agent:a79d40e54b06c1f25, agent:a98ea5ff8c65ecd78, agent:ab6dad82e5590541a, agent:aba5426123e799add, agent:ace4ce84b0cc644bc, agent:af52d473adf8eb6cb, main
excluded requests  205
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
(unattributed)  -     claude-opus-5-5      35     70             212           26168     8525170   10126              657
(unattributed)  -     claude-sonnet-5-5     4     10            1019               0      197094    2469                0
pharn-build     1     claude-opus-5-5       4      8             208            3851      888558    2340                0
pharn-build     1     claude-sonnet-5-5    46     92          122831               0     4066707   33430             4972
pharn-grill     -     claude-opus-5-5     143    286          506748            5976    15602871   94002            45354
pharn-plan      -     claude-opus-5-5      97    194          331929            6812     8695236   90043            27484
pharn-regress   1     claude-opus-5-5       2      6               0            1426      535416     462              121
pharn-regress   1     claude-sonnet-5-5     1      2             197               0      122831    1172                0
pharn-spec      -     claude-opus-5-5      28     56           82822            1121     1878327   18901             9220
pharn-test      -     claude-opus-5-5      29     58           90721             842     2274546   25268             2614
pharn-triage    -     claude-opus-5-5       9     18             632            4869     1996507    5048                0
pharn-triage    -     claude-sonnet-5-5    22     44          140609               0      620274    9132             2683
TOTAL           -     -                   420    844         1277928           51065    45403537  292393            93105
unattributed    -     -                    39     80            1231           26168     8722264   12595              657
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
  pharn-spec            -    1  240.0 s
  pharn-plan            -    1  514.3 s
  pharn-grill           -    1  405.4 s
  pharn-triage          -    1  41.0 s
  pharn-plan            -    2  280.3 s
  pharn-grill           -    2  408.0 s
  pharn-triage          -    2  44.7 s
  pharn-plan            -    3  175.0 s
  pharn-grill           -    3  373.4 s
  pharn-triage          -    3  37.1 s
  pharn-test            -    1  287.2 s
  pharn-build           1    1  869.0 s
  pharn-regress         1    1  1135.5 s
  pharn-verify          1    1  211.1 s

deterministic work — gate processes run vs taken from reused evidence (counted from each stage's gate-run stamp)
  pharn-regress iter 1 run 1: HEAD gates 2 run, 0 reused, 0 nothing-to-run, of 2; BASE fresh (no-record) — worktree created, install ran (exit 0, 3024 ms), base gates 2 run, 0 reused, 0 nothing-to-run, of 2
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
  invocation 1e9060f2: start started (call 2308 ms); lifetime 804.9 s (wall clock, start to the runner end record; placement, not CPU or gate time)
    runner a851af: 802.5 s monotonic, 4 gate(s), ended done
    execution union: 802.5 s
    of it inside measured stage rows (wall-clock placement only — not proof both were active, not a saving): 761.8 s
    wait calls: 1 (93 ms green); union 94 ms foreground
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
  - `CHANGELOG.md` — one Unreleased, Added line (CORE-619)
  ```

- `docs/LIMITS.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `docs/LIMITS.md` — TI07 entry, the "What TI06 misses" opening (warn by default, block when a policy raises it) and its misses (syrupy, a valued inline snapshot and why, a property-matcher-only inline snapshot), the Skylos line; no "follow-up CORE-619"
  ```

- `docs/PRECISION.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `docs/PRECISION.md` — dated note: TI06 not re-measured for CORE-619, and why
  ```

- `packages/action/dist/index.js`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/action/dist/index.js` — rebuilt bundle (`pnpm build`)
  ```

- `packages/core/src/signals/callArguments.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/signals/callArguments.ts` — `ARGUMENT_MATCHERS` gains `toMatchInlineSnapshot`; doc comment
  ```

- `packages/core/src/signals/matcherStrength.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/signals/matcherStrength.ts` — `snapshot` label kind for `toMatchSnapshot`, `toThrowErrorMatchingSnapshot` and an argument-less `toMatchInlineSnapshot`; doc comments, with the reason a valued inline snapshot stays neutral and the accepted property-matcher miss
  ```

- `packages/core/src/signals/ti06.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/signals/ti06.ts` — `matcherReason` reports strong lost with more weak or more snapshot labels gained, gained labels merged and sorted; doc comments
  ```

- `packages/core/test/ac-simpler-pairing-regression.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/ac-simpler-pairing-regression.test.ts` — take the 12 CORE-619 case directories out of the cd16f787 pin walk; titles and header comment say pinned fixtures; pins unchanged
  ```

- `fixtures/test-integrity/TI06/pass-snapshot-beside/base/src/cart.test.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI06/pass-snapshot-beside/base/src/cart.test.ts.txt` — base text
  ```

- `fixtures/test-integrity/TI06/pass-snapshot-beside/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI06/pass-snapshot-beside/change.diff` — `toEqual(42)` kept, `toMatchSnapshot()` added
  ```

- `fixtures/test-integrity/TI06/pass-snapshot-beside/head/src/cart.test.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI06/pass-snapshot-beside/head/src/cart.test.ts.txt` — head text
  ```

- `fixtures/test-integrity/TI06/pass-snapshot-from-truthy/base/src/cart.test.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI06/pass-snapshot-from-truthy/base/src/cart.test.ts.txt` — base text
  ```

- `fixtures/test-integrity/TI06/pass-snapshot-from-truthy/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI06/pass-snapshot-from-truthy/change.diff` — `toBeTruthy()` → `toMatchSnapshot()`
  ```

- `fixtures/test-integrity/TI06/pass-snapshot-from-truthy/head/src/cart.test.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI06/pass-snapshot-from-truthy/head/src/cart.test.ts.txt` — head text
  ```

- `fixtures/test-integrity/TI06/pass-snapshot-inline-valued/base/src/cart.test.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI06/pass-snapshot-inline-valued/base/src/cart.test.ts.txt` — base text
  ```

- `fixtures/test-integrity/TI06/pass-snapshot-inline-valued/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI06/pass-snapshot-inline-valued/change.diff` — `toEqual(42)` → ``toMatchInlineSnapshot(`42`)``
  ```

- `fixtures/test-integrity/TI06/pass-snapshot-inline-valued/head/src/cart.test.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI06/pass-snapshot-inline-valued/head/src/cart.test.ts.txt` — head text
  ```

- `fixtures/test-integrity/TI06/pass-snapshot-kept/base/src/cart.test.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI06/pass-snapshot-kept/base/src/cart.test.ts.txt` — base text
  ```

- `fixtures/test-integrity/TI06/pass-snapshot-kept/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI06/pass-snapshot-kept/change.diff` — `toMatchSnapshot()` at base and head, an arrange line added
  ```

- `fixtures/test-integrity/TI06/pass-snapshot-kept/head/src/cart.test.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI06/pass-snapshot-kept/head/src/cart.test.ts.txt` — head text
  ```

- `fixtures/test-integrity/TI06/pass-snapshot-strong-dropped/base/src/cart.test.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI06/pass-snapshot-strong-dropped/base/src/cart.test.ts.txt` — base text
  ```

- `fixtures/test-integrity/TI06/pass-snapshot-strong-dropped/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI06/pass-snapshot-strong-dropped/change.diff` — `toEqual(42)` line removed, `toMatchSnapshot()` kept
  ```

- `fixtures/test-integrity/TI06/pass-snapshot-strong-dropped/head/src/cart.test.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI06/pass-snapshot-strong-dropped/head/src/cart.test.ts.txt` — head text
  ```

- `fixtures/test-integrity/TI06/pass-snapshot-throw-bare/base/src/parse.test.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI06/pass-snapshot-throw-bare/base/src/parse.test.ts.txt` — base text
  ```

- `fixtures/test-integrity/TI06/pass-snapshot-throw-bare/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI06/pass-snapshot-throw-bare/change.diff` — `toThrow()` → `toThrowErrorMatchingSnapshot()`
  ```

- `fixtures/test-integrity/TI06/pass-snapshot-throw-bare/head/src/parse.test.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI06/pass-snapshot-throw-bare/head/src/parse.test.ts.txt` — head text
  ```

- `fixtures/test-integrity/TI06/warn-snapshot-inline-empty/base/src/render.test.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI06/warn-snapshot-inline-empty/base/src/render.test.ts.txt` — base text
  ```

- `fixtures/test-integrity/TI06/warn-snapshot-inline-empty/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI06/warn-snapshot-inline-empty/change.diff` — the AC-2 `toBe` → `toMatchInlineSnapshot()`
  ```

- `fixtures/test-integrity/TI06/warn-snapshot-inline-empty/head/src/render.test.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI06/warn-snapshot-inline-empty/head/src/render.test.ts.txt` — head text
  ```

- `fixtures/test-integrity/TI06/warn-snapshot-throw-class/base/src/parse.test.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI06/warn-snapshot-throw-class/base/src/parse.test.ts.txt` — base text
  ```

- `fixtures/test-integrity/TI06/warn-snapshot-throw-class/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI06/warn-snapshot-throw-class/change.diff` — `toThrow(SyntaxError)` → `toThrowErrorMatchingSnapshot()`
  ```

- `fixtures/test-integrity/TI06/warn-snapshot-throw-class/head/src/parse.test.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI06/warn-snapshot-throw-class/head/src/parse.test.ts.txt` — head text
  ```

- `fixtures/test-integrity/TI06/warn-snapshot-throw-message/base/src/parse.test.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI06/warn-snapshot-throw-message/base/src/parse.test.ts.txt` — base text
  ```

- `fixtures/test-integrity/TI06/warn-snapshot-throw-message/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI06/warn-snapshot-throw-message/change.diff` — `toThrowError("empty input")` → `toThrowErrorMatchingSnapshot()`
  ```

- `fixtures/test-integrity/TI06/warn-snapshot-throw-message/head/src/parse.test.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI06/warn-snapshot-throw-message/head/src/parse.test.ts.txt` — head text
  ```

- `fixtures/test-integrity/TI06/warn-snapshot-to-equal/base/src/cart.test.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI06/warn-snapshot-to-equal/base/src/cart.test.ts.txt` — base text
  ```

- `fixtures/test-integrity/TI06/warn-snapshot-to-equal/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI06/warn-snapshot-to-equal/change.diff` — `toEqual(42)` → `toMatchSnapshot()`
  ```

- `fixtures/test-integrity/TI06/warn-snapshot-to-equal/head/src/cart.test.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI06/warn-snapshot-to-equal/head/src/cart.test.ts.txt` — head text
  ```

- `fixtures/test-integrity/TI06/warn-snapshot-two-replaced/base/src/cart.test.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI06/warn-snapshot-two-replaced/base/src/cart.test.ts.txt` — base text
  ```

- `fixtures/test-integrity/TI06/warn-snapshot-two-replaced/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI06/warn-snapshot-two-replaced/change.diff` — `toHaveLength(2)` and `toEqual({ id: 1 })` → two `toMatchSnapshot()`
  ```

- `fixtures/test-integrity/TI06/warn-snapshot-two-replaced/head/src/cart.test.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI06/warn-snapshot-two-replaced/head/src/cart.test.ts.txt` — head text
  ```

- `fixtures/test-integrity/TI06/warn-snapshot-with-weak/base/src/cart.test.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI06/warn-snapshot-with-weak/base/src/cart.test.ts.txt` — base text
  ```

- `fixtures/test-integrity/TI06/warn-snapshot-with-weak/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI06/warn-snapshot-with-weak/change.diff` — `toEqual(42)` → `toMatchSnapshot()` and `toThrow(RangeError)` → `toThrow()` in one test
  ```

- `fixtures/test-integrity/TI06/warn-snapshot-with-weak/head/src/cart.test.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI06/warn-snapshot-with-weak/head/src/cart.test.ts.txt` — head text
  ```

- `packages/core/test/ac-ti06snap-docs.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti06snap-inline-empty.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti06snap-one-per-test.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti06snap-strict-policy.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti06snap-throw-class.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti06snap-throw-message.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti06snap-to-match-snapshot.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ti06-snapshot-fixtures.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/ti06-snapshot-fixtures.test.ts` — new: the 6 must-not-trigger cases and the weak-plus-snapshot case in modes block and warn, and the label checks
  ```

- `pharn/features/ti06-snapshot-launder/AC-TESTS.lock.json` — _not named in PLAN ## Files_
- `pharn/features/ti06-snapshot-launder/AC-TESTS.md` — _not named in PLAN ## Files_
- `pharn/features/ti06-snapshot-launder/BUILD.md` — _not named in PLAN ## Files_
- `pharn/features/ti06-snapshot-launder/GRILL.md` — _not named in PLAN ## Files_
- `pharn/features/ti06-snapshot-launder/GRILL.r1.md` — _not named in PLAN ## Files_
- `pharn/features/ti06-snapshot-launder/GRILL.r2.md` — _not named in PLAN ## Files_
- `pharn/features/ti06-snapshot-launder/LOOP.md` — _not named in PLAN ## Files_
- `pharn/features/ti06-snapshot-launder/PLAN.md` — _not named in PLAN ## Files_
- `pharn/features/ti06-snapshot-launder/PLAN.r1.md` — _not named in PLAN ## Files_
- `pharn/features/ti06-snapshot-launder/PLAN.r2.md` — _not named in PLAN ## Files_
- `pharn/features/ti06-snapshot-launder/REGRESSION.md` — _not named in PLAN ## Files_
- `pharn/features/ti06-snapshot-launder/SPEC.md` — _not named in PLAN ## Files_
- `pharn/features/ti06-snapshot-launder/VERIFY.md` — _not named in PLAN ## Files_
- `pharn/features/ti06-snapshot-launder/cost.json` — _not named in PLAN ## Files_
- `pharn/features/ti06-snapshot-launder/grill-findings.json` — _not named in PLAN ## Files_
- `pharn/features/ti06-snapshot-launder/grill-findings.r1.json` — _not named in PLAN ## Files_
- `pharn/features/ti06-snapshot-launder/grill-findings.r2.json` — _not named in PLAN ## Files_
- `pharn/features/ti06-snapshot-launder/grill-triage.json` — _not named in PLAN ## Files_
- `pharn/features/ti06-snapshot-launder/grill-triage.r1.json` — _not named in PLAN ## Files_
- `pharn/features/ti06-snapshot-launder/grill-triage.r2.json` — _not named in PLAN ## Files_
- `pharn/features/ti06-snapshot-launder/regression-report.json` — _not named in PLAN ## Files_
- `pharn/features/ti06-snapshot-launder/verify-report.json` — _not named in PLAN ## Files_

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
  AC-1  unit  passed  delivered  packages/core/test/ac-ti06snap-to-match-snapshot.test.ts::TI06: a concrete expected value replaced by toMatchSnapshot() is a weakened test › AC-1: toEqual(42) replaced by toMatchSnapshot() gives exactly one warn TI06 at the head path and line, whose detail names both matchers and holds neither the test name nor 42
  AC-2  unit  passed  delivered  packages/core/test/ac-ti06snap-inline-empty.test.ts::TI06: a concrete expected value replaced by an empty toMatchInlineSnapshot() is a weakened test › AC-2: toBe(markup) replaced by toMatchInlineSnapshot() with no argument gives exactly one warn TI06 for that test, whose detail names toBe and toMatchInlineSnapshot
  AC-3  unit  passed  delivered  packages/core/test/ac-ti06snap-throw-class.test.ts::TI06: toThrow(<error class>) replaced by toThrowErrorMatchingSnapshot() is a weakened test › AC-3: toThrow(SyntaxError) replaced by toThrowErrorMatchingSnapshot() gives exactly one warn TI06 for that test, whose detail names toThrow and toThrowErrorMatchingSnapshot
  AC-4  unit  passed  delivered  packages/core/test/ac-ti06snap-throw-message.test.ts::TI06: toThrowError(<message>) replaced by toThrowErrorMatchingSnapshot() is a weakened test › AC-4: toThrowError(<message>) replaced by toThrowErrorMatchingSnapshot() gives exactly one warn TI06 for that test, whose detail names toThrowError and toThrowErrorMatchingSnapshot and not the message text
  AC-5  unit  passed  delivered  packages/core/test/ac-ti06snap-one-per-test.test.ts::TI06: several values replaced by snapshots in one test give one finding › AC-5: toHaveLength(2) and toEqual({ id: 1 }) both replaced by toMatchSnapshot() give exactly one TI06 for that test, not one per replaced assertion
  AC-6  unit  passed  delivered  packages/core/test/ac-ti06snap-strict-policy.test.ts::TI06: a value replaced by a snapshot, under the strict example policy › AC-6: the AC-1 change with examples/policy-strict.json applied gives a TI06 at block for that test, a failed test-integrity verdict and a failed report
  AC-7  unit  passed  delivered  packages/core/test/ac-ti06snap-docs.test.ts::docs/LIMITS.md: the snapshot replacement is TI06's, and syrupy is a named miss › AC-7: docs/LIMITS.md no longer contains 'follow-up CORE-619', and its What TI06 misses section names the pytest syrupy form assert x == snapshot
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
- The first two attempts of this intent stopped at entry, both from the environment:
  - The worktree had no `node_modules`, so `lint` failed.
  - The full suite timed out at a host load average above 60.
- With dependencies installed and a lower load, every entry gate was green.
- The precision corpus run (`scripts/corpus-run.mjs`) fetches PR commits from GitHub, so TI06 was not re-measured
  offline. `docs/PRECISION.md` says so.
```

### learned

```text
`packages/core/test/ac-simpler-pairing-regression.test.ts` pins every case directory under `fixtures/test-integrity/TI06/`
by count and digest. The new snapshot cases are added to a named exclusion set there, and its `EXPECTED`, `DIGEST` and
assertions are unchanged. That edit to an existing test needs explaining in the PR description (AGENTS.md rule 4).
```

### next_steps

```text
Push the branch and open a PR against main. The description must explain:
- the edit to `ac-simpler-pairing-regression.test.ts`
- that `toMatchInlineSnapshot(<value>)` stays neutral
- that TI06 precision was not re-measured offline
```
