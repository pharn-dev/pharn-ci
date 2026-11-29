# GRILL — text-truncated-blocks-all-files (round 2)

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
- id: G2-1
  type: FINDING
  rule_id: "P1"
  severity: important
  file: "pharn/features/text-truncated-blocks-all-files/PLAN.md:121"
  problem: "The docs/checks/test-integrity.md step words the new rule as 'any file the message names ... makes TEST_INTEGRITY_TEXT_TRUNCATED an error in mode block', which does not contain the anchor phrase the Approach says every AC-5 passage must carry ('error in mode `block` for every file it names' or 'an error for every file it names' next to mode block), so a build that follows the step literally fails the AC-5 test, or the test is loosened to fit; the step should use the anchor wording."
  evidence: "new clause says that any file the message names with more than 5000 changed lines makes `TEST_INTEGRITY_TEXT_TRUNCATED` an error in mode `block`: a test file in JS/TS, Python or Go, modified or added, ..."
- id: G2-2
  type: FINDING
  rule_id: "P1"
  severity: minor
  file: "pharn/features/text-truncated-blocks-all-files/PLAN.md:60"
  problem: "The plan asks for no 'only' next to the accept label and mode warn, but the docs/checks/test-integrity.md paragraph the AC-5 test reads already holds 'only' in text the build does not touch ('and only when the change touches one', 'only the literal ones are') and the plan allows 'Action only', so an AC-5 test that forbids 'only' anywhere in the passage fails on untouched text; the plan should say whether and how the test checks this (the SPEC's AC-5 does not require it)."
  evidence: "The passage names them as ways, never as the only ways: no \"only\" next to them, and no claim that every padding route is closed (G1-1, G1-4),"
- id: G2-3
  type: FINDING
  rule_id: "P1"
  severity: minor
  file: "pharn/features/text-truncated-blocks-all-files/PLAN.md:173"
  problem: "The AC-1 and AC-3 verdict assertions are only attributable to the TEXT_TRUNCATED level if no other message decides the verdict, yet the mapping says nothing about the coverage input and threshold: with a threshold set and src/app.ts lines instrumented, DIFF_COVERAGE_BELOW_THRESHOLD would make AC-1 fail and keep AC-3 at fail after acceptance; the test should use a coverage input that adds no error of its own and assert TEXT_TRUNCATED is the only error."
  evidence: "default config path). The error makes `verdictOf` return `fail`. Tested in the new"
- id: G2-4
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/text-truncated-blocks-all-files/PLAN.md:133"
  problem: "The planned CHANGELOG line lists a bare `package.json` among the files that now block, but an added package.json is never named (SPEC Constraints); the line should say a modified or renamed package.json, as the SPEC scope and the docs steps do."
  evidence: "`package.json`, a pytest config file, the pharn-ci config, an added test file), not only for a modified test file."
```
<!-- GRILL-FINDINGS:END -->

## Summary (advisory)

Round 2 re-plans G1-1 and G1-5. Both are addressed in the plan's Steps: "only" is gone from the three docs steps, and
the docs/output.md and docs/checks/test-integrity.md steps now say the CLI has no accept label. The live-state claims
were re-read this run and hold: `report.ts` line 763 holds the old level rule; `textCutModifiedTestFiles` and
`textTruncatedTestFiles` have no user outside `check.ts`, `report.ts` and `signalFiles.ts` (tests included);
`isLiftableUnreadableError` already lowers every `TEST_INTEGRITY_TEXT_TRUNCATED` error; `textCutSignalFiles` already
skips binary and deleted entries and an added `package.json`, names `pyproject.toml` by basename, and defaults the
config to `.pharn/ci.yml`; none of the three AC-5 passages holds "exclude" or ".gitattributes" today. No existing test
outside `## Files` asserts a non-`fail` verdict for a cut non-test file in mode `block`.

The remaining concerns are about the build and its tests agreeing:

- G2-1: the docs/checks/test-integrity.md step's own wording does not carry the anchor phrase that the AC-5 test is
  told to look for. Either the step or the anchor list should change so they agree.
- G2-2: "no 'only' next to the two ways" cannot be tested as "no 'only' in the passage", because the paragraph already
  holds "only" in text the build leaves alone.
- G2-3: the AC-1 and AC-3 verdict assertions should be made under a coverage input that adds no error of its own.
- G2-4: the CHANGELOG line should say a modified `package.json`.

Grillers: architecture, coupling and comprehension found the change fits (one rule in one place, a dead helper removed,
the reason stated). Security, privacy, error-handling, observability and performance found nothing to raise for a pure
level change with no new input, I/O or state. Testability found a verification approach declared (the Acceptance
mapping); its adequacy concerns are G2-2 and G2-3. The documentation griller found the docs declared; its concerns are
G2-1 and G2-4. These findings, or their absence, do not mean the plan is sound on any axis.

Carried from round 1 (triaged `proceed`, not re-raised): G1-2 (collapse whitespace before matching wrapped Markdown),
G1-3 (the fix hint's "test lines" wording) and G1-4 (binary entries stay unnamed). Like G1-3, the unchanged message
text ("so a weakened test past them is not seen") now heads an error that may name only a workflow or source file. The
SPEC keeps the text out of scope.

ADVISORY VERDICT: 4 concerns raised (0 blocking-severity, 4 advisory: 1 important, 3 minor), for the human to weigh before /pharn-build.
