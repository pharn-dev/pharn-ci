# GRILL — text-truncated-blocks-all-files (round 3)

Plan: `pharn/features/text-truncated-blocks-all-files/PLAN.md` · chain: GREEN (verified by pharn/floor/check-plan-spec-agree.mjs) · lessons: GREEN (verified by pharn/floor/check-plan-lessons.mjs)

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
- id: G3-1
  type: FINDING
  rule_id: "P1"
  severity: minor
  file: "pharn/features/text-truncated-blocks-all-files/PLAN.md:121"
  problem: "SPEC AC-5 asks each passage to say the message is an error for every file it names 'not only a modified test file', and the docs/LIMITS.md step carries that contrast, but the docs/output.md step (and the docs/checks/test-integrity.md step, which only lists the files) does not, and the AC-5 anchor checks only 'error in mode `block` for every file it names'; the human should confirm that wording is enough for AC-5, or the steps should carry the contrast in all three passages."
  evidence: "The new wording says: `warn`, or an error in mode `block` for every file it names, which the accept label lowers to"
```
<!-- GRILL-FINDINGS:END -->

## Summary (advisory)

Round 3 re-plans G2-1 and G2-4, and both are addressed in the plan's Steps. The docs/checks/test-integrity.md step
now uses the anchor wording "error in mode `block` for every file it names", so all three AC-5 docs steps (docs/LIMITS.md
section 8, docs/output.md, docs/checks/test-integrity.md) carry the same substring, plus "accept label", "mode `warn`"
and "generated file". The CHANGELOG line now says "a modified or renamed `package.json`".

The live-state claims were read again this run and hold:

- `packages/core/src/report.ts` line 763 holds the old level rule. The doc comments at lines 441-451 state it.
- `textCutModifiedTestFiles` and `textTruncatedTestFiles` appear only in `check.ts` (lines 61, 492-493, 703),
  `report.ts` and `signalFiles.ts` (line 113). No test, script or other package uses them.
- `isLiftableUnreadableError` in `acceptLabel.ts` lowers every `TEST_INTEGRITY_TEXT_TRUNCATED` error, and
  `acceptLabelApplies` asks for the label on any such error.
- `textCutSignalFiles` skips binary and deleted entries and an added `package.json`. The config defaults to
  `.pharn/ci.yml` through `configRepoPath`. A cut workflow or config also adds `CONFIG_CHANGED_IN_DIFF`, but only at
  `warn` (an error only when the config could not be read under a gate), so AC-1 and AC-3 are not disturbed by it.
- The two level-table rows (`src/cutnew.test.ts`, `src/app.ts`) exist with `errorInBlock: false`. No doc or test
  quotes the AC-15 title that the plan rewords.
- The `ac-text-truncated.test.ts` cases for the config, workflow, `package.json` and source file assert only that the
  file is named, not its level, so they still hold. No other test cuts a non-test file past 5000 lines in mode `block`.
  The fixtures and golden files carry no `TEST_INTEGRITY_TEXT_TRUNCATED` message, apart from the code list in
  `fixtures/release/codes.txt`.
- None of the three AC-5 passages holds "exclude" or ".gitattributes" today. Only one paragraph of
  docs/checks/test-integrity.md holds "5000 changed lines".
- No other doc, schema text, fix hint or renderer string states the old rule beyond the passages the plan rewrites.
  The accept-label clause in the comment follows `isLiftableUnreadableError` through `LIFTABLE_CODES` in
  `render/markdown.ts`. The THREAT-MODEL mentions (row D5, residual 44) name no level that depends on the file kind.

The one remaining concern, G3-1, is about wording. SPEC AC-5's Then contrasts the new rule with "not only a modified
test file". The docs/LIMITS.md step carries that contrast. The docs/output.md step does not, and the
docs/checks/test-integrity.md step only lists the files. The planned AC-5 test checks only the shared anchor. The
human should decide whether "for every file it names" is enough, or whether all three passages should carry the
contrast.

Grillers: architecture, coupling and comprehension found the change fits. It is one rule in one place, a helper left
with no caller is removed, and the reason is stated. Security, privacy, error-handling, observability and performance
found nothing to raise for a pure level change with no new input, I/O or state. Testability found a verification
approach declared (the Acceptance mapping and AC-TESTS.md); its adequacy concern is G3-1. The documentation griller
found the docs declared; its concern is also G3-1. These findings, or their absence, do not mean the plan is sound on
any axis.

Carried from earlier rounds (triaged `proceed`, not raised again): G1-2 (collapse whitespace before matching wrapped
Markdown, which also applies to the shared anchor and to the "5000 changed lines" paragraph locator), G1-3 (the fix
hint's "test lines" wording), G1-4 (binary entries stay unnamed), G2-2 (no whole-passage "only" check) and G2-3 (a
coverage input that adds no error of its own).

ADVISORY VERDICT: 1 concern raised (0 blocking-severity, 1 advisory: 0 important, 1 minor), for the human to weigh before /pharn-build.
