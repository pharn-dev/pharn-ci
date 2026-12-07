---
spec_id: ti06-pinning-pair-fix
spec_content_hash: "e725bd3746bbb8f1b31b160ab470a7a3ae7ba9fb8acfda319e76859f4217222d"
---

## Files

- `packages/node-io/test/ac-ti06-affix-pair-python.test.ts` — the tests for AC-1
- `packages/core/test/ac-ti06-affix-pair-docs.test.ts` — the tests for AC-3

## Mapping

- AC-1 | integration | `packages/node-io/test/ac-ti06-affix-pair-python.test.ts` | `indexPythonTestSources(sources: { base: { files, dropped }, head: { files, dropped } })` from `packages/node-io/src/index.ts`, then `check(input: TextCheckInput): Report` from `packages/core/test/text-coverage.ts` (both loaded inside the test body) with the case's `change.diff`, `testSources` from its `base/` and `head/` `*.txt` files, that `pythonTestIndex`, and `testIntegrityMode { input: "warn" }` and `{ input: "block" }`, over `fixtures/test-integrity/TI06/pass-py-endswith-pair` and `fixtures/test-integrity/TI06/pass-py-startswith-pair` (each first checked to hold the AC's base and head lines); reads `report.testIntegrity.signals` (no `TI06`), `report.messages` (no `TEST_INTEGRITY_TI06`) and `expectValidReport` from `packages/core/test/schema.ts`; fails, never skips, without `python3` 3.9 or newer
- AC-3 | unit | `packages/core/test/ac-ti06-affix-pair-docs.test.ts` | the files `docs/LIMITS.md` (the lines from `### What TI06 misses` up to the next heading of level 1 to 3), `CHANGELOG.md` (from `## [Unreleased]` up to the next `## [`) and `docs/PRECISION.md` (the text after the per-signal table under `### Per-signal precision at block (2026-12-01)` and before the next heading), read with `readFileSync`
