# RUN REPORT — pi01-invisible-chars-2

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
base             3019cf9fd40543cfbac78cac541373faab0df081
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
window start       2026-12-08T15:13:25.531Z
window end         2026-12-08T16:12:22.907Z
selected session   6d8d29f2-3ea1-401d-8a5d-4ef3324fa277
run context        main
run contexts       agent:a0e16bc7d66db98af, agent:a47e394347c387461, agent:a5769ec539c492132, agent:a617ae823b7fd6553, agent:a74789addb4b0a0be, agent:aa0b91325e5c2988f, agent:aa540c938e732dedf, agent:aa88510485513d414, agent:ac332d4e1857e15fe, agent:ac5c00f594d416c6a, agent:adbb07fa105762ae7, agent:aff3c046d1bedd87b, main
excluded requests  103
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
(unattributed)  -     claude-fable-5-2      2      4             394               0      149253    1418                0
(unattributed)  -     claude-opus-5-5       2      4             394               0      276020    2161                0
(unattributed)  -     claude-sonnet-5-5    26     52             183           17582     7105487    8733              594
pharn-build     1     claude-opus-5-5       1      2             193               0      116103    1611                0
pharn-build     1     claude-sonnet-5-5    22     44           79315            3911     1994100   15940             1781
pharn-grill     -     claude-opus-5-5      91    182          416456               0     8985853   64468            31871
pharn-grill     -     claude-sonnet-5-5     8     16               0            8342     2191382    2015               89
pharn-plan      -     claude-fable-5-2      2      4             398               0      236304    2978                0
pharn-plan      -     claude-opus-5-5      80    160          327041               0     6265173   87152            23107
pharn-plan      -     claude-sonnet-5-5     7     14               0           10167     1862796    1650                0
pharn-regress   1     claude-sonnet-5-5     1      2               0            2662      298414     304                0
pharn-spec      -     claude-fable-5-2     24     48          139417               0     1919157   56412            32950
pharn-spec      -     claude-sonnet-5-5     3      6               0            2348      755649    1024              118
pharn-test      -     claude-opus-5-5      31     62          111605               0     2415415   23353             4479
pharn-test      -     claude-sonnet-5-5     2      4               0            2377      583430     463               41
pharn-triage    -     claude-fable-5-2     32     64          228148               0     1465326   38172            26729
pharn-triage    -     claude-opus-5-5       2      4             392               0      295503    2381                0
pharn-triage    -     claude-sonnet-5-5     7     14               0            7779     1922449    1841                0
TOTAL           -     -                   343    686         1303936           55168    38837814  312076           121759
unattributed    -     -                    30     60             971           17582     7530760   12312              594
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
  pharn-spec            -    1  512.2 s
  pharn-plan            -    1  470.7 s
  pharn-grill           -    1  394.0 s
  pharn-triage          -    1  220.6 s
  pharn-plan            -    2  230.8 s
  pharn-grill           -    2  250.0 s
  pharn-triage          -    2  150.8 s
  pharn-plan            -    3  185.9 s
  pharn-grill           -    3  145.9 s
  pharn-triage          -    3  28.7 s
  pharn-test            -    1  270.6 s
  pharn-build           1    1  316.4 s
  pharn-regress         1    1  188.9 s
  pharn-verify          1    1  11.9 s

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
  invocation 3d39e907: start started (call 1451 ms); lifetime 840.4 s (wall clock, start to the runner end record; placement, not CPU or gate time)
    runner 3b3585: 838.9 s monotonic, 4 gate(s), ended done
    execution union: 838.9 s
    of it inside measured stage rows (wall-clock placement only — not proof both were active, not a saving): 829.1 s
    wait calls: 1 (40 ms green); union 40 ms foreground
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
  - `CHANGELOG.md` — one bullet under Unreleased › Changed
  ```

- `docs/LIMITS.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `docs/LIMITS.md` — the "Not every invisible character" entry rewritten as the walk over the default-ignorable list, with what the passing code points can still carry
  ```

- `docs/THREAT-MODEL.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `docs/THREAT-MODEL.md` — row A8's sentence on how invisible characters are read and its test citation, and residual 41 (A8) aligned with it plus a pointer to the LIMITS entry
  ```

- `docs/checks/prompt-injection.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `docs/checks/prompt-injection.md` — the PI01 row of the signal table
  ```

- `packages/action/dist/index.js`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/action/dist/index.js` — rebuilt bundle
  ```

- `packages/core/src/injection/unicode.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/injection/unicode.ts` — the new PI01 code point rules: names, reserved ranges, conjoining Hangul fillers, variation selectors
  ```

