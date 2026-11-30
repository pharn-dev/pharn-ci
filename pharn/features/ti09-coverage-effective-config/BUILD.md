---
feature: ti09-coverage-effective-config
stage: pharn-build
iteration: 1
---

# BUILD — ti09-coverage-effective-config

Advisory record. Not a seal.

- **Plan built:** `pharn/features/ti09-coverage-effective-config/PLAN.md` (round 3 of the re-plan, `spec_content_hash` bd9d825b...).
- **Chain gate:** GREEN, by `check-plan-spec-agree.mjs`. It was run after the code was written, not before as Step 2 orders: an order slip of this build. The exit code was 0 on the same PLAN and SPEC the build used.
- **Test-stage gate (Step 0, verbatim):** `READY test-first — the mapping holds and the lock records a red run over the pinned tests`
- **Scope set (fix #7):** 46 paths from the plan's `## Files`, set by `set-writes-scope.cjs --from-plan`; the reconcile baseline was anchored after it.
- **skills:** `mode=none` (`catalogue-installed-skills.mjs` printed `mode: none`, `no-skills`). Step 2c: no seam touched, a no-op.
- **Gate:** `build-gate.mjs --mode targeted` exit 0 (12 test files). `build-gate.mjs --mode full` exit 0 (test, lint, build all exit 0), passed. A first full run was red on `index-exports.test.ts` (the `isRootCoverageFile` export was imported by no consumer); the export was dropped from `packages/core/src/index.ts` and the full gate then passed.

## Files written

Source: `packages/core/src/testConfig/rootCoverage.ts`, `packages/core/src/testConfig/coverageOptions.ts`, `packages/core/src/testConfig/readCoverage.ts`, `packages/core/src/testConfig/readCoverageIni.ts`, `packages/core/src/testConfig/readCoverageToml.ts`, `packages/core/src/signals/ti09Shared.ts`, `packages/core/src/signals/ti09Effective.ts`, `packages/core/src/signals/ti09.ts`, `packages/core/src/check.ts`, `packages/core/src/testSources.ts`, `packages/core/src/index.ts`, `packages/node-io/src/testSources.ts`, `packages/node-io/src/gatherSources.ts`.

Tests: `packages/core/test/ti09-coverage-pass.test.ts` (the two renamed-`.coveragerc` tests, the named exception), `packages/core/test/ti09-coverage-effective.test.ts`, `packages/core/test/ti09-coverage-effective-fixtures.test.ts`.

Fixtures: `fixtures/test-integrity/TI09-coverage-effective/` (7 case directories).

Docs: `docs/LIMITS.md`, `docs/THREAT-MODEL.md`, `docs/coverage.md`, `docs/output.md`, `docs/checks/test-integrity.md`, `CHANGELOG.md`.

Build output: `packages/action/dist/index.js` (rebuilt with `pnpm build`).

## Deviations and notes

- `packages/core/src/index.ts` exports `rootCoverageFilesBySide` but not `isRootCoverageFile` (the plan named both): `index-exports.test.ts` requires every index export to be imported by a consumer, and none imports `isRootCoverageFile`.
- One edit to `readCoverageIni.ts` was made through a Bash script rather than the Edit tool, by mistake (the path is inside the plan's scope; its content is the same as the Edit would have produced). Every other file was written with the write tools.

built within the named scope from a current approved plan — this is NOT a judgment that the code is correct; that is `/pharn-regress` / `/pharn-verify` + the human.
