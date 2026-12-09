---
spec_id: ti04-test-index-2
state: Approved
spec_content_hash: 499d260eefb8446882f9770fdef724d2353041355fb6dc0c2a4760ee14ef4df7
approved_by: model
spec_template: pharn-default@sha256:0ac964d307ef33dc333d1eae764877b6ea5ae4006fe3fcad4dc54ed58a0478a4
---

## Intent

Linear CORE-426, step 2 (epic N4, CORE-403), second run. TI04 reports a focused-run marker (`.only`, `fit`,
`fdescribe`) added to a JS/TS test file, and today it decides from the added and removed lines the diff reader keeps. A
line counts only where a focus call starts it, a kept line is cut at 400 characters and a file at 5000 lines, and a
removed line with the same name excuses an added one. So a pull request can focus a test in a form the line reader does
not read (after another statement on the same line, in a call wrapped over two lines, by changing only an alias
declaration, or padded past character 400 or past line 5000) and get no TI04 finding: what is left is the
`TEST_INTEGRITY_TEXT_TRUNCATED` message, or nothing. In the other direction, a focus spelling that only sits inside a
template literal blocks a pull request that focused nothing, and a focus the base already had reads as added when the
change only reformats it.

pharn-ci already parses both sides of every touched JS/TS test file into the test index. The owner's decision for
CORE-426 is that TI04 decides from that parsed state: a test or suite whose focus is present at `HEAD` and absent at the
merge base. Run 1 of this increment stopped at the grill (finding G3-1): its rule that filtered diff lines by whether
they sit in a literal used a tokenizer that disagreed with the parser under TSX. The decision that followed (option (d))
removes every diff-line reading from the indexed path: the index itself records the focus, and the line reader stays
only as the fallback for a file whose base or head index is unknown, so the check never fails open.

## Scope

**In scope:**

- JS/TS test files the diff adds, modifies or renames. TI04 for such a file is decided from the JS/TS test index of its
  text at the merge base and at `HEAD` when both sides are indexed, and from the index at `HEAD` alone for an added
  file.
- The test index records the focus of a call for every spelling the line reader reads as a focus today: `.only` on
  `it`, `test`, `describe`, `context` and `specify` with any other members around it (`test.describe.only`,
  `it.concurrent.only`, `it.only.failing`), bare `fit` and `fdescribe`, and a call through a same-file top-level `const`
  alias under the existing alias rule. It records it wherever the call stands in the code, not only at the start of a
  line, as a flag only TI04 reads.
- A test or suite is identified by its kind and its own name. A focus present at `HEAD` and absent at the merge base for
  that identity gives one TI04 signal at the block's line in the `HEAD` text. A focused block that moves inside the
  file, or whose surrounding suite is renamed, gives none; a focused block whose own name changes gives one.
- In a file indexed on both sides, or added and indexed at `HEAD`, TI04 reads no diff line: no line supplement and no
  literal filter. A focus spelling inside a string, a template literal or a comment gives nothing.
- When the index of either side of a file is unknown (no test sources, a side unavailable, the file dropped, too large
  or refused), the diff-line reader decides for that file as it does today.
- The line-reading code that nothing uses after the change is deleted.
- `docs/LIMITS.md` and residual 15 of `docs/THREAT-MODEL.md` drop the TI04 misses that no longer exist and name the
  residuals; `CHANGELOG.md` gains a line; the action dist is rebuilt.

**Out of scope (non-goals):**

- TI03 and every other signal: what they read from the diff and from the test index stays as it is. The TI11, TI13 and
  TI14 parts of CORE-426 are separate runs.
- Python and Go test files: they have no focus marker TI04 reads, as today.
- New focus spellings that neither reader reads today: an `only` key in an options object, `suite.only`, a focus built
  through a helper, and every alias form the existing alias rule does not read.
- Any change to when `TEST_INTEGRITY_TEXT_TRUNCATED` or `TEST_INTEGRITY_INDEX_UNAVAILABLE` fires, or to its level or
  text.
- Closing the parse-mode residuals: a runner that compiles `.ts` as TSX, a focus inside text run through `eval` or
  `new Function`, and V8's HTML-like comments are documented, not handled.
- Counting two focused blocks of the same kind and name apart.
- A new signal id, message code, report field, schema change, input, setting or dependency.

## Acceptance Criteria

