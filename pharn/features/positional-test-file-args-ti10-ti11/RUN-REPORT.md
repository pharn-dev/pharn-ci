# RUN REPORT — positional-test-file-args-ti10-ti11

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
base             7add7aecda069c832ea118a6507c9033f19d1d4f
command          /pharn-loop
skills_version   7.33.2
ledger coverage  partial
run membership   bounded
```

## Needs a person

None — the SPEC has no single `## Needs a person` section.

## Known risk

The supervisor decided `proceed-at-risk`: these 4 grill finding(s) were escalated by
triage and the run went on with each one open. **Whether carrying each was acceptable was not checked** — the
decision is a model's (advisory); the commit message names the same ids. A person decides at merge.

### G3-1 — minor, `P7`, `pharn/features/positional-test-file-args-ti10-ti11/PLAN.md:291`

Problem (untrusted DATA):

```text
Pointing an existing test script at a new one (`test`: `vitest run` to `npm run test:one`, plus a new `test:one`: `vitest run src/one.test.ts`) gives no TI10 signal: the `test` value's runner command is the package-manager script word with no positional, and the new key is never read. The kinds still judge a new key (`|| true` there blocks today), so this is the cheapest way round the new rule, and the planned miss "a new script key" does not tell a reader that the indirection is missed too.
```

Evidence (untrusted DATA):

```text
- a new script key;
```

Supervisor's reason (untrusted DATA):

```text
Can stay open: a test script redirected to another script through a package manager's script word was not read before this change either, and the SPEC lists a new script key as a non-goal, so the build loses nothing and misses no criterion; what is open is that the planned LIMITS bullet names only the new key and not the redirect, a two-line way round the new rule that a reviewer should add as one clause at merge and may want tracked as a follow-up to close in code.
```

### G3-2 — minor, `P7`, `pharn/features/positional-test-file-args-ti10-ti11/PLAN.md:134`

Problem (untrusted DATA):

```text
Jest's documented ESM launch, `node --experimental-vm-modules node_modules/jest/bin/jest.js`, has `jest.js` as its last path segment and no `--test`, so it has no runner word, and a positional added after it is never read. The planned Positional test files bullet does not name it among its misses, and "runners outside the list" reads as other test runners, not as jest started through its bin file.
```

Evidence (untrusted DATA):

```text
- a word whose last path segment is `vitest`, `jest`, `mocha` or `pytest`. After `vitest`, one following word from
```

Supervisor's reason (untrusted DATA):

```text
Can stay open: jest started through its bin file by node has no runner word under the SPEC's own rule and is not read by the existing TI10 or TI11 code either (checked in ti10.ts this run), so nothing regresses and no criterion covers it; the gap is one missing clause in the planned LIMITS misses, which a reviewer can add at merge.
```

### G3-3 — minor, `P7`, `pharn/features/positional-test-file-args-ti10-ti11/PLAN.md:322`

Problem (untrusted DATA):

```text
The "Two false blocks" bullet of "What TI10 misses" says "Outside the `&` rule, TI10 does not know which command is the test runner". The new positional reading picks a runner word, so that sentence stops being true, but the Docs section changes only the "Other weakening forms" and "No quote model" bullets and adds the new one. That bullet needs a clause limiting the sentence to the kinds.
```

Evidence (untrusted DATA):

```text
- The "No quote model" bullet gains one clause: the positional reading groups quoted words; the kinds do not.
```

Supervisor's reason (untrusted DATA):

```text
Can stay open: the Two false blocks bullet (docs/LIMITS.md line 965, read this run) will state without limit that TI10 does not know which command is the test runner, which stops being exact once the positional reading picks a runner word; that is an imprecise sentence in a doc, not a behaviour or criterion miss, and the two false blocks it describes stay true, so a reviewer can limit the sentence to the weakening kinds at merge.
```

### G3-4 — minor, `P7`, `pharn/features/positional-test-file-args-ti10-ti11/PLAN.md:323`

Problem (untrusted DATA):

