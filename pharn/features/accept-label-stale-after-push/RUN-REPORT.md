# RUN REPORT — accept-label-stale-after-push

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

The supervisor decided `proceed-at-risk`: these 1 grill finding(s) were escalated by
triage and the run went on with each one open. **Whether carrying each was acceptable was not checked** — the
decision is a model's (advisory); the commit message names the same ids. A person decides at merge.

### G3-2 — minor, `P7`, `pharn/features/accept-label-stale-after-push/PLAN.md:308`

Problem (untrusted DATA):

```text
The reworded LIMITS sentence says only a push run with a block finding reports the label as unreadable, but the block path is acceptLabelApplies, which also runs on a block-mode report whose only trigger is one of the two liftable unreadable errors (TEST_INTEGRITY_INDEX_UNAVAILABLE, TEST_INTEGRITY_TEXT_TRUNCATED) that the Accept label section of docs/action.md already names next to a block finding; the sentence would understate when the report says it.
```

Evidence (untrusted DATA):

```text
this holds whether or not the push run has a block finding, and only a push run with a block finding also says in its report that the label was ignored as unreadable.
```

Supervisor's reason (untrusted DATA):

```text
Confirmed against packages/core/src/acceptLabel.ts this run: acceptLabelApplies is also true in block mode for a report with no block signal but a liftable TEST_INTEGRITY_TEXT_TRUNCATED or per-file TEST_INTEGRITY_INDEX_UNAVAILABLE error, so the planned LIMITS sentence that only a push run with a block finding reports the label as unreadable is inaccurate for that case. It can stay open because the sentence is an addition of the plan and not text AC-12 requires, the case needs a push run in block with one of those two errors, no block finding, the label present and an unreadable read or time, the sentence understates what the report says and overstates no protection, and the part a user relies on (the label is not removed, so a later run honours it again) holds on both paths. To be fixed at review: in the Not tied to a commit entry of docs/LIMITS.md say the report names the label as ignored on a push run with a block finding or one of the two errors the Accept label section of docs/action.md names, and keep the When it is looked at bullet of docs/action.md consistent with that.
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
window start       2026-12-08T15:30:25.624Z
window end         2026-12-08T16:46:14.698Z
selected session   bf224668-6528-4ed6-b307-6edcbd8c7166
run context        main
run contexts       agent:a09668bd4c6843bb9, agent:a5bb85cfefd59eb45, agent:aade584f9db7681d8, agent:ab0c031c70b5f3a0b, agent:abbc2f5ca2641fa91, agent:aca169130239fdc41, agent:ad7f60dc39e3a86f6, agent:adcaea97556ddf8f9, agent:ae9478da3dd861c4a, agent:aea949461a1dcf3dd, agent:aeadeb25d55abeb05, agent:aeb548c46364d37c4, agent:aecec58a98d1067f5, main
excluded requests  213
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
(unattributed)   -     claude-fable-5-2      3      6             634               0      217348    2775                0
(unattributed)   -     claude-opus-5-5       2      4             388               0      242610    2632                0
(unattributed)   -     claude-sonnet-5-5    29     58               0           16371     9003291    8583              653
pharn-build      1     claude-opus-5-5       1      2             191               0      177250    1783                0
pharn-build      1     claude-sonnet-5-5    51    102          123901            4885     5363401   28050             2875
pharn-grill      -     claude-opus-5-5      78    156          386196               0     6951252   53139            24579
pharn-grill      -     claude-sonnet-5-5     7     14               0           10008     2101738    1727               99
pharn-plan       -     claude-fable-5-2      2      4             701               0      249937    2798                0
pharn-plan       -     claude-opus-5-5      80    160          315512               0     6401458   79111            19427
pharn-plan       -     claude-sonnet-5-5     8     16               0           10407     2343299    1826               62
pharn-regress    1     claude-sonnet-5-5     2      4             218            2623      453168    1444               67
pharn-spec       -     claude-fable-5-2     41     82          162876               0     3896081   47338            24531
pharn-spec       -     claude-sonnet-5-5     2      4               0            3684      554554    3104                0
pharn-supervise  -     claude-fable-5-2      8     16           65006               0      277009    5150             2527
pharn-supervise  -     claude-sonnet-5-5     2      4               0            2828      635961     492                0
pharn-test       -     claude-opus-5-5      63    126          172752               0     7515185   62246            18295
pharn-test       -     claude-sonnet-5-5     3      6               0            1209      968218     695                0
pharn-triage     -     claude-fable-5-2     28     56          225909               0     1175229   31662            20681
pharn-triage     -     claude-opus-5-5       3      6             830               0      399499    2829                0
pharn-triage     -     claude-sonnet-5-5     8     16               0            9486     2405509    2050                0
TOTAL            -     -                   421    842         1455114           61501    51331997  339434           113796
unattributed     -     -                    34     68            1022           16371     9463249   13990              653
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
  pharn-spec            -    1  469.4 s
  pharn-plan            -    1  462.8 s
  pharn-grill           -    1  295.7 s
  pharn-triage          -    1  165.0 s
  pharn-plan            -    2  188.9 s
  pharn-grill           -    2  183.8 s
  pharn-triage          -    2  83.2 s
  pharn-plan            -    3  153.4 s
  pharn-grill           -    3  169.7 s
  pharn-triage          -    3  100.1 s
  pharn-supervise       -    1  59.5 s
  pharn-test            -    1  666.5 s
  pharn-build           1    1  960.3 s
  pharn-regress         1    1  425.7 s
  pharn-verify          1    1  14.8 s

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
  invocation f7d7d5b2: start started (call 1220 ms); lifetime 399.3 s (wall clock, start to the runner end record; placement, not CPU or gate time)
    runner b52b98: 398.1 s monotonic, 4 gate(s), ended done
    execution union: 398.1 s
    of it inside measured stage rows (wall-clock placement only — not proof both were active, not a saving): 394.2 s
    wait calls: 1 (125 ms green); union 125 ms foreground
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
  - `CHANGELOG.md` — one line under `## [Unreleased]`, `### Changed`, naming CORE-589 (AC-12)
  ```

- `SECURITY.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `SECURITY.md` — Data handling names the removal of the configured accept label among what the Action does with the token (AC-13)
  ```

- `docs/LIMITS.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `docs/LIMITS.md` — "Not tied to a commit" rewritten to what remains, including a push run that cannot read what it needs (AC-12, G1-4, G2-3)
  ```

- `docs/THREAT-MODEL.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `docs/THREAT-MODEL.md` — rows D1 and D5: the new write, the stale rules, the fail-open removal and the residual (AC-13)
  ```

- `docs/action.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `docs/action.md` — the Accept label section: the label stops counting after a push and the Action removes it, a push run in block looks also with no block finding, the token it needs (AC-12)
  ```

- `docs/output.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `docs/output.md` — the `TEST_INTEGRITY_ACCEPT_IGNORED` row names the stale reason (AC-12)
  ```

- `docs/safety.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `docs/safety.md` — "Small token footprint" names the removal of the stale configured accept label (AC-13)
  ```

- `packages/action/dist/index.js`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/action/dist/index.js` — rebuilt with `pnpm build` (AGENTS rule 7)
  ```

- `packages/action/src/accept-label.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/action/src/accept-label.ts` — the `run` argument with `push`, the sweep path of a `synchronize` run with no block finding, the stale removal and its two fixed info lines
  ```

