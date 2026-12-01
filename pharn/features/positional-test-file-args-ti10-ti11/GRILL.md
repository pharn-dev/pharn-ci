# GRILL — positional-test-file-args-ti10-ti11 (round 3)

Plan: `pharn/features/positional-test-file-args-ti10-ti11/PLAN.md` · chain: GREEN (verified by pharn/floor/check-plan-spec-agree.mjs) · lessons: GREEN (verified by pharn/floor/check-plan-lessons.mjs)

mode: full · round: 3 (`grill-round.mjs current`: `replan_from: "r2"`)

skills: mode=none (no-skills); read=[]

grillers: 10 registered, 10 printed (pharn/floor/griller-extract.mjs) — 139039 B of griller files, 72251 B printed; deep omission: 10 pharn-owned, 0 other; left out where present: guarantee-audit (10), machine-readable-emission (10), two-layers (10), layer-1 (10), finding-output (10); kept whole: none

## Deterministic plan scans (`pharn/floor/grill-scan.mjs`)

Advisory: each finding below gates nothing. The scanners detect a pattern's presence on a line; a scanner finding
is not the griller's judgment.

Findings: none (no secrets, PII or i18n scanner hit).

- `scan-plan-migrations`: mentions false. Not a finding: whether the plan needs or adequately declares this is the migrations griller's judgment.
- `scan-plan-observability`: mentions true — lines 282 (spans). Not a finding: whether the plan needs or adequately declares this is the observability griller's judgment.

## Findings

<!-- GRILL-FINDINGS:BEGIN — rendered by pharn/floor/grill-findings.mjs from grill-findings.json; do not edit -->
```yaml
- id: G3-1
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/positional-test-file-args-ti10-ti11/PLAN.md:291"
  problem: "Pointing an existing test script at a new one (`test`: `vitest run` to `npm run test:one`, plus a new `test:one`: `vitest run src/one.test.ts`) gives no TI10 signal: the `test` value's runner command is the package-manager script word with no positional, and the new key is never read. The kinds still judge a new key (`|| true` there blocks today), so this is the cheapest way round the new rule, and the planned miss \"a new script key\" does not tell a reader that the indirection is missed too."
  evidence: "- a new script key;"
- id: G3-2
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/positional-test-file-args-ti10-ti11/PLAN.md:134"
  problem: "Jest's documented ESM launch, `node --experimental-vm-modules node_modules/jest/bin/jest.js`, has `jest.js` as its last path segment and no `--test`, so it has no runner word, and a positional added after it is never read. The planned Positional test files bullet does not name it among its misses, and \"runners outside the list\" reads as other test runners, not as jest started through its bin file."
  evidence: "- a word whose last path segment is `vitest`, `jest`, `mocha` or `pytest`. After `vitest`, one following word from"
- id: G3-3
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/positional-test-file-args-ti10-ti11/PLAN.md:322"
  problem: "The \"Two false blocks\" bullet of \"What TI10 misses\" says \"Outside the `&` rule, TI10 does not know which command is the test runner\". The new positional reading picks a runner word, so that sentence stops being true, but the Docs section changes only the \"Other weakening forms\" and \"No quote model\" bullets and adds the new one. That bullet needs a clause limiting the sentence to the kinds."
  evidence: "- The \"No quote model\" bullet gains one clause: the positional reading groups quoted words; the kinds do not."
- id: G3-4
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/positional-test-file-args-ti10-ti11/PLAN.md:323"
  problem: "The new TI11 rule reads one added line at a time, so in a multi-line `run: |` step whose command continues with a backslash (`npx vitest run \\` and then `src/one.test.ts` on the next line), the first line's key has no test-basename token and the second line is not a test command. That step gives no warn, and the rewritten TI11 bullet names directories, globs and unchanged workflows but not this case."
  evidence: "- **`docs/LIMITS.md`, \"What TI11 misses\".** The bullet \"A narrowed command with nothing removed\" is rewritten. An added"
- id: G3-5
  type: FINDING
  rule_id: "P6"
  severity: minor
  file: "pharn/features/positional-test-file-args-ti10-ti11/PLAN.md:501"
  problem: "A question for the human, which the plan itself leaves for the grill: the SPEC says the word scan of a script value \"stays one linear pass\", and the plan adds a second linear pass beside `scanKinds`, because the SPEC also keeps the kinds' quote-free reading. Linear time holds either way. Whether \"one linear pass\" means linear time (the plan's reading) or a single traversal is a SPEC wording call that the build should not decide on its own."
  evidence: "- **Two passes over a value.** The positional reader is a second linear pass, separate from `scanKinds`, because the"
```
<!-- GRILL-FINDINGS:END -->

