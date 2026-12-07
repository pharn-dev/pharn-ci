# BUILD — ti06-pinning-pair-fix

- Plan built: `pharn/features/ti06-pinning-pair-fix/PLAN.md` (spec_content_hash e725bd37…222d).
- Chain gate: GREEN (`check-plan-spec-agree.mjs`, exit 0).
- Test-stage gate (Step 0, verbatim): `READY test-first — the mapping holds and the lock records a red run over the pinned tests`.
- skills: mode=none (catalogue exit 0, no installed skills).
- Scope set (fix #7, 30 paths from the plan's `## Files`): the new `packages/core/src/signals/pyAffixPairs.ts`, `packages/core/src/signals/ti06.ts`, the two new pin tests, `ac-simpler-pairing-regression.test.ts`, the 7 fixture cases (base, head, change.diff), `docs/LIMITS.md`, `CHANGELOG.md`, `docs/PRECISION.md`, `packages/action/dist/index.js`.
- Gate: `build-gate.mjs --mode full` exit 0 (test, lint, build all green). The first full run was red on three dist-freshness tests (stale `packages/action/dist/index.js`); `pnpm build` (plan Step 8) regenerated it and the second run passed. The full line needed one continuation (exit 5, same line again).

## Files written

- `packages/core/src/signals/pyAffixPairs.ts` (new)
- `packages/core/src/signals/ti06.ts`
- `packages/core/test/ti06-affix-pairs.test.ts` (new)
- `packages/node-io/test/ti06-affix-pair-fixtures.test.ts` (new)
- `packages/core/test/ac-simpler-pairing-regression.test.ts` (seven names added to `ADDED_AFTER_PIN`)
- `fixtures/test-integrity/TI06/{pass-py-endswith-pair, pass-py-startswith-pair, pass-py-range-pair, pass-py-len-membership, warn-py-endswith-single, warn-py-endswith-other-subject, warn-py-endswith-not-doubled}/{base,head}/tests/test_render.py.txt` and `change.diff`
- `docs/LIMITS.md`, `CHANGELOG.md`, `docs/PRECISION.md`
- `packages/action/dist/index.js` (rebuilt by `pnpm build`)

Note: the `change.diff` files were written by hand with the Write tool (hunk headers `@@ -6 +6,2 @@` and so on), not generated with `git diff --no-index` as the plan's Step 3 suggested; the heading text after `@@` was not checked against git's own.

built within the named scope from a current approved plan — this is NOT a judgment that the code is correct; that is `/pharn-regress` / `/pharn-verify` + the human.
