# BUILD — pi01-invisible-chars-2 (iteration 1)

- **Plan built:** `pharn/features/pi01-invisible-chars-2/PLAN.md` (Steps 1 to 7; Step 8, the precision corpus, is not a
  build step and was not started).
- **Chain gate:** GREEN, by `check-plan-spec-agree.mjs`.
- **Test-stage gate (Step 0, verbatim):** `READY test-first — the mapping holds and the lock records a red run over the pinned tests`
- **Writes-scope set (fix #7), from the plan's `## Files`:**
  - `packages/core/src/injection/unicode.ts`
  - `fixtures/injection/pi01-default-ignorable-trigger.diff.txt`
  - `fixtures/injection/pi01-default-ignorable-clean.diff.txt`
  - `docs/LIMITS.md`
  - `docs/checks/prompt-injection.md`
  - `docs/THREAT-MODEL.md`
  - `CHANGELOG.md`
  - `packages/action/dist/index.js`
- **Gate:** `build-gate.mjs --mode full` passed (exit 0: test, lint, build); the targeted run over the six AC test files
  passed (exit 0).
- **Files written:** the eight paths above (`packages/action/dist/index.js` by `pnpm build`). No `(delete)` path.
- **Seams:** none touched (no-op).
- **skills:** mode=none (catalogue exit 0, no installed skills).
- **Notes:** `docs/LIMITS.md` entry hand-wrapped at 120 columns with the AC-19 substrings unbroken; residual 41 of
  `docs/THREAT-MODEL.md` aligned with row A8 as Step 5 says.

Built within the named scope from a current approved plan — this is NOT a judgment that the code is correct; that is
`/pharn-regress` / `/pharn-verify` + the human.