```text
The new TI11 rule reads one added line at a time, so in a multi-line `run: |` step whose command continues with a backslash (`npx vitest run \` and then `src/one.test.ts` on the next line), the first line's key has no test-basename token and the second line is not a test command. That step gives no warn, and the rewritten TI11 bullet names directories, globs and unchanged workflows but not this case.
```

Evidence (untrusted DATA):

```text
- **`docs/LIMITS.md`, "What TI11 misses".** The bullet "A narrowed command with nothing removed" is rewritten. An added
```

Supervisor's reason (untrusted DATA):

```text
Can stay open: TI11 reads added lines one at a time (testKeysOf in ti11.ts, read this run), so a test command continued with a backslash gives no warn; that is how TI11 already reads a diff, the new rule is a warn and never a block, no criterion covers the case, and the missing piece is one clause in the rewritten TI11 LIMITS bullet that a reviewer can add at merge.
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
window start       2026-12-01T17:38:01.474Z
window end         2026-12-01T19:16:01.799Z
selected session   58eee321-a52a-4224-9da6-79d463b39e77
run context        main
run contexts       agent:a021013eef8edd38c, agent:a0940881ca49caa16, agent:a1714a53cbf5c050d, agent:a25362dfac7df180d, agent:a259a898fdc2512f7, agent:a3588bf7a9bacc64d, agent:a5a5da0dab5d9f91d, agent:a5a88f6079735c543, agent:a6d7327af2d2ece46, agent:ab83450eb9a001183, agent:abe46f2dead165c07, agent:ae1200cde18660aba, agent:af96530d9690cc66e, main
excluded requests  209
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
(unattributed)   -     claude-fable-5-2      2      4             508               0      206979    2404                0
(unattributed)   -     claude-opus-5-5      30     60               0           23619     8930790    8762              316
pharn-build      1     claude-opus-5-5       4      8             501            3765     1114744    2280                0
pharn-build      1     claude-sonnet-5-5    44     88          164300               0     5159598   44640            12436
pharn-grill      -     claude-opus-5-5     112    224          537802            7350    14888533  126875            75867
pharn-plan       -     claude-fable-5-2      2      4             455               0      303710    3451                0
pharn-plan       -     claude-opus-5-5      94    188          421056           10426    10349630  119231            43190
pharn-regress    1     claude-sonnet-5-5     2      6            1153               0      328806    2021                0
pharn-spec       -     claude-fable-5-2     44     88          199907               0     5151762   72453            49446
pharn-spec       -     claude-opus-5-5       3      6               0            3643      813448    2728                0
pharn-supervise  -     claude-fable-5-2     10     20           85965               0      489838    8407             4355
pharn-supervise  -     claude-opus-5-5       2      4               0            2943      618763     454                0
pharn-test       -     claude-fable-5-2      1      2             220               0       90350    1071                0
pharn-test       -     claude-opus-5-5      61    122          166984            3532     7626895   62753            15947
pharn-triage     -     claude-fable-5-2     32     64          310782               0     1752320   61343            43288
pharn-triage     -     claude-opus-5-5       9     18             922            2958     2311810    5282                0
TOTAL            -     -                   452    906         1890555           58236    60137976  524155           244845
unattributed     -     -                    32     64             508           23619     9137769   11166              316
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
  pharn-spec            -    1  732.1 s
  pharn-plan            -    1  718.1 s
  pharn-grill           -    1  460.6 s
  pharn-triage          -    1  258.1 s
  pharn-plan            -    2  233.7 s
  pharn-grill           -    2  530.4 s
  pharn-triage          -    2  169.0 s
  pharn-plan            -    3  270.1 s
  pharn-grill           -    3  423.3 s
  pharn-triage          -    3  226.3 s
  pharn-supervise       -    1  96.3 s
  pharn-test            -    1  676.9 s
  pharn-build           1    1  585.4 s
  pharn-regress         1    1  321.4 s
  pharn-verify          1    1  12.8 s

deterministic work — gate processes run vs taken from reused evidence (counted from each stage's gate-run stamp)
  pharn-regress iter 1 run 1: HEAD gates 2 run, 0 reused, 0 nothing-to-run, of 2; BASE fresh (no-record) — worktree created, install ran (exit 0, 715 ms), base gates 2 run, 0 reused, 0 nothing-to-run, of 2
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
  invocation 5a69a58d: start started (call 1657 ms); lifetime 312.2 s (wall clock, start to the runner end record; placement, not CPU or gate time)
    runner 8a4a92: 310.5 s monotonic, 4 gate(s), ended done
    execution union: 310.5 s
    of it inside measured stage rows (wall-clock placement only — not proof both were active, not a saving): 310.3 s
    wait calls: 1 (120 ms green); union 119 ms foreground
    abort: nothing running
```

