# BUILD — upload-drop-changes-2

- Plan built: `pharn/features/upload-drop-changes-2/PLAN.md`
- Chain gate: GREEN (`check-plan-spec-agree.mjs`, exit 0)
- Test-stage gate: `READY test-first — the mapping holds and the lock records a red run over the pinned tests`
- Writes-scope set (fix #7, from the plan's `## Files`, 13 paths): `packages/core/src/report.ts`,
  `packages/core/src/fix/table.ts`, `packages/core/src/upload/outcome.ts`, `packages/core/src/upload/bundle.ts`,
  `packages/action/src/upload.ts`, `packages/action/dist/index.js`, `packages/action/dist/typescript.js`,
  `packages/core/test/ac-fix-hints-mapping.test.ts`, `docs/output.md`, `docs/upload.md`, `docs/LIMITS.md`,
  `docs/THREAT-MODEL.md`, `CHANGELOG.md`
- Gate: passed. `build-gate.mjs --mode targeted` exit 0; `--mode full` exit 0 (test, lint and build gates each exit 0).
  An earlier full run was red: three dist-freshness tests (the dist was not yet rebuilt) and one timeout of
  `ac-stream-diff.test.ts` under heavy machine load; after `pnpm build` the full run passed.
- Files written: `packages/core/src/report.ts`, `packages/core/src/fix/table.ts`,
  `packages/core/src/upload/outcome.ts`, `packages/core/src/upload/bundle.ts`, `packages/action/src/upload.ts`,
  `packages/core/test/ac-fix-hints-mapping.test.ts`, `docs/output.md`, `docs/upload.md`, `docs/LIMITS.md`,
  `docs/THREAT-MODEL.md`, `CHANGELOG.md`, and the rebuilt `packages/action/dist/index.js` (via `pnpm build`).
- skills: mode=none (catalogue exit 0, no installed skills)

Built within the named scope from a current approved plan — this is NOT a judgment that the code is correct; that is
`/pharn-regress` / `/pharn-verify` + the human.
