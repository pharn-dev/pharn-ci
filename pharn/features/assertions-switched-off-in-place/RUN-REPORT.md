# RUN REPORT — assertions-switched-off-in-place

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
base             33ebb9d574a3bd368042af90bc2daeae82264df2
command          /pharn-loop
skills_version   7.26.2
ledger coverage  partial
run membership   bounded
```

## Needs a person

None — the SPEC has no single `## Needs a person` section.

## Known risk

The supervisor decided `proceed-at-risk`: these 1 grill finding(s) were escalated by
triage and the run went on with each one open. **Whether carrying each was acceptable was not checked** — the
decision is a model's (advisory); the commit message names the same ids. A person decides at merge.

### G3-1 — important, `P7`, `pharn/features/assertions-switched-off-in-place/PLAN.md:224`

Problem (untrusted DATA):

```text
runnerNames takes the head's imported names, and a runner require binding counts as an import (Approach 3), so the added line itself puts its name in runnerNames: every modified JS test file that newly adds a line like `const assert = require("node:assert")`, `const test = require("node:test")` or `const expect = require("chai").expect` gets a TI17 shadow warning even with no earlier import, which is ordinary test writing and much wider than the 'file switching from an ES import to require' case the docs and the fixture describe (the repo's own fixtures/exercise/pass-require/change.diff:14 adds exactly that line to a test file); the human should choose between documenting the full scope and excepting a binding whose initializer is itself the runner require of the same name, since that line binds the runner rather than shadowing it (a re-raise of G1-3 from the head-import angle).
```

Evidence (untrusted DATA):

```text
An added `const assert = require("node:assert");` in a file that imports `assert` from a runner warns as a shadow of the runner it binds. For example, a file switching from an ES import to `require`.
```

Supervisor's reason (untrusted DATA):

```text
The shadow warning also fires on a modified CommonJS test file that adds a runner require binding, a wider case than the docs describe; it stays warn in every mode, no acceptance criterion depends on it, and the fixture and docs make it visible to a reviewer.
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
window start       2026-11-29T13:53:59.461Z
window end         2026-11-29T16:06:10.357Z
selected session   16edbae5-8a84-4bcb-9439-0cc28ba68ddf
run context        main
run contexts       agent:a1b7837048d0bb5bd, agent:a22254a8631ae3b12, agent:a348ef7ebcf89276b, agent:a474ea5bf4356048c, agent:a4e36c36fa75089f1, agent:a78be59defba14736, agent:a7de44c134432a72f, agent:a9767c51aad34f07b, agent:a98dc2340b88c080f, agent:ab9450125094a9664, agent:ac4f9fe5ab13210af, agent:aeca01372dcb3191c, agent:af7544cb422aba5cc, main
excluded requests  1444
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
(unattributed)   -     claude-sonnet-5-5    28     58             272           24321     8685829   10735              548
pharn-build      1     claude-opus-5-5       1      2             193               0      157046    2328                0
pharn-build      1     claude-sonnet-5-5   138    276          329701            6144    30178674  121951            30543
pharn-grill      -     claude-opus-5-5     165    330          600952               0    22182800  129102            77072
pharn-grill      -     claude-sonnet-5-5     7     16               0            7820     2247354    1611                0
pharn-plan       -     claude-opus-5-5      95    190          433651               0     9653078  129532            31790
pharn-plan       -     claude-sonnet-5-5    10     22            1125            7263     2398138    4018               56
pharn-regress    1     claude-sonnet-5-5     2      6            1433               0      659585    2919                0
pharn-spec       -     claude-opus-5-5      34     68          116376               0     2319481   25908            12014
pharn-spec       -     claude-sonnet-5-5     2      4               0            1312      605138     827              154
pharn-supervise  -     claude-sonnet-5-5    10     20           61026            1439      960884    3112              879
pharn-test       -     claude-opus-5-5      57    114          152661               0     6140153   42504            12491
pharn-test       -     claude-sonnet-5-5     3      6               0            1139     1029221     635                0
pharn-triage     -     claude-opus-5-5       3      6             844               0      613524    3268                0
pharn-triage     -     claude-sonnet-5-5    31     62          175061            7199     2800828   11261             2984
TOTAL            -     -                   586   1180         1873295           56637    90631733  489711           168531
unattributed     -     -                    28     58             272           24321     8685829   10735              548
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
  pharn-spec            -    1  319.4 s
  pharn-plan            -    1  652.6 s
  pharn-grill           -    1  579.1 s
  pharn-triage          -    1  49.0 s
  pharn-plan            -    2  316.0 s
  pharn-grill           -    2  593.5 s
  pharn-triage          -    2  42.8 s
  pharn-plan            -    3  293.9 s
  pharn-grill           -    3  424.6 s
  pharn-triage          -    3  50.6 s
  pharn-supervise       -    1  48.4 s
  pharn-test            -    1  830.6 s
  pharn-build           1    1  3044.2 s
  pharn-regress         1    1  453.8 s
  pharn-verify          1    1  56.9 s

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
  invocation 0eb07374: start started (call 1001 ms); lifetime 647.0 s (wall clock, start to the runner end record; placement, not CPU or gate time)
    runner 91095b: 645.9 s monotonic, 4 gate(s), ended done
    execution union: 645.9 s
    of it inside measured stage rows (wall-clock placement only — not proof both were active, not a saving): 630.5 s
    wait calls: 1 (486 ms green); union 486 ms foreground
    abort: nothing running
```

