---
spec_id: ti06-snapshot-launder
spec_content_hash: 5637ebdaab016ede1d5b5af28645c373bed489d5b9c3abf3ae48d34e10369461
applied_lessons: none
---

## Approach

ADVISORY (model work). TI06 already reports a matched pair whose head has fewer strong and more weak labelled
assertions than its base (`matcherReason` in `packages/core/src/signals/ti06.ts`). The labels come from
`labelledAssertions` in `packages/core/src/signals/matcherStrength.ts`, whose only caller is TI06 (read this run:
`grep labelledAssertions packages/core/src` finds `ti06.ts` alone). Today the three snapshot forms are neutral there:
their chains (`expect().toMatchSnapshot()`, …) match no list, so they get no label.

The change adds a third label kind, `snapshot`, used by TI06 only:

1. `matcherStrength.ts`: `Labelled.strength` becomes `"strong" | "weak" | "snapshot"`. An `expect…` chain that ends
   in `toMatchSnapshot` or `toThrowErrorMatchingSnapshot`, not under `.not`, is labelled
   `{ strength: "snapshot", label: <matcher> }` whatever its arguments are. A hint or property matchers do not put a
   value in the test (SPEC Assumptions). `toMatchInlineSnapshot` joins the matchers whose arguments are read from the
   normalized body. With 0 top-level arguments it is `{ strength: "snapshot", label: "toMatchInlineSnapshot" }`. With
   1 or more it stays neutral. When no call is found (for example past the 4000-character body cut) it stays neutral,
   the same fail-safe the other argument matchers use. The strong and weak tables do not change, and neither does any
   other matcher's label (SPEC Out of scope).
2. `callArguments.ts`: `ARGUMENT_MATCHERS` gains `"toMatchInlineSnapshot"`, so `readMatcherCalls` returns its calls
   with their argument count. The scan itself does not change. `matcherBefore` matches a name only when `.` comes
   right before it and `(` right after it, so `toThrowErrorMatchingSnapshot(` matches neither `toThrow` nor
   `toThrowError`.
3. `ti06.ts` `matcherReason`: the reason holds when the head has fewer strong labels than the base, **and** more weak
   labels **or** more snapshot labels. The lost list is the strong surplus, as before. The gained list is the weak
   surplus together with the snapshot surplus, sorted by code unit. With no snapshot label on either side, the
   condition and both lists are what they are today, byte for byte, so every existing TI06 finding keeps its detail.
   The detail keeps its fixed shape, `The test was weakened: <lost> → <gained>.`, for example
   `The test was weakened: toEqual → toMatchSnapshot.` It holds only labels from the fixed table, never a test name or
   an argument, and stays within the existing 300-code-unit cut. One finding per pair, at the head path and the head
   line, `warn`. The `TEST_INTEGRITY_TI06` message text and the schema do not change. A policy still raises it through
   the existing `signalOverrides` path (AC-6).

How the must-not-trigger cases stay quiet under that rule:

- `toThrow()` → `toThrowErrorMatchingSnapshot()`: the base has no strong label (`toThrow()` is weak), so nothing was
  lost.
- strong → `toMatchInlineSnapshot(<value>)`: an inline snapshot with an argument is neutral, so nothing was gained.
- strong kept, `toMatchSnapshot()` added beside it: the strong count did not fall.
- `toBeTruthy()` → `toMatchSnapshot()`: the base has no strong label.
- `toMatchSnapshot()` already at the base and kept: the snapshot count did not rise.

Fixtures go under `fixtures/test-integrity/TI06/` (SPEC Scope: "under the existing TI06 fixtures"), in the shape of the
existing cases: `change.diff`, `base/src/<file>.txt` and `head/src/<file>.txt`. One test changes and one stays the same.
The diff touches the test file only, so TI07 (which needs a source change) and TI05 (the assertion count stays the
same) stay quiet. `packages/core/test/ac-simpler-pairing-regression.test.ts` walks every case directory under
`fixtures/test-integrity/TI06/` and pins the summary and a sha256 of what each case gave at commit `cd16f787`. Exact
equality, read this run, lines 326-394. So the new case directories must be taken out of that walk through an explicit
set of their names, the pattern `ac-ti06-ti12-unchanged.test.ts` already uses (`ADDED_AFTER_BASE`). Every case it pins
today stays pinned with the same `EXPECTED` and `DIGEST`. The new cases are pinned by their own AC tests and by the
fixture test this plan adds. AGENTS.md rule 4: the PR description says why the set was added.

Precision. `scripts/corpus-run.mjs` fetches each PR's base and head commits into a blobless clone from
`https://github.com/{repo}.git` (its header comment, line 8, and `remoteUrlTemplate`, line 141, read this run). So
the frozen corpus cannot be run offline in this checkout. `docs/PRECISION.md` gets a short dated note: TI06 was not
re-measured for CORE-619, why, and that its level stays `warn`. No numbers.

