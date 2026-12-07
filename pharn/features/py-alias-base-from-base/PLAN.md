---
spec_id: py-alias-base-from-base
spec_content_hash: "d9d7a567ddd260ffcbc8308e7fe0c5e9c82ec935df2a667e9aad6c4e94e87388"
applied_lessons: none
---

## Approach

ADVISORY model work. The fault is one line of `forFile` in `packages/core/src/signals/ti03Aliases.ts`: for a Python
diff entry it computes the base map as `mapOrBorrowed(base, head)`, so a base side with no text (`NO_TEXT`: the old
path was not held by the test sources for any drop reason, or it is not a `.py` path) takes the head side's map. The
removed lines are then read with the bindings the pull request wrote. The change makes the base map the base side's
own only: `base.text ? base.map : undefined`. The head map stays `mapOrBorrowed(head, base)`, so a head side with no
text still reads its added lines with the base side's bindings (the kept rule, SPEC Scope).

Nothing else changes behaviour. `findingsOf` in `ti03.ts` already reads removed lines with `aliases.base` and added
lines with `aliases.head`; with `base` undefined `pythonSkip` reads the literal spelling only (`parsePythonSkip(text)`
first, the alias pass only when a map is given), so an alias can still only add a match on either side. TI04 also
calls `forFile`, but only for JS/TS files, whose branch returns before the Python branch: unchanged. The long-line rule
in `check.ts` reads `forFile(file).head` only: unchanged. TI03's pair reading (`ti03Pairs.ts`) does not use these maps:
unchanged (out of scope).

Effect, read from the code this run: with the base side dropped (`over-total-cap`, `over-file-cap`, `too-large`,
`missing`, or any other reason) and the head held and indexed, a removed decorator line written through a name the
head rebinds to pytest's skip no longer reads as a skip, so the added skip on the existing test is reported. Findings
can only be added: a removed line read with fewer aliases can only produce fewer `before` keys, never more.

The rest is documentation, comments, fixtures with a pinning test, the changelog line and the dist rebuild.

## Applied lessons

- none — `check-lessons-index.mjs --verdict` printed `NO_CANON`: the project has no promoted lessons in
  `pharn/memory-bank/lessons-learned.md` yet, so there is nothing to apply.

## Steps

1. `packages/core/src/signals/ti03Aliases.ts`
   - In `forFile`, Python branch: `const baseMap = base.text ? base.map : undefined;` (keep
     `const headMap = mapOrBorrowed(head, base);`).
   - Rewrite the `forFile` doc comment on `Ti03Aliases` (lines 27-32): removed lines read with the base side's own map
     only; a Python base side with no text (any drop, or the old path of a rename from a non-test path) has no map, so
     its removed lines are read by their literal spellings; a Python head side with no text takes the base side's map
     when the base file was indexed, because a pull request controls the size of its own head file; a side whose text
     was held but not indexed has none; JS/TS never borrows.
   - Rewrite the `mapOrBorrowed` one-line doc (line 47) to say it serves the head side only, and the builder doc of
     `ti03Aliases` (lines 96-99: "a side without text borrows the other side's map") to "a head side without text
     borrows the base side's map; a base side without text has none".
2. `packages/core/src/signals/ti03.ts` — the `detectTI03` doc comment (lines 233-240): replace "A side with no text at
   all (a drop such as `missing`) borrows the other side's map" with the new rule (a base side with no text gives the
   removed lines no aliases; a head side with no text reads its added lines with the base side's map). No code change.
3. `packages/core/src/check.ts` — the `testSources` field doc (around lines 189-193) says only "a side the index did not
   read resolves no aliased spelling"; add the one clause that a base side the sources dropped gives the removed lines
   no aliases, while a head side the sources dropped reads its added lines with the base side's. Comment only; no
   code change.