- `fixtures/injection/pi01-default-ignorable-clean.diff.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/injection/pi01-default-ignorable-clean.diff.txt` — must-not-trigger diff, seven lines added to `docs/glyphs.md` (new)
  ```

- `fixtures/injection/pi01-default-ignorable-trigger.diff.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/injection/pi01-default-ignorable-trigger.diff.txt` — must-trigger diff, ten lines added to `docs/notes.md` (new)
  ```

- `packages/core/test/ac-pi01di-always.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-pi01di-check.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-pi01di-docs.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-pi01di-growth.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-pi01di-hangul-jamo.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-pi01di-variation-selectors.test.ts` — _not named in PLAN ## Files_
- `pharn/features/pi01-invisible-chars-2/AC-TESTS.lock.json` — _not named in PLAN ## Files_
- `pharn/features/pi01-invisible-chars-2/AC-TESTS.md` — _not named in PLAN ## Files_
- `pharn/features/pi01-invisible-chars-2/BUILD.md` — _not named in PLAN ## Files_
- `pharn/features/pi01-invisible-chars-2/GRILL.md` — _not named in PLAN ## Files_
- `pharn/features/pi01-invisible-chars-2/GRILL.r1.md` — _not named in PLAN ## Files_
- `pharn/features/pi01-invisible-chars-2/GRILL.r2.md` — _not named in PLAN ## Files_
- `pharn/features/pi01-invisible-chars-2/LOOP.md` — _not named in PLAN ## Files_
- `pharn/features/pi01-invisible-chars-2/PLAN.md` — _not named in PLAN ## Files_
- `pharn/features/pi01-invisible-chars-2/PLAN.r1.md` — _not named in PLAN ## Files_
- `pharn/features/pi01-invisible-chars-2/PLAN.r2.md` — _not named in PLAN ## Files_
- `pharn/features/pi01-invisible-chars-2/REGRESSION.md` — _not named in PLAN ## Files_
- `pharn/features/pi01-invisible-chars-2/SPEC.md` — _not named in PLAN ## Files_
- `pharn/features/pi01-invisible-chars-2/VERIFY.md` — _not named in PLAN ## Files_
- `pharn/features/pi01-invisible-chars-2/cost.json` — _not named in PLAN ## Files_
- `pharn/features/pi01-invisible-chars-2/grill-findings.json` — _not named in PLAN ## Files_
- `pharn/features/pi01-invisible-chars-2/grill-findings.r1.json` — _not named in PLAN ## Files_
- `pharn/features/pi01-invisible-chars-2/grill-findings.r2.json` — _not named in PLAN ## Files_
- `pharn/features/pi01-invisible-chars-2/grill-triage.json` — _not named in PLAN ## Files_
- `pharn/features/pi01-invisible-chars-2/grill-triage.r1.json` — _not named in PLAN ## Files_
- `pharn/features/pi01-invisible-chars-2/grill-triage.r2.json` — _not named in PLAN ## Files_
- `pharn/features/pi01-invisible-chars-2/regression-report.json` — _not named in PLAN ## Files_
- `pharn/features/pi01-invisible-chars-2/verify-report.json` — _not named in PLAN ## Files_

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
  AC-1  unit  passed  delivered  packages/core/test/ac-pi01di-always.test.ts::CORE-592: PI01 flags U+034F, U+2028, U+2029, the Hangul fillers and the reserved code points › AC-1: a, one of U+034F U+2028 U+2029 U+3164 U+FFA0, b gives count 1 and that code point's name, with locale false and true
  AC-2  unit  passed  delivered  packages/core/test/ac-pi01di-always.test.ts::CORE-592: PI01 flags U+034F, U+2028, U+2029, the Hangul fillers and the reserved code points › AC-2: each of the five code points at the line start, at the line end and between U+D55C and U+AE00 gives count 1 and its name
  AC-3  unit  passed  delivered  packages/core/test/ac-pi01di-always.test.ts::CORE-592: PI01 flags U+034F, U+2028, U+2029, the Hangul fillers and the reserved code points › AC-3: a, twelve U+3164 in a row, b gives first Hangul filler U+3164 and count 12
  AC-4  unit  passed  delivered  packages/core/test/ac-pi01di-hangul-jamo.test.ts::CORE-592: PI01 flags the conjoining Hangul fillers outside a conjoining jamo sequence › AC-4: U+115F alone, last after a, before a, U+1100, U+11A8, U+D7CB or U+AC00 gives first Hangul choseong filler U+115F and count 1
  AC-5  unit  passed  delivered  packages/core/test/ac-pi01di-hangul-jamo.test.ts::CORE-592: PI01 flags the conjoining Hangul fillers outside a conjoining jamo sequence › AC-5: U+115F before U+1160, U+1161, U+11A7, U+D7B0 and U+D7C6 passes, so only the last lone U+115F is flagged
  AC-6  unit  passed  delivered  packages/core/test/ac-pi01di-hangul-jamo.test.ts::CORE-592: PI01 flags the conjoining Hangul fillers outside a conjoining jamo sequence › AC-6: U+1160 first, after a, after a space, after U+1161, U+11A8, U+AC00 or U+A97D gives first Hangul jungseong filler U+1160 and count 1
  AC-7  unit  passed  delivered  packages/core/test/ac-pi01di-hangul-jamo.test.ts::CORE-592: PI01 flags the conjoining Hangul fillers outside a conjoining jamo sequence › AC-7: U+1160 after U+1100, U+115E, U+115F, U+A960 and U+A97C passes, so only the last U+1160 after a is flagged
  AC-8  unit  passed  delivered  packages/core/test/ac-pi01di-variation-selectors.test.ts::CORE-592: PI01 flags variation selectors in runs and away from their base › AC-8: runs of two or more selectors, mixed ranges included, are flagged, every selector of the run
  AC-9  unit  passed  delivered  packages/core/test/ac-pi01di-variation-selectors.test.ts::CORE-592: PI01 flags variation selectors in runs and away from their base › AC-9: one U+E0100 or U+E01EF that is not directly after an ideograph is flagged once
  AC-10  unit  passed  delivered  packages/core/test/ac-pi01di-variation-selectors.test.ts::CORE-592: PI01 flags variation selectors in runs and away from their base › AC-10: one supplement selector after U+845B, U+3007, U+3400 or U+20000 passes, so only the last one after a is flagged
  AC-11  unit  passed  delivered  packages/core/test/ac-pi01di-variation-selectors.test.ts::CORE-592: PI01 flags variation selectors in runs and away from their base › AC-11: one U+FE0F or U+FE0E that is not directly after an Emoji character is flagged once
  AC-12  unit  passed  delivered  packages/core/test/ac-pi01di-variation-selectors.test.ts::CORE-592: PI01 flags variation selectors in runs and away from their base › AC-12: ten emoji sequences with their presentation selectors and joiners pass, so only the last a U+FE0F is flagged
  AC-13  unit  passed  delivered  packages/core/test/ac-pi01di-variation-selectors.test.ts::CORE-592: PI01 flags variation selectors in runs and away from their base › AC-13: one U+FE00, U+FE01 or U+FE0D that is not directly after a listed base is flagged once
  AC-14  unit  passed  delivered  packages/core/test/ac-pi01di-variation-selectors.test.ts::CORE-592: PI01 flags variation selectors in runs and away from their base › AC-14: U+FE00 after every listed base and U+FE0D after U+4E00 pass, so only the last a U+FE01 is flagged
  AC-15  unit  passed  delivered  packages/core/test/ac-pi01di-always.test.ts::CORE-592: PI01 flags U+034F, U+2028, U+2029, the Hangul fillers and the reserved code points › AC-15: a and b around each reserved or deprecated default-ignorable code point give count 1 and its name
  AC-16  unit  passed  delivered  packages/core/test/ac-pi01di-always.test.ts::CORE-592: PI01 flags U+034F, U+2028, U+2029, the Hangul fillers and the reserved code points › AC-16: U+FFF9 U+FFFB U+E1000 U+17B4 U+180B U+180F U+1BCA0 U+1D173 pass, so only the U+2065 after them is flagged
  AC-17  integration  passed  delivered  packages/core/test/ac-pi01di-check.test.ts::CORE-592: the default-ignorable fixtures through check() › AC-17: the must-trigger fixture fails with ten PI01 blocks on docs/notes.md lines 1 to 10 and one INJECTION_PI01 error, the must-not-trigger fixture has no injection key and no INJECTION_ message, parsed whole and in chunks
  AC-18  integration  passed  delivered  packages/core/test/ac-pi01di-growth.test.ts::CORE-592: PI01's new rules keep the prompt-injection scan linear › AC-18: each shape gives exactly one PI01 signal at 100,000 and 400,000 characters, and 400,000 take under 8 times as long as 100,000
  AC-19  unit  passed  delivered  packages/core/test/ac-pi01di-docs.test.ts::CORE-592: the docs describe PI01's default-ignorable code points › AC-19: the LIMITS entry no longer says the Hangul fillers, U+034F, U+2028 and U+2029 are missed, and names what still passes, each with its reason
  AC-20  unit  passed  delivered  packages/core/test/ac-pi01di-docs.test.ts::CORE-592: the docs describe PI01's default-ignorable code points › AC-20: the PI01 row of docs/checks/prompt-injection.md names the variation selectors, Hangul fillers, U+034F, U+2028, U+2029 and the reserved and deprecated code points, with the shapes that pass
  AC-21  unit  passed  delivered  packages/core/test/ac-pi01di-docs.test.ts::CORE-592: the docs describe PI01's default-ignorable code points › AC-21: one Unreleased bullet under an existing heading names PI01 and CORE-592, the newly read characters, and that a pull request that passed before can now be blocked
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
Round 1 and 2 grill findings (quoted DATA): the LIMITS draft understated what the never-flagged code points carry
(G1-2), the Khmer U+17B4/U+17B5 reason was ungrounded (G1-3), the corpus step lacked a collection method (G1-7), who
runs the corpus (G2-1), the shared corpus cache (G2-2) and whether THREAT-MODEL residual 41 belongs to row A8 (G2-3).
All were fixed in the plan; the plan counts residual 41 as part of row A8, so the build aligned it.
```

### learned

```text
U+180B-U+180D, U+180F, U+1BCA0-U+1BCA3 and U+1D173-U+1D17A stay unflagged by decision (AC-16 pins it), so a run of them
passes anywhere in a line. `.agents/skills/pharn-ci-explain/references/codes.md` still describes the old PI01 table and
is re-pinned from upstream. `packages/core/src/diff/unified.ts` line 509 holds raw U+2028 and U+2029, which a later PR
re-adding that line would trip.
```

### next_steps

```text
Run the precision corpus (PLAN Step 8) at load under 25, list and judge each new PI01 finding in the PR body, and update
docs/PRECISION.md per its convention. A false block needs a SPEC amend, not a build-time edit.
```
