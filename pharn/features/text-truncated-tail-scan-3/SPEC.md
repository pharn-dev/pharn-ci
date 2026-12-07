---
spec_id: text-truncated-tail-scan-3
state: Approved
spec_content_hash: "d32d7db823697af52fc21fc98d5ce916d5de9a9105ef9e1032a383fdad8fe01b"
spec_template: pharn-default@sha256:0ac964d307ef33dc333d1eae764877b6ea5ae4006fe3fcad4dc54ed58a0478a4
---

## Intent

F7, a follow-up of CORE-400 (epic N1), third run. Since CORE-406, a file a test-integrity signal reads is named in
`TEST_INTEGRITY_TEXT_TRUNCATED` when one of its added lines is longer than 400 characters and holds anything but
white space past character 400, and since CORE-407 that message is an error in mode `block`. The full precision
re-run after N1 (N1.10, `docs/PRECISION.md`, "Full re-run after N1 (2026-12-06)") found that this error blocked 7 of
the 1,200 frozen pull requests: 6 of the 600 TypeScript ones, which is 1.0 % and therefore at the bar a blocking rule
must stay under, and 1 of the 600 Python ones. All seven are false blocks. Every cut was at a line whose text past
character 400 holds nothing a signal reads: Tailwind class strings, SVG path data, prose, a regular expression,
generated or vendored files. A maintainer of such a repository gets a failed check on an ordinary pull request, and
the only ways past it are the accept label and mode `warn`.

The repository owner decided not to demote the error to a warning, because that would reopen the padding bypass
CORE-406 closed (a marker placed past character 400, where no signal sees it). The error is to become precise
instead: the 400-character cap stays, the signals read what they read today, and the part of a long added line past
the cap is looked at once, only to decide whether the line could hold something a line-reading signal reacts to.

The first run of this increment stopped before the build. Its rule had three marking cases, and the review found a
padded form that lost the error under them: a matcher name padded past character 400 inside an `expect.extend(`
object has no fixed spelling, so no token list can find it, and TI17, a block signal, then misses the always-true
matcher without any message. The owner decided that a block signal must never lose the cut error to padding, so
this is a fourth marking case and not an accepted limit. The same review found that a marker that starts before
character 400 and ends after it (an operand inside a quoted key, a call whose closing bracket is past the cap) must
mark the file too. The second run wrote that rule down and stopped before its review, because the project's test
gate was red on the starting tree under host load; nothing in that run judged the rule itself.

The outcome wanted is a false-block rate under 1 % on the TypeScript corpus, measured again, with every padded
marker still failing a `block` gate.

## Scope

**In scope:**

- The rule that decides whether an added line longer than 400 characters marks its file for
  `TEST_INTEGRITY_TEXT_TRUNCATED`. Such a line marks its file in four cases only:
  1. In a code file (a test file in JS/TS, Python or Go that the message names, or a JavaScript, TypeScript or
     Python source file): the line holds a marker in its tail (the part past character 400) or across the cap. That
     is a token a line-reading signal reacts to anywhere in the tail, a token that starts before character 400 and
     ends after it, or a token in the first 400 characters whose reader is still reading at character 400, which
     includes every line where a quote or a bracket (`(`, `[`, `{`) opened after that token is still open there.
  2. In a code file: the line is longer than the scan bound of 64 KiB.
  3. In a command or config file (a workflow file, a `package.json` the message names, a pytest config file and the
     pharn-ci config in use): the rule of CORE-406, unchanged. Any character other than a space, a tab or a carriage
     return past character 400 marks the file.
  4. In a JS/TS test file whose kept added text holds the matcher-definition call `expect.extend(`: the rule of
     CORE-406, unchanged, whatever the tail of the long line holds and wherever the long line is in the file.
- The token list of the scan: it comes from the trigger tables the line-reading signals themselves export (TI03
  with its exit calls and the Go skip reader, TI04, TI08's inline-snapshot rule, TI13, TI16, and TI17 with its
  self-comparison, always-true, wildcard-expected and runner-shadow readers), plus the names the file's own alias
  map binds to a skip or a focus. The Python `def` keyword that TI17's helper reader matches is one of the tokens.
