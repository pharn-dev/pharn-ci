# RUN REPORT — ti11-total-path-filter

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
base             996d91168a96e6c1fce1f6eedf4468161c23230a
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

The supervisor decided `amend-spec` and the SPEC was amended once: 3 acceptance criterion(s) added after
the 19 earlier one(s). The intent, the scope and every earlier criterion are unchanged (checked against
`SPEC.a1.md`). **Whether the added criteria are right was not checked** — a model wrote and approved them from
untrusted findings; the commit message names the same ids. A person decides at merge.

### AC-20

Criterion (untrusted DATA):

```text
- **AC-20** Given workflows given in full that run `pnpm test` in both copies and hold a comment line `# CI` at column 0
  after `name: CI`, whose HEAD copy adds under `pull_request:` respectively `paths-ignore: '**' # all`,
  `paths-ignore: ['**'] # skip`, `paths-ignore: ['a #b', '**']`, and a block list `paths-ignore:` with items
  `- 'docs/**'`, then a comment line at column 0, then `- '**' # all` When `check()` runs on each in mode `block` Then
  each report holds exactly one `TI11` signal on the workflow with severity `block` whose `detail` does not contain
  `could not be read in full`
```

### AC-21

Criterion (untrusted DATA):

```text
- **AC-21** Given diffs as in AC-1 whose HEAD copy adds under `pull_request:` respectively `paths-ignore : ['**']`,
  `'paths-ignore' : ['**']` and `paths : []`, and a workflow given in full that runs `pnpm test` in both copies, whose two
  copies spell the root key `on :` and the trigger `pull_request_target :` and whose HEAD copy adds
  `paths-ignore: ['**']` under that trigger When `check()` runs on each in mode `block` Then each report holds exactly
  one `TI11` signal on the workflow with severity `block` whose `detail` does not contain `could not be read in full`
```

### AC-22

Criterion (untrusted DATA):

```text
- **AC-22** Given `docs/LIMITS.md` at HEAD When it is read Then the intro of section "8. Size limits" (the text between
  its heading and its first bullet) does not contain `Only the text of`, and contains `workflow` and `manifest`
```

Supervisor's reason (untrusted DATA):

```text
All three escalated findings are gaps a new acceptance criterion closes without touching the SPEC's intent, scope or an existing criterion: how comments are read, how spaces before a key's colon are read, and the wording of one size-docs sentence; two of them could let a total filter pass silently, so a person should not be left to catch them at merge, and the amend has not run yet.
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
window start       2026-12-01T16:24:00.936Z
window end         2026-12-01T18:52:50.369Z
selected session   7977a82e-ed47-439e-bc35-8e642f62c4d6
run context        main
run contexts       agent:a04298e63062a6ecc, agent:a04e4a6268cc2ce08, agent:a094a7f6ed1938198, agent:a0af363272fc0d5cb, agent:a1786989070ce33ed, agent:a1d08cbfecd1e1564, agent:a2724c9d9b9a03c95, agent:a2d7b18c79eea2069, agent:a415b786e479cb011, agent:a4ec7d75f11b6c005, agent:a5e4ff08303541780, agent:a6b78a564b35cb543, agent:a72229fbb8b5adf89, agent:a7f9fd033ad297eb3, agent:a887e98c96f3f0eb3, agent:a89ac02d83663c809, agent:a95c21c170a04002e, agent:a975de47a0ec172f9, agent:a9b9165146f2a94d2, agent:ac7152ec23c0873b1, agent:ac8ffe623c66c10bd, agent:af0795f465c384cd7, agent:af219163c228960d2, main
excluded requests  2414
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
(unattributed)   -     claude-opus-5-5      58    116               0           57869    13039031   12837              436
(unattributed)   -     claude-sonnet-5-5    10     26            2678               0      653601    5554                0
pharn-build      1     claude-opus-5-5       5     10             211            5534     1231005    3833                0
pharn-build      1     claude-sonnet-5-5    59    118          310302               0    11784187  143333            71236
pharn-grill      -     claude-opus-5-5     227    454          949852           13920    25683790  201065           112315
pharn-plan       -     claude-opus-5-5     190    382          855907           17752    21090868  261538            78003
pharn-plan       -     claude-sonnet-5-5     1      4             645               0       67335     892                0
pharn-regress    1     claude-sonnet-5-5     1      2            1219               0      310302    1321                0
pharn-spec       -     claude-opus-5-5      73    146          199417            8143     6076483   52698            21437
pharn-supervise  -     claude-opus-5-5       2      4               0             858      434833     393                0
pharn-supervise  -     claude-sonnet-5-5    12     24           56900               0      458638    2835              672
pharn-test       -     claude-opus-5-5      77    154          185237            1029     9514790   76607            24158
pharn-triage     -     claude-opus-5-5      18     36            1575           11312     3635698    9759                0
pharn-triage     -     claude-sonnet-5-5    41     82          396953               0     1369099   18776             5605
TOTAL            -     -                   774   1558         2960896          116417    95349660  791441           313862
unattributed     -     -                    68    142            2678           57869    13692632   18391              436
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
  pharn-spec            -    1  616.3 s
  pharn-plan            -    1  1025.2 s
  pharn-grill           -    1  568.3 s
  pharn-triage          -    1  42.2 s
  pharn-plan            -    2  394.5 s
  pharn-grill           -    2  544.5 s
  pharn-triage          -    2  48.0 s
  pharn-plan            -    3  282.1 s
  pharn-grill           -    3  326.4 s
  pharn-triage          -    3  43.1 s
  pharn-supervise       -    1  53.2 s
  pharn-spec            -    2  132.2 s
  pharn-plan            -    4  315.6 s
  pharn-grill           -    4  489.0 s
  pharn-triage          -    4  52.3 s
  pharn-plan            -    5  268.6 s
  pharn-grill           -    5  206.2 s
  pharn-triage          -    5  38.6 s
  pharn-plan            -    6  252.4 s
  pharn-grill           -    6  264.7 s
  pharn-triage          -    6  36.6 s
  pharn-test            -    1  852.7 s
  pharn-build           1    1  1433.1 s
  pharn-regress         1    1  334.6 s
  pharn-verify          1    1  14.5 s

