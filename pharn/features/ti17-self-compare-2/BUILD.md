# BUILD — ti17-self-compare-2

Advisory record. Built `pharn/features/ti17-self-compare-2/PLAN.md` (round 2 of the plan).

- Chain gate: GREEN, by `check-plan-spec-agree.mjs`.
- Test-stage gate (Step 0, verbatim): `READY test-first — the mapping holds and the lock records a red run over the pinned tests`
- Writes-scope set from the plan's `## Files` (fix #7): 63 paths: the scanner, `ti17.ts`, the two edited tests, the two new
  tests, 51 `fixtures/test-integrity/TI17/*-self-*.diff`, the five docs files, `CHANGELOG.md` and
  `packages/action/dist/index.js`.
- Gate result: passed. `build-gate.mjs --mode full` exit 0 (test, lint, build); targeted exit 0.
- skills: mode=none (catalogue exit 0).

## Files written

- `packages/core/src/signals/selfComparison.ts` (new)
- `packages/core/src/signals/ti17.ts`
- `packages/core/test/ac-ti17-fixtures.test.ts` (`self` added to `DETECTIONS` and `NAME`)
- `packages/action/test/ac-accept-signoff-regression.test.ts` (51 names added to `ADDED_AFTER_BASE`; count and digest unchanged)
- `packages/core/test/ti17-self-compare-fixtures.test.ts` (new)
- `packages/core/test/ti17-self-compare-growth.test.ts` (new)
- 51 fixtures under `fixtures/test-integrity/TI17/` (`warn-self-*`, `pass-self-*`)
- `docs/LIMITS.md`, `docs/output.md`, `docs/checks/test-integrity.md`, `docs/THREAT-MODEL.md`, `CHANGELOG.md`
- `packages/action/dist/index.js` (rebuilt by `pnpm build`)

Notes: the pairing in the growth test (b) uses 380-character self-comparison lines re-indented by two blanks, not 400, so
the 400-character cut does not change the white-space-free key; one formatter run (`biome format --write`) on
`ti17-self-compare-growth.test.ts` only.

built within the named scope from a current approved plan — this is NOT a judgment that the code is correct; that is `/pharn-regress` / `/pharn-verify` + the human.
