---
spec_id: upload-drop-changes-2
spec_content_hash: bd04279bcb9fc90222fdaa0d04b63b8b53fe952cb9fef3d98ee9eeb287338d01
applied_lessons: none
---

## Approach

ADVISORY — model work. Everything below was read from the live tree at e9d85499.

When the Action's upload copy of the report is over the 5242880-byte limit and the report has a top-level `changes`,
the Action builds the copy a second time with a new core option `omitChanges: true`. That copy has no `changes` and
ends its `messages` with one fixed `info` message, `UPLOAD_CHANGES_OMITTED`. If the second copy fits, it is what the
Action uploads, and the `ok` outcome carries `changesOmitted: true`. `withUploadOutcome` then adds the same message to
the job's report. The job's report keeps its `changes` and its verdict. If the second copy does not fit, or the report
has no `changes`, the upload ends in `too_large` as it does today.

The change is small and stays where the upload already lives:

- **core, `packages/core/src/upload/outcome.ts`** owns `UPLOAD_REPORT_MAX_BYTES` and the upload messages. It gains
  the fixed text and one builder, `changesOmittedMessage(): Message`. The builder returns
  `withMessageFix({ level: "info", code: "UPLOAD_CHANGES_OMITTED", text })`. The text is the SPEC's sentence, with the
  number taken from `UPLOAD_REPORT_MAX_BYTES` (5242880), so the limit is written in one place. The `ok` member of
  `UploadOutcome` gains `changesOmitted?: true`. For an `ok` outcome, `withUploadOutcome` builds one result. It sets
  `meta.upload`, sets `flaky.uploaded` when `junit` is true and the report has `flaky` (as today), and appends
  `changesOmittedMessage()` to `messages` when `changesOmitted === true`. The verdict and `changes` are not touched.
  A report without `meta` is still returned as it is.
- **core, `packages/core/src/upload/bundle.ts`**: `UploadBundleOptions` gains `omitChanges?: boolean`. When it is
  true, right after the deep copy and before `redactLeaves` and `capField`, the copy loses its top-level `changes` and
  gets `changesOmittedMessage()` pushed onto its `messages` array. The added message is then redacted and cut to the
  budget like every other message (SPEC Assumptions). The redaction finds no secret shape in the fixed text, and at
  the default 2048-byte budget the text is not cut. The other messages go through the same steps as without the
  option, so the result's `messages` are the no-option messages followed by the new one (AC-1). Without the option
  nothing changes, so `fixtures/upload/bundle-golden/*` still match byte for byte. `bundle.ts` imports the builder
  from `./outcome.js`. `outcome.ts` imports nothing from `bundle.ts`, so there is no cycle.
- **core, the code itself**: `"UPLOAD_CHANGES_OMITTED"` joins the `MessageCode` union in `packages/core/src/report.ts`,
  right after `"UPLOAD_TOO_LARGE"`. It joins `MESSAGE_FIXES` in `packages/core/src/fix/table.ts` with
  `{ kind: "none", hint: "No action is needed; the check ran in full and the job's report.json keeps the list." }`.
  The `Record<MessageCode, FixEntry>` type makes the compiler require that entry. The hint is under 200 characters,
  has no banned word (`ac-fix-hints-words.test.ts`) and no placeholder character.
- **action, `packages/action/src/upload.ts` `uploadSteps`**: it keeps the bundle options in one object. It builds the
  first bundle as today. If `Buffer.byteLength(reportJson, "utf8") > UPLOAD_REPORT_MAX_BYTES`:
  - When `Object.hasOwn(input.report, "changes")` is false, it returns `too_large` with `UPLOAD_REPORT_MAX_BYTES`, as
    today.
  - Otherwise it builds the bundle again with `{ ...options, omitChanges: true }`. If that `reportJson` is still over
    the limit, it returns the same `too_large`. If it fits, the run goes on with that bundle and a local
    `changesOmitted = true`.

  The JUnit cap, the gzip and tar step, the app's `maxBytes` check and the `413` branch are unchanged. They read
  whichever `reportJson` was kept. The final `ok` outcome adds `...(changesOmitted ? { changesOmitted: true } : {})`.
  No request is made before the second bundle is built, so the requests are exactly today's (AGENTS.md rule 5).
  `metaJson` is the same in both bundles. The log lines are not reworded (SPEC Assumptions).