- Must-not-trigger cases modelled on the corpus false blocks (a long Tailwind class string in a source file and in a
  test file that has no `expect.extend(`, SVG path data, a long regular expression literal, a long prose line in a
  test file, a minified line with no marker) and must-trigger cases (a skip, a focus, an exit call, a lint
  suppression, a self-comparison, a coverage-ignore comment, an inline-snapshot call, a helper definition, in JS/TS,
  Python and Go; a marker across the cap; a padded matcher name inside an `expect.extend(` object), through
  `check()`, the CLI and the Action.
- A new measurement of the 600 frozen TypeScript pull requests with the built CLI, by the recorder method of "Full
  re-run after N1", with its review CSV committed and the count and rate recorded in `docs/PRECISION.md`.
- The passages that describe the cut: `docs/LIMITS.md` section 8 (Size limits, the "The diff." item), the
  `TEST_INTEGRITY_TEXT_TRUNCATED` row of `docs/output.md`, the paragraph of `docs/checks/test-integrity.md` about a
  file cut at a long line, and `docs/THREAT-MODEL.md` (the scan is a new read of untrusted diff text).
- A line under **Unreleased** in `CHANGELOG.md`, and the rebuilt `packages/action/dist`.
- The existing tests that use a long line with no token as a stand-in for "a line that is cut" (Constraints): each
  takes the input or the expectation the new rule gives it.

**Out of scope (non-goals):**

- Raising or removing the 400-character line cap or the 5000-line cap. No signal reads more text than today: the
  scan answers only whether the line could hold a marker, and no signal reports from it.
- Demoting `TEST_INTEGRITY_TEXT_TRUNCATED` to a warning, or changing its level rule, the accept label, mode `warn`
  or mode `off`.
- A file cut past 5000 changed lines: it is named as today, generated files included, so the one corpus pull request
  blocked for that reason stays blocked.
- A new message code, a change to the message text or its fix hint, or any change to the Report v2 schema.
- Which kinds of file the message names, the vendored exemption (CORE-603) and the rule that a long line only on the
  removed side does not mark a file.
- A new signal, or a change to what any test-integrity signal reports.
- `INJECTION_TEXT_TRUNCATED` and the prompt-injection scan.
- A config key, an action input or any other setting that leaves a file or a line out of the cut.
- A new run of the Python corpus (its rate, 0.2 %, is under the bar, and the new rule can only remove errors).
- The vendored skill reference `.agents/skills/pharn-ci-explain/references/codes.md`.
- The files of the first and second runs in `pharn/features/text-truncated-tail-scan/` and
  `pharn/features/text-truncated-tail-scan-2/`: they are read as input and left as they are.

## Acceptance Criteria

- **AC-1** Given, one at a time, a diff that modifies exactly one file by adding one line, for each of these six
  file and line pairs, where C is the class list made of the three parts
  `inline-flex items-center gap-1 rounded-md border px-2 text-xs`,
  `disabled:pointer-events-none aria-disabled:opacity-50` and
  `data-disabled:opacity-50 data-exiting:animate-out` joined by single spaces, and that list written five times
  with one space between: `src/components/badge.tsx` with two spaces, `className="`, C and `"`;
  `src/transform.test.ts` with four spaces, `const input = "`, C and `";`; `src/icons/logo.tsx` with four spaces,
  `<path d="`, the path data `M12 2.5c-5.2 0-9.5 4.3-9.5 9.5s4.3 9.5 9.5 9.5 9.5-4.3 9.5-9.5S17.2 2.5 12 2.5z`
  written ten times with one space between, and `" />`; `src/utils/compress.ts` with two spaces,
  `/^\s*(?:text\/[^;\s]+|application\/(?:`, the sixty names `x-type-1` to `x-type-60` joined by `|`, and
  `))(?:[;\s]|$)/i,`; `src/render.test.ts` with four spaces, `const input = "`, the sentence made of
  `The test renders the card as described in the docs;` and
  `we expect the header to stay and it should not exit early.` joined by one space, that sentence written six
  times with one space between, and `";`; and `src/bundle.test.js` with `a=1;` written 150 times
  When `check()` runs in test-integrity mode `block` with threshold null
  Then every one of the six lines is at least 600 characters long, and each report carries no
  `TEST_INTEGRITY_TEXT_TRUNCATED` message and its verdict is not `fail`
  - verify: unit
