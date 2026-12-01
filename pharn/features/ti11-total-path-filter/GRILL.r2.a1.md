# GRILL — ti11-total-path-filter (round 2)

plan: `pharn/features/ti11-total-path-filter/PLAN.md` · chain: GREEN (verified by pharn/floor/check-plan-spec-agree.mjs) · lessons: GREEN (verified by pharn/floor/check-plan-lessons.mjs)

round: 2 (`grill-round.mjs current`: archived 1, replan_from r1)

skills: mode=none (no-skills); read=[]

grillers: 10 registered, 10 printed (pharn/floor/griller-extract.mjs) — 139039 B of griller files, 72251 B printed; deep omission: 10 pharn-owned, 0 other; left out where present: guarantee-audit (10), machine-readable-emission (10), two-layers (10), layer-1 (10), finding-output (10); kept whole: none

## Deterministic plan scans (`pharn/floor/grill-scan.mjs`)

Advisory: each finding below gates nothing. The scanners detect a pattern's presence on a line; a scanner finding
is not the griller's judgment.

Findings: none (no secrets, PII or i18n scanner hit).

- `scan-plan-migrations`: mentions false. Not a finding: whether the plan needs or adequately declares this is the migrations griller's judgment.
- `scan-plan-observability`: mentions true — lines 71 (logging), 553 (logging). Not a finding: whether the plan needs or adequately declares this is the observability griller's judgment.

## Findings

<!-- GRILL-FINDINGS:BEGIN — rendered by pharn/floor/grill-findings.mjs from grill-findings.json; do not edit -->
```yaml
- id: G2-1
  type: FINDING
  rule_id: "P5"
  severity: important
  file: "pharn/features/ti11-total-path-filter/PLAN.md:150"
  problem: "The readable-path rule never says whether a trigger the merge-base copy does not carry at all counts as 'not total', yet that choice decides whether a PR that adds a new pull_request_target trigger with a total filter, while pull_request still runs the workflow on every PR, blocks; AC-11 (base holds pull_request: {}, diff adds paths-ignore under pull_request_target:) passes or fails on it, so the plan should state the rule and AC-11's base shape, or ask the human."
  evidence: "When the base copy was read in full, T counts when the base is not total under T and HEAD is."
- id: G2-2
  type: FINDING
  rule_id: "P2"
  severity: important
  file: "pharn/features/ti11-total-path-filter/PLAN.md:162"
  problem: "On the fallback, an added alias line such as `pull_request: *f` or a merge key `<<: *f` under a pull request trigger, pointing at an unchanged anchored total list already in the merge-base copy (which an earlier merge can plant), adds no total glob token, no paths key and removes no filter line, so no fallback hit fires and the existing trigger rule excuses the re-added trigger; the plan neither fails closed on an added alias or merge key line nor names this miss in the planned docs/LIMITS.md bullet."
  evidence: "(a) A token whose value is `**`, `**/*` or `**/**`, or one of those three behind `!`, under any key."
- id: G2-3
  type: FINDING
  rule_id: "P5"
  severity: minor
  file: "pharn/features/ti11-total-path-filter/PLAN.md:171"
  problem: "The G1-3 fail-closed walk blocks almost every added block-list filter on a workflow the reader refuses (an added list is usually followed by an unchanged line), yet when the HEAD text is present but refused (anchors, tabs) the fallback could continue the walk, and find the parent trigger of hit (c), through that HEAD text's own following lines, failing closed only on a line it cannot follow; the plan considers only the base copy for this and should ask the human whether to use the HEAD text."
  evidence: "A line that is not both added and kept stops the walk with a hit. This holds whether or not items were collected"
- id: G2-4
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/ti11-total-path-filter/PLAN.md:335"
  problem: "The replacement 'Triggers by token' sentence implies a total paths filter is judged under any trigger and that branches and tags are never judged, but the rule judges only pull_request and pull_request_target filters on a readable copy, and the fallback blocks an added `branches: ['**']` or `tags: ['**']` on a copy that could not be read in full."
  evidence: "\"Other filters (`branches`, `tags`, and a `paths` or `paths-ignore` filter that does not match every path) are not judged, and a\""
- id: G2-5
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/ti11-total-path-filter/PLAN.md:121"
  problem: "The second read of workflow text, in every mode but off and with a budget of its own, raises the PR-controlled text the job can hold by up to another 16 MiB per side, but docs/LIMITS.md section 8 (which says only the test and test-config text has pharn-ci caps) and docs/THREAT-MODEL.md residual 18 (up to 16 MiB per side) are not in the planned doc edits."
  evidence: "This read has its own `TEST_SOURCE_LIMITS` budget. It makes no git call when no workflow is changed. It runs only where"
- id: G2-6
  type: FINDING
  rule_id: "P1"
  severity: minor
  file: "pharn/features/ti11-total-path-filter/PLAN.md:331"
  problem: "The node-io check that a change with no workflow makes no extra read compares against 'before', which no longer exists once the code changes, so the test needs a fixed expected number of batch calls for that commit pair to be able to fail."
  evidence: "A second commit pair that changes no workflow makes no more batch calls than before (no extra read)."
```
<!-- GRILL-FINDINGS:END -->