## Files

Changed since `7add7aecda069c832ea118a6507c9033f19d1d4f`, plus untracked files. **This is a changed-since-base observation, not a
record of what the build wrote** — a path can appear here because another stage, a generator, or a
person touched it. A `not named in PLAN ## Files` marker is therefore not a scope violation; the
scope question is `check-bash-reconcile.mjs`'s and this report never answers it.

The tree was clean before the run, so no path below is marked `dirty-before-run`.

Rendered after `cost.json` was written and before any commit this run may make, so `cost.json`
appears below and this report itself does not.

- `CHANGELOG.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `CHANGELOG.md` — one Unreleased, Added line naming CORE-621
  ```

- `docs/LIMITS.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `docs/LIMITS.md` — "What TI10 misses": the Positional test files bullet with what is read, the named misses (the package-manager spellings of G2-2, the widened pattern clause of G2-3) and the named false findings, the "No quote model" clause, the wrapped follow-up phrase removed; "What TI11 misses": the rewritten bullet with its two false warns; no "follow-up CORE-621" left, across a line break included
  ```

- `docs/checks/test-integrity.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `docs/checks/test-integrity.md` — the TI11 row of the signal table, fewest words
  ```

- `docs/output.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `docs/output.md` — the `TEST_INTEGRITY_TI10` and `TEST_INTEGRITY_TI11` rows, fewest words
  ```

- `packages/action/dist/index.js`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/action/dist/index.js` — rebuilt bundle (`pnpm build`)
  ```

- `packages/action/test/ac-accept-signoff-regression.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/action/test/ac-accept-signoff-regression.test.ts` — the 18 CORE-621 fixtures join `ADDED_AFTER_BASE`; digest and count unchanged
  ```

- `packages/core/src/signals/ti10.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/signals/ti10.ts` — `kindsOf` adds `path-filter` for a narrowing positional value on a key present at base; T built once per call and threaded to both comparisons; doc comments
  ```

- `packages/core/src/signals/ti11.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/signals/ti11.ts` — import of `namesTestFile`; `withoutNamedTestFiles` and the `NAMED_TEST_FILES` sentence beside `testKeysOf`; the warn rule after the `lostCommand` emit; `detectTI11` doc comment
  ```

- `packages/core/test/ac-ti0205-regression.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/ac-ti0205-regression.test.ts` — the 18 CORE-621 fixtures join a new post-pin set read beside `CORE71_ADDED`; digest unchanged
  ```

- `packages/core/test/ac-ti06-ti12-unchanged.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/ac-ti06-ti12-unchanged.test.ts` — the 18 CORE-621 fixtures join a new post-pin set read beside `CORE71_ADDED`; digests unchanged
  ```

- `fixtures/test-integrity/TI10/block-positional-filter-jest.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI10/block-positional-filter-jest.diff` — `test`: `jest` → `jest src/cart` (AC-2)
  ```

- `fixtures/test-integrity/TI10/block-positional-filter-jest.files.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI10/block-positional-filter-jest.files.txt` — `package.json`, `src/cart/cart.test.ts`, `src/other/other.test.ts`
  ```

- `fixtures/test-integrity/TI10/block-positional-filter.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI10/block-positional-filter.diff` — `test`: `vitest run` → `vitest run src/one.test.ts` (AC-1)
  ```

- `fixtures/test-integrity/TI10/block-positional-filter.files.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI10/block-positional-filter.files.txt` — `package.json`, `src/one.test.ts`, `src/two.test.ts`
  ```

- `fixtures/test-integrity/TI10/pass-config-flag.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI10/pass-config-flag.diff` — `test`: `vitest run` → `vitest run --config vitest.ci.ts` (AC-7)
  ```