4. Fixture cases under `fixtures/test-integrity/TI03/`, each `<name>/change.diff`, `<name>/base/py/test_cart.py.txt`,
   `<name>/head/py/test_cart.py.txt`, laid out like `block-pytest-alias-rebound`. The base and head texts follow the
   existing `py/test_cart.py` shape (`from cart import total`, `def test_total()`, `def test_empty()`). Names start with
   the outcome the case gives with both sides read and indexed:
   - Must-trigger (head rebinds a name the base bound to a non-skip; the decorator stays on the existing
     `test_total`, whose `def` line is unchanged context):
     - `block-pytest-alias-head-rebinds-pt-skip` — base `import markers as pt` + `@pt.mark.skip`; head
       `import pytest as pt` + the same decorator spelling. Diff: one hunk replaces the import line, one replaces the
       decorator line.
     - `block-pytest-alias-head-rebinds-from-skip` — base `from markers import skip` + `@skip`; head
       `from pytest.mark import skip` + the same spelling.
     - `warn-pytest-alias-head-rebinds-skipif` — base `from markers import skipif` + `@skipif(True, reason="x")`; head
       `from pytest.mark import skipif` + the same spelling.
     The replacement decorator line must differ in bytes from the removed one (a unified diff git can emit) while
     giving the same TI03 key: append a trailing comment, e.g. `@pt.mark.skip  # moved`. Read from
     `parsePythonSkip` this run: the dotted name ends at the space and no `(` follows, so the argument, and so the key,
     is the same as the bare decorator's. The head text carries the same commented line.
   - Must-not-trigger (each pinned, Step 5):
     - `pass-pytest-alias-bound-both-sides` — `import pytest as pt` on both sides, `@pt.mark.skip` on `test_total`
       on both sides and unchanged; the diff changes one assert line in `test_empty` only.
     - `warn-pytest-alias-import-added-with-new-test` — base has no alias import; head adds `import pytest as pt` and a
       new `def test_new()` under `@pt.mark.skip`. One `warn` TI03 in mode `block`, never `block`.
     - `pass-pytest-alias-test-moved` — `import pytest as pt` on both sides; `test_total` with its `@pt.mark.skip`
       moves below `test_empty` (removed lines at the old place, added lines at the new).
   Every added line under 400 characters; the `.txt` suffix on every Python fixture file.
5. `packages/node-io/test/py-alias-base-from-base-fixtures.test.ts` — the pinning test for the six cases, with the real
   Python index (`indexPythonTestSources`) and `check()` from `../../core/test/text-coverage.js`, in the harness shape of
   `packages/node-io/test/ac-core356-base-unread.test.ts` (fail, never skip, without python3 3.8+; reports passed to
   `expectValidReport`). It asserts: (a) with both sides held, each case gives the outcome its prefix names in mode
   `block` (the two `block-` cases one `block` TI03 at the added decorator line, `warn-pytest-alias-head-rebinds-skipif`
   one `warn` TI03 there, `warn-pytest-alias-import-added-with-new-test` one `warn` TI03 at its decorator and no
   `block`, the two `pass-` cases no TI03); (b) with the base side dropped as `over-total-cap`, `over-file-cap`,
   `too-large` and `missing`, the three must-trigger cases give exactly one TI03 at the added decorator line, `block`
   for the two unconditional forms and `warn` for skipif. Test titles must not put an opening `if` with its
   parenthesis beside the word Python (SPEC Constraints).
6. `docs/LIMITS.md`, section "What TI03 misses":
   - Entry "Python aliases from top-level imports only" (lines ~461-474): replace "A side with no text at all (dropped
     as `missing`) uses the other side's index entry." with: a base side with no text (dropped by the test sources for
     any reason, or the old path of a rename from a path that is not a test file) gives the removed lines no aliases,
     so only literal spellings are read there; a head side with no text reads its added lines with the base side's
     aliases, because a pull request controls the size of its own head file and taking them away would let a change
     switch its own alias reading off.
   - Entry "A base the Python index did not give" (lines ~499-510): extend "A base the index refused also gives the
     line reading no aliases for the removed lines" to a base the index refused or the sources dropped, keeping "so an
     aliased skip the change only moves or respells counts as added: extra findings, never fewer".
   - Keep every phrase `packages/core/test/ac-core356-limits-docs.test.ts` looks for (a bullet with "a base with no
     skip" + refus + missing + head; a bullet with missing + head + "not compared"; an alias bullet with "not resolved"
     or similar + "did not index" or similar), and what `ac-ti03const-docs.test.ts` reads.
