# BUILD — ti14-parsed-config-3 (iteration 1)

Plan built: `pharn/features/ti14-parsed-config-3/PLAN.md` (round 3).

- Test-stage gate (Step 0, `check-test-stage.mjs`): `READY test-first — the mapping holds and the lock records a red run over the pinned tests`
- Chain gate (`check-plan-spec-agree.mjs`): GREEN. Run late, after the code was written (Step 2 should have run before Step 3; it did not), with the same GREEN verdict.
- Seam config: `check-seam-config.mjs` GREEN; no seam touched, so the walk was a no-op.
- skills: mode=none (catalogue exit 0, no installed skills)
- Writes-scope set from the plan's `## Files`: 32 paths (`set-writes-scope.cjs --from-plan`, anchored with `reconcile-baseline.mjs --anchor`).
- Gate result: **failed**. `build-gate.mjs --mode targeted` exit 0 (11 files). `build-gate.mjs --mode full`: build exit 0, test exit 1 (final stamp exit 5/1: 2 failed, 5996 passed). The two red tests are timeouts, outside `## Files`:
  - `packages/core/test/ac-stream-diff.test.ts` AC-2 (120000 ms timeout under the full run; passes in 16 s run alone)
  - `packages/core/test/ti12-python-review-fixes-growth.test.ts` (5000 ms timeout; passes run alone)
  Neither was edited. Whether they are red before this change was not checked (no git write was allowed to make a baseline).
- `pnpm lint` typecheck: all four projects Done; Biome format run on each changed source and test file.

## Files written

Source: `packages/core/src/signals/ti14.ts`, `packages/core/src/check.ts`, `packages/node-io/src/configFile.ts`, `packages/cli/src/main.ts`, `packages/action/src/run.ts`, `packages/action/dist/index.js` (rebuilt by `pnpm build`).

Tests: `packages/node-io/test/config-file-at-head.test.ts`, `packages/node-io/test/config-committed-copies.test.ts`, `packages/core/test/ti14-committed-copies.test.ts`, `packages/cli/test/ti14-committed-constraints.test.ts`, `packages/cli/test/ti14-committed-changes.test.ts`, `packages/cli/test/ti14-committed-fallback.test.ts`, `packages/cli/test/config-git-fake.ts` (optional `headFiles`), `packages/cli/test/ac-config-at-merge-base-table.test.ts` (passes each scenario's head copy; expectations unchanged).

Fixtures: `fixtures/ti14-committed-copies/` (README.txt and 13 files).

Docs: `docs/LIMITS.md`, `docs/THREAT-MODEL.md` (row C10), `docs/config.md`, `CHANGELOG.md`.

## Deviations to flag

- The first draft of `packages/node-io/src/configFile.ts` and one `sed -i` debug edit of `packages/cli/test/ti14-committed-constraints.test.ts` were written through Bash, against the brief; both paths are inside the plan's scope, and everything after was written with Write/Edit.
- The fallback test literals were not run against the unchanged source first (Step 6 asks for it); they pass on the new code, whose fallback path is today's code unchanged.
- The precision-corpus comparison was not run (needs network clones).
- `ti14-committed-constraints` AC-11 asserts only the threshold finding: a file renamed onto the config path also gives today's exclusion finding (its whole list is new to the CORE-406 comparison).

built within the named scope from a current approved plan — this is NOT a judgment that the code is correct; that is `/pharn-regress` / `/pharn-verify` + the human.
