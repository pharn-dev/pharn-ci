# GRILL — long-line-cut-marks-truncated

`pharn/features/long-line-cut-marks-truncated/PLAN.md` · chain: GREEN (verified by pharn/floor/check-plan-spec-agree.mjs) · lessons: GREEN (verified by pharn/floor/check-plan-lessons.mjs)

mode: full (/pharn-grill long-line-cut-marks-truncated, round 1)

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
  rule_id: "P6"
  severity: minor
  file: "pharn/features/long-line-cut-marks-truncated/PLAN.md:324"
  problem: "The risks name TI01 as the only existing output the change may move, but two existing fixtures already hold a changed line over 400 characters with non-whitespace past column 400 in a file the message names: fixtures/test-integrity/TI14/block-threshold-padded-past-cap.diff (.pharn/ci.yml, line 7, 415 characters) and fixtures/test-integrity/TI09/block-too-deep-head/change.diff (vitest.config.ts, line 10, 1449 characters). Both reports gain a TEST_INTEGRITY_TEXT_TRUNCATED error in mode block. A read this run found no current assertion that breaks: the three digest tests (ac-ti0205-regression, ac-ti06-ti12-unchanged, ac-accept-signoff-regression) leave the TI14 fixture out of their digests, and ac-ti09-opaque-head checks only signals and INDEX_UNAVAILABLE. The plan should still name both fixtures, so the build and the PR description treat the change as intended."
  evidence: "- **TI01 reach.** A deleted JS/TS, Python or Go test file with a long, non-whitespace-padded line and no test-defining line kept now counts for TI01. ... The full suite run shows whether any existing fixture changes."
- id: G1-2
  type: FINDING
  rule_id: "P6"
  severity: minor
  file: "pharn/features/long-line-cut-marks-truncated/PLAN.md:103"
  problem: "Until now headConfigExclude only extended TI14's known-pattern set. The comparison makes it a source of findings. But in the CLI the diff is <base>...HEAD (gitDiffArgs, committed changes only), while loadConfigInUse reads the head copy from the working tree (deps.readFile). So when the committed change touches the config, an uncommitted edit to it can add a TI14 finding the diff does not show, or hide one. The plan calls this copy 'the copy the change leaves' and does not say whether the working tree is the intended source. In the Action the checkout is HEAD, so the two are the same."
  evidence: "6. **Where the copies come from.** `check.ts` passes `copies` only when `input.baseConfigExclude !== undefined && input.headConfigExclude !== undefined`. ... `headConfigExclude` keeps its meaning."
- id: G1-3
  type: FINDING
  rule_id: "P1"
  severity: minor
  file: "pharn/features/long-line-cut-marks-truncated/PLAN.md:161"
  problem: "The plan widens TI01's cutCode so that a deleted test file cut only at a long line counts (a behaviour change from the SPEC Assumptions). No build or AC test checks it: diff-long-line-cut.test.ts checks only the two cut-file lists for a deleted cut test file, never that TI01 fires on one with no test-defining line kept. A wrong or missing edit to cutCode would therefore pass the suite."
  evidence: "- `packages/core/src/signals/ti01.ts`: in `cutCode`, count `(file.textTruncated === true || file.textLineCut === true)`. Leave the `detail` ternary below it as it is."
- id: G1-4
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/long-line-cut-marks-truncated/PLAN.md:86"
  problem: "A file named only for one long line gets a message that opens 'This change is too large to check in full', and the unchanged fix hint (packages/core/src/fix/table.ts: 'Check the changed test lines past the cut by hand, or split the change into smaller pull requests.') suggests splitting the pull request, which cannot shorten a line. The SPEC puts the hint out of scope. Whether the wording and the hint should name the real remedy (wrap the line, or use the accept label or mode warn) is a question for the human."
  evidence: "3. **The text.** ... Otherwise the text is: ``This change is too large to check in full in <paths>: test integrity reads the first 5000 changed lines of a file and the first 400 characters of a line, so a weakened test past them is not seen.``"
```
<!-- GRILL-FINDINGS:END -->

## Summary (advisory)

I checked the plan's claims against the live repo this run and they held:

- `keepLine` cuts at `MAX_KEPT_LINE_CHARS` and marks nothing.
- `textTruncated` is set only by the 5000 bounds.
- `ac-ti01-diff-caps.test.ts` AC-3 asserts that `"textTruncated" in file` is false for a deleted file with a 4990-character line. This is why the plan adds a separate `textLineCut` field.
- `textCutSignalFiles` is the only caller-facing reader of the mark.
- No code copies a `DiffFile` field by field, so the new optional field cannot be dropped on the way.
- `textTruncatedLevel` is the one level rule.
- TI14 reads only hunks.
- `loadConfigInUse` returns `headConfigExclude` only.

The design passes the separate mark from the parser to the report as plain data, reuses the CORE-407 level rule, and adds TI14's comparison alongside the diff-line rule rather than in place of it. It fits the existing structure: no sibling coupling, no new parsing of untrusted input, and core stays pure.

All four concerns are minor:

- **G1-1.** Two existing fixtures with padded long lines (the TI14 padded threshold and the TI09 too-deep `vitest.config.ts`) now get a `TEST_INTEGRITY_TEXT_TRUNCATED` error. As far as I read, no current assertion breaks, but the plan names only TI01 as a reach.
- **G1-2.** The comparison makes the working tree's copy of the config a source of findings. The CLI's diff covers committed changes only, so an uncommitted config edit can move TI14. Is the working tree the intended head copy?
- **G1-3.** Nothing tests TI01's wider `cutCode` directly.
- **G1-4.** A file cut at one long line gets a message that says the change is "too large" and a fix hint that says to split the PR. Neither helps with one long line. The SPEC keeps the hint out of scope, so this is for the human to weigh.

Griller axes with no finding:

- **Architecture and coupling:** the plan fits, and data flows explicitly through `CheckInput`.
- **Security and privacy:** both scanners are clean. The union rule can add a TI14 finding but never remove one. With an unparseable head copy, TI14 falls back to today's diff-line path, and the padded config line is then still named in the truncation error.
- **Error handling:** the unreadable, absent and unparseable copies are each assigned to a path.
- **Performance:** one pass over each long line, as the plan states.
- **Observability:** a library or CLI check with no production runtime.
- **Documentation:** LIMITS, output.md, test-integrity.md and CHANGELOG are declared.
- **Testability:** the AC mapping and three new build test files are present. The adequacy gap is G1-3.

ADVISORY VERDICT: 4 concerns raised (0 blocking-severity, 4 advisory) — for the human to weigh before /pharn-build. This verdict is model judgment, not a guarantee about the plan's quality. The two floor results in the header are this run's only deterministic claims.
