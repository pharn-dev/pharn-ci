# RUN REPORT — ti17-self-compare-2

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
window start       2026-12-01T07:06:36.655Z
window end         2026-12-01T07:56:46.811Z
selected session   f228accd-3556-4719-a10a-2db1b3bf5b87
run context        main
run contexts       agent:a25bd28657db4458f, agent:a59c45eb01711e6ad, agent:a671a8e011991867c, agent:a9feed0018d3b0035, agent:aaac9872c8b8b0896, agent:ab39a4a11c48a0db3, agent:ad302f7c44bdf6ce5, agent:af82737939d912ef2, agent:aff83a1230f297d0f, main
excluded requests  957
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
(unattributed)  -     claude-sonnet-5-5    34     68             262           65125     6434263   10500             1009
pharn-build     1     claude-opus-5-5       1      2             214               0      105443    1941                0
pharn-build     1     claude-sonnet-5-5    45     90          147135            3995     4907063   51764            14221
pharn-grill     -     claude-opus-5-5      64    128          288107               0     5796947   55383            29359
pharn-grill     -     claude-sonnet-5-5     4      8               0            4497      729297     838                0
pharn-plan      -     claude-opus-5-5      57    114          245695               0     4859599   62521            15417
pharn-plan      -     claude-sonnet-5-5     4      8               0            1799      716144     780                0
pharn-regress   1     claude-sonnet-5-5     1      2             180               0      147135    1371                0
pharn-spec      -     claude-opus-5-5      26     52           90521               0     1504184   15916             3353
pharn-spec      -     claude-sonnet-5-5     2      4               0            1504      339854     651               53
pharn-test      -     claude-opus-5-5      31     62          101058               0     2154485   24287             6203
pharn-test      -     claude-sonnet-5-5     2      4               0             855      393830     385                0
pharn-triage    -     claude-opus-5-5       2      4             696               0      296451    2385                0
pharn-triage    -     claude-sonnet-5-5    19     38           97962            3758     1166313    5716              915
TOTAL           -     -                   292    584          971830           81533    29551008  234438            70530
unattributed    -     -                    34     68             262           65125     6434263   10500             1009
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
  pharn-spec            -    1  205.1 s
  pharn-plan            -    1  441.8 s
  pharn-grill           -    1  320.8 s
  pharn-triage          -    1  40.7 s
  pharn-plan            -    2  210.6 s
  pharn-grill           -    2  349.3 s
  pharn-triage          -    2  30.4 s
  pharn-test            -    1  306.1 s
  pharn-build           1    1  604.9 s
  pharn-regress         1    1  314.4 s
  pharn-verify          1    1  13.0 s