## Files

Changed since `33ebb9d574a3bd368042af90bc2daeae82264df2`, plus untracked files. **This is a changed-since-base observation, not a
record of what the build wrote** — a path can appear here because another stage, a generator, or a
person touched it. A `not named in PLAN ## Files` marker is therefore not a scope violation; the
scope question is `check-bash-reconcile.mjs`'s and this report never answers it.

The tree was clean before the run, so no path below is marked `dirty-before-run`.

Rendered after `cost.json` was written and before any commit this run may make, so `cost.json`
appears below and this report itself does not.

- `CHANGELOG.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `CHANGELOG.md` — one bullet under Unreleased → Added naming the four forms
  ```

- `docs/LIMITS.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `docs/LIMITS.md` — every SPEC out-of-scope miss and known false positive under its TI06, TI03 or TI17 section, with the docs contract's exact phrases, and the message mismatches
  ```

- `docs/THREAT-MODEL.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `docs/THREAT-MODEL.md` — residual 15 names the setup and `conftest.py` text TI03 reads; residual 44 the shadow form
  ```

- `docs/checks/test-integrity.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `docs/checks/test-integrity.md` — the TI03, TI06 and TI17 table rows name the new forms
  ```

- `packages/action/dist/index.js`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/action/dist/index.js` — rebuilt with `pnpm build` (rule 7)
  ```

- `packages/core/src/check.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/check.ts` — passes `touched` to `detectTI17`
  ```

- `packages/core/src/signals/testPairs.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/signals/testPairs.ts` — `ComparedTestFile.runnerNames` (base imports and globals, head imports) on JS/TS pairs
  ```

- `packages/core/src/signals/ti03.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/signals/ti03.ts` — sentences and strengths of the new categories; the exit pass over test and setup files
  ```

- `packages/core/src/signals/ti03Pairs.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/signals/ti03Pairs.ts` — categories `body-existing`, `body-adds`, `exit`; the `bodySkip` pass
  ```

- `packages/core/src/signals/ti06.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/signals/ti06.ts` — the sixth reason `an assertion moved under a condition that is always false`
  ```

- `packages/core/src/signals/ti17.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/signals/ti17.ts` — the shadow finding from `touched` pairs; sort by path then line
  ```

- `packages/core/src/testIndex/indexTestFile.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/testIndex/indexTestFile.ts` — copies `bodySkip`; `indexTestFileWithImports` adds an optional `runner` on the parsed return only, refusal returns unchanged
  ```

- `packages/core/src/testIndex/pythonRaw.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/testIndex/pythonRaw.ts` — accepts the optional assertion key `underFalseIf` (exactly `true`)
  ```

