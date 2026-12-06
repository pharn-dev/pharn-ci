# BUILD — ti17-assert-forms

Advisory record. Not a judgment that the code is correct.

- **Plan built:** `pharn/features/ti17-assert-forms/PLAN.md` (spec_id `ti17-assert-forms`, spec_content_hash `3aa3264c…472e9e`).
- **Chain gate:** GREEN, by `pharn/floor/check-plan-spec-agree.mjs` (exit 0).
- **Test-stage gate:** `READY test-first` — the mapping holds and the lock records a red run over the pinned tests (`check-test-stage.mjs`, exit 0).
- **Scope set (fix #7, from the plan's `## Files`):** 51 paths — `packages/core/src/signals/selfComparison.ts`, `packages/core/src/signals/ti17.ts`, 41 `fixtures/test-integrity/TI17/*.diff` (13 `warn-self-*`, 28 `pass-self-*`), `packages/core/test/ti17-self-compare-fixtures.test.ts`, `packages/action/test/ac-accept-signoff-regression.test.ts`, `packages/core/test/ti17-assert-forms-growth.test.ts`, `docs/LIMITS.md`, `docs/checks/test-integrity.md`, `docs/THREAT-MODEL.md`, `CHANGELOG.md`, `packages/action/dist/index.js`.
- **Gate result:** passed. `build-gate.mjs --mode targeted` exit 0; `--mode full` exit 0 (test, lint, build all exit 0; a first full call returned exit 5 after the test gate and the same line was run again).
- **skills:** mode=none (catalogue exit 0, no installed skills).
- **Seams (Step 2c):** none touched; no-op.

## Files written

- `packages/core/src/signals/selfComparison.ts` — chai matchers, four `assert.*` openers, `assertIs`/`assertEquals` openers, language-parameterised `pairAttempt`, `assert E is E`, header comment.
- `packages/core/src/signals/ti17.ts` — doc comment only.
- 41 fixtures under `fixtures/test-integrity/TI17/` (see the plan's `## Files`).
- `packages/core/test/ti17-self-compare-fixtures.test.ts` — `assertis` added to the `pathOf` alternation.
- `packages/action/test/ac-accept-signoff-regression.test.ts` — 41 names added to `ADDED_AFTER_BASE` (count and digest untouched).
- `packages/core/test/ti17-assert-forms-growth.test.ts` — new: control, the 5000-line hostile bound, the LIMITS nested-opener examples.
- `docs/LIMITS.md`, `docs/checks/test-integrity.md`, `docs/THREAT-MODEL.md`, `CHANGELOG.md`.
- `packages/action/dist/index.js` — rebuilt by `pnpm build`.

## Probes the docs follow (run this build)

- Built scanner: `// assert.strictEqual(x, x)`, `// expect(x).to.equal(x)` and a JS string holding `assert.strictEqual(x, x)` are reported; `# self.assertIs(r, r)` and a Python string holding it are reported; `# assert x is x` and `# assert x == x` are not read; the chai message forms `expect(x).to.equal(x, "m")` and `expect(x, "m").to.equal(x)` are not read; `expect(NaN).to.equal(NaN)` is reported; same-opener second-argument nests (`assertEqual`, `assert.equal`, `assertIs`) are not read, while `self.assertEqual(a, self.assertIs(c, c))` is read.
- Runtimes: chai 6.3.0 with `NaN` on both sides — `assert.equal`, `assert.strictEqual` and `.to.equal` fail; `assert.deepEqual`, `assert.deepStrictEqual`, `.to.eql` and `.to.deep.equal` pass. Node 24 `node:assert`: all four pass. `python3` 3.13.2: `hasattr(unittest.TestCase, "assertEquals")` is False. All as in the plan.

built within the named scope from a current approved plan — this is NOT a judgment that the code is correct; that is `/pharn-regress` / `/pharn-verify` + the human.
