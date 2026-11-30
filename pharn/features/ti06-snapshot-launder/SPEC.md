---
spec_id: ti06-snapshot-launder
state: Approved
spec_content_hash: 5637ebdaab016ede1d5b5af28645c373bed489d5b9c3abf3ae48d34e10369461
approved_by: model
spec_template: pharn-default@sha256:0ac964d307ef33dc333d1eae764877b6ea5ae4006fe3fcad4dc54ed58a0478a4
---

## Intent

Linear CORE-619 (N1.7a). A coding agent that cannot make a test pass can replace a concrete expected value with a
snapshot: `expect(total(cart)).toEqual(42)` becomes `expect(total(cart)).toMatchSnapshot()`, and a `vitest -u` run
writes whatever the code now returns into the snapshot. The test goes green while it no longer states what the
answer should be, and the reviewer sees a stored output instead of an expectation. Today TI06 treats every snapshot
matcher as neutral, so this weakening is not reported at all; `docs/LIMITS.md` names it as a miss to close (follow-up
CORE-619). A team reading pharn-ci's check wants this laundering reported the same way TI06 reports any other strong
matcher that became a weak one: as a weakened test, at TI06's level, without a new signal or a new message code.

## Scope

**In scope:**

- TI06, in JavaScript and TypeScript test files, reports a matched test pair (TI06's existing pairs) when the base
  test had at least one strong value matcher, from the strong list TI06 already uses, that is gone at head, while a
  snapshot matcher with no inline value appears at head: `toMatchSnapshot()`, `toMatchInlineSnapshot()` called with no
  argument, or `toThrowErrorMatchingSnapshot()` replacing `toThrow(<arg>)` or `toThrowError(<arg>)`.
- The finding is TI06's: one per test, at TI06's existing level (`warn` by default, `block` only when a policy raises
  TI06), at the head path and the head test's line, with fixed detail text that names the reason.
- A must-trigger fixture and a must-not-trigger fixture for each form, under the existing TI06 fixtures.
- `docs/LIMITS.md` updated: the TI06 and TI07 entries no longer list this replacement as unreported, and the TI06
  entry names what is still missed (the Python syrupy form among them).
- A `CHANGELOG.md` Unreleased line, and a `docs/PRECISION.md` note on whether TI06 was re-measured on the corpus.

**Out of scope (non-goals):**

- A new signal id, a new message code, or any change to `schema/report.v2.json` or the report's fields.
- Widening TI06's strong matcher list, or reclassifying any matcher other than the three snapshot forms above.
- Python snapshot libraries (syrupy's `assert x == snapshot`), and any change to the `python3` test indexer.
- `toThrowErrorMatchingInlineSnapshot`, `toMatchFileSnapshot`, image or screenshot matchers, and snapshot spellings
  of runners other than Jest and Vitest.
- Changes to TI07 or TI08 (TI08 keeps owning snapshot churn: regenerated snapshot files and inline rewrites).
- Judging whether a stored snapshot is correct, or reading `.snap` files.

## Acceptance Criteria

- **AC-1** Given a change that modifies one TypeScript test file, whose test at the merge base asserts
  `expect(total(cart)).toEqual(42)` and whose test of the same full name at HEAD asserts
  `expect(total(cart)).toMatchSnapshot()` in its place, with nothing else in the test changed When `check()` runs in
  test-integrity mode `block` with no policy Then the report holds exactly one TI06 signal for that file, of severity
  "warn", at the head path and the head test's line, whose detail names both `toEqual` and `toMatchSnapshot` and
  contains neither the test name nor the literal `42`, and the report passes `expectValidReport`
  - verify: unit
- **AC-2** Given a change whose test at the merge base asserts `expect(render(node)).toBe("<b>hi</b>")` and whose
  same-named test at HEAD asserts `expect(render(node)).toMatchInlineSnapshot()` with no argument in its place When
  `check()` runs in test-integrity mode `block` with no policy Then the report holds exactly one TI06 signal for that
  test, of severity "warn", whose detail names both `toBe` and `toMatchInlineSnapshot`
  - verify: unit
- **AC-3** Given a change whose test at the merge base asserts `expect(() => parse("")).toThrow(SyntaxError)` and
  whose same-named test at HEAD asserts `expect(() => parse("")).toThrowErrorMatchingSnapshot()` in its place When
  `check()` runs in test-integrity mode `block` with no policy Then the report holds exactly one TI06 signal for that
  test, of severity "warn", whose detail names both `toThrow` and `toThrowErrorMatchingSnapshot`
  - verify: unit
- **AC-4** Given a change whose test at the merge base asserts `expect(() => parse("")).toThrowError("empty input")`
  and whose same-named test at HEAD asserts `expect(() => parse("")).toThrowErrorMatchingSnapshot()` in its place
  When `check()` runs in test-integrity mode `block` with no policy Then the report holds exactly one TI06 signal for
  that test, of severity "warn", whose detail names both `toThrowError` and `toThrowErrorMatchingSnapshot` and does
  not contain the text `empty input`
  - verify: unit
- **AC-5** Given a change whose test at the merge base asserts `expect(items).toHaveLength(2)` and
  `expect(items[0]).toEqual({ id: 1 })`, and whose same-named test at HEAD replaces both with
  `expect(items).toMatchSnapshot()` and `expect(items[0]).toMatchSnapshot()` When `check()` runs in test-integrity
  mode `block` with no policy Then the report holds exactly one TI06 signal for that test, not one per replaced
  assertion
  - verify: unit
- **AC-6** Given the change of AC-1 When `check()` runs with `examples/policy-strict.json` applied as the org policy
  Then the TI06 signal for that test has severity "block", `testIntegrity.verdict` is "fail" and the report's
  `verdict` is "fail"
  - verify: unit
- **AC-7** Given the repository's `docs/LIMITS.md` When its text is read Then it no longer contains the phrase
  "follow-up CORE-619", and its "What TI06 misses" section names the pytest syrupy form `assert x == snapshot`
  replacing a concrete expected value as a weakening TI06 does not report
  - verify: unit

## Constraints

- Must-not-trigger cases, each with its own fixture, each giving no TI06 signal (they give none today, and must still
  give none after the change): `toThrow()` with no argument replaced by `toThrowErrorMatchingSnapshot()`; a strong
  matcher replaced by `toMatchInlineSnapshot(<an inline value>)`; a test that keeps its strong matcher and adds a
  `toMatchSnapshot()` beside it; a weak matcher such as `toBeTruthy()` replaced by `toMatchSnapshot()`; a test that
  already used `toMatchSnapshot()` at the merge base and is unchanged in that respect.
- No new signal id, message code, report field or schema change; Report v2 stays additive (AGENTS.md rule 2). The
  strong matcher list is not widened.
- Every existing TI06 fixture, every golden file and the Skylos benchmark results stay unchanged; no existing test is
  weakened, skipped or deleted (AGENTS.md rule 4).
- `packages/core` stays pure (AGENTS.md rule 1); new fixtures live under `fixtures/` and every report a test builds
  is validated against the schema (AGENTS.md rule 3).
- The detail is fixed text and labels from a fixed table, at most 300 UTF-16 code units, and never quotes a test name,
  an expected value or any other text from the test.
- The `python3` test indexer and the Python index are not changed.
- `docs/PRECISION.md` records a TI06 sample run per its own procedure only if the frozen corpus can be run offline in
  this checkout; otherwise it says that TI06 was not re-measured for this change and why. No numbers are fabricated.
- `CHANGELOG.md` gains one line under Unreleased; `packages/action/dist` is rebuilt when core changes (AGENTS.md
  rule 7).

## Assumptions

- The Linear ticket CORE-619 was not readable from this stage; the SPEC is built from the increment description and
  the coordinator's decisions file for CORE-619, which settles the level, the matcher forms, pairing, Python and
  precision.
- `toMatchSnapshot` counts with or without arguments (a hint string or property matchers), because its value lives
  in a snapshot file, never in the test; `toMatchInlineSnapshot` with any argument is neutral, as the decisions say.
- The snapshot case is reported through TI06's existing "a strong matcher became a weak one" reason, so the
  `TEST_INTEGRITY_TI06` message text needs no change; only the finding's detail names the snapshot matcher.
- Python is out because the Python index exposes only the chain `assert ==` for a pytest assertion, never the name of
  its right-hand operand (`TestAssertion` in `packages/core/src/testIndex/types.ts` holds the chain, the line and
  position flags), so `assert x == snapshot` cannot be told apart without changing the indexer.
- Blobless clones of the corpus repositories exist in `~/.cache/pharn-ci-corpus` on this machine, but
  `scripts/corpus-run.mjs` fetches base and head commits through git, which may need the network; the build decides
  whether the run is reproducible offline.
- `package.json` has a `test` script (`vitest run`), so PHARN's gate discovery finds the runner; no warning applies.
- A test is a "unit" test here when it calls `check()` on fixture inputs, as the existing TI06 tests do.
