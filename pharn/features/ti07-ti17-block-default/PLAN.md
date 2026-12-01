---
spec_id: ti07-ti17-block-default
spec_content_hash: e448591e149c67c1f239361c23c89b37d3489606530314418c4ee5dc67ed7106
applied_lessons: none
---

## Approach

ADVISORY model work, derived from the Approved SPEC (CORE-618 phase 2). This is the round-3 plan: it revises
`PLAN.r2.md` so each grill finding of round 2 (G2-1 to G2-5, all triaged `replan`) is addressed, and keeps what round 2
did for round 1 (G1-1 to G1-9). The sections "Round-2 findings addressed" and "Round-1 findings addressed" at the end
name where. Round 2's code plan is unchanged; the round-3 changes are one more document (`docs/what-it-proves.md`), the
TI17 LIMITS wording, the CHANGELOG policy-file sentence, and two Risks entries (the decision record, the merge path).

TI07 and TI17 today hard-code `severity: "warn"` in their detectors (`packages/core/src/signals/ti07.ts` `detectTI07`,
`packages/core/src/signals/ti17.ts` `detectTI17`). `check()` calls them as `detectTI17(signalDiff, touched ?? undefined)`
(line 436) and `detectTI07(judged, signalDiff)` (line 493), read this run at HEAD `7234887f`. Every other signal whose
level follows the mode takes a `mode: "block" | "warn"` argument and emits `severity: mode` (TI02, TI04, TI05, TI11,
TI13). The change makes TI07 and TI17 do the same, so the existing machinery handles everything else with no new code
path:

- `applySignalOverrides` (`packages/core/src/signals/overrides.ts`, read this run) lets an app policy (`replace`) set any
  level including `warn` and `off`; makes a policy file (`raise`) unable to lower a computed severity, and adds the id to
  `lowered` only when the wanted level ranks below the computed severity (which `check()` turns into the
  `POLICY_OVERRIDE_IGNORED` message); and caps `block` to `warn` in mode `warn`. So in mode `warn` a file value of `warn`
  for TI07 or TI17 is not looser than the computed `warn` and is not reported; in mode `block` it is (G2-5).
- `resolveTestIntegrityMode` (`packages/core/src/testIntegrityMode.ts`) already ignores a `.pharn/ci.yml` mode looser
  than the input.
- `decideAcceptLabel` / `acceptLabelApplies` / `acceptTestIntegrity` (`packages/core/src/acceptLabel.ts`) already honour
  the label only from a `User` who is not the PR author, lower every `block` signal to `warn` and rebuild the
  `TEST_INTEGRITY_TI*` messages; message level and verdict follow the signals' severities.
- The comment's accept-label clause is driven by the registry's `accept` field (`packages/core/src/render/markdown.ts`
  `acceptOf` / `hintFor`); TI17 already has `accept: "block"`, TI07 has none (registry read this run). Adding
  `accept: "block"` to TI07 gives the clause on a blocking TI07 finding only (AC-8), the same as TI06, TI12 and TI17. TI02
  and TI05 also follow the mode but carry `accept: "always"`; TI07 and TI17 take `block` because AC-8 wants no clause on
  a `warn` finding (mode `warn`).

A dry run of exactly this code change was made in round 1 in a scratch copy outside the project (no project file
written): 4410 tests ran and 86 failed in 45 files. Every failure but seven is a test that pins TI07 or TI17 at `warn`
in mode `block` (or a "control: TI17 is live" pin of the same kind). Of the seven others, four failed only because the
copy had no `.git` (`ac-dist-file-list`, `ac-ti17-fixtures` AC-24, `docs-links`, `stale-check`; all four pass on the
untouched worktree) and three are dist-freshness tests (`ac-accept-signoff-regression` AC-14, `ac-name-only-dist`,
`ac-pyparity2-unchanged`) that pass once `pnpm build` refreshes `packages/action/dist/index.js`. The doc edits add two
more pinned tests (`ac-ti17selfcmp-docs.test.ts` pins the `| TI17 | warns | fails |` row; `ac-ti07-schema.test.ts`
AC-13 pins the TI07 row's level, per the SPEC's assumption). The listed test files are the build's scope for that
reason; each change is a severity expectation moving from `warn` to `block` in mode `block`, never a removed assertion.
Every path under `## Files` was checked to exist this run.