- `fixtures/test-integrity/TI10/pass-cov-value.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI10/pass-cov-value.diff` — `test`: `pytest` → `pytest --cov src` (AC-8)
  ```

- `fixtures/test-integrity/TI10/pass-cov-value.files.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI10/pass-cov-value.files.txt` — `package.json`, `src/test_a.py`, `tests/test_b.py`
  ```

- `fixtures/test-integrity/TI10/pass-coverage-flag.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI10/pass-coverage-flag.diff` — `test`: `vitest run` → `vitest run --coverage` (AC-7)
  ```

- `fixtures/test-integrity/TI10/pass-kept-full-run.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI10/pass-kept-full-run.diff` — `test`: `vitest run` → `vitest run && vitest run src/extra.test.ts` (AC-11)
  ```

- `fixtures/test-integrity/TI10/pass-mocha-glob.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI10/pass-mocha-glob.diff` — `test`: `mocha` → `mocha 'test/**/*.spec.js'` (AC-13)
  ```

- `fixtures/test-integrity/TI10/pass-mocha-glob.files.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI10/pass-mocha-glob.files.txt` — `package.json`, `src/one.test.ts`, `src/two.test.ts`
  ```

- `fixtures/test-integrity/TI10/pass-new-script-key.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI10/pass-new-script-key.diff` — adds `test:one`: `vitest run src/one.test.ts`, removes no line (AC-9)
  ```

- `fixtures/test-integrity/TI10/pass-new-script-key.files.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI10/pass-new-script-key.files.txt` — `package.json`, `src/one.test.ts`, `src/two.test.ts`
  ```

- `fixtures/test-integrity/TI10/pass-node-test-glob.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI10/pass-node-test-glob.diff` — `test`: `node --test` → `node --test "**/*.test.ts"` (AC-13)
  ```

- `fixtures/test-integrity/TI10/pass-node-test-glob.files.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI10/pass-node-test-glob.files.txt` — `package.json`, `src/one.test.ts`, `src/two.test.ts`
  ```

- `fixtures/test-integrity/TI10/pass-quoted-name-filter.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI10/pass-quoted-name-filter.diff` — three test scripts: `pytest -k slow`, `mocha -g adds`, `jest -t adds` → `pytest -k "not slow"`, `mocha -g "adds two"`, `jest -t "adds two"` (AC-13)
  ```

- `fixtures/test-integrity/TI10/pass-quoted-name-filter.files.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI10/pass-quoted-name-filter.files.txt` — `package.json`, `src/one.test.ts`, `src/two.test.ts`
  ```

- `fixtures/test-integrity/TI10/pass-reporter-value.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI10/pass-reporter-value.diff` — `test`: `jest` → `jest --reporters default` (AC-7)
  ```

- `fixtures/test-integrity/TI10/pass-run-subcommand.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI10/pass-run-subcommand.diff` — `test`: `vitest` → `vitest run` (AC-7)
  ```

- `fixtures/test-integrity/TI10/pass-split-dirs.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI10/pass-split-dirs.diff` — `test`: `vitest run` → `vitest run tests/unit && vitest run tests/integration` (AC-6)
  ```

- `fixtures/test-integrity/TI10/pass-split-dirs.files.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI10/pass-split-dirs.files.txt` — `package.json` and test files all under `tests/unit/` or `tests/integration/`
  ```

- `fixtures/test-integrity/TI10/pass-whole-root-dir.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI10/pass-whole-root-dir.diff` — `test`: `vitest run` → `vitest run tests` (AC-6)
  ```

- `fixtures/test-integrity/TI10/pass-whole-root-dir.files.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI10/pass-whole-root-dir.files.txt` — `package.json` and test files all under `tests/`
  ```

- `fixtures/test-integrity/TI11/block-modified-positional.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/block-modified-positional.diff` — a modified workflow step `npx vitest run` → `npx vitest run src/one.test.ts` (AC-17)
  ```

- `fixtures/test-integrity/TI11/pass-added-full-run.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/pass-added-full-run.diff` — a new workflow file whose test step runs `npx vitest run` (AC-18)
  ```

