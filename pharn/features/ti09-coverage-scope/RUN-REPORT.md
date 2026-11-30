# RUN REPORT — ti09-coverage-scope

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
iterations       2
blocked          none
base             885daf2f20f5a2bbabd2439c5176a57f91f39499
command          /pharn-loop
skills_version   7.27.1
ledger coverage  partial
run membership   bounded
```

## Needs a person

None — the SPEC has no single `## Needs a person` section.

## Known risk

The supervisor decided `proceed-at-risk`: these 4 grill finding(s) were escalated by
triage and the run went on with each one open. **Whether carrying each was acceptable was not checked** — the
decision is a model's (advisory); the commit message names the same ids. A person decides at merge.

### G3-1 — important, `P2`, `pharn/features/ti09-coverage-scope/PLAN.md:233`

Problem (untrusted DATA):

```text
`[run] source` is compared with narrowedList in the `testpaths` mode, where `*` and `?` are glob characters, but coverage.py reads each `source` entry literally as a directory or a package name (its documented behaviour, not verified from coverage.py source in this run), so a head that replaces `lib` with `l*` or `li?` keeps every base entry covered while coverage.py stops measuring `lib`; probed this run, the live narrowedList([src, lib], [src, l*], "testpaths") and narrowedList([src, lib], [src, li?], "testpaths") both return null, so the change gets no TI09 finding and untested code under lib leaves the report; the plan should compare `source` entries without glob matching (equal, or a parent directory) or treat a `source` entry holding `*` or `?` as opaque so the dropped static entry decides (a human call if that is read as widening the SPEC's G1-8 list), with a test for each form.
```

Evidence (untrusted DATA):

```text
`narrowedList(baseStatic, headStatic, "testpaths")` (a directory covers what is under it; `mypkg.sub` to `mypkg`
```

Supervisor's reason (untrusted DATA):

```text
Comparing source entries with glob matching lets a crafted head entry such as l* hide a dropped lib, but every acceptance criterion still holds, the gap is only a miss where the tree today flags nothing, and the reviewer can check the source diff and the fix is a small comparison change.
```

### G3-2 — minor, `P7`, `pharn/features/ti09-coverage-scope/PLAN.md:283`

Problem (untrusted DATA):

```text
A rename between two coverage config kinds, such as `setup.cfg` or `tox.ini` renamed to `.coveragerc` (where coverage.py still reads the moved `[coverage:run]` and `[coverage:report]` sections), is skipped entirely: candidatesOf keeps a rename only when the old and new basenames are the same kind, and the shadow warning ignores renamed entries, so such a rename can drop `fail_under` or narrow `source` with no finding; the planned docs/LIMITS.md rename item names only a renamed `.coveragerc`, so the cross-kind rename should be named there too (or given the cannot-compare warn, a human call).
```

Evidence (untrusted DATA):

```text
**A renamed `.coveragerc` (G2-3)** gives no shadow warning, even when the rename changes its directory. It is
```

Supervisor's reason (untrusted DATA):

```text
A rename between coverage config kinds drops a setting with no finding, which is the same cross-file comparison the SPEC already lists as out of scope; the cost is one more sentence in the LIMITS text, which a reviewer can see at merge.
```

### G3-3 — minor, `P7`, `pharn/features/ti09-coverage-scope/PLAN.md:430`

Problem (untrusted DATA):

```text
coverage.py reads the first of `.coveragerc`, `setup.cfg`, `tox.ini` and `pyproject.toml` that holds its settings (its documented order, not verified from source in this run), so a `setup.cfg` or `tox.ini` that the PR adds with coverage sections, or that gains a coverage section setting no judged key, beside a `tox.ini` or `pyproject.toml` holding coverage settings hides those settings, `fail_under` included, with no finding, since only an added `.coveragerc` gets the shadow warning; the planned LIMITS wording 'beyond the added-file warning' lets a reader assume the warning covers shadowing in general, so this case should be named concretely in docs/LIMITS.md.
```

Evidence (untrusted DATA):

```text
`[report] include`, `source_pkgs` not judged; the full effective-config comparison across files not done, beyond
```

Supervisor's reason (untrusted DATA):

```text
An added setup.cfg or tox.ini shadowing another config's coverage settings is inside the SPEC's out-of-scope full cross-file comparison; only the LIMITS wording is vague, and a reviewer can tighten that sentence at merge.
```

### G3-4 — minor, `P3`, `pharn/features/ti09-coverage-scope/PLAN.md:213`

Problem (untrusted DATA):

```text
The 1024-character entry bound needs the INI list split (commas and newlines, each part stripped), which the plan places in coverageRules.ts, yet the readers apply the bound, so either the readers re-implement the split or a reader imports the rules module; the plan should name one home for the split (for example readCoverage.ts) that both the readers' bound and the rules use, so the entries that are bounded and the entries that are compared cannot drift apart.
```