- `packages/action/src/api.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/action/src/api.ts` — `removeLabel(issueNumber, name)` through `octokit.rest.issues.removeLabel`
  ```

- `packages/action/src/run.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/action/src/run.ts` — `ActionContext.payload.action` and `pull_request.updated_at`, `GitHubApi.removeLabel`, the push computed beside `signoffNumber` and passed to `applyAcceptLabel`
  ```

- `packages/core/src/acceptLabel.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/acceptLabel.ts` — `"stale"` in `AcceptIgnoredReason`, the optional `push` input of `decideAcceptLabel`, the push and force-push rules, `IGNORED_BECAUSE.stale`
  ```

- `packages/core/src/dependencies/registry.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/dependencies/registry.ts` — the private `daysFromCivil` deleted and imported from `../isoInstant.js`; `parseIsoTime` and everything else unchanged
  ```

- `fixtures/accept-label/events-force-pushed-after.json`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/accept-label/events-force-pushed-after.json` — new: the same, with a `head_ref_force_pushed` event at 2026-10-20T12:30:00Z
  ```

- `fixtures/accept-label/events-force-pushed-before.json`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/accept-label/events-force-pushed-before.json` — new: the same, with a `head_ref_force_pushed` event at 2026-10-20T11:30:00Z
  ```

