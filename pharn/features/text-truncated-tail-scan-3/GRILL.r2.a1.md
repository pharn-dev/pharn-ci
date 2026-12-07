# GRILL — text-truncated-tail-scan-3

Plan: `pharn/features/text-truncated-tail-scan-3/PLAN.md` (round 2, re-plan from `r1`) · chain: GREEN (verified by pharn/floor/check-plan-spec-agree.mjs) · lessons: GREEN (verified by pharn/floor/check-plan-lessons.mjs)

skills: mode=none (no-skills); read=[]
grillers: 10 registered, 10 printed (pharn/floor/griller-extract.mjs) — 139039 B of griller files, 72251 B printed; deep omission: 10 pharn-owned, 0 other; left out where present: guarantee-audit (10), machine-readable-emission (10), two-layers (10), layer-1 (10), finding-output (10); kept whole: none

## Deterministic plan scans (`pharn/floor/grill-scan.mjs`)

Advisory: each finding below gates nothing. The scanners detect a pattern's presence on a line; a scanner finding
is not the griller's judgment.

Findings: none (no secrets, PII or i18n scanner hit).

- `scan-plan-migrations`: mentions false. Not a finding: whether the plan needs or adequately declares this is the migrations griller's judgment.
- `scan-plan-observability`: mentions true — lines 473 (logging), 645 (logging), 646 (logging). Not a finding: whether the plan needs or adequately declares this is the observability griller's judgment.

## Findings

<!-- GRILL-FINDINGS:BEGIN — rendered by pharn/floor/grill-findings.mjs from grill-findings.json; do not edit -->
```yaml
- id: G2-1
  type: FINDING
  rule_id: "P1"
  severity: important
  file: "pharn/features/text-truncated-tail-scan-3/PLAN.md:496"
  problem: "The step 8b probe for the TI08 table cannot make its reader react. detectInlineRewrites in packages/core/src/signals/ti08.ts reports only when a file has at least MIN_INLINE_REWRITES (10, line 13; the check is at line 113) rewritten inline-snapshot lines, so one removed line and one added line give no TI08 signal. Under step 8b's own rule the build would then stop and the plan would need another revision. The probe should remove ten lines that hold the spelling and add ten different ones, and its control should replace the slot in the ten added lines."
  evidence: "`TI08_INLINE_TAIL_TRIGGERS`: `detectTI08` on a JS/TS test file whose hunk removes one line holding the spelling and adds a different one (one TI08 signal);"
- id: G2-2
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/text-truncated-tail-scan-3/PLAN.md:426"
  problem: "The round 1 triage of G1-6 put the reason for the word filter's size (1,024 bits, two hashes) and the point at which it fills up into step 3's header comment for diff/tailScan.ts. The round 2 list of what that header comment holds still leaves both out, so the next maintainer cannot tell that the loss of precision once the filter is full was intended."
  evidence: "`tailWordsHold(words, name)`. Header comment: what it reads, the bound counted in UTF-16 code units (65,536, called 64 KiB in the docs, so a non-ASCII line at the bound is more than 64 KiB of UTF-8), linear time, and that nothing of the line is stored or reported."
```
<!-- GRILL-FINDINGS:END -->

## Summary (advisory)

What was read against the live tree at `ad105d9b`, as data, in this round:

- **The readers behind every table row.** `testLines.ts` (`tokenOf`, `parseLiteralJsTestCall`, `PYTHON_DECORATORS`,
  `PYTHON_CALLS`, `PYTHON_RAISES`, `PYTEST_MARKS`, `GO_SKIPS`, `parseGoSkip`), `jsTestNames.ts`, `ti03Exit.ts`,
  `ti08.ts`, `ti13.ts` (`JS_MARKER`, `PY_MARKER`), `ti16.ts`, `selfComparison.ts`, `alwaysTrue.ts`,
  `wildcardExpected.ts`, `runnerShadow.ts` and `testIndex/runnerNames.ts`.
