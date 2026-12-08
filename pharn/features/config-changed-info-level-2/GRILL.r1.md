# GRILL — config-changed-info-level-2

Plan: `pharn/features/config-changed-info-level-2/PLAN.md` (round 1) · chain: GREEN (verified by pharn/floor/check-plan-spec-agree.mjs) · lessons: GREEN (verified by pharn/floor/check-plan-lessons.mjs)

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
- id: G1-1
  type: FINDING
  rule_id: "P2"
  severity: important
  file: "pharn/features/config-changed-info-level-2/PLAN.md:247"
  problem: "A step added to the test job between the test step and the pharn-ci step that overwrites the coverage file (e.g. `- run: cp fixtures/full.info coverage/lcov.info`), or a changed `ref:` on that job's checkout step, is an 'any other step' line and reaches `info` with the verdict `pass`, the most direct attack on the gate, while the planned residual 49 and LIMITS bullet speak only generically of 'a part of a workflow the rule does not read'; the SPEC decides this, but the plan should name the coverage-overwrite case in residual 49 and docs/LIMITS.md, and the human should confirm the decision covers the test job's own non-test steps."
  evidence: "`step` location in any other step: allowed (AC-5 changes 1, 2 and 4: a setup step's `node-version`, `npm ci` replaced by `npm ci --ignore-scripts`, a step added to `lint`). This is the owner's decision: what such a step runs is not read"
- id: G1-2
  type: FINDING
  rule_id: "P5"
  severity: minor
  file: "pharn/features/config-changed-info-level-2/PLAN.md:67"
  problem: "`signalDiff === parsedDiff` is false whenever ANY diff entry is linguist-vendored, including one no signal reads (splitVendoredFiles returns a new array then), so a repository with vendored paths keeps `warn` for an honest workflow edit in any PR that also touches a vendored file; `vendored.skipped.length === 0` is the test that matches the SPEC's 'a changed file left out of the signals as vendored' (fail-closed either way, so a reading for the human to pick)."
  evidence: "signalsReadWholeDiff: boolean; // signalDiff === parsedDiff (no linguist-vendored entry was split off)"
- id: G1-3
  type: FINDING
  rule_id: "P6"
  severity: minor
  file: "pharn/features/config-changed-info-level-2/PLAN.md:70"
  problem: "The rule returns a bare boolean through about twenty fail-closed conditions (a dirty working-tree config, a vendored file, a layout refusal, a cut file, a dropped copy), and the SPEC fixes the message text, so a maintainer whose `node-version` bump still warns has no way to see which condition held it at `warn`; the plan should at least list the fail-closed reasons in the docs/LIMITS.md bullet, or say why no reason is surfaced."
  evidence: "export function configChangeIsInfo(facts: ConfigChangeFacts): boolean;"
- id: G1-4
  type: FINDING
  rule_id: "P6"
  severity: minor
  file: "pharn/features/config-changed-info-level-2/PLAN.md:294"
  problem: "The existing-test audit says every test naming the code was read, but omits three that do: packages/core/test/ac-test-files-deleted-render.test.ts, packages/core/test/ac-config-base-unreadable-docs.test.ts and packages/core/test/ac-fix-hints-mapping.test.ts (read in this grill: none pins the level, so the conclusion holds, but the list should be complete for the PR description rule 4 asks for)."
  evidence: "Every test that names `CONFIG_CHANGED_IN_DIFF`, every report-verdict assertion in a test that touches a workflow or the config, and every golden that holds the message were read this run."
- id: G1-5
  type: FINDING
  rule_id: "P5"
  severity: minor
  file: "pharn/features/config-changed-info-level-2/PLAN.md:537"
  problem: "The plan leaves open whether the CLI without `--base` may give `info` for a workflow edit while a config edit there stays `warn` ('The reviewer may decide otherwise'); the SPEC is silent, so this is a question for the human, not a decision the plan can take by documenting it."
  evidence: "The CLI defaults the base to `origin/main` and reads the workflow copies from committed objects, so a workflow edit can be `info` there while a config edit stays `warn`. The SPEC does not forbid it; the plan documents it rather than add a field to block it (P7). The reviewer may decide otherwise."