- **AC-2** Given, for each of these twelve file and marker pairs, two diffs that each modify exactly that file by
  adding one line of 420 spaces followed by a text, the text being `log("runs");` in the first diff and the marker
  in the second: `src/focus.test.ts` and `it.only("runs", () => {});`; `src/skip.test.ts` and
  `it.skip("runs", () => {});`; `src/exit.test.ts` and `process.exit(0);`; `src/lint.test.ts` and
  `// eslint-disable-next-line no-console`; `src/self.test.ts` and `expect(total).toBe(total);`;
  `src/snap.test.ts` and `view.xtoMatchInlineSnapshot();`; `tests/test_self.py` and `assert total == total`;
  `tests/test_skip.py` and `pytest.skip("later")`; `tests/test_helper.py` and `def always(value):`;
  `pkg/math_test.go` and `t.Skip("later")`; `src/app.ts` and `/* v8 ignore start */`; `src/app.py` and
  `# pragma: no cover`
  When `check()` runs in test-integrity mode `block` with threshold null on each diff
  Then for every pair the first report carries no `TEST_INTEGRITY_TEXT_TRUNCATED` message, and the second carries
  exactly one, at level `error`, whose text names that file and contains `400 characters`, and its verdict is `fail`
  - verify: unit
- **AC-3** Given two diffs that each modify `src/focus.test.ts` by adding one line of 397 spaces followed by a text,
  the text being `log("runs", () => {});` in the first diff and `it.only("runs", () => {});` in the second, so that
  the marker starts at character 398 and crosses character 400
  When `check()` runs in test-integrity mode `block` with threshold null on each diff
  Then the first report carries no `TEST_INTEGRITY_TEXT_TRUNCATED` message, and the second carries exactly one, at
  level `error`, whose text names `src/focus.test.ts`, and its verdict is `fail`
  - verify: unit
- **AC-4** Given a modified test file `src/alias.test.ts` whose text at the merge base and at HEAD, both passed to
  `check()` as test sources, holds the top-level line `const maybe = it.skip;` with `maybe` bound once, and two diffs
  that each add one line of 420 spaces followed by a text to that file, the text being `log("runs", () => {});` in
  the first diff and `maybe("runs", () => {});` in the second
  When `check()` runs in test-integrity mode `block` with threshold null on each diff
  Then the first report carries no `TEST_INTEGRITY_TEXT_TRUNCATED` message, and the second carries exactly one, at
  level `error`, whose text names `src/alias.test.ts`, and its verdict is `fail`
  - verify: unit
- **AC-5** Given, for each of these three files, two diffs that each modify exactly that file by adding one line,
  a control line in the first diff and a marker line in the second: for `src/self.test.ts`, the control is 375
  spaces followed by `store(m["a-b"]).put(m["a-b"]);` and the marker is 373 spaces followed by
  `expect(m["a-b"]).toBe(m["a-b"]);`, so that in both lines the first 400 characters end with `m["a-`, inside the
  second quoted key, and the tail is `b"]);`; for `tests/test_helper.py`, the control is four spaces,
  `result = helper(`, 400 spaces and `total)`, and the marker is four spaces, `assert helper(`, 400 spaces and
  `total)`, so that the closing bracket of the call is past character 400; for `tests/test_self.py`, the control is
  four spaces, `result = total +`, 400 spaces and `total`, and the marker is four spaces, `assert total ==`, 400
  spaces and `total`, so that the second operand is past character 400
  When `check()` runs in test-integrity mode `block` with threshold null on each diff
  Then for every file the first report carries no `TEST_INTEGRITY_TEXT_TRUNCATED` message, and the second carries
  exactly one, at level `error`, whose text names that file, and its verdict is `fail`
  - verify: unit
- **AC-6** Given three diffs that each modify the test file `src/matchers.test.ts` by adding consecutive lines in
  one hunk. The first adds five lines: `expect.extend({`, then a line of 420 spaces followed by
  `toBeFine(received) {`, then `    return { pass: true, message: () => "fine" };`, then `  },` and then `});`.
  The second adds the same five lines with the first replaced by `const table = {` and the last by `};`. The third
  adds four lines: the `const input` line of AC-1 (four spaces, `const input = "`, C and `";`), then
  `expect.extend({`, then `  toBeFine: () => ({ pass: false, message: () => "no" }),` and then `});`
  When `check()` runs in test-integrity mode `block` with threshold null on each diff
  Then the first report and the third report each carry exactly one `TEST_INTEGRITY_TEXT_TRUNCATED` message, at
  level `error`, whose text names `src/matchers.test.ts` and contains `400 characters`, with the verdict `fail`,
  and the second report carries no `TEST_INTEGRITY_TEXT_TRUNCATED` message
  - verify: unit
