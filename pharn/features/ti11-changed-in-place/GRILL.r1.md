# GRILL — ti11-changed-in-place (round 1)

Plan: `pharn/features/ti11-changed-in-place/PLAN.md` · chain: GREEN (verified by pharn/floor/check-plan-spec-agree.mjs) · lessons: GREEN (verified by pharn/floor/check-plan-lessons.mjs)

skills: mode=none (no-skills); read=[]
grillers: 10 registered, 10 printed (pharn/floor/griller-extract.mjs) — 139039 B of griller files, 72251 B printed; deep omission: 10 pharn-owned, 0 other; left out where present: guarantee-audit (10), machine-readable-emission (10), two-layers (10), layer-1 (10), finding-output (10); kept whole: none

## Deterministic plan scans (`pharn/floor/grill-scan.mjs`)

Advisory: each finding below gates nothing. The scanners detect a pattern's presence on a line; a scanner finding
is not the griller's judgment.

Findings: none (no secrets, PII or i18n scanner hit).

- `scan-plan-migrations`: mentions false. Not a finding: whether the plan needs or adequately declares this is the migrations griller's judgment.
- `scan-plan-observability`: mentions true — lines 124 (logging), 129 (instrumentation), 308 (logging), 309 (logging). Not a finding: whether the plan needs or adequately declares this is the observability griller's judgment.

## Findings

<!-- GRILL-FINDINGS:BEGIN — rendered by pharn/floor/grill-findings.mjs from grill-findings.json; do not edit -->
```yaml
- id: G1-1
  type: FINDING
  rule_id: "P7"
  severity: important
  file: "pharn/features/ti11-changed-in-place/PLAN.md:27"
  problem: "The neutered-block test is described per pair, so a changed block with N paired lost lines scans its N added lines N times (quadratic in one large block), against the SPEC constraint that the comparison reads each line a bounded number of times; compute a per-block neutered flag once, and skip the in-place verdict once removedCommand and changedCommand are both set."
  evidence: "the changed block holds no added line that TI11's `continue-on-error: true` rule or disabling-`if:` rule matches ... In the loop, a `lost` key's line goes to a per-line in-place verdict ... stops early only when all three are set"
- id: G1-2
  type: FINDING
  rule_id: "P7"
  severity: important
  file: "pharn/features/ti11-changed-in-place/PLAN.md:103"
  problem: "The plan does not say scriptContext (a files lookup, readPackageScripts JSON parse and a full-text `working-directory` scan of the head copy) is computed once per file; called per lost line it is O(lines x text), and no bounds test pins it."
  evidence: "`scriptContext(file: DiffFile, sources: TestSources | undefined): PackageScripts | null`, as Approach 4 describes."
- id: G1-3
  type: FINDING
  rule_id: "P2"
  severity: important
  file: "pharn/features/ti11-changed-in-place/PLAN.md:34"
  problem: "Resolving a script reads only package.json, but PR-controlled package-manager config (an `.npmrc` `script-shell`, `.yarnrc.yml`) changes what `npm run <script>` executes, so a direct-runner step respelled to a script run (`npx vitest run` to `npm run test:coverage`) plus such a config becomes excused where it blocks today; the plan neither withdraws the excuse when the diff touches that config nor names it among the THREAT-MODEL and LIMITS residuals."
  evidence: "**Script run.** A package-manager script run is resolved through the root `package.json` scripts, in exactly these forms"
- id: G1-4
  type: FINDING
  rule_id: "P1"
  severity: minor
  file: "pharn/features/ti11-changed-in-place/PLAN.md:114"
  problem: "After an excuse all three verdicts are unset, so the named-test-files warn now runs on the replacement of an honest respelling that already named test files (`pytest tests/test_a.py` to `python -m pytest tests/test_a.py`, or a script whose body names files): its key differs from the removed key, so neither excuse holds and a misleading `may stand in for the full test run` warn appears; the plan neither decides this nor tests it."
  evidence: "The named-test-files warn runs only when all three are unset."
- id: G1-5
  type: FINDING
  rule_id: "P3"
  severity: minor
  file: "pharn/features/ti11-changed-in-place/PLAN.md:94"
  problem: "ti11SameRun.ts keeps its own plain-token class and launcher tables, a second copy of `PLAIN_TOKEN` in ti11.ts and of the launcher forms in ti11Keys.ts (`JS_LAUNCHER`, `runnerStart`, `PY_WRAPPER`), which can drift; export and reuse the existing ones where the meaning is the same, and say why where it deliberately differs."
  evidence: "Keep the plain-token class, the seven report flags, the launcher tables, the family set and `MAX_SCRIPT_HOPS = 4` as module constants"
- id: G1-6
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/ti11-changed-in-place/PLAN.md:290"
  problem: "The head-side risk is framed as a new TI11 gap, but the `test` script edit alone (workflow still `npm test`) already gets only TI10's judgment today, so the respelling opens no new path; the THREAT-MODEL and LIMITS text should say that accurately, and whether the stricter no-resolution-when-package.json-is-touched reading is wanted is a question for the human."
  evidence: "**Head-side resolution (SPEC decision, flagged for the grill).** Both sides of a pair resolve through the HEAD"
- id: G1-7
  type: FINDING
  rule_id: "P6"
  severity: minor
  file: "pharn/features/ti11-changed-in-place/PLAN.md:71"
  problem: "The workflow read now puts a root package.json on the head side with no base copy, and the plan does not record a check that every other reader of `testSources.head` (TI09, TI10, the test pairing, the Python index) looks files up by diff path rather than iterating the side, which is what keeps a head-only package.json from reading as added."
  evidence: "sources. That read now also selects the root `package.json` on the head side, when it selects any workflow and"
- id: G1-8
  type: FINDING
  rule_id: "P6"
  severity: minor
  file: "pharn/features/ti11-changed-in-place/PLAN.md:308"
  problem: "A fail-closed block (package.json not read or dropped, no head copy, a `working-directory`, a cut file) gives the same fixed sentence as a real mismatch, and the node-io log line for a failed read still names only the path filters, so a maintainer cannot see why an honest script respelling blocked."
  evidence: "**Log line.** node-io's log line for a failed workflow read still says only the path filters were affected. Updating"
- id: G1-9
  type: FINDING
  rule_id: "P1"
  severity: minor
  file: "pharn/features/ti11-changed-in-place/PLAN.md:151"
  problem: "The hop-bound tests use 3 and 5 hops and skip the boundary at exactly 4, and the plan does not define whether the first script lookup counts as a hop, so an off-by-one in `MAX_SCRIPT_HOPS` goes unpinned."
  evidence: "a 5-hop chain blocks and a 3-hop chain passes;"
```
<!-- GRILL-FINDINGS:END -->

