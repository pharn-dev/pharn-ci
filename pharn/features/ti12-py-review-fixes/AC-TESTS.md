---
spec_id: ti12-py-review-fixes
spec_content_hash: 005f29bf63b98013811a1513122b25011dbba3c8f4d5c81ac8b265dedb50afff
---

## Files

- `packages/node-io/test/ac-core643-fix-fixtures.test.ts` — the tests for AC-1
- `packages/core/test/ac-core643-fix-rebound-caps.test.ts` — the tests for AC-2
- `packages/core/test/ac-core643-fix-docs.test.ts` — the test for AC-3

## Mapping

- AC-1 | integration | `packages/node-io/test/ac-core643-fix-fixtures.test.ts` | the eight AC-1 cases under fixtures/test-integrity/TI12/ through packages/node-io/src/index.ts#indexPythonSources(tests, changed), then packages/core/src/index.ts#check(input: CheckInput): Report in modes warn and block
- AC-2 | unit | `packages/core/test/ac-core643-fix-rebound-caps.test.ts` | packages/core/src/testIndex/pythonOutcome.ts#pythonRunOutcome(result, 0, command, 2) on a hand-built stdout, then packages/core/src/signals/ti12.ts#detectTI12(touched, diff, sources): TestIntegritySignal[]
- AC-3 | unit | `packages/core/test/ac-core643-fix-docs.test.ts` | docs/LIMITS.md, the section under the heading ### What TI12 misses
