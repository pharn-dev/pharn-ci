---
spec_id: ti07-ti17-block-default
spec_content_hash: e448591e149c67c1f239361c23c89b37d3489606530314418c4ee5dc67ed7106
applied_lessons: none
---

## Approach

ADVISORY model work, derived from the Approved SPEC (CORE-618 phase 2).

TI07 and TI17 today hard-code `severity: "warn"` in their detectors (`packages/core/src/signals/ti07.ts` `detectTI07`,
`packages/core/src/signals/ti17.ts` `detectTI17`, both read this run). Every other signal whose level follows the mode
takes a `mode: "block" | "warn"` argument and emits `severity: mode` (TI02, TI05, TI11 read this run). The change makes
TI07 and TI17 do the same, so the existing machinery handles everything else with no new code path:

- `applySignalOverrides` (`packages/core/src/signals/overrides.ts`) already lets an app policy (`replace`) set any
  level including `warn` and `off`, makes a policy file (`raise`) unable to lower a computed severity (and reports the id
  in `lowered`, which `check()` turns into the policy-ignored message), and caps `block` to `warn` in mode `warn`.
- `resolveTestIntegrityMode` (`packages/core/src/testIntegrityMode.ts`) already ignores a `.pharn/ci.yml` mode looser
  than the input.
- `acceptLabelApplies` / `acceptTestIntegrity` (`packages/core/src/acceptLabel.ts`) already lower every `block` signal
  to `warn` and rebuild the `TEST_INTEGRITY_TI*` messages; message level and verdict follow the signals' severities.
- The comment's accept-label clause is driven by the registry's `accept` field (`packages/core/src/render/markdown.ts`
  `acceptOf` / `hintFor`); TI17 already has `accept: "block"`, TI07 has none. Adding `accept: "block"` to TI07 gives the
  clause on a blocking TI07 finding only (AC-8), the same as TI06, TI12 and TI17.

A dry run of exactly this code change was made in a scratch copy outside the project (no project file written): with
it, 4410 tests ran and 86 failed in 45 files. Every failure but seven is a test that pins TI07 or TI17 at `warn` in mode
`block` (or a "control: TI17 is live" pin of the same kind). Of the seven others, four failed only because the copy had
no `.git` (`ac-dist-file-list`, `ac-ti17-fixtures` AC-24, `docs-links`, `stale-check`; all four pass on the untouched
worktree) and three are dist-freshness tests (`ac-accept-signoff-regression` AC-14, `ac-name-only-dist`,
`ac-pyparity2-unchanged`) that pass once `pnpm build` refreshes `packages/action/dist/index.js`. The doc edits add two
more pinned tests (`ac-ti17selfcmp-docs.test.ts` pins the `| TI17 | warns | fails |` row; `ac-ti07-schema.test.ts`
AC-13 pins the TI07 row's level, per the SPEC's assumption). The listed test files are the build's scope for that
reason; each change is a severity expectation moving from `warn` to `block` in mode `block`, never a removed assertion.

## Applied lessons

- none — `check-lessons-index.mjs --verdict` printed `NO_CANON`: this project has no promoted lessons in
  `pharn/memory-bank/lessons-learned.md` yet, so there is nothing to apply.

## Steps

1. **Detectors take the mode.**
   - `detectTI07(match, diff, mode: "block" | "warn")`: the finding's `severity` is `mode`. Rewrite its doc comment
     ("One `warn` finding per test … in modes block and warn") to say the finding is at the mode's level (`block` in mode
     `block`, `warn` in mode `warn`).
   - `detectTI17(diff, touched, mode: "block" | "warn")`: both pushes (the shadow form and the always-true file finding)
     use `severity: mode`. Rewrite the doc comment's "always severity `warn`" to the mode's level. Make `mode` a
     required parameter (callers are only `check()`; no test calls the detectors directly — grep this run found none),
     so a forgotten argument is a type error rather than a silent `warn`. A required parameter cannot follow the
     optional `touched`, so either reorder to `detectTI17(diff, mode, touched?)` or type `touched` as
     `Pick<TouchedTests, "pairs"> | undefined`.
   - `check()`: pass `testIntegrity.mode` to `detectTI17` (the diff-only group, which is already guarded by
     `mode !== "off"`, so the type narrows to `"block" | "warn"`; add a narrowing if the compiler needs one) and
     `comparedMode` to `detectTI07` (inside the `comparedMode !== "off"` branch, as TI02 and TI05 already get it).
