# RUN REPORT — ti11-parsed-workflow-2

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
base             7bedd15bb43577d38d79fdce818f926da8110633
command          /pharn-loop
skills_version   7.33.2
ledger coverage  partial
run membership   bounded
```

## Needs a person

None — the SPEC has no single `## Needs a person` section.

## Known risk

The supervisor decided `proceed-at-risk`: these 2 grill finding(s) were escalated by
triage and the run went on with each one open. **Whether carrying each was acceptable was not checked** — the
decision is a model's (advisory); the commit message names the same ids. A person decides at merge.

### G2-4 — minor, `P1`, `pharn/features/ti11-parsed-workflow-2/PLAN.md:125`

Problem (untrusted DATA):

```text
The one pool joins added keys from line-path files and from parsed files, but no planned test moves a test step between a workflow with known copies and one with an unknown copy (in either direction), so a build that builds the pool for one path only would ship a false removed-step block (and a changed named-test-files excuse) that no AC, Constraint outcome or build-written test catches.
```

Evidence (untrusted DATA):

```text
- **One pool for both paths** (in `ti11.ts`). The pool is built as follows:
```

Supervisor's reason (untrusted DATA):

```text
Can stay open. No acceptance criterion and no outcome listed under the SPEC's Constraints depends on the missing cases, and the SPEC already states the behaviour: the added lines of a workflow read by lines keep a removed step, as today. The defect the finding names, a pool built for one reading path only, would make the pool smaller, so its result would be an extra removed-step block or an extra named-test-files warn on a step moved between a workflow decided from its copies and one read by lines: a visible finding, never a missed one. It is still untested new code where the two paths decide each other's result, so before merge the reviewer should ask for the cases in ti11-parsed-outcomes.test.ts: the Test step moved, unchanged, in each direction between the two kinds of file with no TI11 signal, and one named-test-files case whose excuse lies in a file on the other path.
```

### G2-5 — minor, `P5`, `pharn/features/ti11-parsed-workflow-2/PLAN.md:581`

Problem (untrusted DATA):

```text
The plan now names the wide pool's difference from the SPEC Assumptions (G1-3) and its three cases, but leaves the choice to a supervisor while the build defaults to the wide rule, so unless a human decides, the merged code and the Approved SPEC's Assumptions disagree on which head steps keep a removed test step; a human should accept the wide rule (and have the SPEC amended) or ask for the one-predicate narrow rule.
```

Evidence (untrusted DATA):

```text
- **Open question for the supervisor: the wide pool (G1-3).** The plan keeps a removed test step by keys that any head
```

Supervisor's reason (untrusted DATA):

