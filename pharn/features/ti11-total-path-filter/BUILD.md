# BUILD — ti11-total-path-filter (advisory record)

- **Plan built:** `pharn/features/ti11-total-path-filter/PLAN.md` (the round-3 re-plan, `spec_content_hash` 01f8a933...).
- **Chain gate:** GREEN, by `check-plan-spec-agree.mjs`. It was run after the build, not before it (Step 2 was skipped
  in order; the test-stage gate of Step 0 ran first and the plan's hash matches `AC-TESTS.md`).
- **Test-stage gate token (verbatim):** `READY test-first — the mapping holds and the lock records a red run over the pinned tests`
- **Writes-scope set (fix #7):** 106 paths from the plan's `## Files` (the setter printed `writes-scope set: 106 path(s)`),
  anchored with `reconcile-baseline.mjs --anchor --by pharn-build` (5516 paths).
- **Gate result:** passed. `build-gate.mjs --mode targeted` exit 0 (26 test files); `--mode full` exit 0 (test, lint, build).
- **Skills line:** `skills: mode=none (catalogue exit 0)`; no installed skills.

## Files written

Code:

- `packages/core/src/signals/filterTotality.ts` (new), `workflowFilters.ts` (new), `workflowFilterTokens.ts` (new),
  `ti11Filters.ts` (new)
- `packages/core/src/signals/ti11.ts` (appended `runsTestCommand`)
- `packages/core/src/workflowSources.ts` (new), `packages/core/src/index.ts`, `packages/core/src/check.ts`
- `packages/node-io/src/gatherSources.ts`
- `packages/action/dist/index.js` (rebuilt by `pnpm build`)

Tests: `packages/core/test/ti11-path-filter-fixtures.test.ts`, `ti11-filter-reader.test.ts`,
`ti11-workflow-source-select.test.ts`, `packages/node-io/test/ti11-workflow-sources-gather.test.ts`.

Fixtures: 8 `block-filter-*` and 23 `pass-filter-*` case directories under `fixtures/test-integrity/TI11/`.

Docs: `docs/LIMITS.md`, `docs/output.md`, `docs/checks/test-integrity.md`, `docs/THREAT-MODEL.md`, `CHANGELOG.md`.

## Notes for the reviewer

- One Bash-authored edit slipped in: a small Python one-off replaced `isBlockHeader` and renamed an interface in
  `packages/core/src/signals/workflowFilters.ts` right after that file was written with the Write tool. The file is inside
  the declared scope; `/pharn-verify`'s reconcile gate is where a Bash write is judged.
- The plan's "Moved steps" bullet in `docs/LIMITS.md` was left as it is (the plan's open question for the human).
- The coordinator follow-up for the private product spec's TI11 row is not done here.

Built within the named scope from a current approved plan — this is NOT a judgment that the code is correct; that is
`/pharn-regress` / `/pharn-verify` + the human.
