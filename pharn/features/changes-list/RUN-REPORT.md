# RUN REPORT — changes-list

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
base             442465b626083b4a576976552fb7e03ecd81cf9f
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
window start       2026-12-08T20:05:45.480Z
window end         2026-12-08T21:56:41.968Z
selected session   91806c38-e99c-4937-8e41-97d1633cfc73
run context        main
run contexts       agent:a697f3e426f3dc4a5, agent:a6a6939af78b0756b, agent:a7bd5be9412f7bfd3, agent:a870be1bc0fe300ad, agent:aa5209f2bff0d764d, agent:aa74cabf5106f2459, agent:ab017330cd5e904f8, agent:ab48273965cef366c, agent:ace39994d3e66741d, agent:ae9f2ef00d239a771, agent:aeb7f60b508ab2c3e, agent:aedc907e90f34e6a8, main
excluded requests  9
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
(unattributed)  -     claude-fable-5-2      2      4             432               0      143804    1704                0
(unattributed)  -     claude-opus-5-5       2      4             362               0      271502    2674                0
(unattributed)  -     claude-sonnet-5-5    29     58               0           44406     5947045    8298              828
pharn-build     1     claude-opus-5-5       1      2             447               0      164575    2018                0
pharn-build     1     claude-sonnet-5-5    69    138          170797            5112     8423703   47313             5964
pharn-grill     -     claude-opus-5-5     119    238          451230               0    13822696   83854            43850
pharn-grill     -     claude-sonnet-5-5     7     14               0           11777     1338143    2724              379
pharn-plan      -     claude-fable-5-2      2      4             360               0      265081    2725                0
pharn-plan      -     claude-opus-5-5     137    274          457552               0    17218690  152375            57633
pharn-plan      -     claude-sonnet-5-5     8     16               0           10062     1476521    2752              434
pharn-regress   1     claude-sonnet-5-5     3      8            1473            2890      566113    2907               49
pharn-spec      -     claude-fable-5-2     45     90          166205               0     4646884   49286            29986
pharn-spec      -     claude-sonnet-5-5     3      6               0            2072      505807    1150                0
pharn-test      -     claude-opus-5-5      59    118          160077               0     6531251   48315            15618
pharn-test      -     claude-sonnet-5-5     2      4               0            1333      433618     673                0
pharn-triage    -     claude-fable-5-2     30     60          242680               0     1392365   33229            20840
pharn-triage    -     claude-opus-5-5       2      4             362               0      297831    1975                0
pharn-triage    -     claude-sonnet-5-5     7     14               0           10451     1370794    2421               66
pharn-verify    1     claude-sonnet-5-5     1      2               0             485      228093     185                0
TOTAL           -     -                   528   1058         1651977           88588    65044516  446578           175647
unattributed    -     -                    33     66             794           44406     6362351   12676              828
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
  pharn-spec            -    1  583.8 s
  pharn-plan            -    1  1718.2 s
  pharn-grill           -    1  470.4 s
  pharn-triage          -    1  230.5 s
  pharn-plan            -    2  338.9 s
  pharn-grill           -    2  419.6 s
  pharn-triage          -    2  62.9 s
  pharn-plan            -    3  288.8 s
  pharn-grill           -    3  163.5 s
  pharn-triage          -    3  53.9 s
  pharn-test            -    1  570.5 s
  pharn-build           1    1  1095.7 s
  pharn-regress         1    1  452.6 s
  pharn-verify          1    1  13.4 s