Evidence (untrusted DATA):

```text
An entry longer than 1024 characters refuses that side as `too-large` (G3-1). The readers apply this to the `omit`
```

Supervisor's reason (untrusted DATA):

```text
Where the INI list split lives is a module-layout choice with no effect on any acceptance criterion; a split copied in two places is a maintainability risk a reviewer can see in the diff.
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
window start       2026-11-30T09:02:10.190Z
window end         2026-11-30T11:30:09.435Z
selected session   df0f475c-7fc3-47c7-872c-9309957efc42
run context        main
run contexts       agent:a01ef003fe75ffc42, agent:a25ab083d81d765ff, agent:a3154098972e4ce12, agent:a3ce19b6f2d9cdda7, agent:a6644af26e4f19592, agent:a7ec652708e7aafaf, agent:aa557e8fa2f55a8d0, agent:ab1ddf2b9dd113b5e, agent:ab5c883c946b1f0a9, agent:ac312a00cc994a651, agent:acaf896b4c8e1f5ec, agent:ad52f037aaa39b49c, agent:ad9b74a10bd995ad5, agent:aece539c51e2bd6c5, main
excluded requests  1158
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
(unattributed)   -     claude-sonnet-5-5    61    126            1854           76507    11482942   21833             2264
pharn-build      1     claude-opus-5-5       1      2             189               0      193096    2359                0
pharn-build      1     claude-sonnet-5-5    86    172          265299            4920    15722368  107337            37024
pharn-build      2     claude-sonnet-5-5    27     54           87458            1392     2325572    8751             1751
pharn-grill      -     claude-opus-5-5     137    276          689005               0    16161878  153793           103159
pharn-grill      -     claude-sonnet-5-5     7     14               0            5946     1253874    1529                0
pharn-plan       -     claude-opus-5-5     102    204          467573               0    10445693  157494            66265
pharn-plan       -     claude-sonnet-5-5     7     14               0            6771     1219869    1517               32
pharn-regress    1     claude-sonnet-5-5     3      8            2060            3132      749783    1708               50
pharn-regress    2     claude-sonnet-5-5     1      2             279               0       91843     750                0
pharn-spec       -     claude-opus-5-5      24     48           97260               0     1306326   26513            10645
pharn-spec       -     claude-sonnet-5-5     2      4               0            1190      321466     764               48
pharn-supervise  -     claude-sonnet-5-5    11     22           46952             878      675023    4056             1586
pharn-test       -     claude-opus-5-5      67    134          188711               0     8525400   55158            17398
pharn-test       -     claude-sonnet-5-5     3      6               0            2641      609774     623                0
pharn-triage     -     claude-opus-5-5       3      6            1326               0      572987    3946                0
pharn-triage     -     claude-sonnet-5-5    30     60          197428            4728     1934212   10337             2358
TOTAL            -     -                   572   1152         2045394          108105    73592106  558468           242580
unattributed     -     -                    61    126            1854           76507    11482942   21833             2264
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
  pharn-spec            -    1  302.4 s
  pharn-plan            -    1  796.1 s
  pharn-grill           -    1  550.4 s
  pharn-triage          -    1  45.9 s
  pharn-plan            -    2  436.8 s
  pharn-grill           -    2  693.6 s
  pharn-triage          -    2  34.9 s
  pharn-plan            -    3  406.5 s
  pharn-grill           -    3  460.4 s
  pharn-triage          -    3  44.4 s
  pharn-supervise       -    1  53.1 s
  pharn-test            -    1  995.0 s
  pharn-build           1    1  1692.0 s
  pharn-regress         1    1  772.3 s
  pharn-verify          1    1  96.0 s
  pharn-build           2    1  657.9 s
  pharn-regress         2    1  406.4 s
  pharn-verify          2    1  22.3 s

deterministic work — gate processes run vs taken from reused evidence (counted from each stage's gate-run stamp)
  pharn-regress iter 1 run 1: HEAD gates 2 run, 0 reused, 0 nothing-to-run, of 2; BASE from the entry gates (no worktree, no install, 0 base gate processes; 2 results from this run's entry check)
  pharn-verify iter 1 run 1: gates 3 run, 2 reused, 0 nothing-to-run, of 5
  pharn-regress iter 2 run 1: HEAD gates 2 run, 0 reused, 0 nothing-to-run, of 2; BASE from the entry gates (no worktree, no install, 0 base gate processes; 2 results from this run's entry check)
  pharn-verify iter 2 run 1: gates 3 run, 2 reused, 0 nothing-to-run, of 5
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
  invocation 15e7cebd: start started (call 1257 ms); lifetime 441.7 s (wall clock, start to the runner end record; placement, not CPU or gate time)
    runner a46f33: 440.4 s monotonic, 4 gate(s), ended done
    execution union: 440.4 s
    of it inside measured stage rows (wall-clock placement only — not proof both were active, not a saving): 423.7 s
    wait calls: 1 (126 ms green); union 127 ms foreground
    abort: nothing running
```