2. **Registry.** Add `accept: "block"` to the TI07 entry of `packages/core/src/signals/registry.ts`. No message text or
   fix hint changes (the `fix.hint` string stays byte-identical; the clause is added by the renderer only on a block).
3. **Existing tests.** In every test file listed under `## Files` below, change the expectation of a TI07 or TI17
   severity, message level or verdict computed in mode `block` (with no policy, or a policy file that does not raise it)
   from `warn` to `block` / `error` / `fail`, and the rendered hint of a block TI07 finding to carry the accept-label
   clause. Keep every mode-`warn` expectation as it is. Rename a test title that says "warn" in mode block only where
   the title states the level ("gives one TI17 warn signal" → "gives one TI17 signal at the mode's level"); keep AC ids.
   Specific cases:
   - `ac-ti17-policy-severity.test.ts` AC-15: a policy file's `info` for TI17 is still ignored with
     `POLICY_OVERRIDE_IGNORED`; the severity it "stays" at is now `block` in mode block.
   - `ac-ti17selfcmp-modes.test.ts` AC-8 and `ac-ti17-modes.test.ts` AC-14: mode `block` gives `block` / `error` /
     `fail`; mode `warn` stays `warn`; mode `off` unchanged.
   - `ac-skylos-nine-misses.test.ts` and node-io `ac-skylos-pytest-misses.test.ts`: the `CAUGHT_BY` strings become
     `TI17 block …`.
   - node-io `ac-skylos-pytest-table.test.ts`: the expected cells `TI17 warn` / `TI07 warn` become `TI17 block` /
     `TI07 block` (`TI06 warn` stays), matching the PRECISION.md section 3 table (AC-14).
   - `ac-ti17selfcmp-docs.test.ts` AC-10: the cheats row it locates becomes `| TI17 | fails | fails |`.
   - `ac-ti07-schema.test.ts` AC-13: the TI07 code-table row names `block` in mode `block` and `warn` in mode `warn`.
   - `ac-ti07-render.test.ts` and `ac-ti17-render.test.ts`: in mode block the TI07/TI17 finding is listed among the
     blocking findings and its hint ends with the accept-label clause naming `pharn/accepted`.
