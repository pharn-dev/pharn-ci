---
spec_id: ti06-pinning-pair-fix
state: Approved
spec_content_hash: "e725bd3746bbb8f1b31b160ab470a7a3ae7ba9fb8acfda319e76859f4217222d"
approved_by: model
spec_template: pharn-default@sha256:0ac964d307ef33dc333d1eae764877b6ea5ae4006fe3fcad4dc54ed58a0478a4
spec_kind: quick
---

## Intent

CORE-645, a follow-up of epic N1 (CORE-400). TI06 reports a test that became weaker between the merge base and
`HEAD`. It judges each assertion on its own, by a fixed table of strong and weak labels. In a Python test, a change
that replaces one exact assertion with two looser ones that together pin the same value therefore reads as a
weakening: one strong assertion lost, two weak ones gained.

That is TI06's only finding in the 1,200 frozen corpus PRs measured at `block` (CORE-618), and it is a false one.
`python-poetry/poetry#10877` replaced an exact count of trailing newlines with `assert s.endswith("\n")` and
`assert not s.endswith("\n\n")`. Each line alone is a truthy check; together they are as strict as the count they
replaced. Measured on today's tree with the real Python index: a test whose `assert out.count("\n") == 1` becomes
that pair gets a TI06 `warn` with the detail `The test was weakened: assert == → assert not, assert truthy.`, and
the same change written with `startswith` gets the same finding.

A team that raises TI06 to `block` by org policy gets a false block from this, and everyone else gets a warning that
tells a reviewer a careful rewrite was a weakening. The owner's delegate decided on 2026-12-07 to close it with a
short closed list of forms, in Python only, that TI06 reads as one exact assertion, and to keep every other
combination of looser assertions a finding.

## Scope

**In scope:**

- In a Python test, TI06 reads two statements of one test as one exact assertion, a strong one, and no longer as
  two weak ones, in these two forms only: `assert S.endswith(A)` together with `assert not S.endswith(B)`, and the
  same two statements written with `startswith`.
- All of these conditions are required. When one does not hold, the two statements are read as they are today
  (fail closed):
  - `S` is the same text in both statements and is a dotted name, such as `out` or `result.output`: nothing with a
    call, a subscript or a space.
  - `A` and `B` are plain string literals with the same quote style and no prefix (no `f`, `r` or `b` string).
  - The content of `B` is the content of `A` written twice (`"\n"` and `"\n\n"`, `"x"` and `"xx"`), and `A` is not
    empty.
  - A statement belongs to at most one pair.
  - The test body was not cut at the test index's 4000-character limit.
- Must-not-trigger fixture cases under `fixtures/test-integrity/TI06/`, in the layout of `warn-py-assert-truthy`
  (`base/`, `head/`, `change.diff`): `pass-py-endswith-pair` (the shape of `python-poetry/poetry#10877`),
  `pass-py-startswith-pair`, `pass-py-range-pair` (`== n` becomes `>= n` and `<= n`) and `pass-py-len-membership`
  (`== [a, b]` becomes `len(...) == 2`, `a in ...` and `b in ...`).
- Must-trigger fixture cases in the same place: `warn-py-endswith-single` (`count(...) == 1` becomes `endswith`
  alone), `warn-py-endswith-other-subject` (the pair written on two different subjects) and
  `warn-py-endswith-not-doubled` (`"\n"` with `"\r\n"`).
- Each new fixture case is pinned by a test that runs the real Python index on it.
- `docs/LIMITS.md`, section "What TI06 misses": the closed list, and that TI06 fails closed outside it.
- `CHANGELOG.md`: one line under an existing heading of the Unreleased section.
- `docs/PRECISION.md`: one sentence below the per-signal table of "Per-signal precision at block (2026-12-01)".
- `packages/action/dist` is rebuilt.

**Out of scope (non-goals):**

- Reading any other combination of looser assertions as exact: `endswith` with `not startswith`, a pair on two
  different subjects, a pair whose second literal is not the first written twice, a single looser assertion. Each
  stays a finding.
- JavaScript and TypeScript forms of the same idea.
- Code for `>= n` with `<= n`, or for `len(x) == n` with a membership check per item. Both give no finding today;
  they get fixture cases only.
