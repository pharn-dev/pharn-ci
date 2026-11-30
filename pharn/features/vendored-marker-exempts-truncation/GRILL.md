# GRILL — vendored-marker-exempts-truncation (round 3)

Plan: `pharn/features/vendored-marker-exempts-truncation/PLAN.md` (round 3, re-planned from r2) · chain: GREEN (verified by pharn/floor/check-plan-spec-agree.mjs) · lessons: GREEN (verified by pharn/floor/check-plan-lessons.mjs)

skills: mode=none (no-skills); read=[]
grillers: 10 registered, 10 printed (pharn/floor/griller-extract.mjs) — 139039 B of griller files, 72251 B printed; deep omission: 10 pharn-owned, 0 other; left out where present: guarantee-audit (10), machine-readable-emission (10), two-layers (10), layer-1 (10), finding-output (10); kept whole: none

## Deterministic plan scans (`pharn/floor/grill-scan.mjs`)

Advisory: each finding below gates nothing. The scanners detect a pattern's presence on a line; a scanner finding
is not the griller's judgment.

Findings: none (no secrets, PII or i18n scanner hit).

- `scan-plan-migrations`: mentions false. Not a finding: whether the plan needs or adequately declares this is the migrations griller's judgment.
- `scan-plan-observability`: mentions true — lines 101 (spans), 122 (logging), 295 (spans), 312 (logging), 359 (logging). Not a finding: whether the plan needs or adequately declares this is the observability griller's judgment.

## Findings

<!-- GRILL-FINDINGS:BEGIN — rendered by pharn/floor/grill-findings.mjs from grill-findings.json; do not edit -->
```yaml
- id: G3-1
  type: FINDING
  rule_id: "P7"
  severity: important
  file: "pharn/features/vendored-marker-exempts-truncation/PLAN.md:398"
  problem: "The planned LIMITS sentence says a long removed-only line can still hide a removed assertion, but signals that treat a removal as the weakening also read removed text cut at 400 characters: TI11 looks for a lost test command or a lost pull_request trigger in removed workflow lines (ti11.ts lostCommand/lostTrigger), and TI10 collects removed test-script kinds (ti10.ts line 331), so a pull request that deletes a long workflow run line whose test command sits past character 400 got a TEST_INTEGRITY_TEXT_TRUNCATED error in mode block before and now passes with no message at all; the limit should name these signals, not only assertions."
  evidence: "Rewrap lines 2167 to 2169 so that the long-line cut is an added line. Add that a long line only on the"
- id: G3-2
  type: FINDING
  rule_id: "P1"
  severity: minor
  file: "pharn/features/vendored-marker-exempts-truncation/PLAN.md:63"
  problem: "The build's sorting rule covers only direct parsedDiff uses in check.ts, but values derived from touched and match also change once touched is indexed from signalDiff: the report's testChanges summary (summarizeTestChanges(touched, match)), testIntegrity languages and the per-file unavailable list drop vendored test files, and the plan neither names these report-field effects nor tests or documents them."
  evidence: "the tests-exercise check. The SPEC scopes the exemption to the cut and the signals. The build lists each"
- id: G3-3
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/vendored-marker-exempts-truncation/PLAN.md:212"
  problem: "The cost note bounds matching for one path only; the total is diff entries (uncapped in the diff reader) times up to two paths times the marker rules of a text of up to 1 MiB, so the planned THREAT-MODEL A10 wording 'linear' holds for parsing but not for matching, and the plan should state the product bound or index the exact, basename and extension rules."
  evidence: "**Cost.** Matching one path costs one pass over the rules. The text is at most 1 MiB (`readConfigFileAt`)."
- id: G3-4
  type: FINDING
  rule_id: "P2"
  severity: minor
  file: "pharn/features/vendored-marker-exempts-truncation/PLAN.md:411"
  problem: "Residual 46 names review of .gitattributes changes on main as the backstop but not that pharn-ci itself reports nothing on the pull request that adds a linguist-vendored line over test files, workflows, a package.json or the pharn-ci config, so the arming change is silent and takes effect on the next pull request; the human should decide whether the residual says so explicitly or whether a report hint is wanted (a SPEC change)."
  evidence: "Add residual 46 as wrapped prose (45 is the last today). A pull request cannot exempt its own file, but a"
```
<!-- GRILL-FINDINGS:END -->

## Summary (advisory)

The round-3 plan addresses the three round-2 `replan` findings, checked against the live tree at `ca630be6`:

- G2-1: the skipped-list predicate now also uses `testConfigKind` (`testConfig/kinds.ts:29`) and `isTestConfigFile`
  (`testSources.ts:103`), both present, and a `check()` case covers a vendored `jest.config.json` and `.mocharc.yml`.
- G2-4: `exerciseTouched` feeds `detectUnexercisedChanges` (`check.ts:489-496`) from the full diff, with a case over
  `fixtures/exercise/pass-added-test`, which holds `src/cart.test.ts`.
- G2-5: only four exact tokens are classified, and any other token naming the marker poisons the file.

The round-1 fixes are still in place: the separate `addedLineCut` statement, `binaryTouchedTestFiles` on
`signalDiff`, the uncapped list, and the `splitVendoredFiles` signature. The locked CORE-406 and CORE-407 docs tests
were re-read. The phrases the plan keeps match their assertions, and the paragraph that holds "5000 changed lines"
(test-integrity.md lines 80-91) takes in line 88. The plan rewords that line rather than adding the banned terms.

Concerns raised this round:

- **G3-1 (important).** The removed-side rule is in the SPEC, but the plan words the new limit too narrowly. A
  removal can be the weakening a signal looks for, beyond assertions. TI11 reads removed workflow lines for a lost test
  command or a lost `pull_request` trigger, and TI10 reads removed `test` scripts. Removed text is still cut at 400
  characters, so deleting a long `run:` line whose test command sits past the cut used to get a cut error in `block`.
  It now passes with no message. The fix is wording in `docs/LIMITS.md` (and probably a THREAT-MODEL residual), not a
  code change.
- **G3-2 (minor).** Indexing `touched` from `signalDiff` also changes the report's `testChanges` summary, the languages
  and the per-file unavailable list. The plan's "sort each `parsedDiff` use" rule does not catch these, because they
  are derived from `touched`. The plan should name them, and the docs paragraph could say that vendored test files are
  left out of the summary.
- **G3-3 (minor).** Matching cost is diff entries × 2 paths × marker rules, and the diff reader has no cap on the
  number of entries. Only text already on the base branch can make the rule count large. Still, A10 should say that
  parsing is linear, not imply that the whole pass is.
- **G3-4 (minor, question for the human).** The pull request that adds a `linguist-vendored` line gets no finding.
  The exemption takes effect from the next pull request, so review of `.gitattributes` on `main` is the only
  backstop. Should residual 46 say this outright, or is a report hint wanted? A hint would be a SPEC change.

The other griller axes raised nothing:

- Architecture and coupling fit: the pure parser is in core, the read is in node-io, and the existing
  `readConfigFileAt` and `...gathered` spread are reused.
- Documentation, error handling and observability are declared: docs Step 12, the unreadable log line, and the info
  message.
- Privacy and security scanners found nothing, and there is no new network call.
- Testability: Step 10 and `AC-TESTS.md` cover verification.

ADVISORY VERDICT: 4 concerns raised (0 blocking-severity, 1 important, 3 minor), for the human to weigh before /pharn-build. This is model judgment and not a guarantee about the plan's quality. The two floor results in the header are the only deterministic claims of this grill.