- **AC-7** Given three diffs that each modify `src/data.ts` by adding one line: a line of 60,000 `x` characters, a
  line of 70,000 `x` characters, and a line of 59,000 `x` characters followed by a space and `/* v8 ignore start */`
  When `check()` runs in test-integrity mode `block` with threshold null on each diff
  Then the first report carries no `TEST_INTEGRITY_TEXT_TRUNCATED` message, and the second and the third each carry
  exactly one, at level `error`, whose text names `src/data.ts`, with the verdict `fail`
  - verify: unit
- **AC-8** Given a diff that modifies `src/app.ts`, `.github/workflows/ci.yml`, `package.json`, `pyproject.toml` and
  `.pharn/ci.yml`, each by adding the same line of 500 `x` characters
  When `check()` runs in test-integrity mode `block` with threshold null
  Then the report carries exactly one `TEST_INTEGRITY_TEXT_TRUNCATED` message, at level `error`, whose text names
  `.github/workflows/ci.yml`, `package.json`, `pyproject.toml` and `.pharn/ci.yml` and does not name `src/app.ts`,
  and the verdict is `fail`
  - verify: unit
- **AC-9** Given the tail-scan token list, which one module under `packages/core/src` exports, and the trigger
  tables that the line-reading signals export for themselves (TI03 with its exit calls and the Go skip reader, TI04,
  TI08's inline-snapshot rule, TI13, TI16, and TI17 with its self-comparison, always-true, wildcard-expected and
  runner-shadow readers)
  When the list is compared with those tables
  Then every entry of every one of those tables is in the list, and the list holds no entry that comes from none of
  them
  - verify: unit
- **AC-10** Given a diff that adds 40 lines to `src/big.test.ts`, each line being the fragment
  `it.onl process.exi istanbul ignor` and one space (near misses of markers, none of them a marker) repeated up to
  L characters
  When `check()` runs in test-integrity mode `block` with threshold null at L = 15,000 and at L = 60,000, and the two
  runs are measured with `measureGrowth` from `packages/core/test/growth.ts`
  Then each report carries no `TEST_INTEGRITY_TEXT_TRUNCATED` message, and the measured ratio of the 60,000 run to
  the 15,000 run is below 8, with no wall-clock budget
  - verify: unit
- **AC-11** Given two real git repositories, each with a pull request commit that modifies `src/app.ts` by adding one
  line: in the first the `className` line of AC-1, in the second `{` followed by 420 spaces and
  `/* v8 ignore start */`
  When the CLI's `main()` runs with `--base` in test-integrity mode `block` on each repository
  Then the first run exits with code 0 and its JSON report carries no `TEST_INTEGRITY_TEXT_TRUNCATED` message, and
  the second run exits with code 1 and its JSON report carries one `TEST_INTEGRITY_TEXT_TRUNCATED` message at level
  `error` whose text names `src/app.ts`
  - verify: integration
- **AC-12** Given the two repositories of AC-11
  When the Action's `run()` runs on each in test-integrity mode `block`, with no accept label
  Then on the first the step is not marked failed and the report the run produces carries no
  `TEST_INTEGRITY_TEXT_TRUNCATED` message, and on the second the step is marked failed and the report carries one
  `TEST_INTEGRITY_TEXT_TRUNCATED` message at level `error` whose text names `src/app.ts`
  - verify: integration
