# GRILL — positional-test-file-args-ti10-ti11

Plan `pharn/features/positional-test-file-args-ti10-ti11/PLAN.md` · chain: GREEN (verified by pharn/floor/check-plan-spec-agree.mjs) · lessons: GREEN (verified by pharn/floor/check-plan-lessons.mjs)

mode: full (/pharn-grill positional-test-file-args-ti10-ti11) · round 1 (`grill-round.mjs current`: replan_from null)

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
  rule_id: "P1"
  severity: important
  file: "pharn/features/positional-test-file-args-ti10-ti11/PLAN.md:71"
  problem: "The runner-word rule gives a package-manager first word its own branch and does not say whether a command such as `pnpm vitest run src/one.test.ts`, `yarn jest src/one.test.ts` or `pnpm exec vitest run src/one.test.ts` falls through to the runner-name search; the SPEC's runner word (any word whose last path segment is vitest, jest, mocha or pytest) reads them, no AC tests them, so the build may miss the most common package-manager spellings with every AC green."
  evidence: "- **Package manager.** The first word is `npm`, `pnpm`, `yarn` or `bun`. Then: ... 3. if the next word matches `^test(?::\\S+)?$`, it is the script word ... - **Otherwise**, the first word that is one of these:"
- id: G1-2
  type: FINDING
  rule_id: "P7"
  severity: important
  file: "pharn/features/positional-test-file-args-ti10-ti11/PLAN.md:371"
  problem: "T is the whole repository, so in a nested package.json a script that names every test of its own package still leaves other packages' tests unmatched and blocks in mode block; the plan calls the file case correct and lists only the directory case as a quiet miss, so this false block is neither named in LIMITS nor put to the human as a choice (scope T to the package directory, which changes the SPEC, or name the false block)."
  evidence: "**Nested `package.json`.** Positionals are judged against repository-relative T. A file positional with a test basename still narrows (correctly). A directory positional in a nested package matches nothing and is ignored, which is a quiet miss."
- id: G1-3
  type: FINDING
  rule_id: "P7"
  severity: important
  file: "pharn/features/positional-test-file-args-ti10-ti11/PLAN.md:100"
  problem: "The value of any flag not in the closed value-flag list is read as a positional, so `vitest --workspace vitest.workspace.e2e.ts` (an `.e2e.ts` basename), `vitest run --mode test` with a root `test/` directory, `pytest --deselect tests/test_x.py::t` or `pytest --confcutdir tests` can give a block, and 17 such values narrow through the cap with no test named; LIMITS is planned to list the value flags but not to name this false-block class."
  evidence: "- Every other word is a positional and counts toward the cap. - Past `MAX_POSITIONALS = 16` positionals in the value, the function returns `true` at once."
- id: G1-4
  type: FINDING
  rule_id: "P7"
  severity: important
  file: "pharn/features/positional-test-file-args-ti10-ti11/PLAN.md:316"
  problem: "The TEST_INTEGRITY_TI11 message in registry.ts tells the reader to check that the removed step or trigger, the reduced matrix or the added condition was meant, so a PR whose only TI11 finding is the new added-named-files warn gets a message that names none of what fired; the plan freezes registry.ts without asking whether that text (not a code, and possibly golden-pinned) should name the added step."
  evidence: "- `packages/core/src/signals/registry.ts` — no new signal, hint or message text"
- id: G1-5
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/positional-test-file-args-ti10-ti11/PLAN.md:211"
  problem: "The rewritten TI11 LIMITS bullet names what is not judged but not the warn's false positives: a flag value with a test basename (`npx vitest run --config vitest.config.e2e.ts` matches the `.e2e.ts` pattern) and a full run kept only with a report flag (`vitest run --coverage` beside `vitest run src/smoke.test.ts`, whose stripped key `vitest run` is not in addedKeys) both warn."
  evidence: "The bullet \"A narrowed command with nothing removed\" is rewritten. An added step that runs only named test files is a `warn`, with its three excuses. Directories and globs in TI11 are not judged, and a full run in an unchanged workflow is not read."
