---
spec_id: long-line-cut-marks-truncated
state: Approved
spec_content_hash: "256830a4a0a9a395e9424f85beee9240bf3339c02f55e245882bb7475bc71bcd"
approved_by: model
spec_template: pharn-default@sha256:0ac964d307ef33dc333d1eae764877b6ea5ae4006fe3fcad4dc54ed58a0478a4
---

## Intent

CORE-406 (N1.2). The diff reader keeps at most 400 characters of each changed line in the files the test-integrity
signals read. A longer line is cut, but the file is not marked as cut, so nothing in the report says that part of it
was not read. A pull request can therefore put a marker past character 400 (420 spaces and then `it.only(`, a workflow
`- run: npm test` padded before `|| true`, a source line padded before `/* v8 ignore start */`, or a one-line
`.pharn/ci.yml` exclusion list whose `"**"` sits past character 400) and TI04, TI11, TI13 and TI14 do not see it. No
message is given and the check passes, in mode `block` too.

The repository owner wants the long-line cut to be treated like the existing 5000-line cut: the file is named in
`TEST_INTEGRITY_TEXT_TRUNCATED`, and the level follows the rule CORE-407 already set for that message (an error in mode
`block` for every file it names, lowered by the accept label, a warning in mode `warn`). There is no new message code
and no second level rule. TI14 should also stop relying on the cut line text for exclusions: it compares the
exclusion list of the config's copy at the merge base with the exclusion list of the copy the change leaves (both are
already read since CORE-95), so a padded one-line exclusion list is caught whatever its length.

## Scope

**In scope:**

- Marking a file as cut when one of its changed lines is longer than 400 characters and its part past character 400
  holds a character other than a space, a tab or a carriage return. Such a file is then named in
  `TEST_INTEGRITY_TEXT_TRUNCATED` when it is one of the files that message already names: a test file in JS/TS,
  Python or Go, a workflow, a modified or renamed `package.json`, a pytest config file, a JavaScript, TypeScript or
  Python source file, or the pharn-ci config in use.
- The text of `TEST_INTEGRITY_TEXT_TRUNCATED` when a file it names was cut at a long line: the text says that
  test integrity reads the first 400 characters of a line.
- TI14's exclusion rule comparing the exclusion list of the config's copy at the merge base with the exclusion list of
  the copy the change leaves, when the check has both.
- Must-trigger cases for TI04, TI08 (a pytest config and a `package.json`), TI11, TI13, TI14, TI16 and TI17 (JS/TS
  test files) and the Go line pass, through `check()`, and for TI04, TI11, TI13 and TI14 through the CLI and the
  Action. Must-not-trigger cases: a long line in a file no signal reads, and a long line whose part past character
  400 is only whitespace.