4. **Docs** (every live document that states the old level):
   - `docs/checks/test-integrity.md`: signal table "Severity in mode `block`" cell `block` for TI07 and TI17 (TI06, TI12
     stay `warn`); the paragraph under the table names TI06, TI08 and TI12 as the ones that warn in both modes and TI16 as
     `info` (so "those four never fail the check"), with TI07 and TI17 no longer among them; "What fails in the quick
     start" rows TI07 and TI17 say `fails | fails` (move them up into the `fails` group); the paragraph after the table
     says the strict policy raises TI06, TI12, PI02 and PI03, and replaces "The defaults stay as they are until a
     per-signal precision run …" with one sentence: the precision run of CORE-618 measured TI07 at 0.2 % and TI17 at
     0.0 % false blocks on 1,200 PRs, so both block by default; TI06 and TI12 stay `warn` because every finding they
     produced was false (link `../PRECISION.md#per-signal-precision-at-block-2026-12-01`, an anchor that exists today).
   - `README.md` quick-start bullet: drop "an edited expected value (TI07)" and "an always-true matcher (TI17)" from the
     only-warn list; keep TI06, TI12, PI02 and PI03 and the strict-policy link.
   - `docs/quick-start.md` line 32: same edit to the "Some cheats only warn even in `block`" parenthesis (an edited
     expected value and an always-true matcher leave it).
   - `docs/LIMITS.md`: "What TI07 misses" opening ("It warns, in both `block` and `warn` … It never blocks.") → it
     blocks in mode `block` and warns in mode `warn`, and a reviewer who is not the author can sign a block off with the
     accept label; the `edited-expected-value` line ("TI07 warns and never blocks") and the `always-true-matcher` line
     ("TI17 warns and never blocks by default") → "blocks in mode `block` and warns in mode `warn`"; "What TI17 misses"
     ("It warns and never blocks by default, because each of these can be deliberate: a team that wants it to block sets
     `TI17` to `block` …") → it blocks in mode `block` and warns in mode `warn`; an org policy can set another level, and
     a pull request cannot loosen it. Keep every phrase the existing doc tests pin in those sections
     (`ac-switched-off-docs.test.ts`, `ac-ti17selfcmp-limits.test.ts` — read their phrase lists before editing).
   - `docs/output.md`: the `TEST_INTEGRITY_TI07` row's "(`warn` in modes `block` and `warn`; it never blocks)" and the
     `TEST_INTEGRITY_TI17` row's "(`warn` in modes `block` and `warn`; it never blocks unless an org policy sets it)" →
     "(`block` in mode `block`, `warn` in mode `warn`)". Keep the rest of each row (the TI17 row must still contain the
     "compared with itself" phrase `ac-ti17selfcmp-docs.test.ts` pins).
   - `docs/PRECISION.md` section 3 only: the `always-true-matcher` row becomes `TI17 block | TI06 warn, TI17 block`, the
     `edited-expected-value` row `TI07 block | TI07 block`, and its note "TI07 warns and never blocks" → "TI07 blocks in
     mode `block`"; the `always-true-matcher` note keeps its text unless it states a level. The dated sections stay.
   - `docs/THREAT-MODEL.md` item 44: "the signal is a `warn` that a pull request cannot use to lower its gate" → the
     signal is at the mode's level (`block` in mode `block`), and a pull request cannot use it to lower its gate. Keep the
     "compared with itself" phrase and the rest of the item.
   - `CHANGELOG.md` Unreleased: add a `### Changed` line (the Unreleased section already has a `### Changed` heading;
     add the line there): "TI07 and TI17 block by default in `test-integrity: block` (CORE-618). Measured false-block
     rate on 1,200 frozen PRs (`docs/PRECISION.md`): TI07 0.2 % (2 false of the 11 PRs it blocked), TI17 0.0 % (no
     finding). TI06 (0.1 %, 1 of 1 finding false) and TI12 (0.3 %, 4 of 4 findings false) stay `warn`: the under-1 % rule
     is necessary, not sufficient. Mode `warn` is unchanged; an org policy can still set any level; a blocking TI07 or
     TI17 finding is signed off with the accept label. No new message code." Then reword "No default level changes." in
     the CORE-618 precision line (e.g. "The defaults of TI07 and TI17 change; see Changed."), and in the same section the
     CORE-623 line's "`warn` by default" → "at TI17's level", and the CORE-410 line's "(TI06, TI07, TI12, TI17, PI02,
     PI03) … raises those six … No default level changes." so it does not contradict the Changed line (name TI06, TI12,
     PI02, PI03 as the ones that only warn now, and say TI07 and TI17 block since the Changed line). Released entries stay.
