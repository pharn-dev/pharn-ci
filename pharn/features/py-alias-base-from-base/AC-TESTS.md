---
spec_id: py-alias-base-from-base
spec_content_hash: "d9d7a567ddd260ffcbc8308e7fe0c5e9c82ec935df2a667e9aad6c4e94e87388"
---

## Files

- `packages/node-io/test/ac-pyaliasbase-unconditional.test.ts` — the tests for AC-1
- `packages/node-io/test/ac-pyaliasbase-skipif.test.ts` — the tests for AC-2
- `packages/core/test/ac-pyaliasbase-limits-docs.test.ts` — the tests for AC-3

## Mapping

- AC-1 | integration | `packages/node-io/test/ac-pyaliasbase-unconditional.test.ts` | packages/node-io/src/index.ts#indexPythonTestSources(sources: TestSources) then packages/core/test/text-coverage.ts#check(input: TextCheckInput): Report with testIntegrityMode block, read at report.testIntegrity.signals (TI03)
- AC-2 | integration | `packages/node-io/test/ac-pyaliasbase-skipif.test.ts` | packages/node-io/src/index.ts#indexPythonTestSources(sources: TestSources) then packages/core/test/text-coverage.ts#check(input: TextCheckInput): Report with testIntegrityMode block, read at report.testIntegrity.signals (TI03)
- AC-3 | unit | `packages/core/test/ac-pyaliasbase-limits-docs.test.ts` | docs/LIMITS.md, the section under the heading "### What TI03 misses", read as text
