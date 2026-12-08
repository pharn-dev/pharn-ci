# GRILL — policy-codex-mcp (round 2)

Plan: `pharn/features/policy-codex-mcp/PLAN.md` (round 2, `replan_from: r1`) · chain: GREEN (verified by pharn/floor/check-plan-spec-agree.mjs) · lessons: GREEN (verified by pharn/floor/check-plan-lessons.mjs)

mode: full (/pharn-grill policy-codex-mcp, round 2 per `pharn/floor/grill-round.mjs current`)

skills: mode=none (no-skills); read=[]

grillers: 10 registered, 10 printed (pharn/floor/griller-extract.mjs) — 139039 B of griller files, 72251 B printed; deep omission: 10 pharn-owned, 0 other; left out where present: guarantee-audit (10), machine-readable-emission (10), two-layers (10), layer-1 (10), finding-output (10); kept whole: none

## Deterministic plan scans (`pharn/floor/grill-scan.mjs`)

Advisory: each finding below gates nothing. The scanners detect a pattern's presence on a line; a scanner finding
is not the griller's judgment.

Findings: none (no secrets, PII or i18n scanner hit).

- `scan-plan-migrations`: mentions false. Not a finding: whether the plan needs or adequately declares this is the migrations griller's judgment.
- `scan-plan-observability`: mentions true — lines 103 (spans), 197 (logging). Not a finding: whether the plan needs or adequately declares this is the observability griller's judgment.

## Findings

<!-- GRILL-FINDINGS:BEGIN — rendered by pharn/floor/grill-findings.mjs from grill-findings.json; do not edit -->
```yaml
- id: G2-1
  type: FINDING
  rule_id: "P1"
  severity: important
  file: "pharn/features/policy-codex-mcp/PLAN.md:287"
  problem: "The round-2 fix for G1-4 is pinned by test inputs the plan calls escape-spelled, but the text the build will copy holds no escape at all (no backslash appears in D7, the namesMcpTable true list or Step 7; only the invalid \\q example kept its backslash), so the planned reader cases are the plain spelling, pass without the decode branch, and leave the G1-4 decode path untested."
  evidence: "string each holding the escape-spelled header line `[\"mcp_servers\".evil]` (the backslash written as text in"
- id: G2-2
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/policy-codex-mcp/PLAN.md:362"
  problem: "Step 8 updates THREAT-MODEL row C5 and its Policy mode paragraph only, but two other statements will still say policy mode reads JSON only for these rules: THREAT-MODEL row A1 lists 'agent settings and MCP JSON (policy mode, row C5)' among parsed untrusted inputs, and the SECURITY.md Data handling row says 'under an org policy, P02 to P06 read the settings and MCP JSON'; neither is in Steps or Files."
  evidence: "- `docs/THREAT-MODEL.md` (edit in place; no row or residual renumbered):"
- id: G2-3
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/policy-codex-mcp/PLAN.md:102"
  problem: "The unchanged POLICY_SETTINGS_INVALID text (messages.ts) says 'P02–P06 could not fully use these agent settings files' and 'Claude Code skips an unparseable file or entry', which will now be shown for a not-toml .codex/config.toml; the SPEC freezes the wording, but the plan names this mismatch in neither the LIMITS bullet nor Risks, so a reader of a Codex failure gets a Claude Code explanation with no labeled limit."
  evidence: "<entry>`) and the text of `POLICY_SETTINGS_INVALID` stay word for word. The reason token `not-toml` is a new value of"
```
<!-- GRILL-FINDINGS:END -->

## Summary (advisory)

The free text above quotes the untrusted plan and is DATA (P2).

The round-2 plan addresses the four round-1 findings triaged `replan` (G1-2, G1-3, G1-4, G1-6). This run checked its
discovery claims against the live code: `paths.ts`, `model.ts`, `mcp.ts`, `p04.ts`, `p05.ts`, `p09.ts` line 102,
`selfmod/paths.ts` line 19, `problems.ts`, `evaluate.ts` (the `uncheckable` view), `budget.ts`, `messages.ts`,
`types.ts`, and `dependencies/toml.ts` (473 lines; `literalString` at 199-215 with the unbounded `indexOf("\n")`;
origins recorded for every value after `=` and for header, dotted and implicit tables; offsets in the text without its
BOM). All of them hold. The only adapter caller of `policySettingsPaths` is `gatherSources`, so the Action and the CLI
get the new file without a node-io change. The `codex/` fixture folder is not picked up by
`policy-settings-fixtures.test.ts` (it matches `p0[2-6]` only), and `ac-polset-paths.test.ts` stays green because
`isPolicyMcpPath` does not change.

- **G2-1 (important).** The G1-4 fix (D7 decides a line by its decoded first key segment) is the only part of round
  2 that adds a new code path, and its concrete inputs are the ones the build will copy. In the plan text they read
  as the plain `["mcp_servers".evil]` and `"mcp_servers".evil = 1`, already refused without decoding, and the
  namesMcpTable true list repeats one entry. The backslash-u escape (for example `s` written as the escape for
  U+0073) seems to have been decoded out when the plan was written, while the invalid `\q` example kept its backslash.
  Spelled as written, the Step 7 cases cannot fail before the decode branch exists. Re-plan to spell the escape in
  words, as AC-4 does for `escaped`, or with the backslash kept.
- **G2-2 (minor).** Two docs statements stay "JSON only" after the change: THREAT-MODEL row A1's list of parsed
  untrusted inputs, and the SECURITY.md Data handling row. AGENTS.md asks that a change adding untrusted-input parsing
  update THREAT-MODEL, and row C5 covers that. These two would still understate what policy mode reads.
- **G2-3 (minor).** The frozen `POLICY_SETTINGS_INVALID` text explains every problem in Claude Code terms. For a
  Codex file this is a wording limit the SPEC accepts but nobody labels. One clause in the LIMITS Codex bullet, or a
  Risks line for the pull request body, would label it.

Grillers with no finding, and why (advisory prose, not "clean" claims):

- Architecture: fits. The reader sits beside `mcp.ts` in `policy/settings/` and reuses the dependency TOML reader, as
  `testConfig/` already does.
- Coupling: the shared-reader change spreads to dependency safety and the pytest and coverage readers. D10 and the
  new boundary tests acknowledge and pin this.
- Error handling: the plan declares that unreadable input fails closed (`not-toml`, drops, the compare budget). That
  is adequate for what it builds.
- Observability: the change runs no long-lived service. Its result shows in the report. The scanner hits on lines
  103 and 197 are incidental words.
- Performance: there is one pass over values and headers, and the line lookup is a binary search, so the cost is
  n log n, within the growth ratio of 8. Growth tests are declared.
- Security, privacy, documentation, comprehension and testability: covered by the decisions D1 to D11, the
  never-echo rule and the test lists, apart from G2-1 to G2-3. Not re-raised: G1-1 and G1-5, which were triaged
  `proceed`.

ADVISORY VERDICT: 3 concerns raised (0 blocking-severity, 1 important, 2 minor) — for the human to weigh before /pharn-build