- **AC-1** Given a modified test file `src/user.test.ts` whose base text is `const f = it;`, `f("a", () => {`,
  `  expect(1).toBe(1);`, `});` and whose head text changes only the first line to `const f = it.only;`, with the diff
  between them and both texts in `testSources` When the check runs in mode `block` and again in mode `warn` Then
  `report.testIntegrity.signals` holds exactly one TI04 signal, for `src/user.test.ts` at line 2, of severity `block`
  in mode `block` and `warn` in mode `warn`, whose `detail` and `fix` hint are character for character those of the
  TI04 finding that `fixtures/test-integrity/TI04/block-it-only.diff` gives, and the report holds one
  `TEST_INTEGRITY_TI04` message, of level `error` in mode `block` and `warn` in mode `warn`
  - verify: integration
- **AC-2** Given two modified test files with the diff and both texts in `testSources`: one whose base text is
  `setup();`, `it("a", () => {`, `  expect(1).toBe(1);`, `});` and whose head text joins the first two lines into
  `setup(); it.only("a", () => {`, and one whose base text is `it("a", () => {`, `  expect(1).toBe(1);`, `});` and
  whose head text writes the call over two lines, `it` and then `  .only("a", () => {` When the check runs in mode
  `block` Then each file has exactly one TI04 signal, of severity `block`, at line 1, the line where its focused call
  starts
  - verify: integration
- **AC-3** Given, for each spelling `it.only`, `test.only`, `describe.only`, `test.describe.only`, `fit`, `fdescribe`,
  `context.only`, `specify.only`, `it.only.failing` and `it.concurrent.only`, one modified test file whose base text is
  `setup();`, `it("a", () => {`, `  expect(1).toBe(1);`, `});` and whose head text replaces the first two lines with
  the one line `setup(); <spelling>("a", () => {`, with the diff and both texts in `testSources` When the check runs
  in mode `block` on each Then every one of the ten files has exactly one TI04 signal, at line 1, of severity `block`
  - verify: integration
- **AC-4** Given a modified test file whose base text is `it("a", () => {`, `  expect(1).toBe(1);`, `});` and whose
  head text replaces the first line with 420 spaces followed by `it.only("a", () => {`, with the diff and both texts in
  `testSources` When the check runs in mode `block` Then `report.testIntegrity.signals` holds exactly one TI04 signal
  for that file, at line 1, of severity `block`
  - verify: integration
- **AC-5** Given a modified test file whose base text is `it("a", () => {`, `  expect(1).toBe(1);`, `});` and whose
  head text appends 5001 lines of the form `const c<i> = <i>;` and after them `it.only("b", () => {`,
  `  expect(2).toBe(2);`, `});`, with the diff and both texts in `testSources` When the check runs in mode `block` Then
  `report.testIntegrity.signals` holds exactly one TI04 signal for that file, at line 5005, of severity `block`
  - verify: integration
- **AC-6** Given three test files with their diffs and texts in `testSources`: a modified one whose head adds, inside
  the body of its one test, a template literal that spans three lines and whose middle line is
  `it.only("x", () => {});`; a modified one whose head adds above its one test a block comment that spans three lines
  and whose middle line is that same text; and an added one whose text holds that template literal inside its one test
  and no other focus spelling When the check runs in mode `block` Then the report holds no TI04 signal and no
  `TEST_INTEGRITY_TI04` message
  - verify: integration
- **AC-7** Given two modified test files with the diff and both texts in `testSources`: one whose base text is
  `setup(); it.only("a", () => {`, `  expect(1).toBe(1);`, `});` and whose head text splits the first line into
  `setup();` and `it.only("a", () => {`; and one whose base text is `describe("user", () => { it.only("a", () => {`,
  `  expect(1).toBe(1);`, `}); });` and whose head text is `describe("account", () => {`, `  it.only("a", () => {`,
  `    expect(1).toBe(1);`, `  });`, `});` When the check runs in mode `block` Then the report holds no TI04 signal for
  either file, because each focus was already there at the merge base for a test of the same kind and own name
  - verify: integration
- **AC-8** Given a modified test file whose base text is `it.only("a", () => {`, `  expect(1).toBe(1);`, `});` and
  whose head text is `describe.only("a", () => {`, `  it("b", () => {`, `    expect(1).toBe(1);`, `  });`, `});`, with
  the diff and both texts in `testSources` When the check runs in mode `block` Then `report.testIntegrity.signals`
  holds exactly one TI04 signal for that file, at line 1, of severity `block`, because a focused suite named `a` is not
  the focused test named `a` the base had
  - verify: integration
