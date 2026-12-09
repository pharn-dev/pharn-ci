---
spec_id: ti14-parsed-config-3
spec_content_hash: "2176b9bc608d62fd176abcb8d89e8537ba51a41e1d93bd0314e00d43801b1e8a"
---

## Files

- `packages/cli/test/ac-ti14-copies-threshold.test.ts` — the tests for AC-1, AC-2 and AC-3
- `packages/cli/test/ac-ti14-copies-exclusion.test.ts` — the tests for AC-4 and AC-5
- `packages/cli/test/ac-ti14-copies-worktree.test.ts` — the tests for AC-6, AC-7 and AC-8
- `packages/core/test/ac-ti14-copies-docs.test.ts` — the tests for AC-9

## Mapping

- AC-1 | integration | `packages/cli/test/ac-ti14-copies-threshold.test.ts` | the CLI `main(["check", "--base", <base sha>, "--format", "json", "--test-integrity", <mode>, "--coverage", "coverage/lcov.info"], nodeDeps(dir))` from `packages/cli/src/main.ts` and the Action `run(deps)` from `packages/action/src/run.ts` (inputs `coverage-file`, `test-integrity`, `comment: false`, `policy: never`, `upload: never`; a `pull_request` context with the base and head shas; real git through node-io), over a real temporary repository, reading `report.testIntegrity.signals` and `report.messages`
- AC-2 | integration | `packages/cli/test/ac-ti14-copies-threshold.test.ts` | the CLI `main(["check", "--base", <base sha>, ...])` and the Action `run(deps)` as for AC-1, mode `block`, over two real temporary repositories (threshold line removed; config deleted), reading `report.testIntegrity.signals`
- AC-3 | integration | `packages/cli/test/ac-ti14-copies-threshold.test.ts` | the CLI `main(["check", "--base", <base sha>, ...])` and the Action `run(deps)` as for AC-1, mode `block`, over two real temporary repositories (padded head 50; padded head 90), reading `report.testIntegrity.signals` and `report.messages`
- AC-4 | integration | `packages/cli/test/ac-ti14-copies-exclusion.test.ts` | the CLI `main(["check", "--base", <base sha>, ..., "--exclude", "src/gen/**"])` and the Action `run(deps)` with the `exclude` input, mode `block`, over two real temporary repositories, reading `report.testIntegrity.signals` and `report.messages`
- AC-5 | integration | `packages/cli/test/ac-ti14-copies-exclusion.test.ts` | the CLI `main(["check", "--base", <base sha>, ...])` and the Action `run(deps)`, mode `block`, over a real temporary repository whose head appends `./dist/**`, reading `report.testIntegrity.signals` and `report.messages`
- AC-6 | integration | `packages/cli/test/ac-ti14-copies-worktree.test.ts` | the CLI `main(["check", "--base", <base sha>, ...])` and the Action `run(deps)`, mode `block`, over a real temporary repository with an uncommitted working-tree edit of `.pharn/ci.yml`, reading `report.testIntegrity.signals`
- AC-7 | integration | `packages/cli/test/ac-ti14-copies-worktree.test.ts` | the CLI `main(["check", "--base", <base sha>, ...])` and the Action `run(deps)`, mode `block`, over a real temporary repository whose working tree drops the committed exclusion, reading `report.testIntegrity.signals`
- AC-8 | integration | `packages/cli/test/ac-ti14-copies-worktree.test.ts` | the CLI `main(["check", "--base", <base sha>, ...])` and the Action `run(deps)`, mode `block`, over a real temporary repository whose working tree alone adds `src/**` to the exclusion list, reading `report.testIntegrity.signals` and `report.messages`
- AC-9 | unit | `packages/core/test/ac-ti14-copies-docs.test.ts` | the text of `docs/LIMITS.md` (the `### What TI14 misses` section up to the next heading), `docs/THREAT-MODEL.md` (the table row starting `| C10 |`) and `CHANGELOG.md` (the `## [Unreleased]` section), read with `readFileSync` and whitespace-folded, holding the pinned phrases listed in PLAN.md under "Pinned doc phrases"
