---
spec_id: upload-drop-changes-2
state: Approved
spec_content_hash: bd04279bcb9fc90222fdaa0d04b63b8b53fe952cb9fef3d98ee9eeb287338d01
spec_template: pharn-default@sha256:0ac964d307ef33dc333d1eae764877b6ea5ae4006fe3fcad4dc54ed58a0478a4
spec_kind: quick
approved_by: model
---

## Intent

A team that uploads its runs to pharn.dev loses a run from its history when the pull request is large. The
report's top-level `changes` object (the changed-files list, new in the unreleased 0.13.0) can take about
2.3 MiB of `report.json`, so a report that fitted under the 5 MiB upload limit (`UPLOAD_REPORT_MAX_BYTES`,
5242880 bytes) before that list existed can now cross it. Today the Action then skips the upload: the run is
missing on pharn.dev and a passing verdict moves to warn (`UPLOAD_TOO_LARGE`).

The team wants the run uploaded without the list instead of not uploaded at all, whenever leaving the list
out is enough to fit. The uploaded report and the job's own report must both say plainly that the list was
left out of the upload, and the check's verdict must not move because of it.

## Scope

**In scope:**

- The upload copy of the report. The core function `buildUploadBundle` takes a new option
  `omitChanges?: boolean`. When it is true, the uploaded copy has no top-level `changes` key and gains one
  message at the end of `messages`: level `info`, code `UPLOAD_CHANGES_OMITTED`, fix kind `none`. The copy's
  verdict is unchanged.
- The job's report. The `ok` member of `UploadOutcome` gains `changesOmitted?: true`. For such an outcome
  `withUploadOutcome` adds the same message at the end of the job's report's `messages`. The verdict is
  unchanged and the job's report keeps its `changes`.
- The Action's upload. When the redacted `report.json` is larger than 5242880 bytes and the report has a
  top-level `changes`, the Action builds the bundle again with `omitChanges`. If that copy fits, it is
  uploaded and the `ok` outcome carries `changesOmitted: true`. If it does not fit, the outcome is
  `too_large` with `UPLOAD_TOO_LARGE`, exactly as today.
- The message text, exactly (one line with single spaces; it is wrapped here only for width):
  "The changed-files list (`changes`) was left out of the report uploaded to pharn.dev: with it the report is
  larger than the upload limit (5242880 bytes). The check ran in full; only the run on pharn.dev lacks the
  list."
- The new code joins the message code union and the fix table, with kind `none` and the hint, exactly:
  "No action is needed; the check ran in full and the job's report.json keeps the list."
- Documentation: the code table and the "Size" paragraph of the changed-files section of `docs/output.md`;
  `docs/upload.md`; the upload entries of `docs/LIMITS.md`; row D9 of `docs/THREAT-MODEL.md`; and one line in
  `CHANGELOG.md` under the existing Unreleased heading, with no new heading.
- Fixture-based tests in core and in the action, each produced report validated against the schema
  (`expectValidReport`), and a rebuilt `packages/action/dist`.

**Out of scope (non-goals):**

- Changing the 5 MiB report limit, the 2 MiB cap on `changes`, the JUnit cap, the app's `maxBytes` check or
  the handling of a `413`. None of them gets a second attempt without `changes`.
- Leaving out or cutting any other part of the report to make it fit, or cutting `changes` partly.
- A workflow input, a `.pharn/ci.yml` key or an org policy setting that turns this behaviour on or off.
- Any change to the job's `report.json`, the pull request comment or the job summary other than the one
  added message.
- Any change to pharn.dev (the app) or to how it shows a run without `changes`.
- Changing `UPLOAD_TOO_LARGE`: its text, its level and when it is added stay as they are.
- A change to `schema/report.v2.json` or to `fixtures/release/codes.txt`.

## Acceptance Criteria

- **AC-1** Given a report that validates against `schema/report.v2.json` and has a top-level `changes`
  object, and its upload metadata When `buildUploadBundle` is called with the option `omitChanges: true`
  Then the returned `reportJson` parses to a report that has no `changes` key, whose `messages` are the
  messages of the bundle built from the same input without the option followed by exactly one message with
  level `info`, code `UPLOAD_CHANGES_OMITTED`, the text given in Scope and a `fix` of kind `none` with the
  hint given in Scope, whose `verdict` equals the input's, and which validates against
  `schema/report.v2.json`; and the input report still has its `changes`
  - verify: unit
- **AC-2** Given a report with run metadata, a top-level `changes` object and the verdict `pass` When
  `withUploadOutcome` is called with an `ok` outcome that has a `runUrl` and `changesOmitted: true` Then the
  returned report has `meta.upload` equal to the status `ok` with that `runUrl`, the same `changes`, the
  verdict `pass`, and `messages` equal to the input's followed by exactly one message with level `info`,
  code `UPLOAD_CHANGES_OMITTED`, the text given in Scope and a `fix` of kind `none` with the hint given in
  Scope; it validates against `schema/report.v2.json`; the input report is not changed; and the same
  message is added when the outcome also has `junit: true` and the report has `flaky`, where
  `flaky.uploaded` is true as well
  - verify: unit