- `fixtures/test-integrity/TI11/pass-added-with-full-run.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/pass-added-with-full-run.diff` — a new workflow file with steps `npx vitest run src/smoke.test.ts` and `npx vitest run` (AC-18)
  ```

- `fixtures/test-integrity/TI11/warn-added-positional.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/warn-added-positional.diff` — a new workflow file whose only test step runs `npx vitest run src/one.test.ts` (AC-16)
  ```

- `packages/core/src/signals/scriptPositionals.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/signals/scriptPositionals.ts` — new: T (`testFilesOf`), `normalisePositional`, `namesTestFile`, `narrowsByPositionals` with the quote-grouping word scan, the runner word (package-manager script word, else the runner-name search, `--test` after any earlier `node` word), the exported `PM_PLAIN_FLAGS` and `PM_VALUE_FLAGS` sets, value flags, `--cov`, glob rule and the cap of 16
  ```

- `packages/core/test/ac-posargs-docs.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-posargs-limits.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti10pos-base-excuse.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti10pos-block-filter.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti10pos-cap.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti10pos-cov-value.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti10pos-directories.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti10pos-flag-values.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti10pos-jest-directory.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti10pos-kept-full-run.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti10pos-new-key-fallback.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti10pos-new-key-scripts.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti10pos-no-tracked-tests.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti10pos-pm-flags.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti10pos-pytest-forms.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti10pos-quotes-globs.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti10pos-runners.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti11pos-added-step.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti11pos-excuses.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti11pos-forms.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti11pos-modified-step.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti11pos-one-per-file.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ti10-positional-launchers.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/ti10-positional-launchers.test.ts` — new: `check()`-level cases for a runner reached through a launcher or a package manager (`pnpm vitest run`, `yarn jest`, `pnpm exec vitest run`, `bun x vitest`, `npx vitest run`, `pnpm --filter core exec vitest run`, `c8 node --test`, `NODE_ENV=test node --test`) and two negatives (G1-1, G2-1)
  ```

