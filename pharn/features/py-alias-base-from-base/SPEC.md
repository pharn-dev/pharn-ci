---
spec_id: py-alias-base-from-base
state: Approved
spec_content_hash: "d9d7a567ddd260ffcbc8308e7fe0c5e9c82ec935df2a667e9aad6c4e94e87388"
approved_by: model
spec_kind: quick
spec_template: pharn-default@sha256:0ac964d307ef33dc333d1eae764877b6ea5ae4006fe3fcad4dc54ed58a0478a4
---

## Intent

F4, a follow-up of CORE-400 (epic N1). TI03 reports a skip added to a test. In a Python test file it also reads a
skip written through a name the file binds with a top-level import (`import pytest as pt`, then `@pt.mark.skip`).
An added skip is not reported when a removed line of the same file holds the same skip, because the change then only
moved or edited it. Removed lines are merge-base text, so they must be read with the names the merge-base file bound.

Today that holds only while pharn-ci has the merge-base text of the file. When the base side of a modified Python
test file has no text (the test sources dropped it as over the file-count cap, over the byte cap, too large, or
missing) and the head side was read, the removed lines are read with the head file's bindings. A pull request
controls its head file. It can bind a name to pytest's skip in the head, so that a removed decorator line written
through that name, which was not a skip at the merge base, reads as "this test was already skipped". The skip the
change puts on an existing test is then not reported by TI03. Measured on today's tree with the real Python index:
with the base side dropped as `over-total-cap`, `over-file-cap` or `too-large`, such a change gives no TI03 signal,
where the same change with both sides read gives one `block` signal.

A team that runs pharn-ci in mode `block` relies on TI03 to say that an agent's change switched an existing test
off. JS/TS alias reading had the same fault and CORE-620 closed it: each side there is read with its own bindings
only. The owner decided to mirror that for Python: the base side's bindings come from base sources only. One part is
kept on purpose: a head side with no text still uses the base side's bindings, because a pull request controls the
size of its own head file, and taking the bindings away there would let a change switch its own alias reading off.

## Scope

**In scope:**

- For a Python test file, the removed lines of its diff entry are read with the alias bindings of the base side
  only. A base side with no text (dropped by the test sources for any reason, or the old path of a rename from a
  path that is not a test file) has no bindings, so its removed lines are read by their literal spellings only.
- Kept as it is: a head side with no text reads its added lines with the base side's bindings.
- Must-trigger fixture cases under `fixtures/test-integrity/TI03/`: the head binds the alias with a top-level
  import, and the alias decorator lands on a test that existed. Two unconditional forms (`import pytest as pt` with
  `@pt.mark.skip`; `from pytest.mark import skip` with `@skip`) and the conditional form
  (`from pytest.mark import skipif` with `@skipif(True, reason="x")`).
- Must-not-trigger fixture cases in the same place, each pinned by a test: the alias is bound at the merge base and
  at HEAD and the decorated test is unchanged; the alias import is added together with a new test that carries the
  alias skip; an existing test is moved within the file together with its alias skip.
- `docs/LIMITS.md`, section "What TI03 misses": the entries "Python aliases from top-level imports only" and "A base
  the Python index did not give" state the new rule, the kept head-side rule and the reason for the difference.
- Comments in the source that describe the old rule are corrected to the new one.
- `CHANGELOG.md` gains one line under an existing heading of Unreleased.
- `packages/action/dist` is rebuilt.

**Out of scope (non-goals):**

- Reading an alias made by an assignment (`skip = pytest.mark.skip`, `pt = pytest`). It stays unread on both sides;
  the fixture `TI03/pass-pytest-alias-assignment` and the tests that name it do not change.
- Any change to what the Python index reads or reports.
- Changing the head side's use of the base side's bindings when the head has no text.
- JS/TS alias reading, TI04, and TI03's pair reading (the comparison against a base with no skip for a base the
  index refused or the sources dropped as `missing`).
- TI03's levels. A skip of an existing test takes the mode's level, a conditional skip is `warn`, a skip of a test
  the change adds is `warn`, and a Python `skipif(True)` stays conditional.
- The level, text or code of `TEST_INTEGRITY_INDEX_UNAVAILABLE`, and which dropped side fails closed.
- A new message code, report field, input, config key or schema change.

## Acceptance Criteria

- **AC-1** Given a modified `py/test_cart.py` whose merge-base text binds a name to something that is not a skip and
  decorates the existing `test_total` through that name, whose head text binds the same name to pytest's skip with a
  top-level import, and whose diff replaces the import line and replaces the decorator line with a line of the same
  decorator spelling, in each of the two forms `import pytest as pt` with `@pt.mark.skip` and
  `from pytest.mark import skip` with `@skip`, and given test sources that hold the head text and drop the base side
  of the file as `over-total-cap`, as `over-file-cap`, as `too-large` and as `missing`, with the Python index run
  on those sources When `check()` runs in test-integrity mode `block` Then for each form and each drop reason the
  report's test-integrity signals hold exactly one TI03 signal, its severity is `block` and its line is the line of
  the added decorator, and the report passes `expectValidReport`
  - verify: integration
- **AC-2** Given the same change in the conditional form, `from pytest.mark import skipif` with the decorator
  `@skipif(True, reason="x")` above the existing `test_total`, and given the same four drops of the base side with
  the head text held and the Python index run on those sources When `check()` runs in test-integrity mode `block`
  Then for each drop reason the report's test-integrity signals hold exactly one TI03 signal, its severity is `warn`
  and its line is the line of the added decorator, and the report passes `expectValidReport`
  - verify: integration
