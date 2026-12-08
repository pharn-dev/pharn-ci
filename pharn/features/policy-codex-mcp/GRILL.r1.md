# GRILL — policy-codex-mcp (round 1)

Plan: `pharn/features/policy-codex-mcp/PLAN.md` · chain: GREEN (verified by pharn/floor/check-plan-spec-agree.mjs) · lessons: GREEN (verified by pharn/floor/check-plan-lessons.mjs)

mode: full (/pharn-grill policy-codex-mcp)

skills: mode=none (no-skills); read=[]

grillers: 10 registered, 10 printed (pharn/floor/griller-extract.mjs) — 139039 B of griller files, 72251 B printed; deep omission: 10 pharn-owned, 0 other; left out where present: guarantee-audit (10), machine-readable-emission (10), two-layers (10), layer-1 (10), finding-output (10); kept whole: none

## Deterministic plan scans (`pharn/floor/grill-scan.mjs`)

Advisory: each finding below gates nothing. The scanners detect a pattern's presence on a line; a scanner finding
is not the griller's judgment.

Findings: none (no secrets, PII or i18n scanner hit).

- `scan-plan-migrations`: mentions false. Not a finding: whether the plan needs or adequately declares this is the migrations griller's judgment.
- `scan-plan-observability`: mentions true — lines 75 (spans). Not a finding: whether the plan needs or adequately declares this is the observability griller's judgment.

## Findings