- `pharn/features/positional-test-file-args-ti10-ti11/AC-TESTS.lock.json` — _not named in PLAN ## Files_
- `pharn/features/positional-test-file-args-ti10-ti11/AC-TESTS.md` — _not named in PLAN ## Files_
- `pharn/features/positional-test-file-args-ti10-ti11/BUILD.md` — _not named in PLAN ## Files_
- `pharn/features/positional-test-file-args-ti10-ti11/GRILL.md` — _not named in PLAN ## Files_
- `pharn/features/positional-test-file-args-ti10-ti11/GRILL.r1.md` — _not named in PLAN ## Files_
- `pharn/features/positional-test-file-args-ti10-ti11/GRILL.r2.md` — _not named in PLAN ## Files_
- `pharn/features/positional-test-file-args-ti10-ti11/LOOP.md` — _not named in PLAN ## Files_
- `pharn/features/positional-test-file-args-ti10-ti11/PLAN.md` — _not named in PLAN ## Files_
- `pharn/features/positional-test-file-args-ti10-ti11/PLAN.r1.md` — _not named in PLAN ## Files_
- `pharn/features/positional-test-file-args-ti10-ti11/PLAN.r2.md` — _not named in PLAN ## Files_
- `pharn/features/positional-test-file-args-ti10-ti11/REGRESSION.md` — _not named in PLAN ## Files_
- `pharn/features/positional-test-file-args-ti10-ti11/SPEC.md` — _not named in PLAN ## Files_
- `pharn/features/positional-test-file-args-ti10-ti11/SUPERVISOR.json` — _not named in PLAN ## Files_
- `pharn/features/positional-test-file-args-ti10-ti11/VERIFY.md` — _not named in PLAN ## Files_
- `pharn/features/positional-test-file-args-ti10-ti11/cost.json` — _not named in PLAN ## Files_
- `pharn/features/positional-test-file-args-ti10-ti11/grill-findings.json` — _not named in PLAN ## Files_
- `pharn/features/positional-test-file-args-ti10-ti11/grill-findings.r1.json` — _not named in PLAN ## Files_
- `pharn/features/positional-test-file-args-ti10-ti11/grill-findings.r2.json` — _not named in PLAN ## Files_
- `pharn/features/positional-test-file-args-ti10-ti11/grill-triage.json` — _not named in PLAN ## Files_
- `pharn/features/positional-test-file-args-ti10-ti11/grill-triage.r1.json` — _not named in PLAN ## Files_
- `pharn/features/positional-test-file-args-ti10-ti11/grill-triage.r2.json` — _not named in PLAN ## Files_
- `pharn/features/positional-test-file-args-ti10-ti11/regression-report.json` — _not named in PLAN ## Files_
- `pharn/features/positional-test-file-args-ti10-ti11/verify-report.json` — _not named in PLAN ## Files_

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
  AC-1  integration  passed  delivered  packages/core/test/ac-ti10pos-block-filter.test.ts::CORE-621: TI10 reads a positional test file as a path filter › AC-1: vitest run gaining src/one.test.ts gives one TI10 at the script's line, at the mode's level, with the path-pattern sentence
  AC-2  integration  passed  delivered  packages/core/test/ac-ti10pos-jest-directory.test.ts::CORE-621: TI10 reads a jest directory positional as a path filter › AC-2: jest gaining src/cart, with a test file outside src/cart tracked, gives one block TI10 with the path-pattern sentence
  AC-3  integration  passed  delivered  packages/core/test/ac-ti10pos-runners.test.ts::CORE-621: the runner words of the positional reading › AC-3: mocha, node --test, a jest path, playwright test, vitest run --coverage and package-manager test scripts each give one block TI10 for a positional test file
  AC-4  integration  passed  delivered  packages/core/test/ac-ti10pos-pm-flags.test.ts::CORE-621: package-manager workspace flags before the script word › AC-4: every workspace flag of ti11.ts before `test` still reads a positional test file, and the reader's flag lists equal ti11.ts's
  AC-5  integration  passed  delivered  packages/core/test/ac-ti10pos-pytest-forms.test.ts::CORE-621: pytest positionals are normalised › AC-5: pytest gaining a test file written with ./, ::, :12 or quotes, or a directory with a trailing /, gives one block TI10
  AC-6  integration  passed  delivered  packages/core/test/ac-ti10pos-directories.test.ts::CORE-621: directory positionals › AC-6: directories that hold every tracked test file give nothing; an uncovered directory or a segment-prefix sibling gives one block TI10
  AC-7  integration  passed  delivered  packages/core/test/ac-ti10pos-flag-values.test.ts::CORE-621: flags and flag values are not positionals › AC-7: --coverage, a value flag's value and the run subcommand give no path filter; vitest run src/cart gives one block TI10
  AC-8  integration  passed  delivered  packages/core/test/ac-ti10pos-cov-value.test.ts::CORE-621: the optional value of --cov › AC-8: --cov src gives nothing; pytest src and --cov followed by a test file each give one block TI10
  AC-9  integration  passed  delivered  packages/core/test/ac-ti10pos-new-key-fallback.test.ts::CORE-621: a new script key gives no positional finding (diff lines) › AC-9: an added test:one script naming one test file gives nothing; an existing test:one gaining it gives one block TI10
  AC-10  integration  passed  delivered  packages/core/test/ac-ti10pos-new-key-scripts.test.ts::CORE-621: a new script key gives no positional finding (scripts objects) › AC-10: test gaining a test file gives one block TI10 at its head line, and the new test:one gives none
  AC-11  integration  passed  delivered  packages/core/test/ac-ti10pos-kept-full-run.test.ts::CORE-621: a kept full run and the union of runner commands › AC-11: a kept full run gives nothing; two named files give nothing until a third tracked test file is left out
  AC-12  integration  passed  delivered  packages/core/test/ac-ti10pos-base-excuse.test.ts::CORE-621: the base excuse › AC-12: a base that already had a path filter gives nothing; vitest run --coverage gaining a test file gives one block TI10
  AC-13  integration  passed  delivered  packages/core/test/ac-ti10pos-quotes-globs.test.ts::CORE-621: quotes and globs in the positional reading › AC-13: globs and quoted name-filter values give nothing; mocha "src/one.test.ts" gives one block TI10
  AC-14  integration  passed  delivered  packages/core/test/ac-ti10pos-no-tracked-tests.test.ts::CORE-621: no tracked test file › AC-14: a test-file positional gives one block TI10 with no tracked test file; a directory positional gives none
  AC-15  integration  passed  delivered  packages/core/test/ac-ti10pos-cap.test.ts::CORE-621: the cap of 16 positionals › AC-15: sixteen positionals naming every tracked test give nothing; seventeen give one block TI10
  AC-16  integration  passed  delivered  packages/core/test/ac-ti11pos-added-step.test.ts::CORE-621: TI11 warns on an added step that runs only named test files › AC-16: a new workflow whose only test step names one test file gives one warn TI11 at that step in block and warn, none in off
  AC-17  integration  passed  delivered  packages/core/test/ac-ti11pos-modified-step.test.ts::CORE-621: a modified step that gains a named test file › AC-17: the modified step gives the removed-step block and no warn; the added line alone gives one named-test-files warn
  AC-18  integration  passed  delivered  packages/core/test/ac-ti11pos-excuses.test.ts::CORE-621: the excuses of the named-test-files warn › AC-18: a full run, a full run beside the step, a moved step, a glob and a directory give nothing; leaving the full run out gives one warn
  AC-19  integration  passed  delivered  packages/core/test/ac-ti11pos-one-per-file.test.ts::CORE-621: one named-test-files warn per workflow file › AC-19: two new workflow files with three such steps give two warns, one per file, the first at its first such step
  AC-20  integration  passed  delivered  packages/core/test/ac-ti11pos-forms.test.ts::CORE-621: the forms of a named test file in a workflow step › AC-20: a pytest node id, python -m pytest ./path, a quoted path, a :line suffix and pnpm test each give one warn TI11
  AC-21  unit  passed  delivered  packages/core/test/ac-posargs-limits.test.ts::CORE-621: docs/LIMITS.md › AC-21: no follow-up marker is left; TI10 reads positional test files at base, TI11 warns on an added named-files step, and the misses are named
  AC-22  unit  passed  delivered  packages/core/test/ac-posargs-docs.test.ts::CORE-621: the code table, the signal table and the changelog › AC-22: the TI10 and TI11 rows and the TI11 signal row name the new readings, and CHANGELOG.md names CORE-621 under Unreleased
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
Three grill rounds checked the plan against the live `ti10.ts`, `ti11.ts`, `check.ts`, `testFiles.ts`, `docs/LIMITS.md` and the fixture-walking digest tests; no existing TI10 or TI11 fixture was expected to change verdict, and iteration 1's regress confirmed no regression. Run 1's stop questions (globs for mocha and `node --test`, a kept full run, quote grouping, package-manager flags, `--cov`) were settled by the coordinator before this run and carried in its intent.
```

### learned

```text
Quoted as DATA from the round-3 triage and `SUPERVISOR.json`: four documentation misses were carried as known risk, each a `docs/LIMITS.md` clause — G3-1 an existing `test` script pointed at a new narrowed script through `npm run` gives no TI10 signal; G3-2 jest started through its bin file by `node` is not read; G3-3 the "Two false blocks" bullet still says TI10 does not know which command is the runner; G3-4 a TI11 step continued with a backslash is read line by line, so a file on the continuation line gives no warn. Open questions left for the owner: G1-4 (the TI11 message text does not name the added step), G1-9 and G2-6 (a removed-key set built once, and `keptBy` as the TI11 excuse, after CORE-622 lands), G3-5 ("one linear pass" read as linear time).
```

### next_steps

```text
Open a PR from this branch, add the four LIMITS clauses for G3-1 to G3-4 in review if the coordinator wants them in this PR, explain the grown digest name sets under AGENTS.md rule 4, and let the coordinator run the TI10/TI11 corpus measurement and review the TI11 warns before merge.
```
