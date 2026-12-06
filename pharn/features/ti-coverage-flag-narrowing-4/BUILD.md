# BUILD — ti-coverage-flag-narrowing-4 (iteration 1)

Built plan: `pharn/features/ti-coverage-flag-narrowing-4/PLAN.md`.

- Chain gate: GREEN, by `check-plan-spec-agree.mjs`.
- Test-stage gate (Step 0, verbatim first line): `READY test-first — the mapping holds and the lock records a red run over the pinned tests`.
- skills: mode=none (catalogue exit 0, no installed skills). No seam touched, so Step 2c was a no-op.

## Scope set (fix #7, from the plan's `## Files`, 25 paths)

- `packages/core/src/signals/coverageFlags.ts`, `coverageScope.ts`, `ti10Coverage.ts`, `ti11Coverage.ts` (new)
- `packages/core/src/signals/ti10.ts`, `ti11.ts`, `scriptPositionals.ts`
- nine fixtures: `fixtures/test-integrity/TI10/{block-coverage-include-added,block-collect-coverage-from-added,pass-coverage-include-widened,pass-coverage-flags-kept,pass-coverage-first-adoption}.diff`, `fixtures/test-integrity/TI11/{block-cov-source-narrowed,block-coverage-include-narrowed,pass-coverage-include-widened,pass-coverage-flags-reordered}.diff`
- `packages/core/test/ac-ti0205-regression.test.ts`, `packages/core/test/ac-ti06-ti12-unchanged.test.ts`, `packages/action/test/ac-accept-signoff-regression.test.ts` (names appended only)
- `docs/LIMITS.md`, `docs/coverage.md`, `docs/output.md`, `docs/checks/test-integrity.md`, `CHANGELOG.md`
- `packages/action/dist/index.js` (rebuilt with `pnpm build`)

## Gate result

passed: `build-gate.mjs --mode full` exit 0 (test, lint, build). The targeted run was exit 0 after `pnpm build` refreshed the committed action dist.

## Files written

All of the scope above. `apply-plan-deletions.mjs` deleted nothing (the plan marks no `(delete)`).

## Notes

- One TI11 narrowing of the SPEC's certainty, as the plan states: a removed and an added command count as of one kind only when they switch on the same set of families.
- One lapse in method: the `commandsOf` export and `COV_FLAG` edit in `scriptPositionals.ts` was applied with a Python one-liner through Bash, not an Edit tool call. The path is inside the scope, and the content is the plan's step 3; `/pharn-verify` reconcile will see it as a Bash write.

built within the named scope from a current approved plan — this is NOT a judgment that the code is correct; that is `/pharn-regress` / `/pharn-verify` + the human.
