# GRILL — ti07-ti17-block-default

pharn/features/ti07-ti17-block-default/PLAN.md · chain: GREEN (verified by pharn/floor/check-plan-spec-agree.mjs) · lessons: GREEN (verified by pharn/floor/check-plan-lessons.mjs)

mode: full (/pharn-grill ti07-ti17-block-default, round 1)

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
  severity: blocking
  file: "pharn/features/ti07-ti17-block-default/PLAN.md:227"
  problem: "The plan expects TI07 to fail the required `ci` check on this PR's own test edits and relies on a reviewer who is not the author to apply the accept label, but the repository lists one collaborator (the account that opens these PRs), so no one can sign it off and the plan names no merge path; the same holds for every later PR here that edits an expected value next to a source change. Question for the human: who applies `pharn/accepted`, or how does this PR merge without weakening a gate?"
  evidence: "CI runs the PR's own build in mode `block`, so TI07 will likely fire on this PR's own test edits ... and fail CI until a reviewer who is not the author applies the accept label."
- id: G1-2
  type: FINDING
  rule_id: "P7"
  severity: important
  file: "pharn/features/ti07-ti17-block-default/PLAN.md:112"
  problem: "docs/RELEASING.md says a changed default goes under Changed with the old behaviour named and how to get it back, but the planned Changed line only says an org policy can set any level; it does not say that a `file:` policy can only raise and `.pharn/ci.yml` only tightens, so a team with no pharn.dev account gets TI07 or TI17 back to `warn` only by setting `test-integrity: warn`, which also demotes every other block."
  evidence: "Mode `warn` is unchanged; an org policy can still set any level; a blocking TI07 or TI17 finding is signed off with the accept label."
- id: G1-3
  type: FINDING
  rule_id: "P7"
  severity: important
  file: "pharn/features/ti07-ti17-block-default/PLAN.md:110"
  problem: "The Changed line and the docs give only the false-block rate (0.2 %), while the same precision record (docs/precision/core-618/TI07.md) says TI07 at block stops 11 of 1,200 PRs (0.9 %) and 8 of its 9 true blocks were deliberate behaviour changes, so the user-visible cost (about 1 PR in 110 needs the accept label, mostly for deliberate edits) is left out."
  evidence: "rate on 1,200 frozen PRs (`docs/PRECISION.md`): TI07 0.2 % (2 false of the 11 PRs it blocked), TI17 0.0 % (no finding)."
- id: G1-4
  type: FINDING
  rule_id: "P7"
  severity: important
  file: "pharn/features/ti07-ti17-block-default/PLAN.md:94"
  problem: "The LIMITS rewrite removes the reason TI17 warned (each form can be deliberate) without saying what happens to a deliberate use now, and the TI07 rewrite does not name the measured false-block class (a literal re-spelled to an equal value: other quotes, a string to the equal number); both should be stated as known false blocks cleared with the accept label, as LIMITS already does for TI01."
  evidence: "(\"It warns and never blocks by default, because each of these can be deliberate: a team that wants it to block sets `TI17` to `block` ...\") -> it blocks in mode `block` and warns in mode `warn`"
- id: G1-5
  type: FINDING
  rule_id: "P7"
  severity: important
  file: "pharn/features/ti07-ti17-block-default/PLAN.md:180"
  problem: "Documents outside this PR's reach that state the old level are not named as follow-ups: the vendored, hash-locked skill reference `.agents/skills/pharn-ci-explain/references/codes.md` (line 413: TI07 is `warn` in every mode and never fails the check), the product test-integrity spec and decision record (the 2026-12-01 decision the SPEC cites), and any pharn.dev policy view of default levels."
  evidence: "### Explicitly not touched"
- id: G1-6
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/ti07-ti17-block-default/PLAN.md:86"
  problem: "The README bullet and docs/quick-start.md also list what `test-integrity: block` fails (deleted, skipped or emptied tests, a loosened runner, CI that stopped running tests); the plan only drops TI07 and TI17 from the only-warn list and never adds an edited expected value or an always-true assertion to the list of what fails, so those two cheats would appear in neither list."
  evidence: "`README.md` quick-start bullet: drop \"an edited expected value (TI07)\" and \"an always-true matcher (TI17)\" from the only-warn list"
