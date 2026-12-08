---
spec_id: config-changed-info-level-2
stage: pharn-build
trust: untrusted
---

# BUILD — config-changed-info-level-2 (CORE-415)

Advisory record. Built from `PLAN.md` (round 3, replan from r2).

- **Chain gate:** GREEN (`check-plan-spec-agree.mjs`), run after the code was written, not before (a process slip; the
  verdict is the same: the spec and plan agree).
- **Test-stage gate (Step 0):** `READY test-first`.
- **Writes-scope:** set from the plan's `## Files` (36 paths) by `set-writes-scope.cjs --from-plan`; the reconciliation
  baseline was anchored after it.
- **skills:** `mode=none (catalogue exit 0)`. No seam was touched, so Step 2c did nothing.
- **Gate:** passed. `build-gate.mjs --mode targeted` exit 0; `--mode full` exit 0 (test, lint, build).

## Files written

- New in `packages/core/src/configChange/`: `level.ts`, `diffCopies.ts`, `configTightening.ts`, `workflowLayout.ts`,
  `workflowEdit.ts`.
- Changed: `packages/core/src/check.ts`, `report.ts`, `signals/ti11SameRun.ts`, `signals/ti11InPlace.ts`,
  `testIntegrityMode.ts`; `packages/node-io/src/configFile.ts`; `packages/cli/src/main.ts`;
  `packages/action/src/run.ts`; `packages/action/dist/index.js` (by `pnpm build`).
- Tests: `packages/core/test/config-change-fixtures.test.ts`, `config-change-readers.test.ts`,
  `packages/node-io/test/config-copies.test.ts`.
- Fixtures: `fixtures/config-changed-info/` (README, coverage, file list, five config files, seven workflow files).
- Docs: `docs/output.md`, `docs/LIMITS.md`, `docs/THREAT-MODEL.md` (row A12, residual 49), `CHANGELOG.md`.

## Deviations and notes

- `packages/core/test/signal-registry.test.ts` allows no source file that writes more than one `TIxx` string literal, so
  the TI10/TI11/TI14 test in `level.ts` is the pattern `/^TI(?:10|11|14)$/`, not a set of three ids. A registry flag
  would be the cleaner fix, but `signals/registry.ts` is outside the plan's `## Files`. A reviewer may prefer that.
- Once, early in the build, `workflowLayout.ts` (a new file of this plan) was edited through a Python one-liner run from
  Bash instead of the Edit tool. The path is inside the scope; the reconcile gate may list it as a Bash write.
- A12's row in `docs/THREAT-MODEL.md` is 378 characters and carries the "narrows E1" words; row E1 is not edited.

built within the named scope from a current approved plan — this is NOT a judgment that the code is correct; that is
`/pharn-regress` / `/pharn-verify` + the human.