deterministic work — gate processes run vs taken from reused evidence (counted from each stage's gate-run stamp)
  pharn-regress iter 1 run 1: HEAD gates 2 run, 0 reused, 0 nothing-to-run, of 2; BASE fresh (no-record) — worktree created, install ran (exit 0, 783 ms), base gates 2 run, 0 reused, 0 nothing-to-run, of 2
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
  invocation 4b6285b5: start started (call 3457 ms); lifetime 1068.1 s (wall clock, start to the runner end record; placement, not CPU or gate time)
    runner 94a2e4: 1064.4 s monotonic, 4 gate(s), ended done
    execution union: 1064.4 s
    of it inside measured stage rows (wall-clock placement only — not proof both were active, not a saving): 1053.1 s
    wait calls: 1 (41 ms green); union 40 ms foreground
    abort: nothing running
```

## Files

Changed since `442465b626083b4a576976552fb7e03ecd81cf9f`, plus untracked files. **This is a changed-since-base observation, not a
record of what the build wrote** — a path can appear here because another stage, a generator, or a
person touched it. A `not named in PLAN ## Files` marker is therefore not a scope violation; the
scope question is `check-bash-reconcile.mjs`'s and this report never answers it.

The tree was clean before the run, so no path below is marked `dirty-before-run`.

Rendered after `cost.json` was written and before any commit this run may make, so `cost.json`
appears below and this report itself does not.

- `CHANGELOG.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `CHANGELOG.md` — one bullet under the Unreleased `### Added`, naming CORE-466.
  ```

- `docs/output.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `docs/output.md` — the new `## Changed files` section, with the unsafe-number rule and the upload size limit derived from the in-report size (about 2.6 MiB, G2-1).
  ```

- `fixtures/coverage-paths/package-relative/report-warn.json`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/coverage-paths/package-relative/report-warn.json` — committed `check()` output: gains `changes` only.
  ```

- `fixtures/coverage-paths/package-relative/report.json`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/coverage-paths/package-relative/report.json` — committed `check()` output: gains `changes` only.
  ```

- `fixtures/golden-cobertura/report.json`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/golden-cobertura/report.json` — regenerated golden: gains `changes` only.
  ```

- `fixtures/golden-exclusions/report.json`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/golden-exclusions/report.json` — regenerated golden: gains `changes` only.
  ```

- `fixtures/golden-multi/report.json`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/golden-multi/report.json` — regenerated golden: gains `changes` only.
  ```

- `fixtures/golden/report.json`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/golden/report.json` — regenerated golden: gains `changes` only.
  ```

- `packages/action/dist/index.js`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/action/dist/index.js` — the bundle, refreshed by `pnpm build` (AGENTS.md rule 7).
  ```

- `packages/action/test/ac-accept-signoff-default-golden.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/action/test/ac-accept-signoff-default-golden.test.ts` — pin: the golden digest taken without `changes`.
  ```

- `packages/action/test/ac-accept-signoff-regression.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/action/test/ac-accept-signoff-regression.test.ts` — pin: the golden `report.json` digest taken without `changes`.
  ```

- `packages/core/src/check.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/check.ts` — `changes: buildChanges(parsedDiff)` in the shared `base`, absent only when the diff is unavailable.
  ```

- `packages/core/src/diff/unified.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/diff/unified.ts` — `DiffHunkHeader`, `MAX_HUNK_HEADERS`, `DiffFile.hunkHeaders` and `hunkHeadersCut`, kept by the reader for every file with no option and no text; the first unsafe header ends the kept list without a mark; `keepRanges`/`newRanges` unchanged.
  ```

- `packages/core/src/report.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/report.ts` — `Report.changes`, `BuildReportInput.changes`, emitted right after `testIntegrity`.
  ```

- `packages/core/test/ac-comment-bold-data.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/ac-comment-bold-data.test.ts` — pin: `asV1File` takes `changes` out with `testIntegrity`.
  ```

- `packages/core/test/ac-format-golden.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/ac-format-golden.test.ts` — pin: the v1-shape digest taken without `changes`.
  ```

- `packages/core/test/ac-header-logo-data.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/ac-header-logo-data.test.ts` — pin: `asV1File` takes `changes` out with `testIntegrity`.
  ```

- `packages/core/test/ac-paths-partial.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/ac-paths-partial.test.ts` — pin: the v1 digests taken without `changes`.
  ```

- `packages/core/test/ac-policy3-unchanged.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/ac-policy3-unchanged.test.ts` — pin: golden digests taken without `changes`.
  ```

- `packages/core/test/ac-verdict-callout-data.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/ac-verdict-callout-data.test.ts` — pin: `asV1File` takes `changes` out with `testIntegrity`.
  ```

- `packages/core/test/unified.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/unified.test.ts` — pin: the five full-entry expectations gain `hunkHeaders`.
  ```

- `schema/report.v2.json`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `schema/report.v2.json` — the optional top-level `changes` (since 0.13.0) and `$defs.changedFile` / `$defs.changedHunk`, every field described, the unsafe-number rule and the cap-bounds-`changes`-not-the-report sentence included.
  ```

- `fixtures/changes/README.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/changes/README.txt` — what the fixtures are and which tests read them.
  ```

- `fixtures/changes/added.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/changes/added.diff` — creates `src/new.js` (3 lines).
  ```

- `fixtures/changes/binary.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/changes/binary.diff` — creates the binary `logo.png`.
  ```

- `fixtures/changes/deleted.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/changes/deleted.diff` — deletes the three-line `old.txt`.
  ```

- `fixtures/changes/files.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/changes/files.txt` — the tracked files for `repoFiles`.
  ```

- `fixtures/changes/math.info`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/changes/math.info` — lcov for `src/math.js`: lines 4, 5, 6, 8 coverable, line 6 without a hit.
  ```

- `fixtures/changes/modified.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/changes/modified.diff` — `@@ -3,2 +3,8 @@` adding lines 4 to 9 of `src/math.js`.
  ```

- `fixtures/changes/no-counts.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/changes/no-counts.diff` — `@@ -7 +7 @@` replacing line 7 of `src/one.js`.
  ```

- `fixtures/changes/ranges.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/changes/ranges.diff` — one hunk adding lines 4, 5, 6 and 9 of `src/list.js`.
  ```

- `fixtures/changes/rename-edited.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/changes/rename-edited.diff` — `src/a.ts` to `src/b.ts`, adding line 2.
  ```

- `fixtures/changes/rename-pure.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/changes/rename-pure.diff` — `src/a.ts` to `src/b.ts`, no hunk.
  ```

- `fixtures/changes/two-files.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/changes/two-files.diff` — the zero-context diff creating `NOTES.md` and adding lines 4 to 9 of `src/math.js`.
  ```

- `fixtures/changes/unknown-to-coverage.diff`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/changes/unknown-to-coverage.diff` — creates `db/migrations/0001_init.sql` (2 lines).
  ```

- `packages/cli/test/ac-changes-list-adapters.test.ts` — _not named in PLAN ## Files_
- `packages/core/src/changes.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/changes.ts` — new: the `changes` report types, the CORE-465 caps and the pure `buildChanges` (ranges, path cap, per-file caps, file cap, exact linear size budget, `linesTruncated` only on a per-file cap cut, `truncated`).
  ```

- `packages/core/test/ac-changes-list-budget.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-changes-list-caps.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-changes-list-no-text.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-changes-list-presence.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-changes-list-ranges.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-changes-list-schema.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-changes-list-statuses.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-changes-list-two-files.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/changes-build.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/changes-build.test.ts` — new: `buildChanges` on hand-built entries, the unsafe-number rule, the exact size formula on a fixed seed, and a `measureGrowth` case.
  ```

- `packages/core/test/diff-hunk-headers.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/diff-hunk-headers.test.ts` — new: the reader's `hunkHeaders` and `hunkHeadersCut`, the unsafe-header prefix rule, and `newRanges` unchanged.
  ```

- `packages/core/test/without-changes.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/without-changes.ts` — new test helper: `withoutChanges` and `withoutChangesJson`, removing only the top-level `changes`.
  ```

- `pharn/features/changes-list/AC-TESTS.lock.json` — _not named in PLAN ## Files_
- `pharn/features/changes-list/AC-TESTS.md` — _not named in PLAN ## Files_
- `pharn/features/changes-list/BUILD.md` — _not named in PLAN ## Files_
- `pharn/features/changes-list/GRILL.md` — _not named in PLAN ## Files_
- `pharn/features/changes-list/GRILL.r1.md` — _not named in PLAN ## Files_
- `pharn/features/changes-list/GRILL.r2.md` — _not named in PLAN ## Files_
- `pharn/features/changes-list/LOOP.md` — _not named in PLAN ## Files_
- `pharn/features/changes-list/PLAN.md` — _not named in PLAN ## Files_
- `pharn/features/changes-list/PLAN.r1.md` — _not named in PLAN ## Files_
- `pharn/features/changes-list/PLAN.r2.md` — _not named in PLAN ## Files_
- `pharn/features/changes-list/REGRESSION.md` — _not named in PLAN ## Files_
- `pharn/features/changes-list/SPEC.md` — _not named in PLAN ## Files_
- `pharn/features/changes-list/VERIFY.md` — _not named in PLAN ## Files_
- `pharn/features/changes-list/cost.json` — _not named in PLAN ## Files_
- `pharn/features/changes-list/grill-findings.json` — _not named in PLAN ## Files_
- `pharn/features/changes-list/grill-findings.r1.json` — _not named in PLAN ## Files_
- `pharn/features/changes-list/grill-findings.r2.json` — _not named in PLAN ## Files_
- `pharn/features/changes-list/grill-triage.json` — _not named in PLAN ## Files_
- `pharn/features/changes-list/grill-triage.r1.json` — _not named in PLAN ## Files_
- `pharn/features/changes-list/grill-triage.r2.json` — _not named in PLAN ## Files_
- `pharn/features/changes-list/regression-report.json` — _not named in PLAN ## Files_
- `pharn/features/changes-list/verify-report.json` — _not named in PLAN ## Files_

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
  AC-1  integration  passed  delivered  packages/core/test/ac-changes-list-statuses.test.ts::changes lists every status of a changed file (CORE-466) › AC-1: each of the seven fixture diffs gives exactly one changes entry with only the keys of its status, and the file unknown to coverage is listed in changes but not in diffCoverage
  AC-2  integration  passed  delivered  packages/core/test/ac-changes-list-two-files.test.ts::changes lists a file diff coverage does not (CORE-466) › AC-2: two-files.diff lists NOTES.md then src/math.js in changes with the zero-context hunks, while diffCoverage holds only src/math.js with line 6 uncovered
  AC-3  unit  passed  delivered  packages/core/test/ac-changes-list-ranges.test.ts::changes merges added lines into ranges (CORE-466) › AC-3: ranges.diff gives addedLines [[4, 6], [9, 9]] with its one hunk, and no-counts.diff gives counts of 1 and [[7, 7]]
  AC-4  unit  passed  delivered  packages/core/test/ac-changes-list-caps.test.ts::the caps on changes (CORE-466) › AC-4: the file cap, the per-file range and hunk caps, the path cap and the size budget each cut changes as CORE-465 fixed, and a small diff sets no cap key
  AC-5  integration  passed  delivered  packages/core/test/ac-changes-list-budget.test.ts::the size budget of changes keeps report.json under the upload limit (CORE-466) › AC-5: a 3000-file diff over the budget gives a changes of more than 2,000,000 and at most 2,097,152 bytes with truncated set, and the report.json and the upload's report.json stay under 5 MiB
  AC-6  integration  passed  delivered  packages/core/test/ac-changes-list-no-text.test.ts::changes holds paths and numbers only (CORE-466) › AC-6: a key-shaped string and a marker word on added lines of a source file and a Markdown file never reach the report or the upload, while both files are listed with the ranges of those lines
  AC-7  integration  passed  delivered  packages/core/test/ac-changes-list-presence.test.ts::when changes is present (CORE-466) › AC-7: an empty diff gives { files: [] }, an unavailable diff gives no changes key, a missing coverage file still lists both files, and a coverage exclusion leaves changes whole
  AC-8  integration  passed  delivered  packages/cli/test/ac-changes-list-adapters.test.ts::the CLI and the Action carry changes (CORE-466) › AC-8: the CLI on a real repository and the Action through the compare API and in PR-number mode all report the same changes, and each report validates
  AC-9  integration  passed  delivered  packages/core/test/ac-changes-list-schema.test.ts::the schema of changes (CORE-466) › AC-9: every fixture report carries changes and validates, the schema's changes description says since 0.13.0, and the schema rejects the five altered copies of the modified.diff report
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
The plan stage prototyped the change on a scratch copy and found ten existing tests that fail only because of the new `changes` key; nine are pinned in the plan's files and the tenth is fixed through two committed fixtures. The brief's pins `ac-test-sources-docs` AC-16 and `ac-release030-changelog-shape` AC-2 are not in the tree under those names; the plan surveyed the live tests instead. Round 1 and 2 grills raised the upload-limit reach, the `linesTruncated` meaning for unsafe numbers and the long-line check scope; round 3 left one minor wording finding.
```

### learned

```text
The 2 MiB budget is measured on the indented JSON of `changes` alone; inside `report.json` the object grows by about 10 to 17 percent, so a report whose other sections pass about 2.6 MiB can cross the 5 MiB upload limit and gets `UPLOAD_TOO_LARGE`. The build wrote `docs/output.md` with "about 2.6 MiB" and one "about 2.45 MB" figure that mixes units (G3-1).
```

### next_steps

```text
Review the branch: change "about 2.45 MB" in `docs/output.md` to "about 2.3 MiB". The PR body carries two open readings: the 5 MiB reach and unsafe numbers not setting `linesTruncated`. CORE-467 must reuse the corrected 2.6 MiB figure and land right after this change.
```
