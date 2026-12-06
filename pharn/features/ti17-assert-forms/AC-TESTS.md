---
spec_id: ti17-assert-forms
spec_content_hash: 3aa3264c5985bffb18b80d89bf63db6e051094c860b3c683eff171864b472e9e
---

## Files

- `packages/core/test/ac-ti17forms-node-assert.test.ts` — the tests for AC-1
- `packages/core/test/ac-ti17forms-chai-expect.test.ts` — the tests for AC-2
- `packages/core/test/ac-ti17forms-receiver-message.test.ts` — the tests for AC-3
- `packages/core/test/ac-ti17forms-unittest.test.ts` — the tests for AC-4
- `packages/core/test/ac-ti17forms-python-is.test.ts` — the tests for AC-5
- `packages/core/test/ac-ti17forms-white-space.test.ts` — the tests for AC-6
- `packages/core/test/ac-ti17forms-replaced.test.ts` — the tests for AC-7
- `packages/core/test/ac-ti17forms-one-per-file.test.ts` — the tests for AC-8
- `packages/core/test/ac-ti17forms-modes.test.ts` — the tests for AC-9
- `packages/core/test/ac-ti17forms-docs.test.ts` — the tests for AC-10
- `packages/core/test/ac-ti17forms-threat-model.test.ts` — the tests for AC-11
- `packages/core/test/ac-ti17forms-limits.test.ts` — the tests for AC-12

## Mapping

- AC-1 | integration | `packages/core/test/ac-ti17forms-node-assert.test.ts` | packages/core/src/check.ts#check(input: CheckInput): Report — a diff text adding each node:assert line to src/cart.test.ts (built from parts), mode block, report validated by expectValidReport; reads testIntegrity.signals (id TI17) and messages (code TEST_INTEGRITY_TI17)
- AC-2 | integration | `packages/core/test/ac-ti17forms-chai-expect.test.ts` | packages/core/src/check.ts#check(input: CheckInput): Report — a diff text adding each chai expect line to src/cart.test.ts (built from parts), mode block; reads the TI17 signal and the TEST_INTEGRITY_TI17 message
- AC-3 | integration | `packages/core/test/ac-ti17forms-receiver-message.test.ts` | packages/core/src/check.ts#check(input: CheckInput): Report — diffs adding chai.assert.equal and a three-argument assert.strictEqual to src/cart.test.ts, and assert.deepEqual to src/cart.test.js, mode block; reads the TI17 signal's severity, path and line
- AC-4 | integration | `packages/core/test/ac-ti17forms-unittest.test.ts` | packages/core/src/check.ts#check(input: CheckInput): Report — diffs adding self.assertIs, self.assertEquals (with and without a message) to a unittest.TestCase method and a bare assertIs to a test function of tests/test_cart.py, diff alone, mode block; reads the TI17 signal and the TEST_INTEGRITY_TI17 message
- AC-5 | integration | `packages/core/test/ac-ti17forms-python-is.test.ts` | packages/core/src/check.ts#check(input: CheckInput): Report — diffs adding `assert E is E` (plain, and with a quoted key and a message) to a pytest test of tests/test_cart.py, mode block; reads the TI17 signal
- AC-6 | integration | `packages/core/test/ac-ti17forms-white-space.test.ts` | packages/core/src/check.ts#check(input: CheckInput): Report — diffs whose two operands differ only by blanks inside an index key (assert.strictEqual, chai to.equal, self.assertIs, assert is), mode block; reads the TI17 signal's line
- AC-7 | integration | `packages/core/test/ac-ti17forms-replaced.test.ts` | packages/core/src/check.ts#check(input: CheckInput): Report — one-hunk diffs that remove an assertion against an expected value and add the same spelling against the same operand, mode block; reads the TI17 signal
- AC-8 | integration | `packages/core/test/ac-ti17forms-one-per-file.test.ts` | packages/core/src/check.ts#check(input: CheckInput): Report — a diff adding three self-comparisons in old and new spellings to one test of src/cart.test.ts and one of tests/test_cart.py, mode block; reads the one TI17 signal per file, its line and its detail text, and the TEST_INTEGRITY_TI17 messages
- AC-9 | integration | `packages/core/test/ac-ti17forms-modes.test.ts` | packages/core/src/check.ts#check(input: CheckInput): Report — the assert.strictEqual diff with a passing lcov covering src/cart.ts, testIntegrityMode block, warn and off; reads the TI17 signal severity, the TEST_INTEGRITY_TI17 message level and the report verdict
- AC-10 | unit | `packages/core/test/ac-ti17forms-docs.test.ts` | docs/checks/test-integrity.md (the one line starting `| TI17 |`) and CHANGELOG.md (the `## [Unreleased]` section), read as text
- AC-11 | unit | `packages/core/test/ac-ti17forms-threat-model.test.ts` | docs/THREAT-MODEL.md (item 44, from the line starting `44. **TI17` up to the line starting `45. `), read as text
- AC-12 | unit | `packages/core/test/ac-ti17forms-limits.test.ts` | docs/LIMITS.md (the `### What TI17 misses` section up to the next `### ` or `## ` heading), read as text