- id: G1-7
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/ti07-ti17-block-default/PLAN.md:185"
  problem: "The doc comment of `acceptOf` in packages/core/src/render/markdown.ts says `always` is for the signals that block by default and `block` for the ones that are `warn` unless an org policy raises them; once TI07 and TI17 block by default with `accept: \"block\"` that rationale is stale, and the plan leaves the file untouched without saying why the two keep `block` (AC-8 wants no clause in mode `warn`)."
  evidence: "`packages/core/src/render/markdown.ts`, `packages/core/src/fix/table.ts` — the clause comes from the registry's `accept` field; no text changes"
- id: G1-8
  type: FINDING
  rule_id: "P5"
  severity: minor
  file: "pharn/features/ti07-ti17-block-default/PLAN.md:52"
  problem: "The plan leaves the build to choose between two signatures for `detectTI17` (reorder the parameters, or type `touched` as possibly undefined) instead of picking one, so the choice is left to the build stage's judgment."
  evidence: "A required parameter cannot follow the optional `touched`, so either reorder to `detectTI17(diff, mode, touched?)` or type `touched` as `Pick<TouchedTests, \"pairs\"> | undefined`."
- id: G1-9
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/ti07-ti17-block-default/PLAN.md:113"
  problem: "A committed policy file that already sets TI07 or TI17 to `warn` or `info` was silent before and now gives a POLICY_OVERRIDE_IGNORED message naming it as looser; the planned Changed line does not tell those users."
  evidence: "TI17 finding is signed off with the accept label. No new message code."
```
<!-- GRILL-FINDINGS:END -->

## Summary (advisory)

Read live this run: `packages/core/src/check.ts` (the diff-only group is behind `testIntegrity.mode === "off" ? [] : …`,
and `comparedMode` already reaches TI02 and TI05), `signals/ti07.ts` and `signals/ti17.ts` (both use `severity: "warn"`),
`signals/overrides.ts` (replace sets any level, raise never lowers and records `lowered`, mode `warn` caps `block`),
`acceptLabel.ts` (sign-off lowers every `block` signal), the registry (TI17 has `accept: "block"`, TI07 has none),
`.github/workflows/ci.yml` (the dogfood step runs `test-integrity: block` inside the required `ci` job, with no
`continue-on-error`), `docs/RELEASING.md`, and the docs the plan edits. The code approach holds up: the detectors take
the mode the way TI02, TI05 and TI11 already do, and precedence, raise-only, the `warn` cap and sign-off are reused
unchanged. The architecture, coupling, security, privacy, performance, observability and error-handling lenses found
nothing: no new input, I/O, parsing or path that a pull request could use to loosen a gate. The acceptance mapping covers
AC-1 to AC-14, and each criterion fails before the build (TI07 and TI17 are `warn` in mode `block` today). Adding
`docs/quick-start.md`, THREAT-MODEL item 44 and the CORE-623 and CORE-410 CHANGELOG lines goes past the SPEC's
enumerated list but follows its Intent ("every document that states the old level says the new one"). I judge that in
scope, so there is no finding for it.

The concerns:

- **G1-1 (merge path).** The required `ci` check is expected to fail on this PR, through TI07 on its own `warn` → `block`
  test edits, and only a non-author's `pharn/accepted` label clears it. The GitHub collaborators API lists one account
  for the repository, and it is the account that opens these PRs. The human has to say who signs it off, or how this PR
  and later TI07-tripping PRs here merge without weakening a gate or restructuring tests (the SPEC forbids both).
- **G1-2, G1-3, G1-9 (release notes).** RELEASING.md wants the old behaviour named and the way to get it back. With no
  account, the only way back is mode `warn`. The precision record also says TI07 at block stops 0.9 % of PRs, most of them
  deliberate edits. The plan's Changed line has neither, and it does not mention the new `POLICY_OVERRIDE_IGNORED` for
  policy files that set `warn` or `info`.
- **G1-4 (LIMITS).** The rewritten sections should name a deliberate TI17 use and the TI07 equal-value re-spelling as
  known false blocks that the accept label clears.
- **G1-5 (follow-ups outside the repository).** The vendored pharn-ci-explain skill reference still says TI07 never
  fails the check. The product spec, the decision record and any pharn.dev default-level view also need updating.
- **G1-6, G1-7, G1-8 (small).** The "what fails" lists in the README and quick start, a stale doc comment on `acceptOf`,
  and an undecided `detectTI17` signature.

ADVISORY VERDICT: 9 concerns raised (1 blocking-severity, 8 advisory: 4 important, 4 minor), for the human to weigh
before /pharn-build. The two floor results in the header are this run's only deterministic claims. This grill-log says
nothing guaranteed about the plan's quality.