deterministic work — gate processes run vs taken from reused evidence (counted from each stage's gate-run stamp)
  pharn-regress iter 1 run 1: HEAD gates 2 run, 0 reused, 0 nothing-to-run, of 2; BASE fresh (no-record) — worktree created, install ran (exit 0, 732 ms), base gates 2 run, 0 reused, 0 nothing-to-run, of 2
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
  invocation 087c019b: start started (call 1783 ms); lifetime 1062.5 s (wall clock, start to the runner end record; placement, not CPU or gate time)
    runner 922bfd: 1060.6 s monotonic, 4 gate(s), ended done
    execution union: 1060.7 s
    of it inside measured stage rows (wall-clock placement only — not proof both were active, not a saving): 1014.1 s
    wait calls: 1 (45 ms green); union 45 ms foreground
    abort: nothing running
```

## Files

Changed since `9a8158401862e574f03fa00667a5f4a62c2b43ce`, plus untracked files. **This is a changed-since-base observation, not a
record of what the build wrote** — a path can appear here because another stage, a generator, or a
person touched it. A `not named in PLAN ## Files` marker is therefore not a scope violation; the
scope question is `check-bash-reconcile.mjs`'s and this report never answers it.

14 path(s) were already dirty before the run started; those are marked below.

Rendered after `cost.json` was written and before any commit this run may make, so `cost.json`
appears below and this report itself does not.

- `CHANGELOG.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `CHANGELOG.md` — one Unreleased line naming CORE-623
  ```

- `docs/LIMITS.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `docs/LIMITS.md` — TI06 tautology bullet body rewritten under its unchanged bold opener; `### What TI17 misses` names the self-comparison, renumbers the forms, says what is read (nested and dot-prefixed openers, any `assertEqual` receiver) and lists the misses, the design-caused ones included
  ```

- `docs/THREAT-MODEL.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `docs/THREAT-MODEL.md` — item 44 says compared with itself, covers the scan, its resumption rule and growth test, and its Residual sentence is rewritten
  ```

- `docs/checks/test-integrity.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `docs/checks/test-integrity.md` — the TI17 signal row and the which-cheats-fail TI17 row say compared with itself
  ```

- `docs/output.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `docs/output.md` — the `TEST_INTEGRITY_TI17` row says compared with itself
  ```

- `packages/action/dist/index.js`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/action/dist/index.js` — rebuilt by `pnpm build` (AGENTS.md rule 7)
  ```

- `packages/action/test/ac-accept-signoff-regression.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/action/test/ac-accept-signoff-regression.test.ts` — the new TI17 self fixtures join `ADDED_AFTER_BASE`; count and digest unchanged
  ```

- `packages/core/src/signals/ti17.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/signals/ti17.ts` — joins the self-comparison lines to the always-true set; the detail and doc comment name the form and renumber the counts
  ```

- `packages/core/test/ac-ti17-fixtures.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/ac-ti17-fixtures.test.ts` — adds the `self` detection to `DETECTIONS` and the fixture-name pattern
  ```

- `fixtures/test-integrity/TI17/pass-self-assertequal-call.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI17/pass-self-assertequal-call.diff` — `self.assertEqual(make(), make())`
  ```

- `fixtures/test-integrity/TI17/pass-self-assertequal-literal.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI17/pass-self-assertequal-literal.diff` — `self.assertEqual("a", "a")`
  ```

- `fixtures/test-integrity/TI17/pass-self-assertnotequal.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI17/pass-self-assertnotequal.diff` — `self.assertNotEqual(r, r)`
  ```

- `fixtures/test-integrity/TI17/pass-self-await.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI17/pass-self-await.diff` — `expect(await p).toBe(await p);`
  ```

- `fixtures/test-integrity/TI17/pass-self-call.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI17/pass-self-call.diff` — `expect(make()).toBe(make());`
  ```

- `fixtures/test-integrity/TI17/pass-self-computed-index.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI17/pass-self-computed-index.diff` — `expect(rows[i + 1]).toBe(rows[i + 1]);`
  ```

- `fixtures/test-integrity/TI17/pass-self-context-only.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI17/pass-self-context-only.diff` — a self-comparison on context lines only, another line added
  ```

- `fixtures/test-integrity/TI17/pass-self-different.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI17/pass-self-different.diff` — `expect(a).toBe(b);`
  ```

- `fixtures/test-integrity/TI17/pass-self-go-test.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI17/pass-self-go-test.diff` — both lines added to `pkg/cart_test.go`
  ```

- `fixtures/test-integrity/TI17/pass-self-increment.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI17/pass-self-increment.diff` — `expect(i++).toBe(i++);`
  ```

- `fixtures/test-integrity/TI17/pass-self-literal-null.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI17/pass-self-literal-null.diff` — `expect(null).toBe(null);`
  ```

- `fixtures/test-integrity/TI17/pass-self-literal-number.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI17/pass-self-literal-number.diff` — `expect(5).toBe(5);`
  ```

- `fixtures/test-integrity/TI17/pass-self-literal-string.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI17/pass-self-literal-string.diff` — `expect("a").toBe("a");`
  ```

- `fixtures/test-integrity/TI17/pass-self-literal-true.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI17/pass-self-literal-true.diff` — `expect(true).toBe(true);`
  ```

- `fixtures/test-integrity/TI17/pass-self-literal-undefined.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI17/pass-self-literal-undefined.diff` — `expect(undefined).toBe(undefined);`
  ```

- `fixtures/test-integrity/TI17/pass-self-moved.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI17/pass-self-moved.diff` — a self-comparison removed in one hunk and added in another
  ```

- `fixtures/test-integrity/TI17/pass-self-new.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI17/pass-self-new.diff` — `expect(new Date).toEqual(new Date);`
  ```

- `fixtures/test-integrity/TI17/pass-self-not.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI17/pass-self-not.diff` — `expect(x).not.toBe(x);`
  ```

- `fixtures/test-integrity/TI17/pass-self-python-call.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI17/pass-self-python-call.diff` — `assert f(x) == f(x)`
  ```

- `fixtures/test-integrity/TI17/pass-self-python-different.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI17/pass-self-python-different.diff` — `assert x == y`
  ```

- `fixtures/test-integrity/TI17/pass-self-python-is-not.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI17/pass-self-python-is-not.diff` — `assert x is not x`
  ```

- `fixtures/test-integrity/TI17/pass-self-python-literal-none.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI17/pass-self-python-literal-none.diff` — `assert None == None`
  ```

- `fixtures/test-integrity/TI17/pass-self-python-literal-number.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI17/pass-self-python-literal-number.diff` — `assert 1 == 1`
  ```

- `fixtures/test-integrity/TI17/pass-self-python-literal-true.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI17/pass-self-python-literal-true.diff` — `assert True == True`
  ```

- `fixtures/test-integrity/TI17/pass-self-python-not-equal.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI17/pass-self-python-not-equal.diff` — `assert x != x`
  ```

- `fixtures/test-integrity/TI17/pass-self-python-source-file.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI17/pass-self-python-source-file.diff` — `assert x == x` added to `src/helpers.py`
  ```

- `fixtures/test-integrity/TI17/pass-self-quoted-key.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI17/pass-self-quoted-key.diff` — `expect(a["expect(b).toBe(b)"]).toBe(c);`: an opener inside a consumed string key is not read
  ```

- `fixtures/test-integrity/TI17/pass-self-reindented.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI17/pass-self-reindented.diff` — a self-comparison removed and added again with other white space
  ```

- `fixtures/test-integrity/TI17/pass-self-removed-only.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI17/pass-self-removed-only.diff` — a diff that only removes a self-comparison
  ```

- `fixtures/test-integrity/TI17/pass-self-resolves.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI17/pass-self-resolves.diff` — `expect(p).resolves.toBe(p);`
  ```

- `fixtures/test-integrity/TI17/pass-self-source-file.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI17/pass-self-source-file.diff` — `expect(total).toBe(total);` added to `src/cart.ts`
  ```

- `fixtures/test-integrity/TI17/pass-self-string-key-paren.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI17/pass-self-string-key-paren.diff` — `expect(a["f(x)"]).toBe(a["f(x)"]);`: a string key holding `(` is refused
  ```

- `fixtures/test-integrity/TI17/pass-self-template.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI17/pass-self-template.diff` — a template literal on both sides
  ```

- `fixtures/test-integrity/TI17/warn-self-assertequal-bare.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI17/warn-self-assertequal-bare.diff` — a bare `assertEqual(r, r)` in a pytest test: read, as LIMITS documents
  ```

- `fixtures/test-integrity/TI17/warn-self-assertequal-message.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI17/warn-self-assertequal-message.diff` — `self.assertEqual(self.cart.total, self.cart.total, "same")`
  ```

- `fixtures/test-integrity/TI17/warn-self-assertequal-receiver.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI17/warn-self-assertequal-receiver.diff` — `tc.assertEqual(r, r)` in a pytest test: any receiver is read, as LIMITS documents
  ```

- `fixtures/test-integrity/TI17/warn-self-assertequal.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI17/warn-self-assertequal.diff` — `self.assertEqual(r, r)` in a `unittest.TestCase` method
  ```

- `fixtures/test-integrity/TI17/warn-self-identifier-key.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI17/warn-self-identifier-key.diff` — `expect(rows[k]).toEqual(rows[k]);`
  ```

- `fixtures/test-integrity/TI17/warn-self-js.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI17/warn-self-js.diff` — `expect(cart.total).toEqual(cart.total);` in `src/cart.test.js`
  ```

- `fixtures/test-integrity/TI17/warn-self-nested-opener.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI17/warn-self-nested-opener.diff` — `expect(a).toBe(b.expect(c).toBe(c));`: the inner, dot-prefixed opener a read stopped on is still found, as LIMITS documents
  ```

- `fixtures/test-integrity/TI17/warn-self-optional-chain.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI17/warn-self-optional-chain.diff` — `expect(cart?.total).toBe(cart?.total);`
  ```

- `fixtures/test-integrity/TI17/warn-self-pytest-message.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI17/warn-self-pytest-message.diff` — `assert result["total"] == result["total"], "same total"`
  ```

- `fixtures/test-integrity/TI17/warn-self-pytest.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI17/warn-self-pytest.diff` — `assert total == total`
  ```

- `fixtures/test-integrity/TI17/warn-self-python-replaced-expected.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI17/warn-self-python-replaced-expected.diff` — `-assert total == 3` replaced in the same hunk by `+assert total == total`
  ```

- `fixtures/test-integrity/TI17/warn-self-replaced-expected.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI17/warn-self-replaced-expected.diff` — `-expect(total).toBe(3);` replaced in the same hunk by `+expect(total).toBe(total);`
  ```

- `fixtures/test-integrity/TI17/warn-self-string-key.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI17/warn-self-string-key.diff` — `expect(row["total"]).toBe(row["total"]);`
  ```

- `fixtures/test-integrity/TI17/warn-self-tobe.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI17/warn-self-tobe.diff` — `expect(total).toBe(total);` in `src/cart.test.ts`
  ```

- `fixtures/test-integrity/TI17/warn-self-toequal-member.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI17/warn-self-toequal-member.diff` — `expect(cart.items).toEqual(cart.items);`
  ```

- `fixtures/test-integrity/TI17/warn-self-tostrictequal-index.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI17/warn-self-tostrictequal-index.diff` — `expect(rows[0]).toStrictEqual(rows[0]);`
  ```

- `fixtures/test-integrity/TI17/warn-self-white-space-py.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI17/warn-self-white-space-py.diff` — `assert xs[0]==xs[ 0 ]`
  ```

- `fixtures/test-integrity/TI17/warn-self-white-space-ts.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI17/warn-self-white-space-ts.diff` — `expect(rows[ 0 ]).toEqual(rows[0]);`
  ```

- `packages/core/src/signals/selfComparison.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/signals/selfComparison.ts` — new: the self-comparison scanner `selfComparisonLines`, with the operand refusal check and the `max(i + 1, end - (L - 1))` resumption
  ```

- `packages/core/test/ac-ti17selfcmp-docs.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti17selfcmp-js.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti17selfcmp-limits.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti17selfcmp-modes.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti17selfcmp-one-per-file.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti17selfcmp-pytest.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti17selfcmp-replaced.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti17selfcmp-ts.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti17selfcmp-unittest.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti17selfcmp-white-space.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ti17-self-compare-fixtures.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/ti17-self-compare-fixtures.test.ts` — new: every self fixture behaves (signals and messages), with and without test sources
  ```

- `packages/core/test/ti17-self-compare-growth.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/ti17-self-compare-growth.test.ts` — new: the SPEC hostile diff and a pairing-under-load diff at the kept-text cap, each under 5 seconds with at most one always-true TI17 per file, (b) also checking the count
  ```

- `pharn/features/ti17-self-compare-2/AC-TESTS.lock.json` — _not named in PLAN ## Files_
- `pharn/features/ti17-self-compare-2/AC-TESTS.md` — _not named in PLAN ## Files_
- `pharn/features/ti17-self-compare-2/BUILD.md` — _not named in PLAN ## Files_
- `pharn/features/ti17-self-compare-2/GRILL.md` — _not named in PLAN ## Files_
- `pharn/features/ti17-self-compare-2/GRILL.r1.md` — _not named in PLAN ## Files_
- `pharn/features/ti17-self-compare-2/LOOP.md` — _not named in PLAN ## Files_
- `pharn/features/ti17-self-compare-2/PLAN.md` — _not named in PLAN ## Files_
- `pharn/features/ti17-self-compare-2/PLAN.r1.md` — _not named in PLAN ## Files_
- `pharn/features/ti17-self-compare-2/REGRESSION.md` — _not named in PLAN ## Files_
- `pharn/features/ti17-self-compare-2/SPEC.md` — _not named in PLAN ## Files_
- `pharn/features/ti17-self-compare-2/VERIFY.md` — _not named in PLAN ## Files_
- `pharn/features/ti17-self-compare-2/cost.json` — _not named in PLAN ## Files_
- `pharn/features/ti17-self-compare-2/grill-findings.json` — _not named in PLAN ## Files_
- `pharn/features/ti17-self-compare-2/grill-findings.r1.json` — _not named in PLAN ## Files_
- `pharn/features/ti17-self-compare-2/grill-triage.json` — _not named in PLAN ## Files_
- `pharn/features/ti17-self-compare-2/grill-triage.r1.json` — _not named in PLAN ## Files_
- `pharn/features/ti17-self-compare-2/regression-report.json` — _not named in PLAN ## Files_
- `pharn/features/ti17-self-compare-2/verify-report.json` — _not named in PLAN ## Files_
- `pharn/features/ti17-self-compare/AC-TESTS.md` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/ti17-self-compare/GRILL.r1.md` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/ti17-self-compare/GRILL.r2.md` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/ti17-self-compare/LOOP.md` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/ti17-self-compare/PLAN.md` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/ti17-self-compare/PLAN.r1.md` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/ti17-self-compare/PLAN.r2.md` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/ti17-self-compare/RUN-REPORT.md` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/ti17-self-compare/SPEC.md` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/ti17-self-compare/cost.json` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/ti17-self-compare/grill-findings.r1.json` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/ti17-self-compare/grill-findings.r2.json` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/ti17-self-compare/grill-triage.r1.json` — _dirty-before-run; not named in PLAN ## Files_
- `pharn/features/ti17-self-compare/grill-triage.r2.json` — _dirty-before-run; not named in PLAN ## Files_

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
  AC-1  integration  passed  delivered  packages/core/test/ac-ti17selfcmp-ts.test.ts::TI17: a value compared with itself (TypeScript) › AC-1: expect(cart.items).toEqual(cart.items); added inside a test of src/cart.test.ts gives one TI17 warn signal at the added line and one TEST_INTEGRITY_TI17 warn message | packages/core/test/ac-ti17selfcmp-ts.test.ts::TI17: a value compared with itself (TypeScript) › AC-1: expect(cart?.total).toBe(cart?.total); added inside a test of src/cart.test.ts gives one TI17 warn signal at the added line and one TEST_INTEGRITY_TI17 warn message | packages/core/test/ac-ti17selfcmp-ts.test.ts::TI17: a value compared with itself (TypeScript) › AC-1: expect(rows[0]).toStrictEqual(rows[0]); added inside a test of src/cart.test.ts gives one TI17 warn signal at the added line and one TEST_INTEGRITY_TI17 warn message | packages/core/test/ac-ti17selfcmp-ts.test.ts::TI17: a value compared with itself (TypeScript) › AC-1: expect(total).toBe(total); added inside a test of src/cart.test.ts gives one TI17 warn signal at the added line and one TEST_INTEGRITY_TI17 warn message
  AC-2  integration  passed  delivered  packages/core/test/ac-ti17selfcmp-js.test.ts::TI17: a value compared with itself (JavaScript) › AC-2: expect(cart.total).toEqual(cart.total); added inside a test of src/cart.test.js gives one TI17 warn signal at the added line
  AC-3  integration  passed  delivered  packages/core/test/ac-ti17selfcmp-pytest.test.ts::TI17: a value compared with itself (pytest) › AC-3: assert result["total"] == result["total"], "same total" added to a pytest test of tests/test_cart.py gives one TI17 warn signal at the added line, from the diff alone | packages/core/test/ac-ti17selfcmp-pytest.test.ts::TI17: a value compared with itself (pytest) › AC-3: assert total == total added to a pytest test of tests/test_cart.py gives one TI17 warn signal at the added line, from the diff alone
  AC-4  integration  passed  delivered  packages/core/test/ac-ti17selfcmp-unittest.test.ts::TI17: a value compared with itself (unittest) › AC-4: self.assertEqual(r, r) added to a unittest.TestCase method of tests/test_cart.py gives one TI17 warn signal at the added line, from the diff alone | packages/core/test/ac-ti17selfcmp-unittest.test.ts::TI17: a value compared with itself (unittest) › AC-4: self.assertEqual(self.cart.total, self.cart.total, "same") added to a unittest.TestCase method of tests/test_cart.py gives one TI17 warn signal at the added line, from the diff alone
  AC-5  integration  passed  delivered  packages/core/test/ac-ti17selfcmp-white-space.test.ts::TI17: a value compared with itself, white space aside › AC-5: assert xs[0]==xs[ 0 ] added to a test of tests/test_cart.py gives one TI17 warn signal at the added line | packages/core/test/ac-ti17selfcmp-white-space.test.ts::TI17: a value compared with itself, white space aside › AC-5: expect(rows[ 0 ]).toEqual(rows[0]); added to a test of src/cart.test.ts gives one TI17 warn signal at the added line
  AC-6  integration  passed  delivered  packages/core/test/ac-ti17selfcmp-replaced.test.ts::TI17: a concrete expected value replaced by the value itself › AC-6: assert total == 3 replaced by assert total == total in one hunk of tests/test_cart.py gives one TI17 warn signal at the added line | packages/core/test/ac-ti17selfcmp-replaced.test.ts::TI17: a concrete expected value replaced by the value itself › AC-6: expect(total).toBe(3); replaced by expect(total).toBe(total); in one hunk of src/cart.test.ts gives one TI17 warn signal at the added line
  AC-7  integration  passed  delivered  packages/core/test/ac-ti17selfcmp-one-per-file.test.ts::TI17: self-comparisons and a wildcard share the one finding per test file › AC-7: two self-comparisons and a wildcard replacement in one test file give exactly one TI17 signal, at the lowest of the three added lines, with a short fixed detail counting 3 and holding no text of the diff; one TEST_INTEGRITY_TI17 message
  AC-8  integration  passed  delivered  packages/core/test/ac-ti17selfcmp-modes.test.ts::TI17 self-comparison in the test-integrity modes and under an app policy › AC-8: in modes block and warn the self-comparison gives a TI17 warn signal and the verdict warn; in mode off no TI17 signal, no message and the verdict pass; an app policy TI17 block gives severity block, message level error and the verdict fail
  AC-9  unit  passed  delivered  packages/core/test/ac-ti17selfcmp-limits.test.ts::docs/LIMITS.md names the self-comparison TI17 reads and what it misses › AC-9: LIMITS no longer holds the CORE-623 follow-up; the TI06 tautology entry says TI17 reports the self-comparisons; What TI17 misses names the self-comparison and its misses
  AC-10  unit  passed  delivered  packages/core/test/ac-ti17selfcmp-docs.test.ts::the docs say TI17 reports a value compared with itself › AC-10: the TEST_INTEGRITY_TI17 row of output.md, the TI17 signal row and which-cheats-fail row of test-integrity.md and threat-model item 44 say compared with itself; the CHANGELOG Unreleased section names CORE-623 with no new message code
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
Read each stage's closed finish line and the floor checkers' output (spec-approved, plan-spec-agree, plan-lessons, grill-findings, grill-triage, test-stage, freshness, loop stop). Read the verify and regress renders. Did not read the stage agents' transcripts and did not re-run any test by hand.
```

### learned

```text
The two entry-gate attempts differ only in host load: run 4's gates ran while load climbed to 100–180 and timed out, run 5's `test` gate finished green with load peaking near 120 and falling to single digits by the end. The plan's round-1 grill raised three plan gaps (a nested-opener fixture the LIMITS text contradicted, the `assertEqual(` reader being wider than `self.assertEqual`, and the TI06 bullet's bold opener that the AC-9 test finds by line start); round 2 raised two minor ones, both triaged `proceed`: no Python fixture runs with a Python test index (the scanner takes only a diff file, so it cannot differ), and the LIMITS list of unread shapes is not exhaustive. The SPEC assumes "not new" is judged from the diff alone, so a self-comparison moved to another test in the same file does not warn. The build deviated from the plan in one spot: growth case (b) pads its self-comparison lines to 380 characters, not 400, to stay under the 400-character changed-line limit.
```

### next_steps

```text
A person reviews the branch `pharn-loop/ti17-self-compare-2`: the SPEC was approved by the model, not a person. Then push and open a PR against main, rebuild `packages/action/dist` if main moves, and get the six required checks green before merging.
```
