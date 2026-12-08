---
spec_id: ti12-py-round2-fixes
spec_content_hash: "e0eb5a24d00b99f9348c9f9fbae71ae4c2a3cce34284ecb6f17a1c353e0da094"
---

## Files

- `packages/node-io/test/ac-core643-r2-class-members.test.ts` — the tests for AC-1
- `packages/node-io/test/ac-core643-r2-packages.test.ts` — the tests for AC-2
- `packages/node-io/test/ac-core643-r2-module-rebound.test.ts` — the tests for AC-3

## Mapping

- AC-1 | integration | `packages/node-io/test/ac-core643-r2-class-members.test.ts` | the cases warn-py-inherited-member, warn-py-class-rebound-assign and warn-py-class-rebound-under-if under fixtures/test-integrity/TI12/ (base and head texts as `<path>.txt`, change.diff) through packages/node-io/src/index.ts#indexPythonSources(tests: TestSources, changed: readonly PythonSourceFile[]): Promise<PythonTestIndex | undefined> (tests = the case's test-named files at base and head; changed = the diff's non-test-named .py files with their head text), then packages/core/src/index.ts#check(input: CheckInput): Report with diff { text }, repoFiles, testSources, pythonTestIndex and testIntegrityMode { input: "warn" } and { input: "block" }
- AC-2 | integration | `packages/node-io/test/ac-core643-r2-packages.test.ts` | the cases warn-py-reexport-unchanged-package (head/app/__init__.py.txt is the untouched file: in repoFiles, never in the diff, never sent as a changed source) and warn-py-self-import-test-named (mylib/test_helpers.py is test-named: a test file at base and head, never sent as a changed source) through packages/node-io/src/index.ts#indexPythonSources(tests: TestSources, changed: readonly PythonSourceFile[]): Promise<PythonTestIndex | undefined>, then packages/core/src/index.ts#check(input: CheckInput): Report in modes warn and block
- AC-3 | integration | `packages/node-io/test/ac-core643-r2-module-rebound.test.ts` | the cases warn-py-global-rebound and warn-py-attribute-assign through packages/node-io/src/index.ts#indexPythonSources(tests: TestSources, changed: readonly PythonSourceFile[]): Promise<PythonTestIndex | undefined>, then packages/core/src/index.ts#check(input: CheckInput): Report in modes warn and block; and packages/core/src/index.ts#pythonRunOutcome(result: PythonSpawnResult, count: number, command: string, sources?: number) with count 0 and sources 1 on a hand-built stdout holding one source entry with the keys id, parsed, defs, binds, star, rebound, reboundAttrs, whose defs hold one class entry with the keys name, kind, line, endLine, parent, hasBases, rebound — complete, then each of the five malformed forms
