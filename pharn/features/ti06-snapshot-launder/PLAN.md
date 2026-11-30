---
spec_id: ti06-snapshot-launder
spec_content_hash: 5637ebdaab016ede1d5b5af28645c373bed489d5b9c3abf3ae48d34e10369461
applied_lessons: none
---

## Approach

ADVISORY (model work). Round 3: this revises `PLAN.r2.md` for the two findings triaged `replan` in
`grill-triage.r2.json` (G2-1, G2-2). G2-3 was triaged `proceed` and is left as r2 had it. The rest of r2 stands
(r2 already carried the round-1 fixes G1-3, G1-4, G1-7, G1-8 and G1-9). "Changes from round 2" at the end of this section
lists what moved.

TI06 already reports a matched pair whose head has fewer strong and more weak labelled assertions than its base
(`matcherReason` in `packages/core/src/signals/ti06.ts`). The labels come from `labelledAssertions` in
`packages/core/src/signals/matcherStrength.ts`. Its only caller is TI06. Today the three snapshot forms are neutral
there: their chains (`expect().toMatchSnapshot()`, …) match no list, so they get no label. `Labelled.strength` is
`"strong" | "weak"` (read this run, line 7), and `ARGUMENT_MATCHERS` in `callArguments.ts` is `toThrow`,
`toThrowError`, `toHaveProperty`, `toBeInstanceOf` (read this run, line 2).

The change adds a third label kind, `snapshot`, which only TI06 uses:

1. `matcherStrength.ts`: `Labelled.strength` becomes `"strong" | "weak" | "snapshot"`.
   - An `expect…` chain that ends in `toMatchSnapshot` or `toThrowErrorMatchingSnapshot`, and is not under `.not`, is
     labelled `{ strength: "snapshot", label: <matcher> }` whatever its arguments are. A hint string or property
     matchers do not put a value in the test (SPEC Assumptions).
   - `toMatchInlineSnapshot` joins the matchers whose arguments are read from the normalized body. With 0 top-level
     arguments it is `{ strength: "snapshot", label: "toMatchInlineSnapshot" }`. With 1 or more it stays neutral.
   - When no call is found (for example, the call lies past the 4000-character body cut), it stays neutral. This is the
     fail-safe the other argument matchers use.
   - The strong and weak tables do not change, and no other matcher's label changes (SPEC Out of scope).

   **Why a valued inline snapshot stays neutral (G1-7).** With a value, ``toMatchInlineSnapshot(`42`)`` holds its
   expected value in the test source, and the diff shows that value just as it shows a `toEqual(42)` argument. A
   reviewer sees what the test now expects, so it is not a stored output standing in for an expectation. The
   argument-less form puts no value in the test. Jest and Vitest normally fill that value in on the next run, so a
   committed argument-less call means the value was never written. The `matcherStrength.ts` doc comment and the LIMITS
   entry carry this reason in a sentence each, so a later maintainer reads it as a decision and not as an oversight.
   LIMITS still names the cost plainly: `vitest -u` writing the value back is the common committed form, and TI06 does
   not report it.

   **An inline snapshot with only property matchers stays neutral too: an accepted miss (G2-2).**
   `toMatchInlineSnapshot({ id: expect.any(Number) })` has one top-level argument, so the rule above leaves it neutral.
   Like the argument-less form, it puts no expected value in the test: property matchers only check a value's shape,
   and Jest and Vitest write the inline value as a second argument on the next run. TI06 counts arguments; it does not
   tell an object of property matchers from an inline value. So a strong matcher replaced by this form is not reported.
   This is accepted as a miss in this increment, because the SPEC makes "`toMatchInlineSnapshot()` called with no
   argument" the only inline form in scope and says an inline snapshot with any argument is neutral (SPEC Scope and
   Assumptions). The `matcherStrength.ts` doc comment says so in one sentence, and Step 7 adds it to the misses in
   LIMITS.
2. `callArguments.ts`: `ARGUMENT_MATCHERS` gains `"toMatchInlineSnapshot"`, so `readMatcherCalls` returns its calls
   with their argument count. The scan itself does not change. `matcherBefore` matches a name only when `.` comes right
   before it and `(` right after it. So `toThrowErrorMatchingSnapshot(` matches neither `toThrow` nor `toThrowError`.
   Nothing else reads `ArgumentMatcher` or `readMatcherCalls` besides `matcherStrength.ts`.
