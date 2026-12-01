# GRILL — ti11-total-path-filter (round 1)

Plan: `pharn/features/ti11-total-path-filter/PLAN.md` · chain: GREEN (verified by pharn/floor/check-plan-spec-agree.mjs) · lessons: GREEN (verified by pharn/floor/check-plan-lessons.mjs)

skills: mode=none (no-skills); read=[]
grillers: 10 registered, 10 printed (pharn/floor/griller-extract.mjs) — 139039 B of griller files, 72251 B printed; deep omission: 10 pharn-owned, 0 other; left out where present: guarantee-audit (10), machine-readable-emission (10), two-layers (10), layer-1 (10), finding-output (10); kept whole: none

## Deterministic plan scans (`pharn/floor/grill-scan.mjs`)

Advisory: each finding below gates nothing. The scanners detect a pattern's presence on a line; a scanner finding
is not the griller's judgment.

Findings: none (no secrets, PII or i18n scanner hit).

- `scan-plan-migrations`: mentions true — lines 17 (revert). Not a finding: whether the plan needs or adequately declares this is the migrations griller's judgment.
- `scan-plan-observability`: mentions false. Not a finding: whether the plan needs or adequately declares this is the observability griller's judgment.

## Findings

<!-- GRILL-FINDINGS:BEGIN — rendered by pharn/floor/grill-findings.mjs from grill-findings.json; do not edit -->
```yaml
- id: G1-1
  type: FINDING
  rule_id: "P3"
  severity: important
  file: "pharn/features/ti11-total-path-filter/PLAN.md:66"
  problem: "Merging workflow paths into the default test-source selection makes workflow reads and test-file reads share one 200-file and 16 MiB budget, so a changed workflow can push an added or deleted test file past the cap (turning it into a fail-closed index-unavailable error in block mode), and padded test files can push the workflow out; the existing pattern in node-io gatherSources (readChangedSources, used for P13's selectSelfModificationPaths and for dependency safety, each with its own select) keeps a separate read and budget, and a separate read merged into the same TestSources sides would still meet the SPEC's 'in its test sources' wording."
  evidence: "node-io's `readTestSources` default becomes `withWorkflowSourcePaths(selectTestSourcePaths(diff, repoFiles), diff)`. The same single read plan runs under the same caps."
- id: G1-2
  type: FINDING
  rule_id: "P2"
  severity: important
  file: "pharn/features/ti11-total-path-filter/PLAN.md:419"
  problem: "A pull request that modifies 200 test files (planned first on both sides) drops the workflow on both sides as over-file-cap, and a removal-only change such as deleting `- '!src/**'` from a paths-ignore list then gives no signal at all, because the removed-line rule needs the merge-base copy read in full; the plan names this but neither closes it (for example by planning workflow paths in a first tier, or a budget of their own) nor asks whether it is acceptable against the SPEC Intent that the PR must not turn the gate off by making the workflow unreadable."
  evidence: "A pull request can also pad modified test files to push a workflow past the cap. The fallback then blocks on added lines, but a removal-only change (AC-6) on an unread base is not seen."
- id: G1-3
  type: FINDING
  rule_id: "P2"
  severity: important
  file: "pharn/features/ti11-total-path-filter/PLAN.md:109"
  problem: "Fallback hit (c) judges only the added items under an added empty filter key and gives no hit when unseen unchanged items follow them, so on a HEAD made unreadable by the PR (an added anchor or tab), renaming an unchanged `branches:` key with an unchanged `- '**'` item to `paths-ignore:` and inserting one added `- 'src/**'` item before it yields a total paths-ignore that no fallback rule reports (the removed `branches:` line is not a filter line in the base, and no added token is a total glob); the SPEC only fixes the case where the walk meets an unseen line before any item, so the human should decide whether a walk that ends on an unseen line after items also fails closed (which needs the pass-filter-fallback-empty-key-items fixture to end its items on an added non-item line) or is named in docs/LIMITS.md."
  evidence: "If it reaches added, kept item lines, those items are judged as the filter's entries by the totality rule (no hit for `- 'docs/**'`)."
- id: G1-4
  type: FINDING
  rule_id: "P7"
  severity: important
  file: "pharn/features/ti11-total-path-filter/PLAN.md:245"
  problem: "The planned 'What TI11 misses' bullet lists the fallback's causes and its false blocks but not its misses: a line removed from a pull request path filter goes unseen when the merge-base copy is not read in full (both copies over a cap, or a base the reader refuses, such as one with anchors, which a PR can shape through an earlier merge per THREAT-MODEL row C7), and when the base is refused but HEAD is readable; the product rule requires docs/LIMITS.md to name what the signal misses."
  evidence: "the fallback: a copy that \"could not be read in full\", from a cap (`200-file`), a missing copy (a shallow checkout, a `compare-API` diff), or a shape (tab indentation, anchors, aliases, merge keys, tags, a second document, a lone CR, U+2028, a flow under `on:` across lines). The fallback blocks on added lines, whether or not the workflow runs tests."
- id: G1-5
  type: FINDING
  rule_id: "P7"
  severity: important
  file: "pharn/features/ti11-total-path-filter/PLAN.md:234"
  problem: "Dropping only the 'not even a ... (follow-up CORE-622)' clause leaves the live docs/LIMITS.md line 234 sentence 'Other filters (`branches`, `paths`, `paths-ignore`) are not judged', which becomes false once TI11 judges pull request paths and paths-ignore filters; the edit should also narrow that sentence (for example to filters other than a pull request path filter that matches every path)."
  evidence: "`docs/LIMITS.md`: in \"Triggers by token\", drop the clause \"not even a `paths-ignore: [\"**\"]` that stops the workflow on every pull request (follow-up CORE-622)\"."
- id: G1-6
  type: FINDING
  rule_id: "P5"
  severity: minor
  file: "pharn/features/ti11-total-path-filter/PLAN.md:94"
  problem: "When the merge-base copy is present but refused and HEAD is readable, a trigger counts only if a filter line under it is added, so a PR that removes the shape that made the base unreadable together with a negation item (removal-only on the filter) gives nothing and no fallback runs; this follows the SPEC, but whether a present-but-refused base should be treated like an absent one or fail closed is a question for the human, not a choice the plan can make silently."
  evidence: "When the base copy is absent, dropped or refused, T counts when HEAD is total under T and the key line or an item line of a filter under T in HEAD is among the diff's added line numbers"
- id: G1-7
  type: FINDING
  rule_id: "P6"
  severity: minor
  file: "pharn/features/ti11-total-path-filter/PLAN.md:141"
  problem: "The reader accepts CRLF but the plan never says that the CR is dropped before keys and values are read, and no test reads a CRLF workflow; if the CR stays on the line, `pull_request:` followed by CR is not a key, the copy is refused, and every CRLF workflow lands on the fallback, so its false blocks spread to readable files."
  evidence: "U+0085, U+2028 or U+2029 anywhere, or a CR not followed by LF."
- id: G1-8
  type: FINDING
  rule_id: "P3"
  severity: minor
  file: "pharn/features/ti11-total-path-filter/PLAN.md:185"
  problem: "The totality rule (GitHub path-glob semantics, shared by the readable path and the fallback) sits in the YAML shape reader's file, so that file changes for two reasons: the shapes the reader accepts, and which globs count as total."
  evidence: "Create `packages/core/src/signals/workflowFilters.ts` with `readWorkflowFilters` and the shared totality function `filterIsTotal(kind, entries)`, both exported"
```
<!-- GRILL-FINDINGS:END -->

## Summary (advisory)

The plan's live-state claims held when checked this run: `detectTI11` is called once at `check.ts` line 424;
`testKeysOf` is private at `ti11.ts` line 249; `selectTestSourcePaths` leaves workflows out and
`ac-test-sources-select.test.ts` pins that; P13's reader is `policy/selfmod/workflows.ts`; the read plan's caps and drop
reasons are as stated; only `block-coverage-exclude-added.diff` adds a `**` line among the workflow fixtures, and no
test builds a workflow diff with a `paths` key or a total glob; workflow files already count as signal files whose
5000-line or 400-character cut is an error in block mode (`textCutSignalFiles`), so a truncated workflow diff is not a
new hole. Every one of the 19 acceptance criteria has an approach in the mapping, and each one fails before the build.

The plan asks grill to confirm that the fallback does not need "runs tests". Answer: yes. AC-12 needs a block with no
test command in any copy, and that includes the dropped-HEAD cases where the base was read in full and shows no test
command. The SPEC requires this.

The concerns are about fail-closed coverage and honest limits, not the readable path:

- **Reading through the shared budget (G1-1, G1-2).** Workflow reads now compete with test-file reads for the same
  200 files. That changes test-file outcomes on large PRs. It also lets a PR that pads its test files drop the workflow
  from both copies, after which a filter line it only removes is never seen. node-io already reads P13's and dependency
  safety's files with a separate selection and budget (`readChangedSources`). A separate read (or a first tier) merged
  into the same `TestSources` sides would close the padding route and still meet the SPEC's "in its test sources".
- **Gaps in the fallback (G1-3, G1-6).** On a HEAD the PR makes unreadable, renaming an unchanged key to `paths-ignore:`
  and inserting one added non-total item before an unchanged total item is not caught. When the base is refused and
  HEAD is readable, a removal-only change is not judged. Both follow the SPEC's wording, so the human decides whether
  they fail closed or are listed as limits.
- **Docs (G1-4, G1-5).** The new LIMITS bullet does not name the removal-only misses. The plan's edit to "Triggers by
  token" leaves a sentence saying `paths` and `paths-ignore` are not judged, which this change makes false.
- **Smaller points (G1-7, G1-8).** The plan does not say how it handles CRLF, which affects false blocks only. The
  totality rule sits in the reader's file.

Grillers: architecture, coupling, security, documentation and comprehension each raised the findings above under
their own axis (P3, P2, P7). Testability found a verification approach present (fixtures, three unit test files and the
19 AC tests). Error-handling found a failure surface declared (the fallback, the drop reasons, the refusal set).
Performance found the single-pass, linear design and AC-16's CPU bound adequate. Observability and privacy raised
nothing: this change has no runtime outside the CI job, and it handles no personal data. The detail text is fixed and
quotes nothing from the workflow. No instruction-looking content in the plan was hostile. The Step 1 note about the
Write tool and backslash-u escapes is build guidance, not an injection.

Unverified here: whether GitHub treats `paths: []` as "matches nothing" (the SPEC asserts it), and whether GitHub
Actions now accepts YAML anchors (if it does, anchored workflows are legitimate and always fall back to the
fallback path, which makes G1-4 and G1-6 more likely in practice).

ADVISORY VERDICT: 8 concerns raised (0 blocking-severity, 5 important, 3 minor), for the human to weigh before /pharn-build. This is not a statement that the plan is sound.
