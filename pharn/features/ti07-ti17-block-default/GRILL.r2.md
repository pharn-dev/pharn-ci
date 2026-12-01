# GRILL — ti07-ti17-block-default

pharn/features/ti07-ti17-block-default/PLAN.md · chain: GREEN (verified by pharn/floor/check-plan-spec-agree.mjs) · lessons: GREEN (verified by pharn/floor/check-plan-lessons.mjs)

mode: full (/pharn-grill ti07-ti17-block-default, round 2; re-plan from r1)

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
  file: "pharn/features/ti07-ti17-block-default/PLAN.md:90"
  problem: "Step 4 says it covers every live document that states the old level, but docs/what-it-proves.md lines 35-37 (read this run) still say an edited expected value and an always-true matcher 'warn by default and fail the check only when a policy raises them'. That stops being true in mode `block` once this ships, and the file is in neither Step 4, `## Files` nor `### Explicitly not touched`."
  evidence: "4. **Docs** (every live document that states the old level). Before editing a section, read the phrase lists of the"
- id: G2-2
  type: FINDING
  rule_id: "P7"
  severity: important
  file: "pharn/features/ti07-ti17-block-default/PLAN.md:126"
  problem: "The planned 'What TI17 misses' text calls a deliberate TI17 use a 'known false block'. docs/PRECISION.md's verdict rule (the one the CORE-618 0.0 % and 0.2 % rates rest on) counts a finding as TP 'whether or not the change was deliberate', and the plan's own TI07 text counts deliberate edits as true blocks (8 of 9). So the two LIMITS sections would contradict each other and the measurement. A false block should be reserved for a misread (as TI07's equal-value re-spelling and LIMITS' TI01 replacement case are), and a deliberate TI17 use should be called a true block that the accept label signs off."
  evidence: "mode `block` and warns in mode `warn`. Each form can be deliberate, so a deliberate use is a known false block,"
- id: G2-3
  type: FINDING
  rule_id: "P6"
  severity: important
  file: "pharn/features/ti07-ti17-block-default/PLAN.md:295"
  problem: "The SPEC rests on 'the coordinator's decision of 2026-12-01', but neither decision record read this run has it: the pharn-app docs/product/DECISIONS.md and its copy here end at CORE-411, and their CORE-410 entry still reads 'Decision: no default level changes'. The plan defers the record to a follow-up after the PR. Question for the human: should the decision be recorded upstream (and copied) before this PR merges, so the default change never lands ahead of its decision?"
  evidence: "rows say `warn`) and the decision record, which change in pharn-starter first and are copied here afterwards; and any"
- id: G2-4
  type: FINDING
  rule_id: "P5"
  severity: important
  file: "pharn/features/ti07-ti17-block-default/PLAN.md:277"
  problem: "The merge path is still open, and the plan is right to leave it to the human. But `gh api repos/pharn-dev/pharn-ci/collaborators` returns 1 (read this run), so option 1 (a second account) does not exist today. Unless option 2 is set up, the whole build ends on a red required check that only an admin merge over red could clear. Question for the human: decide between options 1, 2 and 3 before /pharn-build runs, not after the PR is open."
  evidence: "- **Merge path (decision for the supervisor; blocking for the merge, not for the build).** Step 6 expects TI07 to fail"
- id: G2-5
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/ti07-ti17-block-default/PLAN.md:150"
  problem: "The planned Changed line says a committed policy file setting TI07 or TI17 to `warn` now gives POLICY_OVERRIDE_IGNORED. That holds only in mode `block`: in mode `warn` the detector's computed severity stays `warn`, and overrides.ts reports a raise-only value as looser only when it ranks below the computed severity. The sentence should say 'in mode `block`'."
  evidence: "or TI17 to `warn` was silent before and now gives `POLICY_OVERRIDE_IGNORED` naming the key as looser on a pull"
```
<!-- GRILL-FINDINGS:END -->

## Summary (advisory)

The round-2 plan deals with all nine round-1 findings (G1-1 to G1-9). The code half matches the live repo, checked
this run:

- `detectTI07(match, diff)` and `detectTI17(diff, touched?)` hard-code `severity: "warn"`, and their only callers are
  in `check()`.
- The diff-only group is already guarded by `mode === "off"`, and `comparedMode` is in scope for TI07.
- `applySignalOverrides` replaces the level for an app policy, is raise-only for a policy file, reports a lower value
  in `lowered`, and caps `block` to `warn` in mode `warn`.
- `lowered` becomes a `POLICY_OVERRIDE_IGNORED` entry naming `test_integrity.signals.<id>`.
- The accept label is read live from the API on a re-run, so the plan's `gh run rerun` sign-off path works.
- The TI07 registry entry has no `accept`, so adding `accept: "block"` gives the AC-8 clause on a block finding only.

The precision figures quoted in the CHANGELOG and docs text match `docs/PRECISION.md` and
`docs/precision/core-618/TI07.md`: 21 findings on 11 PRs, 2 false, and 8 of the 9 true blocks deliberate.

The concerns are about docs and process, not code:

- **G2-1:** one more live document, `docs/what-it-proves.md`, still states the old level and is not planned.
- **G2-2:** the TI17 LIMITS rewrite calls a deliberate use a "false block". That conflicts with the TP rule behind the
  measured rates, and with the plan's own TI07 wording.
- **G2-3:** the decision the SPEC cites is not yet in either decision record. The latest entry there still says no
  default changes.
- **G2-4:** the merge path is still open. With one collaborator (checked this run), the designed sign-off has no second
  account, so this needs a human answer before the build, not after.
- **G2-5:** the Changed line's policy-file sentence needs "in mode `block`".

Griller notes (prose, no finding):

- **Architecture and coupling:** the plan fits. It reuses the same mode-parameter pattern as TI02, TI04, TI05, TI11 and
  TI13, and adds no new module or shared state.
- **Security and privacy:** the scanners are clean. The plan adds no new input, parse, network call or write
  location, so no THREAT-MODEL entry is needed beyond item 44's level sentence.
- **Error handling, observability and performance:** nothing to report. Detector severities change and no new failure
  path, runtime surface or scaling behaviour is added.
- **Testability:** six AC test files are mapped and the existing pins move from `warn` to `block`. The docs beyond the
  SPEC (quick-start, THREAT-MODEL item 44, the CORE-623 and CORE-410 CHANGELOG lines, and `what-it-proves` if added)
  have no AC test, as the plan says.
- **Comprehension and documentation:** the plan gives the reasons for the `detectTI17` signature and the
  `accept: "block"` choice.

ADVISORY VERDICT: 5 concerns raised (0 blocking-severity, 5 advisory: 4 important, 1 minor), for the human to weigh
before /pharn-build. G2-3 and G2-4 are questions only the human can answer.