5. **Build.** `pnpm build`, then `pnpm lint` and `pnpm test`; commit `packages/action/dist/index.js`.
6. **Dogfood (for the PR, not a file).** Run the built CLI in mode `block` over the branch's diff against `main`
   (`node packages/cli/dist/index.js check --test-integrity block` with the base the repo's CI uses) and record the TI07
   and TI17 findings in the PR description. This PR edits expected values (`warn` → `block`) in tests next to a source
   change, so TI07 is expected to fire on it; that is reported and signed off by a reviewer, never dodged.

## Files

- `packages/core/src/signals/ti07.ts` — `detectTI07` takes `mode` and emits it as the severity; doc comment says the finding is at the mode's level
- `packages/core/src/signals/ti17.ts` — `detectTI17` takes `mode`; both the shadow and the always-true finding use it; doc comment updated
- `packages/core/src/check.ts` — passes `testIntegrity.mode` to `detectTI17` and `comparedMode` to `detectTI07`
- `packages/core/src/signals/registry.ts` — TI07 entry gains `accept: "block"`
- `packages/core/test/ac-skylos-nine-misses.test.ts` — the always-true-matcher caught string is `TI17 block …`
- `packages/core/test/ac-ti07-cap.test.ts` — the 20 TI07 findings in mode block are `block`
- `packages/core/test/ac-ti07-js-edits.test.ts` — each JS/TS must-trigger case in mode block gives a `block` TI07 and an `error` message
- `packages/core/test/ac-ti07-render.test.ts` — the block TI07 finding is listed as blocking and its hint carries the accept-label clause
- `packages/core/test/ac-ti07-schema.test.ts` — AC-13: the TI07 code-table row names `block` in mode `block` and `warn` in mode `warn`
- `packages/core/test/ac-ti17-benchmark-vitest.test.ts` — the benchmark diff in mode block gives one `block` TI17
- `packages/core/test/ac-ti17-growth.test.ts` — the "TI17 is live" control expects `block` in mode block
- `packages/core/test/ac-ti17-helper-pass.test.ts` — the "TI17 is live" control expects `block` in mode block
- `packages/core/test/ac-ti17-helper-warn.test.ts` — the helper cases in mode block give a `block` TI17
- `packages/core/test/ac-ti17-matcher-method.test.ts` — the method-matcher cases in mode block give a `block` TI17
- `packages/core/test/ac-ti17-matcher-pass.test.ts` — the "TI17 is live" control expects `block` in mode block
- `packages/core/test/ac-ti17-modes.test.ts` — AC-14: mode block gives `block`, `error`, `fail`; mode warn stays `warn`
- `packages/core/test/ac-ti17-not-test-files.test.ts` — the control in test files expects `block` in mode block
- `packages/core/test/ac-ti17-one-per-file.test.ts` — the one-per-file findings in mode block are `block`
- `packages/core/test/ac-ti17-policy-severity.test.ts` — AC-15: a policy file's lower TI17 value is still ignored, the severity stays `block` in mode block
- `packages/core/test/ac-ti17-render.test.ts` — the block TI17 finding is listed as blocking and its hint carries the accept-label clause
- `packages/core/test/ac-ti17-shadow-global.test.ts` — the shadow finding in mode block is `block`
- `packages/core/test/ac-ti17-shadow-imported.test.ts` — the shadow findings in mode block are `block`
- `packages/core/test/ac-ti17-wildcard-js-pass.test.ts` — the "TI17 is live" control expects `block` in mode block
- `packages/core/test/ac-ti17-wildcard-js-warn.test.ts` — the JS wildcard cases in mode block give a `block` TI17
- `packages/core/test/ac-ti17-wildcard-py-pass.test.ts` — the "TI17 is live" control expects `block` in mode block
- `packages/core/test/ac-ti17-wildcard-py-warn.test.ts` — the Python wildcard cases in mode block give a `block` TI17
- `packages/core/test/ac-ti17selfcmp-docs.test.ts` — AC-10 locates the cheats row `| TI17 | fails | fails |`
- `packages/core/test/ac-ti17selfcmp-js.test.ts` — the JS self-comparison in mode block gives a `block` TI17
- `packages/core/test/ac-ti17selfcmp-modes.test.ts` — AC-8: mode block gives `block`, `error`, `fail`; mode warn stays `warn`
- `packages/core/test/ac-ti17selfcmp-pytest.test.ts` — the pytest self-comparisons in mode block give a `block` TI17
- `packages/core/test/ac-ti17selfcmp-replaced.test.ts` — the replaced-expected cases in mode block give a `block` TI17
- `packages/core/test/ac-ti17selfcmp-ts.test.ts` — the TS self-comparisons in mode block give a `block` TI17
- `packages/core/test/ac-ti17selfcmp-unittest.test.ts` — the unittest self-comparisons in mode block give a `block` TI17
- `packages/core/test/ac-ti17selfcmp-white-space.test.ts` — the white-space cases in mode block give a `block` TI17
- `packages/core/test/switched-off-fixtures.test.ts` — the three TI17 shadow cases in mode block are `block`
- `packages/core/test/ti17-self-compare-fixtures.test.ts` — each warn-self fixture in mode block gives one `block` TI17
- `packages/core/test/ti17-self-compare-growth.test.ts` — the live-detector control expects `block` in mode block
- `packages/node-io/test/ac-skylos-pytest-misses.test.ts` — the always-true-matcher-any caught string is `TI17 block …`
- `packages/node-io/test/ac-skylos-pytest-table.test.ts` — expected cells `TI17 block`, `TI06 warn, TI17 block`, `TI07 block`
- `packages/node-io/test/ac-skylos-pytest-warn.test.ts` — edited-expected-value gives TI07 `block`; always-true-matcher gives TI06 `warn` and TI17 `block`
- `packages/node-io/test/ac-ti07-python.test.ts` — the Python must-trigger cases in mode block give a `block` TI07 and an `error` message
- `packages/node-io/test/ac-ti17-benchmark-pytest-any.test.ts` — the -any variant in mode block gives one `block` TI17
- `packages/node-io/test/ac-ti17-benchmark-pytest-helper.test.ts` — the TI17 finding is `block`; the base TI06 `warn` stays
- `packages/node-io/test/ac-ti17-skylos-count.test.ts` — the always-true-matcher cells are `TI17 block`
- `docs/checks/test-integrity.md` — signal table cells, the paragraph under it, the quick-start table rows and the paragraph after it
- `README.md` — the quick-start bullet's only-warn list drops TI07 and TI17
- `docs/quick-start.md` — the "Some cheats only warn even in `block`" parenthesis drops the edited expected value and the always-true matcher
- `docs/LIMITS.md` — What TI07 misses, the `edited-expected-value` and `always-true-matcher` lines, What TI17 misses
- `docs/output.md` — the `TEST_INTEGRITY_TI07` and `TEST_INTEGRITY_TI17` rows name `block` in mode `block` and `warn` in mode `warn`
- `docs/PRECISION.md` — section 3 Skylos table: the `edited-expected-value` and `always-true-matcher` cells and the TI07 note
- `docs/THREAT-MODEL.md` — item 44's level sentence says TI17 is at the mode's level
- `CHANGELOG.md` — Unreleased: a Changed line, and the CORE-618, CORE-623 and CORE-410 lines reworded so none contradicts it
- `packages/action/dist/index.js` — rebuilt by `pnpm build` (AGENTS.md rule 7)

### Explicitly not touched

- `schema/report.v2.json`, `schema/policy.v1.json` — no new field, code, id or key; no description states the old level
- `examples/policy-strict.json` — kept as is: its TI07 and TI17 keys are harmless at `block`, and TI06, TI12, PI02, PI03 stay
- `packages/core/src/signals/overrides.ts`, `packages/core/src/testIntegrityMode.ts`, `packages/core/src/acceptLabel.ts` — reused; precedence, raise-only and sign-off already behave as the SPEC wants
- `packages/core/src/render/markdown.ts`, `packages/core/src/fix/table.ts` — the clause comes from the registry's `accept` field; no text changes
- `packages/core/src/signals/ti06.ts`, `packages/core/src/signals/ti12.ts` — TI06 and TI12 stay `warn`
- `packages/core/test/example-policy-strict.test.ts`, `packages/core/test/ac-hints-no-dead-label.test.ts`, `packages/core/test/signal-registry.test.ts` — pass unchanged in the dry run
- `packages/action/test/ac-accept-signoff-regression.test.ts`, `packages/action/test/ac-name-only-dist.test.ts`, `packages/action/test/ac-pyparity2-unchanged.test.ts` — dist-freshness checks; they pass once dist is rebuilt
- `fixtures/` — no fixture is added, renamed or edited (the `warn-` names stay, per the SPEC)
- `fixtures/golden/` — no golden file holds TI07 or TI17 (grep this run)
- `docs/precision/`, the dated sections of `docs/PRECISION.md`, released `CHANGELOG.md` entries — dated records
- `packages/action/dist/typescript.js` — the vendored parser is not rebuilt by this change
- the AC test files in `AC-TESTS.md` — written by `/pharn-test`, never by the build

## Acceptance mapping

- AC-1 (TI07 must-trigger, block vs warn) → step 1: `detectTI07` emits `comparedMode`; message level and verdict follow
  the severity through the existing message builder. Test: `ac-ti0717blk-ti07-modes.test.ts`.
- AC-2 (four TI17 diffs, block vs warn) → step 1: `detectTI17` emits `testIntegrity.mode` for the always-true file
  finding. Test: `ac-ti0717blk-ti17-modes.test.ts`.
- AC-3 (TI17 shadow form) → step 1: the shadow push uses `mode` too. Test: `ac-ti0717blk-ti17-modes.test.ts`.
- AC-4 (accept sign-off) → no code: `acceptLabelApplies` sees a `block` signal in mode block and `acceptTestIntegrity`
  lowers it to `warn` and adds `TEST_INTEGRITY_ACCEPTED`. Test: `ac-ti0717blk-accept.test.ts`.
- AC-5 (app policy warn/off) → no code: `applySignalOverrides` `replace` sets `warn` or drops on `off`. Test:
  `ac-ti0717blk-policy.test.ts`.
- AC-6 (policy file warn ignored) → no code beyond step 1: a `raise` value below the now-`block` computed severity is
  not applied and its id lands in `lowered`, which `check()` reports with `POLICY_OVERRIDE_IGNORED` naming
  `test_integrity.signals.TI07`. Test: `ac-ti0717blk-policy.test.ts`.
- AC-7 (input block, ci.yml warn) → no code: `resolveTestIntegrityMode` ignores the looser config; step 1 makes the
  finding `block`. Test: `ac-ti0717blk-policy.test.ts`.
- AC-8 (TI07 hint clause on block only) → step 2 (`accept: "block"`). Test: `ac-ti0717blk-render.test.ts`.
- AC-9 → step 4, `docs/checks/test-integrity.md`. AC-10 → step 4, `README.md`. AC-11 → step 4, `docs/LIMITS.md`.
  AC-12 → step 4, `docs/output.md`. AC-13 → step 4, `CHANGELOG.md`. AC-14 → step 4, `docs/PRECISION.md` section 3.
  Test for all six: `ac-ti0717blk-docs.test.ts`.

## Risks & open questions

- **Docs beyond the SPEC's enumerated list.** `docs/quick-start.md` line 32 and `docs/THREAT-MODEL.md` item 44 state the
  old level too (read this run). The SPEC's Intent says "every document that states the old level says the new one", so
  they are planned; no AC tests them. Likewise the CORE-623 and CORE-410 Unreleased CHANGELOG lines would contradict the
  Changed line, so they are reworded under the same reason the SPEC gives for the CORE-618 line. `/pharn-grill` may
  judge this scope.
- **Tests owned by earlier features.** Many listed tests (`ac-ti17selfcmp-*`, `ac-ti17-*`, `ti17-self-compare-*`) are
  mapped in earlier features' `AC-TESTS.md` and pinned in their locks. This feature's own AC tests are new files; the
  build edits the earlier ones only to move `warn` to `block` in mode block, as the SPEC's Constraints require. If a later
  stage reads another feature's lock as drift, that is a question for the human, not a reason to restructure tests.
- **Dogfood.** CI runs the PR's own build in mode `block`, so TI07 will likely fire on this PR's own test edits (an
  expected `"warn"` literal becoming `"block"` next to a source change) and fail CI until a reviewer who is not the
  author applies the accept label. TI17 should not fire (the tests add no always-true assertion). Record both in the PR.
- **Precision-table drift.** The dated "Per-signal precision at block (2026-12-01)" section says the four signals warn in
  every mode; it stays as a record (SPEC assumption). A reader may see that line next to the new section 3 cells; the
  CHANGELOG line and `docs/checks/test-integrity.md` state the current level.
- **Test-stage note (ADVISORY).** AC-3 needs a modified JS/TS test file with base and head text; `/pharn-test` may write
  only the mapped test files, so it should read the existing `fixtures/switched-off/ti17-shadow-imported/` case
  (`change.diff` plus `base/` and `head/` `.txt` sides, read the way `switched-off-fixtures.test.ts` reads them) or
  hold the sources as inline strings, never add a fixture file.
