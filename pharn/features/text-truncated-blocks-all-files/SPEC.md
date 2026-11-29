---
spec_id: text-truncated-blocks-all-files
state: Approved
spec_content_hash: "040fd0607e86195565353899e31bfc5f586de889fc6de91cd1aee8ec770ccbee"
approved_by: model
spec_template: pharn-default@sha256:0ac964d307ef33dc333d1eae764877b6ea5ae4006fe3fcad4dc54ed58a0478a4
---

## Intent

CORE-407. The diff reader keeps at most 5000 changed lines of a file, so a finding past the cut is not seen. Today
`TEST_INTEGRITY_TEXT_TRUNCATED` is an error in mode `block` only when the cut file is a JS/TS, Python or Go test file
the change modifies; a cut workflow, source file, `package.json`, pytest config file or `.pharn/ci.yml`, and an added
test file, only warn. A pull request can therefore pad one of those files past the cut to hide a removed test command
(TI11), a weakened test script (TI10), a coverage-ignore comment (TI13), a lowered threshold (TI14) or a `.only` in a new
test file (TI04), and still pass a `block` gate. The repository owner wants the gate to fail closed: in mode `block`, a
cut file that the message names makes the message an error, whatever kind of file it is. A reviewer who is not the PR
author can still lower it with the accept label, and mode `warn` keeps it a warning.

pharn-ci has no way to leave a file out of the diff that test integrity reads, so the documentation must name only the
accept label and mode `warn` as the ways past a cut generated file, never an exclude and never a `.gitattributes`
attribute.

## Scope

**In scope:**

- The level of `TEST_INTEGRITY_TEXT_TRUNCATED` in mode `block`: an error for every file the message names (a test file
  in JS/TS, Python or Go, modified or added; a workflow; a modified or renamed `package.json`; a pytest config file; a
  JavaScript, TypeScript or Python source file; the pharn-ci config in use).
- The accept label lowering that error to a warning, as it already does for a cut modified test file.
- A test of the binary left-out case built from a parsed diff entry with `binary: true` and `textTruncated: true`.
- The text about this message in `docs/LIMITS.md` section 8 (Size limits), the `TEST_INTEGRITY_TEXT_TRUNCATED` row of
  `docs/output.md` and `docs/checks/test-integrity.md`, including the sentence there that says an added JS/TS test file
  stays a warning.
- A line under **Unreleased** in `CHANGELOG.md`.

**Out of scope (non-goals):**

- Raising the 5000-line cut or the 400-character line cap.
- A new way to exclude a file from the test-integrity diff, or reading `.gitattributes` to leave a file out.
- Changing which files the message names (deleted files, binary entries, an added `package.json`, and files no signal
  reads past the cut stay unnamed).
- Mode `warn` and mode `off`, the message text, the message code, its fix hint and the report schema.
- `INJECTION_TEXT_TRUNCATED` and `TEST_INTEGRITY_INDEX_UNAVAILABLE`.
- The vendored skill reference `.agents/skills/pharn-ci-explain/references/codes.md`, which comes from the pharn-dev
  skills update.
- A corpus measurement of how often the new error fires on real pull requests.

## Acceptance Criteria

- **AC-1** Given a diff that modifies exactly one file, cut past 5000 changed lines, and that file is one of
  `.github/workflows/ci.yml`, `src/app.ts`, `package.json`, `pyproject.toml` or `.pharn/ci.yml`
  When `check()` runs in test-integrity mode `block`
  Then the report carries exactly one `TEST_INTEGRITY_TEXT_TRUNCATED` message, at level `error`, whose text names that
  file, and the verdict is `fail`, for each of the five files
  - verify: unit
- **AC-2** Given a diff that adds the test file `src/cutnew.test.ts` with more than 5000 added lines
  When `check()` runs in test-integrity mode `block`
  Then the report carries one `TEST_INTEGRITY_TEXT_TRUNCATED` message at level `error` naming `src/cutnew.test.ts`, and
  the verdict is `fail`
  - verify: unit
