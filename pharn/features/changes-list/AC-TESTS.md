---
spec_id: changes-list
spec_content_hash: "2dd8cdfcdb1d58c934a16a18b82bc164e5c938e2813e2aa60440b1c69344f2fb"
---

## Files

- `packages/core/test/ac-changes-list-statuses.test.ts` — the test for AC-1
- `packages/core/test/ac-changes-list-two-files.test.ts` — the test for AC-2
- `packages/core/test/ac-changes-list-ranges.test.ts` — the test for AC-3
- `packages/core/test/ac-changes-list-caps.test.ts` — the test for AC-4
- `packages/core/test/ac-changes-list-budget.test.ts` — the test for AC-5
- `packages/core/test/ac-changes-list-no-text.test.ts` — the test for AC-6
- `packages/core/test/ac-changes-list-presence.test.ts` — the test for AC-7
- `packages/cli/test/ac-changes-list-adapters.test.ts` — the test for AC-8
- `packages/core/test/ac-changes-list-schema.test.ts` — the test for AC-9

## Mapping

- AC-1 | integration | `packages/core/test/ac-changes-list-statuses.test.ts` | packages/core/src/check.ts#check(input: CheckInput): Report (through packages/core/test/text-coverage.ts#check for a coverage text) with diff { text } of each of fixtures/changes/{added,modified,rename-edited,rename-pure,deleted,binary,unknown-to-coverage}.diff, coverage fixtures/changes/math.info, repoFiles from fixtures/changes/files.txt; reads report.changes (optional ReportChanges) and report.diffCoverage.files
- AC-2 | integration | `packages/core/test/ac-changes-list-two-files.test.ts` | packages/core/src/check.ts#check(input: CheckInput): Report (through packages/core/test/text-coverage.ts#check) with diff { text } of fixtures/changes/two-files.diff, coverage fixtures/changes/math.info, repoFiles from fixtures/changes/files.txt; reads report.changes.files and report.diffCoverage.files
- AC-3 | unit | `packages/core/test/ac-changes-list-ranges.test.ts` | packages/core/src/check.ts#check(input: CheckInput): Report (through packages/core/test/text-coverage.ts#check) with diff { text } of fixtures/changes/ranges.diff and of fixtures/changes/no-counts.diff; reads report.changes.files[0].addedLines and .hunks
- AC-4 | unit | `packages/core/test/ac-changes-list-caps.test.ts` | packages/core/src/check.ts#check(input: CheckInput): Report (through packages/core/test/text-coverage.ts#check) with diff { text } generated in the test for cases (a) to (f); reads report.changes (files, truncated, each entry's addedLines, hunks and linesTruncated) and measures UTF-8 bytes of JSON.stringify(changes, null, 2)
- AC-5 | integration | `packages/core/test/ac-changes-list-budget.test.ts` | packages/core/src/check.ts#check(input: CheckInput): Report (through packages/core/test/text-coverage.ts#check) with a generated 3000-file diff { text }, a generated lcov text naming every file, testIntegrityMode "block"; then packages/core/src/upload/bundle.ts#buildUploadBundle(report: Report, meta: UploadMeta, options?: UploadBundleOptions): UploadBundle (meta from packages/core/src/upload/meta.ts#buildUploadMeta); reads report.changes and the sizes of JSON.stringify(report, null, 2) + "\n" and bundle.reportJson
- AC-6 | integration | `packages/core/test/ac-changes-list-no-text.test.ts` | packages/core/src/check.ts#check(input: CheckInput): Report (through packages/core/test/text-coverage.ts#check) with a diff { text } built in the test adding lines to a JavaScript source file and a Markdown file (the S05 key shape assembled at run time, and a marker word); then packages/core/src/upload/bundle.ts#buildUploadBundle(report: Report, meta: UploadMeta, options?: UploadBundleOptions): UploadBundle; reads report.changes.files, JSON.stringify(report, null, 2) and bundle.reportJson
- AC-7 | integration | `packages/core/test/ac-changes-list-presence.test.ts` | packages/core/src/check.ts#check(input: CheckInput): Report (through packages/core/test/text-coverage.ts#check) four times: diff { text: "" }; diff { unavailable: string }; diff { text } of fixtures/changes/two-files.diff with coverage { files: [{ missingFile }] }; and the same diff with fixtures/changes/math.info and exclude ["src/**"]; reads report.changes, report.messages codes and report.diffCoverage.files
- AC-8 | integration | `packages/cli/test/ac-changes-list-adapters.test.ts` | packages/cli/src/main.ts#main(argv: string[], deps: CliDeps): Promise<number> with `check --base <base> --coverage <lcov> --format json` and the real node deps (packages/cli/src/nodeDeps.ts#nodeDeps(cwd?: string): CliDeps), on a real temporary git repository whose head commit creates NOTES.md and adds lines 4 to 9 of src/math.js; and packages/action/src/run.ts#run(deps: ActionDeps): Promise<Report | undefined> twice, for a pull_request event whose base commit is not in the checkout (api.compareDiff answering with that change's `git diff --unified=0` text) and in PR-number mode (the pr-number input, api.compareDiff answering the same); reads the printed report and each written report.json, validated with packages/core/test/schema.ts#expectValidReport
- AC-9 | integration | `packages/core/test/ac-changes-list-schema.test.ts` | schema/report.v2.json read as JSON (its properties.changes.description), and packages/core/test/schema.ts#validateReport / #expectValidReport over packages/core/src/check.ts#check(input: CheckInput): Report (through packages/core/test/text-coverage.ts#check) for every fixtures/changes/*.diff, plus five altered copies of the modified.diff report (status "copied", binary false, addedLines [4], truncated 0, a hunk oldStart -1)