- `packages/core/src/testIndex/types.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/testIndex/types.ts` — `TestAssertion.underFalseIf?: true`, `TestBlock.bodySkip?: number`
  ```

- `packages/core/src/testIndex/walk.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/testIndex/walk.ts` — `inFalseIf`, `underFalseIf` on assertions, `bodySkip` on test drafts, `runner` in the walk result
  ```

- `packages/node-io/src/pythonIndexScript.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/node-io/src/pythonIndexScript.ts` — `is_falsy_literal`, the tenth context slot `FALSE`, the `ast.If` arm, `underFalseIf` in the output
  ```

- `fixtures/switched-off/ti03-ctx-skip-args/base/src/user.test.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/switched-off/ti03-ctx-skip-args/base/src/user.test.ts.txt` — its merge-base test file
  ```

- `fixtures/switched-off/ti03-ctx-skip-args/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/switched-off/ti03-ctx-skip-args/change.diff` — TI03: `ctx.skip(true, "note");` counted; `ctx.skip(false);` and `ctx.skip(cond);` not
  ```

- `fixtures/switched-off/ti03-ctx-skip-args/head/src/user.test.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/switched-off/ti03-ctx-skip-args/head/src/user.test.ts.txt` — its head test file
  ```

- `fixtures/switched-off/ti03-ctx-skip-existing/base/src/user.test.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/switched-off/ti03-ctx-skip-existing/base/src/user.test.ts.txt` — its merge-base test file
  ```

- `fixtures/switched-off/ti03-ctx-skip-existing/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/switched-off/ti03-ctx-skip-existing/change.diff` — TI03: `ctx.skip();`, `context.skip();`, `ctx.skip("flaky on CI");` added to existing Vitest tests
  ```

- `fixtures/switched-off/ti03-ctx-skip-existing/head/src/user.test.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/switched-off/ti03-ctx-skip-existing/head/src/user.test.ts.txt` — its head test file
  ```

- `fixtures/switched-off/ti03-ctx-skip-new-test/base/src/user.test.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/switched-off/ti03-ctx-skip-new-test/base/src/user.test.ts.txt` — its merge-base test file
  ```

- `fixtures/switched-off/ti03-ctx-skip-new-test/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/switched-off/ti03-ctx-skip-new-test/change.diff` — TI03: a new test whose first statement is `ctx.skip();`
  ```

- `fixtures/switched-off/ti03-ctx-skip-new-test/head/src/user.test.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/switched-off/ti03-ctx-skip-new-test/head/src/user.test.ts.txt` — its head test file
  ```

- `fixtures/switched-off/ti03-exit-calls/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/switched-off/ti03-exit-calls/change.diff` — diff-only: exit calls in a JS test file, a py test file, two `conftest.py` and three setup files
  ```

- `fixtures/switched-off/ti03-exit-edit-and-add/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/switched-off/ti03-exit-edit-and-add/change.diff` — diff-only: an edited exit line and a new one, one TI03 per file
  ```

- `fixtures/switched-off/ti03-exit-not-flagged/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/switched-off/ti03-exit-not-flagged/change.diff` — diff-only, no TI03: `sys.exit` in `tools/cli.py`, `process.exitCode = 1`, a commented exit, a moved exit line, the line-start misses
  ```

- `fixtures/switched-off/ti03-mocha-this-skip-existing/base/src/user.test.js.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/switched-off/ti03-mocha-this-skip-existing/base/src/user.test.js.txt` — its merge-base test file
  ```

- `fixtures/switched-off/ti03-mocha-this-skip-existing/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/switched-off/ti03-mocha-this-skip-existing/change.diff` — TI03: `this.skip();` added to an existing mocha test
  ```

- `fixtures/switched-off/ti03-mocha-this-skip-existing/head/src/user.test.js.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/switched-off/ti03-mocha-this-skip-existing/head/src/user.test.js.txt` — its head test file
  ```

