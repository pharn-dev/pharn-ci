# GRILL — config-changed-info-level-2

Plan: `pharn/features/config-changed-info-level-2/PLAN.md` (round 2, re-plan from r1) · chain: GREEN (verified by pharn/floor/check-plan-spec-agree.mjs) · lessons: GREEN (verified by pharn/floor/check-plan-lessons.mjs)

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
- id: G2-1
  type: FINDING
  rule_id: "P7"
  severity: important
  file: "pharn/features/config-changed-info-level-2/PLAN.md:487"
  problem: "Row E1 of docs/THREAT-MODEL.md says outright that `CONFIG_CHANGED_IN_DIFF` is a warning (except the unreadable merge-base case), and E1 lists the flagged config and workflow edits as its mitigation for a change that grades itself; after this build that sentence is false for every `info` case, and the same document will hold the new A12 and residual 49 saying the opposite. The SPEC forbids editing E1 (a line over 400 characters), so the plan should make the new A12 row or residual 49 say that it narrows E1's sentence on this message, or name the stale E1 sentence as a follow-up in the PR, rather than ship a security document that contradicts itself without saying so."
  evidence: "It says this is the owner's decision (CORE-415), that the message still names the file at `info`, and that the diff-coverage gate itself still reads the coverage file it is given. The row E1 (over 400 characters) is not edited."
- id: G2-2
  type: FINDING
  rule_id: "P6"
  severity: minor
  file: "pharn/features/config-changed-info-level-2/PLAN.md:438"
  problem: "The two-hunk case is built on git's default three lines of context, but the CLI and the Action diff with `--unified=0` (`gitDiffArgs` in packages/core/src/inputs.ts:253), so in production every separated edit is its own hunk with no context lines, however close the edits are; a diff text written with context lines checks a shape the adapters never produce. The case should write its two hunks in the `--unified=0` form (it can keep a context-line variant), and the 'more than six lines apart' requirement is then not needed."
  evidence: "Workflow W with two edits far apart, so that git's default three lines of context give two hunks"
- id: G2-3
  type: FINDING
  rule_id: "P6"
  severity: minor
  file: "pharn/features/config-changed-info-level-2/PLAN.md:332"
  problem: "The G1-3 remedy lists the layout refusals as if the list were complete, but it leaves out several the planned reader also has: a `- |` or `- >` sequence item, a step `run:` or `uses:` with an empty value, a `uses:` block scalar, a double-quoted `uses:` value with a backslash, a line between two fixed indentation levels, a non-empty `jobs` or `steps` value, and the refusals under `on:` inherited from `readWorkflowFilters`. A maintainer whose honest edit still warns for one of these will not find it. The bullet should either list every refusal or say plainly that the layout refusals it names are examples."
  evidence: "layout the reader refuses (a line break other than LF or CR LF, a tab in indentation, an anchor, alias, tag or merge key, a second document, a flow collection or quoted value that does not close on its line, a plain value continued on another line, a line over 400 characters, a repeated key, a step or job written as a flow mapping)"
```
<!-- GRILL-FINDINGS:END -->

## Summary (advisory)

This round grilled the re-plan for the three findings round 1 triaged `replan` (G1-1, G1-3, G1-6). It also re-read the
code facts the new passages rest on, on today's tree:

- `readWorkflowFilters` accepts workflow W's shape. It refuses only the shapes its doc comment names, so running it
  first does not keep every workflow at `warn`.
- `oneLineRunCommand` strips and trims the line through `stripComment`, so it reads an indented diff line.
- `inPlacePairs` pairs on `hunk.removed` and `hunk.added`, which carry absolute line numbers.
- `isReportFlag` and `PLAIN_TOKEN` are private and hold exactly the seven-flag list.
- `omittedBeforePolicy`, `textTruncatedFiles`, `textLineCutFiles` and `signalDiff` all exist in `check()` before
  `base` is built.
- Every `buildReport` call in `check()` spreads `base`, so the new input reaches all of them.
- The Action diffs `merge-base...context.sha`, the merge commit it checks out, so the config's head copy from the
  working tree agrees with the diff.
- The markdown renderer prints an `info` message with its own icon and hint. The verdict and the Action's error list
  read only `warn` and `error`.
- The proposed `docs/output.md` row measures 385 characters, under the 400 limit. That table's second column is not
  padded, so no other row changes.

What the round-2 changes do:

- **G1-1.** The rule is unchanged. The LIMITS bullet and residual 49 now name the coverage-overwrite step and the
  checkout `ref:` case outright. Whether the owner meant the decision to reach the test job's own non-test steps is
  still an open question under Risks. No one answers mid-run in a `/pharn-loop`, so this grill carries it forward
  without raising it again: it is for the human, before `/pharn-build` or at PR review.
- **G1-3.** The plan explains why no reason can appear in the report, and adds a fail-closed list to LIMITS. That list
  claims nothing the code does not check. It is shorter than the code's refusals, though (G2-3).
- **G1-6.** The two-hunk test is planned. Its premise about git's context width is off for this repository (G2-2).

New concerns:

- **G2-1 (important).** THREAT-MODEL E1 says the message "is a warning". E1 stays as it is by SPEC rule, so after
  this build the threat model contradicts itself. The plan should say so in A12 or residual 49, or name it as a
  follow-up.
- **G2-2 (minor).** The real adapters diff with `--unified=0`. The two-hunk test should use that shape.
- **G2-3 (minor).** The LIMITS list of layout refusals reads as complete but is not.

Griller axes with no new finding:

- **Architecture and coupling.** The fit is unchanged from round 1, and reusing TI11's internals is what the SPEC
  asks for.
- **Error handling.** One `try`/`catch` returns today's level.
- **Performance.** The readers are linear and the copies are bounded.
- **Privacy and security.** Both scanners are clean. The residual from the owner's decision is documented under G1-1.
- **Testability.** Every AC is mapped, AC-TESTS.md builds each diff from the two copies, and the two-hunk case has
  been added.
- **Documentation.** output.md, LIMITS.md, THREAT-MODEL.md and CHANGELOG.md are declared. The only gap is E1 (G2-1).
- **Comprehension.** The plan states why it keeps `copiesMatchDiff`: the existing Action case would otherwise move.
- **Observability.** No new runtime surface beyond a report level.

ADVISORY VERDICT: 3 concerns raised (0 blocking-severity, 1 important, 2 minor), advisory, for the human to weigh before /pharn-build.
