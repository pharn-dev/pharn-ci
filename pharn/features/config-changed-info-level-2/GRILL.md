# GRILL — config-changed-info-level-2

Plan: `pharn/features/config-changed-info-level-2/PLAN.md` (round 3, re-plan from r2) · chain: GREEN (verified by pharn/floor/check-plan-spec-agree.mjs) · lessons: GREEN (verified by pharn/floor/check-plan-lessons.mjs)

mode: full (/pharn-grill config-changed-info-level-2, invoked by /pharn-loop)

skills: mode=none (no-skills); read=[]

grillers: 10 registered, 10 printed (pharn/floor/griller-extract.mjs) — 139039 B of griller files, 72251 B printed; deep omission: 10 pharn-owned, 0 other; left out where present: guarantee-audit (10), machine-readable-emission (10), two-layers (10), layer-1 (10), finding-output (10); kept whole: none

## Deterministic plan scans (`pharn/floor/grill-scan.mjs`)

Advisory: each finding below gates nothing. The scanners detect a pattern's presence on a line; a scanner finding
is not the griller's judgment.

Findings: none (no secrets, PII or i18n scanner hit).

- `scan-plan-migrations`: mentions false. Not a finding: whether the plan needs or adequately declares this is the migrations griller's judgment.
- `scan-plan-observability`: mentions false. Not a finding: whether the plan needs or adequately declares this is the observability griller's judgment.

## Findings

<!-- GRILL-FINDINGS:BEGIN — rendered by pharn/floor/grill-findings.mjs from grill-findings.json; do not edit -->
```yaml
- id: G3-1
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/config-changed-info-level-2/PLAN.md:528"
  problem: "The planned CHANGELOG entry says a workflow edit outside `on:`, `permissions:`, the pharn-ci step and the test steps becomes `info`, but the plan's own location rules keep `warn` for several such edits: a job-level line of a job that runs tests (`timeout-minutes`, `if:`, `runs-on`, `env`, AC-8 change 8), a workflow-level key of a workflow that has such a job (AC-8 change 9), any line of a job that calls a reusable workflow, and every whole-run and per-file fail-closed condition; 'every other case keeps its level' does not undo the overstatement, so the user-visible line claims more than the code does. The entry should name the job-level and workflow-level exclusions or point to the `docs/LIMITS.md` bullet for the exact rule (wording only; the rule does not change)."
  evidence: "the message is now a note (`info`) for a config edit that only tightens (a threshold raised, exclusions removed, the mode moved toward `block`) and for a workflow edit outside `on:`, `permissions:`, the pharn-ci step and the test steps, or one that only appends report flags to the test command, with no TI10, TI11 or TI14 finding; every other case keeps its level"
- id: G3-2
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/config-changed-info-level-2/PLAN.md:356"
  problem: "The G2-3 layout list for docs/LIMITS.md describes the refusal of a non-empty `jobs`, job or `steps` value as 'a key with a value on its own line', which reads most naturally as a value on the next line, the ordinary block layout of every workflow, while the reader refuses the opposite: a value on the same line as the key (`jobs: {...}`, `lint: x`, `steps: [...]`); a maintainer checking the list would think a normal workflow is refused. The bullet should say 'with a value on the same line as the key' (wording only)."
  evidence: "a `jobs:`, job or `steps:` key with a value on its own line (a flow mapping or a scalar), and a step written as a flow mapping, a scalar or a bare dash"
```
<!-- GRILL-FINDINGS:END -->

## Summary (advisory)

This round grilled the re-plan for the three findings round 2 triaged `replan` (G2-1, G2-2, G2-3). The diff between
`PLAN.r2.md` and `PLAN.md` touches only those passages, the "what changed" section and their `## Files` and Risks
lines. The code facts the new passages rest on were re-read on today's tree:

- `gitDiffArgs` passes `--unified=0` (`packages/core/src/inputs.ts:253`).
- `HUNK_HEADER` (`unified.ts:194`) takes a missing count as 1. The parser sets a side's remaining count to 0 for an
  old count of 0, so a pure insertion reads as an empty removed side.
- `inPlacePairs` numbers lines through `blockNumbers(lines, start)` as `entry.line - start - index`. That is the count
  of unchanged lines before the changed line inside its hunk, so a replaced line pairs the same way with zero context
  and with context.
- Row E1 of `docs/THREAT-MODEL.md` is line 76 (3,824 characters). A11 is the last A row, and residual 48 is the last
  entry of section 3, so A12 and residual 49 are free.
- The other THREAT-MODEL and LIMITS passages that name the message stay true after the build. Residual 37's
  "`CONFIG_CHANGED_IN_DIFF` warning" is for a `config` input edit (a pharn-ci step line) pointing at an added config
  (`absent`). The LIMITS P09 passage covers `policy: never`, a removed pharn-ci step or `app-url`, all pharn-ci step
  lines. Every one of these keeps `warn` by the plan's rules.

What the round-3 changes do:

- **G2-1.** Residual 49 now says it narrows E1's sentence, and why E1 stays unedited (its length). A12 says the same
  if it fits under 400 characters. The pull request names the stale E1 sentence as a follow-up. Resolved within the
  SPEC.
- **G2-2.** Every hand-written diff is now in the `--unified=0` form, with git's own headers for insertion and
  removal. The two-hunk case asserts the hunk count, and a context-line variant is kept. In W the two edits are about
  ten lines apart, so the context-line variant's hunks do not overlap. Resolved.
- **G2-3.** The layout list now carries every refusal of the planned reader, and the plan requires the sentence that
  says the shapes are examples. Resolved, with one wording slip in the new list (G3-2).

New concerns, both wording only:

- **G3-1 (minor).** The CHANGELOG line describes the workflow rule more broadly than the code. Job-level lines of a
  test job and workflow-level keys of a guarded workflow keep `warn`, but the line implies they become `info`.
- **G3-2 (minor).** "a value on its own line" in the new layout list can be read as the normal block layout. The
  reader refuses a value on the key's line.

Carried forward without raising it again: the open question under Risks (G1-1), whether the owner's decision reaches
the test job's own non-test steps. No one answers mid-run in a `/pharn-loop`, so it is for the human, before
`/pharn-build` or at PR review.

Griller axes with no new finding:

- **Architecture and coupling.** Fit recognized. The new files sit under `packages/core/src/configChange/` and reuse
  TI11's exported helpers, as the SPEC asks. No shared mutable state.
- **Error handling.** Declaration recognized: one `try`/`catch` returns today's level, and the readers return null.
- **Performance.** No scaling risk recognized. The readers are linear and bounded by the 400-character line cap.
- **Privacy and security.** Both scanners are clean. The residual from the owner's decision is documented (LIMITS,
  residual 49, A12).
- **Testability.** Every AC is mapped. The zero-context form now matches the adapters, and AC-4 runs real git end to
  end.
- **Documentation.** output.md, LIMITS.md, THREAT-MODEL.md and CHANGELOG.md are declared. The only gaps are the two
  wording findings.
- **Comprehension.** Rationale recognized for `copiesMatchDiff`, the zero-context form and the E1 handling.
- **Observability.** No new runtime surface beyond a report level.

ADVISORY VERDICT: 2 concerns raised (0 blocking-severity, 2 advisory), for the human to weigh before /pharn-build.
