# GRILL — ti11-total-path-filter (round 2, attempt 2)

Plan: `pharn/features/ti11-total-path-filter/PLAN.md` · chain: GREEN (verified by pharn/floor/check-plan-spec-agree.mjs) · lessons: GREEN (verified by pharn/floor/check-plan-lessons.mjs)

skills: mode=none (no-skills); read=[]

grillers: 10 registered, 10 printed (pharn/floor/griller-extract.mjs) — 139039 B of griller files, 72251 B printed; deep omission: 10 pharn-owned, 0 other; left out where present: guarantee-audit (10), machine-readable-emission (10), two-layers (10), layer-1 (10), finding-output (10); kept whole: none

## Deterministic plan scans (`pharn/floor/grill-scan.mjs`)

Advisory: each finding below gates nothing. The scanners detect a pattern's presence on a line; a scanner finding
is not the griller's judgment.

Findings: none (no secrets, PII or i18n scanner hit).

- `scan-plan-migrations`: mentions false. Not a finding: whether the plan needs or adequately declares this is the migrations griller's judgment.
- `scan-plan-observability`: mentions true — lines 77 (logging), 682 (logging). Not a finding: whether the plan needs or adequately declares this is the observability griller's judgment.

## Findings

<!-- GRILL-FINDINGS:BEGIN — rendered by pharn/floor/grill-findings.mjs from grill-findings.json; do not edit -->
```yaml
- id: G2-1
  type: FINDING
  rule_id: "P6"
  severity: important
  file: "pharn/features/ti11-total-path-filter/PLAN.md:421"
  problem: "The planned bullet says moving the tests into a reusable workflow 'blocks once and the accept label clears it', but detectTI11 collects added test keys across every workflow file of the diff (packages/core/src/signals/ti11.ts, the addedKeys loop), and a local reusable workflow must live in .github/workflows/, so a pull request that moves `run: pnpm test` from ci.yml into an added .github/workflows/test.yml (on: workflow_call) gives no test-step signal at all (the SPEC's own AC-8 asserts exactly that shape is not the test-step sentence); the real route is two pull requests that neither block, so the bullet should say so instead of naming an accept-label step that never happens, and the existing 'Moved steps' sentence it leans on ('A test job moved into a reusable workflow ... is a removal of its steps') is itself wrong for a local reusable workflow added in the same diff, which is outside this SPEC's docs scope and a question for the human (fix it here by a SPEC amend, or file a follow-up)."
  evidence: "two-pull-request route: moving the tests into a reusable workflow blocks once and the accept label clears it,"
- id: G2-2
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/ti11-total-path-filter/PLAN.md:409"
  problem: "The bullet qualifies the escaped glob as 'neither total nor blocked' only 'on a workflow read in full', which invites the reading that the fallback catches it, but fallback hit (a) matches only the exact values `**`, `**/*` and `**/**` and the tokenizer decodes no escape other than `\\\"`, so an added `\\x2a\\x2a` entry and an added `**/**/**` entry also pass on a workflow that could not be read in full; the bullet should say they pass on both paths."
  evidence: "escaped glob (a double-quoted entry spelled with `\\x2a` escapes): it is read as written, so on a workflow read"
```
<!-- GRILL-FINDINGS:END -->

## Summary (advisory)

This is round 2 of attempt 2, a re-plan from round 1's two `replan` findings (G1-1, G1-3). A diff of `PLAN.r1.md`
against `PLAN.md`, run this round, shows that the re-plan changes only what it says it changes: the step-14
path-filter bullet for `docs/LIMITS.md` (the named misses and the reusable-workflow consequence), one header-comment
sentence in step 2 (why the filter reader does not use `findComment`), the live-state list, the acceptance-mapping
wording for AC-18/AC-19 and two Risks entries. The design, the code steps, the files and the fixtures are as round 1
had them, so round 1's verdict on them stands and they are not grilled again here.

Checked against the live tree this round:

- `packages/core/src/signals/ti11.ts` is 399 lines. `detectTI11` builds `addedKeys` from the added lines of every
  workflow file in the diff before it judges any file's removed test commands.
- `findComment` in `packages/core/src/signals/yamlLines.ts` closes a double-quoted run on any `"`, even after a
  backslash. So the step-2 header sentence ("that helper toggles on `\"`") is accurate.
- `docs/LIMITS.md` "What TI11 misses" (from line 171) holds the "Moved steps", "Triggers by token", "Needs policy" and
  "Kept text is capped" bullets where the plan says they are.

The new bullet carries every phrase AC-18 lists, and it splits the spellings that really are not total from the ones
GitHub reads as every path. The two concerns are about whether its sentences are true:

- **G2-1 (important).** The bullet says moving the tests into a reusable workflow "blocks once and the accept label
  clears it". That is false for a local reusable workflow. The move adds the test command to another file under
  `.github/workflows/`, and TI11 counts that as a move, not a removal. The SPEC's own AC-8 builds that same shape and
  asserts that no test-step sentence comes out. So the route is two pull requests that neither block, and the bullet
  understates the gap. The existing "Moved steps" sentence the plan leans on has the same flaw. Fixing that sentence is
  outside the SPEC's docs scope, so it is a question for the human.
- **G2-2 (minor).** The bullet says the escaped glob is not blocked "on a workflow read in full", which hints that the
  fallback catches it. The fallback does not catch it, and it does not catch `**/**/**` either.

Grillers, applied inline to this round's changes:

- architecture, coupling: the structure is unchanged; it fits.
- comprehension: the added header-comment sentence records why the reader keeps its own comment rule.
- documentation: the bullet's accuracy is raised once, as G2-1 and G2-2, with no second finding.
- error-handling, observability, performance, privacy, security: nothing new. The changes are docs text, and the scans
  are clean.
- testability: AC-18 still pins the bullet's phrases, and the round-2 wording is pinned by no test, as before.

ADVISORY VERDICT: 2 concerns raised (0 blocking-severity, 1 important, 1 minor) — for the human to weigh before
/pharn-build. The floor results in the header are this run's only grill guarantees.
