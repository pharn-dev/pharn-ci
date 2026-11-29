# GRILL — text-truncated-blocks-all-files

Plan: `pharn/features/text-truncated-blocks-all-files/PLAN.md` · chain: GREEN (verified by pharn/floor/check-plan-spec-agree.mjs) · lessons: GREEN (verified by pharn/floor/check-plan-lessons.mjs)

mode: full (/pharn-grill text-truncated-blocks-all-files) · round: 1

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
  rule_id: "P7"
  severity: important
  file: "pharn/features/text-truncated-blocks-all-files/PLAN.md:97"
  problem: "The planned docs wording says a cut generated file gets past block ONLY with the accept label or mode warn, which is false: splitting the pull request (the message's own fix hint) avoids the cut, and a binary entry (for example a file the PR marks binary in .gitattributes) is never named, a residual docs/LIMITS.md section 5 already records; the SPEC asks the docs to NAME only those two ways, not to claim they are the only ones, so drop the word 'only' in the docs/output.md row and the docs/checks/test-integrity.md paragraph."
  evidence: "file gets past only with the accept label or mode `warn`; not in mode `off` (also step for docs/checks/test-integrity.md: \"gets past `block` only through the accept label or mode `warn`\")"
- id: G1-2
  type: FINDING
  rule_id: "P1"
  severity: minor
  file: "pharn/features/text-truncated-blocks-all-files/PLAN.md:178"
  problem: "The AC-5 and AC-6 docs tests match phrases by substring in hard-wrapped Markdown (docs/checks/test-integrity.md and docs/LIMITS.md wrap near 120 columns), so the tests should collapse whitespace and newlines before matching; otherwise a phrase split across a line break fails the test or pushes the build to tailor line breaks to the test."
  evidence: "The AC-5 test checks wording by substring, so it depends on the build using the agreed words and anchors listed under Approach."
- id: G1-3
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/text-truncated-blocks-all-files/PLAN.md:34"
  problem: "The unchanged fix hint ('Check the changed test lines past the cut by hand, or split the change into smaller pull requests.') now fronts a blocking error that may name only a workflow, source file, package.json or the config, where 'test lines' misdescribes what to check; the SPEC pins the hint as a non-goal, so this is a question for the human whether to file a follow-up rather than a change in this increment."
  evidence: "code, its text, its fix hint (`packages/core/src/fix/table.ts`, untouched) and the Report v2 schema do not change."
- id: G1-4
  type: FINDING
  rule_id: "P2"
  severity: minor
  file: "pharn/features/text-truncated-blocks-all-files/PLAN.md:22"
  problem: "Binary entries stay unnamed and TI13 skips binary source files, so a padded generated source file that the same PR marks binary through .gitattributes still evades both the new error and TI13; this is a documented residual (docs/LIMITS.md: 'Still missed: TI13 in a binary source file') and out of this increment's scope, but the new docs must not describe the gate as closing every padding route."
  evidence: "`textCutSignalFiles` already skips deleted files, binary entries, an added `package.json` and files no signal reads, which is the set the SPEC keeps unnamed."
- id: G1-5
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/text-truncated-blocks-all-files/PLAN.md:94"
  problem: "Only the docs/LIMITS.md step marks the accept label as Action-only; the docs/output.md row and the docs/checks/test-integrity.md paragraph name the accept label as a way past without saying the CLI has none, so a CLI user in mode block is left to find out that mode warn is the only route there (the plan's own Risks section says the CLI exits 1)."
  evidence: "LIMITS step: \"the accept label, applied by a reviewer who is not the PR author (Action only), and mode `warn`\"; output.md step: \"a cut generated file gets past only with the accept label or mode `warn`\""
```
<!-- GRILL-FINDINGS:END -->

## Summary (advisory)

The plan's claims about live state were checked against the repository this run, and they held:
`textCutModifiedTestFiles` and the `textTruncatedTestFiles` input have no users outside `check.ts`, `report.ts` and
`signalFiles.ts`, and the core index does not export them. `isLiftableUnreadableError` already lowers every
`TEST_INTEGRITY_TEXT_TRUNCATED` error. `textCutSignalFiles` already skips binary and deleted entries and an added
`package.json`. `configRepoPath` defaults to `.pharn/ci.yml`, so AC-1's config case needs no `configPath`. No other
test that cuts a non-test file in mode `block` asserts a warn level or a non-fail verdict (`ac-text-truncated`,
`ac-ti081516-selector`, `ac-unreadable-fails-hints`, `ac-e1-precision` and `ac-signal-precision-ti11-linear` were read),
and no golden fixture holds the message. The code change is one rule in `report.ts` plus removal of dead code. It
stays pure and fits the existing structure (architecture and coupling: fit recognized; performance, privacy and
observability: nothing in scope).

The concerns are all about the docs and tests, not the code:

- **G1-1 (important):** the planned docs wording says a cut generated file gets past `block` "only" with the accept
  label or mode `warn`. That overstates the case. Splitting the PR (the message's own fix hint) avoids the cut, and a
  binary entry is never named. The SPEC asks the docs to *name* only those two ways, so the word "only" should go.
- **G1-2:** the docs tests should collapse whitespace before matching phrases, because the docs are hard-wrapped.
- **G1-3:** the pinned fix hint says "test lines" even when the error names only a workflow or source file. Should
  this get a follow-up ticket?
- **G1-4:** an existing, documented gap: a PR can mark a padded source file binary in `.gitattributes` and evade both
  this error and TI13. The new docs must not claim every padding route is closed.
- **G1-5:** the CLI has no accept label. Only the LIMITS step says so; the other two docs passages should say it too.

ADVISORY VERDICT: 5 concerns raised (0 blocking-severity, 1 important, 4 minor) — for the human to weigh before
/pharn-build. This is model judgment and says nothing guaranteed about the plan's quality; the two floor results in the
header are this run's only deterministic claims.
