---
spec_id: ti07-ti17-block-default
spec_content_hash: e448591e149c67c1f239361c23c89b37d3489606530314418c4ee5dc67ed7106
---

## Files

- `packages/core/test/ac-ti0717blk-ti07-modes.test.ts` — the tests for AC-1
- `packages/core/test/ac-ti0717blk-ti17-modes.test.ts` — the tests for AC-2 and AC-3
- `packages/core/test/ac-ti0717blk-accept.test.ts` — the tests for AC-4
- `packages/core/test/ac-ti0717blk-policy.test.ts` — the tests for AC-5, AC-6 and AC-7
- `packages/core/test/ac-ti0717blk-render.test.ts` — the tests for AC-8
- `packages/core/test/ac-ti0717blk-docs.test.ts` — the tests for AC-9 to AC-14

## Mapping

- AC-1 | integration | `packages/core/test/ac-ti0717blk-ti07-modes.test.ts` | `check(input)` from `packages/core/test/text-coverage.ts` (core `check()` in `packages/core/src/check.ts`) over `fixtures/test-integrity/TI07/warn-tobe-number/` (`change.diff`, `base/` and `head/` `.txt` sides as `testSources`) with `testIntegrityMode: { input: "block" }` and `{ input: "warn" }`, no policy, reading `report.testIntegrity.signals` (TI07 severity), the `TEST_INTEGRITY_TI07` message level and `report.verdict`
- AC-2 | integration | `packages/core/test/ac-ti0717blk-ti17-modes.test.ts` | `check(input)` from `packages/core/test/text-coverage.ts` over each of `fixtures/test-integrity/TI17/warn-matcher-arrow.diff`, `warn-helper-pytest.diff`, `warn-wildcard-tobe.diff`, `warn-self-tobe.diff` with `testIntegrityMode: { input: "block" }` and `{ input: "warn" }`, no policy, reading the TI17 signal severity and the `TEST_INTEGRITY_TI17` message level
- AC-3 | integration | `packages/core/test/ac-ti0717blk-ti17-modes.test.ts` | `check(input)` from `packages/core/test/text-coverage.ts` over `fixtures/switched-off/ti17-shadow-imported/` (`change.diff` with `base/` and `head/` sides as `testSources`) in modes `block` and `warn`, reading the TI17 shadow signal's severity
- AC-4 | integration | `packages/core/test/ac-ti0717blk-accept.test.ts` | AC-1's mode-`block` `check()` report, then `acceptLabelApplies(report): boolean` and `acceptTestIntegrity(report, { label: "pharn/accepted", by: <a login that is not the author> }): Report` from `packages/core/src/acceptLabel.ts`, reading `testIntegrity.verdict`, the TI07 severity and the `TEST_INTEGRITY_ACCEPTED` message
- AC-5 | integration | `packages/core/test/ac-ti0717blk-policy.test.ts` | `resolveInputs` (`packages/core/src/inputs.ts`) then `applyPolicy(layers, policy)` (`packages/core/src/policy/apply.ts`) with an app `ResolvedPolicy` setting `test_integrity.signals` `TI07`/`TI17` to `warn` and to `off`, and none, then `check()` with `testIntegrityMode`, `policy`, `policyIgnored` and `signalOverrides` from the application, over AC-1's case and `warn-self-tobe.diff`, reading the TI07/TI17 signals, their messages and `report.verdict`
- AC-6 | integration | `packages/core/test/ac-ti0717blk-policy.test.ts` | the same `resolveInputs` → `applyPolicy` → `check()` path with a file `ResolvedPolicy` setting `TI07` to `warn`, over AC-1's case in mode `block`, reading the TI07 severity and the `POLICY_OVERRIDE_IGNORED` message text naming `test_integrity.signals.TI07`
- AC-7 | integration | `packages/core/test/ac-ti0717blk-policy.test.ts` | `check()` over AC-1's case with `testIntegrityMode: { input: "block", config: "warn" }`, reading the TI07 severity and `report.testIntegrity.mode`
- AC-8 | unit | `packages/core/test/ac-ti0717blk-render.test.ts` | packages/core/src/render/markdown.ts#renderMarkdown(report: Report, options?: RenderMarkdownOptions): string, on AC-1's mode-`block` and mode-`warn` reports, reading the TI07 hint line
- AC-9 | unit | `packages/core/test/ac-ti0717blk-docs.test.ts` | the text of `docs/checks/test-integrity.md` read with `node:fs` `readFileSync`: the signal table rows, the "What fails in the quick start" rows and the paragraph under the signal table
- AC-10 | unit | `packages/core/test/ac-ti0717blk-docs.test.ts` | the text of `README.md` read with `readFileSync`: the quick-start bullet about `test-integrity: block`
- AC-11 | unit | `packages/core/test/ac-ti0717blk-docs.test.ts` | the text of `docs/LIMITS.md` read with `readFileSync`: "What TI07 misses", the `edited-expected-value` and `always-true-matcher` lines, "What TI17 misses"
- AC-12 | unit | `packages/core/test/ac-ti0717blk-docs.test.ts` | the text of `docs/output.md` read with `readFileSync`: the `TEST_INTEGRITY_TI07` and `TEST_INTEGRITY_TI17` code-table rows
- AC-13 | unit | `packages/core/test/ac-ti0717blk-docs.test.ts` | the text of `CHANGELOG.md` read with `readFileSync`: the `## [Unreleased]` section's Changed entry and its CORE-618 precision line
- AC-14 | unit | `packages/core/test/ac-ti0717blk-docs.test.ts` | the text of `docs/PRECISION.md` read with `readFileSync`: the section 3 Skylos table rows `edited-expected-value` and `always-true-matcher`