deterministic work — gate processes run vs taken from reused evidence (counted from each stage's gate-run stamp)
  pharn-regress iter 1 run 1: HEAD gates 2 run, 0 reused, 0 nothing-to-run, of 2; BASE fresh (no-record) — worktree created, install ran (exit 0, 720 ms), base gates 2 run, 0 reused, 0 nothing-to-run, of 2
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
  invocation e889e291: start started (call 1972 ms); lifetime 589.6 s (wall clock, start to the runner end record; placement, not CPU or gate time)
    runner 94cf52: 587.6 s monotonic, 4 gate(s), ended done
    execution union: 587.6 s
    of it inside measured stage rows (wall-clock placement only — not proof both were active, not a saving): 582.9 s
    wait calls: 2 (43 ms green; 41 ms green); union 85 ms foreground
    abort: nothing running
```

## Files

Changed since `996d91168a96e6c1fce1f6eedf4468161c23230a`, plus untracked files. **This is a changed-since-base observation, not a
record of what the build wrote** — a path can appear here because another stage, a generator, or a
person touched it. A `not named in PLAN ## Files` marker is therefore not a scope violation; the
scope question is `check-bash-reconcile.mjs`'s and this report never answers it.

17 path(s) were already dirty before the run started; those are marked below.

Rendered after `cost.json` was written and before any commit this run may make, so `cost.json`
appears below and this report itself does not.

- `CHANGELOG.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `CHANGELOG.md` — the Unreleased entry
  ```

- `docs/LIMITS.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `docs/LIMITS.md` — the TI11 intro clause, the corrected "Triggers by token" bullet, the new path-filter bullet with its named misses, and section 8's intro and last bullet
  ```

- `docs/THREAT-MODEL.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `docs/THREAT-MODEL.md` — one sentence each on row C7, residual 14 and residual 18
  ```

- `docs/checks/test-integrity.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `docs/checks/test-integrity.md` — the TI11 signal row
  ```

- `docs/output.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `docs/output.md` — the `TEST_INTEGRITY_TI11` row
  ```

- `packages/action/dist/index.js`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/action/dist/index.js` — rebuilt by `pnpm build`
  ```

- `packages/core/src/check.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/check.ts` — call `detectTI11Filters` beside `detectTI11`; one sentence on the `testSources` doc
  ```

- `packages/core/src/index.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/index.ts` — export the two workflow source functions
  ```

- `packages/core/src/signals/ti11.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/signals/ti11.ts` — append the exported `runsTestCommand` wrapper at the end only
  ```

- `packages/node-io/src/gatherSources.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/node-io/src/gatherSources.ts` — a separate workflow read with its own budget, merged into the test sources
  ```

- `.agents/skills/source-command-pharn-build/SKILL.md` — _dirty-before-run; not named in PLAN ## Files_
- `.agents/skills/source-command-pharn-grill/SKILL.md` — _dirty-before-run; not named in PLAN ## Files_
- `.agents/skills/source-command-pharn-loop-close/SKILL.md` — _dirty-before-run; not named in PLAN ## Files_
- `.agents/skills/source-command-pharn-loop-quick/SKILL.md` — _dirty-before-run; not named in PLAN ## Files_
- `.agents/skills/source-command-pharn-loop/SKILL.md` — _dirty-before-run; not named in PLAN ## Files_
- `.agents/skills/source-command-pharn-memory-promote/SKILL.md` — _dirty-before-run; not named in PLAN ## Files_
- `.agents/skills/source-command-pharn-plan/SKILL.md` — _dirty-before-run; not named in PLAN ## Files_
- `.agents/skills/source-command-pharn-regress/SKILL.md` — _dirty-before-run; not named in PLAN ## Files_
- `.agents/skills/source-command-pharn-review/SKILL.md` — _dirty-before-run; not named in PLAN ## Files_
- `.agents/skills/source-command-pharn-ship-close/SKILL.md` — _dirty-before-run; not named in PLAN ## Files_
- `.agents/skills/source-command-pharn-ship-quick/SKILL.md` — _dirty-before-run; not named in PLAN ## Files_
- `.agents/skills/source-command-pharn-ship/SKILL.md` — _dirty-before-run; not named in PLAN ## Files_
- `.agents/skills/source-command-pharn-spec/SKILL.md` — _dirty-before-run; not named in PLAN ## Files_
- `.agents/skills/source-command-pharn-supervise/SKILL.md` — _dirty-before-run; not named in PLAN ## Files_
- `.agents/skills/source-command-pharn-test/SKILL.md` — _dirty-before-run; not named in PLAN ## Files_
- `.agents/skills/source-command-pharn-triage/SKILL.md` — _dirty-before-run; not named in PLAN ## Files_
- `.agents/skills/source-command-pharn-verify/SKILL.md` — _dirty-before-run; not named in PLAN ## Files_
- `fixtures/test-integrity/TI11/block-filter-anchor-head/base/.github/workflows/ci.yml.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/block-filter-anchor-head/base/.github/workflows/ci.yml.txt` — merge-base copy
  ```

- `fixtures/test-integrity/TI11/block-filter-anchor-head/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/block-filter-anchor-head/change.diff` — adds a total filter to an anchored workflow
  ```

- `fixtures/test-integrity/TI11/block-filter-anchor-head/head/.github/workflows/ci.yml.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/block-filter-anchor-head/head/.github/workflows/ci.yml.txt` — HEAD copy with an anchor
  ```

- `fixtures/test-integrity/TI11/block-filter-comment-lines/base/.github/workflows/ci.yml.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/block-filter-comment-lines/base/.github/workflows/ci.yml.txt` — merge-base copy with `# CI` at column 0
  ```

- `fixtures/test-integrity/TI11/block-filter-comment-lines/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/block-filter-comment-lines/change.diff` — adds `paths-ignore: '**' # all` to a workflow with a column-0 comment
  ```

- `fixtures/test-integrity/TI11/block-filter-comment-lines/head/.github/workflows/ci.yml.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/block-filter-comment-lines/head/.github/workflows/ci.yml.txt` — HEAD copy
  ```

- `fixtures/test-integrity/TI11/block-filter-fallback-items-then-unseen/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/block-filter-fallback-items-then-unseen/change.diff` — diff only: an empty key and one item, then an unseen line
  ```

- `fixtures/test-integrity/TI11/block-filter-ignore-all/base/.github/workflows/ci.yml.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/block-filter-ignore-all/base/.github/workflows/ci.yml.txt` — merge-base copy
  ```

- `fixtures/test-integrity/TI11/block-filter-ignore-all/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/block-filter-ignore-all/change.diff` — AC-1 first diff
  ```

- `fixtures/test-integrity/TI11/block-filter-ignore-all/head/.github/workflows/ci.yml.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/block-filter-ignore-all/head/.github/workflows/ci.yml.txt` — HEAD copy
  ```

- `fixtures/test-integrity/TI11/block-filter-negation-removed/base/.github/workflows/ci.yml.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/block-filter-negation-removed/base/.github/workflows/ci.yml.txt` — merge-base copy
  ```

- `fixtures/test-integrity/TI11/block-filter-negation-removed/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/block-filter-negation-removed/change.diff` — removes `- '!src/**'` only
  ```

- `fixtures/test-integrity/TI11/block-filter-negation-removed/head/.github/workflows/ci.yml.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/block-filter-negation-removed/head/.github/workflows/ci.yml.txt` — HEAD copy
  ```

- `fixtures/test-integrity/TI11/block-filter-no-sources/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/block-filter-no-sources/change.diff` — diff only, fallback
  ```

- `fixtures/test-integrity/TI11/block-filter-paths-empty-target/base/.github/workflows/ci.yml.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/block-filter-paths-empty-target/base/.github/workflows/ci.yml.txt` — merge-base copy
  ```

- `fixtures/test-integrity/TI11/block-filter-paths-empty-target/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/block-filter-paths-empty-target/change.diff` — `paths: []` under `pull_request_target`
  ```

- `fixtures/test-integrity/TI11/block-filter-paths-empty-target/head/.github/workflows/ci.yml.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/block-filter-paths-empty-target/head/.github/workflows/ci.yml.txt` — HEAD copy
  ```

- `fixtures/test-integrity/TI11/block-filter-removed-unreadable-head/base/.github/workflows/ci.yml.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/block-filter-removed-unreadable-head/base/.github/workflows/ci.yml.txt` — merge-base copy
  ```

- `fixtures/test-integrity/TI11/block-filter-removed-unreadable-head/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/block-filter-removed-unreadable-head/change.diff` — removes `- 'src/**'` only
  ```

- `fixtures/test-integrity/TI11/block-filter-removed-unreadable-head/head/.github/workflows/ci.yml.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/block-filter-removed-unreadable-head/head/.github/workflows/ci.yml.txt` — HEAD copy with an anchor
  ```

- `fixtures/test-integrity/TI11/pass-filter-already-total-comment/base/.github/workflows/ci.yml.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/pass-filter-already-total-comment/base/.github/workflows/ci.yml.txt` — merge-base copy
  ```

- `fixtures/test-integrity/TI11/pass-filter-already-total-comment/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/pass-filter-already-total-comment/change.diff` — total in both copies, a comment added
  ```

- `fixtures/test-integrity/TI11/pass-filter-already-total-comment/head/.github/workflows/ci.yml.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/pass-filter-already-total-comment/head/.github/workflows/ci.yml.txt` — HEAD copy
  ```

- `fixtures/test-integrity/TI11/pass-filter-already-total-respelled/base/.github/workflows/ci.yml.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/pass-filter-already-total-respelled/base/.github/workflows/ci.yml.txt` — merge-base copy
  ```

- `fixtures/test-integrity/TI11/pass-filter-already-total-respelled/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/pass-filter-already-total-respelled/change.diff` — `**` respelled as `**/*`
  ```

- `fixtures/test-integrity/TI11/pass-filter-already-total-respelled/head/.github/workflows/ci.yml.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/pass-filter-already-total-respelled/head/.github/workflows/ci.yml.txt` — HEAD copy
  ```

- `fixtures/test-integrity/TI11/pass-filter-branches-all/base/.github/workflows/ci.yml.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/pass-filter-branches-all/base/.github/workflows/ci.yml.txt` — merge-base copy
  ```

- `fixtures/test-integrity/TI11/pass-filter-branches-all/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/pass-filter-branches-all/change.diff` — `branches: ['**']` under `pull_request:`
  ```

- `fixtures/test-integrity/TI11/pass-filter-branches-all/head/.github/workflows/ci.yml.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/pass-filter-branches-all/head/.github/workflows/ci.yml.txt` — HEAD copy
  ```

- `fixtures/test-integrity/TI11/pass-filter-cargo-test/base/.github/workflows/ci.yml.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/pass-filter-cargo-test/base/.github/workflows/ci.yml.txt` — merge-base copy
  ```

- `fixtures/test-integrity/TI11/pass-filter-cargo-test/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/pass-filter-cargo-test/change.diff` — only `cargo test`, gains a total filter
  ```

- `fixtures/test-integrity/TI11/pass-filter-cargo-test/head/.github/workflows/ci.yml.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/pass-filter-cargo-test/head/.github/workflows/ci.yml.txt` — HEAD copy
  ```

- `fixtures/test-integrity/TI11/pass-filter-comment-glob/base/.github/workflows/ci.yml.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/pass-filter-comment-glob/base/.github/workflows/ci.yml.txt` — merge-base copy with a column-0 comment
  ```

- `fixtures/test-integrity/TI11/pass-filter-comment-glob/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/pass-filter-comment-glob/change.diff` — adds `paths-ignore: ['docs/**'] # '**'`; the comment is stripped
  ```

- `fixtures/test-integrity/TI11/pass-filter-comment-glob/head/.github/workflows/ci.yml.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/pass-filter-comment-glob/head/.github/workflows/ci.yml.txt` — HEAD copy
  ```

- `fixtures/test-integrity/TI11/pass-filter-empty-trigger-untouched/base/.github/workflows/ci.yml.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/pass-filter-empty-trigger-untouched/base/.github/workflows/ci.yml.txt` — merge-base copy
  ```

- `fixtures/test-integrity/TI11/pass-filter-empty-trigger-untouched/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/pass-filter-empty-trigger-untouched/change.diff` — `pull_request: {}` beside another change
  ```

- `fixtures/test-integrity/TI11/pass-filter-empty-trigger-untouched/head/.github/workflows/ci.yml.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/pass-filter-empty-trigger-untouched/head/.github/workflows/ci.yml.txt` — HEAD copy
  ```

- `fixtures/test-integrity/TI11/pass-filter-fallback-empty-key-items/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/pass-filter-fallback-empty-key-items/change.diff` — diff only: an empty key, added items, then an added sibling key
  ```

- `fixtures/test-integrity/TI11/pass-filter-github-root/base/.github/ci.yml.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/pass-filter-github-root/base/.github/ci.yml.txt` — merge-base copy
  ```

- `fixtures/test-integrity/TI11/pass-filter-github-root/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/pass-filter-github-root/change.diff` — `.github/ci.yml`
  ```

- `fixtures/test-integrity/TI11/pass-filter-github-root/head/.github/ci.yml.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/pass-filter-github-root/head/.github/ci.yml.txt` — HEAD copy
  ```

- `fixtures/test-integrity/TI11/pass-filter-ignore-docs/base/.github/workflows/ci.yml.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/pass-filter-ignore-docs/base/.github/workflows/ci.yml.txt` — merge-base copy
  ```

- `fixtures/test-integrity/TI11/pass-filter-ignore-docs/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/pass-filter-ignore-docs/change.diff` — `paths-ignore: ['docs/**']`
  ```

- `fixtures/test-integrity/TI11/pass-filter-ignore-docs/head/.github/workflows/ci.yml.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/pass-filter-ignore-docs/head/.github/workflows/ci.yml.txt` — HEAD copy
  ```

- `fixtures/test-integrity/TI11/pass-filter-ignore-negated/base/.github/workflows/ci.yml.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/pass-filter-ignore-negated/base/.github/workflows/ci.yml.txt` — merge-base copy
  ```

- `fixtures/test-integrity/TI11/pass-filter-ignore-negated/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/pass-filter-ignore-negated/change.diff` — `paths-ignore: ['**', '!src/**']`
  ```

- `fixtures/test-integrity/TI11/pass-filter-ignore-negated/head/.github/workflows/ci.yml.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/pass-filter-ignore-negated/head/.github/workflows/ci.yml.txt` — HEAD copy
  ```

- `fixtures/test-integrity/TI11/pass-filter-ignore-slash-glob/base/.github/workflows/ci.yml.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/pass-filter-ignore-slash-glob/base/.github/workflows/ci.yml.txt` — merge-base copy
  ```

- `fixtures/test-integrity/TI11/pass-filter-ignore-slash-glob/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/pass-filter-ignore-slash-glob/change.diff` — `paths-ignore: ['/**']`
  ```

- `fixtures/test-integrity/TI11/pass-filter-ignore-slash-glob/head/.github/workflows/ci.yml.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/pass-filter-ignore-slash-glob/head/.github/workflows/ci.yml.txt` — HEAD copy
  ```

- `fixtures/test-integrity/TI11/pass-filter-ignore-star/base/.github/workflows/ci.yml.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/pass-filter-ignore-star/base/.github/workflows/ci.yml.txt` — merge-base copy
  ```

- `fixtures/test-integrity/TI11/pass-filter-ignore-star/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/pass-filter-ignore-star/change.diff` — `paths-ignore: ['*']`
  ```

- `fixtures/test-integrity/TI11/pass-filter-ignore-star/head/.github/workflows/ci.yml.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/pass-filter-ignore-star/head/.github/workflows/ci.yml.txt` — HEAD copy
  ```

- `fixtures/test-integrity/TI11/pass-filter-make-test/base/.github/workflows/ci.yml.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/pass-filter-make-test/base/.github/workflows/ci.yml.txt` — merge-base copy
  ```

- `fixtures/test-integrity/TI11/pass-filter-make-test/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/pass-filter-make-test/change.diff` — only `make test`, gains a total filter
  ```

- `fixtures/test-integrity/TI11/pass-filter-make-test/head/.github/workflows/ci.yml.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/pass-filter-make-test/head/.github/workflows/ci.yml.txt` — HEAD copy
  ```

- `fixtures/test-integrity/TI11/pass-filter-matrix-include/base/.github/workflows/ci.yml.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/pass-filter-matrix-include/base/.github/workflows/ci.yml.txt` — merge-base copy
  ```

- `fixtures/test-integrity/TI11/pass-filter-matrix-include/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/pass-filter-matrix-include/change.diff` — a filter that is not total beside `include: [{…}]`
  ```

- `fixtures/test-integrity/TI11/pass-filter-matrix-include/head/.github/workflows/ci.yml.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/pass-filter-matrix-include/head/.github/workflows/ci.yml.txt` — HEAD copy
  ```

- `fixtures/test-integrity/TI11/pass-filter-nested-workflow-dir/base/.github/workflows/sub/ci.yml.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/pass-filter-nested-workflow-dir/base/.github/workflows/sub/ci.yml.txt` — merge-base copy
  ```

- `fixtures/test-integrity/TI11/pass-filter-nested-workflow-dir/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/pass-filter-nested-workflow-dir/change.diff` — `.github/workflows/sub/ci.yml`
  ```

- `fixtures/test-integrity/TI11/pass-filter-nested-workflow-dir/head/.github/workflows/sub/ci.yml.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/pass-filter-nested-workflow-dir/head/.github/workflows/sub/ci.yml.txt` — HEAD copy
  ```

- `fixtures/test-integrity/TI11/pass-filter-paths-negation-first/base/.github/workflows/ci.yml.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/pass-filter-paths-negation-first/base/.github/workflows/ci.yml.txt` — merge-base copy
  ```

- `fixtures/test-integrity/TI11/pass-filter-paths-negation-first/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/pass-filter-paths-negation-first/change.diff` — `paths: ['!**', 'src/**']`
  ```

- `fixtures/test-integrity/TI11/pass-filter-paths-negation-first/head/.github/workflows/ci.yml.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/pass-filter-paths-negation-first/head/.github/workflows/ci.yml.txt` — HEAD copy
  ```

- `fixtures/test-integrity/TI11/pass-filter-paths-null/base/.github/workflows/ci.yml.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/pass-filter-paths-null/base/.github/workflows/ci.yml.txt` — merge-base copy
  ```

- `fixtures/test-integrity/TI11/pass-filter-paths-null/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/pass-filter-paths-null/change.diff` — `paths: null`
  ```

- `fixtures/test-integrity/TI11/pass-filter-paths-null/head/.github/workflows/ci.yml.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/pass-filter-paths-null/head/.github/workflows/ci.yml.txt` — HEAD copy
  ```

- `fixtures/test-integrity/TI11/pass-filter-paths-src/base/.github/workflows/ci.yml.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/pass-filter-paths-src/base/.github/workflows/ci.yml.txt` — merge-base copy
  ```

- `fixtures/test-integrity/TI11/pass-filter-paths-src/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/pass-filter-paths-src/change.diff` — `paths: ['src/**']`
  ```

- `fixtures/test-integrity/TI11/pass-filter-paths-src/head/.github/workflows/ci.yml.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/pass-filter-paths-src/head/.github/workflows/ci.yml.txt` — HEAD copy
  ```

- `fixtures/test-integrity/TI11/pass-filter-paths-tilde/base/.github/workflows/ci.yml.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/pass-filter-paths-tilde/base/.github/workflows/ci.yml.txt` — merge-base copy
  ```

- `fixtures/test-integrity/TI11/pass-filter-paths-tilde/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/pass-filter-paths-tilde/change.diff` — `paths: ~`
  ```

- `fixtures/test-integrity/TI11/pass-filter-paths-tilde/head/.github/workflows/ci.yml.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/pass-filter-paths-tilde/head/.github/workflows/ci.yml.txt` — HEAD copy
  ```

- `fixtures/test-integrity/TI11/pass-filter-push-only/base/.github/workflows/ci.yml.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/pass-filter-push-only/base/.github/workflows/ci.yml.txt` — merge-base copy
  ```

- `fixtures/test-integrity/TI11/pass-filter-push-only/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/pass-filter-push-only/change.diff` — a total filter under `push:` only
  ```

- `fixtures/test-integrity/TI11/pass-filter-push-only/head/.github/workflows/ci.yml.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/pass-filter-push-only/head/.github/workflows/ci.yml.txt` — HEAD copy
  ```

- `fixtures/test-integrity/TI11/pass-filter-run-echo-glob/base/.github/workflows/ci.yml.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/pass-filter-run-echo-glob/base/.github/workflows/ci.yml.txt` — merge-base copy
  ```

- `fixtures/test-integrity/TI11/pass-filter-run-echo-glob/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/pass-filter-run-echo-glob/change.diff` — `run: echo a,**`
  ```

- `fixtures/test-integrity/TI11/pass-filter-run-echo-glob/head/.github/workflows/ci.yml.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/pass-filter-run-echo-glob/head/.github/workflows/ci.yml.txt` — HEAD copy
  ```

- `fixtures/test-integrity/TI11/pass-filter-tags-all/base/.github/workflows/ci.yml.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/pass-filter-tags-all/base/.github/workflows/ci.yml.txt` — merge-base copy
  ```

- `fixtures/test-integrity/TI11/pass-filter-tags-all/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/pass-filter-tags-all/change.diff` — `tags: ['**']` under `pull_request:`
  ```

- `fixtures/test-integrity/TI11/pass-filter-tags-all/head/.github/workflows/ci.yml.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/pass-filter-tags-all/head/.github/workflows/ci.yml.txt` — HEAD copy
  ```

- `fixtures/test-integrity/TI11/pass-filter-with-path-glob/base/.github/workflows/ci.yml.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/pass-filter-with-path-glob/base/.github/workflows/ci.yml.txt` — merge-base copy
  ```

- `fixtures/test-integrity/TI11/pass-filter-with-path-glob/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/pass-filter-with-path-glob/change.diff` — `path: '**'` under `with:`
  ```

- `fixtures/test-integrity/TI11/pass-filter-with-path-glob/head/.github/workflows/ci.yml.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI11/pass-filter-with-path-glob/head/.github/workflows/ci.yml.txt` — HEAD copy
  ```

- `packages/cli/test/ac-ti11pf-cli.test.ts` — _not named in PLAN ## Files_
- `packages/core/src/signals/filterTotality.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/signals/filterTotality.ts` — new: `filterIsTotal`, the totality rule
  ```

- `packages/core/src/signals/ti11Filters.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/signals/ti11Filters.ts` — new: `detectTI11Filters`, the readable path, the fallback and the two sentences
  ```

- `packages/core/src/signals/workflowFilterTokens.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/signals/workflowFilterTokens.ts` — new: the fallback tokenizer
  ```

- `packages/core/src/signals/workflowFilters.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/signals/workflowFilters.ts` — new: the filter reader, with the CRLF, comment and key-trim rules
  ```

- `packages/core/src/workflowSources.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/workflowSources.ts` — new: `selectWorkflowSourcePaths` and `mergeWorkflowSources`
  ```

- `packages/core/test/ac-ti11pf-comments.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti11pf-docs.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti11pf-fallback-empty-key.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti11pf-fallback-globs.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti11pf-growth.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti11pf-ignore-all.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti11pf-key-spaces.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti11pf-limits.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti11pf-modes.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti11pf-no-copy.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti11pf-paths-total.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti11pf-precedence.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti11pf-readable-shapes.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti11pf-removed-only.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti11pf-removed-unreadable-head.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti11pf-renamed.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti11pf-repeated-key.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti11pf-size-limits-docs.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti11pf-spellings.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti11pf-test-step-moved.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti11pf-unreadable-shapes.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ti11-filter-reader.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/ti11-filter-reader.test.ts` — new: reader, totality and tokenizer unit tests, comments and key spaces included
  ```

- `packages/core/test/ti11-path-filter-fixtures.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/ti11-path-filter-fixtures.test.ts` — new: runs every `block-filter-*` and `pass-filter-*` case, plus the CRLF case
  ```

- `packages/core/test/ti11-workflow-source-select.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/ti11-workflow-source-select.test.ts` — new: the workflow source selection and the merge
  ```

- `packages/node-io/test/ti11-workflow-sources-gather.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/node-io/test/ti11-workflow-sources-gather.test.ts` — new: separate budgets and fixed `gitBatch` call counts in real git
  ```

- `pharn/features/ti11-total-path-filter/AC-TESTS.lock.json` — _not named in PLAN ## Files_
- `pharn/features/ti11-total-path-filter/AC-TESTS.md` — _not named in PLAN ## Files_
- `pharn/features/ti11-total-path-filter/BUILD.md` — _not named in PLAN ## Files_
- `pharn/features/ti11-total-path-filter/GRILL.a1.md` — _not named in PLAN ## Files_
- `pharn/features/ti11-total-path-filter/GRILL.md` — _not named in PLAN ## Files_
- `pharn/features/ti11-total-path-filter/GRILL.r1.a1.md` — _not named in PLAN ## Files_
- `pharn/features/ti11-total-path-filter/GRILL.r1.md` — _not named in PLAN ## Files_
- `pharn/features/ti11-total-path-filter/GRILL.r2.a1.md` — _not named in PLAN ## Files_
- `pharn/features/ti11-total-path-filter/GRILL.r2.md` — _not named in PLAN ## Files_
- `pharn/features/ti11-total-path-filter/LOOP.md` — _not named in PLAN ## Files_
- `pharn/features/ti11-total-path-filter/PLAN.a1.md` — _not named in PLAN ## Files_
- `pharn/features/ti11-total-path-filter/PLAN.md` — _not named in PLAN ## Files_
- `pharn/features/ti11-total-path-filter/PLAN.r1.a1.md` — _not named in PLAN ## Files_
- `pharn/features/ti11-total-path-filter/PLAN.r1.md` — _not named in PLAN ## Files_
- `pharn/features/ti11-total-path-filter/PLAN.r2.a1.md` — _not named in PLAN ## Files_
- `pharn/features/ti11-total-path-filter/PLAN.r2.md` — _not named in PLAN ## Files_
- `pharn/features/ti11-total-path-filter/REGRESSION.md` — _not named in PLAN ## Files_
- `pharn/features/ti11-total-path-filter/SPEC.a1.md` — _not named in PLAN ## Files_
- `pharn/features/ti11-total-path-filter/SPEC.md` — _not named in PLAN ## Files_
- `pharn/features/ti11-total-path-filter/SUPERVISOR.a1.json` — _not named in PLAN ## Files_
- `pharn/features/ti11-total-path-filter/VERIFY.md` — _not named in PLAN ## Files_
- `pharn/features/ti11-total-path-filter/cost.json` — _not named in PLAN ## Files_
- `pharn/features/ti11-total-path-filter/grill-findings.a1.json` — _not named in PLAN ## Files_
- `pharn/features/ti11-total-path-filter/grill-findings.json` — _not named in PLAN ## Files_
- `pharn/features/ti11-total-path-filter/grill-findings.r1.a1.json` — _not named in PLAN ## Files_
- `pharn/features/ti11-total-path-filter/grill-findings.r1.json` — _not named in PLAN ## Files_
- `pharn/features/ti11-total-path-filter/grill-findings.r2.a1.json` — _not named in PLAN ## Files_
- `pharn/features/ti11-total-path-filter/grill-findings.r2.json` — _not named in PLAN ## Files_
- `pharn/features/ti11-total-path-filter/grill-triage.a1.json` — _not named in PLAN ## Files_
- `pharn/features/ti11-total-path-filter/grill-triage.json` — _not named in PLAN ## Files_
- `pharn/features/ti11-total-path-filter/grill-triage.r1.a1.json` — _not named in PLAN ## Files_
- `pharn/features/ti11-total-path-filter/grill-triage.r1.json` — _not named in PLAN ## Files_
- `pharn/features/ti11-total-path-filter/grill-triage.r2.a1.json` — _not named in PLAN ## Files_
- `pharn/features/ti11-total-path-filter/grill-triage.r2.json` — _not named in PLAN ## Files_
- `pharn/features/ti11-total-path-filter/regression-report.json` — _not named in PLAN ## Files_
- `pharn/features/ti11-total-path-filter/verify-report.json` — _not named in PLAN ## Files_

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
  AC-1  integration  passed  delivered  packages/core/test/ac-ti11pf-ignore-all.test.ts::TI11: a pull request path filter that ignores every path › AC-1: paths-ignore ['**'], ["**/*"] and a '**/**' item added under pull_request each give one block TI11 at the key line, an error message and a failed verdict
  AC-2  integration  passed  delivered  packages/core/test/ac-ti11pf-paths-total.test.ts::TI11: a pull_request_target paths filter that matches no path › AC-2: paths [], only negations, and a last !**, !**/* or !**/** added under pull_request_target each give one block TI11 at the paths key line
  AC-3  integration  passed  delivered  packages/core/test/ac-ti11pf-spellings.test.ts::TI11: spellings of a total paths-ignore filter › AC-3: quoted keys, spaces in brackets, a scalar value, a trailing comma and a byte order mark each give one block TI11 read in full
  AC-4  integration  passed  delivered  packages/core/test/ac-ti11pf-modes.test.ts::TI11: a total path filter follows the test-integrity mode › AC-4: block gives a block signal, an error message and a failed verdict; warn gives warn; off gives no signal and a passing test-integrity verdict
  AC-5  integration  passed  delivered  packages/core/test/ac-ti11pf-precedence.test.ts::TI11: nothing the pull request carries lowers a total path filter's block › AC-5: with the input block, a .pharn/ci.yml in the diff setting mode warn, and separately a file: policy setting TI11 to warn, the TI11 signal stays block and the verdict fails
  AC-6  integration  passed  delivered  packages/core/test/ac-ti11pf-removed-only.test.ts::TI11: a path filter made total by removed lines only › AC-6: removing the '!src/**' exception after '**', or the one positive 'src/**' before '!docs/**', gives one block TI11 read in full
  AC-7  integration  passed  delivered  packages/core/test/ac-ti11pf-repeated-key.test.ts::TI11: a repeated path filter key › AC-7: a second paths-ignore ['**'] added beside a kept paths-ignore ['docs/**'] under pull_request gives one block TI11
  AC-8  integration  passed  delivered  packages/core/test/ac-ti11pf-test-step-moved.test.ts::TI11: a total filter beside a test step moved to another workflow › AC-8: ci.yml losing its test step and gaining paths-ignore ['**'] while an added test.yml gains the step gives a block TI11 filter signal on ci.yml
  AC-9  integration  passed  delivered  packages/core/test/ac-ti11pf-renamed.test.ts::TI11: a total filter added in a renamed workflow › AC-9: ci.yml renamed to tests.yml with paths-ignore ['**'] added gives one block TI11 on tests.yml read in full
  AC-10  integration  passed  delivered  packages/core/test/ac-ti11pf-unreadable-shapes.test.ts::TI11: a workflow the filter reader cannot follow fails closed on the added lines › AC-10: each shape the reader cannot follow, with a total filter or glob added under pull_request, gives one block TI11 that says the workflow could not be read in full and a message naming it
  AC-11  integration  passed  delivered  packages/core/test/ac-ti11pf-readable-shapes.test.ts::TI11: shapes the filter reader still follows › AC-11: pull_request: {}, a one-line matrix include and quotes holding '' and \" stay readable, and paths-ignore ['**'] added under pull_request_target gives one block TI11 read in full
  AC-12  integration  passed  delivered  packages/core/test/ac-ti11pf-no-copy.test.ts::TI11: a total filter on a workflow with no HEAD copy › AC-12: with no test sources, an unavailable head side, or the HEAD copy dropped as too-large, over-file-cap, over-total-cap or missing, paths-ignore ['**'] added under pull_request gives one block TI11 that says it could not be read in full
  AC-13  integration  passed  delivered  packages/core/test/ac-ti11pf-fallback-globs.test.ts::TI11: an added total glob on a workflow that could not be read in full › AC-13: with no test sources, each added total glob, under any key and in a block list, a multi-line flow list or a flow mapping, gives one block TI11 that says it could not be read in full
  AC-14  integration  passed  delivered  packages/core/test/ac-ti11pf-fallback-empty-key.test.ts::TI11: an added empty paths-ignore key over items the fallback cannot see › AC-14: with no test sources, an added empty paths-ignore key under pull_request followed by an unchanged item, directly or after an added blank or comment line, gives one block TI11 that says it could not be read in full
  AC-15  integration  passed  delivered  packages/core/test/ac-ti11pf-removed-unreadable-head.test.ts::TI11: a filter item removed from a workflow whose HEAD copy cannot be read in full › AC-15: removing the 'src/**' item of a pull_request paths filter, with the HEAD copy holding a tab-indented line, gives one block TI11 at the removed line's old number that says it could not be read in full
  AC-16  integration  passed  delivered  packages/core/test/ac-ti11pf-growth.test.ts::TI11: the path filter reader stays linear on hostile workflows › AC-16: each hostile shape at 100,000 and 400,000 characters gives one schema-valid TI11 filter signal, no call takes 15 s of CPU, and the larger copy takes less than eight times as long
  AC-17  integration  passed  delivered  packages/cli/test/ac-ti11pf-cli.test.ts::TI11: a total path filter through the CLI over a real repository › AC-17: a feature commit adding paths-ignore ['**'] under pull_request gives a block TI11 on the workflow read in full, and the CLI exits 1
  AC-18  unit  passed  delivered  packages/core/test/ac-ti11pf-limits.test.ts::docs/LIMITS.md names what the TI11 path filter rule misses › AC-18: the Triggers by token bullet no longer defers the path filter, and What TI11 misses holds one bullet naming the fallback and every listed miss
  AC-19  unit  passed  delivered  packages/core/test/ac-ti11pf-docs.test.ts::the documents name the TI11 path filter rule › AC-19: the output code row and the signal table row say matches every path, threat-model C7 and residual 14 say could not be read in full, and the Unreleased changelog names CORE-622
  AC-20  integration  passed  delivered  packages/core/test/ac-ti11pf-comments.test.ts::TI11: comments around a total path filter › AC-20: a trailing comment after a scalar or a flow list, a '#' inside quotes, and a column-0 comment between block items each leave the filter total and readable
  AC-21  integration  passed  delivered  packages/core/test/ac-ti11pf-key-spaces.test.ts::TI11: spaces before a key's colon › AC-21: paths-ignore :, 'paths-ignore' : and paths : under pull_request, and a filter under on : / pull_request_target :, each give one block TI11 read in full
  AC-22  unit  passed  delivered  packages/core/test/ac-ti11pf-size-limits-docs.test.ts::docs/LIMITS.md section 8 names every capped read › AC-22: the intro of 8. Size limits no longer says only the test files are capped, and names the workflows and the manifests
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
- The earlier runs' environmental red (a vitest timeout under a load of ~47) did not recur: the entry gates were green
  on a fresh measure.
- The first front escalated three times on documentation and reader-rule gaps: YAML comments, a space before a
  key's colon, and the section 8 "Only" wording. The supervisor answered them with three added criteria, not a stop.
```

### learned

```text
- The build agent reported (DATA, unchecked) one Bash-authored edit, a Python one-off on
  `packages/core/src/signals/workflowFilters.ts` inside the declared scope. It also reported running
  `check-plan-spec-agree.mjs` after the build rather than before it. Verify's reconcile gate passed.
- The plan routes workflow copies through a separate node-io read, with its own 200-file / 16 MiB budget, and merges
  them into the test sources.
```

### next_steps

```text
Open the PR from this branch. Two follow-ups were named by the grill and the plan (DATA):

- The existing "Moved steps" bullet in `docs/LIMITS.md` is wrong for a local reusable workflow added in the same
  diff. It needs a person's decision: fix it in this PR, or file a follow-up ticket.
- The TI11 row of the private `product/TEST-INTEGRITY-SPEC.md` needs updating for the coordinator.
```