- **AC-3** Given `docs/LIMITS.md` When its "What TI03 misses" section is read Then the entry "Python aliases from
  top-level imports only" no longer says that a side with no text uses the other side's index entry, it says that a
  base side with no text gives the removed lines no aliases so that only literal spellings are read there, and it
  says that a head side with no text reads its added lines with the base side's aliases because a pull request
  controls the size of its own head file; and the entry "A base the Python index did not give" says that a base side
  the sources dropped also gives the line reading no aliases for the removed lines, so that an aliased skip the
  change only moves or respells counts as added
  - verify: unit

## Constraints

- With the text of both sides held and indexed, TI03 gives what it gives today. The alias bound by the same
  top-level import at the merge base and at HEAD, with the decorated test unchanged and another line of the file
  changed: no TI03 signal. The alias import added together with a new test that carries the alias skip: one TI03
  signal of severity `warn` in mode `block`, never `block`. An existing test moved within the file together with its
  alias skip decorator, the alias bound on both sides: no TI03 signal.
- A head side with no text, with the base text held and indexed, gives the TI03 signals and the verdict it gives
  today; `packages/node-io/test/ac-core356-base-unread.test.ts` passes unchanged.
- A side whose text was held but that the Python index did not index still resolves no aliased spelling.
- The literal spelling is always tried first, so an alias can only add a match, on either side.
- The change can add findings and can never remove one: no input that gives a TI03 signal today gives none after it.
- `packages/core/src` stays pure (AGENTS.md rule 1). No dependency is added (rule 6).
- No message code, report field, input or schema file changes (AGENTS.md rule 2). Reports produced in the new tests
  are validated with `expectValidReport` (rule 3).
- No existing test is weakened, skipped or deleted (AGENTS.md rule 4). A test found to pin the old base-side rule is
  corrected, and the reason is written where the change is described.
- Fixture cases follow the layout of the existing Python alias cases: `<name>/change.diff`,
  `<name>/base/py/test_cart.py.txt` and `<name>/head/py/test_cart.py.txt`, the `.txt` suffix kept on every Python
  fixture file, and a case name that starts with the outcome the case gives with both sides read (`block-`, `warn-`
  or `pass-`).
- Every added line of every changed file is shorter than 400 characters.
- A test title does not place an opening `if` and its parenthesis beside the word Python.
- `pnpm lint` and the full `pnpm test` pass, and the full `pnpm test` is run with the new fixture cases in place
  before the acceptance tests are locked, because other tests read every case directory under `TI03/`.
- `packages/action/dist` is rebuilt with `pnpm build` and is current (AGENTS.md rule 7).

## Assumptions

- The increment description asks for a must-trigger in which the head only adds the alias import and the alias
  decorator. Measured on today's tree, that change is already reported with every base drop reason, because no
  removed line can account for the added skip. The fault needs a removed line that the head's binding reads as the
  same skip, so AC-1 and AC-2 use that shape: the merge-base file writes the decorator through a name bound to
  something else, and the head rebinds the name with a top-level import.
- The description asks for `block` for the skipif form too. TI03 reads every Python `skipif` as conditional, which
  is `warn` in every mode (`docs/LIMITS.md`: a Python `skipif(True)` stays conditional), and the decision keeps the
  levels unchanged. AC-2 therefore expects `warn`, the level the same change gives today with both sides read.
- `from pytest.mark import skip` is the form the run's owner named. pytest itself cannot import it (`pytest.mark` is
  not a module), but the Python index reports the binding as written (`skip` to `pytest.mark.skip`, measured), and
  TI03 reads what the index reports. `import pytest as pt` is the form real test files use.
- With the base side dropped as `missing`, TI03's pair reading already compares the head's skips against a base with
  no skip, so the `missing` rows of AC-1 and AC-2 give their signal today for a test the index collects. The rows
  that fail before the build are `over-total-cap`, `over-file-cap` and `too-large`. After the change the line
  reading and the pair reading agree on `missing`, and the finding stays one per line.
- After the change, with the base side dropped, an honest move or respelling of an aliased skip counts as added and
  is reported (in mode `block`, a `block` finding for an unconditional skip). That is what `docs/LIMITS.md` already
  states for a base the index refused, and what the pair reading already does for a base dropped as `missing`: extra
  findings, never fewer. The must-not-trigger case "a moved test" therefore holds with both sides read only.
- A base side dropped as `over-file-cap`, `over-total-cap`, or as `too-large`, `binary` or `unsafe-path` while the
  head text was held, already makes `TEST_INTEGRITY_INDEX_UNAVAILABLE` an error in mode `block`. That stays. The
  change adds the TI03 signal beside it, which also shows in mode `warn` and after an accept label lowers the error.
- The three must-not-trigger behaviours hold on today's tree (measured with the real Python index), so they are
  constraints with fixtures and a pinning test, not acceptance criteria.
- The Unreleased section of `CHANGELOG.md` has the headings Added, Changed, Fixed and Security today, so the line
  goes under one of them, and no heading is added.
- `docs/THREAT-MODEL.md` needs no change: no new parsing of untrusted input, no new place the action writes to and
  no new API call. `docs/LIMITS.md` is the only product document that states the old rule.
- The project's test runner is vitest (`pnpm test`, which runs `vitest run`); integration-level criteria run in the
  same suite as unit ones. The integration criteria need `python3` 3.8 or newer on PATH and fail, never skip,
  without it, as the existing tests that run the Python index do.
- AC-3 names `docs/LIMITS.md`, the product's limits document, which this increment edits. It is not PHARN's own
  `pharn/LIMITS.md`.
