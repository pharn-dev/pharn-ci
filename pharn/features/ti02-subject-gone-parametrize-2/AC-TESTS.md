---
spec_id: ti02-subject-gone-parametrize-2
spec_content_hash: 1496fd6abbfdc77d78aa3ba9e618e3f4d196c91845eb1e2cc003c0f3595c01af
---

## Files

- `packages/core/test/ac-ti02-export-removed.test.ts` — the tests for AC-1, AC-2, AC-3, AC-4, AC-5 and AC-6
- `packages/cli/test/ac-ti02-export-removed-cli.test.ts` — the test for AC-7
- `packages/node-io/test/ac-ti02-parametrize-row-count.test.ts` — the tests for AC-8, AC-9 and AC-10
- `packages/core/test/ac-ti02-export-removed-docs.test.ts` — the tests for AC-11, AC-12 and AC-13

## Mapping

- AC-1 | integration | `packages/core/test/ac-ti02-export-removed.test.ts` | check(input: TextCheckInput): Report from packages/core/test/text-coverage.ts (wrapping check() of packages/core/src/check.ts), with diff.text modifying src/math.ts and src/math.test.ts, repoFiles holding both, testSources: TestSources holding src/math.test.ts at base and head, the new optional CheckInput field subjectSources: TestSources holding src/math.ts at base and head, testIntegrityMode { input: "block" }; asserts report.testIntegrity.signals and report.messages, and expectValidReport from packages/core/test/schema.ts
- AC-2 | integration | `packages/core/test/ac-ti02-export-removed.test.ts` | check(input: TextCheckInput): Report with the AC-1 inputs and testIntegrityMode { input: "block" }, { input: "warn" } and { input: "off" }
- AC-3 | integration | `packages/core/test/ac-ti02-export-removed.test.ts` | check(input: TextCheckInput): Report with the AC-1 inputs where the removed test's body is expect(legacyAdd(1, 2)).toBe(add(1, 2));
- AC-4 | integration | `packages/core/test/ac-ti02-export-removed.test.ts` | check(input: TextCheckInput): Report, three inputs shaped like AC-1 (an export list, an exported const, an aliased import legacyAdd as oldAdd), each with subjectSources holding src/math.ts at base and head
- AC-5 | integration | `packages/core/test/ac-ti02-export-removed.test.ts` | check(input: TextCheckInput): Report with src/math.js and src/math.test.js (import from "./math.js"), testSources and subjectSources holding them at base and head
- AC-6 | integration | `packages/core/test/ac-ti02-export-removed.test.ts` | check(input: TextCheckInput): Report with the AC-1 inputs plus the tests legacy adds zero and adds negatives, all three removed at head
- AC-7 | integration | `packages/cli/test/ac-ti02-export-removed-cli.test.ts` | main(argv: string[], cliDeps: CliDeps): Promise<number> from packages/cli/src/main.ts with nodeDeps(dir) from packages/cli/src/nodeDeps.ts and deps.stdout captured, argv ["check", "--format", "json", "--test-integrity", "block", "--base", <first commit>, "--coverage", <lcov file>] in a real temporary git repository of two commits; asserts the JSON report on stdout with expectValidReport
- AC-8 | integration | `packages/node-io/test/ac-ti02-parametrize-row-count.test.ts` | indexPythonTestSources(sources: TestSources): Promise<PythonTestIndex | undefined> from packages/node-io/src/index.ts (real python3), then check(input: TextCheckInput): Report from packages/core/test/text-coverage.ts with diff.text, repoFiles, testSources holding tests/test_total.py at base and head, and pythonTestIndex; asserts TI02 signals, the TEST_INTEGRITY_TI02 message, testIntegrity.changes.totals and expectValidReport
- AC-9 | integration | `packages/node-io/test/ac-ti02-parametrize-row-count.test.ts` | indexPythonTestSources(sources: TestSources) then check(input: TextCheckInput): Report, with the table given as the name CASES, the call make_cases(), the starred literal [*CASES, ([1, 2], 3)], and two stacked decorators whose second table is the name SCALES
- AC-10 | integration | `packages/node-io/test/ac-ti02-parametrize-row-count.test.ts` | indexPythonTestSources(sources: TestSources) then check(input: TextCheckInput): Report, with a second row pytest.param(…) marked pytest.mark.skip, pytest.mark.skipif(True, reason="never") and [pytest.mark.xfail(reason="later")]
- AC-11 | unit | `packages/core/test/ac-ti02-export-removed-docs.test.ts` | docs/LIMITS.md, the section from the heading ### What TI02 misses to the next heading of its level or higher, read as text with whitespace collapsed
- AC-12 | unit | `packages/core/test/ac-ti02-export-removed-docs.test.ts` | docs/LIMITS.md, the section from the heading ### What TI02 misses to the next heading of its level or higher, read as text with whitespace collapsed; the bullet holding superset
- AC-13 | unit | `packages/core/test/ac-ti02-export-removed-docs.test.ts` | CHANGELOG.md section ## [Unreleased] up to the next ## [ heading; codeRow("TEST_INTEGRITY_TI02") from packages/core/test/codeTable.ts (the docs/output.md code table row); the one line of docs/checks/test-integrity.md that starts with | TI02 |