- **AC-3** Given the Action's upload (`runUpload`) with an app and a storage that accept the run, and a
  report with a top-level `changes` object whose redacted `report.json` is larger than 5242880 bytes with
  `changes` and at most 5242880 bytes as the copy built with `omitChanges` When the upload runs Then the
  outcome has the status `ok`, the app's run URL and `changesOmitted: true`, and the `report.json` in the
  archive sent to storage has no `changes` key, has the `UPLOAD_CHANGES_OMITTED` message as the last of its
  `messages`, is at most 5242880 bytes and validates against `schema/report.v2.json`
  - verify: integration

## Constraints

- A report whose redacted `report.json` is at most 5242880 bytes is uploaded byte for byte as today, and the
  job's report for it is the same as today: no `omitChanges`, no `changesOmitted`, no new message.
- A report over the limit that has no `changes`, or that is still over the limit as the copy without
  `changes`, ends in `too_large` with `maxBytes` 5242880 and `UPLOAD_TOO_LARGE`, exactly as today, and makes
  no request to the app or to storage.
- The JUnit cap, the app's `maxBytes` check on the archive and a `413` end in `too_large` as today.
- `UPLOAD_CHANGES_OMITTED` is an `info` message: it never moves a verdict, in the uploaded copy or in the
  job's report.
- A report without run metadata is returned by `withUploadOutcome` as it is, as today.
- No new network call and no new host (AGENTS.md rule 5): the second bundle is built before any request, and
  the upload makes the same requests as today.
- Nothing more leaves the job than today: the copy without `changes` is today's upload copy minus the list,
  plus one fixed message text that holds no path, no file content and no value from the pull request.
- No setting the pull request carries changes this behaviour or loosens a gate.
- `packages/core/src` stays pure (AGENTS.md rule 1), and no dependency is added (rule 6).
- `schema/report.v2.json` keeps every field, type and name (rule 2). The new code is a new message code,
  documented in the code table of `docs/output.md`; no released code is removed or renamed.
- No existing test is weakened, skipped or deleted (rule 4). A test that lists every message code, every
  fix-table entry or the documented codes gains the new code; the plan names each such test before the
  build.
- `CHANGELOG.md` keeps its shape: the new line goes under the existing `## [Unreleased]` heading and no
  heading is added, moved or renamed.
- `packages/action/dist` is rebuilt with `pnpm build` and committed in the same change (rule 7).

## Assumptions

- The project's `test` script is `vitest run` (read from `package.json` for this SPEC), so PHARN's gate
  discovery finds a runner for the `unit` and `integration` criteria; the test stage's own preflight decides
  whether it gives per-test results.
- The added message is a message like any other in the upload copy: it is redacted and cut to the bundle's
  message byte budget with the rest. At the default budget (2048 bytes) its text is exactly the text in
  Scope, which is what the criteria check.
- The Action passes `omitChanges` only for a report that has `changes`. What the option does for a report
  without `changes` is not set by this SPEC, and no criterion tests it.
- "The report has `changes`" means the report object has a top-level `changes` key, including
  `{ "files": [] }`; a report without the key (the diff was unavailable) goes straight to `too_large` when
  it is over the limit.
- The size compared with the limit for the second attempt is the copy built with `omitChanges`, the added
  message included, measured like the first attempt (UTF-8 bytes of `reportJson`).
- The `ok` outcome's `changesOmitted` is read only by `withUploadOutcome`; the `run-url` output, the log
  line of a successful upload and the comment are not given new wording by this SPEC.
- `schema/report.v2.json` is not edited: its code description links to the code table and names no code, a
  code is checked there by pattern and not by a list, and `changes` is an optional key. That the uploaded
  copy can lack `changes` although the diff was read is said in `docs/output.md` and `docs/upload.md`, not
  in the schema.
- pharn.dev accepts a report without `changes` and with a message code it does not know: the schema says a
  consumer must tolerate a code it does not know, and the key is already absent today when the diff is
  unavailable. The deployed app itself was not checked for this SPEC.
- The documentation changes are held by the project's existing gates only as far as those gates read them
  (the tests over the code table and the fix table); the wording of the other passages is checked by
  review, not by a criterion.
- The pins the request names are pointers for the plan, and some names are stale. Read on today's tree:
  `packages/core/test/ac-fix-hints-mapping.test.ts` lists every operational code by name, so it needs the
  new code in that list; the CHANGELOG heading check is AC-2 of
  `packages/core/test/ac-release-changelog.test.ts`, and no test file named `ac-release030-changelog-shape`
  is tracked; `packages/core/test/ac-precision-v030-schema.test.ts` AC-9 reads only the TI15 row of the code
  table; `packages/action/test/ac-pyparity2-unchanged.test.ts` AC-20 requires the committed dist to be a
  fresh bundle. The plan reads the live tests and does not rely on these names.
- `fixtures/release/codes.txt` lists released codes only (append-only at a release), so this unreleased
  code is not added to it in this change.
- An earlier, stopped run of this same intent left the untracked directory
  `pharn/features/upload-drop-changes/`, whose `AC-TESTS.md` claims the test files
  `ac-upload-drop-changes-bundle.test.ts`, `ac-upload-drop-changes-outcome.test.ts` and
  `ac-upload-drop-changes-action.test.ts`. This run's plan picks other test file names.