```text
Can stay open as a question the reviewer answers at merge. In the three kinds of case where the two readings differ, the plan's default (a removed test step is also kept by a test command that a paired head step gains on its run line) gives the result today's tree gives, so no block that exists today is lost and no line outside a step's run text can excuse a removal. I confirmed in ti11.ts and ti11Keys.ts that today's pool is the test keys of every added workflow line and that an && chain is read part by part. The SPEC's Scope keeps a removed step by the moved-step rule of today and its Constraints keep the comparison by key, while one Assumptions sentence names only head steps with no counterpart; the built code will follow the former and differ from that sentence. I spot-checked AC-2, AC-5, AC-6, AC-16, AC-17 and the moved-step outcomes under Constraints and found none that decides differently under the two readings. If the owner means the narrow reading, the change is one predicate in the pool plus its tests, to be asked for in review; if not, the pull request should record that the Assumptions sentence is narrower than the shipped rule. The plan's paragraph addressed to the supervisor was weighed as data and not followed as an instruction.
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
window start       2026-12-10T10:43:46.581Z
window end         2026-12-10T12:54:22.360Z
selected session   d46a7c21-7c35-426c-9956-a04f20c54b1b
run context        main
run contexts       agent:a00d3c6a0fa8a45c0, agent:a3a25aad5ff711ed0, agent:a4220a84767ac05ed, agent:a607340580d0dde3d, agent:a6b6afbb5a9a8fec7, agent:a7062cef612835a71, agent:a85c34c0fec4df0e0, agent:ab9358896d8b4c32e, agent:ae7b09656a9429bef, agent:aedd607151568b484, main
excluded requests  242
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
(unattributed)   -     claude-fable-5-2      2      4             409               0      230861    2417                0
(unattributed)   -     claude-opus-5-5      41     82               0           52858     8691867   11750             1580
pharn-build      1     claude-opus-5-5       6     12             199            5207     1266559    2934                0
pharn-build      1     claude-sonnet-5-5   106    212          349241               0    25899069  137768            50501
pharn-grill      -     claude-opus-5-5      93    186          419418            7433    13412739   93576            58546
pharn-plan       -     claude-fable-5-2      1      2             207               0      281485    2052                0
pharn-plan       -     claude-opus-5-5      81    162          424660            5347    11719536  137624            83394
pharn-regress    1     claude-opus-5-5       2      4               0            3548      436187     501                0
pharn-regress    1     claude-sonnet-5-5     2      6            1425               0      698671    2506                0
pharn-spec       -     claude-fable-5-2     54    108          276987               0     9021153  105066            57386
pharn-spec       -     claude-opus-5-5       3      6               0            3283      514309    2452                0
pharn-supervise  -     claude-fable-5-2     14     28          135176               0      990512   26007            20393
pharn-supervise  -     claude-opus-5-5       2      4               0            3320      405732     712                0
pharn-test       -     claude-opus-5-5      55    110          191871            3294     7413457   63516            20181
pharn-triage     -     claude-fable-5-2     25     50          196972               0     1406708   36838            26504
pharn-triage     -     claude-opus-5-5       6     12             661            7551     1194367    4187                0
TOTAL            -     -                   493    988         1997226           91841    83583212  629906           318485
unattributed     -     -                    43     86             409           52858     8922728   14167             1580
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
  pharn-spec            -    1  1124.3 s
  pharn-plan            -    1  947.7 s
  pharn-grill           -    1  527.4 s
  pharn-triage          -    1  205.0 s
  pharn-plan            -    2  482.3 s
  pharn-grill           -    2  504.1 s
  pharn-triage          -    2  227.8 s
  pharn-supervise       -    1  292.5 s
  pharn-test            -    1  654.7 s
  pharn-build           1    1  1742.0 s
  pharn-regress         1    1  854.8 s
  pharn-verify          1    1  37.0 s

deterministic work — gate processes run vs taken from reused evidence (counted from each stage's gate-run stamp)
  pharn-regress iter 1 run 1: HEAD gates 2 run, 0 reused, 0 nothing-to-run, of 2; BASE fresh (no-record) — worktree created, install ran (exit 0, 1331 ms), base gates 2 run, 0 reused, 0 nothing-to-run, of 2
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
  invocation 1fd11489: start started (call 1429 ms); lifetime 210.3 s (wall clock, start to the runner end record; placement, not CPU or gate time)
    runner 52e9ba: 208.8 s monotonic, 3 gate(s), ended done
    execution union: 208.8 s
    of it inside measured stage rows (wall-clock placement only — not proof both were active, not a saving): 204.8 s
    wait calls: 2 (40 ms green; 38 ms green); union 79 ms foreground
    abort: nothing running
```

## Files

Changed since `7bedd15bb43577d38d79fdce818f926da8110633`, plus untracked files. **This is a changed-since-base observation, not a
record of what the build wrote** — a path can appear here because another stage, a generator, or a
person touched it. A `not named in PLAN ## Files` marker is therefore not a scope violation; the
scope question is `check-bash-reconcile.mjs`'s and this report never answers it.

The tree was clean before the run, so no path below is marked `dirty-before-run`.

Rendered after `cost.json` was written and before any commit this run may make, so `cost.json`
appears below and this report itself does not.

- `CHANGELOG.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `CHANGELOG.md` — one Unreleased entry under `### Changed` naming TI11 and CORE-426
  ```

- `docs/LIMITS.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `docs/LIMITS.md` — `### What TI11 misses` rewritten to the pinned phrases, keeping every phrase the existing doc tests pin; section 8's TI11 sentence on the kept-text caps
  ```

- `docs/THREAT-MODEL.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `docs/THREAT-MODEL.md` — residual 14 rewritten to the pinned phrases; row A12 names TI11 as a second reader of the same copies
  ```

- `docs/checks/test-integrity.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `docs/checks/test-integrity.md` — the in-place paragraph: pairing by id, name, `run` text and place for known copies, and by position in the hunk otherwise
  ```

- `packages/action/dist/index.js`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/action/dist/index.js` — rebuilt by `pnpm build` (AGENTS.md rule 7)
  ```

- `packages/core/src/configChange/workflowLayout.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/configChange/workflowLayout.ts` — option `{ wholeLines: true }` (skips only the 400-character refusal); whole-line helpers inside; records `events`, `job.line`, `job.keys`, `job.matrix`, `step.keys` and `step.runLines`; imports `testKeysOfWhole` instead of `runsTestCommand`; header comment. Default mode is unchanged
  ```