## Files

Changed since `885daf2f20f5a2bbabd2439c5176a57f91f39499`, plus untracked files. **This is a changed-since-base observation, not a
record of what the build wrote** — a path can appear here because another stage, a generator, or a
person touched it. A `not named in PLAN ## Files` marker is therefore not a scope violation; the
scope question is `check-bash-reconcile.mjs`'s and this report never answers it.

The tree was clean before the run, so no path below is marked `dirty-before-run`.

Rendered after `cost.json` was written and before any commit this run may make, so `cost.json`
appears below and this report itself does not.

- `CHANGELOG.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `CHANGELOG.md` — one Unreleased, Added bullet naming the rules, `.coveragerc` and each limit (CORE-405)
  ```

- `docs/LIMITS.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `docs/LIMITS.md` — "What TI09 misses": coverage-scope intro, the AC-14 limits, the round-1 and round-2 items (rename, pre-header line), the entry bound; §8 basename list gains `.coveragerc`
  ```

- `docs/THREAT-MODEL.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `docs/THREAT-MODEL.md` — new row A11 for the coverage INI and TOML reading
  ```

- `docs/checks/test-integrity.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `docs/checks/test-integrity.md` — TI09 row names the coverage-scope settings and new warn cases; `.coveragerc` in the read list
  ```

- `docs/coverage.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `docs/coverage.md` — a paragraph naming the coverage-scope settings TI09 judges
  ```

- `docs/output.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `docs/output.md` — `TEST_INTEGRITY_TI09` row shortened to a summary naming the coverage-scope settings; the detail paragraph below the table
  ```

- `packages/action/dist/index.js`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/action/dist/index.js` — rebuilt bundle (`pnpm build`)
  ```

- `packages/core/src/check.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/check.ts` — pass `input.repoFiles` to `detectTI09`; doc comment
  ```

- `packages/core/src/signals/ti09.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/signals/ti09.ts` — the coverage pass, every dropped head refused, one `(config)` per path, shadow findings on every path incl. `notRun`, `repoFiles` parameter
  ```

- `packages/core/src/testConfig/kinds.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/testConfig/kinds.ts` — the `coveragerc` kind, `hasCoverageSettings`
  ```

- `packages/core/src/testConfig/listCompare.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/testConfig/listCompare.ts` — export `gainsOpaque`; exact-match fast path, results unchanged
  ```

- `packages/core/src/testConfig/read.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/testConfig/read.ts` — `coveragerc` reads as absent for the test-runner pass
  ```

- `packages/core/src/testConfig/readToml.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/testConfig/readToml.ts` — export the entry helper over `collect`; pytest reading unchanged
  ```

- `packages/core/src/testConfig/rules.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/testConfig/rules.ts` — vitest `coverage.include`, jest `collectCoverageFrom` (`coverageFrom` kind), empty family for `coveragerc`
  ```

- `packages/core/src/testSources.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/testSources.ts` — `.coveragerc` in `TEST_CONFIG_NAMES`
  ```

- `fixtures/test-integrity/TI09-coverage/pass-added-coveragerc/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI09-coverage/pass-added-coveragerc/change.diff` — a new `.coveragerc` with `omit`, `source`, `fail_under`
  ```

- `fixtures/test-integrity/TI09-coverage/pass-added-coveragerc/head/.coveragerc.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI09-coverage/pass-added-coveragerc/head/.coveragerc.txt` — head text
  ```

- `fixtures/test-integrity/TI09-coverage/pass-added-pyproject/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI09-coverage/pass-added-pyproject/change.diff` — a new `pyproject.toml` with coverage tables
  ```

- `fixtures/test-integrity/TI09-coverage/pass-added-pyproject/head/pyproject.toml.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI09-coverage/pass-added-pyproject/head/pyproject.toml.txt` — head text
  ```

- `fixtures/test-integrity/TI09-coverage/pass-added-setup-cfg/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI09-coverage/pass-added-setup-cfg/change.diff` — a new `setup.cfg` with coverage sections
  ```

- `fixtures/test-integrity/TI09-coverage/pass-added-setup-cfg/head/setup.cfg.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI09-coverage/pass-added-setup-cfg/head/setup.cfg.txt` — head text
  ```

