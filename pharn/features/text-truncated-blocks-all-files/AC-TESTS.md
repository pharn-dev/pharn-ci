---
spec_id: text-truncated-blocks-all-files
spec_content_hash: "040fd0607e86195565353899e31bfc5f586de889fc6de91cd1aee8ec770ccbee"
---

## Files

- `packages/core/test/ac-cut-blocks-all-files.test.ts` — the tests for AC-1, AC-2, AC-3 and AC-4
- `packages/core/test/ac-cut-blocks-all-files-docs.test.ts` — the tests for AC-5 and AC-6

## Mapping

- AC-1 | unit | `packages/core/test/ac-cut-blocks-all-files.test.ts` | packages/core/src/check.ts#check(input: CheckInput): Report (through packages/core/test/text-coverage.ts#check, loaded inside the test body) with diff: { text } modifying one of .github/workflows/ci.yml, src/app.ts, package.json, pyproject.toml, .pharn/ci.yml by 5001 added lines, testIntegrityMode: { input: "block" }; reads report.messages and report.verdict, validated with expectValidReport
- AC-2 | unit | `packages/core/test/ac-cut-blocks-all-files.test.ts` | packages/core/src/check.ts#check(input: CheckInput): Report (through packages/core/test/text-coverage.ts#check) with diff: { text } adding src/cutnew.test.ts with 5001 added lines, testIntegrityMode: { input: "block" }; reads report.messages and report.verdict
- AC-3 | unit | `packages/core/test/ac-cut-blocks-all-files.test.ts` | packages/core/src/acceptLabel.ts#acceptTestIntegrity(report: Report, accepted: { label: string; by: string }): Report applied to the AC-1 block report for .github/workflows/ci.yml with { label: "pharn/accepted", by: "Reviewer-1" }; reads messages, verdict and testIntegrity.accepted
- AC-4 | unit | `packages/core/test/ac-cut-blocks-all-files.test.ts` | packages/core/src/check.ts#check(input: CheckInput): Report (through packages/core/test/text-coverage.ts#check) with diff: { parsed: DiffFile[] } holding modified src/blob.ts { binary: true, textTruncated: true } and modified src/app.ts { textTruncated: true } (DiffFile from packages/core/src/diff/unified.ts), testIntegrityMode: { input: "block" }
- AC-5 | unit | `packages/core/test/ac-cut-blocks-all-files-docs.test.ts` | the repository files docs/LIMITS.md (the `- **The diff.**` item under `## 8. Size limits`), docs/output.md (the row starting ``| `TEST_INTEGRITY_TEXT_TRUNCATED` |``) and docs/checks/test-integrity.md (the blank-line paragraph holding "5000 changed lines"), read with node:fs readFileSync inside the test body
- AC-6 | unit | `packages/core/test/ac-cut-blocks-all-files-docs.test.ts` | the repository file docs/checks/test-integrity.md, read with node:fs readFileSync inside the test body: the added-JS/TS-test-file sentence of the paragraph holding "5000 changed lines"