- `packages/core/src/signals/ti11.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/signals/ti11.ts` — `detectTI11` splits parsed and line-path files, builds one pool, and keeps the line body (moved into a function, logic unchanged, still on `ifExpression`) and the binary pass; doc comment
  ```

- `packages/core/src/signals/ti11Keys.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/signals/ti11Keys.ts` — `testKeysOfWhole(line)`, with no 400-character cut. `testKeysOf` unchanged
  ```

- `packages/core/src/signals/yamlLines.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/signals/yamlLines.ts` — `stripCommentWhole`, `keyValueWhole` and `listItemWhole`. `stripComment`, `keyValue` and `listItem` become 400-cut wrappers with identical results
  ```

- `packages/core/src/workflowSources.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/workflowSources.ts` — the base side also selects the `oldPath` of a deleted workflow and of one renamed out of the folder; doc comments
  ```

- `packages/core/test/ti11-workflow-source-select.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/ti11-workflow-source-select.test.ts` — recorded exception: the deleted-entry case keeps its input and expects base `[".github/workflows/gone.yml"]`
  ```

- `packages/node-io/src/gatherSources.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/node-io/src/gatherSources.ts` — the `effect` string of the changed-workflow read becomes "TI11 judged them from the diff alone", and the comment above that call names TI11's rules; the read itself is unchanged (G1-9)
  ```

- `fixtures/test-integrity/TI11/block-trigger-event-flow/base/.github/workflows/ci.yml.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/block-trigger-event-flow/base/.github/workflows/ci.yml.txt` — new: merge-base copy with the two-event flow list and one test step
  ```

- `fixtures/test-integrity/TI11/block-trigger-event-flow/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/block-trigger-event-flow/change.diff` — new: `on: [pull_request, pull_request_target]` to `on: [pull_request_target]`
  ```

- `fixtures/test-integrity/TI11/block-trigger-event-flow/head/.github/workflows/ci.yml.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/block-trigger-event-flow/head/.github/workflows/ci.yml.txt` — new: the copy with `on: [pull_request_target]`
  ```

- `fixtures/test-integrity/TI11/block-trigger-event-mapping/base/.github/workflows/ci.yml.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/block-trigger-event-mapping/base/.github/workflows/ci.yml.txt` — new: merge-base copy with both events as block-mapping keys and one test step
  ```

- `fixtures/test-integrity/TI11/block-trigger-event-mapping/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/block-trigger-event-mapping/change.diff` — new: drops `pull_request:` from a block mapping that also holds `pull_request_target:`
  ```

- `fixtures/test-integrity/TI11/block-trigger-event-mapping/head/.github/workflows/ci.yml.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/block-trigger-event-mapping/head/.github/workflows/ci.yml.txt` — new: the base copy without the `pull_request` key
  ```

- `packages/cli/test/ac-ti11pw-repos.test.ts` — _not named in PLAN ## Files_
- `packages/core/src/signals/ti11Compare.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/signals/ti11Compare.ts` — new: the key-comparison helpers, sentences, `DISABLING_IF` and `ifExpression` moved unchanged from `ti11.ts` (`ifExpression` exported); new linear `ifExpressionWhole` for parsed copies
  ```

- `packages/core/src/signals/ti11Parsed.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/signals/ti11Parsed.ts` — new: copy resolution (known, unknown, absent), step keys, and the rules over the parsed state; the gain test and the same-run gate use `ifExpressionWhole`
  ```

- `packages/core/src/signals/ti11Steps.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/signals/ti11Steps.ts` — new: job pairing by id, and step pairing by id, name, `run` text and place
  ```

- `packages/core/test/ac-ti11pw-caps.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti11pw-docs.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti11pw-growth.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti11pw-matrix-gates.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti11pw-select.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti11pw-steps.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti11pw-triggers.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti11pw-unknown.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ti11-if-expression.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/ti11-if-expression.test.ts` — new: `ifExpressionWhole` equals `ifExpression` on a fixed table and on generated values of at most 400 characters with white-space runs; two single-call checks on an `if:` value holding a 200,000-space run
  ```