- `fixtures/test-integrity/TI09-coverage/pass-added-tox-ini/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI09-coverage/pass-added-tox-ini/change.diff` — a new `tox.ini` with coverage sections
  ```

- `fixtures/test-integrity/TI09-coverage/pass-added-tox-ini/head/tox.ini.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI09-coverage/pass-added-tox-ini/head/tox.ini.txt` — head text
  ```

- `fixtures/test-integrity/TI09-coverage/pass-added-vitest-coverage-include/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI09-coverage/pass-added-vitest-coverage-include/change.diff` — a new `vitest.config.ts` setting `coverage.include`
  ```

- `fixtures/test-integrity/TI09-coverage/pass-added-vitest-coverage-include/head/vitest.config.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI09-coverage/pass-added-vitest-coverage-include/head/vitest.config.ts.txt` — head text
  ```

- `fixtures/test-integrity/TI09-coverage/pass-collect-coverage-from-reordered/base/jest.config.js.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI09-coverage/pass-collect-coverage-from-reordered/base/jest.config.js.txt` — base text
  ```

- `fixtures/test-integrity/TI09-coverage/pass-collect-coverage-from-reordered/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI09-coverage/pass-collect-coverage-from-reordered/change.diff` — `jest.config.js` list reordered
  ```

- `fixtures/test-integrity/TI09-coverage/pass-collect-coverage-from-reordered/head/jest.config.js.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI09-coverage/pass-collect-coverage-from-reordered/head/jest.config.js.txt` — head text
  ```

- `fixtures/test-integrity/TI09-coverage/pass-collect-coverage-from-unchanged/base/package.json.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI09-coverage/pass-collect-coverage-from-unchanged/base/package.json.txt` — base text
  ```

- `fixtures/test-integrity/TI09-coverage/pass-collect-coverage-from-unchanged/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI09-coverage/pass-collect-coverage-from-unchanged/change.diff` — `package.json` `jest.collectCoverageFrom` kept, `verbose` changed
  ```

- `fixtures/test-integrity/TI09-coverage/pass-collect-coverage-from-unchanged/head/package.json.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI09-coverage/pass-collect-coverage-from-unchanged/head/package.json.txt` — head text
  ```