- **AC-9** Given an added test file `src/new.test.ts` whose text is `setup(); it.only("a", () => {`,
  `  expect(1).toBe(1);`, `});`, with its diff and that text on the head side of `testSources` and no file of that path
  on the base side When the check runs in mode `block` Then `report.testIntegrity.signals` holds exactly one TI04
  signal for `src/new.test.ts`, at line 1, of severity `block`
  - verify: integration
- **AC-10** Given a diff of two modified test files, `src/a.test.ts` with AC-2's first base and head text, and
  `src/b.test.ts` whose base text is `it("b", () => {`, `  expect(1).toBe(1);`, `});` and whose head text replaces the
  first line with `it.only("b", () => {`, in five variants of `testSources` that all hold both texts of
  `src/a.test.ts`: the head text of `src/b.test.ts` also holds twelve lines `const = ;`, so the index refuses it; the
  head side lists `src/b.test.ts` as dropped for `too-large`; its head text is longer than the test index's size
  limit; its base text holds the twelve broken lines; and the base side lists it as dropped for `missing` When the
  check runs in mode `block` on each variant Then `report.testIntegrity.signals` holds one TI04 signal for
  `src/a.test.ts` at line 1 and one for `src/b.test.ts` at line 1, both of severity `block`, and the report holds one
  `TEST_INTEGRITY_INDEX_UNAVAILABLE` message whose text names `src/b.test.ts`
  - verify: integration
- **AC-11** Given a modified test file of 25 lines, line `<i>` being
  `setup(); it("t<i>", () => { expect(1).toBe(1); });` in the base text and
  `setup(); it.only("t<i>", () => { expect(1).toBe(1); });` in the head text, with the diff and both texts in
  `testSources` When the check runs in mode `block` Then `report.testIntegrity.signals` holds exactly 20 TI04 signals
  for that file, at lines 1 to 20
  - verify: integration
- **AC-12** Given a temporary git repository whose base commit holds `src/user.test.ts` with the text `setup();`,
  `it("a", () => {`, `  expect(1).toBe(1);`, `});`, whose `HEAD` commit joins the first two lines into
  `setup(); it.only("a", () => {`, and whose working tree then holds the base text again, uncommitted When
  `pharn-ci check --format json --test-integrity block --base <the base commit>` runs in it Then the printed report
  holds exactly one TI04 signal, for `src/user.test.ts` at line 1 with severity `block`, and the exit code is 1
  - verify: integration
- **AC-13** Given `docs/LIMITS.md` When its "What TI04 misses" section and the "Forms at the start of a line" entry of
  "What TI03 misses" are read Then the TI04 section says that TI04 compares the focus the JS/TS test index records at
  the merge base and at `HEAD` for a test or suite of the same kind and own name, and reads the diff lines only for a
  file whose base or head index is unknown; it no longer lists, for an indexed file, a marker after another statement
  on the same line, a focus that only a changed alias declaration adds, or the 400-character and 5000-line caps as
  misses; it names as residuals that the index parses by file extension (a runner that compiles `.ts` as TSX), a focus
  inside text run through `eval` or `new Function`, V8's HTML-like comments, a focus copied onto a second block of the
  same kind and name, and that a file with an unknown index keeps the line reader's misses; and the TI03 entry limits
  the missed alias-declaration focus to a file whose index is unknown
  - verify: unit