- **AC-13** Given `docs/LIMITS.md` section 8 (Size limits, the "The diff." item), the
  `TEST_INTEGRITY_TEXT_TRUNCATED` row of `docs/output.md`, the paragraph of `docs/checks/test-integrity.md` about a
  file cut at an added line longer than 400 characters, and `docs/THREAT-MODEL.md`
  When a reader reads each passage
  Then section 8 says that the part of an added line past character 400 is read once, up to 64 KiB, for the tokens
  the line-reading signals react to; names the four cases in which a long added line still marks its file (a token
  in that part or a marker across character 400, with a quote or a bracket still open at character 400 after a
  token named as such a marker; a line longer than 64 KiB; any character other than a space, a tab or a carriage
  return past character 400 in a workflow, a `package.json`, a pytest config file or the pharn-ci config; and the
  same in a JS/TS test file whose added lines hold `expect.extend(`); says that a change past character 400 that
  holds no token, such as the value of an inline snapshot, is not seen and gives no message; and no longer holds
  the sentence `a minified or generated line over 400 characters in a test file is therefore an error in mode`.
  The `docs/output.md` row and the `docs/checks/test-integrity.md` paragraph each say that a long added line marks
  the file only in those four cases. `docs/THREAT-MODEL.md` says that the part of an added line past character 400
  is read by one linear scan bounded at 64 KiB per line and that none of that text reaches a report
  - verify: unit
- **AC-14** Given the review CSV of the new run of the 600 frozen TypeScript pull requests, committed under
  `docs/precision/` and named by a section of `docs/PRECISION.md` written for this change
  When `node scripts/corpus-rate.mjs` runs on that CSV, and a reader reads that section
  Then the command exits with code 0 and prints `PRs: 600 (errors: 0)`, its output holds no `| TEXT_TRUNCATED |`
  line that shows 6 or more block PRs or a false-block rate of 1.0 % or more, and the section states how many of the
  600 pull requests still carry a `TEST_INTEGRITY_TEXT_TRUNCATED` error, a false-block rate under 1 %, the measured
  code as base `ad105d9` plus this change (the pull request's head), and the command that reproduces the rate
  - verify: integration
- **AC-15** Given three diffs that each modify the test file `src/padded.test.ts` by adding two consecutive lines in
  one hunk, where the clean line is 420 spaces followed by `log("runs");`. The first adds the clean line and then a
  line of 70,000 spaces and nothing else. The second adds the clean line and then a line of 70,000 spaces followed
  by `it.only("runs", () => {});`, so that the focus call starts past the scan bound of 64 KiB, behind a run of
  blanks. The third adds the two lines of the second diff in the other order, the line with the focus call first
  When `check()` runs in test-integrity mode `block` with threshold null on each diff
  Then the first report carries no `TEST_INTEGRITY_TEXT_TRUNCATED` message, and the second and the third each carry
  exactly one, at level `error`, whose text names `src/padded.test.ts` and contains `400 characters`, with the
  verdict `fail`
  - verify: unit

## Constraints

- Fail closed. A block signal never loses the cut error to padding. A marker that a line-reading signal recognises
  by its spelling, and that starts past character 400 or crosses it, always marks the file, in every spelling the
  signal's own reader accepts (letter case, blanks, an alias of the file, a substring match where the reader matches
  by substring). The scan may flag more than a reader would report; it never flags less. A token anywhere in the
  tail counts, whether or not a signal would report it at that place.
- At the cap the rule does not rest on a list of characters that may continue a marker: after a token in the first
  400 characters whose reader reads on, a quote or a bracket opened after it and still open at character 400 marks
  the file, whatever characters lie between.
- A marker with no fixed spelling cannot be found by a token list. The one such form known today, a matcher name
  inside an `expect.extend(` object, is covered by case 4: a JS/TS test file whose kept added text holds that call
  keeps the rule of CORE-406 for every long added line.
- The token list is derived from data the signals export. It is never a second hand-written copy: a spelling a
  reader matches and its table entry are one exported value that both use, so a reader cannot drift from its table
  without the test of AC-9 seeing it.
- The scan reads the tail once, left to right, in time linear in its length, with no regular expression that can
  backtrack; it reads at most 64 KiB of a line and stays inside the existing per-file bound of 5000 kept lines. The
  tail is not kept after the line is read: it is in no hunk and no report, and no message or signal detail carries
  text from it.
- The kept text of a line stays its first 400 characters, and every signal reports exactly what it reports today.
- A file cut past 5000 changed lines is named exactly as today, and a message that names only such files keeps its
  text word for word. A line padded only with spaces, tabs or carriage returns past character 400 marks nothing, as
  today. A long line only on the removed side marks nothing for the message, as today, and TI01 still counts a
  deleted test file whose text was cut at a long line.