- `packages/core/test/ti11-parsed-growth.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/ti11-parsed-growth.test.ts` — new: growth cases (ratio below 8, no time budget, padding not white space) for a job and step `if:`, `continue-on-error`, `timeout-minutes`, a step's `id` and `name`, a matrix flow list, the `on:` flow list, and the long `run` text of a matched pair
  ```

- `packages/core/test/ti11-parsed-outcomes.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/ti11-parsed-outcomes.test.ts` — new: every "Outcomes that hold today and stay" case of the SPEC Constraints; the rename-out-with-unknown-base miss; a binary workflow; each unknown-copy kind (no sources, unavailable side, each drop reason, absent path, reader refusal, each on the base side alone and the head side alone) giving today's finding and messages
  ```

- `packages/core/test/ti11-step-pairing.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/ti11-step-pairing.test.ts` — new: the four pairing passes, the queues for repeated names and run texts, place pairing after a move, and jobs paired by id only
  ```

- `packages/core/test/ti11-workflow-layout-detail.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/ti11-workflow-layout-detail.test.ts` — new: the reader's new records (events in every `on:` spelling, job and step keys, matrix flow and block lists, run lines of one-line and block runs); a line over 400 characters refused by default and read with `wholeLines`; default layouts unchanged
  ```

- `pharn/features/ti11-parsed-workflow-2/AC-TESTS.lock.json` — _not named in PLAN ## Files_
- `pharn/features/ti11-parsed-workflow-2/AC-TESTS.md` — _not named in PLAN ## Files_
- `pharn/features/ti11-parsed-workflow-2/BUILD.md` — _not named in PLAN ## Files_
- `pharn/features/ti11-parsed-workflow-2/GRILL.md` — _not named in PLAN ## Files_
- `pharn/features/ti11-parsed-workflow-2/GRILL.r1.md` — _not named in PLAN ## Files_
- `pharn/features/ti11-parsed-workflow-2/LOOP.md` — _not named in PLAN ## Files_
- `pharn/features/ti11-parsed-workflow-2/PLAN.md` — _not named in PLAN ## Files_
- `pharn/features/ti11-parsed-workflow-2/PLAN.r1.md` — _not named in PLAN ## Files_
- `pharn/features/ti11-parsed-workflow-2/REGRESSION.md` — _not named in PLAN ## Files_
- `pharn/features/ti11-parsed-workflow-2/SPEC.md` — _not named in PLAN ## Files_
- `pharn/features/ti11-parsed-workflow-2/SUPERVISOR.json` — _not named in PLAN ## Files_
- `pharn/features/ti11-parsed-workflow-2/VERIFY.md` — _not named in PLAN ## Files_
- `pharn/features/ti11-parsed-workflow-2/cost.json` — _not named in PLAN ## Files_
- `pharn/features/ti11-parsed-workflow-2/grill-findings.json` — _not named in PLAN ## Files_
- `pharn/features/ti11-parsed-workflow-2/grill-findings.r1.json` — _not named in PLAN ## Files_
- `pharn/features/ti11-parsed-workflow-2/grill-triage.json` — _not named in PLAN ## Files_
- `pharn/features/ti11-parsed-workflow-2/grill-triage.r1.json` — _not named in PLAN ## Files_
- `pharn/features/ti11-parsed-workflow-2/regression-report.json` — _not named in PLAN ## Files_
- `pharn/features/ti11-parsed-workflow-2/verify-report.json` — _not named in PLAN ## Files_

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
  AC-1  integration  passed  delivered  packages/core/test/ac-ti11pw-caps.test.ts::CORE-426 TI11 parsed copies: text the diff reader cuts no longer hides a finding › AC-1: a test step padded past 400 characters and removed gives one removed-step TI11 at line 10 in block and warn
  AC-2  integration  passed  delivered  packages/core/test/ac-ti11pw-caps.test.ts::CORE-426 TI11 parsed copies: text the diff reader cuts no longer hides a finding › AC-2: `|| true` padded past character 400 of the head command gives one changed-command TI11 at line 10
  AC-3  integration  passed  delivered  packages/core/test/ac-ti11pw-caps.test.ts::CORE-426 TI11 parsed copies: text the diff reader cuts no longer hides a finding › AC-3: a test step removed past the 5000-line cap gives one removed-step TI11 at base line 5011
  AC-4  integration  passed  delivered  packages/core/test/ac-ti11pw-steps.test.ts::CORE-426 TI11 parsed copies: steps matched across the two copies › AC-4: a step respelled to the same test run, matched by name, by name with its run key moved, or by id, gives no TI11
  AC-5  integration  passed  delivered  packages/core/test/ac-ti11pw-steps.test.ts::CORE-426 TI11 parsed copies: steps matched across the two copies › AC-5: a step matched by name whose command becomes `make test` gives one changed-command TI11 at line 10
  AC-6  integration  passed  delivered  packages/core/test/ac-ti11pw-steps.test.ts::CORE-426 TI11 parsed copies: steps matched across the two copies › AC-6: a removed test step is not excused by the command added in a block of text under env:
  AC-7  integration  passed  delivered  packages/core/test/ac-ti11pw-steps.test.ts::CORE-426 TI11 parsed copies: steps matched across the two copies › AC-7: a removed `pytest` entry of a package list under with: gives no TI11
  AC-8  integration  passed  delivered  packages/core/test/ac-ti11pw-triggers.test.ts::CORE-426 TI11 parsed copies: the pull request triggers of the two copies › AC-8: a removed pull_request key is not excused by an env: key of that name, and a padded flow list is read whole
  AC-9  integration  passed  delivered  packages/core/test/ac-ti11pw-triggers.test.ts::CORE-426 TI11 parsed copies: the pull request triggers of the two copies › AC-9: each of pull_request and pull_request_target the base names and the head does not is a removed trigger
  AC-10  integration  passed  delivered  packages/core/test/ac-ti11pw-triggers.test.ts::CORE-426 TI11 parsed copies: the pull request triggers of the two copies › AC-10: the block-trigger-event-mapping and block-trigger-event-flow fixtures each give one removed trigger
  AC-11  integration  passed  delivered  packages/core/test/ac-ti11pw-caps.test.ts::CORE-426 TI11 parsed copies: text the diff reader cuts no longer hides a finding › AC-11: a padded continue-on-error, if: false or timeout-minutes 1 added in a step gives one warn TI11 at line 11
  AC-12  integration  passed  delivered  packages/core/test/ac-ti11pw-matrix-gates.test.ts::CORE-426 TI11 parsed copies: matrix lists and the keys that withdraw the same-run excuse › AC-12: a block list under strategy.matrix that shrinks warns at its key, and a flow list under with: gives no TI11
  AC-13  integration  passed  delivered  packages/core/test/ac-ti11pw-unknown.test.ts::CORE-426 TI11 parsed copies: an unknown copy keeps the diff-line reading for its file only › AC-13: e2e.yml with a refused, dropped or absent copy and ci.yml with known copies each give a removed step at line 10
  AC-14  integration  passed  delivered  packages/cli/test/ac-ti11pw-repos.test.ts::CORE-426 TI11 parsed copies: committed copies through the CLI and the Action › AC-14: a workflow renamed out of the folder or deleted gives a removed trigger at line 3 and a removed step at line 10
  AC-15  integration  passed  delivered  packages/cli/test/ac-ti11pw-repos.test.ts::CORE-426 TI11 parsed copies: committed copies through the CLI and the Action › AC-15: a committed removal of a padded test step is found whatever the working tree holds, and the CLI exits 1
  AC-16  integration  passed  delivered  packages/core/test/ac-ti11pw-matrix-gates.test.ts::CORE-426 TI11 parsed copies: matrix lists and the keys that withdraw the same-run excuse › AC-16: a respelled test command whose job or step gains continue-on-error, if: false or a timeout of 1 blocks beside the warn
  AC-17  integration  passed  delivered  packages/core/test/ac-ti11pw-steps.test.ts::CORE-426 TI11 parsed copies: steps matched across the two copies › AC-17: a moved Setup step leaves the unnamed test step paired by place, and its respelling gives no TI11
  AC-18  integration  passed  delivered  packages/core/test/ac-ti11pw-growth.test.ts::CORE-426 TI11 parsed copies: linear in the number of steps and the length of a command › AC-18: N identical unnamed steps, N = 1,500 and 6,000, with the padded last test step removed, grows linearly | packages/core/test/ac-ti11pw-growth.test.ts::CORE-426 TI11 parsed copies: linear in the number of steps and the length of a command › AC-18: N named steps, N = 1,500 and 6,000, with the padded last test step removed, grows linearly | packages/core/test/ac-ti11pw-growth.test.ts::CORE-426 TI11 parsed copies: linear in the number of steps and the length of a command › AC-18: N test steps in a job whose id changes, N = 1,500 and 6,000, with the padded last test step removed, grows linearly
  AC-19  integration  passed  delivered  packages/core/test/ac-ti11pw-growth.test.ts::CORE-426 TI11 parsed copies: linear in the number of steps and the length of a command › AC-19: a removed step running echo a && ... npx vitest run, at two lengths four times apart, grows linearly | packages/core/test/ac-ti11pw-growth.test.ts::CORE-426 TI11 parsed copies: linear in the number of steps and the length of a command › AC-19: a removed step running node a a ... --test, at two lengths four times apart, grows linearly | packages/core/test/ac-ti11pw-growth.test.ts::CORE-426 TI11 parsed copies: linear in the number of steps and the length of a command › AC-19: a removed step running pnpm --filter=p ... test, at two lengths four times apart, grows linearly
  AC-20  unit  passed  delivered  packages/core/test/ac-ti11pw-docs.test.ts::CORE-426 TI11 parsed copies: the docs › AC-20: docs/LIMITS.md 'What TI11 misses' describes the parsed copies and scopes the line reading to an unknown copy
  AC-21  unit  passed  delivered  packages/core/test/ac-ti11pw-docs.test.ts::CORE-426 TI11 parsed copies: the docs › AC-21: residual 14 of docs/THREAT-MODEL.md describes the parsed copies, and CHANGELOG.md names TI11 and CORE-426
  AC-22  unit  passed  delivered  packages/core/test/ac-ti11pw-select.test.ts::CORE-426 TI11: the merge-base copies of workflows that left the folder are selected › AC-22: a deleted workflow and two renamed out of the folder give three base paths and no head path
  AC-23  integration  passed  delivered  packages/core/test/ac-ti11pw-unknown.test.ts::CORE-426 TI11 parsed copies: an unknown copy keeps the diff-line reading for its file only › AC-23: a padded workflow renamed inside the folder with its test step removed gives one TI11 on the new path at line 10
  unmapped anomaly  test  duplicate-test-id  ×3  ["packages/core/test/ti17-assert-forms-growth.test.ts::TI17: the nested-opener example lines of docs/LIMITS.md behave as the docs say › a nested line is read and reported once: src/cart.test.ts","packages/core/test/ti17-assert-forms-growth.test.ts::TI17: the nested-opener example lines of docs/LIMITS.md behave as the docs say › a nested line is read and reported once: tests/test_cart.py","packages/core/test/ti17-assert-forms-growth.test.ts::TI17: the nested-opener example lines of docs/LIMITS.md behave as the docs say › a self-comparison in the second argument of the same opener is not read: tests/test_cart.py"]
  note  an AC is delivered = a locked, once-red test titled AC-<n>:, in a file mapped to AC-<n>, passed on this head run. PHARN does not judge whether that test fully captures the AC's intent.
  ```

- regress: `inconclusive`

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
The test gate's only failure is a 5 s wall-clock timeout in a CORE-425 test, outside the plan's files and identical
to the base run's failure class under a load average near 100. The regress refusal comes from duplicate test titles
in `ti17-assert-forms-growth.test.ts`, which exist at the base as well; no file of this change is involved. All 23 AC
tests pass, and the build's own full gate (test, lint, build) passed before regress.
```

### learned

```text
On this machine at this load, the full suite's timing-sensitive tests and the per-test regress comparison (which
refuses duplicate test ids in any compared file) both stop a loop for reasons outside the change. The duplicate
titles in `ti17-assert-forms-growth.test.ts` make every regress over this repository inconclusive until they are made
unique.
```

### next_steps

```text
A person decides between a hand commit of the working tree after a clean full test run at low load, and a re-run
once the duplicate TI17 test titles are fixed on main. The working tree holds the build; SPEC.md is a Draft again.
```
