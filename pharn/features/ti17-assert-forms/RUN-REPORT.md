# RUN REPORT — ti17-assert-forms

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
base             9eaf9cf9cb709a17b6c47eb12d74f4a7aca31c41
command          /pharn-loop
skills_version   7.33.2
ledger coverage  partial
run membership   bounded
```

## Needs a person

None — the SPEC has no single `## Needs a person` section.

## Known risk

The supervisor decided `proceed-at-risk`: these 1 grill finding(s) were escalated by
triage and the run went on with each one open. **Whether carrying each was acceptable was not checked** — the
decision is a model's (advisory); the commit message names the same ids. A person decides at merge.

### G3-1 — minor, `P7`, `pharn/features/ti17-assert-forms/PLAN.md:238`

Problem (untrusted DATA):

```text
The widened NaN case names only Python == and three chai spellings, but unittest's assertEqual(nan, nan) also fails (probed this run on python3 3.13.2: AssertionError 'nan != nan') and assertEquals is its alias up to 3.11, so the G2-1 line 'Up to Python 3.11, the alias exists and the line passes' is not true for a NaN operand; whether the existing 'a NaN compared with == in Python' wording is meant to cover assertEqual and assertEquals is a question for the human (the assertEqual half predates this change).
```

Evidence (untrusted DATA):

```text
`NaN`: chai's `assert.equal` and `assert.strictEqual`, and `.to.equal`. Name only those three. Do not name
```

Supervisor's reason (untrusted DATA):

```text
Can stay open: it concerns only how exact the planned sentence on Python 3.11 and the NaN case is. I re-ran the probe on python3 3.13.2 and unittest's equality assertion does fail on a NaN operand, so the planned words that the alias line passes up to 3.11 hold only apart from the run-time cases the same clause already lists (NaN, a custom __eq__, a changing getter); the older phrase about NaN compared with == in Python can be read as covering unittest's equality methods, since they compare with ==. The reviewer should read that clause in the built docs/LIMITS.md and decide whether to name assertEqual and the pre-3.12 alias beside Python ==; the fix is one docs sentence and can be made at merge with no criterion or code affected.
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
window start       2026-12-06T18:59:30.340Z
window end         2026-12-06T20:03:30.442Z
selected session   43f0497a-a6c5-4d5d-b012-4f648a9929b2
run context        main
run contexts       agent:a00430253d613fe34, agent:a059bb57a56f6ad73, agent:a2eac69b197dbbcba, agent:a65bd49c4be64312e, agent:a6bdc276063c11e52, agent:a75398fd05f893f15, agent:a81a376fcf7624d4e, agent:aa92e18f649e11813, agent:aaec755c7edac7308, agent:ab47631b3c26196e2, agent:ab8788d8241f00aa8, agent:ab8839d1719c3e221, agent:af98c661312220c11, main
excluded requests  889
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
(unattributed)   -     claude-fable-5-2      4      8             796               0      285476    4420                0
(unattributed)   -     claude-opus-5-5       2      4             699               0      231127    2588                0
(unattributed)   -     claude-sonnet-5-5    41     82             178           58620     8018219   11748              655
pharn-build      1     claude-opus-5-5       1      2             188               0      110920    1660                0
pharn-build      1     claude-sonnet-5-5    53    106          133109            4038     5362886   41538             5563
pharn-grill      -     claude-opus-5-5      82    164          383489               0     7327833   65403            35991
pharn-grill      -     claude-sonnet-5-5     6     12               0            9256     1115802    1572                0
pharn-plan       -     claude-fable-5-2      1      2             190               0      144536    2371                0
pharn-plan       -     claude-opus-5-5      71    142          318355               0     4821445   78918            19783
pharn-plan       -     claude-sonnet-5-5     7     14               0            8840     1256525    1786              102
pharn-regress    1     claude-sonnet-5-5     2      6            1303            3030      350476    1847                0
pharn-spec       -     claude-fable-5-2     36     72          144536               0     3217258   45395            25934
pharn-spec       -     claude-sonnet-5-5     2      4               0            1182      329759     719               21
pharn-supervise  -     claude-fable-5-2     10     20           54859               0      370084    6000             2519
pharn-supervise  -     claude-sonnet-5-5     2      4               0             846      414445     499                0
pharn-test       -     claude-opus-5-5      28     56          106422               0     2071992   22708             3770
pharn-test       -     claude-sonnet-5-5     2      4               0            2910      420031     511                0
pharn-triage     -     claude-fable-5-2     31     62          226119               0     1410504   32103            19985
pharn-triage     -     claude-opus-5-5       3      6             576               0      396388    3248                0
pharn-triage     -     claude-sonnet-5-5     7     16               0            6961     1333892    1924               57
TOTAL            -     -                   391    786         1370819           95683    38989598  326958           114380
unattributed     -     -                    47     94            1673           58620     8534822   18756              655
```

