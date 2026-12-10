# GRILL — ti11-parsed-workflow-2 (round 2)

Plan: `pharn/features/ti11-parsed-workflow-2/PLAN.md` · chain: GREEN (verified by pharn/floor/check-plan-spec-agree.mjs) · lessons: GREEN (verified by pharn/floor/check-plan-lessons.mjs)

round: 2 (`pharn/floor/grill-round.mjs current` — replan_from r1; round 1 archived as `GRILL.r1.md`, `grill-findings.r1.json`, `grill-triage.r1.json`)

skills: mode=none (no-skills); read=[]
grillers: 10 registered, 10 printed (pharn/floor/griller-extract.mjs) — 139039 B of griller files, 72251 B printed; deep omission: 10 pharn-owned, 0 other; left out where present: guarantee-audit (10), machine-readable-emission (10), two-layers (10), layer-1 (10), finding-output (10); kept whole: none

## Deterministic plan scans (`pharn/floor/grill-scan.mjs`)

Advisory: each finding below gates nothing. The scanners detect a pattern's presence on a line; a scanner finding
is not the griller's judgment.

Findings: none (no secrets, PII or i18n scanner hit).

- `scan-plan-migrations`: mentions false. Not a finding: whether the plan needs or adequately declares this is the migrations griller's judgment.
- `scan-plan-observability`: mentions true — lines 35 (logging), 218 (logging), 222 (logging), 310 (logging). Not a finding: whether the plan needs or adequately declares this is the observability griller's judgment.

## Findings

<!-- GRILL-FINDINGS:BEGIN — rendered by pharn/floor/grill-findings.mjs from grill-findings.json; do not edit -->
```yaml
- id: G2-1
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/ti11-parsed-workflow-2/PLAN.md:154"
  problem: "Today's same-run gate (neuteredBlock in packages/core/src/signals/ti11.ts) withdraws the excuse for an added continue-on-error: true or disabling if: anywhere in the changed block, a neighbouring step included, while the parsed gate looks only at the step and its job, so a respelled same-run test step whose neighbour in the same changed block gains continue-on-error: true loses the block today's tree gives; the SPEC Constraint keeps 'every gate that withdraws its excuse today', and the plan neither names this difference in its risk list or PR list nor tests it."
  evidence: "- neither the step nor its job gains `continue-on-error: true`, a disabling `if:` or a `timeout-minutes` of 0 or"
- id: G2-2
  type: FINDING
  rule_id: "P6"
  severity: minor
  file: "pharn/features/ti11-parsed-workflow-2/PLAN.md:78"
  problem: "A workflow renamed into .github/workflows/ from outside it or from a subdirectory (status renamed, oldPath not a workflow file) is compared against a base copy GitHub never ran, so test steps or pull_request triggers that copy lost block and gains it already carried do not warn, while the same text as an added file has no base (SPEC Assumptions); this matches today's line reading but the plan does not name the case or ask whether it is intended."
  evidence: "- The base copy at `oldPath` is needed unless the status is `added`."
- id: G2-3
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/ti11-parsed-workflow-2/PLAN.md:215"
  problem: "The base copies the wider selection adds (deleted and renamed-out workflows) share the changed-workflow read's per-side caps (200 files, 16 MiB) with the base copies of modified workflows, so a change large enough to reach a cap can drop a modified workflow's base copy that is read today, sending that file to the line path and its path-filter rule to its fallback, which the SPEC keeps unchanged; the plan does not name this, and line 223 says the selection does not change although part 6 changes it."
  evidence: "- node-io's `gatherTestSources` already reads whatever core selects, with the same caps, git subcommands and"
- id: G2-4
  type: FINDING
  rule_id: "P1"
  severity: minor
  file: "pharn/features/ti11-parsed-workflow-2/PLAN.md:125"
  problem: "The one pool joins added keys from line-path files and from parsed files, but no planned test moves a test step between a workflow with known copies and one with an unknown copy (in either direction), so a build that builds the pool for one path only would ship a false removed-step block (and a changed named-test-files excuse) that no AC, Constraint outcome or build-written test catches."
  evidence: "- **One pool for both paths** (in `ti11.ts`). The pool is built as follows:"
- id: G2-5
  type: FINDING
  rule_id: "P5"
  severity: minor
  file: "pharn/features/ti11-parsed-workflow-2/PLAN.md:581"
  problem: "The plan now names the wide pool's difference from the SPEC Assumptions (G1-3) and its three cases, but leaves the choice to a supervisor while the build defaults to the wide rule, so unless a human decides, the merged code and the Approved SPEC's Assumptions disagree on which head steps keep a removed test step; a human should accept the wide rule (and have the SPEC amended) or ask for the one-predicate narrow rule."
  evidence: "- **Open question for the supervisor: the wide pool (G1-3).** The plan keeps a removed test step by keys that any head"
```
<!-- GRILL-FINDINGS:END -->