<!-- GRILL-FINDINGS:BEGIN — rendered by pharn/floor/grill-findings.mjs from grill-findings.json; do not edit -->
```yaml
- id: G1-1
  type: FINDING
  rule_id: "P7"
  severity: important
  file: "pharn/features/policy-codex-mcp/PLAN.md:439"
  problem: "The SPEC puts the precision-corpus count (repositories tracking a .codex/config.toml with mcp_servers, P04/P05 findings under a sample policy, how many are wrong) in scope, but no Step of the plan runs it: Step 9 lists build, lint and tests only, and the item is handed to an unnamed later session, so nothing in the pipeline owns it."
  evidence: "Pull request body (for the session that opens it, not the build): (1) the precision numbers: run the precision"
- id: G1-2
  type: FINDING
  rule_id: "P0"
  severity: minor
  file: "pharn/features/policy-codex-mcp/PLAN.md:171"
  problem: "The literalString rewrite in the shared TOML reader is claimed to give the same accept and reject results for every input, but no step names a test pinning the boundary inputs (a newline before the closing quote, no closing quote before end of file, the closing quote only on a later line), so the equivalence rests on reasoning plus the existing suites only and should be labeled advisory or pinned."
  evidence: "or a loop bounded by `close`), never by an unbounded `indexOf(\"\\n\")`. Same results as before for every input. Touch"
- id: G1-3
  type: FINDING
  rule_id: "P1"
  severity: minor
  file: "pharn/features/policy-codex-mcp/PLAN.md:144"
  problem: "Decision D6 (a Codex server with enabled = false is still judged) has no test in Step 7's reader or case list, so a later reader change that skips disabled servers would turn a block into a pass with every test green."
  evidence: "D6. A Codex server with `enabled = false` is still judged (`enabled` is never read), as `disabledMcpjsonServers` never"
- id: G1-4
  type: FINDING
  rule_id: "P2"
  severity: minor
  file: "pharn/features/policy-codex-mcp/PLAN.md:184"
  problem: "The D7 multi-line-string refusal matches the table name only as bare mcp_servers, \"mcp_servers\" or 'mcp_servers', so a line such as [\"mcp_\\u0073ervers\".evil] inside a multi-line string, which read alone names the mcp_servers table, is not refused although the SPEC asks for any line that would name it."
  evidence: "`^[ \\t]*\\[\\[?[ \\t]*(?:mcp_servers|\"mcp_servers\"|'mcp_servers')[ \\t]*[.\\]]` (a header) or"
- id: G1-5
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/policy-codex-mcp/PLAN.md:87"
  problem: "The new .codex/config.toml paths share the existing read caps (200 files, 16 MiB in all) with the settings and MCP JSON files, and the caps are applied in path order, so in a repository near the cap a newly read Codex file can push a JSON file it used to read to over-file-cap or over-total-cap (an error, fail closed); this contradicts the unqualified rule that the other files keep their current results and is not named in the plan or in LIMITS."
  evidence: "8. The other MCP files, the Claude Code settings and every existing fixture keep their current results."
- id: G1-6
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/policy-codex-mcp/PLAN.md:291"
  problem: "Step 2 changes the TOML reader shared by dependency safety and the pytest and coverage config readers (a one-line run of literal strings in pyproject.toml or a lockfile is no longer quadratic), but the CHANGELOG step adds only the Codex bullet; whether that reader fix is user-visible and needs its own Fixed line is left undecided, a question for the human."
  evidence: "`CHANGELOG.md`: one bullet under the existing `### Fixed` of `## [Unreleased]` (no new heading), naming"
```
<!-- GRILL-FINDINGS:END -->

## Summary (advisory)

The plan's live-repo claims were checked against the code this run and they hold.
`policySettingsPaths` is the only list of paths policy mode reads, and node-io's `gatherPolicySettingsSources` and both
adapters' `gatherSources` calls consume it. `isPolicyMcpPath` is also used by P13's `selfModificationClass`, so a
separate predicate is needed (D8). P05's `serverTargets` uses the name only when `command` and `url` are `null`. A
`unparseable-mcp` problem is an error whatever the lists, `reportedProblems` drops it unless P04 or P05 is in force, and
an error problem's path lands in P09's `uncheckable` set (`evaluate.ts`). `parseTomlDocument` records `value` /
`header` / `dotted` / `implicit` origins, with `[start, end)` offsets in the text without its BOM. The quadratic
single-line `literalString` newline search is real (`toml.ts` line 210). `docs/policy.md` holds no Markdown table today.
The CHANGELOG `### Fixed` heading, the LIMITS `### What P02–P06 miss` section and THREAT-MODEL row C5 all exist.

The concerns are about ownership and pinning, not the design:

- **G1-1 (important):** the precision corpus run is in the SPEC's scope but no plan step owns it. Name the stage that
  runs it (build or ship) and what it records if the host load stays at or above 25.
- **G1-2, G1-3:** two decisions have nothing that would fail if they regressed: the "same results" claim of the shared
  reader fix and D6 (`enabled = false` still judged). Each needs a small unit case.
- **G1-4:** the D7 patterns miss an escape-spelled quoted `mcp_servers` segment. This is a narrow fail-closed gap that
  matters only if Codex's parser closes a multi-line string differently.
- **G1-5, G1-6:** honest-scope wording. The shared read caps can, in principle, move an existing JSON file past a cap
  (a fail-closed error, never a pass). Whether the shared-reader linearity fix gets its own CHANGELOG line is a
  question for the human.

Recognized without findings. Architecture fit: the existing TOML reader is reused, as the testConfig readers already
do. Coupling: the ripple into dependency safety and the config readers is named in Risks, with their tests to run.
Trust: only names are read, findings carry fixed words, and an undecided file fails closed. Error handling: unreadable
files, drops and caps are covered. Performance: the reader is linear, apart from the literal-string fix the plan
already makes. Documentation and comprehension: the docs, LIMITS and THREAT-MODEL edits are declared, and D1–D10
explain the choices. Observability: the report itself is the output, and no runtime surface is added. Privacy: no PII.
Testability: all 17 ACs are mapped, with non-AC must-trigger and must-not-trigger fixtures.

ADVISORY VERDICT: 6 concerns raised (0 blocking-severity, 1 important, 5 minor) — for the human to weigh before /pharn-build. This grill-log is model judgment and makes no claim that the plan is sound.