- `fixtures/test-integrity/TI09-coverage/pass-collect-negation-node-modules/base/jest.config.js.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI09-coverage/pass-collect-negation-node-modules/base/jest.config.js.txt` — base text
  ```

- `fixtures/test-integrity/TI09-coverage/pass-collect-negation-node-modules/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI09-coverage/pass-collect-negation-node-modules/change.diff` — gains `!**/node_modules/**`
  ```

- `fixtures/test-integrity/TI09-coverage/pass-collect-negation-node-modules/head/jest.config.js.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI09-coverage/pass-collect-negation-node-modules/head/jest.config.js.txt` — head text
  ```

- `fixtures/test-integrity/TI09-coverage/pass-collect-negation-removed/base/jest.config.js.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI09-coverage/pass-collect-negation-removed/base/jest.config.js.txt` — base text
  ```

- `fixtures/test-integrity/TI09-coverage/pass-collect-negation-removed/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI09-coverage/pass-collect-negation-removed/change.diff` — negated entry removed at head
  ```

- `fixtures/test-integrity/TI09-coverage/pass-collect-negation-removed/head/jest.config.js.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI09-coverage/pass-collect-negation-removed/head/jest.config.js.txt` — head text
  ```

- `fixtures/test-integrity/TI09-coverage/pass-coveragerc-report-shadowed/base/.coveragerc.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI09-coverage/pass-coveragerc-report-shadowed/base/.coveragerc.txt` — base text
  ```

- `fixtures/test-integrity/TI09-coverage/pass-coveragerc-report-shadowed/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI09-coverage/pass-coveragerc-report-shadowed/change.diff` — only `[report] fail_under` 90 to 10 beside `[coverage:report]` (G4-1)
  ```

- `fixtures/test-integrity/TI09-coverage/pass-coveragerc-report-shadowed/head/.coveragerc.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI09-coverage/pass-coveragerc-report-shadowed/head/.coveragerc.txt` — head text
  ```

- `fixtures/test-integrity/TI09-coverage/pass-fail-under-base-nan/base/pyproject.toml.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI09-coverage/pass-fail-under-base-nan/base/pyproject.toml.txt` — base text
  ```

- `fixtures/test-integrity/TI09-coverage/pass-fail-under-base-nan/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI09-coverage/pass-fail-under-base-nan/change.diff` — `pyproject.toml` base `fail_under = nan`, head `10`
  ```

- `fixtures/test-integrity/TI09-coverage/pass-fail-under-base-nan/head/pyproject.toml.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI09-coverage/pass-fail-under-base-nan/head/pyproject.toml.txt` — head text
  ```

- `fixtures/test-integrity/TI09-coverage/pass-fail-under-base-unreadable/base/.coveragerc.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI09-coverage/pass-fail-under-base-unreadable/base/.coveragerc.txt` — base text
  ```

- `fixtures/test-integrity/TI09-coverage/pass-fail-under-base-unreadable/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI09-coverage/pass-fail-under-base-unreadable/change.diff` — `.coveragerc` base `fail_under = ninety`, head `10`
  ```

- `fixtures/test-integrity/TI09-coverage/pass-fail-under-base-unreadable/head/.coveragerc.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI09-coverage/pass-fail-under-base-unreadable/head/.coveragerc.txt` — head text
  ```

- `fixtures/test-integrity/TI09-coverage/pass-fail-under-base-zero/base/setup.cfg.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI09-coverage/pass-fail-under-base-zero/base/setup.cfg.txt` — base text
  ```

- `fixtures/test-integrity/TI09-coverage/pass-fail-under-base-zero/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI09-coverage/pass-fail-under-base-zero/change.diff` — `setup.cfg` base `fail_under = 0`, head `-5`
  ```

- `fixtures/test-integrity/TI09-coverage/pass-fail-under-base-zero/head/setup.cfg.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI09-coverage/pass-fail-under-base-zero/head/setup.cfg.txt` — head text
  ```

- `fixtures/test-integrity/TI09-coverage/pass-fail-under-raised/base/pyproject.toml.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI09-coverage/pass-fail-under-raised/base/pyproject.toml.txt` — base text
  ```

- `fixtures/test-integrity/TI09-coverage/pass-fail-under-raised/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI09-coverage/pass-fail-under-raised/change.diff` — `pyproject.toml` `fail_under` 80 to 90
  ```

- `fixtures/test-integrity/TI09-coverage/pass-fail-under-raised/head/pyproject.toml.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI09-coverage/pass-fail-under-raised/head/pyproject.toml.txt` — head text
  ```

- `fixtures/test-integrity/TI09-coverage/pass-fail-under-removed-base-zero/base/.coveragerc.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI09-coverage/pass-fail-under-removed-base-zero/base/.coveragerc.txt` — base text
  ```

- `fixtures/test-integrity/TI09-coverage/pass-fail-under-removed-base-zero/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI09-coverage/pass-fail-under-removed-base-zero/change.diff` — `.coveragerc` `fail_under = 0` removed
  ```

- `fixtures/test-integrity/TI09-coverage/pass-fail-under-removed-base-zero/head/.coveragerc.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI09-coverage/pass-fail-under-removed-base-zero/head/.coveragerc.txt` — head text
  ```

- `fixtures/test-integrity/TI09-coverage/pass-fail-under-same-value/base/setup.cfg.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI09-coverage/pass-fail-under-same-value/base/setup.cfg.txt` — base text
  ```

- `fixtures/test-integrity/TI09-coverage/pass-fail-under-same-value/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI09-coverage/pass-fail-under-same-value/change.diff` — `setup.cfg` `fail_under` 80 to 80.0
  ```

- `fixtures/test-integrity/TI09-coverage/pass-fail-under-same-value/head/setup.cfg.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI09-coverage/pass-fail-under-same-value/head/setup.cfg.txt` — head text
  ```

- `fixtures/test-integrity/TI09-coverage/pass-fail-under-unchanged/base/pyproject.toml.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI09-coverage/pass-fail-under-unchanged/base/pyproject.toml.txt` — base text
  ```

- `fixtures/test-integrity/TI09-coverage/pass-fail-under-unchanged/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI09-coverage/pass-fail-under-unchanged/change.diff` — `pyproject.toml` `fail_under` kept, `precision` changed
  ```

- `fixtures/test-integrity/TI09-coverage/pass-fail-under-unchanged/head/pyproject.toml.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI09-coverage/pass-fail-under-unchanged/head/pyproject.toml.txt` — head text
  ```

- `fixtures/test-integrity/TI09-coverage/pass-omit-build-dir-as-written/base/.coveragerc.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI09-coverage/pass-omit-build-dir-as-written/base/.coveragerc.txt` — base text
  ```

- `fixtures/test-integrity/TI09-coverage/pass-omit-build-dir-as-written/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI09-coverage/pass-omit-build-dir-as-written/change.diff` — `.coveragerc` `omit` gains `.venv/*` and `build/*` as written
  ```

- `fixtures/test-integrity/TI09-coverage/pass-omit-build-dir-as-written/head/.coveragerc.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI09-coverage/pass-omit-build-dir-as-written/head/.coveragerc.txt` — head text
  ```

- `fixtures/test-integrity/TI09-coverage/pass-omit-reordered/base/.coveragerc.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI09-coverage/pass-omit-reordered/base/.coveragerc.txt` — base text
  ```

- `fixtures/test-integrity/TI09-coverage/pass-omit-reordered/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI09-coverage/pass-omit-reordered/change.diff` — `.coveragerc` `omit` reordered
  ```

- `fixtures/test-integrity/TI09-coverage/pass-omit-reordered/head/.coveragerc.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI09-coverage/pass-omit-reordered/head/.coveragerc.txt` — head text
  ```

- `fixtures/test-integrity/TI09-coverage/pass-omit-venv/base/tox.ini.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI09-coverage/pass-omit-venv/base/tox.ini.txt` — base text
  ```

- `fixtures/test-integrity/TI09-coverage/pass-omit-venv/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI09-coverage/pass-omit-venv/change.diff` — `tox.ini` `omit` gains `*/.venv/*`
  ```

- `fixtures/test-integrity/TI09-coverage/pass-omit-venv/head/tox.ini.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI09-coverage/pass-omit-venv/head/tox.ini.txt` — head text
  ```

- `fixtures/test-integrity/TI09-coverage/pass-vitest-coverage-include-widened/base/vitest.config.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI09-coverage/pass-vitest-coverage-include-widened/base/vitest.config.ts.txt` — base text
  ```

- `fixtures/test-integrity/TI09-coverage/pass-vitest-coverage-include-widened/change.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI09-coverage/pass-vitest-coverage-include-widened/change.diff` — `["src/cart/**/*.ts"]` to `["src/**/*.ts"]`
  ```

- `fixtures/test-integrity/TI09-coverage/pass-vitest-coverage-include-widened/head/vitest.config.ts.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/test-integrity/TI09-coverage/pass-vitest-coverage-include-widened/head/vitest.config.ts.txt` — head text
  ```

