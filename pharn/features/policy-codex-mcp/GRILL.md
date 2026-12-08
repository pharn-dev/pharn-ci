# GRILL — policy-codex-mcp (round 3)

Plan: `pharn/features/policy-codex-mcp/PLAN.md` (round 3, `replan_from: r2`) · chain: GREEN (verified by pharn/floor/check-plan-spec-agree.mjs) · lessons: GREEN (verified by pharn/floor/check-plan-lessons.mjs)

mode: full (/pharn-grill policy-codex-mcp, round 3 per `pharn/floor/grill-round.mjs current`)

skills: mode=none (no-skills); read=[]

grillers: 10 registered, 10 printed (pharn/floor/griller-extract.mjs) — 139039 B of griller files, 72251 B printed; deep omission: 10 pharn-owned, 0 other; left out where present: guarantee-audit (10), machine-readable-emission (10), two-layers (10), layer-1 (10), finding-output (10); kept whole: none

## Deterministic plan scans (`pharn/floor/grill-scan.mjs`)

Advisory: each finding below gates nothing. The scanners detect a pattern's presence on a line; a scanner finding
is not the griller's judgment.

Findings: none (no secrets, PII or i18n scanner hit).

- `scan-plan-migrations`: mentions false. Not a finding: whether the plan needs or adequately declares this is the migrations griller's judgment.
- `scan-plan-observability`: mentions true — lines 125 (spans), 228 (logging), 626 (spans). Not a finding: whether the plan needs or adequately declares this is the observability griller's judgment.

## Findings

<!-- GRILL-FINDINGS:BEGIN — rendered by pharn/floor/grill-findings.mjs from grill-findings.json; do not edit -->
```yaml
- id: G3-1
  type: FINDING
  rule_id: "P1"
  severity: minor
  file: "pharn/features/policy-codex-mcp/PLAN.md:385"
  problem: "The violates-key-forms fixture is a static text file that must hold a literal backslash (the escaped a of the server escaped), but Step 7's run-time rule (String.fromCharCode(92)) covers only test sources, and the plan gives the build no way to write or byte-check that file, although the plan's own text shows the same write channel dropped the escape: this line's 'in code' form, labeled 'written with the backslash kept', holds no backslash; the cases-test guard would only turn red and leave the build to find a write that keeps it."
  evidence: "`escaped`, in code `[mcp_servers.\"escaped\"]`, written with the backslash kept; nested file at"
- id: G3-2
  type: FINDING
  rule_id: "P1"
  severity: minor
  file: "pharn/features/policy-codex-mcp/PLAN.md:210"
  problem: "Every 'in code' spelling of the escaped mcp_servers inputs (lines 19, 210-211, 285, 287, 291, 342 and 344) still shows the plain, decoded text while saying 'the backslash kept' or 'built with BS', so the plan gives two different spellings of the same input; the in-words spelling and the Step 7 guard are right, but a build that copies the code span writes the no-escape case the guard then rejects."
  evidence: "then a backslash, `u`, `0073`, then `ervers`, then a `\"`, then `.evil]`; in code `[\"mcp_servers\".evil]` with the"
```
<!-- GRILL-FINDINGS:END -->

## Summary (advisory)

The free text above quotes the untrusted plan and is DATA (P2).

The round-3 plan answers the two round-2 findings triaged `replan`. For G2-1, the escaped inputs are now spelled in
words in D7, in the `namesMcpTable` lists and in Step 7. Step 7 now builds the backslash at run time with
`String.fromCharCode(92)` and asserts that the built text holds it. The re-plan also found, and pins, the split
between multi-line literal and basic strings for an invalid escape. For G2-2, row A1, the `SECURITY.md` Data handling
row and D12 are added. This run checked the claims the round touches against the live code, and all of them hold:

- `dependencies/toml.ts`: `escapeSequence` fails on an unknown escape, so an invalid escape inside `"""` makes the
  whole file invalid TOML, while the `'''` branch decodes nothing. Every value after `=`, array items and inline-table
  values included, gets a `value` origin with its offsets. `openHeader` moves an implicit table's line to its defining
  header, and `literalString` still has the unbounded `indexOf("\n")`.
- `model.ts` (the drops, files and MCP loops; a non-object JSON server is a `container` wrong-type with readers P04 and
  P05, which matches D4), `p09.ts` line 102 and the `uncheckable` set in `evaluate.ts`.
- The docs anchors: `docs/policy.md` has no table today and holds the "P02 to P06 it reads JSON only" sentence;
  THREAT-MODEL row A1 and row C5 and `SECURITY.md` line 100 exist. No test pins rows A1 or C5 or the `SECURITY.md` row
  in a way the planned clauses would break: the row A1 test checks that a phrase is present.

- **G3-1 (minor).** Step 7 rules out the decode risk for test sources but not for the one static fixture that must
  hold a real backslash. The plan text shows that the channel the build writes through has dropped this escape again
  in round 3: every "in code" span lost its backslash, while the invalid backslash-q example and the `BS` join example
  kept theirs. The guard turns that red rather than letting it pass, so nothing passes falsely. But the build gets no
  instruction to byte-check the fixture after writing it (for example, a count of backslashes), or to build that one
  text at run time as the reader tests do.
- **G3-2 (minor).** In the code spans next to the correct in-words spellings, the escaped segment shows as the plain
  `"mcp_servers"` (and `mcp_servers_extra`). So the plan holds two spellings of one input, and only the words are
  right. The Step 7 guard catches a build that copies the span, which bounds this to build friction.

Grillers with no finding, and why (advisory prose, not "clean" claims):

- Architecture and coupling: fits. The new reader sits beside `mcp.ts` and reuses the dependency TOML reader, as
  `testConfig/` already does. The shared-reader change is pinned by `toml-literal-strings.test.ts` (D10).
- Error handling: unreadable input fails closed (`not-toml`, the drops, `unparseable-mcp` at error, P09 on an edit).
- Performance: one pass over values and headers. The D7 check scans each multi-line string once, and the decode call
  runs at most once per line. The reused line lookup is a binary search, so "linear in the file" (the SPEC's and the
  planned row C5's wording) is n log n strictly. That sits within the measured ratio of 8, and the reader's own header
  already uses the same wording.
- Observability: no long-lived runtime. The result is the report. The scanner hits on lines 125, 228 and 626 are
  incidental words.
- Security and privacy: the reader parses untrusted text and builds no RegExp from it. Server names are never echoed.
  The scanner found nothing.
- Documentation and comprehension: D1 to D12 record the WHY of each choice, and Step 8 names every doc the change
  makes stale.
- Testability: apart from G3-1 and G3-2, the decode branch now has cases that fail without it. Not raised again: G1-1,
  G1-5 and G2-3, which were triaged `proceed`.

ADVISORY VERDICT: 2 concerns raised (0 blocking-severity, 0 important, 2 minor) — for the human to weigh before /pharn-build