## Summary (advisory)

The plan reads the live code accurately: the pairing formula over `DiffHunk` (`line - start - index` counts the
unchanged lines before a line on each side), the hook point at `classifyKey`'s `lost` verdict in `ti11.ts`, the reuse
of `readPackageScripts`, and the node-io workflow read (`readTestSources` accepts a `select` that names paths outside
the diff, and `mergeWorkflowSources` keeps an entry the test read already holds) all match the tree. Every SPEC
criterion AC-1 to AC-17 has a mapped route, and the ones I traced by hand against `ti11Keys.ts` (AC-1, AC-2, AC-6,
AC-8, AC-10, AC-11, AC-12, AC-13, AC-14) come out as the mapping says. No other `.diff` fixture outside
`fixtures/test-integrity/TI11/` changes a workflow, so the pinned digests outside TI11 are not at risk from the new
sentence.

The concerns, in order of weight:

- **Performance (G1-1, G1-2).** As written, the in-place verdict can become quadratic in one big changed block (the
  neutered-block scan) and in file text (`scriptContext` per line). Both are cheap to fix by computing per block and
  per file, and the SPEC's bounded-reading constraint asks for it. The plan's bounds test should pin it with a growth
  case.
- **Security (G1-3).** The script reading trusts `package.json` alone. A PR that respells a direct runner to a script
  run and also ships an `.npmrc` `script-shell` (or yarn config) gets an excuse it does not get today. This is the one
  concern where the rule opens a path that is closed today. The options are: no excuse for a script-form replacement
  when the diff touches package-manager config, or name it as a residual in `docs/THREAT-MODEL.md` and
  `docs/LIMITS.md`. That choice is for the human.
- **Behaviour after an excuse (G1-4).** An excused respelling of a step that named test files now gets a
  named-test-files `warn` it does not deserve. It is not a regression (today it blocks), but it is not the clean pass
  the intent describes.
- **Smaller items.** Duplicated token and launcher tables (G1-5). The head-side risk is framed more broadly than it
  is (G1-6). An unstated check that other head-side readers ignore a head-only `package.json` (G1-7; the TI09 and TI10
  paths I read look files up by diff path). Fail-closed blocks give no reason (G1-8). The hop-bound boundary is not
  pinned (G1-9).

No hostile or instruction-like content was found in the PLAN or SPEC.

ADVISORY VERDICT: 9 concerns raised (0 blocking-severity, 3 important, 6 minor) — for the human to weigh before /pharn-build. This is model judgment and not a guarantee of plan quality; the two floor results in the header are this stage's only deterministic claims.