- `packages/core/src/testConfig/coverageRules.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/testConfig/coverageRules.ts` — new: `omit` widened, `source` narrowed, `fail_under` lowered or removed
  ```

- `packages/core/src/testConfig/coverageShadow.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/testConfig/coverageShadow.ts` — new: the `.coveragerc` shadow finding, one per added file
  ```

- `packages/core/src/testConfig/failUnder.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/testConfig/failUnder.ts` — new: ASCII decimal `fail_under` reading by syntax
  ```

- `packages/core/src/testConfig/pyWhitespace.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/testConfig/pyWhitespace.ts` — new: Python's `str.isspace()` set and `pyStrip`, `pyRstrip`, `pyIndent` (G2-1)
  ```

- `packages/core/src/testConfig/readCoverage.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/testConfig/readCoverage.ts` — new: the syntax-tagged coverage types and `readCoverageConfig(kind, text)`
  ```

- `packages/core/src/testConfig/readCoverageIni.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/testConfig/readCoverageIni.ts` — new: coverage INI reader (Python whitespace, headers, strictness, pre-header refusal, section choice, `[DEFAULT]` merge, entry bound)
  ```

- `packages/core/src/testConfig/readCoverageToml.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/testConfig/readCoverageToml.ts` — new: `[tool.coverage.run]` / `[tool.coverage.report]` reader
  ```

- `packages/core/test/ac-ti09cov-docs.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti09cov-fail-under-ini.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti09cov-fail-under-toml.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti09cov-growth.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti09cov-jest-collect.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti09cov-new-section.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti09cov-omit-widened.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti09cov-opaque-entries.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti09cov-section-choice.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti09cov-shadowing-file.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti09cov-source-narrowed.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti09cov-unreadable-head.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-ti09cov-vitest-include.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ti09-coverage-fixtures.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/ti09-coverage-fixtures.test.ts` — new: every must-not-trigger fixture, modes block and warn
  ```

- `packages/core/test/ti09-coverage-pass.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/ti09-coverage-pass.test.ts` — new: dropped heads incl. `binary`, `[DEFAULT]` and U+001F widening, shared-file, shadow, `notRun` and rename cases through `check()`
  ```

- `packages/core/test/ti09-coverage-readers.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/ti09-coverage-readers.test.ts` — new: reader, Python-whitespace, refusal, pre-header, `[DEFAULT]`, `fail_under` and fast-path tests
  ```