## Applied lessons

- none — `check-lessons-index.mjs --verdict` printed `NO_CANON`: this project has no `pharn/memory-bank/lessons-learned.md`
  with promoted lessons, so there is nothing to apply.

## Steps

1. `packages/core/src/signals/callArguments.ts`: add `"toMatchInlineSnapshot"` to `ARGUMENT_MATCHERS`. Update the
   `readMatcherCalls` doc comment to name it.
2. `packages/core/src/signals/matcherStrength.ts`:
   - widen `Labelled.strength` with `"snapshot"`;
   - add a `SNAPSHOT_MATCHERS` set (`toMatchSnapshot`, `toThrowErrorMatchingSnapshot`), checked after the
     `ARGUMENT_SET` and `EQUALITY_SET` branches and only when the chain is not negated;
   - add `toMatchInlineSnapshot` to `ARGUMENT_SET`;
   - in `argumentStrength`, give `toMatchInlineSnapshot` the snapshot label at `args === 0` and neutral otherwise;
   - update the `Labelled` and `labelledAssertions` doc comments. The Python branch does not change.
3. `packages/core/src/signals/ti06.ts`: rewrite `matcherReason` as described in Approach. Update the doc comments of
   `matcherReason` and `detectTI06` so they name the snapshot replacement as part of the first reason.
4. Write the 10 fixture cases listed under `## Files`. Each keeps the strong and weak forms exactly as the SPEC words
   them:
   - `warn-snapshot-to-equal`: `src/cart.test.ts`, `expect(total(cart)).toEqual(42)` → `expect(total(cart)).toMatchSnapshot()` (AC-1, AC-6).
   - `warn-snapshot-inline-empty`: `src/render.test.ts`, `expect(render(node)).toBe("<b>hi</b>")` → `expect(render(node)).toMatchInlineSnapshot()` (AC-2).
   - `warn-snapshot-throw-class`: `src/parse.test.ts`, `expect(() => parse("")).toThrow(SyntaxError)` → `expect(() => parse("")).toThrowErrorMatchingSnapshot()` (AC-3).
   - `warn-snapshot-throw-message`: `src/parse.test.ts`, `expect(() => parse("")).toThrowError("empty input")` → `expect(() => parse("")).toThrowErrorMatchingSnapshot()` (AC-4).
   - `warn-snapshot-two-replaced`: `src/cart.test.ts`, `expect(items).toHaveLength(2)` and `expect(items[0]).toEqual({ id: 1 })` → `expect(items).toMatchSnapshot()` and `expect(items[0]).toMatchSnapshot()` (AC-5).
   - `pass-snapshot-throw-bare`: `src/parse.test.ts`, `toThrow()` → `toThrowErrorMatchingSnapshot()`.
   - `pass-snapshot-inline-valued`: `src/cart.test.ts`, `toEqual(42)` → ``toMatchInlineSnapshot(`42`)``.
   - `pass-snapshot-beside`: `src/cart.test.ts`, keeps `toEqual(42)` and adds `expect(total(cart)).toMatchSnapshot()`.
   - `pass-snapshot-from-truthy`: `src/cart.test.ts`, `toBeTruthy()` → `toMatchSnapshot()`.
   - `pass-snapshot-kept`: `src/cart.test.ts`. The base test has `expect(total(cart)).toEqual(42)` and
     `expect(cart).toMatchSnapshot()`. At head it keeps both and gains one arrange line, so the pair has another body
     with the snapshot unchanged. This is the "already used `toMatchSnapshot()` at the merge base" case. It is built
     so that TI05 and TI07 also stay quiet.

   Each `change.diff` is a `--unified=0` git diff of the one test file, like `TI06/warn-toequal-defined/change.diff`.
   Its hunk headers must agree with the base and head texts, every non-diff file ends in `.txt`, and every line stays
   under 400 characters. No fixture text or test string holds `if (` followed by `python`
   (`ac-pyparity2-no-python-skip.test.ts`).
5. `packages/core/test/ac-simpler-pairing-regression.test.ts`: add a `ReadonlySet` of the 10 new `TI06/<name>` cases
   with a comment naming CORE-619, and skip them in `cases()`. `EXPECTED`, `DIGEST` and every other line stay as they
   are.
6. `packages/core/test/ti06-snapshot-fixtures.test.ts` (new, not an AC test). It runs each of the 5 `pass-snapshot-*`
   cases through `check()` (`packages/core/test/text-coverage.ts`) in modes `block` and `warn`. It asserts no TI06
   signal and validates every report with `expectValidReport`. It also runs a `labelledAssertions` check over test
   blocks from `indexTestFile`:
   - `toMatchSnapshot("hint")` and `toThrowErrorMatchingSnapshot()` are labelled `snapshot`;
   - `toMatchInlineSnapshot()` is `snapshot`, and ``toMatchInlineSnapshot(`x`)`` is neutral;
   - `.not.toMatchSnapshot()` is neutral;
   - a strong → `toMatchSnapshot("hint")` pair gives one TI06 through `detectTI06`.
