# BUILD — positional-test-file-args-ti10-ti11

Plan built: `pharn/features/positional-test-file-args-ti10-ti11/PLAN.md` (spec_content_hash e2aabc87…ebc0e).

- Chain gate: GREEN, by `check-plan-spec-agree.mjs` (spec→plan hash chain holds).
- Test-stage gate (Step 0, verbatim): `READY test-first — the mapping holds and the lock records a red run over the pinned tests`
- Scope set (fix #7, from the plan's `## Files`): 39 paths — the new `scriptPositionals.ts`, `ti10.ts`, `ti11.ts`, the launcher
  test, the three digest tests, 18 fixture `.diff` files and 9 sibling `.files.txt` files, `docs/LIMITS.md`,
  `docs/output.md`, `docs/checks/test-integrity.md`, `CHANGELOG.md`, `packages/action/dist/index.js`.
- Gate result: passed. `build-gate.mjs --mode targeted` exit 0 (26 target test files); `--mode full` exit 0 (test, lint, build).
- skills: mode=none (catalogue exit 0, no installed skills).

Files written:

- `packages/core/src/signals/scriptPositionals.ts` (new)
- `packages/core/src/signals/ti10.ts`
- `packages/core/src/signals/ti11.ts`
- `packages/core/test/ti10-positional-launchers.test.ts` (new)
- `packages/core/test/ac-ti0205-regression.test.ts` (new `CORE621_ADDED` set)
- `packages/core/test/ac-ti06-ti12-unchanged.test.ts` (new `CORE621_ADDED` set)
- `packages/action/test/ac-accept-signoff-regression.test.ts` (18 names added to `ADDED_AFTER_BASE`)
- `fixtures/test-integrity/TI10/`: 14 `.diff` files and 9 `.files.txt` files
- `fixtures/test-integrity/TI11/`: 4 `.diff` files
- `docs/LIMITS.md`, `docs/output.md`, `docs/checks/test-integrity.md`, `CHANGELOG.md`
- `packages/action/dist/index.js` (rebuilt with `pnpm build`)

Notes: `biome format --write` was run on the four source and test files this build authored, named one by one.
Nothing was added to `schema/report.v2.json`, `report.ts`, `check.ts` or `registry.ts`.

built within the named scope from a current approved plan — this is NOT a judgment that the code is correct; that is `/pharn-regress` / `/pharn-verify` + the human.