## Applied lessons

- none — `check-lessons-index.mjs --verdict` printed `NO_CANON`: this project has no promoted lessons in
  `pharn/memory-bank/lessons-learned.md` yet, so there is nothing to apply.

## Steps

1. **Detectors take the mode.**
   - `detectTI07(match, diff, mode: "block" | "warn")`: the finding's `severity` is `mode`. Rewrite its doc comment
     ("One `warn` finding per test … in modes block and warn") to say the finding is at the mode's level (`block` in mode
     `block`, `warn` in mode `warn`).
   - `detectTI17(diff: readonly DiffFile[], mode: "block" | "warn", touched?: Pick<TouchedTests, "pairs">)`: the mode is
     the second, required parameter and `touched` moves to third and stays optional. This is the decided signature (no
     alternative): it matches `detectTI04(signalDiff, testIntegrity.mode, ti03AliasMaps)`, whose optional argument also
     comes after the mode, and a forgotten mode is a type error rather than a silent `warn`. Both pushes (the shadow form
     and the always-true file finding) use `severity: mode`. Rewrite the doc comment's "always severity `warn`" to the
     mode's level. The only callers are in `check()` (grep: no test or script calls either detector).
   - `check()`: call `detectTI17(signalDiff, testIntegrity.mode, touched ?? undefined)` in the diff-only group (already
     guarded by `mode === "off" ? [] : …`, so the type narrows to `"block" | "warn"`; add a narrowing only if the compiler
     needs one) and `detectTI07(judged, signalDiff, comparedMode)` inside the `comparedMode !== "off"` branch, as TI02 and
     TI05 already get it.