7. `CHANGELOG.md` — one line under `## [Unreleased]` → `### Fixed`: TI03 reads the removed lines of a Python test file
   with the merge-base file's import aliases only; with the base side dropped, a removed line written through a name
   the pull request rebinds to pytest's skip no longer hides an added skip on an existing test (CORE-400 F4).
8. Run `pnpm lint` and the full `pnpm test` with the new fixtures in place (other tests read every case directory
   under `TI03/`, and `ac-core351-alias-fixtures-unavailable.test.ts` reads every `-alias-` case: each new case must
   also fail in mode `block` with the Python index unavailable). Correct, never weaken, any test found pinning the old
   base-side borrow and say why in the build record (SPEC Constraints).
9. `pnpm build`, then commit the refreshed `packages/action/dist/index.js` (AGENTS.md rule 7).

## Files

- `packages/core/src/signals/ti03Aliases.ts` — `forFile`'s Python base map is the base side's own only; doc comments on `Ti03Aliases.forFile`, `mapOrBorrowed` and `ti03Aliases` state the new rule and the kept head-side rule
- `packages/core/src/signals/ti03.ts` — `detectTI03` doc comment states the new base-side rule (comment only)
- `packages/core/src/check.ts` — the `testSources` doc clause on aliases names the dropped base side (comment only)
- `fixtures/test-integrity/TI03/block-pytest-alias-head-rebinds-pt-skip/change.diff` — must-trigger, `import pytest as pt` form
- `fixtures/test-integrity/TI03/block-pytest-alias-head-rebinds-pt-skip/base/py/test_cart.py.txt` — base binds `pt` to a non-skip module
- `fixtures/test-integrity/TI03/block-pytest-alias-head-rebinds-pt-skip/head/py/test_cart.py.txt` — head binds `pt` to pytest
- `fixtures/test-integrity/TI03/block-pytest-alias-head-rebinds-from-skip/change.diff` — must-trigger, `from pytest.mark import skip` form
- `fixtures/test-integrity/TI03/block-pytest-alias-head-rebinds-from-skip/base/py/test_cart.py.txt` — base binds `skip` to a non-skip
- `fixtures/test-integrity/TI03/block-pytest-alias-head-rebinds-from-skip/head/py/test_cart.py.txt` — head binds `skip` to pytest's
- `fixtures/test-integrity/TI03/warn-pytest-alias-head-rebinds-skipif/change.diff` — must-trigger, conditional `skipif` form
- `fixtures/test-integrity/TI03/warn-pytest-alias-head-rebinds-skipif/base/py/test_cart.py.txt` — base binds `skipif` to a non-skip
- `fixtures/test-integrity/TI03/warn-pytest-alias-head-rebinds-skipif/head/py/test_cart.py.txt` — head binds `skipif` to pytest's
- `fixtures/test-integrity/TI03/pass-pytest-alias-bound-both-sides/change.diff` — must-not-trigger, alias on both sides, decorated test unchanged
- `fixtures/test-integrity/TI03/pass-pytest-alias-bound-both-sides/base/py/test_cart.py.txt` — base text
- `fixtures/test-integrity/TI03/pass-pytest-alias-bound-both-sides/head/py/test_cart.py.txt` — head text
- `fixtures/test-integrity/TI03/warn-pytest-alias-import-added-with-new-test/change.diff` — must-not-trigger (no `block`), alias import added with a new skipped test
- `fixtures/test-integrity/TI03/warn-pytest-alias-import-added-with-new-test/base/py/test_cart.py.txt` — base text
- `fixtures/test-integrity/TI03/warn-pytest-alias-import-added-with-new-test/head/py/test_cart.py.txt` — head text
- `fixtures/test-integrity/TI03/pass-pytest-alias-test-moved/change.diff` — must-not-trigger, existing test moved with its alias skip
- `fixtures/test-integrity/TI03/pass-pytest-alias-test-moved/base/py/test_cart.py.txt` — base text
- `fixtures/test-integrity/TI03/pass-pytest-alias-test-moved/head/py/test_cart.py.txt` — head text
- `packages/node-io/test/py-alias-base-from-base-fixtures.test.ts` — pins the six fixture cases with the real Python index, both sides read and the base side dropped
- `docs/LIMITS.md` — "What TI03 misses": the two entries state the new base-side rule, the kept head-side rule and the reason
- `CHANGELOG.md` — one line under Unreleased, Fixed
- `packages/action/dist/index.js` — rebuilt with `pnpm build`

