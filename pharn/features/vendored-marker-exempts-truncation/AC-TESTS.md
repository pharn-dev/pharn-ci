---
spec_id: vendored-marker-exempts-truncation
spec_content_hash: 809ab70c8b3fde3ab43ccfc257832a6149100b0514c4d56c0538a746afae46a4
---

## Files

- `packages/core/test/ac-vendored-marker-exempt.test.ts` — the tests for AC-1, AC-2, AC-5, AC-6 and AC-9
- `packages/core/test/ac-vendored-marker-patterns.test.ts` — the tests for AC-4 and AC-8
- `packages/core/test/ac-removed-long-line.test.ts` — the tests for AC-7
- `packages/cli/test/ac-vendored-marker-cli.test.ts` — the tests for AC-3

## Mapping

- AC-1 | unit | `packages/core/test/ac-vendored-marker-exempt.test.ts` | packages/core/src/check.ts#check(input: CheckInput): Report, with CheckInput.baseGitattributes?: string | undefined (the root .gitattributes text at the merge base) and testIntegrityMode { input: "block" }
- AC-2 | unit | `packages/core/test/ac-vendored-marker-exempt.test.ts` | packages/core/src/check.ts#check(input: CheckInput): Report, with CheckInput.baseGitattributes and a diff of more than 5000 added lines
- AC-3 | integration | `packages/cli/test/ac-vendored-marker-cli.test.ts` | packages/cli/src/main.ts#main(argv, deps) over a real git repository: `pharn-ci check --base main --format json --test-integrity block --coverage coverage/lcov.info` (exit code and JSON report)
- AC-4 | unit | `packages/core/test/ac-vendored-marker-patterns.test.ts` | packages/core/src/check.ts#check(input: CheckInput): Report, with CheckInput.baseGitattributes holding the nine marker lines
- AC-5 | unit | `packages/core/test/ac-vendored-marker-exempt.test.ts` | packages/core/src/check.ts#check(input: CheckInput): Report, testIntegrity.signals paths
- AC-6 | unit | `packages/core/test/ac-vendored-marker-exempt.test.ts` | packages/core/src/check.ts#check(input: CheckInput): Report, with and without CheckInput.baseGitattributes
- AC-7 | unit | `packages/core/test/ac-removed-long-line.test.ts` | packages/core/src/check.ts#check(input: CheckInput): Report, with no CheckInput.baseGitattributes
- AC-8 | unit | `packages/core/test/ac-vendored-marker-patterns.test.ts` | packages/core/src/check.ts#check(input: CheckInput): Report, with CheckInput.baseGitattributes with and without an uninterpretable unsetting line
- AC-9 | unit | `packages/core/test/ac-vendored-marker-exempt.test.ts` | packages/core/src/check.ts#check(input: CheckInput): Report, with a rename into the vendored directory