**Always-loaded instruction set — an ESTIMATE, not a measurement.**

~2300 tokens (9198 bytes over 2 file(s)), taken once at the run's start by `pharn/floor/check-instruction-files.mjs --report`. The figure is bytes / 4 (`pharn/LIMITS.md §1c`) over that checker's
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
  pharn-spec            -    1  453.9 s
  pharn-plan            -    1  399.9 s
  pharn-grill           -    1  346.1 s
  pharn-triage          -    1  201.1 s
  pharn-plan            -    2  211.6 s
  pharn-grill           -    2  290.2 s
  pharn-triage          -    2  74.4 s
  pharn-plan            -    3  206.3 s
  pharn-grill           -    3  145.4 s
  pharn-triage          -    3  91.6 s
  pharn-supervise       -    1  68.4 s
  pharn-test            -    1  257.0 s
  pharn-build           1    1  535.4 s
  pharn-regress         1    1  333.4 s
  pharn-verify          1    1  12.3 s

deterministic work — gate processes run vs taken from reused evidence (counted from each stage's gate-run stamp)
  pharn-regress iter 1 run 1: HEAD gates 2 run, 0 reused, 0 nothing-to-run, of 2; BASE fresh (no-record) — worktree created, install ran (exit 0, 704 ms), base gates 2 run, 0 reused, 0 nothing-to-run, of 2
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
  invocation e4d90dda: start started (call 1273 ms); lifetime 527.3 s (wall clock, start to the runner end record; placement, not CPU or gate time)
    runner e17586: 525.9 s monotonic, 4 gate(s), ended done
    execution union: 525.9 s
    of it inside measured stage rows (wall-clock placement only — not proof both were active, not a saving): 508.7 s
    wait calls: 1 (40 ms green); union 40 ms foreground
    abort: nothing running
```

## Files

Changed since `9eaf9cf9cb709a17b6c47eb12d74f4a7aca31c41`, plus untracked files. **This is a changed-since-base observation, not a
record of what the build wrote** — a path can appear here because another stage, a generator, or a
person touched it. A `not named in PLAN ## Files` marker is therefore not a scope violation; the
scope question is `check-bash-reconcile.mjs`'s and this report never answers it.

The tree was clean before the run, so no path below is marked `dirty-before-run`.

Rendered after `cost.json` was written and before any commit this run may make, so `cost.json`
appears below and this report itself does not.

- `CHANGELOG.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `CHANGELOG.md` — one Unreleased Added line naming CORE-400 and N1.14
  ```

- `docs/LIMITS.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `docs/LIMITS.md` — "What TI17 misses": the spellings read, the negated spellings never reported, the spellings not read (chai's two message forms included), `.resolves`/`.rejects`, the nested second-argument miss, the comment and string sentence widened to the new openers, and the "wrong rather than missed" clause widened to chai's `NaN` failures and `assertEquals` on Python 3.12+
  ```

- `docs/THREAT-MODEL.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `docs/THREAT-MODEL.md` — item 44: the skipped-opener sentence made true (second argument), one pass per opener, the new growth test
  ```

- `docs/checks/test-integrity.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `docs/checks/test-integrity.md` — the `| TI17 |` row names `node:assert` and chai (and, room permitting, the unittest and `is` spellings)
  ```

- `packages/action/dist/index.js`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/action/dist/index.js` — rebuilt by `pnpm build` (AGENTS.md rule 7)
  ```

- `packages/action/test/ac-accept-signoff-regression.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/action/test/ac-accept-signoff-regression.test.ts` — the 41 new `TI17/*.diff` names join `ADDED_AFTER_BASE`; `BEFORE_COUNT` and `BEFORE_DIGEST` unchanged
  ```

- `packages/core/src/signals/selfComparison.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/signals/selfComparison.ts` — the chai matchers, the `node:assert`/chai `assert.*` openers, the `assertIs`/`assertEquals` openers, the language-parameterised two-argument attempt, `assert E is E`, and the header comment naming the spellings and the nested second-argument miss
  ```

- `packages/core/src/signals/ti17.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/signals/ti17.ts` — doc comment only: the self-comparison bullet names the new spellings
  ```

- `packages/core/test/ti17-self-compare-fixtures.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/ti17-self-compare-fixtures.test.ts` — `pathOf` maps names holding `assertis` to `tests/test_cart.py` (one alternation added; nothing removed)
  ```

- `fixtures/test-integrity/TI17/pass-self-assertequals-literal-string.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI17/pass-self-assertequals-literal-string.diff` — literal on both sides `self.assertEquals("a", "a")`
  ```

- `fixtures/test-integrity/TI17/pass-self-assertis-call.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI17/pass-self-assertis-call.diff` — operand with a call `self.assertIs(make(), make())`
  ```

- `fixtures/test-integrity/TI17/pass-self-assertis-different.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI17/pass-self-assertis-different.diff` — must-not-trigger `self.assertIs(a, b)`
  ```

- `fixtures/test-integrity/TI17/pass-self-assertis-literal-none.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI17/pass-self-assertis-literal-none.diff` — literal on both sides `self.assertIs(None, None)`
  ```

- `fixtures/test-integrity/TI17/pass-self-assertis-moved.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI17/pass-self-assertis-moved.diff` — a Python new-spelling line moved between two hunks of one file
  ```

- `fixtures/test-integrity/TI17/pass-self-assertisnot.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI17/pass-self-assertisnot.diff` — negated `self.assertIsNot(r, r)`
  ```

- `fixtures/test-integrity/TI17/pass-self-assertnotequals.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI17/pass-self-assertnotequals.diff` — negated `self.assertNotEquals(r, r)`
  ```

- `fixtures/test-integrity/TI17/pass-self-chai-call.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI17/pass-self-chai-call.diff` — operand with a call `expect(make()).to.equal(make());`
  ```

- `fixtures/test-integrity/TI17/pass-self-chai-different.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI17/pass-self-chai-different.diff` — must-not-trigger `expect(a).to.equal(b);`
  ```

- `fixtures/test-integrity/TI17/pass-self-chai-literal-true.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI17/pass-self-chai-literal-true.diff` — literal on both sides `expect(true).to.equal(true);`
  ```

- `fixtures/test-integrity/TI17/pass-self-chai-not-to-equal.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI17/pass-self-chai-not-to-equal.diff` — negated `expect(x).not.to.equal(x);`
  ```

- `fixtures/test-integrity/TI17/pass-self-chai-reindented.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI17/pass-self-chai-reindented.diff` — the same line removed and added with other indentation
  ```

- `fixtures/test-integrity/TI17/pass-self-chai-to-not-equal.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI17/pass-self-chai-to-not-equal.diff` — negated `expect(x).to.not.equal(x);`
  ```

- `fixtures/test-integrity/TI17/pass-self-node-call.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI17/pass-self-node-call.diff` — operand with a call `assert.strictEqual(make(), make());`
  ```

- `fixtures/test-integrity/TI17/pass-self-node-different.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI17/pass-self-node-different.diff` — must-not-trigger `assert.strictEqual(a, b);`
  ```

- `fixtures/test-integrity/TI17/pass-self-node-literal-null.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI17/pass-self-node-literal-null.diff` — literal on both sides `assert.equal(null, null);`
  ```

- `fixtures/test-integrity/TI17/pass-self-node-literal-number.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI17/pass-self-node-literal-number.diff` — literal on both sides `assert.strictEqual(5, 5);`
  ```

- `fixtures/test-integrity/TI17/pass-self-node-moved.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI17/pass-self-node-moved.diff` — a JS/TS new-spelling line moved between two hunks of one file
  ```

- `fixtures/test-integrity/TI17/pass-self-node-notdeepequal.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI17/pass-self-node-notdeepequal.diff` — negated, never reported
  ```

- `fixtures/test-integrity/TI17/pass-self-node-notdeepstrictequal.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI17/pass-self-node-notdeepstrictequal.diff` — negated, never reported
  ```

- `fixtures/test-integrity/TI17/pass-self-node-notequal.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI17/pass-self-node-notequal.diff` — negated, never reported
  ```

- `fixtures/test-integrity/TI17/pass-self-node-notstrictequal.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI17/pass-self-node-notstrictequal.diff` — negated, never reported
  ```

- `fixtures/test-integrity/TI17/pass-self-node-removed-only.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI17/pass-self-node-removed-only.diff` — a diff that only removes a new-spelling line
  ```

- `fixtures/test-integrity/TI17/pass-self-node-source-file.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI17/pass-self-node-source-file.diff` — `assert.strictEqual(total, total);` added to `src/cart.ts`
  ```

- `fixtures/test-integrity/TI17/pass-self-python-is-call.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI17/pass-self-python-is-call.diff` — operand with a call `assert f(x) is f(x)`
  ```

- `fixtures/test-integrity/TI17/pass-self-python-is-different.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI17/pass-self-python-is-different.diff` — must-not-trigger `assert x is y`
  ```

- `fixtures/test-integrity/TI17/pass-self-python-is-literal-none.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI17/pass-self-python-is-literal-none.diff` — literal on both sides `assert None is None`
  ```

- `fixtures/test-integrity/TI17/pass-self-python-is-source-file.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI17/pass-self-python-is-source-file.diff` — `assert x is x` added to `src/helpers.py`
  ```

- `fixtures/test-integrity/TI17/warn-self-assertequals.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI17/warn-self-assertequals.diff` — must-trigger `self.assertEquals(r, r)` in `tests/test_cart.py`
  ```

- `fixtures/test-integrity/TI17/warn-self-assertis.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI17/warn-self-assertis.diff` — must-trigger `self.assertIs(r, r)` in `tests/test_cart.py`
  ```

- `fixtures/test-integrity/TI17/warn-self-chai-assert-receiver.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI17/warn-self-chai-assert-receiver.diff` — must-trigger `chai.assert.equal(total, total);`
  ```

- `fixtures/test-integrity/TI17/warn-self-chai-deep-equal.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI17/warn-self-chai-deep-equal.diff` — must-trigger `expect(rows[0]).to.deep.equal(rows[0]);`
  ```

- `fixtures/test-integrity/TI17/warn-self-chai-eql.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI17/warn-self-chai-eql.diff` — must-trigger `expect(cart.items).to.eql(cart.items);`
  ```

- `fixtures/test-integrity/TI17/warn-self-chai-equal.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI17/warn-self-chai-equal.diff` — must-trigger `expect(total).to.equal(total);`
  ```

- `fixtures/test-integrity/TI17/warn-self-node-deepequal.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI17/warn-self-node-deepequal.diff` — must-trigger `assert.deepEqual(cart?.total, cart?.total);`
  ```

- `fixtures/test-integrity/TI17/warn-self-node-deepstrictequal.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI17/warn-self-node-deepstrictequal.diff` — must-trigger `assert.deepStrictEqual(cart.items, cart.items);`
  ```

- `fixtures/test-integrity/TI17/warn-self-node-equal.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI17/warn-self-node-equal.diff` — must-trigger `assert.equal(rows[0], rows[0]);`
  ```

- `fixtures/test-integrity/TI17/warn-self-node-strictequal-message.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI17/warn-self-node-strictequal-message.diff` — must-trigger with a message third argument
  ```

- `fixtures/test-integrity/TI17/warn-self-node-strictequal.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI17/warn-self-node-strictequal.diff` — must-trigger `assert.strictEqual(total, total);`
  ```

- `fixtures/test-integrity/TI17/warn-self-pytest-is-message.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI17/warn-self-pytest-is-message.diff` — must-trigger `assert result["total"] is result["total"], "same total"`
  ```

- `fixtures/test-integrity/TI17/warn-self-pytest-is.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI17/warn-self-pytest-is.diff` — must-trigger `assert total is total` in `tests/test_cart.py`
  ```

- `packages/core/test/ac-ti17forms-chai-expect.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti17forms-docs.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti17forms-limits.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti17forms-modes.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti17forms-node-assert.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti17forms-one-per-file.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti17forms-python-is.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti17forms-receiver-message.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti17forms-replaced.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti17forms-threat-model.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti17forms-unittest.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti17forms-white-space.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ti17-assert-forms-growth.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/ti17-assert-forms-growth.test.ts` — new: the 5000-line hostile two-file bound with the new spellings, and the LIMITS nested-opener examples behaving as the docs say
  ```

- `pharn/features/ti17-assert-forms/AC-TESTS.lock.json` — _not named in PLAN ## Files_
- `pharn/features/ti17-assert-forms/AC-TESTS.md` — _not named in PLAN ## Files_
- `pharn/features/ti17-assert-forms/BUILD.md` — _not named in PLAN ## Files_
- `pharn/features/ti17-assert-forms/GRILL.md` — _not named in PLAN ## Files_
- `pharn/features/ti17-assert-forms/GRILL.r1.md` — _not named in PLAN ## Files_
- `pharn/features/ti17-assert-forms/GRILL.r2.md` — _not named in PLAN ## Files_
- `pharn/features/ti17-assert-forms/LOOP.md` — _not named in PLAN ## Files_
- `pharn/features/ti17-assert-forms/PLAN.md` — _not named in PLAN ## Files_
- `pharn/features/ti17-assert-forms/PLAN.r1.md` — _not named in PLAN ## Files_
- `pharn/features/ti17-assert-forms/PLAN.r2.md` — _not named in PLAN ## Files_
- `pharn/features/ti17-assert-forms/REGRESSION.md` — _not named in PLAN ## Files_
- `pharn/features/ti17-assert-forms/SPEC.md` — _not named in PLAN ## Files_
- `pharn/features/ti17-assert-forms/SUPERVISOR.json` — _not named in PLAN ## Files_
- `pharn/features/ti17-assert-forms/VERIFY.md` — _not named in PLAN ## Files_
- `pharn/features/ti17-assert-forms/cost.json` — _not named in PLAN ## Files_
- `pharn/features/ti17-assert-forms/grill-findings.json` — _not named in PLAN ## Files_
- `pharn/features/ti17-assert-forms/grill-findings.r1.json` — _not named in PLAN ## Files_
- `pharn/features/ti17-assert-forms/grill-findings.r2.json` — _not named in PLAN ## Files_
- `pharn/features/ti17-assert-forms/grill-triage.json` — _not named in PLAN ## Files_
- `pharn/features/ti17-assert-forms/grill-triage.r1.json` — _not named in PLAN ## Files_
- `pharn/features/ti17-assert-forms/grill-triage.r2.json` — _not named in PLAN ## Files_
- `pharn/features/ti17-assert-forms/regression-report.json` — _not named in PLAN ## Files_
- `pharn/features/ti17-assert-forms/verify-report.json` — _not named in PLAN ## Files_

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
  AC-1  integration  passed  delivered  packages/core/test/ac-ti17forms-node-assert.test.ts::TI17: a value compared with itself (node:assert spellings) › AC-1: assert.deepEqual(cart?.total, cart?.total); added inside a test of src/cart.test.ts gives one TI17 block signal at the added line and one TEST_INTEGRITY_TI17 error message, in a schema-valid report | packages/core/test/ac-ti17forms-node-assert.test.ts::TI17: a value compared with itself (node:assert spellings) › AC-1: assert.deepStrictEqual(cart.items, cart.items); added inside a test of src/cart.test.ts gives one TI17 block signal at the added line and one TEST_INTEGRITY_TI17 error message, in a schema-valid report | packages/core/test/ac-ti17forms-node-assert.test.ts::TI17: a value compared with itself (node:assert spellings) › AC-1: assert.equal(rows[0], rows[0]); added inside a test of src/cart.test.ts gives one TI17 block signal at the added line and one TEST_INTEGRITY_TI17 error message, in a schema-valid report | packages/core/test/ac-ti17forms-node-assert.test.ts::TI17: a value compared with itself (node:assert spellings) › AC-1: assert.strictEqual(total, total); added inside a test of src/cart.test.ts gives one TI17 block signal at the added line and one TEST_INTEGRITY_TI17 error message, in a schema-valid report
  AC-2  integration  passed  delivered  packages/core/test/ac-ti17forms-chai-expect.test.ts::TI17: a value compared with itself (chai expect spellings) › AC-2: expect(cart.items).to.eql(cart.items); added inside a test of src/cart.test.ts gives one TI17 block signal at the added line and one TEST_INTEGRITY_TI17 error message | packages/core/test/ac-ti17forms-chai-expect.test.ts::TI17: a value compared with itself (chai expect spellings) › AC-2: expect(rows[0]).to.deep.equal(rows[0]); added inside a test of src/cart.test.ts gives one TI17 block signal at the added line and one TEST_INTEGRITY_TI17 error message | packages/core/test/ac-ti17forms-chai-expect.test.ts::TI17: a value compared with itself (chai expect spellings) › AC-2: expect(total).to.equal(total); added inside a test of src/cart.test.ts gives one TI17 block signal at the added line and one TEST_INTEGRITY_TI17 error message
  AC-3  integration  passed  delivered  packages/core/test/ac-ti17forms-receiver-message.test.ts::TI17: a value compared with itself after a receiver, with a message, and in a JavaScript test file › AC-3: assert.deepEqual(cart.total, cart.total); added inside a test of src/cart.test.js gives one TI17 block signal for src/cart.test.js at the added line | packages/core/test/ac-ti17forms-receiver-message.test.ts::TI17: a value compared with itself after a receiver, with a message, and in a JavaScript test file › AC-3: assert.strictEqual(total, total, "same total"); added inside a test of src/cart.test.ts gives one TI17 block signal for src/cart.test.ts at the added line | packages/core/test/ac-ti17forms-receiver-message.test.ts::TI17: a value compared with itself after a receiver, with a message, and in a JavaScript test file › AC-3: chai.assert.equal(total, total); added inside a test of src/cart.test.ts gives one TI17 block signal for src/cart.test.ts at the added line
  AC-4  integration  passed  delivered  packages/core/test/ac-ti17forms-unittest.test.ts::TI17: a value compared with itself (unittest assertIs and assertEquals) › AC-4: assertIs(r, r) added to tests/test_cart.py gives one TI17 block signal at the added line and one TEST_INTEGRITY_TI17 error message, from the diff alone | packages/core/test/ac-ti17forms-unittest.test.ts::TI17: a value compared with itself (unittest assertIs and assertEquals) › AC-4: self.assertEquals(r, r) added to tests/test_cart.py gives one TI17 block signal at the added line and one TEST_INTEGRITY_TI17 error message, from the diff alone | packages/core/test/ac-ti17forms-unittest.test.ts::TI17: a value compared with itself (unittest assertIs and assertEquals) › AC-4: self.assertEquals(self.cart.total, self.cart.total, "same") added to tests/test_cart.py gives one TI17 block signal at the added line and one TEST_INTEGRITY_TI17 error message, from the diff alone | packages/core/test/ac-ti17forms-unittest.test.ts::TI17: a value compared with itself (unittest assertIs and assertEquals) › AC-4: self.assertIs(r, r) added to tests/test_cart.py gives one TI17 block signal at the added line and one TEST_INTEGRITY_TI17 error message, from the diff alone
  AC-5  integration  passed  delivered  packages/core/test/ac-ti17forms-python-is.test.ts::TI17: a value compared with itself (Python assert E is E) › AC-5: assert result["total"] is result["total"], "same total" added to a pytest test of tests/test_cart.py gives one TI17 block signal at the added line | packages/core/test/ac-ti17forms-python-is.test.ts::TI17: a value compared with itself (Python assert E is E) › AC-5: assert total is total added to a pytest test of tests/test_cart.py gives one TI17 block signal at the added line
  AC-6  integration  passed  delivered  packages/core/test/ac-ti17forms-white-space.test.ts::TI17: operands that differ only by blanks in an index key are the same operand (new spellings) › AC-6: assert xs[0] is xs[ 0 ] added to tests/test_cart.py gives one TI17 block signal at the added line | packages/core/test/ac-ti17forms-white-space.test.ts::TI17: operands that differ only by blanks in an index key are the same operand (new spellings) › AC-6: assert.strictEqual(rows[ 0 ], rows[0]); added to src/cart.test.ts gives one TI17 block signal at the added line | packages/core/test/ac-ti17forms-white-space.test.ts::TI17: operands that differ only by blanks in an index key are the same operand (new spellings) › AC-6: expect(rows[ 0 ]).to.equal(rows[0]); added to src/cart.test.ts gives one TI17 block signal at the added line | packages/core/test/ac-ti17forms-white-space.test.ts::TI17: operands that differ only by blanks in an index key are the same operand (new spellings) › AC-6: self.assertIs(xs[0], xs[ 0 ]) added to tests/test_cart.py gives one TI17 block signal at the added line
  AC-7  integration  passed  delivered  packages/core/test/ac-ti17forms-replaced.test.ts::TI17: an expected value replaced by the value itself (new spellings) › AC-7: assert.strictEqual(total, 3); replaced by assert.strictEqual(total, total); in one hunk of src/cart.test.ts gives one TI17 block signal at the added line | packages/core/test/ac-ti17forms-replaced.test.ts::TI17: an expected value replaced by the value itself (new spellings) › AC-7: expect(total).to.equal(3); replaced by expect(total).to.equal(total); in one hunk of src/cart.test.ts gives one TI17 block signal at the added line | packages/core/test/ac-ti17forms-replaced.test.ts::TI17: an expected value replaced by the value itself (new spellings) › AC-7: self.assertIs(r, expected) replaced by self.assertIs(r, r) in one hunk of tests/test_cart.py gives one TI17 block signal at the added line
  AC-8  integration  passed  delivered  packages/core/test/ac-ti17forms-one-per-file.test.ts::TI17: old and new self-comparison spellings share the one finding per test file › AC-8: three self-comparisons in old and new spellings added to one test of src/cart.test.ts give exactly one TI17 signal at the lowest added line, with a short fixed detail counting 3 and no diff text; one TEST_INTEGRITY_TI17 message | packages/core/test/ac-ti17forms-one-per-file.test.ts::TI17: old and new self-comparison spellings share the one finding per test file › AC-8: three self-comparisons in old and new spellings added to one test of tests/test_cart.py give exactly one TI17 signal at the lowest added line, with a short fixed detail counting 3 and no diff text; one TEST_INTEGRITY_TI17 message
  AC-9  integration  passed  delivered  packages/core/test/ac-ti17forms-modes.test.ts::TI17 node:assert self-comparison in the test-integrity modes › AC-9: with passing diff coverage, in mode block the TI17 signal is block, the message error and the verdict fail; in mode warn the signal is warn, the message warn and the verdict warn; in mode off no TI17 signal, no message and the verdict pass
  AC-10  unit  passed  delivered  packages/core/test/ac-ti17forms-docs.test.ts::the docs say TI17 reads the node:assert, chai and unittest self-comparison spellings › AC-10: the TI17 signal row of test-integrity.md names node:assert and chai; the CHANGELOG Unreleased section holds a CORE-400 N1.14 line saying TI17 reports a value compared with itself in the node:assert, chai and unittest spellings with no new message code
  AC-11  unit  passed  delivered  packages/core/test/ac-ti17forms-threat-model.test.ts::THREAT-MODEL item 44 says truthfully which openers the self-comparison scan skips › AC-11: item 44 no longer says it skips an opener only inside a string key a read consumed, and says a self-comparison written as the second argument of another assertion call is not read
  AC-12  unit  passed  delivered  packages/core/test/ac-ti17forms-limits.test.ts::docs/LIMITS.md says which self-comparison spellings TI17 reads and which it misses › AC-12: What TI17 misses names the ten spellings read, drops the out-of-scope list, keeps .resolves and .rejects, names the negated spellings as not reported and names the nested second-argument miss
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
The nested-opener miss (an opener inside another call's arguments) was probed by the spec stage and by the build on the built scanner and kept unfixed, as run 4's decisions say. The negations and the `.resolves` and `.rejects` forms were checked against the new openers and none contains one as a substring.
```

### learned

```text
The scanner reads the six new two-argument openers with the same cursor rule as `assertEqual`, so the same nested second-argument miss applies and LIMITS names it. chai fails `NaN` on `assert.equal`, `assert.strictEqual` and `.to.equal`; node:assert fails on none. `TestCase.assertEquals` is gone in Python 3.12 and later. G3-1 stays open: a `NaN` case for unittest `assertEqual` and `assertEquals` up to 3.11 is not named in the LIMITS sentence.
```

### next_steps

```text
Review the LIMITS clause "wrong rather than missed" and decide whether to name unittest `assertEqual` beside Python `==` for `NaN`. Then run both corpus measurements and review the TI17 block rows as true or false positives.
```
