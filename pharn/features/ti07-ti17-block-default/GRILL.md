# GRILL — ti07-ti17-block-default

pharn/features/ti07-ti17-block-default/PLAN.md · chain: GREEN (verified by pharn/floor/check-plan-spec-agree.mjs) · lessons: GREEN (verified by pharn/floor/check-plan-lessons.mjs)

mode: full (/pharn-grill ti07-ti17-block-default, round 3; re-plan from r2)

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
  rule_id: "P6"
  severity: important
  file: "pharn/features/ti07-ti17-block-default/PLAN.md:199"
  problem: "Step 6 and Risks 'Merge path' tie both merge preconditions to the build ('the build does not open the PR until then', 'before /pharn-build opens the PR'), but no PHARN stage opens a PR: /pharn-build never does, /pharn-ship-close only displays a `gh pr create` line it does not run, and /pharn-loop-close commits locally and never pushes (read this run). The hold that is supposed to keep the PR closed until the supervisor picks a merge path and records the decision is a stage that never opens a PR anyway. The plan should name the actor who pushes and opens the PR after the loop (the coordinator or the human) as the one who must wait."
  evidence: "picks the path before the PR is opened, and the build does not open the PR until then."
- id: G3-2
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/ti07-ti17-block-default/PLAN.md:175"
  problem: "The plan rewords the Unreleased CORE-618, CORE-623 and CORE-410 lines so none contradicts the Changed entry, but the Unreleased Added entry for CORE-409 (CHANGELOG.md lines 70-76, read this run) still says the four new forms are 'each a `warn`', and one of them is the TI17 shadow binding. That form becomes `block` in mode `block` (AC-3), so the same release notes would call it a warn in one entry and say TI17 blocks in another. It is the same reason the plan gives for rewording the CORE-623 line."
  evidence: "defaults of TI07 and TI17 change; see Changed.\"); the CORE-623 line's \"`warn` by default\" → \"at TI17's level\"; and"
- id: G3-3
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/ti07-ti17-block-default/PLAN.md:266"
  problem: "`ac-hints-no-dead-label.test.ts` still passes, but its header comment (lines 10-13, read this run) says 'TI06, TI12 and TI17 are always `warn` unless an org policy raises them'. That is false once TI17 blocks in mode `block`, and the plan lists the file as untouched. A comment-only fix weakens no test, and it keeps the next reader from trusting a stale rationale for the QUIET set."
  evidence: "`packages/core/test/ac-hints-no-dead-label.test.ts`, `packages/core/test/signal-registry.test.ts` — pass unchanged in the dry run"
```
<!-- GRILL-FINDINGS:END -->

## Summary (advisory)

The round-3 plan addresses all five round-2 findings (G2-1 to G2-5). Each fix was checked against the live repo this
run:

- `docs/what-it-proves.md` lines 35 to 38 are in step 4 and under `## Files`.
- The planned TI17 LIMITS text calls a deliberate use a true block. That matches the PRECISION.md verdict rule: TP
  "whether or not the change was deliberate".
- The CHANGELOG policy-file sentence is scoped to mode `block`.
- The decision record and the merge path are named as preconditions for the supervisor.

The code half still matches HEAD `7234887f`:

- `detectTI17(signalDiff, touched ?? undefined)` is at `check.ts:436`, and `detectTI07(judged, signalDiff)` is in the
  `comparedMode` group.
- `detectTI04(signalDiff, testIntegrity.mode, ti03AliasMaps)` is the signature the plan copies.
- The three `severity: "warn"` literals are at `ti07.ts:530`, `ti17.ts:52` and `ti17.ts:70`.
- The TI07 registry entry has no `accept`.

A grep of every Markdown file outside `pharn/`, `.claude/`, `fixtures/` and `docs/precision/` found no live document
that states the old level and is missing from the plan. The vendored `.agents/skills` references are already named as
follow-ups.

Concerns:

- **G3-1:** the plan says the build will hold the PR, but no stage of this pipeline opens or pushes one. The hold has
  to be the coordinator's or the human's, and the plan should say so.
- **G3-2:** the CORE-409 Unreleased entry ("each a `warn`", which includes the TI17 shadow form) would contradict the
  Changed line, for the same reason the plan already rewords the CORE-623 line.
- **G3-3:** a stale header comment in `ac-hints-no-dead-label.test.ts` that the plan leaves untouched.

Still open for the human, carried from round 2 and not raised again: the plan correctly leaves both to the supervisor,
and neither is answered yet.

- **The decision record.** `product/DECISIONS.md` in the main checkout, read this run, still ends at CORE-411. Its
  CORE-410 entry reads "Decision: no default level changes."
- **The merge path.** Either a second human account, or a PR author who is not the person who signs off, or an admin
  merge over a red required check, which only the human can authorize. The dogfood step in `.github/workflows/ci.yml`
  (`uses: ./`, `test-integrity: block`, `policy: file:.github/pharn-policy.json`, no `continue-on-error`) will fail on
  TI07 as step 6 predicts.

Griller notes (prose, no finding):

- **Architecture and coupling:** fit recognized. The change reuses the mode-parameter pattern of TI02, TI04, TI05,
  TI11 and TI13 and the existing override, mode and sign-off paths. It adds no module and no shared state.
- **Security and privacy:** the scanners are clean, and no security or privacy concern is warranted. The plan adds no
  input, parse, network call or write location. A raised default only tightens the gate, and nothing the PR carries can
  lower it: a file policy is raise-only and `.pharn/ci.yml` can only tighten.
- **Error handling, observability and performance:** no new failure path, runtime surface or scaling behaviour.
- **Testability:** presence recognized. Six AC test files are mapped in `AC-TESTS.md`, and the existing pins move from
  `warn` to `block` in mode `block`. As the plan says, the docs beyond the SPEC (quick-start, what-it-proves,
  THREAT-MODEL item 44, the extra CHANGELOG lines) have no AC test.
- **Documentation and comprehension:** the plan records the reasons for the `detectTI17` signature, for
  `accept: "block"` and for keeping TI06 and TI12 at `warn`, and it rewrites the stale `acceptOf` comment. G3-3 is the
  one stale comment it misses.

ADVISORY VERDICT: 3 concerns raised (0 blocking-severity, 3 advisory: 1 important, 2 minor), for the human to weigh
before /pharn-build. The two supervisor questions above (the decision record and the merge path) are still unanswered.