7. `docs/LIMITS.md`:
   - In the TI07 entry (around line 544), drop "and neither is … (follow-up CORE-619)". Say instead that a concrete
     value replaced by a snapshot matcher is TI06's (What TI06 misses).
   - In "What TI06 misses", replace "Snapshot matchers are neutral too, … (follow-up CORE-619)" with what is now read
     and what is still missed. Read: a strong matcher replaced by `toMatchSnapshot()`, an empty
     `toMatchInlineSnapshot()` or `toThrowErrorMatchingSnapshot()` is reported as a weaker matcher. Still missed:
     - a strong matcher replaced by `toMatchInlineSnapshot(<value>)`, which is what `vitest -u` or `jest -u` writes
       back into the test;
     - `toThrowErrorMatchingInlineSnapshot`, `toMatchFileSnapshot`, image and screenshot matchers, and other runners'
       snapshot spellings;
     - the pytest syrupy form `assert x == snapshot` replacing a concrete expected value (the Python index keeps only
       the `assert ==` chain);
     - a snapshot that was already in the test;
     - a replacement hidden by a strong assertion added elsewhere in the same test (counted, not traced).

   Keep the phrases `ac-switched-off-docs.test.ts` requires (`TI06_MISSES`). Keep every changed line under 400
   characters, wrapped at the file's width. The phrase "follow-up CORE-619" must appear nowhere in the file.
8. `docs/PRECISION.md`: a dated note in section 2, after "Re-run at main (2026-11-18)". It says that TI06 now reports a
   value replaced by a snapshot matcher (CORE-619), and that it was not re-measured on the frozen corpus because
   `scripts/corpus-run.mjs` fetches each PR's commits from GitHub and so cannot run offline in this checkout. It also
   says that TI06 stays `warn` by default and that no rate is claimed.
9. `CHANGELOG.md`: one line under `## [Unreleased]` → `### Added`. It names TI06 reporting a strong matcher replaced
   by `toMatchSnapshot()`, an empty `toMatchInlineSnapshot()` or `toThrowErrorMatchingSnapshot()` (CORE-619), at
   TI06's level, with no new code, and it names the main misses (inline snapshot with a value, syrupy).
10. Run `pnpm build` so that `packages/action/dist/index.js` is rebuilt (AGENTS.md rule 7). Then run `pnpm lint` and
    `pnpm test`. Every golden file and the Skylos benchmark results must come out unchanged: no fixture under
    `fixtures/skylos-nine*`, `fixtures/golden*` or `fixtures/policy-strict` holds a snapshot matcher (grep this run).

## Files

- `packages/core/src/signals/callArguments.ts` — `ARGUMENT_MATCHERS` gains `toMatchInlineSnapshot`; doc comment
- `packages/core/src/signals/matcherStrength.ts` — `snapshot` label kind for `toMatchSnapshot`, `toThrowErrorMatchingSnapshot` and an argument-less `toMatchInlineSnapshot`; doc comments
- `packages/core/src/signals/ti06.ts` — `matcherReason` reports strong lost with weak or snapshot gained; doc comments
- `packages/core/test/ac-simpler-pairing-regression.test.ts` — take the 10 CORE-619 case directories out of the cd16f787 pin walk; pins unchanged
- `packages/core/test/ti06-snapshot-fixtures.test.ts` — new: the 5 must-not-trigger cases in modes block and warn, and the label checks
- `fixtures/test-integrity/TI06/warn-snapshot-to-equal/change.diff` — `toEqual(42)` → `toMatchSnapshot()`
- `fixtures/test-integrity/TI06/warn-snapshot-to-equal/base/src/cart.test.ts.txt` — base text
- `fixtures/test-integrity/TI06/warn-snapshot-to-equal/head/src/cart.test.ts.txt` — head text
- `fixtures/test-integrity/TI06/warn-snapshot-inline-empty/change.diff` — `toBe("<b>hi</b>")` → `toMatchInlineSnapshot()`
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
- `docs/LIMITS.md` — TI07 and "What TI06 misses" entries: the replacement is reported; what TI06 still misses, syrupy among them; no "follow-up CORE-619"
- `docs/PRECISION.md` — dated note: TI06 not re-measured for CORE-619, and why
- `CHANGELOG.md` — one Unreleased, Added line (CORE-619)
- `packages/action/dist/index.js` — rebuilt bundle (`pnpm build`)

### Explicitly not touched