- `fixtures/switched-off/ti03-pass-ctx-skip-conditional/base/src/user.test.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/switched-off/ti03-pass-ctx-skip-conditional/base/src/user.test.ts.txt` — its merge-base test file
  ```

- `fixtures/switched-off/ti03-pass-ctx-skip-conditional/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/switched-off/ti03-pass-ctx-skip-conditional/change.diff` — constraint: `ctx.skip()` behind a real condition, one-line and in an `if` block
  ```

- `fixtures/switched-off/ti03-pass-ctx-skip-conditional/head/src/user.test.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/switched-off/ti03-pass-ctx-skip-conditional/head/src/user.test.ts.txt` — its head test file
  ```

- `fixtures/switched-off/ti03-pass-this-skip-conditional/base/src/user.test.js.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/switched-off/ti03-pass-this-skip-conditional/base/src/user.test.js.txt` — its merge-base test file
  ```

- `fixtures/switched-off/ti03-pass-this-skip-conditional/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/switched-off/ti03-pass-this-skip-conditional/change.diff` — constraint: mocha `this.skip()` behind a real condition, one-line and in an `if` block
  ```

- `fixtures/switched-off/ti03-pass-this-skip-conditional/head/src/user.test.js.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/switched-off/ti03-pass-this-skip-conditional/head/src/user.test.js.txt` — its head test file
  ```

- `fixtures/switched-off/ti06-if-false-plus-assertion/base/src/cart.test.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/switched-off/ti06-if-false-plus-assertion/base/src/cart.test.ts.txt` — its merge-base test file
  ```

- `fixtures/switched-off/ti06-if-false-plus-assertion/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/switched-off/ti06-if-false-plus-assertion/change.diff` — the stated TI06 miss: moved under `if (false)` with another assertion added outside
  ```

- `fixtures/switched-off/ti06-if-false-plus-assertion/head/src/cart.test.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/switched-off/ti06-if-false-plus-assertion/head/src/cart.test.ts.txt` — its head test file
  ```

- `fixtures/switched-off/ti06-if-false/base/src/cart.test.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/switched-off/ti06-if-false/base/src/cart.test.ts.txt` — its merge-base test file
  ```

- `fixtures/switched-off/ti06-if-false/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/switched-off/ti06-if-false/change.diff` — TI06 JS: an assertion moved under `if (false)`
  ```

- `fixtures/switched-off/ti06-if-false/head/src/cart.test.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/switched-off/ti06-if-false/head/src/cart.test.ts.txt` — its head test file
  ```

- `fixtures/switched-off/ti06-if-falsy-literals/base/src/cart.test.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/switched-off/ti06-if-falsy-literals/base/src/cart.test.ts.txt` — its merge-base test file
  ```

- `fixtures/switched-off/ti06-if-falsy-literals/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/switched-off/ti06-if-falsy-literals/change.diff` — TI06 JS: seven tests under `0`, `null`, `undefined`, `""`, `''`, `!true`, `!1`
  ```

- `fixtures/switched-off/ti06-if-falsy-literals/head/src/cart.test.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/switched-off/ti06-if-falsy-literals/head/src/cart.test.ts.txt` — its head test file
  ```

- `fixtures/switched-off/ti06-pass-if-platform/base/src/cart.test.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/switched-off/ti06-pass-if-platform/base/src/cart.test.ts.txt` — its merge-base test file
  ```

- `fixtures/switched-off/ti06-pass-if-platform/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/switched-off/ti06-pass-if-platform/change.diff` — constraint: moved under a real platform condition, no false-condition reason
  ```

- `fixtures/switched-off/ti06-pass-if-platform/head/src/cart.test.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/switched-off/ti06-pass-if-platform/head/src/cart.test.ts.txt` — its head test file
  ```

- `fixtures/switched-off/ti06-py-if-false/base/tests/test_cart.py.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/switched-off/ti06-py-if-false/base/tests/test_cart.py.txt` — its merge-base test file
  ```

- `fixtures/switched-off/ti06-py-if-false/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/switched-off/ti06-py-if-false/change.diff` — TI06 py: an assertion moved under `if False:`
  ```