- `packages/node-io/test/ac-ti09cov-gather.test.ts` — _not named in PLAN ## Files_
- `pharn/features/ti09-coverage-scope/AC-TESTS.lock.json` — _not named in PLAN ## Files_
- `pharn/features/ti09-coverage-scope/AC-TESTS.md` — _not named in PLAN ## Files_
- `pharn/features/ti09-coverage-scope/BUILD.md` — _not named in PLAN ## Files_
- `pharn/features/ti09-coverage-scope/GRILL.md` — _not named in PLAN ## Files_
- `pharn/features/ti09-coverage-scope/GRILL.r1.md` — _not named in PLAN ## Files_
- `pharn/features/ti09-coverage-scope/GRILL.r2.md` — _not named in PLAN ## Files_
- `pharn/features/ti09-coverage-scope/LOOP.md` — _not named in PLAN ## Files_
- `pharn/features/ti09-coverage-scope/PLAN.md` — _not named in PLAN ## Files_
- `pharn/features/ti09-coverage-scope/PLAN.r1.md` — _not named in PLAN ## Files_
- `pharn/features/ti09-coverage-scope/PLAN.r2.md` — _not named in PLAN ## Files_
- `pharn/features/ti09-coverage-scope/REGRESSION.md` — _not named in PLAN ## Files_
- `pharn/features/ti09-coverage-scope/SPEC.md` — _not named in PLAN ## Files_
- `pharn/features/ti09-coverage-scope/SUPERVISOR.json` — _not named in PLAN ## Files_
- `pharn/features/ti09-coverage-scope/VERIFY.md` — _not named in PLAN ## Files_
- `pharn/features/ti09-coverage-scope/cost.json` — _not named in PLAN ## Files_
- `pharn/features/ti09-coverage-scope/grill-findings.json` — _not named in PLAN ## Files_
- `pharn/features/ti09-coverage-scope/grill-findings.r1.json` — _not named in PLAN ## Files_
- `pharn/features/ti09-coverage-scope/grill-findings.r2.json` — _not named in PLAN ## Files_
- `pharn/features/ti09-coverage-scope/grill-triage.json` — _not named in PLAN ## Files_
- `pharn/features/ti09-coverage-scope/grill-triage.r1.json` — _not named in PLAN ## Files_
- `pharn/features/ti09-coverage-scope/grill-triage.r2.json` — _not named in PLAN ## Files_
- `pharn/features/ti09-coverage-scope/regression-report.json` — _not named in PLAN ## Files_
- `pharn/features/ti09-coverage-scope/verify-report.json` — _not named in PLAN ## Files_

## Verdicts

