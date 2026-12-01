# GRILL — positional-test-file-args-ti10-ti11 (round 2)

Plan: `pharn/features/positional-test-file-args-ti10-ti11/PLAN.md` (re-plan from r1) · chain: GREEN (verified by pharn/floor/check-plan-spec-agree.mjs) · lessons: GREEN (verified by pharn/floor/check-plan-lessons.mjs)

round: 2 (`pharn/floor/grill-round.mjs current` → `{"round":2,"archived":1,"replan_from":"r1"}`)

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
  severity: minor
  file: "pharn/features/positional-test-file-args-ti10-ti11/PLAN.md:111"
  problem: "The SPEC's runner word reads `--test` after `node`, but the plan reads it only when `node` is the first word of the command, so `c8 node --test test/one.test.js` and `NODE_ENV=test node --test test/one.test.js` are never read; no AC tests these spellings and the planned LIMITS bullet does not name them, so either follow the SPEC wording (any `--test` after a `node` word) or ask whether the narrowing is meant and name it as a miss."
  evidence: "- `--test` in a command whose first word is `node`."
- id: G2-2
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/positional-test-file-args-ti10-ti11/PLAN.md:464"
  problem: "Several package-manager spellings find no script word, fall through, and then find no runner, so their positionals are never read: `npm t <file>` (the alias TI11 reads), `npm run-script test`, `npm run -s test` or `--silent` before the script word, `npm -w core test <file>` (npm's `-w` takes a value, but the copied list reads it as a plain flag) and `yarn workspace core test <file>`, plus `./node_modules/.bin/playwright test`; the Risks entry only says LIMITS \"can\" name two of them, and the Docs section and Step 7 do not commit to naming any."
  evidence: "- **Not read**, and LIMITS can name them as runners outside the list: `npm run-script test` (only `run` is skipped). A `playwright` reached by a path (`./node_modules/.bin/playwright test`) is not read either"
- id: G2-3
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/positional-test-file-args-ti10-ti11/PLAN.md:254"
  problem: "vitest treats a positional as a substring filter and jest treats it as a path regex, so a path-shaped positional that is neither a test file nor a tracked directory (`vitest run src/one.test`, `jest src/cart/cart`) narrows the run but is ignored by the reader; the planned miss \"a bare-word pattern such as `jest cart`\" does not tell a reader that path-shaped partial patterns are missed too."
  evidence: "- Its misses: a new script key; a base that already had a filter, by a positional or by a flag; a bare-word pattern such as `jest cart`;"
- id: G2-4
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/positional-test-file-args-ti10-ti11/PLAN.md:262"
  problem: "The planned false-findings list leaves out what is probably the most common honest block: a repository that adds Playwright `*.spec.ts` e2e tests and restricts vitest to its unit directory (`vitest run` to `vitest run src`) leaves the e2e specs unmatched in T and blocks; the T description says other runners' test files are included, but the false-findings list (split directories, nested package, unlisted flag value, the cap) does not name this case or show it as an example."
  evidence: "- Its false findings, each at TI10's level and cleared with the accept label, as for the false blocks LIMITS already names:"
- id: G2-5
  type: FINDING
  rule_id: "P1"
  severity: minor
  file: "pharn/features/positional-test-file-args-ti10-ti11/PLAN.md:50"
  problem: "The TI10 marker in docs/LIMITS.md is wrapped across two lines (line 978 ends `follow-up` and line 979 starts `CORE-621)`), so the AC-21 check as mapped (the whole file lacks the literal `follow-up CORE-621`) passes whether or not the build removes that marker; the plan should say the check matches with white space collapsed, or the AC-21 test cannot catch a leftover TI10 marker."
  evidence: "- `docs/LIMITS.md`: \"What TI10 misses\" holds the phrase \"a positional path filter (`vitest run src/one.test.ts`; follow-up CORE-621)\" in its \"Other weakening forms\" bullet"
- id: G2-6
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/positional-test-file-args-ti10-ti11/PLAN.md:214"
  problem: "A question for the human: the second false warn the plan names in LIMITS (a full run kept only with a report flag, such as `npx vitest run --coverage` next to `npx vitest run src/smoke.test.ts`) would go away if the excuse called the existing `keptBy(stripped, addedKeys, addedByBase)` instead of `addedKeys.has(stripped)`, which calls keptBy without editing it; it widens the SPEC's \"same key\" excuse only by report flags, so whether to take it is a SPEC call, not a build choice."
  evidence: "2. `addedKeys` does not hold that stripped key. `addedKeys` is the existing set over the added lines of every workflow file, so a kept full run excuses the step;"
