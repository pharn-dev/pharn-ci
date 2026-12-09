# BUILD — flaky-unquarantined-failures

ADVISORY record. Not a seal.

- Plan built: `pharn/features/flaky-unquarantined-failures/PLAN.md`.
- Chain gate: GREEN (`check-plan-spec-agree.mjs`, exit 0).
- Test-stage gate: `READY test-first` (`check-test-stage.mjs`, exit 0).
- skills: mode=none (catalogue exit 0, no installed skills).
- Seams: none touched; Step 2c was a no-op.

## Scope set (fix #7, from the plan's `## Files`)

`packages/core/src/junit/flaky.ts`, `packages/core/src/report.ts`, `schema/report.v2.json`,
`packages/core/src/render/markdown.ts`, `packages/core/test/junit-check.test.ts`,
`packages/core/test/junit-results.test.ts`, `packages/action/test/junit-action.test.ts`, `docs/output.md`,
`docs/checks/flaky-tests.md`, `SECURITY.md`, `docs/THREAT-MODEL.md`, `CHANGELOG.md`,
`packages/action/dist/index.js` (13 paths).

## Files written

- `packages/core/src/junit/flaky.ts`: `FlakyTally.unquarantinedIds`, `FLAKY_UNQUARANTINED_CAP = 200`, `flaky.unquarantined` emitted only when not empty, as the last key.
- `packages/core/src/report.ts`: `ReportFlaky.unquarantined?`, copied in `buildReport` through a conditional spread.
- `schema/report.v2.json`: optional `flaky.unquarantined` (`minItems` 1, `maxItems` 200) and one description sentence. No "since" version in the sentence: no schema text states a version for an unreleased addition.
- `packages/core/src/render/markdown.ts`: `flakyOf` refuses a non-string-array `unquarantined`; `flakyLines` renders the collapsed not-quarantined block (20 ids, "…and N more not shown" line) after the counts line.
- `packages/core/test/junit-check.test.ts`, `packages/core/test/junit-results.test.ts`, `packages/action/test/junit-action.test.ts`: the three intentional pin changes the plan names (each only adds the new key or block), plus two new cases in `junit-check.test.ts` (malformed `unquarantined` leaves the section out; an all-quarantined run has no key and no block).
- `docs/output.md`, `docs/checks/flaky-tests.md`, `SECURITY.md`, `docs/THREAT-MODEL.md`, `CHANGELOG.md`: the statements the plan lists.
- `packages/action/dist/index.js`: rebuilt with `pnpm build` (`typescript.js` unchanged).

Formatter run (biome format) on the named source, test and schema files one by one.

## Gate

- targeted (`build-gate.mjs --mode targeted`): exit 0 over the 6 declared test files.
- full (`build-gate.mjs --mode full`): FAILED. The `test` gate exited 1 (4 failed, 5593 passed, 623 s); `lint` and `build` exited 0.
  The four failures are time-bound tests unrelated to the changed files: `ac-codexmcp-growth.test.ts` AC-15 (ratio 9.05 against a limit of 8), `ac-stream-diff.test.ts` AC-2 (120 s timeout), `ti12-python-review-fixes-growth.test.ts` and `ti12-python-round2-growth.test.ts` (5 s timeouts). Run on their own afterwards, the same four files passed (4 files, 8 tests). The full run was slow throughout (623 s), which points to machine load, but that is an inference, not something this build verified. The recorded gate result stays red.

built within the named scope from a current approved plan — this is NOT a judgment that the code is correct; that is `/pharn-regress` / `/pharn-verify` + the human.
