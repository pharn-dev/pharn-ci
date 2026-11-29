# BUILD — config-base-unreadable

Advisory record of `/pharn-build` (iteration 1).

- Plan built: `pharn/features/config-base-unreadable/PLAN.md` (round 2).
- Chain gate: GREEN, by `check-plan-spec-agree.mjs`.
- Test-stage gate (Step 0, verbatim): `READY test-first — the mapping holds and the lock records a red run over the pinned tests`
- Scope set (fix #7, from the plan's `## Files`, 14 paths): `packages/core/src/report.ts`, `packages/core/src/check.ts`,
  `packages/core/src/fix/table.ts`, `packages/core/test/ac-fix-hints-mapping.test.ts`,
  `packages/cli/test/ac-config-at-merge-base-table.test.ts`, `docs/output.md`, `docs/config.md`, `docs/action.md`,
  `docs/quick-start.md`, `SECURITY.md`, `docs/LIMITS.md`, `docs/THREAT-MODEL.md`, `CHANGELOG.md`,
  `packages/action/dist/index.js`.
- Gate result: passed. `build-gate.mjs --mode targeted` exit 0; `--mode full` exit 0 (test, lint, build all exit 0).
- Files written: the 14 paths above (`pnpm build` rewrote only `packages/action/dist/index.js`;
  `packages/action/dist/typescript.js` is unchanged).
- skills: mode=none (catalogue exit 0, no installed skills).

Built within the named scope from a current approved plan — this is NOT a judgment that the code is correct; that is
`/pharn-regress` / `/pharn-verify` + the human.