- The passages in `docs/LIMITS.md` (section 8, Size limits, the "The diff." bullet, and the section "What TI14
  misses") and the `TEST_INTEGRITY_TEXT_TRUNCATED` row of `docs/output.md`.
- A line under an existing heading of **Unreleased** in `CHANGELOG.md`.
- The rebuilt `packages/action/dist`.

**Out of scope (non-goals):**

- Raising or removing the 400-character line cap or the 5000-line cut.
- A new message code, a second level rule, or a change to the message's fix hint or to the Report v2 schema.
- Changing which kinds of file `TEST_INTEGRITY_TEXT_TRUNCATED` names (deleted files, binary entries, an added
  `package.json` and files no signal reads stay unnamed).
- `INJECTION_TEXT_TRUNCATED` and the added-text budget of the prompt-injection scan.
- TI14's threshold rule: it keeps reading the `threshold:` lines and keeps failing closed on a value it cannot read.
- A way to leave a file out of the test-integrity diff.
- Running the corpus measurement inside the pipeline: its count goes in the pull request description.
- The vendored skill reference `.agents/skills/pharn-ci-explain/references/codes.md`.

## Acceptance Criteria

- **AC-1** Given, one at a time, a diff that modifies exactly one file by adding one line, for each of these six
  file and line pairs: `src/focus.test.ts` with 420 spaces followed by `it.only("runs", () => {});`;
  `.github/workflows/ci.yml` with `      - run: npm test` followed by 420 spaces and `|| true`; `src/app.ts` with `{`
  followed by 420 spaces and `/* v8 ignore start */`; `pkg/math_test.go` with 420 spaces followed by
  `t.Skip("later")`; `pyproject.toml` with `addopts = "-q` followed by 420 spaces and `--snapshot-update"`; and
  `package.json` with `    "test": "vitest run` followed by 420 spaces and `-u",`
  When `check()` runs in test-integrity mode `block` with threshold null
  Then each report carries exactly one `TEST_INTEGRITY_TEXT_TRUNCATED` message, at level `error`, whose text names
  that file, and the verdict is `fail`
  - verify: unit
- **AC-2** Given a diff that modifies `src/focus.test.ts` by adding 420 spaces followed by `it.only("runs", () => {});`,
  modifies `test/fixtures/data.json` by adding one line of 500 `x` characters, and modifies `src/trail.test.ts` by
  adding `const a = 1;` followed by 450 spaces
  When `check()` runs in test-integrity mode `block` with threshold null
  Then the report carries exactly one `TEST_INTEGRITY_TEXT_TRUNCATED` message, at level `error`, whose text names
  `src/focus.test.ts` and names neither `test/fixtures/data.json` nor `src/trail.test.ts`
  - verify: unit
- **AC-3** Given the diff of AC-1 for `src/focus.test.ts`
  When `check()` runs in test-integrity mode `warn` with threshold null
  Then the report carries exactly one `TEST_INTEGRITY_TEXT_TRUNCATED` message, at level `warn`, whose text names
  `src/focus.test.ts`, and the verdict is not `fail`
  - verify: unit
- **AC-4** Given a diff that modifies `src/bundle.test.js` by adding one minified line made of `a=1;` repeated 150
  times (600 characters, no whitespace)
  When `check()` runs in test-integrity mode `block` with threshold null, and `acceptTestIntegrity` then applies the
  label `pharn/accepted` by the reviewer `Reviewer-1` to that report
  Then the report from `check()` carries one `TEST_INTEGRITY_TEXT_TRUNCATED` message at level `error` naming
  `src/bundle.test.js` with the verdict `fail`, and the accepted report carries that message at level `warn`, its
  verdict is `warn`, and `testIntegrity.accepted` names the label and the reviewer
  - verify: unit
- **AC-5** Given the diff of AC-1 for `src/focus.test.ts`
  When `check()` runs in test-integrity mode `block` with threshold null
  Then the text of its `TEST_INTEGRITY_TEXT_TRUNCATED` message contains `400 characters`
  - verify: unit
- **AC-6** Given a real git repository whose base commit holds a `.pharn/ci.yml` with the lines `coverage:` and
  `  exclude: ["dist/**"]`, and a pull request commit that changes the second line to `  exclude: ["dist/**",`
  followed by 420 spaces and `"**"]`, so that `"**"` starts after character 400 of that line
  When the CLI's `main()` runs with `--base` in test-integrity mode `block`, and, separately, the Action's `run()`
  runs on the same repository in test-integrity mode `block`
  Then each run's report carries exactly one TI14 signal for `.pharn/ci.yml` with the detail "A coverage exclusion was
  added to the check config, so changed files it matches leave diff coverage." and the severity `block`
  - verify: integration
- **AC-7** Given a real git repository whose pull request commit modifies `src/focus.test.ts` by adding 420 spaces
  followed by `it.only("runs", () => {});`, `.github/workflows/ci.yml` by adding `      - run: npm test` followed by
  420 spaces and `|| true`, and `src/app.ts` by adding `{` followed by 420 spaces and `/* v8 ignore start */`
  When the CLI's `main()` runs with `--base` in test-integrity mode `block`
  Then it exits with code 1 and its JSON report carries one `TEST_INTEGRITY_TEXT_TRUNCATED` message at level `error`
  whose text names all three files
  - verify: integration
- **AC-8** Given the repository of AC-7
  When the Action's `run()` runs on it in test-integrity mode `block`, with no accept label
  Then the step is marked failed and the report the run produces carries one `TEST_INTEGRITY_TEXT_TRUNCATED` message
  at level `error` whose text names all three files
  - verify: integration
- **AC-9** Given `docs/LIMITS.md` section 8 (Size limits), its section "What TI14 misses", and the
  `TEST_INTEGRITY_TEXT_TRUNCATED` row of `docs/output.md`
  When a reader reads each passage
  Then section 8 says that a changed line longer than 400 characters whose part past character 400 holds a character
  other than a space, a tab or a carriage return marks the file as cut and has it named in
  `TEST_INTEGRITY_TEXT_TRUNCATED`, and that a minified or generated line over 400 characters in a test file is an
  error in mode `block` that the accept label lowers; "What TI14 misses" says that TI14 finds an added exclusion by
  comparing the exclusion lists of the config's copy at the merge base and the copy the change leaves, whatever the
  length of the line; and the `docs/output.md` row says the message names a file with more than 5000 changed lines
  or with a changed line longer than 400 characters
  - verify: unit

## Constraints

- A message that names only files cut past 5000 changed lines keeps its current text, word for word.
- Mode `off` gives no `TEST_INTEGRITY_TEXT_TRUNCATED` message; mode `warn` keeps every such message at level `warn`.
- The level of the message comes from the one rule CORE-407 set (`textTruncatedLevel`); no second rule is added.
- No new message code; the Report v2 schema does not change (AGENTS.md rule 2), and every report a test produces is
  validated with `expectValidReport` (rule 3).
- core stays pure: the cut and the TI14 comparison are decided from data passed to `check()`, with no I/O (rule 1).
- TI14 keeps its level (the effective mode) and gives at most one exclusion finding per config; with only one of the
  two config copies at hand (no copy at the merge base, a head copy that does not parse, or a diff given without the
  CLI or the Action), it reads the diff lines as it does today. A config the change adds counts as having an empty
  exclusion list at the merge base; a copy at the merge base that cannot be read gives no comparison.
- No existing test is weakened, skipped or deleted (rule 4); goldens change only where output intentionally changes.
- A signal detail never carries file text; the message names paths only.
- This repository's own CI runs test integrity in mode `block` on the pull request's own build, so the change must not
  trip its own gate: test-named fixtures are stored as `<name>.txt`, no test text writes a marker the signals detect
  as a literal (it is built from parts), no test text holds `if (` followed by `python` (guard
  `ac-pyparity2-no-python-skip.test.ts`), and no added or changed line in a file a signal reads (tests, sources and
  `packages/action/dist/index.js` included) is longer than 400 characters with a character other than a space, a tab
  or a carriage return past character 400.
- No test asserts a fixed wall-clock budget.
- `packages/action/dist` is rebuilt (rule 7).

## Assumptions

- The decisions file leaves open whether to mark every long-line cut or only those whose cut part holds
  non-whitespace, depending on a corpus count. This SPEC decides the second, without waiting for the count: a part
  past character 400 that holds only spaces, tabs or carriage returns can hide no token any signal reads, so the
  narrower rule misses no padded marker and spares a block on lines with trailing whitespace. The corpus count (the
  frozen corpus pull requests with an added line over 400 characters in a file a signal reads) is still taken and
  stated in the pull request description.
- A removed line over 400 characters counts like an added one: the 5000-line cut already counts both, and TI03 reads
  removed lines. A deleted test file is still not named by the message, but its cut text makes TI01 count it as cut
  code, as TI01 already does for a deleted test file cut past 5000 lines.
- TI08, TI16, TI17 and the Go line pass all read the kept diff lines of files the message already names (TI08 a
  pytest config, a `package.json` and JS/TS test files; TI16 and TI17 JS/TS test files; the Go line pass `_test.go`
  files), so each is covered by the truncation error and gets a padded must-trigger case in AC-1; none needs a LIMITS
  entry for reading parsed sources.
- The line number of a TI14 exclusion finding that only the comparison of the two copies finds is the plan's choice;
  AC-6 does not assert it.
- `packages/action/dist/index.js` holds nine lines over 400 characters today; a later pull request that changes one
  of them gets the error under this repository's own `block` gate, which the accept label lowers. This is the
  minified or generated case LIMITS states.
- No new parsing of untrusted input, no new write target and no new GitHub API call is added (the head copy of the
  config is already parsed since CORE-95), so `docs/THREAT-MODEL.md` needs no change; its sentence that a file cut at
  400 characters per line is named by `TEST_INTEGRITY_TEXT_TRUNCATED` becomes true.
- Other doc sentences that say the 400-character cap is silent, or that TI14 reads exclusions only from the diff
  lines, are brought in line with the same change.
- The test stage runs the full `pnpm test` over the new AC test files before it records its lock.
- The project's `test` script (`vitest run`) runs the tests for these criteria.
- AC-1 names .github/workflows/ci.yml only as a reference; it asks for no write to it
- AC-4 names pharn/accepted only as a reference; it asks for no write to it
- AC-7 names .github/workflows/ci.yml only as a reference; it asks for no write to it