- **The cut and its wiring.** `diff/unified.ts` (`keepLine`, `push`, `finish`), `signals/signalFiles.ts`,
  `signals/ti03Aliases.ts`, and the `check.ts` lines the plan names (402 and 545 to 551).
- **Which signals read added diff lines.** Only the modules the SPEC lists read them by spelling. TI09 and TI12 read
  added lines only through the full source or the test index, and TI10, TI11 and TI14 read config files, which case 3
  covers.

How the round 1 findings were answered:

- **G1-1, reader-to-table drift.** Step 8b, and the direction that cannot be checked is stated as a limit in Risks,
  `docs/LIMITS.md` and the pull request description. The probes were checked against each reader's real entry
  conditions:
  - the TI03 and TI04 spellings under `parseJsTestCall`, `parsePythonSkip` and `parseGoSkip`;
  - TI13's three `pragma` prefixes against `PY_MARKER`;
  - TI16's colon words (`type:`, `pylint:`, `pyright:`) and the folded `noqa`;
  - the always-true, wildcard and runner-shadow inputs, each with a control that differs only in its slot.

  All of these work as planned except TI08 (G2-1).
- **G1-2, one classifier.** `codeFileKind` is the same predicate `cutFilesRead` composes inline today: `testLanguage`
  is `sourceLanguage` plus `_test.go`, so a test file with no test language also has no coverage language. With the
  clean flag recorded instead of a marker flag, a code file the reader did not scan keeps the CORE-406 rule.
  Recognized.
- **G1-5, the unit.** Planned in step 3 and step 12, with the AC-13 phrases kept whole. Recognized.
- **G1-7, the untested behaviours.** The three cases now have fixtures and named-file assertions:
  - `ci/pharn.config.mjs` is jsts by `coverageSourceLanguage`, so the no-config half really reaches the code branch;
  - `pt.skip` is no Python table spelling, since `PYTHON_CALLS` has only dotted `pytest.` names, so the no-alias
    control really shows that the mark came through the alias.

  Recognized.

Spot checks with no finding:

- **The AC fixtures.** No AC-1 line or AC-2 to AC-5 control line holds a spelling of its file's matcher. Word atoms
  are maximal runs, so `aria-disabled` never matches `eslint-disable`, and the SVG path and the regular expression hold
  no `v8` or `c8` atom followed by `ignore`. All of AC-2's markers match.
- **Step 9.** Every long-line test it changes uses `.js` or `.ts` paths (or a test file with the padded focus call),
  so the 600-character line with a V8 hint is a fit. `ac-ti09-opaque-head.test.ts`, which uses the
  `block-too-deep-head` fixture with a 1,449-character `vitest.config.ts` line, asserts signals and a TI09-driven
  verdict, not the cut message.
- **Import graph.** `signalFiles.ts`, `gateInputs.ts`, `testFiles.ts` and `testLines.ts` import `diff/unified.ts` for
  types only, so the new `tailScan.ts` to `signalFiles.ts` edge closes no cycle.

Griller axes:

- **Architecture and coupling.** The parser importing the signals layer is G1-4, triaged proceed. No new sibling
  coupling or shared mutable state: the filter is computed and read through one module's pair of functions.
- **Comprehension.** G2-2 is the one gap still open.
- **Documentation.** The four passages and the THREAT-MODEL residual are planned.
- **Error handling.** The unscanned state falls back to CORE-406, and the measurement has a stop rule.
- **Performance.** One left-to-right pass per cut line, bounded at 65,536 units, with constant memory for a long atom.
  AC-10 measures it.
- **Observability.** A CI check with no production runtime.
- **Privacy and security.** The scanners came back clean. The new read of untrusted text keeps no text, and the
  filter can only add marks.
- **Testability.** Present and broad, apart from G2-1.

ADVISORY VERDICT: 2 concerns raised (0 blocking-severity, 1 important, 1 minor) — for the human to weigh before /pharn-build