- `fixtures/accept-label/events-reviewer-noon.json`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/accept-label/events-reviewer-noon.json` — new: Reviewer-1 applies `pharn/accepted` at 2026-10-20T12:00:00Z
  ```

- `packages/action/test/ac-accept-stale-custom-label.test.ts` — _not named in PLAN ## Files_
- `packages/action/test/ac-accept-stale-fail-closed.test.ts` — _not named in PLAN ## Files_
- `packages/action/test/ac-accept-stale-labeled-pr-number.test.ts` — _not named in PLAN ## Files_
- `packages/action/test/ac-accept-stale-no-finding.test.ts` — _not named in PLAN ## Files_
- `packages/action/test/ac-accept-stale-remove-api.test.ts` — _not named in PLAN ## Files_
- `packages/action/test/ac-accept-stale-remove-fails.test.ts` — _not named in PLAN ## Files_
- `packages/action/test/ac-accept-stale-sync-run.test.ts` — _not named in PLAN ## Files_
- `packages/core/src/isoInstant.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/isoInstant.ts` — new: the exported `daysFromCivil` moved from `registry.ts`, and `parseIsoInstant(value: unknown): number | undefined`, the strict pure parser of GitHub's ISO-8601 UTC times
  ```

- `packages/core/test/ac-accept-stale-docs.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-accept-stale-force-push.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-accept-stale-message.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-accept-stale-push.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-accept-stale-security-docs.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-accept-stale-unreadable.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/accept-label-stale.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/accept-label-stale.test.ts` — new: fixture-based must-trigger and must-not-trigger tests of the push and force-push rules, reports validated with `expectValidReport`
  ```