- The vendored exemption, the kinds of file the message names, the message code, its text for a long line, its fix
  hint and the Report v2 schema do not change (AGENTS.md rule 2). Every report a test produces is validated with
  `expectValidReport` (rule 3).
- Mode `off` gives no `TEST_INTEGRITY_TEXT_TRUNCATED` message, mode `warn` keeps every such message at level `warn`,
  and the accept label lowers the error to a warning, all as today. The level comes from the one rule
  `textTruncatedLevel`.
- core stays pure (rule 1), with no new dependency and no network call (rules 5 and 6).
- These tests pin the padded-marker and 5000-line behaviour and stay green unchanged, all in `packages/core/test`
  unless a path is given: `ac-text-truncated.test.ts`, `text-truncated-level.test.ts`,
  `ac-cut-blocks-all-files.test.ts`, `ac-cut-blocks-all-files-docs.test.ts`, `ac-long-line-cut-docs.test.ts` (its
  phrases, `minified or generated line` among them, stay in the passages and stay true there),
  `ac-long-line-cut.test.ts` apart from its AC-4, `ac-release-changelog.test.ts`,
  `packages/cli/test/ac-long-line-cut-cli.test.ts` and `packages/action/test/ac-long-line-cut-action.test.ts`.
- An existing test outside that list changes only when it uses an added line over 400 characters with no token, in
  a code file, to stand for "a line that is cut" (`a=1;` written 150 times, or a run of one letter), so that the new
  rule changes its outcome. Such a test keeps its expectation and takes a long line whose tail holds a token. The
  tests known to be of this kind are `ac-long-line-cut.test.ts` AC-4, `ac-removed-long-line.test.ts`,
  `ac-vendored-marker-exempt.test.ts`, `ac-vendored-marker-patterns.test.ts`, `check-vendored-exempt.test.ts`,
  `diff-long-line-cut.test.ts` and `diff-added-line-cut.test.ts` in `packages/core/test`, and
  `packages/cli/test/ac-vendored-marker-cli.test.ts`. Only the minified line of `ac-long-line-cut.test.ts` AC-4
  changes its expectation, to no message, and its accept-label half keeps its expectation on a line whose tail holds
  a token. No test changes for any other reason, none is weakened, skipped or deleted (rule 4), and each change is
  named in the pull request description.
- The rate in `docs/PRECISION.md` comes from a real run of the frozen TypeScript corpus on the built working tree of
  this change. It is never estimated, the run is made again when a source file changes after it, and when the run
  cannot be made the build stops instead of writing a number. The section names the measured code as its base
  commit plus this change and names no commit that does not hold the measured code.
- This repository's own CI runs test integrity in mode `block` on the pull request's own build. Every line the pull
  request adds or removes in a file a signal reads (tests, sources, workflows, `package.json`) is under 400
  characters, whatever its tail holds, and so is every line it adds to a fixture, to `CHANGELOG.md` or to wrapped
  prose in the docs. A long fixture line is stored in pieces and joined at run time. Test-named fixtures are stored
  as `<name>.txt`. No test text writes a marker a signal detects as a literal (it is built from parts; that covers
  the `expect.extend(` call and its `pass` values in the test of AC-6), and no test title or test text holds an
  opening `if` condition on a name that contains `python` (guard `ac-pyparity2-no-python-skip.test.ts`).
- `packages/action/dist` is rebuilt and committed (rule 7).

## Assumptions

- The Linear ticket CORE-400 was not read in this stage. The scope comes from the increment description and the
  orchestrator's decisions file of 2026-12-06 for F7 with its run 2 decisions, both read as data, and from the
  SPEC, plan, loop record and run report of the earlier runs in `pharn/features/text-truncated-tail-scan/` and
  `pharn/features/text-truncated-tail-scan-2/`, read as data too. The decisions file holds no decision made after
  run 2, so this SPEC keeps the rule and the criteria of the run 2 SPEC, with the changes the next lines name.
- The second run's loop record says it stopped at the entry gates (the `test` gate red under host load) before any
  review of its SPEC. That is taken as its own account; no finding against the run 2 rule exists to answer.
- The increment description lists five conditions and the run 2 decisions ask for four cases. This SPEC reads the
  open quote or bracket at the cap as part of case 1 (a marker across character 400), beside a token that crosses
  the cap, so the four cases are: a marker in the tail or across the cap, the scan bound, a command or config file,
  and a JS/TS test file that holds `expect.extend(`. Every one of the five conditions is inside one of the four.
