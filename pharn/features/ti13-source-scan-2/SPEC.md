---
spec_id: ti13-source-scan-2
state: Draft
spec_content_hash: ""
spec_template: pharn-default@sha256:0ac964d307ef33dc333d1eae764877b6ea5ae4006fe3fcad4dc54ed58a0478a4
---

## Intent

Linear CORE-426, step 4 (epic N4, CORE-403). TI13 reports a coverage-ignore hint added to a JS/TS or Python source
file that is not a test file: the Istanbul, V8 and C8 ignore comments and the coverage.py no-cover pragma. Today it
decides from the added and removed lines the diff reader keeps. A kept line is cut at 400 characters and a file at
5000 changed lines, so a pull request can add a hint padded past character 400, or after 5000 changed lines, and get
no TI13 finding: the reviewer sees `TEST_INTEGRITY_TEXT_TRUNCATED`, which does not say that a hint was added, or
nothing. In the other direction, a hint the merge base already had on a line longer than 400 characters reads as
added when the change only re-indents it. And a one-line hint that the change widens to a whole-file hint on the same
line gives nothing, because the reader compares the marker without its reach.

The owner's decision for CORE-426 is that the line-reading signals decide from the state at the merge base and at
`HEAD`. TI14 and TI04 do so since their runs. For TI13 there is no such state to reuse: pharn-ci reads changed source
files today only in two narrow cases (the JS/TS modules beside an edited test file, for TI02, and the Python files at
`HEAD`, for TI12). So this increment adds one committed, capped read of the changed source files at the merge base
and at `HEAD`, and TI13 counts the hints in each copy with today's patterns, line by line and with no tokenizer (the
first TI04 run stopped on a tokenizer that disagreed with the parser). The diff-line reader stays as the fallback for
a file whose base or head copy is unknown, so the check never fails open.

This is the second run of the increment. The first one (`ti13-source-scan`) stopped before any code was written: in
each of three plan rounds the review found an existing test whose result the new git read changes and that the plan
did not list. A prototype of the read and of the count rule was then run against the whole test suite at commit
7bedd15b. It broke exactly three existing tests besides the dist-freshness tests. This SPEC names the three and how
each is narrowed, so that the plan lists them from its first round.

## Scope

**In scope:**