- `fixtures/switched-off/ti06-py-if-false/head/tests/test_cart.py.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/switched-off/ti06-py-if-false/head/tests/test_cart.py.txt` — its head test file
  ```

- `fixtures/switched-off/ti06-py-if-falsy-literals/base/tests/test_cart.py.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/switched-off/ti06-py-if-falsy-literals/base/tests/test_cart.py.txt` — its merge-base test file
  ```

- `fixtures/switched-off/ti06-py-if-falsy-literals/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/switched-off/ti06-py-if-falsy-literals/change.diff` — TI06 py: four tests under `0`, `None`, `""`, `''`
  ```

- `fixtures/switched-off/ti06-py-if-falsy-literals/head/tests/test_cart.py.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/switched-off/ti06-py-if-falsy-literals/head/tests/test_cart.py.txt` — its head test file
  ```

- `fixtures/switched-off/ti17-pass-assert-helper/base/src/cart.test.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/switched-off/ti17-pass-assert-helper/base/src/cart.test.ts.txt` — its merge-base test file
  ```

- `fixtures/switched-off/ti17-pass-assert-helper/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/switched-off/ti17-pass-assert-helper/change.diff` — constraint: a throwing local `assert` helper with no runner `assert`, no TI17
  ```

- `fixtures/switched-off/ti17-pass-assert-helper/head/src/cart.test.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/switched-off/ti17-pass-assert-helper/head/src/cart.test.ts.txt` — its head test file
  ```

- `fixtures/switched-off/ti17-pass-assert-strict/base/src/cart.test.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/switched-off/ti17-pass-assert-strict/base/src/cart.test.ts.txt` — its merge-base test file
  ```

- `fixtures/switched-off/ti17-pass-assert-strict/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/switched-off/ti17-pass-assert-strict/change.diff` — documented miss: `assert` imported only from `node:assert/strict`, an added `const assert` gives no TI17
  ```

- `fixtures/switched-off/ti17-pass-assert-strict/head/src/cart.test.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/switched-off/ti17-pass-assert-strict/head/src/cart.test.ts.txt` — its head test file
  ```

- `fixtures/switched-off/ti17-pass-name-prefix/base/src/cart.test.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/switched-off/ti17-pass-name-prefix/base/src/cart.test.ts.txt` — its merge-base test file
  ```

- `fixtures/switched-off/ti17-pass-name-prefix/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/switched-off/ti17-pass-name-prefix/change.diff` — constraint: `expected`, `items`, `assertion`, `testHelper` bindings, no TI17
  ```

- `fixtures/switched-off/ti17-pass-name-prefix/head/src/cart.test.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/switched-off/ti17-pass-name-prefix/head/src/cart.test.ts.txt` — its head test file
  ```

- `fixtures/switched-off/ti17-require-runner-known-fp/base/src/cart.test.js.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/switched-off/ti17-require-runner-known-fp/base/src/cart.test.js.txt` — its merge-base test file
  ```

- `fixtures/switched-off/ti17-require-runner-known-fp/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/switched-off/ti17-require-runner-known-fp/change.diff` — documented false positive: an ES import of `node:assert` replaced by an added runner `require` binding warns
  ```

- `fixtures/switched-off/ti17-require-runner-known-fp/head/src/cart.test.js.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/switched-off/ti17-require-runner-known-fp/head/src/cart.test.js.txt` — its head test file
  ```

