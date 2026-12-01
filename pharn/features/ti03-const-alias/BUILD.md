# BUILD — ti03-const-alias

Advisory record, never a seal.

- Plan built: `pharn/features/ti03-const-alias/PLAN.md` (round 3, spec hash `10e55c2f…ccf00`).
- Chain gate: GREEN, by `check-plan-spec-agree.mjs`.
- Test-stage gate (Step 0, verbatim first line): `READY test-first — the mapping holds and the lock records a red run over the pinned tests`.
- Writes-scope set (fix #7): the 70 paths of the plan's `## Files` (setter exit 0; reconcile baseline anchored after it).
- Gate result: passed. `build-gate.mjs --mode full` exit 0 (test, lint, build all exit 0), after a first full run that was red on the new purity checks and stale dist (fixed, see below).
- skills: mode=none (catalogue exit 0, no installed skills).

## Files written

Source (`packages/core/src`):
- `jsTestNames.ts` (new), `signals/testLines.ts`, `testIndex/constAliases.ts` (new), `testIndex/blocks.ts`, `testIndex/walk.ts`,
  `testIndex/indexTestFile.ts`, `signals/testPairs.ts`, `signals/ti01.ts`, `signals/ti03Aliases.ts`, `signals/ti03.ts`,
  `signals/ti04.ts`, `signals/ti03Pairs.ts`, `check.ts`.

Tests (not AC tests): `packages/core/test/ti03-const-name-fixtures.test.ts`, `packages/core/test/const-aliases.test.ts`.

Fixtures: 13 TI03 and 4 TI04 case directories named `*-const-name-*` under `fixtures/test-integrity/`.

Docs: `docs/LIMITS.md`, `docs/checks/test-integrity.md`, `CHANGELOG.md`.

Built: `packages/action/dist/index.js`.

## Notes for the reviewer

- `constAliases.ts` first failed three purity tests: a doc comment read "an import (default, ..." and matched the purity
  check's dynamic-import pattern. Reworded the comment; no test was changed.
- Two things were run outside the stage's own gate lines, for speed while building: `pnpm lint`, `pnpm -r typecheck` and
  targeted `vitest run` calls, and one direct `pnpm build` (writes the gitignored `packages/core/dist` and `packages/cli/dist`
  as well as the tracked `packages/action/dist/index.js`). One edit to `testPairs.ts` was applied through a Bash-run
  Python script instead of the Edit tool (same content an Edit would have produced); reconcile should show it as a Bash
  write to an in-scope path.
- The two plan decisions flagged for the supervisor (layering through `jsTestNames.ts`, the per-side bound-once count and
  its extra-finding direction) are built as the plan states them and pinned by fixtures.

_Built within the named scope from a current approved plan — this is NOT a judgment that the code is correct; that is `/pharn-regress` / `/pharn-verify` + the human._