- A read of its own in `gatherSources()`: the text of each JS/TS and Python source file that is not a test file and
  that the diff adds, modifies or renames, at the merge base (at the file's old path) and at `HEAD` (at its new path),
  from committed git objects, never the working tree. It runs only with a diff read from local git and a
  test-integrity mode that is not `off`, and it makes no git call when the diff holds no such file.
- Caps on that read, decided in core from object types and sizes before any file text is read: a file count, a size
  per file and a size in all, per side. A file past a cap, absent, not a blob or not text is dropped with a reason,
  as in the other committed reads.
- What the read logs: it uses the revisions the run already resolved. When they did not resolve it logs nothing,
  because the read of the test sources already logged that reason. When they resolved and git then fails, it logs one
  line of its own that names TI13 and the failed git step.
- A new optional input of `check()`, called the source copies in this SPEC, that carries those texts and drops in the
  shape `testSources` has. `pharn-ci check` and the Action pass what `gatherSources()` returns.
- The scan: today's two marker patterns, applied to every line of each copy as a diff line is read today (the first
  hint of a line counts; a hint inside a string counts; no tokenizer). A hint has a family (Istanbul, V8, C8, or the
  coverage.py pragma) and a kind (it reaches one line or one branch, or it reaches more: a whole file, a range, or no
  reach word that today's rule reads).
- The decision, for a file whose copies are known: for each family and kind, a count at `HEAD` above the count at the
  merge base gives one TI13 finding per extra hint, at the head line of a hint of that family and kind. The findings
  sit on lines that the change adds; when more such lines exist than the count rose, the lowest lines are excused
  first, as the removed-line rule excuses them today. So a hint that moves inside the file gives none and a second
  copy gives one. A renamed file compares the base text at its old path with the head text at its new path. An added
  file needs only its head copy: every hint in it is extra.
- The fallback: a modified or renamed file whose base or head copy is unknown, and an added file whose head copy is
  unknown, is decided by today's diff-line reader, with every finding and message it gives today.
- The three existing tests that the new read changes the result of are narrowed to the read each was written for,
  with their expectations unchanged (Constraints names them).
- `docs/LIMITS.md` and `docs/THREAT-MODEL.md` say what TI13 now reads and what it still misses; `CHANGELOG.md` gains a
  line; the action dist is rebuilt.

**Out of scope (non-goals):**

- Every other signal, and the TI11 part of CORE-426, which is a separate run.
- New hint spellings: `node:coverage` comments, `# pragma: no branch`, a custom `exclude_lines` pattern, `.nycrc` and
  `.coveragerc` settings stay unread, as today.
- Reading the syntax: a hint inside a string or a template literal still counts, and a hint on a later line of a block
  comment with no comment start of its own is still missed.
- Test files, files that are not JS/TS or Python, deleted files, files the diff shows as binary and files the merge
  base's `.gitattributes` marks vendored: they give no TI13, as today.
- Any change to when `TEST_INTEGRITY_TEXT_TRUNCATED` fires, or to its level or text, a file whose copies are read
  included.
- Copies for a diff that did not come from local git (the GitHub compare API, PR-number mode): those runs keep the
  diff-line reader.
- Reading a source file the diff does not touch, and following a hint that moves to another file (it reads as added
  there, as today).
- Counting two hints on one line apart, and telling a narrowed reach from a new hint.
- A new signal id, message code, report field, schema change, action input, config key or dependency, and any change
  to the caps or the order of the other committed reads.
- A change to any existing test other than the three that Constraints names. `packages/cli/test/fake-deps.ts`,
  `packages/cli/test/main.test.ts` and `packages/cli/test/exclude.test.ts` stay as they are.
- A `docs/LIMITS.md` entry for copies built by hand for `check()` that disagree with the diff (owner decision; see
  Constraints).

## Acceptance Criteria

- **AC-1** Given a diff that modifies `src/app.ts` and `src/app.py`, with both texts of each in the source copies
  given to `check()`: the base text of `src/app.ts` is `export function a() {`, `  return 1;`, `}` and its head text
  appends a fourth line of 420 spaces followed by `/* v8 ignore start */` and a fifth line `export const b = 2;`; the
  base text of `src/app.py` is `x = 1`, `y = 2` and its head text replaces the second line with `y = 2`, 420 spaces
  and `# pragma: no cover` When the check runs in mode `block` and again in mode `warn` Then
  `report.testIntegrity.signals` holds exactly two TI13 signals, one for `src/app.ts` at line 4 and one for
  `src/app.py` at line 2, each of severity `block` in mode `block` and `warn` in mode `warn`; the `detail` and the
  `fix` of the first equal those of the TI13 signal that `fixtures/test-integrity/TI13/block-v8-next.diff` gives, and
  those of the second equal those of the signal that `fixtures/test-integrity/TI13/block-pragma-no-cover.diff` gives;
  and the report holds one `TEST_INTEGRITY_TI13` message, of level `error` in mode `block` and `warn` in mode `warn`
  - verify: integration
- **AC-2** Given a modified `src/app.ts` whose base text is `export function a() {`, `  return 1;`, `}` and whose head
  text appends 5001 lines of the form `const c<i> = <i>;`, then `/* istanbul ignore next */`, then
  `export function b() {}`, with the diff and both texts in the source copies When the check runs in mode `block` Then
  `report.testIntegrity.signals` holds exactly one TI13 signal, for `src/app.ts` at line 5005, of severity `block`
  - verify: integration
- **AC-3** Given two modified files with the diff and both texts in the source copies: `src/a.ts`, whose base text is
  a first line of 420 spaces followed by `/* istanbul ignore next */` and a second line `export function a() {}`, and
  whose head text writes the first line without the 420 spaces; and `src/b.ts`, whose base text is
  `/* istanbul ignore next */`, `export function a() {}`, `export function b() {}` and whose head text is
  `export function a() {}`, `/* istanbul ignore next */`, `export function b() {}`, `/* istanbul ignore next */`,
  `export function c() {}` When the check runs in mode `block` Then the report holds no TI13 signal for `src/a.ts`,
  whose one hint was already there at the merge base, and exactly one TI13 signal for `src/b.ts`, at line 4 and of
  severity `block`: the hint at line 2 is the moved one and the hint at line 4 is the second copy
  - verify: integration
- **AC-4** Given a modified `src/a.ts` whose base text is `/* istanbul ignore next */`, `export function a() {}` and
  whose head text replaces the first line with `/* istanbul ignore file */`, with the diff and both texts in the
  source copies When the check runs in mode `block` Then `report.testIntegrity.signals` holds exactly one TI13
  signal, for `src/a.ts` at line 1 and of severity `block`, because the file holds one more Istanbul hint that reaches
  past one line than it held at the merge base
  - verify: integration
- **AC-5** Given a diff that renames `src/old.ts` to `src/new.ts`, with the base text in the source copies under
  `src/old.ts` and the head text under `src/new.ts`: the base text is a first line of 420 spaces followed by
  `/* c8 ignore next */`, then `export function a() {}`, `export function b() {}`, and the head text is
  `/* c8 ignore next */`, `export function a() {}`, a third line of 420 spaces followed by `/* c8 ignore next */`,
  and `export function b() {}` When the check runs in mode `block` Then `report.testIntegrity.signals` holds exactly
  one TI13 signal, for `src/new.ts` at line 3 and of severity `block`, and none at line 1
  - verify: integration
- **AC-6** Given a diff that adds `src/new.py`, whose text is `import sys` and a second line `x = 1` followed by 420
  spaces and `# pragma: no cover`, and `src/new.ts`, whose text is `/* istanbul ignore next */`,
  `export function a() {}` and a third line of 420 spaces followed by `/* istanbul ignore file */`, with both texts
  on the head side of the source copies and no file of either path on the base side When the check runs in mode
  `block` and again in mode `warn` Then in both modes `report.testIntegrity.signals` holds exactly three TI13
  signals: one for `src/new.py` at line 2 of severity `warn`, one for `src/new.ts` at line 1 of severity `warn`, and
  one for `src/new.ts` at line 3, of severity `block` in mode `block` and `warn` in mode `warn`
  - verify: integration
- **AC-7** Given a diff of two modified files: `src/a.ts`, whose base text is `export function a() {`, `  return 1;`,
  `}` and whose head text appends a fourth line of 420 spaces followed by `/* v8 ignore start */`; and `src/b.ts`,
  with the same base text, whose head text appends a fourth line `/* istanbul ignore next */` and a fifth line of 420
  spaces followed by `/* istanbul ignore next */`; in six variants of the source copies that all hold both texts of
  `src/a.ts`: the head side lists `src/b.ts` as dropped for `too-large`, for `over-file-cap`, for `over-total-cap` or
  for `binary` while the base side holds its text, or the base side lists it as dropped for `missing` or for
  `too-large` while the head side holds its text When the check runs in mode `block` on each variant Then
  `report.testIntegrity.signals` holds exactly two TI13 signals, one for `src/a.ts` at line 4 and one for `src/b.ts`
  at line 4, both of severity `block`, and the report holds one `TEST_INTEGRITY_TEXT_TRUNCATED` message, of level
  `error`, whose text names `src/b.ts`
  - verify: integration
- **AC-8** Given a modified `src/app.ts` of 25 lines, line `<i>` being `export const v<i> = <i>;` in the base text and
  the same text followed by 420 spaces and `/* istanbul ignore next */` in the head text, with the diff and both
  texts in the source copies When the check runs in mode `block` Then `report.testIntegrity.signals` holds exactly 20
  TI13 signals for that file, at lines 1 to 20
  - verify: integration
- **AC-9** Given a modified `src/app.ts` whose base text is `export function a() {`, `  return 1;`, `}` and whose head
  text appends a fourth line of 420 spaces followed by `const s = "/* istanbul ignore next */";`, with the diff and
  both texts in the source copies When the check runs in mode `block` Then `report.testIntegrity.signals` holds
  exactly one TI13 signal, for `src/app.ts` at line 4 and of severity `block`: a hint inside a string counts, as it
  does on a diff line today
  - verify: integration
- **AC-10** Given a temporary git repository whose base commit holds `src/app.ts` with the text
  `export function a() {`, `  return 1;`, `}`, whose `HEAD` commit appends a fourth line of 420 spaces followed by
  `/* istanbul ignore next */` and a fifth line `export const b = 2;`, and whose working tree then holds the base
  text again, uncommitted When `pharn-ci check --format json --test-integrity block --base <the base commit>` runs in
  it Then the printed report holds exactly one TI13 signal, for `src/app.ts` at line 4 with severity `block`, and the
  exit code is 1
  - verify: integration
- **AC-11** Given a temporary git repository whose base commit holds `src/app.ts` with the text
  `export function a() {`, `  return 1;`, `}` and 200 test files `src/t<i>.test.ts`, each with the text
  `it("a", () => {`, `  expect(1).toBe(1);`, `});`, and whose `HEAD` commit appends `it("b", () => {`,
  `  expect(2).toBe(2);`, `});` to every one of the 200 test files and appends to `src/app.ts` a fourth line of 420
  spaces followed by `/* istanbul ignore next */` and a fifth line `export const b = 2;` When
  `pharn-ci check --format json --test-integrity block --base <the base commit>` runs in it Then the printed report
  holds exactly one TI13 signal, for `src/app.ts` at line 4 with severity `block`, and no
  `TEST_INTEGRITY_INDEX_UNAVAILABLE` message: the source file and the 200 test files do not share one file cap
  - verify: integration
- **AC-12** Given a temporary git repository whose base commit holds `src/app.ts` with the text
  `export function a() {`, `  return 1;`, `}` and `src/big.ts` with a text of more than 524,288 bytes made of lines
  of the form `export const v<i> = <i>;`, and whose `HEAD` commit appends to each of the two files a line of 420
  spaces followed by `/* istanbul ignore next */` and a last line `export const z = 0;` When
  `pharn-ci check --format json --test-integrity block --base <the base commit>` runs in it Then the printed report
  holds exactly one TI13 signal, for `src/app.ts` at line 4 with severity `block`, and none for `src/big.ts`; it holds
  one `TEST_INTEGRITY_TEXT_TRUNCATED` message, of level `error`, whose text names `src/big.ts`; and the exit code
  is 1
  - verify: integration
- **AC-13** Given a modified `src/app.ts` whose base text is `export function a() {`, `  return 1;`, `}`, in two
  shapes of head text, each with the diff and both texts in the source copies: the base text followed by N lines
  `f();` and a last line `/* istanbul ignore next */`, at N = 25,000 and at N = 100,000; and the base text followed
  by one fourth line made of K copies of the twelve characters `// istanbul ` and then `/* istanbul ignore next */`,
  at K = 10,000 and at K = 40,000 When the check runs in mode `block` on each of the four inputs, and the two runs of
  each shape are measured with `measureGrowth` from `packages/core/test/growth.ts` Then each report holds exactly
  one TI13 signal for `src/app.ts`, of severity `block`, at line N + 4 in the first shape and at line 4 in the second,
  and for each shape the measured ratio of the larger run to the smaller run is below 8, with no wall-clock budget
  - verify: integration
- **AC-14** Given a temporary git repository whose base commit holds `src/app.ts` with the text
  `export function a() {`, `  return 1;`, `}` and whose `HEAD` commit appends a fourth line
  `/* istanbul ignore next */` and a fifth line `export const b = 2;`, and the CLI's `main()` called with deps whose
  `gitBatch` rejects with an error whose message is `boom` for every call whose input names `src/app.ts` and passes
  every other call to git When `check --format json --test-integrity block --base <the base commit>` runs through it
  Then the text written to stderr holds exactly one line that contains `TI13`, and that line starts with
  `pharn-ci: could not read`, names the failed `git cat-file` step and holds `boom`; the printed report holds exactly
  one TI13 signal, for `src/app.ts` at line 4 with severity `block`, which the diff-line reader gives; and the exit
  code is 1
  - verify: integration
- **AC-15** Given `docs/LIMITS.md` When its "What TI13 misses" section and the opening paragraph of section 8 are
  read Then the TI13 section says that TI13 compares, per family and per reach, the hints counted in the text of the
  file at the merge base and at `HEAD`, and reads the diff lines only for a file whose base or head copy is unknown;
  it no longer lists the 400-character and 5000-line caps of the kept text as a miss for a file whose copies are
  read; it names as residuals a hint inside a string, a hint on a later line of a block comment, two hints on one
  line counted as one, a hint removed elsewhere in the same file that excuses an added one of the same family and
  reach, a reach narrowed from a whole file or a range to one line that reads as a new one-line hint, a hint moved to
  another file that reads as added, and that a file whose copy is unknown and a run whose diff did not come from
  local git keep the line reader's misses and caps; it still holds the sentence
  ``A diff that reaches `check()` already parsed without kept text yields no TI13.``; and the opening paragraph of
  section 8 states no count of the reads that have caps (the words `Four reads` are gone), and names both the read of
  the changed Python source files at `HEAD` for TI12 and the read of the changed JS/TS and Python source files at the
  merge base and at `HEAD` for TI13, with the caps of the test sources
  - verify: unit
- **AC-16** Given `docs/THREAT-MODEL.md` When the table of rows that holds C2 and C11, and residual 16, are read Then
  a row of that table names the text of the changed JS/TS and Python source files read from git at the merge base
  and at `HEAD` for TI13, in the CLI and the Action, from a local diff only, and says that the read is capped per
  side by file count, bytes per file and bytes in all, that the text is scanned line by line in time linear in its
  length and is never parsed or run, and that none of it reaches the report; and residual 16 says that TI13 decides
  from those two copies and reads the kept diff lines only for a file whose copy is unknown
  - verify: unit
- **AC-17** Given `CHANGELOG.md` When its `## [Unreleased]` section is read Then one entry under a heading the
  section already has (`### Added`, `### Changed`, `### Fixed` or `### Security`) names TI13, the text of the changed
  source files at the merge base and at `HEAD`, and CORE-426
  - verify: unit

## Constraints

- The signal keeps its id `TI13`, its message code `TEST_INTEGRITY_TI13`, its severities (the mode's level, and
  `warn` for a hint that reaches one line or one branch in a file the change adds), its four `detail` sentences, its
  fix kind and hint, its accept-label rule and the cap of 20 signals per file on the lowest line numbers. No schema
  change, no new message code, report field, action input, config key or dependency.
- Every existing TI13 must-trigger and must-not-trigger fixture under `fixtures/test-integrity/TI13/` gives the same
  result as before.
- Exactly three existing tests change. Each is narrowed to the read it was written for, keeps its expectation, and
  is named in the PR body (AGENTS.md rule 4). They are the three that the prototype broke at commit 7bedd15b:
  - `packages/node-io/test/gather-subject-sources.test.ts`, line 167 today ("leaves subjectSources absent when
    nothing is selected"): the batch input of the TI13 read is taken out before the subject read is judged. The test
    never asserts that this input appears exactly once, because in the `subject` repository the subject read sends
    byte-identical input: it removes one occurrence, or it counts per case (two in `subject`, one in `sourceOnly`).
  - `packages/node-io/test/ti12-python-sources-gather.test.ts`, line 128 today: the batch call count becomes the
    control's count plus the two calls of the TI13 read, and the TI12 read's request for `pkg/mod.py` at `HEAD` alone
    stays absent.
  - `packages/cli/test/ac-secrets-cli.test.ts`, line 107 today ("no cat-file call" for the plain repository): the
    test's CLI runner records the batch inputs as well as the arguments, the assertion becomes that no `cat-file`
    input names an agent config path, and both assertions about the A7 messages stay.
- No other existing test changes, and none is weakened, skipped or deleted. A test outside the plan's files that
  fails is a stop for the run, not a reason to widen the plan.
- The read adds no log line when the run's revisions did not resolve, so the lines a run logs then are the ones it
  logs today, and `packages/cli/test/fake-deps.ts`, `packages/cli/test/main.test.ts` and
  `packages/cli/test/exclude.test.ts` pass unchanged. A log line names a reason, never file text.
- Never fail open: with no source copies, with a side of them unavailable, and for a file whose needed copy is unknown
  (dropped for any reason, or absent from the copies), TI13 gives for that file every finding it gives today, and
  `TEST_INTEGRITY_TEXT_TRUNCATED` keeps its presence, level and text in every case, a file whose copies are read
  included. A run whose diff came from the GitHub compare API or from PR-number mode gives what it gives today. A
  diff that reaches `check()` already parsed without kept text yields no TI13, as today.
- Both copies are committed state: the base side at the merge base of the run's base and `HEAD`, the head side at
  `HEAD`, read from git objects with the batch calls the other committed reads use. The change adds no read of the
  working tree and no network call; a blob that is not local in a partial clone reads as missing, never fetched.
  `packages/core/src` stays pure (AGENTS.md rule 1): core decides the plan of the read from object types and sizes,
  and node-io reads.
- The read is one of its own: it takes no place under the file or byte caps of the test files, the workflow copies,
  the subject modules, the Python source files or any other read, and none of them takes a place under its caps. Its
  caps are per side and none is larger than the test sources' caps: 200 files, 524,288 bytes per file, 16,777,216
  bytes in all. So the read can make the job hold at most another 16 MiB of text per side.
- The cost of the read, as the first run of this increment measured it on 2026-12-10 at the same base commit, on the
  frozen precision corpus (the 600 TypeScript pull requests of `fixtures/corpus/` and the 600 Python pull requests of
  `docs/precision/corpus-python/`, from the corpus runner's cached clones, with core's own diff reader and file
  selectors and no network): 712 of the 1,200 pull requests change at least one file TI13 reads, and the other 488
  make no git call. Files read at `HEAD` per pull request: median 1, 90th percentile 3, 99th percentile 26, largest
  817. Bytes of both sides together per pull request: median 3,337, 90th percentile 164,053, 99th percentile
  1,593,399, largest 7,847,394 (5,573,298 at `HEAD`); 107 MB over the whole corpus, in 3,655 head copies and 2,332
  base copies. No pull request reaches the 16,777,216-byte cap. Three pull requests, all of shadcn-ui/ui (11208,
  11758 and 12307, with 817, 388 and 330 files), pass the 200-file cap, and 13 copies in five pull requests of that
  repository pass the per-file cap (the largest is 1,104,803 bytes). Reading the copies took a median of 34 ms per
  pull request, 69 ms at the 99th percentile and 96 ms at most, with three git processes where the product needs
  two; the scan took under 0.1 ms at the median, 3.4 ms at the 99th percentile and 21 ms at most (163,022 lines).
  Those times are from a run at a host load average near 3; a first run at a load average near 100 gave 75 ms,
  266 ms and 503 ms for the read and 25 ms at most for the scan, with the same counts.
- Why that cost is acceptable: the read is bounded by the caps whatever a pull request holds; it is two local git
  calls for a run that already ran `git diff` over the same files, and none when no source file changed; at the
  measured sizes it adds about a tenth of a second to the largest pull request of the corpus; and a file past a cap
  loses nothing, because it is judged from the diff lines exactly as today. The files past a cap are in six pull
  requests of one repository, and today's reader gives no TI13 finding in any of them.
- The scan's time is linear in the length of each copy, with no nested quantifier and no backtracking that grows with
  the line (AC-13); the copies are never parsed, compiled or run.
- No source text reaches a signal or message: a finding holds a path, a line number and one of the four fixed
  sentences.
- The PLAN states that copies built by hand for `check()` that disagree with the diff can place a finding on a line
  the change did not add, and that a real run takes both copies and the diff from the same git objects, so this
  cannot happen there. `docs/LIMITS.md` gets no entry for it (owner decision).
- The precision corpus output (the frozen TypeScript and Python pull requests) is byte-identical to the run before
  the change, or the PR body lists every difference. The PR body also states the net change in source lines.
- Line-reading code that nothing uses after the change is deleted. The diff-line reader of TI13, the kept text of
  source files and the tail scan's TI13 spellings stay while the fallback and the truncation message read them.
- This repository's own run stays green: every hint in a test or source file is built from parts, a fixture named
  like a source or test file is stored as `.txt`, and no changed line of a test, source or workflow file is longer
  than 400 characters.
- `docs/THREAT-MODEL.md` is updated in the same PR; the `CHANGELOG.md` entry goes under an existing Unreleased
  heading; `packages/action/dist` is rebuilt (AGENTS.md rule 7).

## Assumptions

- The Linear ticket CORE-426 was not read in this run. The intent comes from the increment description and from the
  three notes it names (the coordinator's decisions, section CORE-426; the shared brief; the stop note of the first
  run), which are files outside the repository and were read as data. The first run's SPEC, kept beside the stop
  note, was read as data too.
- The cost figures in Constraints were not measured again in this run: they are the first run's, taken from its SPEC,
  at the same base commit (7bedd15b, which is this worktree's `HEAD`). The prototype result (three broken tests
  besides dist freshness) is the stop note's and was not re-run here either. This run read the three tests and
  confirmed the lines and assertions the description cites.
- "Kind" in the description is read as the reach the new-file rule already tells apart: a hint that reaches one line
  or one branch (the Python pragma, and an Istanbul, V8 or C8 hint whose word is `next` without a count, `if` or
  `else`) or a hint that reaches more (`file`, `start`, `stop`, `next` with a count, or no such word). The comment
  style is not part of the key, so `//` and `/*` spellings of one tool are one family, and the pragma's spellings are
  one hint, as today.
- Counting per family and kind differs from today's reader in three ways, each only for a file whose copies are
  known: a one-line hint widened to a whole-file or range hint in place is a finding (AC-4; today it is none); a
  reach narrowed from a file or a range to one line is a finding too, because the one-line count rises (today it is
  none), and `docs/LIMITS.md` names it (AC-15); and a hint respelled from `/*` to `//` in place is no finding (today
  it is one). No criterion pins the last two. All three were probed on today's tree in this run.
- The line of a finding: the description says "at its head line". This SPEC reads it as a head line the change adds
  that holds a hint of that family and kind, with the lowest such lines excused first when there are more of them
  than extra hints. That is the line today's reader reports wherever both see the whole diff (probed in this run:
  today's tree gives line 4 for `src/b.ts` of AC-3). In a real run the count cannot rise by more than the number of
  added lines that hold such a hint, because the copies and the diff come from the same commits.
- A copy is known when the source copies hold its text on that side. A modified or renamed file needs both copies; an
  added file needs only its head copy, and a file renamed from a path that is not a source file is still compared
  with the text at its old path. Both copies are scanned with the patterns of the file's new path.
- Lines are counted as git counts them, split at line feeds, so the line numbers of a copy agree with the diff's.
- The cap values are not given in the description. This SPEC takes the test sources' three values as the upper bound,
  as the workflow and subject-module reads do, and the cost in Constraints was measured against them. Which files are
  dropped first when a side passes the file-count cap is the plan's choice.
- The name and place of the `check()` input that carries the source copies is the plan's choice. The criteria call
  it the source copies and give it the shape of `testSources`: per side, files with a path and a text and dropped
  paths with a reason, or an unavailable marker.
- The wording of the log line of AC-14 beyond what the criterion pins is the plan's choice. The criterion follows the
  lines the other committed reads log today (`pharn-ci: could not read <what> from git, so <effect>: <reason>`, where
  the reason names the failed `git cat-file` step and the first line of its error).
- The LIMITS sentence about a diff parsed without kept text stays because the behaviour stays: such a diff gives no
  TI13, with or without source copies. The CLI and the Action always pass a diff parsed with its kept text.
- `TEST_INTEGRITY_TEXT_TRUNCATED` keeps firing for a cut source file whose copies are read, as it does for TI04 and
  TI14 after their runs. So a padded hint gives a TI13 finding and the message (AC-1, AC-2, AC-8, AC-9 do not pin the
  message). Narrowing the message for source files is not part of this increment.
- Every criterion fails on today's tree. Probed in this run with today's `check()` (the core dist built from this
  commit) on the diffs of AC-1 to AC-9 and AC-13: every padded hint and the hint past line 5000 give no TI13, the
  widened hint of AC-4 gives none, the re-indented hint of AC-3 and the renamed file of AC-5 give one at line 1, the
  added files of AC-6 give one signal where the criterion asks for three, and both shapes of AC-13 give none. AC-7
  and AC-12 hold in part today (the finding the diff-line reader gives for `src/b.ts`, and the message for
  `src/big.ts`); each fails as a whole through the file whose copies are read. AC-14's finding and exit code are
  today's; it fails through the log line, which nothing writes today. AC-10, AC-11, AC-12 and AC-14 were not run
  through the CLI in this run: they rest on the same diff reader, which the CLI feeds with `git diff` of the two
  commits.
- AC-11 shows the separate budget through the test files' own cap of 200 files: in one shared read of 201 files,
  either the source file or a test file would be dropped, and the criterion excludes both outcomes.
- AC-13's bound (a ratio below 8 at four times the size, no wall-clock budget) is the limit the repository's growth
  tests use. Today's `check()` is linear on both shapes (probed in this run at a host load average near 10: 18.0 ms
  and 49.2 ms of CPU time for the first, 5.4 ms and 9.1 ms for the second), and both head texts are under 524,288
  bytes. In both shapes the diff reader cuts the file, so `TEST_INTEGRITY_TEXT_TRUNCATED` fires as today; the
  criterion does not pin it.
- AC-14 makes only the TI13 read fail: no other read of that run names `src/app.ts`, because the change touches no
  test file, manifest, workflow or agent file.
- The precision corpus re-run and the PR body are done outside this pipeline, so no criterion verifies them; they
  are constraints on the pull request.
- `AGENTS.md` and `CLAUDE.md` describe what `gatherSources()` reads. They are instruction files, and this SPEC asks
  for no write to them; bringing their sentence up to date is a follow-up for a person if no plan here may scope it.
- PHARN's gate discovery finds the `test` script (`vitest run`), so the criteria run at verify. No criterion is
  end-to-end; AC-10, AC-11, AC-12 and AC-14 use a real temporary git repository, as the existing CLI tests do.