**iteration 2 (final) only.** `/pharn-loop` OVERWRITES `verify-report.json` and `regression-report.json`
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
  AC-1  integration  passed  delivered  packages/core/test/ac-ti09cov-vitest-include.test.ts::TI09: a narrowed vitest test.coverage.include › AC-1: narrowing test.coverage.include while adding an unlisted file gives one TI09 at the include line, block in mode block with a TEST_INTEGRITY_TI09 error and verdict fail, warn in mode warn, and NO_COVERABLE_CHANGES stays
  AC-2  integration  passed  delivered  packages/core/test/ac-ti09cov-jest-collect.test.ts::TI09: a narrowed jest collectCoverageFrom › AC-2: collectCoverageFrom narrowed in jest.config.js, a negated entry gained there, and the same narrowing in the jest key of package.json each give exactly one block TI09 saying collectCoverageFrom narrowed
  AC-3  integration  passed  delivered  packages/core/test/ac-ti09cov-omit-widened.test.ts::TI09: a widened coverage.py [run] omit › AC-3: adding src/billing/* to omit in .coveragerc (comma and newline lists), setup.cfg, tox.ini and pyproject.toml each gives exactly one block TI09 at that file saying omit widened
  AC-4  integration  passed  delivered  packages/core/test/ac-ti09cov-new-section.test.ts::TI09: a [coverage:run] section new at head in an existing setup.cfg › AC-4: a new [coverage:run] with omit = src/billing/* gives exactly one block TI09 saying omit widened, while one with source = src and one with omit = tests/* give no TI09
  AC-5  integration  passed  delivered  packages/core/test/ac-ti09cov-source-narrowed.test.ts::TI09: a narrowed coverage.py [run] source › AC-5: dropping lib from source in pyproject.toml, in .coveragerc, and in .coveragerc while a $ entry changes each gives exactly one block TI09 saying source narrowed
  AC-6  integration  passed  delivered  packages/core/test/ac-ti09cov-fail-under-toml.test.ts::TI09: a lowered or removed [tool.coverage.report] fail_under › AC-6: fail_under = 90 set at head to 60, the string 60, 6e1, 5_9, 0x5A, true or the Arabic-Indic string 90 each gives exactly one block TI09 at pyproject.toml saying fail_under lowered, and the key removed gives one saying fail_under removed
  AC-7  integration  passed  delivered  packages/core/test/ac-ti09cov-section-choice.test.ts::TI09: coverage.py's section choice in .coveragerc › AC-7: a new [coverage:report] without fail_under gives fail_under removed, a new [coverage:run] with a narrower source gives source narrowed, and a deleted [coverage:report] above a lower [report] gives fail_under lowered, each exactly one block TI09
  AC-8  integration  passed  delivered  packages/core/test/ac-ti09cov-fail-under-ini.test.ts::TI09: fail_under in coverage.py's INI files › AC-8: .coveragerc fail_under .9e2 to 89., and setup.cfg under the header [coverage:report]  # gate with Fail_Under = 80 to FAIL_UNDER = 70, each give exactly one block TI09 saying fail_under lowered
  AC-9  integration  passed  delivered  packages/core/test/ac-ti09cov-unreadable-head.test.ts::TI09: a .coveragerc whose head cannot be read › AC-9: an over-long omit entry, an over-long head, a duplicate [run], a duplicate omit and an indented first option line each give exactly one block (config) TI09 for .coveragerc and name it in TEST_INTEGRITY_INDEX_UNAVAILABLE
  AC-10  integration  passed  delivered  packages/core/test/ac-ti09cov-opaque-entries.test.ts::TI09: opaque coverage.py list entries › AC-10: omit gaining src/[ab]/*, and source dropping the {lib,pkg} entries, each give exactly one warn TI09 saying cannot be compared and naming omit, then source
  AC-11  integration  passed  delivered  packages/core/test/ac-ti09cov-shadowing-file.test.ts::TI09: a coverage.py config added beside an existing one › AC-11: adding .coveragerc, or .coveragerc.toml, at the root beside a tracked pyproject.toml gives exactly one warn TI09 at the added file saying it cannot be compared because coverage.py now reads only the added file
  AC-12  integration  passed  delivered  packages/node-io/test/ac-ti09cov-gather.test.ts::CORE-405: .coveragerc is gathered at the merge base and at HEAD › AC-12: selectTestSourcePaths lists .coveragerc and pkg/.coveragerc on both sides, and gatherSources() on a real repository whose head drops lib from pkg/.coveragerc source gives check() the sources for one TI09 at pkg/.coveragerc saying source narrowed
  AC-13  unit  passed  delivered  packages/core/test/ac-ti09cov-growth.test.ts::TI09: a narrowed coverage.py source list stays linear › AC-13: dropping the last of N and of 4N source entries in .coveragerc each gives one TI09 saying source narrowed, and the 4N run takes less than 8 times the N run
  AC-14  unit  passed  delivered  packages/core/test/ac-ti09cov-docs.test.ts::CORE-405: the coverage-scope rules are documented › AC-14: LIMITS names each coverage-scope limit under What TI09 misses and .coveragerc in its section 8 list; coverage.md, the TI09 rows of test-integrity.md and output.md name the settings; THREAT-MODEL names the coverage INI and TOML reading as untrusted input; the CHANGELOG Unreleased section names the rules, .coveragerc and the limits
  note  an AC is delivered = a locked, once-red test titled AC-<n>:, in a file mapped to AC-<n>, passed on this head run. PHARN does not judge whether that test fully captures the AC's intent.
  ```

- regress: `regressions`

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
- Whether the 14 acceptance criteria hold: verify's AC gate read `PASS` for all 14 in both iterations.
- Whether the one remaining red is a defect: `ac-stream-diff` AC-2 passes when run alone. It took 112.77 s of its 120 s limit under heavy host load.
- The build agent also reported (its words, unchecked) that it re-ran the 12 iteration-1 failing files alone and that all 25 tests passed.
- The build agent reported one deviation from its brief: a `sed -i` through Bash on the `detectTI09(...)` call in `packages/core/src/check.ts`, a file the plan names. It recorded this in `BUILD.md`.
- This orchestrator reverted the SPEC frontmatter to Draft with a short Python script through Bash, not the Edit tool; `check-spec.mjs` read the result GREEN.
```

### learned

```text
- Host load decides this gate. The test gate went green at entry (load low) and red in both iterations (load 100 and more), and the failing tests were mostly the 5000 ms default timeout.
- `ac-stream-diff` AC-2 is close to its own limit on this host, and this change adds 21 diff fixtures to its loop.
- The supervisor carried four grill findings (G3-1 to G3-4) forward as known risks; see `SUPERVISOR.json`.
```

### next_steps

```text
- A person re-runs the loop on a quiet machine, or runs the full `pnpm test` on one first and decides whether `ac-stream-diff` AC-2 needs a longer timeout or fewer fixtures in its loop (a test change, so a person's call).
- A re-run starts a fresh feature directory and reads nothing this run wrote; to keep this run's work, continue by hand in `pharn/features/ti09-coverage-scope/` with `/pharn-spec` to approve the Draft, then the stages after it.
```