- id: G1-6
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/positional-test-file-args-ti10-ti11/PLAN.md:205"
  problem: "A run split into directories that do not cover every test is listed among TI10's misses although AC-6 makes it a finding; in LIMITS it should read as a false positive (the uncovered tests may run in another script or CI step), not as a miss."
  evidence: "Its misses: a new script key, ... a run split into directories that do not cover every test (which is then a finding), runners outside the list and `--spec`, ..."
- id: G1-7
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/positional-test-file-args-ti10-ti11/PLAN.md:42"
  problem: "T takes only files with a test basename (hasTestBasename), not isTestFile, so mocha's default `test/*.js` files and any test file under a `test`/`tests` directory without a test basename are outside T: `mocha` to `mocha test/a.js` is ignored and such files never count as unmatched; the planned LIMITS text does not name it."
  evidence: "- `files`: the tracked paths whose basename is a test basename (`hasTestBasename`);"
- id: G1-8
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/positional-test-file-args-ti10-ti11/PLAN.md:47"
  problem: "Materialising every proper ancestor directory of every file of T as a map key costs depth times length per path, not the summed path lengths the plan claims, and T is built on the first package.json entry even when no test script changed; either state the real bound or build the map only when a positional reading first needs it."
  evidence: "Building T is linear in the summed path lengths. After that, \"does a file of T sit under this directory\" and \"how many files of T does this positional match\" are O(1) map lookups"
- id: G1-9
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/positional-test-file-args-ti10-ti11/PLAN.md:169"
  problem: "Rebuilding the removed-key set over every workflow file once per file that has a candidate makes the TI11 rule quadratic in workflow files times removed lines; the SPEC's keep-inside-the-loop constraint forbids the obvious memo beside addedKeys, so whether one lazily-initialised variable above the loop is acceptable next to CORE-622 is a question for the human."
  evidence: "Condition 3 reads a removed-key set. That set is built lazily inside the loop body, only when a candidate exists, from the removed lines of every workflow file in `files`."
- id: G1-10
  type: FINDING
  rule_id: "P1"
  severity: minor
  file: "pharn/features/positional-test-file-args-ti10-ti11/PLAN.md:78"
  problem: "The SPEC asks a test to hold the reader's package-manager flags equal to ti11.ts's PM_FLAGS and PM_PLAIN_FLAGS, but the planned AC-4 test only shows each ti11.ts flag gives a signal, which proves inclusion, not equality: an extra flag in the module's copy passes; exporting the module's two sets (the export ban is on ti11.ts only) would let the test compare them."
  evidence: "The module keeps its own copy of these two lists, because nothing new may be exported from `ti11.ts` (SPEC Constraints). The AC-4 test holds the copy to the text of `ti11.ts`."
- id: G1-11
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/positional-test-file-args-ti10-ti11/PLAN.md:64"
  problem: "Quotes inside a word stay in it and normalising strips only one surrounding pair, so a partly quoted directory such as `vitest run \"src\"/cart` or `src/ca\"\"rt` (one path to the shell) names no tests and the narrowing is silent; LIMITS names a flag written in quotes but not a positional quoted in part."
  evidence: "A `'` or `\"` opens a quoted run that continues to the matching close quote, or to the end of the value when the quote does not close. The run joins the current word"
- id: G1-12
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/positional-test-file-args-ti10-ti11/PLAN.md:136"
  problem: "Reading the base value with the positional rule gives the base `path-filter` when its positionals already narrow, which now also excuses a head that adds `--testPathPattern`, a case that blocks today; the plan presents this as no new code instead of naming the widened excuse for an existing kind in LIMITS."
  evidence: "- The existing per-kind excuse (`before.has(kind)`) then gives the SPEC's base excuse with no new code."