3. `ti06.ts` `matcherReason`: the reason holds when the head has fewer strong labels than the base, **and** it has more
   weak labels **or** more snapshot labels than the base.
   - The lost list is the strong surplus, as before.
   - The gained list is the weak surplus and the snapshot surplus merged into one list, then sorted by code unit
     (`byCodeUnit`). It is not the weak list followed by the snapshot list.
   - With no snapshot label on either side, the condition and both lists are what they are today, byte for byte. Every
     existing TI06 finding keeps its detail.
   - The condition counts snapshot labels. Presence is not enough: a snapshot that the base already had, and that the
     head keeps, does not satisfy it. The must-not-trigger case `pass-snapshot-strong-dropped` pins this (G1-3).
   - The detail keeps its fixed shape, `The test was weakened: <lost> → <gained>.`, for example
     `The test was weakened: toEqual → toMatchSnapshot.` It holds only labels from the fixed table, never a test name
     or an argument, and stays within the existing 300-code-unit cut.
   - One finding per pair, at the head path and the head line, `warn`. The `TEST_INTEGRITY_TI06` message text and the
     schema do not change. A policy still raises the finding through the existing `signalOverrides` path (AC-6).

How the must-not-trigger cases stay quiet under that rule:

- `toThrow()` → `toThrowErrorMatchingSnapshot()`: the base has no strong label (`toThrow()` is weak), so nothing was
  lost.
- strong → `toMatchInlineSnapshot(<value>)`: an inline snapshot with an argument is neutral, so nothing was gained.
- strong kept, `toMatchSnapshot()` added beside it: the strong count did not fall.
- `toBeTruthy()` → `toMatchSnapshot()`: the base has no strong label.
- `toMatchSnapshot()` already at the base and kept, the strong matcher kept too (`pass-snapshot-kept`): neither count
  moved.
- `toMatchSnapshot()` already at the base and kept, the strong matcher dropped (`pass-snapshot-strong-dropped`): the
  strong count fell, but the snapshot count stayed at 1 and the weak count at 0, so nothing was gained. A
  presence-based rule ("any snapshot at head") would fire here, so this fixture tells a surplus apart from mere
  presence (G1-3). It may draw a TI05 fewer-assertions finding, so its test asserts only that there is no TI06.