2. **Registry and renderer comment.**
   - Add `accept: "block"` to the TI07 entry of `packages/core/src/signals/registry.ts`. No message text or fix hint
     changes (the `fix.hint` string stays byte-identical; the clause is added by the renderer only on a block).
   - Rewrite the doc comment of `acceptOf` in `packages/core/src/render/markdown.ts`. Its parenthesis ("always for the
     signals that block by default, only on a block finding for the ones that are `warn` unless an org policy raises
     them") goes stale once TI07 and TI17 block by default with `accept: "block"`. New text: for a `TEST_INTEGRITY_<id>`
     code as the signal registry's `accept` field says (on every finding, or only on a block finding, so a signal whose
     findings are `warn` in mode `warn` gets no clause there), and only when it blocks for the two liftable messages.
     Comment only; no code in the file changes.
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
4. **Docs** (every live document that states the old level; a grep of `README.md`, `docs/*.md`, `docs/checks/*.md`,
   `SECURITY.md`, `action.yml` and `examples/` this run found the ones below and no other). Before editing a section,
   read the phrase lists of the doc tests that pin it (`ac-switched-off-docs.test.ts`, `ac-ti17selfcmp-limits.test.ts`,
   `ac-ti17selfcmp-docs.test.ts`, `skylos-count.test.ts`) and keep every pinned phrase; keep every link (`docs-links.test.ts`
   resolves them).
   - `docs/checks/test-integrity.md`:
     - signal table "Severity in mode `block`" cell `block` for TI07 and TI17 (TI06, TI12 stay `warn`);
     - the paragraph under the table ("TI06, TI07, TI08, TI12 and TI17 warn and TI16 gives an `info` finding in both
       `block` and `warn`, so those six never fail the check") names TI06, TI08 and TI12 as the ones that warn in both
       modes and TI16 as `info`, so "those four never fail the check";
     - "What fails in the quick start": rows TI07 and TI17 say `fails | fails` and move up into the `fails` group;
     - the paragraph after that table: "To raise TI06, TI12, PI02 and PI03 to `block`, use the policy …" (the rest of
       the sentence on the `file:` policy and P09 stays), and "The defaults stay as they are until a per-signal precision
       run …" is replaced by: the CORE-618 precision run measured TI07 at a 0.2 % false-block rate (2 of 1,200 PRs) and
       TI17 at 0.0 % (no finding), so both block by default; TI07 at `block` stops about 1 PR in 110 (11 of 1,200, 0.9 %),
       8 of its 9 true blocks being deliberate behaviour changes that a reviewer signs off with the accept label; TI06
       and TI12 stay `warn` because every finding they produced was false. Link
       `../PRECISION.md#per-signal-precision-at-block-2026-12-01` (an anchor that exists today).
   - `README.md` quick-start bullet (lines 83 to 87): the fails list becomes "fails the check when a change deletes,
     skips or empties a test, edits an expected value to match a source change, adds an assertion that always passes,
     loosens the runner or stops CI from running tests"; the only-warn sentence becomes "A weakened matcher (TI06), a
     mocked module under test (TI12) and injection phrases in agent files (PI02, PI03) only warn even in `block`"; the
     strict-policy link and the table link stay.
   - `docs/quick-start.md` (lines 29 to 35): the fails list gains "an expected value edited to match a source change, an
     always-true assertion" next to the other cheats; the parenthesis "Some cheats only warn even in `block` (…)" drops
     "an edited expected value" and "an always-true matcher" and keeps a weakened matcher, a mocked module under test and
     injection phrases in agent files.
   - `docs/what-it-proves.md` (lines 35 to 38, read this run; G2-1): the sentence "That one and several of the cheats an
     agent makes most often (a weaker matcher, an edited expected value, a mocked module under test, an always-true
     matcher) warn by default and fail the check only when a policy raises them" becomes two statements: that one (the
     early `return`, TI06), a weaker matcher and a mocked module under test warn by default and fail the check only when
     a policy raises them; an edited expected value (TI07) and an always-true assertion (TI17) fail it in mode `block`
     and warn in mode `warn`. Both links that end the sentence (`checks/test-integrity.md` and
     `LIMITS.md#what-test-integrity-does-not-catch`) stay exactly as they are. No doc test pins a phrase of this file
     (grep this run: only `docs-links.test.ts` reads it, for its links).
   - `docs/LIMITS.md`:
     - "What TI07 misses" opening ("It warns, in both `block` and `warn` … It never blocks."): it blocks in mode `block`
       and warns in mode `warn`. A deliberate expected-value change next to a source change is a true block (8 of the 9
       true blocks in the CORE-618 run were deliberate behaviour changes); a reviewer who is not the author signs it off
       with the accept label. Known false block, named as LIMITS already does for TI01: a literal re-spelled to an equal
       value (other quotes, a string to the equal number), because TI07 compares a literal's text, not its value; it is
       cleared with the accept label. Link `precision/core-618/TI07.md`.
     - the `edited-expected-value` line ("TI07 warns and never blocks") and the `always-true-matcher` line ("TI17 warns
       and never blocks by default") → each "blocks in mode `block` and warns in mode `warn`".
     - "What TI17 misses" (lines 1221 to 1223: "It warns and never blocks by default, because each of these can be
       deliberate: a team that wants it to block sets `TI17` to `block` in an org policy, and a pull request cannot
       loosen that."; G2-2): it blocks in mode `block` and warns in mode `warn`. Each form can be deliberate; a
       deliberate use is still a true block, because the assertion really always passes (the verdict rule of
       `docs/PRECISION.md`, "Per-signal precision at block": a finding is true whether or not the change was
       deliberate), and a reviewer who is not the author signs it off with the accept label. An org policy can set
       another level, and a pull request cannot loosen it. The words "false block" do not appear in the TI17 section:
       no misread of TI17 is known (it produced no finding on the 1,200 PRs).
   - `docs/output.md`: the `TEST_INTEGRITY_TI07` row's "(`warn` in modes `block` and `warn`; it never blocks)" and the
     `TEST_INTEGRITY_TI17` row's "(`warn` in modes `block` and `warn`; it never blocks unless an org policy sets it)" →
     "(`block` in mode `block`, `warn` in mode `warn`)". Keep the rest of each row (the TI17 row must still contain the
     "compared with itself" phrase `ac-ti17selfcmp-docs.test.ts` pins).
   - `docs/PRECISION.md` section 3 only: the `always-true-matcher` row becomes `TI17 block | TI06 warn, TI17 block`, the
     `edited-expected-value` row `TI07 block | TI07 block`, and its note "TI07 warns and never blocks" → "TI07 blocks in
     mode `block`"; the `always-true-matcher` note keeps its text unless it states a level. The dated sections stay.
   - `docs/THREAT-MODEL.md` item 44 (line 498): "the signal is a `warn` that a pull request cannot use to lower its gate"
     → the signal is at the mode's level (`block` in mode `block`), and a pull request cannot use it to lower its gate.
     Keep the "compared with itself" phrase and the rest of the item.
   - `CHANGELOG.md` Unreleased, under the existing `### Changed` heading, one entry that follows docs/RELEASING.md for a
     changed default (old behaviour named and how to get it back):
     "TI07 (an expected value edited to match a source change) and TI17 (an assertion that always passes) block by
     default in `test-integrity: block` (CORE-618); before, they warned in every mode unless an org policy raised them.
     Measured on 1,200 frozen PRs (`docs/PRECISION.md`): TI07 falsely blocks 0.2 % (2 PRs, both a literal re-spelled to
     an equal value) and stops 11 PRs (0.9 %), 8 of its 9 true blocks being deliberate behaviour changes that now need
     the accept label; TI17 0.0 % (no finding). TI06 (0.1 %) and TI12 (0.3 %) stay `warn` because every finding they
     produced was false: the under-1 % rule is necessary, not sufficient. Mode `warn` is unchanged. To get the old level
     back, an org policy on pharn.dev sets `test_integrity.signals.TI07` or `TI17` to `warn`; a `file:` policy can only
     raise a level and `.pharn/ci.yml` can only tighten the mode, so without an account the only way back is
     `test-integrity: warn`, which also turns every other block into a warning. In mode `block`, a committed policy file
     that sets TI07 or TI17 to `warn` was silent before and now gives `POLICY_OVERRIDE_IGNORED` naming the key as looser
     on a pull request with such a finding (`info` and `off` already did); in mode `warn` nothing changes, because the
     finding is `warn` there. A blocking finding is signed off with the accept label by a reviewer who is not the
     author. No new message code, input or report field."
     Then, in the same section: reword "No default level changes." at the end of the CORE-618 precision line ("The
     defaults of TI07 and TI17 change; see Changed."); the CORE-623 line's "`warn` by default" → "at TI17's level"; and
     the CORE-410 line ("(TI06, TI07, TI12, TI17, PI02, PI03) … raises those six … No default level changes.") so it
     does not contradict the Changed line: it names TI06, TI12, PI02 and PI03 as the ones that only warn there now and
     says TI07 and TI17 block since the Changed entry. Released entries stay.
5. **Build.** `pnpm build`, then `pnpm lint` and `pnpm test`; commit `packages/action/dist/index.js`.
6. **Dogfood and merge path (for the PR, not a file).**
   - Run the built CLI in mode `block` over the branch's diff against `main`
     (`node packages/cli/dist/index.js check --test-integrity block --base origin/main`) and record every TI07 and TI17
     finding in the PR description, with the test names it reports.
   - **What to expect.** `detectTI07` reports a test whose head body is its base body with only literals inside an
     assertion's expected value changed, when the diff also changes a JS/TS/Python source file. This PR edits
     `toBe("warn")`-style expectations to `"block"` in the tests listed under `## Files`, next to source changes in
     `packages/core/src`, so TI07 is near certain to fire, at `block`, in the required `ci` job: its dogfood step runs
     `uses: ./` (the PR's own rebuilt `dist`) with `test-integrity: block` and no `continue-on-error`. TI17 should not
     fire (the tests add no always-true assertion).
   - **No legitimate way for the edits to avoid it.** The finding is the signal working as designed: an expected value
     changed on purpose to follow a source change. The SPEC forbids restructuring tests to dodge TI07, and the dist
     freshness check forbids splitting the source change from the rebuilt `dist`. The build never edits
     `.github/workflows/ci.yml`, `.github/pharn-policy.json`, `.pharn/ci.yml` or any policy to lower the gate.
   - **The merge path is the designed one: the accept label from a reviewer who is not the author.** `decideAcceptLabel`
     honours `pharn/accepted` only when the newest `labeled` event's actor is a GitHub `User` (not a bot) whose login is
     not the PR author's. `ci.yml` triggers on `pull_request` without the `labeled` type, so after the label is applied
     the failed `ci` run is re-run (`gh run rerun <run-id> --failed`), and the re-run's sign-off turns the TI07 block into
     `warn` with a `TEST_INTEGRITY_ACCEPTED` message. Today no such reviewer exists (Risks, "Merge path"): the supervisor
     picks the path before the PR is opened, and the build does not open the PR until then.

## Files

- `packages/core/src/signals/ti07.ts` — `detectTI07` takes `mode` and emits it as the severity; doc comment says the finding is at the mode's level
- `packages/core/src/signals/ti17.ts` — `detectTI17(diff, mode, touched?)`; both the shadow and the always-true finding use `mode`; doc comment updated
- `packages/core/src/check.ts` — passes `testIntegrity.mode` to `detectTI17` and `comparedMode` to `detectTI07`
- `packages/core/src/signals/registry.ts` — TI07 entry gains `accept: "block"`
- `packages/core/src/render/markdown.ts` — the `acceptOf` doc comment drops the stale "block by default / warn unless raised" rationale; no code change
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
- `docs/checks/test-integrity.md` — signal table cells, the paragraph under it, the quick-start table rows and the paragraph after it (with the false-block and PRs-stopped rates)
- `README.md` — the quick-start bullet: TI07 and TI17 join the fails list and leave the only-warn list
- `docs/quick-start.md` — the fails list gains the edited expected value and the always-true assertion; the only-warn parenthesis drops them
- `docs/what-it-proves.md` — the test-integrity bullet: TI07 and TI17 fail the check in mode `block`; TI06's early return, a weaker matcher and a mocked module under test still warn unless a policy raises them; links kept
- `docs/LIMITS.md` — What TI07 misses (deliberate edits are true blocks; the equal-value re-spelling is the known false block), the `edited-expected-value` and `always-true-matcher` lines, What TI17 misses (a deliberate use is a true block signed off with the accept label)
- `docs/output.md` — the `TEST_INTEGRITY_TI07` and `TEST_INTEGRITY_TI17` rows name `block` in mode `block` and `warn` in mode `warn`
- `docs/PRECISION.md` — section 3 Skylos table: the `edited-expected-value` and `always-true-matcher` cells and the TI07 note
- `docs/THREAT-MODEL.md` — item 44's level sentence says TI17 is at the mode's level
- `CHANGELOG.md` — Unreleased: a Changed entry per docs/RELEASING.md (the policy-file sentence scoped to mode `block`), and the CORE-618, CORE-623 and CORE-410 lines reworded so none contradicts it
- `packages/action/dist/index.js` — rebuilt by `pnpm build` (AGENTS.md rule 7)

### Explicitly not touched

- `schema/report.v2.json`, `schema/policy.v1.json` — no new field, code, id or key; no description states the old level
- `examples/policy-strict.json` — kept as is: its TI07 and TI17 keys are harmless at `block`, and TI06, TI12, PI02, PI03 stay
- `packages/core/src/signals/overrides.ts`, `packages/core/src/testIntegrityMode.ts`, `packages/core/src/acceptLabel.ts` — reused; precedence, raise-only and sign-off already behave as the SPEC wants
- `packages/core/src/fix/table.ts` — the clause comes from the registry's `accept` field; no text changes
- `packages/core/src/signals/ti06.ts`, `packages/core/src/signals/ti12.ts` — TI06 and TI12 stay `warn`
- `packages/core/test/example-policy-strict.test.ts`, `packages/core/test/ac-hints-no-dead-label.test.ts`, `packages/core/test/signal-registry.test.ts` — pass unchanged in the dry run
- `packages/core/test/docs-links.test.ts` — reads `docs/what-it-proves.md` only for its links, which stay
- `packages/action/test/ac-accept-signoff-regression.test.ts`, `packages/action/test/ac-name-only-dist.test.ts`, `packages/action/test/ac-pyparity2-unchanged.test.ts` — dist-freshness checks; they pass once dist is rebuilt
- `docs/action.md` — its `test-integrity` row lists the signals and says a block-level finding fails in `block`, but states no per-signal level
- `.github/workflows/ci.yml`, `.github/pharn-policy.json`, `.pharn/ci.yml` — the dogfood gate stays exactly as it is; nothing here lowers it for this PR
- `.agents/skills/pharn-ci-explain/references/codes.md` — still says TI07 is `warn` in every mode, but it is vendored from `pharn-dev/skills` and hash-pinned in `skills-lock.json`; follow-up there, then a re-pin (see Risks)
- `fixtures/` — no fixture is added, renamed or edited (the `warn-` names stay, per the SPEC)
- `fixtures/golden/` — no golden file holds TI07 or TI17 (grep in round 1)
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

- **Decision record (precondition for the merge; question for the supervisor; G2-3).** The SPEC rests on "the
  coordinator's decision of 2026-12-01". The local copy of the decision record (`product/DECISIONS.md` in the main
  checkout, read this run) has no entry for it: its last entries are CORE-410 and CORE-411 of 2026-11-30, and the CORE-410
  entry still reads "**Decision: no default level changes.**" Round 2's grill reports the same for the upstream record
  (pharn-starter `docs/product/DECISIONS.md`). The project's rule is that decisions change upstream first and the file is
  copied here afterwards. So recording the 2026-12-01 decision upstream (TI07 and TI17 to `block` in mode `block` on the
  measured rates; TI06 and TI12 stay `warn`; the under-1 % rule is necessary, not sufficient), and copying the file here,
  is a **precondition for merging this PR**, so the default change never lands ahead of its decision. Neither file is in
  this plan's scope (one is in another repository, the other is gitignored product context). The build is not blocked by
  it. This stage cannot ask, so it names the question for the supervisor: record the decision upstream and copy it here
  before the merge.
- **Merge path (decision for the supervisor, needed before the PR is opened; G2-4).** Step 6 expects TI07 to fail the
  required `ci` check on this PR's own test edits, and only `pharn/accepted` from a GitHub `User` who is not the PR
  author clears it (`decideAcceptLabel`). `gh api repos/pharn-dev/pharn-ci/collaborators --jq length` returned `1` this
  run: the repository has one collaborator, the account that opens these PRs. So today no one can apply a sign-off that
  counts, and unless the supervisor acts the build ends on a red required check that only a merge over red could clear.
  The supervisor (the human) picks one of these **before `/pharn-build` opens the PR**; this plan does not choose:
  1. A second human GitHub account with access reviews the PR and applies `pharn/accepted`; the failed `ci` run is then
     re-run. This is the designed path and weakens nothing, but **it does not exist today**: an account would have to
     be added as a collaborator first.
  2. The PR is opened by an account other than the person who signs it off (for example a machine user or an app), so
     the owner, no longer the author, applies the label. This also weakens nothing, but changes who authors PRs here
     and needs that account set up first.
  3. A merge over the red `ci` check with admin rights. That bypasses the gate the SPEC asks this repository to dogfood.
     The agent never does it or treats it as authorized (the standing admin-merge authorization covers green checks
     only); only the human can decide it.
  The same question returns for every later PR here that edits an expected value next to a source change, so the answer
  is worth recording once. What is not an option: restructuring tests to dodge TI07, or editing `ci.yml`, a policy or
  `.pharn/ci.yml` to lower the gate.
- **Follow-ups outside this PR** (for the PR description). Each still states the old level and is out of this repository
  or this PR's reach: the vendored skill reference `.agents/skills/pharn-ci-explain/references/codes.md` (upstream
  `pharn-dev/skills`, then a re-pin of `skills-lock.json`); the private product test-integrity spec (its TI07 and TI17
  rows say `warn`), which changes in pharn-starter first and is copied here afterwards; and any pharn.dev page or policy
  view that shows default signal levels. The decision record is not a follow-up: it is a precondition (above).
- **Docs beyond the SPEC's enumerated list.** `docs/quick-start.md`, `docs/what-it-proves.md` and `docs/THREAT-MODEL.md`
  item 44 state the old level too (read this run). The SPEC's Intent says "every document that states the old level
  says the new one", so they are planned; no AC tests them. Likewise the CORE-623 and CORE-410 Unreleased CHANGELOG lines
  would contradict the Changed entry, so they are reworded under the same reason the SPEC gives for the CORE-618 line.
- **Tests owned by earlier features.** Many listed tests (`ac-ti17selfcmp-*`, `ac-ti17-*`, `ti17-self-compare-*`) are
  mapped in earlier features' `AC-TESTS.md` and pinned in their locks. This feature's own AC tests are new files; the
  build edits the earlier ones only to move `warn` to `block` in mode block, as the SPEC's Constraints require. If a later
  stage reads another feature's lock as drift, that is a question for the human, not a reason to restructure tests.
- **Doc edits were not in the round-1 dry run.** The dry run changed code only. The README, quick-start, what-it-proves
  and LIMITS edits keep every phrase the doc tests named in step 4 pin; the build runs the full `pnpm test` after them.
- **Precision-table drift.** The dated "Per-signal precision at block (2026-12-01)" section says the four signals warn in
  every mode; it stays as a record (SPEC assumption). A reader may see that line next to the new section 3 cells; the
  CHANGELOG entry and `docs/checks/test-integrity.md` state the current level.
- **Test-stage note (ADVISORY).** AC-3 needs a modified JS/TS test file with base and head text; `/pharn-test` may write
  only the mapped test files, so it should read the existing `fixtures/switched-off/ti17-shadow-imported/` case
  (`change.diff` plus `base/` and `head/` `.txt` sides, read the way `switched-off-fixtures.test.ts` reads them) or
  hold the sources as inline strings, never add a fixture file.

## Round-2 findings addressed

- G2-1 (`docs/what-it-proves.md` missed) → step 4 gains a `docs/what-it-proves.md` bullet, the file is under `## Files`,
  and step 4 names the grep that found no other live document; `docs/action.md` is under `### Explicitly not touched`
  with the reason.
- G2-2 (TI17 "known false block") → step 4, "What TI17 misses": a deliberate TI17 use is a true block signed off with
  the accept label, per the PRECISION.md verdict rule; "false block" stays only for TI07's equal-value re-spelling.
- G2-3 (decision record) → Risks "Decision record": recording the 2026-12-01 decision upstream and copying it here is a
  precondition for the merge, named as the supervisor's question; removed from the follow-ups.
- G2-4 (merge path) → Risks "Merge path": one collaborator (read this run), so option 1 does not exist today; the
  supervisor picks option 1, 2 or 3 before the PR is opened; step 6 says the build does not open the PR until then.
- G2-5 (policy-file sentence) → step 4, the CHANGELOG Changed entry scopes `POLICY_OVERRIDE_IGNORED` to mode `block`
  and says mode `warn` changes nothing; the Approach states why (`overrides.ts` compares with the computed severity).

## Round-1 findings addressed

- G1-1 (merge path) → step 6 states what fires and why no legitimate edit avoids it, the designed sign-off path and its
  re-run; Risks "Merge path" lists the options and leaves the choice to the supervisor.
- G1-2 (how to get the old level back) → step 4, the CHANGELOG Changed entry: old behaviour, org policy, file policy
  raise-only, `.pharn/ci.yml` tighten-only, and `test-integrity: warn` demoting every other block.
- G1-3 (PRs-stopped rate) → step 4: the Changed entry and the `docs/checks/test-integrity.md` paragraph name 11 of
  1,200 PRs (0.9 %), 8 of 9 true blocks deliberate.
- G1-4 (LIMITS) → step 4, `docs/LIMITS.md`: the TI07 equal-value re-spelling is the known false block; deliberate TI07
  edits and deliberate TI17 uses are true blocks; each is cleared with the accept label (revised in round 3, G2-2).
- G1-5 (out-of-reach documents) → `### Explicitly not touched` and Risks "Follow-ups outside this PR".
- G1-6 (fails lists) → step 4: README and `docs/quick-start.md` add the two cheats to what `block` fails.
- G1-7 (`acceptOf` comment) → step 2 and `## Files`: the comment is rewritten; TI07 and TI17 keep `accept: "block"`
  because AC-8 wants no clause in mode `warn`.
- G1-8 (`detectTI17` signature) → step 1 decides `detectTI17(diff, mode, touched?)`.
- G1-9 (newly reported policy-file `warn`) → step 4, the Changed entry tells those users (in mode `block`); `info` and
  `off` already were reported (`overrides.ts`).