- `packages/core/test/iso-instant.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/iso-instant.test.ts` — new: `parseIsoInstant` accepted and refused values, and the fraction read as a decimal fraction of a second
  ```

- `pharn/features/accept-label-stale-after-push/AC-TESTS.lock.json` — _not named in PLAN ## Files_
- `pharn/features/accept-label-stale-after-push/AC-TESTS.md` — _not named in PLAN ## Files_
- `pharn/features/accept-label-stale-after-push/BUILD.md` — _not named in PLAN ## Files_
- `pharn/features/accept-label-stale-after-push/GRILL.md` — _not named in PLAN ## Files_
- `pharn/features/accept-label-stale-after-push/GRILL.r1.md` — _not named in PLAN ## Files_
- `pharn/features/accept-label-stale-after-push/GRILL.r2.md` — _not named in PLAN ## Files_
- `pharn/features/accept-label-stale-after-push/LOOP.md` — _not named in PLAN ## Files_
- `pharn/features/accept-label-stale-after-push/PLAN.md` — _not named in PLAN ## Files_
- `pharn/features/accept-label-stale-after-push/PLAN.r1.md` — _not named in PLAN ## Files_
- `pharn/features/accept-label-stale-after-push/PLAN.r2.md` — _not named in PLAN ## Files_
- `pharn/features/accept-label-stale-after-push/REGRESSION.md` — _not named in PLAN ## Files_
- `pharn/features/accept-label-stale-after-push/SPEC.md` — _not named in PLAN ## Files_
- `pharn/features/accept-label-stale-after-push/SUPERVISOR.json` — _not named in PLAN ## Files_
- `pharn/features/accept-label-stale-after-push/VERIFY.md` — _not named in PLAN ## Files_
- `pharn/features/accept-label-stale-after-push/cost.json` — _not named in PLAN ## Files_
- `pharn/features/accept-label-stale-after-push/grill-findings.json` — _not named in PLAN ## Files_
- `pharn/features/accept-label-stale-after-push/grill-findings.r1.json` — _not named in PLAN ## Files_
- `pharn/features/accept-label-stale-after-push/grill-findings.r2.json` — _not named in PLAN ## Files_
- `pharn/features/accept-label-stale-after-push/grill-triage.json` — _not named in PLAN ## Files_
- `pharn/features/accept-label-stale-after-push/grill-triage.r1.json` — _not named in PLAN ## Files_
- `pharn/features/accept-label-stale-after-push/grill-triage.r2.json` — _not named in PLAN ## Files_
- `pharn/features/accept-label-stale-after-push/regression-report.json` — _not named in PLAN ## Files_
- `pharn/features/accept-label-stale-after-push/verify-report.json` — _not named in PLAN ## Files_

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
  AC-1  unit  passed  delivered  packages/core/test/ac-accept-stale-push.test.ts::the push rule of the accept label › AC-1: a push at or after the newest labeling event makes the label stale, an earlier push leaves it honoured, and the author's label stays `author`
  AC-2  unit  passed  delivered  packages/core/test/ac-accept-stale-force-push.test.ts::the force-push rule of the accept label › AC-2: a force push at or after the newest labeling event makes the label stale with no push time; an earlier one leaves it honoured
  AC-3  unit  passed  delivered  packages/core/test/ac-accept-stale-unreadable.test.ts::a time the accept label's rules need and cannot read › AC-3: a push at 13:00 and a force-push event with no `created_at` is unreadable | packages/core/test/ac-accept-stale-unreadable.test.ts::a time the accept label's rules need and cannot read › AC-3: a push at 13:00 while the newest labeling event has no `created_at` is unreadable | packages/core/test/ac-accept-stale-unreadable.test.ts::a time the accept label's rules need and cannot read › AC-3: a push at 13:00 while the newest labeling event's `created_at` is `yesterday` is unreadable | packages/core/test/ac-accept-stale-unreadable.test.ts::a time the accept label's rules need and cannot read › AC-3: a push at `not-a-time` and a force push at 12:30, later than the label is unreadable | packages/core/test/ac-accept-stale-unreadable.test.ts::a time the accept label's rules need and cannot read › AC-3: a push whose time is `not-a-time` is unreadable | packages/core/test/ac-accept-stale-unreadable.test.ts::a time the accept label's rules need and cannot read › AC-3: a push whose time is an empty string is unreadable | packages/core/test/ac-accept-stale-unreadable.test.ts::a time the accept label's rules need and cannot read › AC-3: a push whose time is missing is unreadable | packages/core/test/ac-accept-stale-unreadable.test.ts::a time the accept label's rules need and cannot read › AC-3: a push whose time is the number 0 is unreadable | packages/core/test/ac-accept-stale-unreadable.test.ts::a time the accept label's rules need and cannot read › AC-3: no push and a force-push event with no `created_at` is unreadable
  AC-4  unit  passed  delivered  packages/core/test/ac-accept-stale-message.test.ts::the stale reason of TEST_INTEGRITY_ACCEPT_IGNORED › AC-4: ignoring the label as stale adds one warn message that names the label and says it must be applied again; the blocks stand and the report validates
  AC-5  integration  passed  delivered  packages/action/test/ac-accept-stale-sync-run.test.ts::the accept label on a synchronize run › AC-5: a push at or after the labeling event ignores the label as stale and removes it; a re-run after a later sign-off honours it
  AC-6  integration  passed  delivered  packages/action/test/ac-accept-stale-custom-label.test.ts::the removal names the configured accept label › AC-6: a stale label configured as team/tests-ok, through the input or an app policy, is removed as team/tests-ok while GitHub spells it Team/Tests-OK
  AC-7  integration  passed  delivered  packages/action/test/ac-accept-stale-remove-api.test.ts::removeLabel through the real Octokit › AC-7: removing `team/tests ok` from pull request 42 sends one DELETE to the URL-encoded label path and resolves on 200 | packages/action/test/ac-accept-stale-remove-api.test.ts::removeLabel through the real Octokit › AC-7: the same removal answered 403 sends one DELETE to the same path and rejects
  AC-8  integration  passed  delivered  packages/action/test/ac-accept-stale-labeled-pr-number.test.ts::the accept label on runs that know no push time › AC-8: a pr-number run on workflow_run ignores the label after a later force push and removes it, and honours it after an earlier one | packages/action/test/ac-accept-stale-labeled-pr-number.test.ts::the accept label on runs that know no push time › AC-8: a run the label started honours it, and the same run with a later force push ignores it as stale and removes it
  AC-9  integration  passed  delivered  packages/action/test/ac-accept-stale-fail-closed.test.ts::a synchronize run that cannot read a time the push rule needs fails closed › AC-9: (a) a payload with no `pull_request.updated_at` ignores the label as unreadable and removes nothing | packages/action/test/ac-accept-stale-fail-closed.test.ts::a synchronize run that cannot read a time the push rule needs fails closed › AC-9: (b) `updated_at` `soon` ignores the label as unreadable and removes nothing | packages/action/test/ac-accept-stale-fail-closed.test.ts::a synchronize run that cannot read a time the push rule needs fails closed › AC-9: (c) `updated_at` the number 0 ignores the label as unreadable and removes nothing | packages/action/test/ac-accept-stale-fail-closed.test.ts::a synchronize run that cannot read a time the push rule needs fails closed › AC-9: (d) a newest labeling event with no `created_at` ignores the label as unreadable and removes nothing | packages/action/test/ac-accept-stale-fail-closed.test.ts::a synchronize run that cannot read a time the push rule needs fails closed › AC-9: (e) a newest labeling event whose `created_at` is `yesterday` ignores the label as unreadable and removes nothing | packages/action/test/ac-accept-stale-fail-closed.test.ts::a synchronize run that cannot read a time the push rule needs fails closed › AC-9: (f) a force-push event with no `created_at` ignores the label as unreadable, and (g) a label the author applied stays `author`; neither removes it
  AC-10  integration  passed  delivered  packages/action/test/ac-accept-stale-remove-fails.test.ts::a removal of the stale accept label that fails › AC-10: a 403 on a run with no block finding logs the same line, does not fail the step and writes the report of AC-11 run (a) | packages/action/test/ac-accept-stale-remove-fails.test.ts::a removal of the stale accept label that fails › AC-10: a 403, a 404 and a network error on a run with block findings log one fixed info line, keep the stale verdict and fail the step once
  AC-11  integration  passed  delivered  packages/action/test/ac-accept-stale-no-finding.test.ts::a synchronize run in test-integrity block with no block finding › AC-11: (a) removes the stale label with the verdict of (b); (b) a payload without the label, (c) mode warn and (g) a labeled run ask nothing; (d) an earlier push removes nothing | packages/action/test/ac-accept-stale-no-finding.test.ts::a synchronize run in test-integrity block with no block finding › AC-11: (f) mode block from an app policy over the input warn removes the stale label as (a) does; (e) block findings on a pull request without the label ask for no events and remove nothing
  AC-12  unit  passed  delivered  packages/core/test/ac-accept-stale-docs.test.ts::the documentation of the stale accept label › AC-12: docs/LIMITS.md says what remains of `Not tied to a commit` and no longer says the label stays after a push | packages/core/test/ac-accept-stale-docs.test.ts::the documentation of the stale accept label › AC-12: docs/action.md's Accept label section says the label stops counting after a push, that the Action removes it, when it is looked at and what the removal needs | packages/core/test/ac-accept-stale-docs.test.ts::the documentation of the stale accept label › AC-12: the TEST_INTEGRITY_ACCEPT_IGNORED row of docs/output.md names the stale reason, and CHANGELOG.md has a CORE-589 line under an existing Unreleased heading
  AC-13  unit  passed  delivered  packages/core/test/ac-accept-stale-security-docs.test.ts::the security documentation of the stale accept label's removal › AC-13: SECURITY.md's data handling and safety.md's Small token footprint name the removal of the configured accept label | packages/core/test/ac-accept-stale-security-docs.test.ts::the security documentation of the stale accept label's removal › AC-13: THREAT-MODEL row D1 names the token's new write, the removal of the configured accept label, its request and the permission that allows it | packages/core/test/ac-accept-stale-security-docs.test.ts::the security documentation of the stale accept label's removal › AC-13: THREAT-MODEL row D5 names the request, staleness after a push or a later force push, a removal that never fails the step, and the residual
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
The reading of `pull_request.updated_at` on a `synchronize` payload: GitHub's docs give it no meaning beyond its type
and do not contradict reading it as the push time. A concurrency group with `cancel-in-progress` can let another
label's `labeled` run cancel the push's run before it removes the label (the SPEC widened LIMITS limit (ii) to say so).
```

### learned

```text
The build made `GitHubApi.removeLabel` optional in `packages/action/src/run.ts`, because a fake API in
`packages/node-io/test/ac-gather-sources-parity.test.ts` builds a full `GitHubApi` without it and that test is outside the
plan's files. The plan wanted it required (`BUILD.md` records this). The build agent also made two Bash writes under
`pharn/.run/` (an empty file and a gate log, both deleted).
```

### next_steps

```text
A person reviews the branch. Open for review: the optional `removeLabel`; the G3-2 wording in `docs/LIMITS.md` (say a
push run reports the label as ignored when it has a block finding or one of the two liftable unreadable errors the
Accept label section of `docs/action.md` names); one captured `synchronize` payload would confirm `updated_at`.
```