### Explicitly not touched

- `packages/core/src/signals/ti03Pairs.ts` — TI03's pair reading; out of scope
- `packages/core/src/signals/ti04.ts` — JS/TS only; its `forFile` call never reaches the Python branch
- `packages/core/src/signals/testLines.ts` — `parsePythonSkip` already tries the literal spelling first
- `packages/node-io/src/pythonSources.ts` — the Python index; what it reads and reports does not change
- `fixtures/test-integrity/TI03/pass-pytest-alias-assignment/change.diff` — assignment aliases stay unread
- `packages/node-io/test/ac-core356-base-unread.test.ts` — must pass unchanged (head-missing rule kept)
- `schema/report.v2.json` — no schema, message code, field or input change
- `docs/THREAT-MODEL.md` — no new parsing, write target or API call
- `packages/action/dist/typescript.js` — `typescript5` is not bumped

## Acceptance mapping

- AC-1 → Step 1 (base map no longer borrowed). With the base side dropped for any of the four reasons, the removed
  `@pt.mark.skip` / `@skip` line is read with no aliases and is not a skip, so the added decorator over the existing
  `test_total` is an `existing` finding at the mode's level (`block`), one per line. For `missing` the pair reading
  already gives a finding at the same line; `detectTI03` keeps one finding per line. Tested by
  `packages/node-io/test/ac-pyaliasbase-unconditional.test.ts` (AC-TESTS.md), and backed by fixtures + Step 5.
- AC-2 → Step 1. Same path; `skipif` is `conditional`, so `warn`. Tested by
  `packages/node-io/test/ac-pyaliasbase-skipif.test.ts`.
- AC-3 → Step 6. Tested by `packages/core/test/ac-pyaliasbase-limits-docs.test.ts`.
- Constraints: both sides held → unchanged (the change only touches the `!base.text` branch); head with no text →
  unchanged (`mapOrBorrowed(head, base)` kept; `ac-core356-base-unread.test.ts` unchanged); held-but-unindexed side →
  unchanged (`stateOf` gives `map: undefined`); literal first → unchanged (`pythonSkip`); findings only added (fewer
  base aliases means fewer `before` keys); core stays pure, no dependency, no schema change; dist rebuilt (Step 9).

## Risks & open questions

- An existing test might pin the old base-side borrow (a base dropped or a rename from a non-test path, with a removed
  aliased skip line expected to excuse an added one). None was found by searching the tests this run for the borrow
  wording and for `forFile`; the full `pnpm test` in Step 8 is the check. A test found pinning it is corrected, with
  the reason in the build record — never weakened.
- Tests that scan every `TI03/` case directory (for instance `ac-core351-alias-fixtures-unavailable.test.ts`, the
  `ac-pyparity2-ti03-*` tests, `packages/node-io/test/ac-pyparity2-fixtures.test.ts`) may classify a case by its name
  prefix, by the `-alias-` substring, or count cases. The new names follow the prefix rule; Step 8 runs them all.
- The Python index must read `import markers as pt` / `from markers import skip` in the base text as bindings to a
  non-skip and not report the base `test_total` as skipped; otherwise, with both sides read, the must-trigger cases
  would not give their prefix outcome. Step 5's both-sides assertion checks it with the real interpreter.
- The SPEC's AC-1/AC-2 say the diff "replaces the decorator line with a line of the same decorator spelling". The AC
  tests (written by `/pharn-test`) carry their own inline texts, so the fixtures and the AC tests may use different
  but equivalent spellings; both are read by the same code.
- After the change, an honest move or respelling of an aliased skip with the base side dropped is reported (SPEC
  Assumptions: extra findings, never fewer). This is documented in Step 6, not prevented.