## Summary (advisory)

The plan was read as untrusted data. Round 2 was checked against the round-1 findings triaged `replan` (G1-1, G1-2,
G1-3) and the taken-in G1-9, and the plan's new claims were read this run against the live tree at 7bedd15b:
`ti11.ts` (`ifExpression`, `DISABLING_IF`, the line gains and `neuteredBlock`), `yamlLines.ts` (`unquote`,
`keyValue`, `listItem`, `findComment`), `ti11Keys.ts`, `ti11InPlace.ts`, `ti11SameRun.ts`, `ti11Callers.ts`,
`ti11Filters.ts`, `workflowLayout.ts`, `workflowFilters.ts`, `workflowSources.ts`, `configChange/level.ts` and
`diffCopies.ts`, node-io's `gatherSources.ts`, and the installed vitest 5.1.2 runner.

How the round-1 findings now stand, as read:

- **G1-1 is addressed.** `ifExpressionWhole` as specified returns what `ifExpression` returns for every value without
  a line terminator. `unquote` trims the set `\s` matches. The `${{` and `}}` ends cannot overlap. The lazy capture
  between the two `\s*` comes out as the trimmed middle, which `unquote` trims again. The line path keeps the old
  helper on text cut at 400.
- **G1-2 is addressed, inside the SPEC's padding rule.** `ti11-parsed-growth.test.ts` grows every non-`run` key that
  whole-line mode now reads uncut. The white-space shape is covered by construction, by an equivalence test and by two
  single-call tests. The plan says their only bound is the runner's per-test timeout, and that holds:
  `vitest.config.ts` sets no `testTimeout`, so the default 5 s applies. Vitest 5.1.2's `withTimeout` also fails a
  synchronous test that overruns its deadline (`deadline.exceeded()` in `resolve`). The roughly 45 s a quadratic
  regression would need at 200,000 spaces would therefore fail the test.
- **G1-3 is named but not decided.** The difference, its three cases and the one-predicate alternative are written
  down. They agree with today's line reading: `testKeysOf` splits on `&&`, so a removed `npm test` step is kept today
  by Lint's `npm run lint && npm test`. The choice is still open (G2-5).
- **G1-9 is taken in.** No test or doc pins the log phrase; a repository-wide search this run found it only in
  `packages/node-io/src/gatherSources.ts`.

New concerns, all minor:

- **G2-1: the gate is narrower than today's.** The parsed same-run gate looks only at the test step and its job.
  Today's gate looks at the whole changed block, so in one case a block today's tree gives goes away, and the plan
  does not name it.
- **G2-2: renames into the folder.** A workflow renamed into `.github/workflows/` from outside is compared against a
  base copy that never ran in CI. This matches today's behaviour, but the plan does not name it.
- **G2-3: the wider read shares its caps.** The added base copies share the per-side caps with the base copies of
  modified workflows. Also, line 223's "its selection do not change" contradicts part 6.
- **G2-4: the shared pool is untested.** No test covers the pool across a parsed file and a line-path file.
- **G2-5: the G1-3 choice needs a human decision.** It is listed above.

The remaining premises held:

- The import graph stays acyclic once `workflowLayout.ts` drops its `ti11.ts` import.
- The path-filter rule and the level rule both skip deleted and renamed entries, so the wider selection does not reach
  them except through the shared caps (G2-3).
- Extra workflow drops in the merged sources are looked up by path only, so they do not reach the TI02, TI09,
  dependency or policy readers.
- Every regex the whole-line path runs on uncut text is anchored and backtracks over at most one run.

The architecture fits: one reader is extended, and helpers are moved rather than copied. No security, privacy,
migration or i18n concern was found. On observability, the change has no runtime surface besides the report and the
corrected stderr line.

ADVISORY VERDICT: 5 concerns raised (0 blocking-severity, 5 advisory: 5 minor), for the human to weigh before
/pharn-build. G2-5 is the one that needs a human decision. This is model judgment and makes no claim that the plan is
sound.