- **`packages/action/src/run.ts` needs no change**: it already passes the outcome to `withUploadOutcome`, before it
  writes `report.json` and renders the summary and the comment.

## Applied lessons

- none — `check-lessons-index.mjs --verdict` printed `NO_CANON`: this project has promoted no lessons to
  `pharn/memory-bank/lessons-learned.md`, so there is no lesson to read or apply.

## Steps

1. `packages/core/src/report.ts`: add `| "UPLOAD_CHANGES_OMITTED"` after `| "UPLOAD_TOO_LARGE"` in the `MessageCode`
   union.
2. `packages/core/src/fix/table.ts`: add the `UPLOAD_CHANGES_OMITTED` entry right after `UPLOAD_TOO_LARGE`, with
   kind `none` and the SPEC's hint, copied exactly.
3. `packages/core/src/upload/outcome.ts`:
   - Add the text constant, built from `UPLOAD_REPORT_MAX_BYTES`. Its value must be exactly: "The changed-files list
     (`changes`) was left out of the report uploaded to pharn.dev: with it the report is larger than the upload limit
     (5242880 bytes). The check ran in full; only the run on pharn.dev lacks the list."
   - Export `changesOmittedMessage()`. Do not re-export it from `packages/core/src/index.ts`: only `bundle.ts` and
     `outcome.ts` use it.
   - Add `changesOmitted?: true` to the `ok` member, with a doc comment: only `withUploadOutcome` reads it, and the
     report carries the message, not the flag.
   - Restructure the `ok` branch of `withUploadOutcome` as described in Approach. Keep the input unchanged: spread
     and build new arrays, never push onto `report.messages`. Update the function's doc comment: an `ok` outcome with
     `changesOmitted` adds one `UPLOAD_CHANGES_OMITTED` info message and never moves the verdict.
4. `packages/core/src/upload/bundle.ts`: add `omitChanges?: boolean` to `UploadBundleOptions`, with a doc comment.
   Apply it to `reportCopy` before redaction and the cap. Only push when `reportCopy.messages` is an array. The
   schema requires it, and an array guard follows the file's existing `isContainer` style. Extend the doc comment of
   `buildUploadBundle`.
5. `packages/action/src/upload.ts`: add the second attempt in `uploadSteps` and `changesOmitted` on the `ok` outcome,
   as described in Approach. Update the comment above `runUpload` or `uploadSteps` only where it states the
   over-limit behaviour.
6. `packages/core/test/ac-fix-hints-mapping.test.ts`: add `UPLOAD_CHANGES_OMITTED` to the `OPERATIONAL` list (kind
   `none`), with a one-line comment naming the feature. The `documentedCodes()` loop needs this, because the code
   table gains the row. This is the only existing test that lists codes by name and needs the new code (see Risks for
   the ones that need nothing).
7. Docs (wording checked by review; links must resolve for the docs-links test):
   - `docs/output.md`:
     - Add a code-table row under `# Report v2`, right after the `UPLOAD_TOO_LARGE` row. It says the run was
       [uploaded](upload.md) without the changed-files list because with it the report is over the upload limit;
       that the message is `info` and the verdict does not move; and that the job's `report.json` keeps the list.
     - Rewrite the end of the changed-files **Size** paragraph. Such a run is now uploaded without `changes`, with
       `UPLOAD_CHANGES_OMITTED`. Only a report still over the limit without `changes` is not uploaded (it gets
       `UPLOAD_TOO_LARGE`, which can move a pass to warn).
     - In the **Not rendered** bullet, say the uploaded report lacks the list when it was left out to fit.
   - `docs/upload.md`:
     - Where the page says the upload includes `changes`, add that it is left out when that is what makes the report
       fit.
     - In the archive-limit sentence, describe the second attempt and the `UPLOAD_CHANGES_OMITTED` info message
       before the `UPLOAD_TOO_LARGE` case.
     - The fail-open sentence stays true, because the new message never changes the verdict.
   - `docs/LIMITS.md`:
     - In the "A report over the limit is not uploaded." entry of "Upload to pharn.dev", say first that a
       `report.json` over 5 MiB is uploaded without `changes` when that fits, then keep what still ends in
       `UPLOAD_TOO_LARGE`.
     - In "Changed lines", add one clause to "What a match therefore cannot tell": a run uploaded without its list
       gives pharn.dev no lines to tie, so that run's answer is "cannot tell".
   - `docs/THREAT-MODEL.md` row D9: replace "a report that is large for other reasons is not uploaded
     (`UPLOAD_TOO_LARGE`; …)" with the new order. Such a report is uploaded without `changes` when that fits, and
     carries the fixed `UPLOAD_CHANGES_OMITTED` info message, which holds no path or pull request value. Otherwise it
     is not uploaded (`UPLOAD_TOO_LARGE`). Name the three new AC test files in the row's test list.
   - `CHANGELOG.md`: one bullet under the existing `## [Unreleased]` → `### Changed`, with no new heading. A run whose
     report is over the 5 MiB upload limit only because of `changes` is now uploaded without the list, with the
     `UPLOAD_CHANGES_OMITTED` info message in both reports and an unchanged verdict, where before it was not
     uploaded and got `UPLOAD_TOO_LARGE`.