- Any change to what the Python index reads or reports, to the sources of `packages/node-io`, to a schema file, a
  report field, a message code or a message text.
- TI06's level: `warn` by default, `block` only for an assertion moved under a condition that is always false or
  when an org policy raises TI06.
- `docs/THREAT-MODEL.md`.
- A new corpus run, and any new false-block rate.

## Acceptance Criteria

- **AC-1** Given a modified Python test file in which an existing test's `assert out.count("\n") == 1` is replaced
  by the two statements `assert out.endswith("\n")` and `assert not out.endswith("\n\n")`, held as the fixture case
  `fixtures/test-integrity/TI06/pass-py-endswith-pair`, and the same change written with `startswith`, held as the
  fixture case `fixtures/test-integrity/TI06/pass-py-startswith-pair`, with the real Python index run on the base
  and head sources of each case When `check()` runs on each case in test-integrity mode `warn` and in mode `block`
  Then for each case and each mode the report's test-integrity signals hold no TI06 signal, the report's messages
  hold no `TEST_INTEGRITY_TI06` message, and the report passes `expectValidReport`
  - verify: integration
- **AC-3** Given the product documents `docs/LIMITS.md`, `CHANGELOG.md` and `docs/PRECISION.md` When they are read
  Then the "What TI06 misses" section of `docs/LIMITS.md` holds an entry that names the four forms (the `endswith`
  pair, the `startswith` pair, `>= n` with `<= n`, and `len(x) == n` with a membership check per item), says that
  each of the two pairs is read as one exact assertion only when both statements name the same subject and the
  second literal is the first written twice, says that the other two forms give no finding because `>=` and `<=`
  are neutral and `len(x) == n` and `in` are strong, and says that every other combination of looser assertions
  stays a finding; the Unreleased section of `CHANGELOG.md` holds a line that names TI06 together with `endswith`
  and `startswith`; and `docs/PRECISION.md` holds, below the per-signal table of its section "Per-signal precision
  at block (2026-12-01)" and before the next heading, a sentence that names `python-poetry/poetry#10877`, names the
  fixture case `pass-py-endswith-pair` and says that this shape gives no TI06 finding now
  - verify: unit

## Constraints

- AC-2 — Given the fixture cases `warn-py-endswith-single` (`assert out.count("\n") == 1` becomes
  `assert out.endswith("\n")` alone), `warn-py-endswith-other-subject` (`assert out.endswith("\n")` with
  `assert not err.endswith("\n\n")`) and `warn-py-endswith-not-doubled` (`assert out.endswith("\n")` with
  `assert not out.endswith("\r\n")`), with the real Python index run on each When `check()` runs in test-integrity
  mode `warn` Then each case gives exactly one TI06 signal of severity `warn`, with the detail it gives today:
  `The test was weakened: assert == → assert truthy.` for the first case and
  `The test was weakened: assert == → assert not, assert truthy.` for the other two.
- `pass-py-range-pair` and `pass-py-len-membership` give no TI06 signal, as the same shapes do today. No code is
  written for them.
- Outside the closed list TI06 gives what it gives today. Measured today as a TI06 `warn`, and still one after the
  change: `endswith` with `not startswith`; the pair written with `f` string literals; the pair on a subject that
  holds a call (`render().endswith(...)`); the pair with an empty first literal.
- No finding is lost outside the list. A test that holds the pair at the merge base and at `HEAD` and whose change
  weakens another assertion (`assert out == "a\n"` becomes `assert out`) still gets its TI06 `warn`, as today. A
  test whose change puts the pair in place of one exact assertion and weakens a second exact assertion in the same
  test still gets a TI06 `warn`.
- A test body cut at the 4000-character limit has no pair read, on either side.
- TI06's level, the code and the text of `TEST_INTEGRITY_TI06`, the report fields and the schema files do not
  change (AGENTS.md rule 2). The detail of a finding still holds only fixed text and labels from a fixed table,
  never a test name or assertion text.
- `packages/core/src` stays pure (AGENTS.md rule 1). No dependency is added (rule 6).
- No existing fixture case under `fixtures/test-integrity/` is renamed or deleted. No existing test is weakened,
  skipped or deleted (AGENTS.md rule 4); a test that lists every case directory under `TI06/` gains the new cases.