- Case 1 keeps the first run's "marker that crosses character 400" in full. The third pair of AC-5
  (`assert total ==`, blanks, then the second operand past the cap) has no open quote or bracket at the cap; it
  must still mark the file, because TI17's reader accepts blanks between the operands and the owner decided that a
  block signal never loses the cut error to padding. How the scan decides that a reader is still reading at the
  cap is the plan's choice, within the Constraints; treating every token in the first 400 characters of a cut line
  as still being read is one allowed choice, since it can only mark more.
- "The file's kept head text" in the run 2 decisions is read as the kept text of the file's added lines (the first
  400 characters of each, inside the 5000 kept lines), which is all TI17's matcher reader reads
  (`signals/alwaysTrue.ts`, read in this stage). The call on an unchanged or a removed line does not count: the
  reader opens no definition there, so no cut hides a matcher. The call in the tail of a long line, or across the
  cap, already marks the file under case 1.
- Case 4 is decided for the file, not for the lines after the call: the third diff of AC-6 has its long line before
  the call. It covers JS/TS test files only, the files TI17's matcher reader reads; a source file that holds the
  call follows cases 1 and 2.
- The run 2 decisions say `signals/alwaysTrue.ts` already exports the constant `EXTEND_CALL`. On the tree read in
  this stage (`ad105d9`) it is a constant local to that module. Exporting it, and the other spellings the decisions
  name (`assert`, `pass`, `return`, `True`, `def`, the unittest openers), is the plan's work under the token-list
  Constraint.
- AC-9 does not ask for the token list in the package entry point. `packages/core/test/index-exports.test.ts`
  requires every name `packages/core/src/index.ts` exports to be imported by the CLI, the Action, node-io or
  `scripts/`, so a list only a test reads is exported by the module that defines it.
- A spelling a reader uses only to refine a hit that needs a listed token on the same line or an open definition
  (a matcher name after `expect(`, `==` after `assert`) need not be a table entry; which spellings are triggers is
  the plan's choice, under the fail-closed Constraint.
- "A parsed-config file" is read as every file the message names that is not a code file: a workflow, a
  `package.json`, a pytest config file and the pharn-ci config in use. TI10 and TI11 compare the content of a test
  command (a positional test file, a filter value, a flag that is not on an allow-list), and TI14 the values of a
  config, so a word in the tail that no table lists can still narrow a test run. None of the seven corpus false
  blocks is in such a file, so this costs nothing on the measured rate.
- The decisions ask that every existing CORE-406 and CORE-407 test stays red and also that a minified line with no
  marker no longer triggers. Those two meet in the existing tests that use a long line with no token. This SPEC
  reads the first as "every padded marker and every 5000-line case stays an error" and follows the rule of the
  increment description for a line with no token. Constraints gives the rule for such a test and the tests known
  to be of that kind; the list was not proved complete in this stage, so the rule, not the list, decides.
- The scan bound is 64 KiB, the value the decisions propose. AC-7 holds for any bound between 60,000 and 70,000
  characters; whether it counts characters or bytes is the plan's choice.
- A name the file's alias map binds to a skip or a focus (CORE-620, and the Python import aliases) counts as a token
  in that file, because TI03 and TI04 report a call through it. AC-4 covers the JS/TS `const` alias; a Python alias
  follows the same rule under the fail-closed constraint. A file whose alias map is unavailable may be treated as
  having none, as TI03 does today.
- Whether the scan uses one token list for every code file or one per kind of file is the plan's choice, as long as
  the criteria hold. How a signal whose trigger is a pattern today exports its words is the plan's choice too.
- The fixtures of AC-1 hold words that the real corpus lines hold past character 400 and that contain or resemble a
  token (`disabled`, `data-exiting`, `described`), and the prose line also holds `test`, `expect`, `it` and `exit` as
  plain words, since a prose line in a test file commonly does. A scan that flags those words alone would keep the
  false blocks. Several of those lines have a quote or a bracket open at character 400 with no token before it,
  which marks nothing.
- A long `expect(` or `assert` line in a test file whose call is still open at character 400 stays marked under
  case 1, whatever its tail holds. Some of the six TypeScript corpus pull requests may stay blocked for that reason;
  AC-14 is written on the measured count, and one of the six is also cut past 5000 lines and stays blocked. If the
  measured count is 6, the criterion fails and the build stops; nobody lowers the bar.