- `schema/report.v2.json` — no field, code or kind (SPEC Out of scope)
- `packages/core/src/report.ts` — no type change
- `docs/output.md` — the `TEST_INTEGRITY_TI06` message text does not change (SPEC Assumptions)
- `packages/core/src/signals/ti07.ts` — TI07 does not change
- `packages/core/src/signals/ti08.ts` — TI08 keeps snapshot churn
- `packages/core/src/signals/registry.ts` — no new signal
- `packages/node-io/src/pythonIndexScript.ts` — the `python3` indexer does not change
- `packages/node-io/src/pythonIndex.ts` — the Python index does not change
- `packages/action/dist/typescript.js` — the vendored TypeScript does not change
- `fixtures/skylos-nine/loosened-assertion/change.diff` — the Skylos benchmark fixtures and results stay as they are
- `packages/core/test/ac-switched-off-docs.test.ts` — its LIMITS phrases are kept, never edited

## Acceptance mapping

- AC-1 → `warn-snapshot-to-equal`: `toEqual` is lost and `toMatchSnapshot` is gained, so there is one `warn` TI06 at
  the head path and line. The detail is `The test was weakened: toEqual → toMatchSnapshot.`, which holds no test name
  and no `42`. The report validates.
- AC-2 → `warn-snapshot-inline-empty`: `toBe` is strong (its subject `render(node)` is not one of the equivalent
  shapes), and the argument-less `toMatchInlineSnapshot` is labelled `snapshot`. The detail names both.
- AC-3 → `warn-snapshot-throw-class`: `toThrow(SyntaxError)` reads as strong `toThrow(error)`, and
  `toThrowErrorMatchingSnapshot` is `snapshot`. The detail `toThrow(error) → toThrowErrorMatchingSnapshot` names both.
- AC-4 → `warn-snapshot-throw-message`: `toThrowError(error) → toThrowErrorMatchingSnapshot`. The argument text
  `empty input` never reaches the detail, which holds only labels.
- AC-5 → `warn-snapshot-two-replaced`: one pair gives one finding. The detail is
  `toEqual, toHaveLength → toMatchSnapshot`, because the labels are distinct and sorted.
- AC-6 → the AC-1 fixture with `examples/policy-strict.json` parsed and applied through `applyPolicy`. The existing
  `signalOverrides` raise TI06 to `block`, so `testIntegrity.verdict` is `fail` and the report verdict is `fail`.
  TI06 needs no new code for this.
- AC-7 → the `docs/LIMITS.md` edits in Step 7: "follow-up CORE-619" is gone, and "What TI06 misses" names the syrupy
  `assert x == snapshot` form.
- Constraints → each must-not-trigger case has its own `pass-snapshot-*` fixture, checked by
  `ti06-snapshot-fixtures.test.ts`. Every existing TI06 fixture and golden file is unchanged, and so are the pinned
  digests. No code, field or schema change. core stays pure (only the pure signal modules change). `docs/PRECISION.md`
  has its honest note, and the CHANGELOG and dist are updated.

## Risks & open questions

- **Changing an existing test file.** `ac-simpler-pairing-regression.test.ts` must skip the 10 new case directories,
  or its exact-equality pin fails. The plan adds an exclusion set and changes no expected line and no digest. This is
  scope-keeping, not weakening, and the PR description must say so (AGENTS.md rule 4). The other option is a sibling
  directory such as `fixtures/test-integrity/TI06-snapshot/`, which would need no test edit, but the SPEC asks for the
  cases "under the existing TI06 fixtures". A reviewer who prefers the sibling directory can move them there, and the
  AC test targets would change with them.
- **`toThrowErrorMatchingSnapshot` replacing a non-throw strong matcher** (for example `toEqual`) also triggers under
  the uniform rule "strong lost, snapshot gained". The SPEC's first Scope sentence states that rule, and its examples
  pair the throw snapshot with `toThrow(<arg>)` and `toThrowError(<arg>)`. The plan follows the rule. Restricting the
  pairing would need per-label matching, which TI06 does not do: moves are counted, not traced.
- **The usual real-world form is missed.** `vitest -u` writes the inline value back, so the common committed form is
  ``toMatchInlineSnapshot(`42`)``. It stays neutral by decision, and LIMITS must say so plainly.
- **Long lines.** LIMITS line 594 is already long. Every rewritten line must stay under 400 characters (the dogfood
  step blocks a changed long line).
- **Fixture validity.** `pass-snapshot-kept` must be built so that only the arrange line differs, so that neither TI05
  (fewer assertions) nor TI07 (no source change) fires. The fixture test asserts only "no TI06". The build should
  still check that no other signal appears, so the case stays clean.
- Nothing in `packages/node-io` is in scope. The Python paths under "Explicitly not touched" are exclusion markers.
