# GRILL — long-line-cut-marks-truncated

`pharn/features/long-line-cut-marks-truncated/PLAN.md` · chain: GREEN (verified by pharn/floor/check-plan-spec-agree.mjs) · lessons: GREEN (verified by pharn/floor/check-plan-lessons.mjs)

mode: full (/pharn-grill long-line-cut-marks-truncated, round 2)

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
  severity: minor
  file: "pharn/features/long-line-cut-marks-truncated/PLAN.md:205"
  problem: "The G1-3 cases name no keepText selector for their parse. parseUnifiedDiff keeps no text by default (unified.ts line 191: e.keep is false when keepText is undefined), and a deleted test file with no kept text reads 'unknown' in removedTests, so detectTI01 fires on it without the cutCode edit. The case fails without the ti01.ts edit only if it parses with a selector that keeps src/gone.test.ts (for example keepTestFileText) and passes detectTI01 the same parsed array the precondition case checks for textLineCut and kept hunks. The plan should name the selector and say the two cases share one parse."
  evidence: "- The parse marks the file `textLineCut`, leaves `textTruncated` absent, and keeps no removed line for which `definesTests` (from `packages/core/src/testFiles.ts`) is true. This pins the precondition: without `cutCode`, `removedTests` reads `\"no\"`."
- id: G2-2
  type: FINDING
  rule_id: "P6"
  severity: minor
  file: "pharn/features/long-line-cut-marks-truncated/PLAN.md:365"
  problem: "The plan expects the full suite run to show which existing outputs change, but the suite cannot show them, because no assertion breaks. Besides the two fixtures G1-1 named, existing tests pass check() a changed line over 400 characters with non-whitespace past column 400 in a file the message names, so their reports gain a TEST_INTEGRITY_TEXT_TRUNCATED message. These are the src/deep.test.ts deepLine in ac-unreadable-fails-too-deep, -hints, -mode-warn, -mode-off and -accept and in packages/action/test/ac-unreadable-fails-accept-action.test.ts, plus the padded vitest.config.ts heads in ac-ti09-opaque-head. A read this run found that each of them filters messages by another code, expects fail in block, or applies the accept label, which lowers every TEST_INTEGRITY_TEXT_TRUNCATED error, so all of them still pass. The PR description's list of intended output changes should name them, not only the two fixtures the round-1 triage named."
  evidence: "The full suite run shows whether any existing fixture changes. If one does, that is an intended output change for the PR description (rule 4), not a test to weaken."
```
<!-- GRILL-FINDINGS:END -->

## Summary (advisory)

Round 2 interrogates the re-plan. Its one change is the G1-3 response: a TI01 case in
`packages/core/test/diff-long-line-cut.test.ts`. The rest of the plan matches round 1 word for word, apart from the
TI01 doc-comment step and the "not touched" entry for `testFiles.ts` (checked with a diff against `PLAN.r1.md`).
G1-1, G1-2 and G1-4 were triaged `proceed` and are not raised again.

I checked the new case's claims against the live code this run, and they held:

- `removedTests` (ti01.ts lines 104-110) returns `"no"` for kept text with no test-defining removed line.
- `cutCode` (lines 186-188) reads only `textTruncated`, so without the edit TI01 skips the file.
- The pinned detail is the source string exactly: "Test file deleted; the diff text was cut or not read, so it cannot be
  confirmed to hold no tests.".
- `+++ /dev/null` alone sets `status: "deleted"` (unified.ts line 294).
- `test/fixtures/gone.json` is a test file by directory (`isTestFile`), so it is a TI01 candidate. `cutCode`'s language
  guard is what keeps it silent, which makes the data-file case a real check of that guard.
- The whitespace-only case fails if `keepLine` wrongly marks a whitespace-only tail, because the file would then be
  TS cut code and TI01 would fire.
- `ac-ti01-diff-caps.test.ts`'s 100-line case asserts on the parse only, never on TI01. Its file now gets
  `textLineCut`, which leaves that test's assertions true.

Two minor concerns:

- **G2-1.** The parse the TI01 cases use has no keepText selector named. With the default (no selector) the file
  has no kept text, and TI01 fires anyway through `"unknown"`. The case then pins nothing, unless it reuses the
  precondition case's parse, which cannot pass without kept text.
- **G2-2.** More existing tests than the two fixtures in G1-1 now produce a `TEST_INTEGRITY_TEXT_TRUNCATED` message:
  the `deepLine` family of CORE-69 tests in core and the Action, and the padded `vitest.config.ts` heads in
  `ac-ti09-opaque-head`. I read their assertions and none breaks, so the suite run the plan relies on will not show
  them. They belong in the PR description's list of intended output changes.

Griller axes with no finding:

- **Architecture and coupling:** the plan fits, unchanged from round 1. The new test imports `definesTests` and
  `detectTI01` from core sources inside core's own tests.
- **Security and privacy:** both scanners are clean. The new fixture is built at run time from parts, and TI01 reads
  only deleted or renamed-away test files, so the new test file cannot trip this repository's own gate through TI01.
- **Error handling:** unchanged from round 1. The copies that are absent, unreadable or unparseable each have a
  stated path.
- **Performance:** one pass over each long line.
- **Observability:** a library or CLI check with no production runtime.
- **Documentation:** LIMITS, output.md, test-integrity.md and CHANGELOG are declared, and the `detectTI01` doc comment
  is now in the steps.
- **Comprehension:** the reason for a separate `textLineCut` field (the existing cap test in `ac-ti01-diff-caps.test.ts`) is written down.
- **Testability:** present. The adequacy gap is G2-1.

ADVISORY VERDICT: 2 concerns raised (0 blocking-severity, 2 advisory) — for the human to weigh before /pharn-build. This verdict is model judgment, not a guarantee about the plan's quality. The two floor results in the header are this run's only deterministic claims.