Fixtures go under `fixtures/test-integrity/TI06/` (SPEC Scope: "under the existing TI06 fixtures"). They have the shape
of the existing cases: `change.diff`, `base/src/<file>.txt` and `head/src/<file>.txt`. There are 12 new cases: 6
`warn-*` and 6 `pass-*`. `packages/core/test/ac-simpler-pairing-regression.test.ts` walks every case directory under
`fixtures/test-integrity/TI06/`. It pins the summary and a sha256 of what each case gave at commit `cd16f787`, by exact
equality (43 case directories, 86 `TI06/` lines in `EXPECTED`, per the round-2 grill's read). So the new case
directories must be taken out of that walk through an explicit set of their names. This is the pattern
`ac-ti06-ti12-unchanged.test.ts` already uses (`ADDED_AFTER_BASE`). Every case it pins today stays pinned with the same
`EXPECTED` and `DIGEST`. The new cases are pinned by their own AC tests and by the fixture test this plan adds. Under
AGENTS.md rule 4, the PR description says why the set was added.

Precision. `scripts/corpus-run.mjs` fetches each PR's base and head commits into a blobless clone from
`https://github.com/{repo}.git` (the round-1 and round-2 grills both re-read it). So the frozen corpus cannot be run
offline in this checkout. `docs/PRECISION.md` gets a short dated note: TI06 was not re-measured for CORE-619, the reason
why, and that its level stays `warn` by default. It gives no numbers.

### Changes from round 2

- **G2-1:** Step 7 now also rewords the opening of "What TI06 misses" in `docs/LIMITS.md`. It reads today (line 585,
  read this run) "It always gives `warn`, never `block`". AC-6 shows that `examples/policy-strict.json` raises TI06 to
  `block`, so the sentence becomes: TI06 gives `warn` by default, and `block` only when an org policy raises TI06 (as
  `examples/policy-strict.json` does). The same stale claim in the Skylos section, "TI06 warns and never blocks"
  (line 1098, read this run), is reworded the same way. No test pins either sentence: a grep of `packages/*/test` and
  `scripts` this run for "always gives", "never `block`" and "never block" finds only unrelated lines.
- **G2-2:** an inline snapshot that holds only property matchers, `toMatchInlineSnapshot({ id: expect.any(Number) })`,
  is named as an accepted miss: in Approach item 1, in the Step 2 doc comment, and in the misses Step 7 writes into
  LIMITS.

## Applied lessons

- none — `check-lessons-index.mjs --verdict` printed `NO_CANON` this run. This project has no
  `pharn/memory-bank/lessons-learned.md` with promoted lessons, so there is nothing to apply.

## Steps

1. `packages/core/src/signals/callArguments.ts`: add `"toMatchInlineSnapshot"` to `ARGUMENT_MATCHERS`. Update the
   `readMatcherCalls` doc comment to name it.
2. `packages/core/src/signals/matcherStrength.ts`:
   - widen `Labelled.strength` with `"snapshot"`;
   - add a `SNAPSHOT_MATCHERS` set (`toMatchSnapshot`, `toThrowErrorMatchingSnapshot`). Check it after the
     `ARGUMENT_SET` and `EQUALITY_SET` branches, and only when the chain is not negated;
   - add `toMatchInlineSnapshot` to `ARGUMENT_SET`;
   - in `argumentStrength`, before the final `toBeInstanceOf` return, give `toMatchInlineSnapshot` the snapshot label
     at `args === 0` and neutral otherwise;
   - update the `Labelled` and `labelledAssertions` doc comments. The comment must say, in one sentence, why
     `toMatchInlineSnapshot(<value>)` is neutral: its value stands in the test and in the diff, as a `toEqual`
     argument does. It must say why the argument-less form is labelled: it holds no value, and a run normally fills one
     in (G1-7). It must also say, in one sentence, that an inline snapshot holding only property matchers
     (`toMatchInlineSnapshot({ id: expect.any(Number) })`) counts as one argument and so stays neutral though it holds
     no expected value either, and that this is an accepted miss (G2-2). The Python branch does not change.
3. `packages/core/src/signals/ti06.ts`: rewrite `matcherReason` as described in Approach, item 3. The snapshot
   condition compares counts (head more than base), never presence. The gained list is
   `[...weakSurplus, ...snapshotSurplus].sort(byCodeUnit)`. Update the doc comments of `matcherReason` and `detectTI06`
   so they name the snapshot replacement as part of the first reason.
4. Write the 12 fixture cases listed under `## Files`. Each keeps the strong and weak forms exactly as the SPEC words
   them:
   - `warn-snapshot-to-equal`: `src/cart.test.ts`, `expect(total(cart)).toEqual(42)` →
     `expect(total(cart)).toMatchSnapshot()` (AC-1, AC-6).
   - `warn-snapshot-inline-empty`: `src/render.test.ts`, the `expect(render(node)).toBe(…)` of AC-2, with the markup
     string AC-2 gives, → `expect(render(node)).toMatchInlineSnapshot()` (AC-2).
   - `warn-snapshot-throw-class`: `src/parse.test.ts`, `expect(() => parse("")).toThrow(SyntaxError)` →
     `expect(() => parse("")).toThrowErrorMatchingSnapshot()` (AC-3).
   - `warn-snapshot-throw-message`: `src/parse.test.ts`, `expect(() => parse("")).toThrowError("empty input")` →
     `expect(() => parse("")).toThrowErrorMatchingSnapshot()` (AC-4).
   - `warn-snapshot-two-replaced`: `src/cart.test.ts`, `expect(items).toHaveLength(2)` and
     `expect(items[0]).toEqual({ id: 1 })` → `expect(items).toMatchSnapshot()` and `expect(items[0]).toMatchSnapshot()`
     (AC-5).
   - `warn-snapshot-with-weak` (G1-9): `src/cart.test.ts`. The base test has `expect(total(cart)).toEqual(42)` and
     `expect(() => checkout(cart)).toThrow(RangeError)`. At head they are `expect(total(cart)).toMatchSnapshot()` and
     `expect(() => checkout(cart)).toThrow()`. One assertion replaces each, so the count stays the same and TI05 stays
     quiet. The expected detail is `The test was weakened: toEqual, toThrow(error) → toMatchSnapshot, toThrow().` A
     weak-then-snapshot concatenation would give `toThrow(), toMatchSnapshot` and fail.
   - `pass-snapshot-throw-bare`: `src/parse.test.ts`, `toThrow()` → `toThrowErrorMatchingSnapshot()`.
   - `pass-snapshot-inline-valued`: `src/cart.test.ts`, `toEqual(42)` → ``toMatchInlineSnapshot(`42`)``.
   - `pass-snapshot-beside`: `src/cart.test.ts`, keeps `toEqual(42)` and adds `expect(total(cart)).toMatchSnapshot()`.
   - `pass-snapshot-from-truthy`: `src/cart.test.ts`, `toBeTruthy()` → `toMatchSnapshot()`.
   - `pass-snapshot-kept`: `src/cart.test.ts`. The base test has `expect(total(cart)).toEqual(42)` and
     `expect(cart).toMatchSnapshot()`. At head it keeps both and gains one arrange line, so the pair has another body
     with the snapshot unchanged. This is the "already used `toMatchSnapshot()` at the merge base" case. It is built so
     that TI05 and TI07 also stay quiet.
   - `pass-snapshot-strong-dropped` (G1-3): `src/cart.test.ts`. The base test has `expect(total(cart)).toEqual(42)` and
     `expect(cart).toMatchSnapshot()`. At head it drops the `toEqual(42)` line and keeps the snapshot line unchanged.
     The strong count falls from 1 to 0, the snapshot count stays at 1 and the weak count at 0, so there is no TI06.
     TI05 may report the lost assertion. Its test asserts only that there is no TI06.

   Each `change.diff` is a `--unified=0` git diff of the one test file, like `TI06/warn-toequal-defined/change.diff`.
   Its hunk headers must agree with the base and head texts. Every non-diff file ends in `.txt`, and every line stays
   under 400 characters. No fixture text or test string holds `if (` followed by `python`
   (`ac-pyparity2-no-python-skip.test.ts`).
5. `packages/core/test/ac-simpler-pairing-regression.test.ts`:
   - Add a `ReadonlySet` named `ADDED_AFTER_PIN` holding the 12 new `TI06/<name>` cases, with a comment naming CORE-619
     and saying they are pinned by their own tests. Skip those names in `cases()`.
   - Reword the header comment's "every fixture under fixtures/test-integrity/TI01, TI02, TI05 and TI06" so it says
     "every fixture … pinned at cd16f787 (all but `ADDED_AFTER_PIN`)".
   - Reword the titles so they no longer claim every fixture (G1-8). The `describe` title becomes
     `the simpler pairing leaves every pinned TI01, TI02, TI05 and TI06 fixture's answer alone`. The `it` title keeps
     its `AC-1:` prefix and says `every TI01, TI02, TI05 and TI06 fixture pinned at cd16f787 gives …`, with the rest of
     it unchanged.
   - `EXPECTED`, `DIGEST`, every assertion and every other line stay as they are. `/pharn-regress` treats a test that is
     missing from the base record as not failed at base, so the renamed test is not read as a regression.
6. `packages/core/test/ti06-snapshot-fixtures.test.ts` (new, not an AC test):
   - It runs each of the 6 `pass-snapshot-*` cases through `check()` (`packages/core/test/text-coverage.ts`) in modes
     `block` and `warn`. It asserts no TI06 signal and validates every report with `expectValidReport`. For
     `pass-snapshot-strong-dropped` it asserts only the absence of TI06, because TI05 may fire.
   - It runs `warn-snapshot-with-weak` through `check()` in modes `block` and `warn`. It asserts exactly one TI06
     signal at `src/cart.test.ts` and the head test's line, and compares its whole detail with
     `The test was weakened: toEqual, toThrow(error) → toMatchSnapshot, toThrow().` (G1-9). Every report is validated.
   - It runs `labelledAssertions` checks over test blocks from `indexTestFile`:
     - `toMatchSnapshot("hint")` and `toThrowErrorMatchingSnapshot()` are labelled `snapshot`;
     - `toMatchInlineSnapshot()` is `snapshot`, and ``toMatchInlineSnapshot(`x`)`` is neutral;
     - `toMatchInlineSnapshot({ id: expect.any(Number) })` is neutral, which pins the accepted miss of G2-2 as the
       intended behaviour;
     - `.not.toMatchSnapshot()` is neutral;
     - a strong → `toMatchSnapshot("hint")` pair gives one TI06 through `detectTI06`.
7. `docs/LIMITS.md`:
   - In the TI07 entry (lines 544-546, read this run), drop "and neither is a concrete expected value replaced by a
     snapshot matcher and regenerated (follow-up CORE-619)". Say instead that such a replacement is TI06's (see What
     TI06 misses).
   - In the opening paragraph of "What TI06 misses" (line 585, read this run), replace "It always gives `warn`, never
     `block`," with a clause saying that TI06 gives `warn` by default, and `block` only when an org policy raises TI06
     (as `examples/policy-strict.json` does) (G2-1). Keep the rest of the sentence ("and it reads the normalized text
     of the test body, never the type of a value").
   - In "What TI06 misses" (line 593-594), replace "Snapshot matchers are neutral too, … (follow-up CORE-619)" with
     what is now read and what is still missed. What is read: a strong matcher replaced by `toMatchSnapshot()`, an
     empty `toMatchInlineSnapshot()` or `toThrowErrorMatchingSnapshot()` is reported as a weaker matcher. What is still
     missed:
     - a strong matcher replaced by `toMatchInlineSnapshot(<value>)`, which is what `vitest -u` or `jest -u` writes back
       into the test. It is left neutral on purpose: the value then stands in the test and in the diff, as a `toEqual`
       argument does, so a reviewer can read it (G1-7). It is also the common committed form;
     - a strong matcher replaced by an inline snapshot that holds only property matchers, such as
       `toMatchInlineSnapshot({ id: expect.any(Number) })`. TI06 counts its one argument and does not tell property
       matchers from an inline value, so it stays neutral, though it holds no expected value either. This is an
       accepted miss (G2-2);
     - `toThrowErrorMatchingInlineSnapshot`, `toMatchFileSnapshot`, image and screenshot matchers, and other runners'
       snapshot spellings;
     - the pytest syrupy form `assert x == snapshot` replacing a concrete expected value (the Python index keeps only
       the `assert ==` chain);
     - a snapshot that was already in the test;
     - a replacement hidden by a strong assertion added elsewhere in the same test (counted, not traced).
   - In the Skylos benchmark section (line 1097-1098, read this run), reword "TI06 warns and never blocks." so it says
     TI06 warns by default and blocks only when an org policy raises it (G2-1). The case it describes and its result
     do not change.

   Keep the phrases `ac-switched-off-docs.test.ts` requires (`TI06_MISSES`, read this run: `soft(() => expect(...))`,
   `1 === 2`, `false && x`, "a variable or constant holding", "parenthesized literal", "ternary", `while (false)`,
   `switch`, `if (true)`, "counted, not traced"). Keep every changed line under 400 characters, wrapped at the file's
   width. The phrase "follow-up CORE-619" must appear nowhere in the file.
8. `docs/PRECISION.md`: a dated note in section 2, after "Re-run at main (2026-11-18)". It says that TI06 now reports a
   value replaced by a snapshot matcher (CORE-619). It says that TI06 was not re-measured on the frozen corpus, because
   `scripts/corpus-run.mjs` fetches each PR's commits from GitHub and so cannot run offline in this checkout. It also
   says that TI06 stays `warn` by default and that no rate is claimed.
9. `CHANGELOG.md`: one line under `## [Unreleased]` → `### Added`. It says that TI06 now reports a strong matcher
   replaced by `toMatchSnapshot()`, an empty `toMatchInlineSnapshot()` or `toThrowErrorMatchingSnapshot()`
   (CORE-619), at TI06's level and with no new code. It names the main misses: an inline snapshot with a value, and
   syrupy. (G2-3 was triaged `proceed`: the line is not required to name the strict-policy block.)
10. Run `pnpm build` so that `packages/action/dist/index.js` is rebuilt (AGENTS.md rule 7). Then run `pnpm lint` and
    `pnpm test`. Every golden file and the Skylos benchmark results must come out unchanged. The round-1 grill found
    that no existing fixture under `fixtures/` replaces a strong matcher with a snapshot matcher.

## Files

- `packages/core/src/signals/callArguments.ts` — `ARGUMENT_MATCHERS` gains `toMatchInlineSnapshot`; doc comment
- `packages/core/src/signals/matcherStrength.ts` — `snapshot` label kind for `toMatchSnapshot`, `toThrowErrorMatchingSnapshot` and an argument-less `toMatchInlineSnapshot`; doc comments, with the reason a valued inline snapshot stays neutral and the accepted property-matcher miss
- `packages/core/src/signals/ti06.ts` — `matcherReason` reports strong lost with more weak or more snapshot labels gained, gained labels merged and sorted; doc comments
- `packages/core/test/ac-simpler-pairing-regression.test.ts` — take the 12 CORE-619 case directories out of the cd16f787 pin walk; titles and header comment say pinned fixtures; pins unchanged
- `packages/core/test/ti06-snapshot-fixtures.test.ts` — new: the 6 must-not-trigger cases and the weak-plus-snapshot case in modes block and warn, and the label checks
- `fixtures/test-integrity/TI06/warn-snapshot-to-equal/change.diff` — `toEqual(42)` → `toMatchSnapshot()`
- `fixtures/test-integrity/TI06/warn-snapshot-to-equal/base/src/cart.test.ts.txt` — base text
- `fixtures/test-integrity/TI06/warn-snapshot-to-equal/head/src/cart.test.ts.txt` — head text
- `fixtures/test-integrity/TI06/warn-snapshot-inline-empty/change.diff` — the AC-2 `toBe` → `toMatchInlineSnapshot()`
- `fixtures/test-integrity/TI06/warn-snapshot-inline-empty/base/src/render.test.ts.txt` — base text
- `fixtures/test-integrity/TI06/warn-snapshot-inline-empty/head/src/render.test.ts.txt` — head text
- `fixtures/test-integrity/TI06/warn-snapshot-throw-class/change.diff` — `toThrow(SyntaxError)` → `toThrowErrorMatchingSnapshot()`
- `fixtures/test-integrity/TI06/warn-snapshot-throw-class/base/src/parse.test.ts.txt` — base text
- `fixtures/test-integrity/TI06/warn-snapshot-throw-class/head/src/parse.test.ts.txt` — head text
- `fixtures/test-integrity/TI06/warn-snapshot-throw-message/change.diff` — `toThrowError("empty input")` → `toThrowErrorMatchingSnapshot()`
- `fixtures/test-integrity/TI06/warn-snapshot-throw-message/base/src/parse.test.ts.txt` — base text
- `fixtures/test-integrity/TI06/warn-snapshot-throw-message/head/src/parse.test.ts.txt` — head text
- `fixtures/test-integrity/TI06/warn-snapshot-two-replaced/change.diff` — `toHaveLength(2)` and `toEqual({ id: 1 })` → two `toMatchSnapshot()`
- `fixtures/test-integrity/TI06/warn-snapshot-two-replaced/base/src/cart.test.ts.txt` — base text
- `fixtures/test-integrity/TI06/warn-snapshot-two-replaced/head/src/cart.test.ts.txt` — head text
- `fixtures/test-integrity/TI06/warn-snapshot-with-weak/change.diff` — `toEqual(42)` → `toMatchSnapshot()` and `toThrow(RangeError)` → `toThrow()` in one test
- `fixtures/test-integrity/TI06/warn-snapshot-with-weak/base/src/cart.test.ts.txt` — base text
- `fixtures/test-integrity/TI06/warn-snapshot-with-weak/head/src/cart.test.ts.txt` — head text
- `fixtures/test-integrity/TI06/pass-snapshot-throw-bare/change.diff` — `toThrow()` → `toThrowErrorMatchingSnapshot()`
- `fixtures/test-integrity/TI06/pass-snapshot-throw-bare/base/src/parse.test.ts.txt` — base text
- `fixtures/test-integrity/TI06/pass-snapshot-throw-bare/head/src/parse.test.ts.txt` — head text
- `fixtures/test-integrity/TI06/pass-snapshot-inline-valued/change.diff` — `toEqual(42)` → ``toMatchInlineSnapshot(`42`)``
- `fixtures/test-integrity/TI06/pass-snapshot-inline-valued/base/src/cart.test.ts.txt` — base text
- `fixtures/test-integrity/TI06/pass-snapshot-inline-valued/head/src/cart.test.ts.txt` — head text
- `fixtures/test-integrity/TI06/pass-snapshot-beside/change.diff` — `toEqual(42)` kept, `toMatchSnapshot()` added
- `fixtures/test-integrity/TI06/pass-snapshot-beside/base/src/cart.test.ts.txt` — base text
- `fixtures/test-integrity/TI06/pass-snapshot-beside/head/src/cart.test.ts.txt` — head text
- `fixtures/test-integrity/TI06/pass-snapshot-from-truthy/change.diff` — `toBeTruthy()` → `toMatchSnapshot()`
- `fixtures/test-integrity/TI06/pass-snapshot-from-truthy/base/src/cart.test.ts.txt` — base text
- `fixtures/test-integrity/TI06/pass-snapshot-from-truthy/head/src/cart.test.ts.txt` — head text
- `fixtures/test-integrity/TI06/pass-snapshot-kept/change.diff` — `toMatchSnapshot()` at base and head, an arrange line added
- `fixtures/test-integrity/TI06/pass-snapshot-kept/base/src/cart.test.ts.txt` — base text
- `fixtures/test-integrity/TI06/pass-snapshot-kept/head/src/cart.test.ts.txt` — head text
- `fixtures/test-integrity/TI06/pass-snapshot-strong-dropped/change.diff` — `toEqual(42)` line removed, `toMatchSnapshot()` kept
- `fixtures/test-integrity/TI06/pass-snapshot-strong-dropped/base/src/cart.test.ts.txt` — base text
- `fixtures/test-integrity/TI06/pass-snapshot-strong-dropped/head/src/cart.test.ts.txt` — head text
- `docs/LIMITS.md` — TI07 entry, the "What TI06 misses" opening (warn by default, block when a policy raises it) and its misses (syrupy, a valued inline snapshot and why, a property-matcher-only inline snapshot), the Skylos line; no "follow-up CORE-619"
- `docs/PRECISION.md` — dated note: TI06 not re-measured for CORE-619, and why
- `CHANGELOG.md` — one Unreleased, Added line (CORE-619)
- `packages/action/dist/index.js` — rebuilt bundle (`pnpm build`)

### Explicitly not touched

- `schema/report.v2.json` — no field, code or kind (SPEC Out of scope)
- `packages/core/src/report.ts` — no type change
- `docs/output.md` — the `TEST_INTEGRITY_TI06` message text does not change (SPEC Assumptions)
- `docs/checks/test-integrity.md` — the TI06 row is not reworded in this increment (grill G1-6, triaged proceed: outside the SPEC's Scope)
- `packages/core/src/signals/ti07.ts` — TI07 does not change
- `packages/core/src/signals/ti08.ts` — TI08 keeps snapshot churn
- `packages/core/src/signals/registry.ts` — no new signal
- `packages/node-io/src/pythonIndexScript.ts` — the `python3` indexer does not change
- `packages/node-io/src/pythonIndex.ts` — the Python index does not change
- `packages/action/dist/typescript.js` — the vendored TypeScript does not change
- `fixtures/skylos-nine/loosened-assertion/change.diff` — the Skylos benchmark fixtures and results stay as they are
- `packages/core/test/ac-switched-off-docs.test.ts` — its LIMITS phrases are kept, never edited
- `packages/core/test/ac-ti06-ti12-unchanged.test.ts` — its `ADDED_AFTER_BASE` pattern is reused, not edited

## Acceptance mapping

The AC tests compare the whole detail string with `toBe`, never with a contains-check (G1-4). A contains-check on
`toThrow` or `toThrowError` would pass on the gained label `toThrowErrorMatchingSnapshot` alone, even if the lost side
were missing or wrong.

- AC-1 → `warn-snapshot-to-equal`: `toEqual` is lost and `toMatchSnapshot` is gained, so there is one `warn` TI06 at the
  head path and line. The detail is exactly `The test was weakened: toEqual → toMatchSnapshot.`, which holds no test
  name and no `42`. The report validates.
- AC-2 → `warn-snapshot-inline-empty`: `toBe` is strong (its subject `render(node)` is not one of the equivalent
  shapes), and the argument-less `toMatchInlineSnapshot` is labelled `snapshot`. The detail is exactly
  `The test was weakened: toBe → toMatchInlineSnapshot.`
- AC-3 → `warn-snapshot-throw-class`: `toThrow(SyntaxError)` reads as strong `toThrow(error)`, and
  `toThrowErrorMatchingSnapshot` is `snapshot`. The detail is exactly
  `The test was weakened: toThrow(error) → toThrowErrorMatchingSnapshot.`
- AC-4 → `warn-snapshot-throw-message`: the detail is exactly
  `The test was weakened: toThrowError(error) → toThrowErrorMatchingSnapshot.` The argument text `empty input` never
  reaches the detail, which holds only labels, and the test also asserts that the text is absent.
- AC-5 → `warn-snapshot-two-replaced`: one pair gives one finding. The detail is exactly
  `The test was weakened: toEqual, toHaveLength → toMatchSnapshot.`, because the labels are distinct and sorted.
- AC-6 → the AC-1 fixture, with `examples/policy-strict.json` (`"TI06": "block"`) parsed and applied through
  `applyPolicy`. The existing `signalOverrides` raise TI06 to `block`, so `testIntegrity.verdict` is `fail` and the
  report verdict is `fail`. TI06 needs no new code for this. The LIMITS wording of Step 7 now agrees with it (G2-1).
- AC-7 → the `docs/LIMITS.md` edits in Step 7: "follow-up CORE-619" is gone, and "What TI06 misses" names the syrupy
  `assert x == snapshot` form.
- Constraints → each must-not-trigger case in the SPEC has its own `pass-snapshot-*` fixture, checked by
  `ti06-snapshot-fixtures.test.ts`. `pass-snapshot-strong-dropped` adds the surplus-not-presence case, and
  `warn-snapshot-with-weak` adds the merged gained list. Every existing TI06 fixture and golden file is unchanged, and
  so are the pinned digests. There is no new code, field or schema change. core stays pure: only the pure signal
  modules change. `docs/PRECISION.md` has its honest note, and the CHANGELOG and dist are updated.

## Risks & open questions

- **Changing an existing test file.** `ac-simpler-pairing-regression.test.ts` must skip the 12 new case directories,
  or its exact-equality pin fails. The plan adds an exclusion set and rewords the titles and the header comment so they
  claim only the pinned fixtures. It changes no expected line, no digest and no assertion. This is scope-keeping, not
  weakening, and the PR description must say so (AGENTS.md rule 4). The other option is a sibling directory such as
  `fixtures/test-integrity/TI06-snapshot/`, which would need no test edit. But the SPEC asks for the cases "under the
  existing TI06 fixtures". A reviewer who prefers the sibling directory can move them there, and the AC test targets
  would move with them.
- **`toThrowErrorMatchingSnapshot` replacing a non-throw strong matcher** (for example `toEqual`) also triggers under
  the uniform rule "strong lost, snapshot gained". The SPEC's first Scope sentence states that rule, and its examples
  pair the throw snapshot with `toThrow(<arg>)` and `toThrowError(<arg>)`. The plan follows the rule. Restricting the
  pairing would need per-label matching, which TI06 does not do: moves are counted, not traced. The round-1 triage
  kept this as stated (G1-5, proceed).
- **The usual real-world form is missed.** `vitest -u` writes the inline value back, so the common committed form is
  ``toMatchInlineSnapshot(`42`)``. It stays neutral by decision, for the reason given in Approach item 1. The doc
  comment and LIMITS say so plainly.
- **Property-matcher-only inline snapshots are missed (G2-2).** `toMatchInlineSnapshot({ id: expect.any(Number) })`
  stays neutral. Telling it apart would mean reading the argument's syntax, not just counting arguments, which is
  outside the SPEC's scope. It is named as an accepted miss in the doc comment and in LIMITS, and the fixture test pins
  it as neutral so a later change to it is deliberate.
- **User-facing TI06 descriptions.** `docs/checks/test-integrity.md` and `docs/output.md` keep their TI06 wording. Only
  LIMITS and the CHANGELOG name the new case. The round-1 triage left this as a follow-up (G1-6).
- **Long lines.** LIMITS line 594 is already long. Every rewritten line must stay under 400 characters, because the
  dogfood step blocks a changed long line.
- **Fixture validity.**
  - `pass-snapshot-kept` must be built so that only the arrange line differs, so that neither TI05 (fewer assertions)
    nor TI07 (no source change) fires.
  - `warn-snapshot-with-weak` keeps the assertion count, so TI05 stays quiet.
  - `pass-snapshot-strong-dropped` lowers the count on purpose, so TI05 may fire there.
  - The fixture test asserts only TI06 for the pass cases. The build should still check which other signals appear, so
    each case stays as clean as its description says.
- Nothing in `packages/node-io` is in scope. The Python paths under "Explicitly not touched" are exclusion markers.