- **AC-3** Given the mode-`block` report of AC-1 for the cut workflow `.github/workflows/ci.yml`, whose
  `TEST_INTEGRITY_TEXT_TRUNCATED` message is at level `error` and whose verdict is `fail`
  When `acceptTestIntegrity` applies the label `pharn/accepted` by the reviewer `Reviewer-1`
  Then the returned report still carries that message, now at level `warn`, its verdict is `warn`, and
  `testIntegrity.accepted` names the label and the reviewer
  - verify: unit
- **AC-4** Given a parsed diff, passed to `check()` as `diff.parsed` and not as diff text, holding a modified entry
  `src/blob.ts` with `binary: true` and `textTruncated: true` and a modified entry `src/app.ts` with `textTruncated: true`
  and no `binary` key
  When `check()` runs in test-integrity mode `block`
  Then the report carries exactly one `TEST_INTEGRITY_TEXT_TRUNCATED` message, at level `error`, whose text names
  `src/app.ts` and does not name `src/blob.ts`
  - verify: unit
- **AC-5** Given `docs/LIMITS.md` section 8 (Size limits), the `TEST_INTEGRITY_TEXT_TRUNCATED` row of `docs/output.md`
  and the paragraph of `docs/checks/test-integrity.md` about files cut past 5000 changed lines
  When a reader reads each of the three passages
  Then each says that in mode `block` the message is an error for every file it names, not only a modified test file,
  each names the accept label and mode `warn` as the ways past a cut generated file, and none of the three passages
  names an exclude setting or a `.gitattributes` attribute as a way past it
  - verify: unit
- **AC-6** Given `docs/checks/test-integrity.md`
  When a reader reads the sentence that today begins "An added JS/TS test file and a file already out of reach on both
  sides"
  Then that sentence no longer says that an added JS/TS test file stays a warning without qualification: the page says
  that an added JS/TS test file that cannot be read stays a warning, and that an added test file cut past 5000 changed
  lines is an error in mode `block`
  - verify: unit

## Constraints

- Mode `warn` is unchanged: every `TEST_INTEGRITY_TEXT_TRUNCATED` message stays at level `warn` there, whichever file
  was cut.
- Mode `off` is unchanged: no `TEST_INTEGRITY_TEXT_TRUNCATED` message is given.
- A deleted file, a binary entry, an added `package.json` and a file no signal reads past the cut (a snapshot, a large
  fixture) are still not named by the message, and a diff with only such files gives no message.
- The message code, its text, its fix hint and the Report v2 schema do not change (AGENTS.md rule 2); every report a
  test produces is validated with `expectValidReport` (rule 3).
- core stays pure: the level is decided from the diff and the mode alone, with no I/O (AGENTS.md rule 1).
- The accept label never lowers the error that says TI02 and TI05, or TI09, did not run; this increment does not touch
  it.
- `packages/action/dist` is rebuilt, since the change reaches the action through core (AGENTS.md rule 7).

## Assumptions

- The error covers every file the message names, including an added Python or Go test file and a pytest config file,
  which today only warn signals read past the cut (TI08 for the pytest config); the description lists the pytest config
  among the files, and one rule for every named file keeps the level from depending on which signal reads which file.
- The existing CORE-69 level-table rows that expect a warning in mode `block` for a cut added test file and a cut source
  file (`packages/core/test/ac-unreadable-fails-level-table.test.ts`) encode the old rule; updating them to expect an
  error is an intended output change, explained in the PR description, not a weakened test (AGENTS.md rule 4).
- Other sentences that state the old rule are brought in line with the same change: the bullet in `docs/LIMITS.md`
  section 2 that says the message is an error for a modified test file, and the doc comments in
  `packages/core/src/report.ts` and `packages/core/src/signals/signalFiles.ts`.
- No new parsing of untrusted input, no new write target and no new GitHub API call is added, so
  `docs/THREAT-MODEL.md` needs no change; its row D5 already covers a `TEST_INTEGRITY_TEXT_TRUNCATED` error.
- The project's `test` script (`vitest run`) runs the tests for these criteria.
- AC-1 names .github/workflows/ci.yml only as a reference; it asks for no write to it
- AC-3 names .github/workflows/ci.yml only as a reference; it asks for no write to it
- AC-3 names pharn/accepted only as a reference; it asks for no write to it