- id: G1-6
  type: FINDING
  rule_id: "P1"
  severity: minor
  file: "pharn/features/config-changed-info-level-2/PLAN.md:360"
  problem: "The fixture test's diff helper always emits one hunk spanning everything between the common prefix and suffix, so two edits far apart in one file become one block whose unchanged middle lines show as removed and re-added (a spurious guarded line in a workflow), and no planned test feeds `copiesMatchDiff` or the location rules a real multi-hunk git diff; add a two-hunk agreement case to the readers test."
  evidence: "A helper in the test builds the unified diff of a base and a head copy that differ in one contiguous block (common prefix and suffix, one hunk), so the diff always agrees with the copies."
```
<!-- GRILL-FINDINGS:END -->

## Summary (advisory)

The plan's code facts were spot-checked against today's tree in this grill and held: the level block in
`packages/core/src/report.ts` (~line 689), `loadConfigInUse` and `configCopyInUse` in
`packages/node-io/src/configFile.ts`, the CLI passing `diff: null` without `--base`, `isReportFlag`, `PLAIN_TOKEN`,
`BLOCK_SCALAR`, `inPlacePairs`, `oneLineRunCommand`, `runsTestCommand`, `readWorkflowFilters`, `STRICTNESS`, the
`yamlLines.ts` helpers, `isWorkflowFile`, `keepSignalFileText` (keeps text for the config in use and the workflows),
`changedConfigPaths`, and the verdict rule (only `warn` and `error` lift the verdict; no other consumer branches on a
message level). The existing Action case in `packages/cli/test/ac-config-changed.test.ts` really does pass
`threshold: 80` as both copies against a diff of `threshold: 90` to `threshold: 10`, so the `copiesMatchDiff` check is
needed, as the plan says, to keep that test at `warn`. `ac-config-at-merge-base-fixtures.test.ts` AC-4 asserts no level,
as the plan says. The docs anchors the plan edits exist (`docs/LIMITS.md` line 2550, the `docs/output.md` row, A11 and
residual 48 in `docs/THREAT-MODEL.md`, `### Changed` under Unreleased). The other doc passages that describe the
message as a flag (`docs/LIMITS.md` ~2290, `docs/THREAT-MODEL.md` residuals 37 and 38) stay true, because the edits they
describe are lines of the pharn-ci step, which stays `warn`.

The concerns:

- **G1-1 (important):** the owner's decision lets a non-test step in the test job reach `info`. That covers a step
  that overwrites the coverage file before the pharn-ci step reads it, and a checkout `ref:` change. Both used to give
  the verdict `warn` and now give `pass`. The SPEC settles it, so this is not a plan defect. But the planned residual
  and LIMITS text should name the coverage-overwrite case outright, and the human should confirm that the decision was
  meant to cover the test job's own steps.
- **G1-2:** the vendored-file precondition is broader than the SPEC wording. It fails closed.
- **G1-3:** nothing shows which fail-closed condition kept the message at `warn`.
- **G1-4:** the existing-test audit misses three files. They pin no level, so its conclusion holds.
- **G1-5:** the CLI-without-`--base` workflow case is an open question the plan answers itself.
- **G1-6:** no test covers multi-hunk diffs against `copiesMatchDiff` and the location rules.

Griller axes with no finding: architecture (the new `packages/core/src/configChange/` folder sits beside `signals/`
and `policy/`, and core stays pure), coupling (the reuse of TI11 internals is what the SPEC requires), documentation
(output.md, LIMITS.md, THREAT-MODEL.md and CHANGELOG.md are all declared), error handling (one `try`/`catch` returns
today's level), performance (linear readers, copies bounded at 1 MiB), privacy and security scanners (clean), and
testability (unit, fixture and node-io tests are declared, and every AC is mapped).

ADVISORY VERDICT: 6 concerns raised (0 blocking-severity, 1 important, 5 minor), advisory, for the human to weigh before /pharn-build.