- The new fixture cases keep the `.txt` suffix on every Python fixture file, and a case name starts with the outcome
  the case gives (`pass-` or `warn-`).
- The Unreleased section of `CHANGELOG.md` gains no heading: the line goes under one that exists.
- In `docs/PRECISION.md` the measured rows of the per-signal table stay as they are. No number is invented: the new
  sentence gives a re-run result only if `python-poetry/poetry#10877` was really re-run at the new commit with the
  repository's corpus scripts; otherwise it says that no new rate is claimed.
- A test title does not place an opening `if` and its parenthesis beside the word Python.
- Reports produced in the new tests are validated with `expectValidReport` (AGENTS.md rule 3). The new test files
  pass `pnpm exec biome check`.
- `pnpm lint` and the full `pnpm test` pass, and the full `pnpm test` is run with the new fixture cases in place
  before the acceptance tests are locked, because other tests read every case directory under `TI06/`.
- `packages/action/dist` is rebuilt with `pnpm build` and is current (AGENTS.md rule 7).

## Assumptions

- AC-2 holds before the build, so it is a constraint. Measured on today's tree with the built CLI and the real
  Python index: each of its three shapes already gives the TI06 `warn` and the detail the constraint quotes. The
  cases are still delivered as fixtures with a pinning test.
- The increment description puts `pass-py-range-pair` and `pass-py-len-membership` in its first criterion. Both
  shapes give no TI06 signal today (measured), so that half is a constraint with fixtures and a pinning test, and
  AC-1 keeps the two pairs, which give a finding today.
- The description says the pair is read from the head test. This SPEC takes the pair to be read the same way in the
  merge-base version and the head version of a test. Read at head only, a test that holds the pair on both sides
  and weakens another assertion would lose the `warn` it gets today (measured), and the decision keeps every finding
  outside the list. One consequence: a test that held the pair at the merge base and keeps only the `endswith` line
  at `HEAD` becomes a TI06 `warn`, where today it gives nothing because both sides are weak.
- The description names labels for a matched pair (`endswith pair`, `startswith pair`). They can show in a
  finding's detail as the lost assertion. The exact label text is the plan's to fix; it comes from a fixed table.
- "No change to node-io" in the description means the sources of `packages/node-io`. The tests that run the real
  Python index on TI06 fixtures live in `packages/node-io/test`, and new tests may be added there.
- The description names `PRECISION.md`; the file is `docs/PRECISION.md`. The table meant is the one under
  "Per-signal precision at block (2026-12-01)", which holds the CORE-618 rows.
- Whether `python-poetry/poetry#10877` can be re-run offline is not known at SPEC time: `scripts/corpus-run.mjs`
  reaches github.com through git unless its cache already holds the clone. The build decides, and the sentence says
  which of the two it did.
- The Unreleased section of `CHANGELOG.md` has the headings Added, Changed, Fixed and Security today, so the line
  goes under one of them.
- The description names two test files as the owners of two rules, `ac-release030-changelog-shape.test.ts` and
  `ac-name-only-suite.test.ts`. No tracked file has either name today. The rules are kept as constraints whatever
  test holds them. `packages/core/test/ac-pyparity2-no-python-skip.test.ts` exists.
- `docs/LIMITS.md` and the Unreleased section of `CHANGELOG.md` already name CORE-645 once, in the sentence that
  TI06's other reasons stay `warn`. AC-3 therefore asks for the new content and never for the ticket id.
- `docs/THREAT-MODEL.md` needs no change: the pair is read from the test body the index already gives, so there is
  no new parsing of untrusted input, no new place the action writes to and no new API call.
- The project's test runner is vitest (`pnpm test`, which runs `vitest run`), so PHARN's gate discovery finds a
  runner for the `unit` and `integration` criteria; the test stage's own preflight decides whether it gives
  per-test results. The integration criterion needs `python3` 3.9 or newer on PATH and fails, never skips, without
  it, as the existing tests that run the Python index do.
- AC-3 names `docs/LIMITS.md`, the product's limits document, which this increment edits. It is not PHARN's own
  `pharn/LIMITS.md`.