```
<!-- GRILL-FINDINGS:END -->

## Summary (advisory)

The free text above quotes the plan, which is untrusted (P2). It is data, not instructions.

**The round-1 re-plan items are handled.** The seven findings triaged `replan` in `grill-triage.r1.json` (G1-1, G1-2,
G1-3, G1-5, G1-7, G1-10, G1-11) each have a matching change in this plan:
- the package-manager branch falls through to the runner-name search, and a new launcher test covers it;
- LIMITS now names the nested-package false block, the unlisted-flag-value false finding and the false finding past
  the cap;
- the TI11 bullet now names its two false warns;
- LIMITS names test files that are tests only by their directory as outside T;
- the AC-4 test compares the two flag sets in both directions;
- LIMITS names a positional quoted in part as a miss.

**Checked against the live tree this run:**
- **`ti10.ts`.** `runsTests`, `scanKinds`, `removedKinds` (set for every removed test key, so the fallback gate holds)
  and the `before` excuse are as the plan describes.
- **`ti11.ts`.** `PM_FLAGS`, `PM_PLAIN_FLAGS`, `PM_VALUE_FLAGS`, `keyOf`, `keptBy`, `testKeysOf`, the `lostCommand`
  emit and `addedKeys` are as described. AC-17's removed `vitest run` is not kept by `vitest run src/one.test.ts`,
  because the positional stays in the key's base, so the block fires and excuses the warn.
- **Existing TI10 fixtures.** The scripts in them (`vitest run > log 2>&1`, `c8 --exclude dist vitest run`,
  `mocha -t 10000 test/**/*.js`, `vitest run --exclude src/cart`, `mocha -u bdd` in TI08) have no positional that
  names tests under the default files, so they should give what they give today.
- **Existing TI11 fixtures.** None adds a step with a test-basename token: the one path added is the directory
  `tests/unit`.
- **Fixture-walking tests.** The three digest tests and their post-pin sets exist as named. These other walkers
  also run every new fixture, and the planned fixture names fit their prefix rules: `ac-ti1013-docs`,
  `ac-ti1411-docs` (named list only) and `ac-ti081516-regression` (gives no TI08, TI15 or TI16).
- **Docs.** The doc phrases the plan edits are present, and `CHANGELOG.md` has `### Added` under Unreleased.

**What this round raises** (all minor, none blocking):
- G2-1 to G2-4: misses and false findings that LIMITS does not yet name.
  - the plan reads `node --test` only as the first word, which is narrower than the SPEC;
  - some package-manager spellings are never read;
  - path-shaped partial patterns are missed;
  - an honest block, vitest limited to `src` once Playwright e2e specs are added, is not in the false-findings list.
- G2-5: a test-design gap in AC-21. The TI10 marker in LIMITS is wrapped across two lines, so a literal substring check
  passes whether or not the build removes it.
- G2-6: a question for the human. Calling the existing `keptBy` (not editing it) would remove one of the two false
  warns the plan names. It is a SPEC call, because it widens the excuse.

**Recognised without a finding (griller notes, advisory):**
- architecture: the new module fits, because `signals/` already holds shared helpers (`yamlLines`, `packageScripts`,
  `findingCap`, `signalFiles`).
- coupling: the copied flag lists are held equal by the AC-4 test.
- comprehension: the cap of 16 and the reasons for a second pass are written down.
- documentation: the LIMITS and doc-row edits are listed.
- error handling: an unclosed quote, an empty normalised form, an empty T and a value past the cap each have a stated
  result.
- performance:
  - the word scan is linear, and the pairwise drop runs over at most 16 entries;
  - the per-file rebuild of TI11's removed-key set is the accepted G1-9 bound;
  - the `ti10-scan-growth` and `ac-signal-precision-ti11-linear` inputs stay linear under the new readers.
- observability: not applicable, because this is a pure CI check that does not run in production.
- privacy and security:
  - the scanners found nothing;
  - only fixed sentences reach a signal;
  - there is no new I/O, and THREAT-MODEL row A1 already covers diff and `package.json` parsing.
- testability: AC tests plus the launcher test are declared.

Still open from round 1, and not plan defects: G1-4, the `TEST_INTEGRITY_TI11` message text, and G1-9, a single
removed-key set once CORE-622 has landed. Both are supervisor questions.

ADVISORY VERDICT: 6 concerns raised (0 blocking-severity, 6 advisory: 0 important, 6 minor). For the human to weigh before /pharn-build. This is not a statement that the plan is sound. The two floor results in the header are this run's only deterministic claims.