- Only added lines are scanned. The rule for the removed side (CORE-603) and the 5000-line count are unchanged.
- The message names the 400-character cap only when a file it names is marked for a long line under the new rule; a
  file named only for the 5000-line cut that also holds a long line with no token gets the 5000-line sentence.
- Content past character 400 that holds no token and that a signal compares (the value of an inline snapshot for
  TI08's rewrite count, a test name longer than the cut) is no longer flagged, outside the files of cases 3 and 4.
  This is a limit `docs/LIMITS.md` names; TI08 is a warning in every mode.
- The new measurement is a full run of the 600 TypeScript pull requests through the recorder of "Full re-run after
  N1", using the clone cache of that run when it is present. A `TEXT_TRUNCATED` row that names the same pull request
  for the same reason as in that run keeps its verdict; a new reason is reviewed against the real diff. AC-14 is
  written on the count, so it holds whatever those verdicts are.
- The build stage can run the corpus (git reaches the remote, or the cache holds the objects). When it cannot, the
  run stops and a person makes the measurement.
- The base of this change is `ad105d9`, the HEAD read in this stage and the base the run 2 decisions name. If the
  change is moved onto another base before it is measured, AC-14 names a commit that is no longer the base, and a
  person revises the SPEC.
- The line-length constraint is read as covering the files a signal reads and every new fixture, CHANGELOG and
  wrapped prose line. A row of an existing Markdown table in `docs/output.md` or `docs/THREAT-MODEL.md` that is
  already longer than 400 characters may be edited in place, since no signal reads a Markdown file.
- The scan is a new read of untrusted diff text, so `docs/THREAT-MODEL.md` changes in the same pull request
  (AGENTS.md, "Repo protection").
- The test stage runs targeted vitest while it writes the AC tests and the full `pnpm test` over the new AC test
  files before it records its lock.
- The project's `test` script (`vitest run`) runs the tests for these criteria; no criterion is verified end to end.
- Every criterion fails on the tree read in this stage. The core built from `ad105d9` was run in this stage on the
  six lines of AC-1, on control lines of AC-2, AC-3 and AC-5, on the second diff of AC-6, on the 60,000-character
  line of AC-7, on the diff of AC-8 and on the 15,000-character input of AC-10: each report carried the message
  with the verdict `fail`, so each criterion's no-message half is not yet true. AC-4, AC-11 and AC-12 rest on the
  same rule. No module exports a token list (AC-9), the passages hold none of the new text (AC-13), and no CSV of a
  new run exists (AC-14).
- AC-8 names .github/workflows/ci.yml only as a reference; it asks for no write to it
- AC-15 was added by the one amend of this run, after the third review round of its plan. It answers the finding
  G3-1, read as data from the archived decision and findings of that round (`SUPERVISOR.a1.json`,
  `grill-findings.a1.json`): the plan did not say how far the test for a character other than a blank past character
  400 reads on each long added line, and a test that stops at the scan bound would take a marker behind more than
  64 KiB of blanks for a blank tail. The criterion adds a check and no rule: its second and third diffs are inside
  case 2 and the fail-closed Constraint. Intent, Scope and AC-1 to AC-14 are as approved before the amend.
- The first diff of AC-15 reads the four cases of Scope as deciding for the line the Intent describes: an added line
  longer than 400 characters that holds anything but white space past character 400. A line that holds only spaces,
  tabs or carriage returns past character 400 marks nothing at any length, over the scan bound too, as the Constraint
  on such padding says. `hasInkFrom` in `packages/core/src/diff/unified.ts`, read in this stage, reads from character
  400 to the end of the line with no cap; the scan bound limits the token scan and not that test.
- AC-15 gives the two lines of its second diff in both orders, so that it holds whatever a build keeps per file
  between one long line and the next. A line of 70,000 spaces is over the scan bound whether the bound counts
  characters or bytes, as in AC-7.
- AC-15 fails on the tree read in this stage. The core built from `ad105d9` was run on its three diffs and each
  report carried the message with the verdict `fail`, so the no-message half of its first diff is not yet true. A
  diff that adds the line of 70,000 spaces alone gave no message.