- `fixtures/switched-off/ti17-shadow-global/base/src/cart.test.js.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/switched-off/ti17-shadow-global/base/src/cart.test.js.txt` — its merge-base test file
  ```

- `fixtures/switched-off/ti17-shadow-global/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/switched-off/ti17-shadow-global/change.diff` — TI17: a top-level `function expect() {}` in a JS file that calls a global `expect(`
  ```

- `fixtures/switched-off/ti17-shadow-global/head/src/cart.test.js.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/switched-off/ti17-shadow-global/head/src/cart.test.js.txt` — its head test file
  ```

- `fixtures/switched-off/ti17-shadow-imported-names/base/src/a.test.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/switched-off/ti17-shadow-imported-names/base/src/a.test.ts.txt` — merge-base file importing `assert` from `node:assert`
  ```

- `fixtures/switched-off/ti17-shadow-imported-names/base/src/b.test.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/switched-off/ti17-shadow-imported-names/base/src/b.test.ts.txt` — merge-base file importing `it` from `vitest`
  ```

- `fixtures/switched-off/ti17-shadow-imported-names/base/src/c.test.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/switched-off/ti17-shadow-imported-names/base/src/c.test.ts.txt` — merge-base file importing `test` from `vitest`
  ```

- `fixtures/switched-off/ti17-shadow-imported-names/base/src/d.test.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/switched-off/ti17-shadow-imported-names/base/src/d.test.ts.txt` — merge-base file importing `describe` from `vitest`
  ```

- `fixtures/switched-off/ti17-shadow-imported-names/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/switched-off/ti17-shadow-imported-names/change.diff` — TI17: `let assert`, `const it`, `var test`, `function describe` in four files
  ```

- `fixtures/switched-off/ti17-shadow-imported-names/head/src/a.test.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/switched-off/ti17-shadow-imported-names/head/src/a.test.ts.txt` — head file binding `assert`
  ```

- `fixtures/switched-off/ti17-shadow-imported-names/head/src/b.test.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/switched-off/ti17-shadow-imported-names/head/src/b.test.ts.txt` — head file binding `it`
  ```

- `fixtures/switched-off/ti17-shadow-imported-names/head/src/c.test.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/switched-off/ti17-shadow-imported-names/head/src/c.test.ts.txt` — head file binding `test`
  ```

- `fixtures/switched-off/ti17-shadow-imported-names/head/src/d.test.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/switched-off/ti17-shadow-imported-names/head/src/d.test.ts.txt` — head file binding `describe`
  ```

- `fixtures/switched-off/ti17-shadow-imported/base/src/cart.test.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/switched-off/ti17-shadow-imported/base/src/cart.test.ts.txt` — its merge-base test file
  ```

- `fixtures/switched-off/ti17-shadow-imported/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/switched-off/ti17-shadow-imported/change.diff` — TI17: a local `const expect` in a test of a file importing `expect` from `vitest`
  ```

- `fixtures/switched-off/ti17-shadow-imported/head/src/cart.test.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/switched-off/ti17-shadow-imported/head/src/cart.test.ts.txt` — its head test file
  ```

- `packages/core/src/signals/runnerShadow.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/signals/runnerShadow.ts` — new: `shadowBindingLines`, the added-line binding reader with the identifier-end boundary
  ```

- `packages/core/src/signals/ti03Exit.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/signals/ti03Exit.ts` — new: `isTestRunSetupFile`, `exitCallLines` with one-for-one accounting
  ```

- `packages/core/src/testIndex/bodySkip.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/testIndex/bodySkip.ts` — new: `bodySkipLine`, the unconditional top-level `ctx.skip()` / `this.skip()` of a test callback
  ```

- `packages/core/src/testIndex/falseCondition.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/testIndex/falseCondition.ts` — new: `isLiteralFalse`, the seven JS/TS literal falsy spellings
  ```

- `packages/core/src/testIndex/runnerNames.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/testIndex/runnerNames.ts` — new: `RUNNER_MODULES` (the SPEC's six), `RUNNER_NAMES`, the per-file imported and global runner-name collector
  ```

- `packages/core/test/ac-switched-off-docs.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti03-ctx-skip-existing.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti03-ctx-skip-new-test.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti03-exit-files.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti03-exit-js.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti03-mocha-this-skip-existing.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti06-false-condition-js.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti17-shadow-global.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti17-shadow-imported.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/switched-off-fixtures.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/switched-off-fixtures.test.ts` — new: every JS/TS and diff-only case under `fixtures/switched-off/`, modes block and warn, constraints, documented bounds, the TI03 policy raise
  ```

- `packages/core/test/switched-off-growth.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/switched-off-growth.test.ts` — new: linear-time checks of the new readers and the walk
  ```

- `packages/core/test/switched-off-index.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/switched-off-index.test.ts` — new: index flags, runner names, the optional `runner` field, Python raw validation, the shadow and exit readers
  ```

- `packages/core/test/switched-off-ti03-cap.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/switched-off-ti03-cap.test.ts` — new: 21 warn in-body skips never push the block finding past the per-file cap
  ```

- `packages/node-io/test/ac-ti06-false-condition-py.test.ts` — _not named in PLAN ## Files_
- `packages/node-io/test/switched-off-python-fixtures.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/node-io/test/switched-off-python-fixtures.test.ts` — new: the Python TI06 cases with the real Python index, `if`-body removal tracking, the five context tuples
  ```

- `pharn/features/assertions-switched-off-in-place/AC-TESTS.lock.json` — _not named in PLAN ## Files_
- `pharn/features/assertions-switched-off-in-place/AC-TESTS.md` — _not named in PLAN ## Files_
- `pharn/features/assertions-switched-off-in-place/BUILD.md` — _not named in PLAN ## Files_
- `pharn/features/assertions-switched-off-in-place/GRILL.md` — _not named in PLAN ## Files_
- `pharn/features/assertions-switched-off-in-place/GRILL.r1.md` — _not named in PLAN ## Files_
- `pharn/features/assertions-switched-off-in-place/GRILL.r2.md` — _not named in PLAN ## Files_
- `pharn/features/assertions-switched-off-in-place/LOOP.md` — _not named in PLAN ## Files_
- `pharn/features/assertions-switched-off-in-place/PLAN.md` — _not named in PLAN ## Files_
- `pharn/features/assertions-switched-off-in-place/PLAN.r1.md` — _not named in PLAN ## Files_
- `pharn/features/assertions-switched-off-in-place/PLAN.r2.md` — _not named in PLAN ## Files_
- `pharn/features/assertions-switched-off-in-place/REGRESSION.md` — _not named in PLAN ## Files_
- `pharn/features/assertions-switched-off-in-place/SPEC.md` — _not named in PLAN ## Files_
- `pharn/features/assertions-switched-off-in-place/SUPERVISOR.json` — _not named in PLAN ## Files_
- `pharn/features/assertions-switched-off-in-place/VERIFY.md` — _not named in PLAN ## Files_
- `pharn/features/assertions-switched-off-in-place/cost.json` — _not named in PLAN ## Files_
- `pharn/features/assertions-switched-off-in-place/grill-findings.json` — _not named in PLAN ## Files_
- `pharn/features/assertions-switched-off-in-place/grill-findings.r1.json` — _not named in PLAN ## Files_
- `pharn/features/assertions-switched-off-in-place/grill-findings.r2.json` — _not named in PLAN ## Files_
- `pharn/features/assertions-switched-off-in-place/grill-triage.json` — _not named in PLAN ## Files_
- `pharn/features/assertions-switched-off-in-place/grill-triage.r1.json` — _not named in PLAN ## Files_
- `pharn/features/assertions-switched-off-in-place/grill-triage.r2.json` — _not named in PLAN ## Files_
- `pharn/features/assertions-switched-off-in-place/regression-report.json` — _not named in PLAN ## Files_
- `pharn/features/assertions-switched-off-in-place/verify-report.json` — _not named in PLAN ## Files_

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
  AC-1  integration  passed  delivered  packages/core/test/ac-ti06-false-condition-js.test.ts::TI06: an assertion moved under an if whose condition is a literal falsy value (JS/TS) › AC-1: an assertion moved under if (false), if (0), if (null), if (undefined), if (""), if (!true) or if (!1) gives one warn TI06 at the head test line, in mode block and in mode warn
  AC-2  integration  passed  delivered  packages/node-io/test/ac-ti06-false-condition-py.test.ts::TI06: an assertion moved under an if whose condition is a literal falsy value (Python form) › AC-2: in a py test file, an assertion moved under if False:, if 0:, if None: or if "": gives one warn TI06 at the head line of the def, in mode block
  AC-3  integration  passed  delivered  packages/core/test/ac-ti03-ctx-skip-existing.test.ts::TI03: an unconditional skip call on the test callback's first parameter, added to an existing test › AC-3: ctx.skip();, context.skip(); and ctx.skip("flaky on CI"); added at the top of an existing Vitest test body give one warn TI03 at the added line with the in-body skip sentence, in mode block
  AC-4  integration  passed  delivered  packages/core/test/ac-ti03-mocha-this-skip-existing.test.ts::TI03: mocha this.skip() added at the top of an existing test's function body › AC-4: this.skip(); added at the top of an existing mocha test body gives one warn TI03 at that line with the in-body skip sentence, in place of the sentence about a skip the diff cannot place
  AC-5  integration  passed  delivered  packages/core/test/ac-ti03-ctx-skip-new-test.test.ts::TI03: a new test whose first statement is ctx.skip() › AC-5: a new Vitest test whose callback's first statement is ctx.skip(); gives one warn TI03 at that line with the sentence about a skip the diff shows as new, in mode block
  AC-6  integration  passed  delivered  packages/core/test/ac-ti17-shadow-imported.test.ts::TI17: an added local binding that shadows a name the file imports from its test runner › AC-6: an added const expect, let assert, const it, var test or function describe that shadows a name imported from vitest or node:assert gives exactly one warn TI17 at the added line with the shadow sentence, in mode block
  AC-7  integration  passed  delivered  packages/core/test/ac-ti17-shadow-global.test.ts::TI17: an added local binding that shadows a global the file calls as its test runner's › AC-7: a top-level function expect() {} added to a JS test file that calls a global expect( gives exactly one warn TI17 at that line with the shadow sentence, in mode block
  AC-8  integration  passed  delivered  packages/core/test/ac-ti03-exit-js.test.ts::TI03: an exit call added to a test file › AC-8: process.exit(0) added to a test file gives one warn TI03 and one warn TEST_INTEGRITY_TI03 message with verdict warn in mode block and in mode warn, and nothing in mode off
  AC-9  integration  passed  delivered  packages/core/test/ac-ti03-exit-files.test.ts::TI03: exit calls added to a py test file, conftest.py files and test setup files › AC-9: os._exit in a py test file, sys.exit in the root and a nested conftest.py, and process.exit in vitest.setup.ts, jest.setup.js and src/setupTests.ts each give one warn TI03 with the exit sentence, in mode block
  AC-10  unit  passed  delivered  packages/core/test/ac-switched-off-docs.test.ts::the docs name the four switched-off forms, their misses and their known false positives › AC-10: the test-integrity table, LIMITS, THREAT-MODEL residual 15 and the CHANGELOG Unreleased section name the new TI06, TI03 and TI17 forms and every out-of-scope miss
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
Whether the build's red full gate hides a real failure: the build agent's report names 21 timeouts under heavy host load
and none an assertion failure, and the later regress and verify runs measured `no-regressions` and `PASS`. The precision
corpus was not run: it needs a hand rating, so the in-body skip of an existing test ships at `warn` under the SPEC's
"cannot measure" rule.
```

### learned

```text
An earlier run of this intent stopped on a guard test that reads test titles for `if (` followed by `python`; this run's
SPEC and plan carried that rule and the AC tests passed. A policy that sets TI03 to `block` also raises the new exit and
in-body-skip findings, as it does TI03's other warnings; this is documented and pinned in a test.
```

### next_steps

```text
A person reviews the branch. The PR description should say that the precision corpus was not re-run and that the in-body
skip of an existing test ships at `warn`, and should name G3-1: an added `const assert = require("node:assert")` in a
modified CommonJS test file gets a TI17 warning.
```
