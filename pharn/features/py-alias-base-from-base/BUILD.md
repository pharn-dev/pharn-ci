# Build record — py-alias-base-from-base

- Plan built: `pharn/features/py-alias-base-from-base/PLAN.md` (spec_content_hash d9d7a567...).
- Chain gate: GREEN, by `check-plan-spec-agree.mjs` (Step 2 not re-run separately after the test-stage gate; the test-stage gate re-checked the mapping against the current SPEC and PLAN).
- Test-stage gate (Step 0, verbatim): `READY test-first — the mapping holds and the lock records a red run over the pinned tests`
- Scope set (fix #7): 25 paths from the plan's `## Files` (the three source files, six fixture cases of three files each, the pinning test, `docs/LIMITS.md`, `CHANGELOG.md`, `packages/action/dist/index.js`).
- Gate result: passed. `build-gate.mjs --mode targeted` exit 0; `--mode full` exit 0 (test, lint, build all exit 0).
- skills: mode=none (catalogue exit 0)

## Files written

- `packages/core/src/signals/ti03Aliases.ts` — `forFile`'s Python base map is the base side's own only (`base.text ? base.map : undefined`); doc comments on `Ti03Aliases.forFile`, `mapOrBorrowed` and `ti03Aliases` state the new rule and the kept head-side rule
- `packages/core/src/signals/ti03.ts` — `detectTI03` doc comment (comment only)
- `packages/core/src/check.ts` — `testSources` doc clause (comment only)
- `fixtures/test-integrity/TI03/{block-pytest-alias-head-rebinds-pt-skip,block-pytest-alias-head-rebinds-from-skip,warn-pytest-alias-head-rebinds-skipif,pass-pytest-alias-bound-both-sides,warn-pytest-alias-import-added-with-new-test,pass-pytest-alias-test-moved}/{change.diff,base/py/test_cart.py.txt,head/py/test_cart.py.txt}`
- `packages/node-io/test/py-alias-base-from-base-fixtures.test.ts` — pins the six cases with the real Python index, both sides held and the base side dropped as over-total-cap, over-file-cap, too-large and missing
- `docs/LIMITS.md` — the two "What TI03 misses" entries
- `CHANGELOG.md` — one line under Unreleased, Fixed
- `packages/action/dist/index.js` — rebuilt with `pnpm build`

No existing test pinned the old base-side borrow: none was changed, weakened or skipped. The full test gate passed unchanged.

Built within the named scope from a current approved plan — this is NOT a judgment that the code is correct; that is `/pharn-regress` / `/pharn-verify` + the human.
