# BUILD — ti06-snapshot-launder

- plan built: `pharn/features/ti06-snapshot-launder/PLAN.md` (round 3, after `PLAN.r2.md`)
- chain gate: GREEN, by `check-plan-spec-agree.mjs` (exit 0)
- test-stage gate: `READY test-first — the mapping holds and the lock records a red run over the pinned tests`
- scope set (fix #7): the 45 paths of the plan's `## Files`, from `set-writes-scope.cjs --from-plan`
- gate: passed — `build-gate.mjs --mode full` exit 0 (test, lint, build); targeted run exit 0
- skills: mode=none (no installed skills catalogue was needed for this build)

## Files written

- `packages/core/src/signals/callArguments.ts`
- `packages/core/src/signals/matcherStrength.ts`
- `packages/core/src/signals/ti06.ts`
- `packages/core/test/ac-simpler-pairing-regression.test.ts` (the 12 CORE-619 cases taken out of the cd16f787 pin walk through `ADDED_AFTER_PIN`; titles and header reworded; `EXPECTED`, `DIGEST` and every assertion unchanged)
- `packages/core/test/ti06-snapshot-fixtures.test.ts` (new)
- `fixtures/test-integrity/TI06/{warn,pass}-snapshot-*` — 12 case directories, each with `change.diff`, `base/` and `head/` text
- `docs/LIMITS.md`, `docs/PRECISION.md`, `CHANGELOG.md`
- `packages/action/dist/index.js` (rebuilt by `pnpm build`)

`pnpm build` also ran `packages/core` tsc, which writes under `packages/core/dist` (gitignored).

built within the named scope from a current approved plan — this is NOT a judgment that the code is correct; that is `/pharn-regress` / `/pharn-verify` + the human.
