---
spec_id: flaky-unquarantined-failures
spec_content_hash: 0dae81ae877dda904bd07c330ca7c3e698e464f775d38933e7071f536de87038
---

## Files

- `packages/core/test/ac-flaky-unquarantined-report.test.ts` — the tests for AC-1
- `packages/core/test/ac-flaky-unquarantined-render.test.ts` — the tests for AC-2
- `packages/action/test/ac-flaky-unquarantined-paths.test.ts` — the tests for AC-3

## Mapping

- AC-1 | unit | `packages/core/test/ac-flaky-unquarantined-report.test.ts` | packages/core/src/check.ts#check(input: CheckInput): Report (through ./text-coverage.js as junit-check.test.ts does), with CheckInput.junit = parseJunitSources({ files }) built from inline XML and CheckInput.quarantine: string[]; reads report.flaky.unquarantined?: string[] (absent when empty, at most 200, byCodeUnit order from packages/core/src/text.ts) and validates with expectValidReport
- AC-2 | unit | `packages/core/test/ac-flaky-unquarantined-render.test.ts` | packages/core/src/render/markdown.ts#renderMarkdown(report: Report): string (exported from @pharn-ci/core), over a check() report whose flaky object is replaced by a hand-built one carrying unquarantined: string[] of 25 and of 3 ids; the block is `<details><summary>N failed tests not quarantined</summary>`, one `- ` + code span line per id (first 20), and `- _…and N more not shown; report.json lists them._` only past 20
- AC-3 | integration | `packages/action/test/ac-flaky-unquarantined-paths.test.ts` | packages/cli/src/main.ts#main(argv, deps) with nodeDeps(repo) over a real temporary git repository: `pharn-ci check --base main --coverage coverage/lcov.info --junit reports/*.xml --quarantine-file <fixtures/junit/quarantine-one.json>` with `--format json` and with `--format md`; and packages/action/src/run.ts#run(deps) through ./harness.js with inputs junit-paths and policy auto, a fake app whose policy envelope has quarantine ["api.users::creates a user"] and uploadJunit true, the written report-path JSON, h.summary[0], and the report.json entry of the gzipped tar the PUT sends; the input file is fixtures/junit/failing.xml