```
<!-- GRILL-FINDINGS:END -->

## Summary (advisory — model judgment, gates nothing)

The plan is grounded in a live read of `ti10.ts`, `ti11.ts`, `testFiles.ts` and `check.ts`, and the grill re-read
them this run: the claims about `scanKinds`, `scriptsObjectFindings` (`before = new Set()` for a new key),
`diffLineFindings` (`removedKinds` set for every removed test key), `PM_FLAGS`/`PM_PLAIN_FLAGS`, `testKeysOf`,
`addedKeys` and the three digest tests' post-pin sets (`CORE71_ADDED`, `NEW_TI11`, `ADDED_AFTER_BASE`) hold. A search
of the existing TI10 and TI11 fixtures and tests found no script value or added workflow step that the new rules would
newly flag (`pass-mocha-timeout.diff` holds a glob, `block-exclude-flag` an `--exclude` value). The TI11 directory test
(`ac-ti1411-docs.test.ts`) runs only its own named list, and the `warn-` prefix it reads matches the new fixture name.

The concerns, by weight:

- **One coverage gap that can hide a real miss (G1-1).** The SPEC's runner word is a union (any runner-named word, or a
  package-manager test script), as `runsTests` in `ti10.ts` reads it today. The plan's two-branch wording leaves
  `pnpm vitest …`, `yarn jest …` and `pnpm exec vitest …` undefined, and no AC exercises them. Pin a fall-through and
  add a criterion-level test before the build, or confirm the miss and name it in LIMITS.
- **Block-severity false positives that LIMITS does not name (G1-2, G1-3).** Both follow from SPEC choices (T is the
  whole repository; the value-flag list is closed; the cap counts every positional). In mode `block` they fail a PR,
  so P7 wants them named as limits, or the human may prefer to change the SPEC: scope T to the package directory, or
  count only naming positionals toward the cap.
- **A message that no longer covers what fires (G1-4).** The TI11 message names removed steps, triggers, matrices and
  conditions. The new warn is none of those. Changing the message text is not a code or schema change, but it may be
  golden-pinned, and the SPEC is silent, so this is a question for the human.
- **LIMITS accuracy (G1-5, G1-6, G1-7, G1-11, G1-12).** Small wording and coverage points in the planned LIMITS text:
  the TI11 warn's false positives, the split-directory case shown as a miss when it is a finding, T leaving out
  test-directory files that have no test basename, partly quoted positionals, and the base excuse now covering an added
  `--testPathPattern`.
- **Cost claims (G1-8, G1-9).** Neither is a practical risk at normal repository sizes. The plan's "linear" wording for
  building T is not exact. The per-file rebuild of TI11's removed-key set is a SPEC-constraint trade-off the human should
  confirm.
- **Test strength (G1-10).** The AC-4 test as planned shows that the copied flag list includes ti11.ts's flags, not that
  the two lists are equal.

On the plan's own open question ("two passes over a value"), the grill reads the SPEC's "the word scan stays one
linear pass" as a constraint on the positional reader's own scan. A second, separate linear scan beside `scanKinds`
meets it, and `ti10-scan-growth.test.ts` measures a growth ratio, not an absolute cost. Fit recognized on P3: the new
`scriptPositionals.ts` follows the established shared-helper pattern of `signals/` (`findingCap`, `packageScripts`,
`signalFiles`, `yamlLines`). No sibling cycle: `ti10.ts` and `ti11.ts` import it, and it imports only `testFiles.ts`.
Trust: every detail stays a fixed sentence, and no script key, value, flag or path reaches a signal. The security,
privacy, observability, error-handling and documentation grillers raised nothing beyond the above, and the scanners
reported no hit. None of this means the plan is sound on those axes.

ADVISORY VERDICT: 12 concerns raised (0 blocking-severity, 4 important, 8 minor), for the human to weigh before
/pharn-build. The two floor results in the header are this run's only deterministic grill claims.