- **AC-14** Given `docs/THREAT-MODEL.md` When residual 15 is read Then it says that TI04 decides from the JS/TS test
  index at the merge base and at `HEAD` where both sides of a file are indexed and reads the kept diff lines only as
  the fallback, and its residual sentence names a focus the index does not read (a runner that compiles `.ts` as TSX,
  text run through `eval` or `new Function`, V8's HTML-like comments) and keeps the removed-line excuse only for a
  file whose index is unknown
  - verify: unit
- **AC-15** Given `CHANGELOG.md` When its `## [Unreleased]` section is read Then one entry under a heading the section
  already has (`### Added`, `### Changed` or `### Security`) names TI04, the test index and CORE-426
  - verify: unit
- **AC-16** Given a modified test file whose base text is `setup();`, `it("a", () => {`, `  expect(1).toBe(1);`, `});`
  and whose head text replaces the first line with `setup(); ` followed by D calls of `fit` nested one inside the
  other on that one line, `fit(fit(...fit(<array>)...));`, the innermost argument being an array literal
  `[1, 1, ..., 1]` of P characters, with the diff and both texts in `testSources` When the check runs in mode `block`
  at D = 75 with P = 100,000 and at D = 300 with P = 400,000, and the two runs are measured with `measureGrowth` from
  `packages/core/test/growth.ts` Then each report holds at least one TI04 signal for that file, every one of them at
  line 1 and of severity `block`, and the measured ratio of the larger run to the smaller run is below 8, with no
  wall-clock budget
  - verify: integration
- **AC-17** Given an added test file `src/new.test.ts` whose text is `it.only("n", () => {`, `  expect(1).toBe(1);`,
  `});`, in three runs: two whose diff also holds the modified `src/a.test.ts` with AC-2's first base and head text
  and whose `testSources` hold both texts of `src/a.test.ts`, the first with twelve lines `const = ;` after the text
  of `src/new.test.ts`, so the index refuses it, the second with `src/new.test.ts` listed on the head side as dropped
  for `too-large`; and a third whose diff also holds the modified `src/b.test.ts` with AC-10's base and head text and
  whose `testSources` has an unavailable base side, so the comparison of base and head does not run When the check
  runs in mode `block` on each Then in each of the first two runs `report.testIntegrity.signals` holds one TI04 signal
  for `src/a.test.ts` at line 1 and one for `src/new.test.ts` at line 1, both of severity `block`, and the report
  holds one `TEST_INTEGRITY_INDEX_UNAVAILABLE` message whose text names `src/new.test.ts`; and in the third run it
  holds one TI04 signal for `src/b.test.ts` at line 1 and one for `src/new.test.ts` at line 1, both of severity
  `block`
  - verify: integration

## Constraints

- The signal keeps its id `TI04`, its message code `TEST_INTEGRITY_TI04`, its severities (the mode's level), its
  `detail` sentence, its fix kind and hint, its accept-label rule and the cap of 20 signals per file on the lowest line
  numbers. No schema change, no new message code, report field, input, setting or dependency.
- Every existing TI04 must-trigger and must-not-trigger fixture under `fixtures/test-integrity/TI04/` gives the same
  result as before. No existing test is weakened, skipped or deleted to go green; one that pins text or behaviour this
  SPEC changes on purpose is updated and named in the PR body (AGENTS.md rule 4).
- A focused test or suite whose own name changes still gives one signal, with or without test sources
  (`block-only-renamed.diff`); a focus removed by the change gives none.
- Never fail open: with no `testSources`, with a side of the sources unavailable, or for a file whose base or head
  index is unknown (dropped, too large, refused), TI04 gives for that file every finding it gives today, and
  `TEST_INTEGRITY_TEXT_TRUNCATED` and `TEST_INTEGRITY_INDEX_UNAVAILABLE` keep their presence, level and text in every
  case, an indexed file included.
- The focus record changes nothing another signal reads: each block's kind, name, path, lines, modifiers, body and
  assertions, the mocks and the alias maps are as before, so every other signal and `report.testIntegrity.changes`
  give the same output on every existing fixture.
- The head side is the index of the `HEAD` text that `gatherSources()` reads from git objects, never the working tree.
  The change adds no read of the working tree, no git call and no other I/O; `packages/core/src` stays pure (AGENTS.md
  rule 1).
- Recording the focus adds no second parse of a test file, and the time stays linear in the file's length.
- No test text reaches a signal or message: a finding holds a path, a line number and the existing fixed sentence.
- The precision corpus output (the frozen TypeScript and Python pull requests) is byte-identical to the run before the
  change, or the PR body lists every difference. The PR body also states the net change in source lines.
- This repository's own run stays green: a fixture named like a test file is stored as `.txt`, focus markers in test
  sources are built from parts, and no changed line of a test, source or workflow file is longer than 400 characters.
- `docs/THREAT-MODEL.md` is updated in the same PR; the `CHANGELOG.md` entry goes under an existing Unreleased
  heading; `packages/action/dist` is rebuilt (AGENTS.md rule 7).

## Assumptions

- The Linear ticket CORE-426 was not read in this run. The intent comes from the increment description and from the
  coordinator's decision notes it names (section CORE-426, with the TI04 run 1 stop decided as option (d)), which are
  files outside the repository.
- Identity is the block's kind and own name, compared as a set per file, as the line reader's name set is today: two
  blocks of one kind and name are one identity, so a focus copied onto a second block of the same kind and name stays
  a miss, and `docs/LIMITS.md` names it (AC-13).
- A name that is not a plain string (a template with substitutions, an `.each` name, another expression) is compared by
  the name text the index records for it.
- A comment is treated like a literal: with no diff line read, a focus spelling inside one gives nothing (AC-6). The
  description names only string and template literals.
- "Indexed on both sides" means the test index parsed the file's text at its old path on the base side and at its new
  path on the head side. An added file, and a file renamed from a path that is not a test file, has no base side, so
  every focus it holds at `HEAD` is new.
- The signal's line is the line where the focused call starts in the `HEAD` text, the line the index records for a
  block; for a call wrapped over lines that is the line of its head word (AC-2).
- A spelling the line reader does not read as a focus today is not required to give TI04: `suite.only`, an `only` key
  in an options object, and a chain in which another modifier wins today (`it.skip.only`, read as a skip). Leaving
  them out keeps the corpus comparison like for like.
- In an indexed file `TEST_INTEGRITY_TEXT_TRUNCATED` still fires as today when the diff reader cut the file, because
  the other line-reading signals share that message. A focus padded past a cut therefore gives a TI04 finding and the
  message (AC-4, AC-5); narrowing the message is not part of this increment.
- A file whose head side is indexed while its base side is unknown falls back to the diff lines like any other
  unknown-index file, as the description says; the `TEST_INTEGRITY_INDEX_UNAVAILABLE` message names it (AC-10).
- The existing doc test `packages/core/test/ac-ti03const-docs.test.ts` requires the phrase "TI04 reads call lines only"
  in the TI03 entry of `docs/LIMITS.md`. The entry can keep the phrase truthfully once it is limited to a file whose
  index is unknown (AC-13); if an honest edit cannot keep a pinned phrase, that pin is updated in the same PR and named
  in the PR body.
- The precision corpus re-run and the PR body are done outside this pipeline, so no criterion verifies them; they are
  constraints on the pull request.
- PHARN's gate discovery finds the `test` script (`vitest run`), so the criteria run at verify. No criterion is
  end-to-end; AC-12 uses a real temporary git repository, as the existing CLI tests do.
- AC-16 and AC-17 were appended in the one amend of this run, on the supervisor's decision over grill findings G3-1
  and G3-2 of the plan that was archived with it. AC-16 pins the Constraint that the time stays linear in the file's
  length; AC-17 pins the never-fail-open Constraint for an added file. The intent, the scope and AC-1 to AC-15 are
  unchanged.
- AC-16's bound (a ratio below 8 at four times the size, no wall-clock budget) is the limit the repository's growth
  tests use. Depth and argument grow together, because a name read that takes each focusing call's whole argument
  costs depth times argument length: a simulation in this run gave a ratio near 16 for that read and near 5 for a read
  of a bounded prefix. Both head texts are under the test index's 524,288-character limit, and today's index parses
  both.
- To meet AC-16 the name read for a focusing call may stop at a fixed bound of the argument's source. The name text
  meant by the assumption on names that are not plain strings is then that bounded text, which can differ from the
  name the index records for a block only where the argument is longer than the bound, by the same rule on both sides.
- AC-16 does not count the signals: how many findings several focusing calls on one line give, inside the cap of 20 per
  file, is the plan's choice. In AC-16 the changed line is longer than 400 characters, so
  `TEST_INTEGRITY_TEXT_TRUNCATED` fires as today; the criterion does not pin it.
- AC-17's third run holds on today's tree as well: with a side of the sources unavailable nothing is indexed and the
  line reader decides, before and after the change. The criterion as a whole fails before the build through its first
  two runs, in which `src/a.test.ts` gets no TI04 finding today (probed in this run against today's build).
- "The comparison does not run" in AC-17 is read as a side of `testSources` that is unavailable while the diff holds a
  modified test file. A modified `.py` test file with no Python interpreter stops the comparison through the same
  branch and is not pinned separately.
- In AC-17's first two runs the `TEST_INTEGRITY_INDEX_UNAVAILABLE` message is the one today's tree gives for an added
  test file whose tests cannot be read; the criterion pins that it is there and names the file, and the Constraints pin
  its level and text.