8. `pnpm build`. It rewrites `packages/action/dist/index.js`, and copies `packages/action/dist/typescript.js` byte for
   byte from `typescript5`, so that file is unchanged. It also writes the gitignored `packages/core/dist/` and
   `packages/cli/dist/`. Then run `pnpm lint` and `pnpm test`.

## Files

- `packages/core/src/report.ts` — `MessageCode` gains `"UPLOAD_CHANGES_OMITTED"` after `"UPLOAD_TOO_LARGE"`
- `packages/core/src/fix/table.ts` — `MESSAGE_FIXES` gains the `UPLOAD_CHANGES_OMITTED` entry (kind `none`, the SPEC's hint)
- `packages/core/src/upload/outcome.ts` — the fixed text and `changesOmittedMessage()`; `ok` outcome gains `changesOmitted?: true`; `withUploadOutcome` appends the message (with `junit` + `flaky` too), verdict and `changes` untouched
- `packages/core/src/upload/bundle.ts` — `UploadBundleOptions.omitChanges`; the copy drops `changes` and appends the message before redaction and the cap
- `packages/action/src/upload.ts` — second bundle with `omitChanges` when the first is over 5242880 bytes and the report has `changes`; `changesOmitted: true` on the `ok` outcome
- `packages/action/dist/index.js` — rebuilt by `pnpm build` (AGENTS.md rule 7)
- `packages/action/dist/typescript.js` — rewritten byte for byte by `pnpm build` (the vendored `typescript5` copy); no content change expected
- `packages/core/test/ac-fix-hints-mapping.test.ts` — `OPERATIONAL` gains `UPLOAD_CHANGES_OMITTED` (kind `none`); nothing removed or loosened
- `docs/output.md` — code-table row for `UPLOAD_CHANGES_OMITTED`; the changed-files "Size" and "Not rendered" bullets
- `docs/upload.md` — the `changes` sentence and the archive-limit sentence
- `docs/LIMITS.md` — the "A report over the limit is not uploaded." upload entry and one clause in "Changed lines"
- `docs/THREAT-MODEL.md` — row D9: the upload drops `changes` to fit, with the fixed info message; the new tests named
- `CHANGELOG.md` — one bullet under the existing `## [Unreleased]` / `### Changed`

### Explicitly not touched

- `schema/report.v2.json` — no field, type or name changes. The code description links to the table, and `changes`
  is already optional (SPEC Scope, Assumptions).
- `fixtures/release/codes.txt` — lists released codes only; this code is unreleased.
- `packages/core/src/index.ts` — `buildUploadBundle`, `UploadOutcome` and `withUploadOutcome` are already exported,
  and the new option and member come with them.
- `packages/action/src/run.ts` — already passes the outcome to `withUploadOutcome` before it writes and renders.
- `packages/action/test/ac-upload-url-failures.test.ts` — AC-22 stays as it is. Its report is over the limit because
  of 26,000 agent setup files, so it is still over without `changes`, still ends in `too_large` and still makes no
  request.
- `fixtures/upload/bundle-golden/report.json` and `fixtures/upload/bundle-golden/meta.json` — they must still match
  byte for byte, because the default path is unchanged.
- `.agents/skills/pharn-ci-explain/references/codes.md` — the skills' code reference is pinned to released versions
  (it says it covers up to v0.12.0) and is refreshed at a release, not per change. Out of the SPEC's scope.
- `pharn/features/upload-drop-changes-2/AC-TESTS.md` and its lock — the AC test mapping, never in the build's scope.
- `pharn/features/upload-drop-changes/` — the stopped earlier run's record. Its test file names are not reused.

## Acceptance mapping

- **AC-1** (unit) → Step 4, with the builder from Step 3, and the code and fix entries from Steps 1 and 2. The copy
  loses `changes` and gets the message appended before the redaction and the cap. So its `messages` are exactly the
  no-option bundle's followed by the one `info` `UPLOAD_CHANGES_OMITTED` message with the SPEC's text and fix. The
  verdict is untouched. The input is deep-copied first, so it keeps `changes`. A report without `changes` is
  schema-valid, so the copy validates. Test: `packages/core/test/ac-upload-omit-changes-bundle.test.ts`
  (AC-TESTS.md).
- **AC-2** (unit) → Step 3. The `ok` branch sets `meta.upload` to `{ status: "ok", runUrl }`, keeps `changes` and the
  verdict, appends the same message with new arrays (the input is not mutated), and also sets `flaky.uploaded: true`
  when `junit` is true and the report has `flaky`. Test: `packages/core/test/ac-upload-omit-changes-outcome.test.ts`.
- **AC-3** (integration) → Step 5. Over the limit with `changes`, the second bundle fits, so the archive sent by the
  `PUT` holds that `report.json`: no `changes`, the message last, at most 5242880 bytes, schema-valid. The outcome is
  `{ status: "ok", runUrl, changesOmitted: true }`. Test: `packages/action/test/ac-upload-omit-changes-action.test.ts`.
- **Constraints**:
  - A report at or under the limit takes the unchanged path, with no second bundle and no `changesOmitted`
    (bundle goldens, `ac-upload-*` action tests).
  - A report over the limit without `changes`, or still over without it, returns `too_large` before any request
    (AC-22 above).
  - The JUnit, app `maxBytes` and `413` branches are untouched.
  - An `info` message never moves the verdict: neither path calls `verdictOf`.
  - `withUploadOutcome` still returns a report without `meta` as it is.
  - No new request or host, no new input or config key, no new dependency, and core stays pure (`utf8ByteLength` is
    not needed in core; the size check stays in the Action with `Buffer.byteLength`).
  - The schema is unchanged.
  - `ac-fix-hints-mapping.test.ts` only gains the code.
  - `CHANGELOG.md` gets one bullet under the existing heading.
  - The dist is rebuilt.

## Risks & open questions

- **Tests that read every code but need no edit** (named per the SPEC's constraint). Each was read this run:
  - `docs-contract.test.ts` needs a code-table row for every `MESSAGE_FIXES` key. It is satisfied by the
    `docs/output.md` row.
  - `ac-fix-hints-table.test.ts`, `ac-fix-hints-words.test.ts` and `stale-docs.test.ts` need an entry with a closed
    kind and a hint of at most 200 characters, with no banned word or placeholder. The SPEC's hint passes all three.
  - `accept-clause.test.ts` needs that the accept label lowers no non-signal code. An `info` code is never lowered.
  - `report-v2-compat.test.ts` reads `fixtures/release/codes.txt`, which is not touched.
  - `ac-upload-schema.test.ts` AC-11 only needs `"UPLOAD_TOO_LARGE"` to stay in the union.
  - The SPEC's other pins: `ac-release-changelog.test.ts` AC-2 (one bullet, no heading change);
    `ac-precision-v030-schema.test.ts` AC-9 (reads the TI15 row only); `ac-pyparity2-unchanged.test.ts` AC-20 (a
    fresh dist; Step 8).
- **AC-3 input size**: the integration test must build a report whose redacted `report.json` is over 5242880 bytes
  with `changes` and under it without. Starting from `fixtures/upload/report.json` (a few KB, with `meta`) and adding
  a generated `changes` of at most 3000 files and at most 1000 ranges per file (the schema's `maxItems`) gives a
  wide margin both ways. The schema does not check the 2 MiB cap, so a larger generated `changes` still validates.
- **`docs/THREAT-MODEL.md` row D7** says "a report whose text is over 5242880 bytes is not sent". That stays true:
  the over-limit text is not sent, and a smaller copy is. The SPEC names only D9, so D7 is not reworded. A reviewer
  may want one pointer to D9 there.
- **pharn.dev** is assumed to accept a report without `changes` and an unknown code (SPEC Assumptions). This plan does
  not verify the deployed app.
- **Skills reference**: `.agents/skills/pharn-ci-explain/references/codes.md` will not list the code until the next
  release refresh. That matches how the other unreleased codes (e.g. `CONFIG_BASE_UNREADABLE`) stand today.