## Summary (advisory)

Round 3 re-checked the four round-2 replans against the live code and docs, and all four landed:

- **G2-1:** `--test` is read after any earlier `node` word, and the launcher test gains `c8 node --test` and `NODE_ENV=test node --test`.
- **G2-2:** the package-manager spellings that are not read are named by name in the planned LIMITS bullet.
- **G2-3:** the pattern miss is widened with path-shaped examples.
- **G2-5:** the AC-21 mapping in `AC-TESTS.md` now uses `/follow-up\s+CORE-621/`. Verified this run: `docs/LIMITS.md` lines 978–979 hold the wrapped TI10 marker and line 194 the TI11 marker.

The plan's code claims were also re-read and hold: the line numbers in `ti10.ts`, `ti11.ts` and `check.ts`, `hasTestBasename`, and mode `off` skipping every detector.

Every AC was walked through the planned logic, and each gives the outcome its criterion names. That covers the cap, the base excuse, the `--cov` rule, an empty T, and the TI11 excuses `addedKeys` and the moved key.

The directory-walking tests were checked:

- `ac-ti1013-docs` reads the sibling `.files.txt`.
- `ac-ti1411-docs` iterates an explicit list.
- `ac-simpler-pairing-regression` does not walk TI10 or TI11.
- The three digest tests the plan names are the ones that walk TI10 and TI11 by `.diff` name.

None of the existing TI10 fixtures' added test-script lines gains a test-basename or directory positional over its tracked files.

The five new concerns are all minor:

- Two TI10 evasions or misses that LIMITS should name: indirection through a new script key (G3-1), and jest started through `node … jest.js` (G3-2).
- One LIMITS sentence the change makes untrue (G3-3).
- One TI11 miss on multi-line `run:` steps (G3-4).
- The plan's own open question about "one linear pass" (G3-5), raised for the human rather than settled here.

None needs a code change. G3-1 to G3-4 are wording in bullets the plan already declares.

Noted in prose, not re-raised:

- The plan still says building T is "linear in the summed path lengths". Round 1's G1-8, triaged `proceed`, showed the cost is depth times length per path. The wording is stale, but the bound is harmless.
- `docs/THREAT-MODEL.md` residuals 14 and 16 already describe TI11's and TI10's linear hand-written reading of the same PR-controlled lines. The SPEC's decision not to touch it looks consistent with that.

Griller axes:

- **architecture:** fit recognized. The new `signals/scriptPositionals.ts` sits beside `packageScripts.ts`, `findingCap.ts` and `yamlLines.ts` as a shared helper.
- **coupling:** clean seams recognized. The copied package-manager flag sets are SPEC-mandated and held equal by the AC-4 test.
- **comprehension:** rationale recognized. The cap of 16 comes from the SPEC and bounds the pairwise drop.
- **documentation:** declaration recognized, with G3-3 as the one gap.
- **error-handling:** no failure surface beyond what is declared. The checks are pure, and an empty T is handled.
- **observability:** not needed; this is a pure CI check. The scanner's hit on "spans" is incidental.
- **performance:** both passes are linear. The TI11 per-file rebuild is round 1's G1-9, triaged `proceed`.
- **privacy:** scanner clean, no concern.
- **security:** scanner clean. Fixed sentences only, and the PR cannot loosen a gate.
- **testability:** presence recognized.

ADVISORY VERDICT: 5 concerns raised (0 blocking-severity, 5 advisory) — for the human to weigh before /pharn-build. This verdict is model judgment, not a guarantee about the plan's quality. The two floor results in the header are this run's only deterministic claims.