## Summary (advisory)

Round 1's replans are addressed in the plan text. G1-1 and G1-2: workflow copies now come from their own
`readChangedSources` read with their own budget. This matches the live pattern for P13 and dependency safety in
`packages/node-io/src/gatherSources.ts` (read this run, lines 324 to 386). G1-3: the walk now fails closed on an unseen
line after items. G1-4 and G1-5: the LIMITS bullet names the misses, and the stale sentence is narrowed. G1-7: CRLF is
handled and tested. G1-8: the totality rule has its own file. The live-state claims I checked against the tree at
996d9116 hold:

- `detectTI11` is at `check.ts:424`.
- `testKeysOf` is private, at `ti11.ts:249`.
- Core reads `TestSources` by path, or keeps only `.py` test files (`ti03Aliases.ts`, `ti09Shared.ts`, `testPairs.ts`,
  `pythonSides.ts`).
- The fixture-listing tests count only `.diff` names directly under `TI11/`, or the names they list.
- No existing workflow fixture adds a standalone total glob or a `paths` key. `block-coverage-exclude-added.diff`'s
  `src/billing/**` is not a token of its own under the tokenizer's rules, so `BEFORE_DIGEST` should hold.

Concerns for round 2:

- **G2-1 (important): the rule for a trigger the base copy lacks.** The plan does not say whether such a trigger counts
  as "not total". AC-11's result depends on the answer. A literal reading also blocks a no-op: adding a total-filtered
  `pull_request_target` while `pull_request` still runs the workflow.
- **G2-2 (important): an alias can bypass the fallback.** When the HEAD copy holds an alias, the reader refuses it. An
  added `pull_request: *f` (or `<<: *f`) that points at an anchored total list already in the base copy then triggers
  no fallback rule. The existing trigger rule excuses the re-added trigger. This takes two pull requests, because the
  anchor must reach the base first. The plan should either fail closed on an added alias or merge-key line, or name the
  miss in `docs/LIMITS.md`. The human should choose.
- **G2-3 (minor, a question): the noise of the fail-closed walk.** When the HEAD text is present but refused, the walk
  of hit (c) could use that text to see the items and the parent trigger. That would cut false blocks on workflows
  that use anchors, without giving up failing closed.
- **G2-4, G2-5 (minor): doc accuracy.** The new "Triggers by token" sentence over-generalises. LIMITS section 8 and
  residual 18 do not mention the second read or its added memory bound.
- **G2-6 (minor): a test with no baseline.** The node-io "no extra read" test compares against a baseline that will not
  exist after the change.

Griller notes (prose, no finding):

- **Architecture: fits.** The plan reuses `readChangedSources` and `readTestSources`. The new core files are pure and
  hold one reason each.
- **Coupling.** `TestSources` sides now also carry workflow files. Today's consumers are path-keyed, and the plan
  documents this in the `check.ts` doc comment. A future consumer that walks every file as a test file would be wrong,
  and that is noted here only.
- **Security and privacy: scanner clean.** Details are fixed text, and no workflow text leaves the job.
- **Performance: linear passes, growth-tested by AC-16.** When a policy is in force, P13 and the new read fetch the
  same workflow blobs twice. That costs little.
- **Observability.** A failed workflow read logs one line through `readChangedSources`. The fallback is visible in the
  detail sentence.
- **Error handling.** Each source state is mapped: unavailable, dropped, absent or refused.
- **Testability: present.** Fixtures, unit tests, a real-git node-io test and the AC tests are declared.
- **Documentation: declared** for the LIMITS, output, checks, THREAT-MODEL and CHANGELOG files. G2-4 and G2-5 are the
  gaps.

ADVISORY VERDICT: 6 concerns raised (0 blocking-severity, 2 important, 4 minor), for the human to weigh before
/pharn-build. This is model judgment, not a statement that the plan is sound.
