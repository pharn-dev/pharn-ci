# BUILD — ti13-source-scan-2

ADVISORY record of one /pharn-build run (iteration 1). Not a seal.

- Plan built: `pharn/features/ti13-source-scan-2/PLAN.md` (round 3).
- Chain gate: GREEN (`check-plan-spec-agree.mjs`).
- Test-stage gate (Step 0, verbatim): `READY test-first — the mapping holds and the lock records a red run over the pinned tests`
- skills: mode=none (catalogue exit 0, no installed skills). Seam-config: GREEN (no seam touched).
- Scope set (fix #7): the 29 paths of the plan's `## Files` (core `sourceCopies.ts`, `signals/ti13.ts`, `check.ts`,
  `index.ts`; node-io `gatherSources.ts`; the three narrowed tests; five new test files; the ten `fixtures/ti13-copies/`
  files; `docs/LIMITS.md`, `docs/THREAT-MODEL.md`, `CHANGELOG.md`; `packages/action/dist/index.js`).

## Files written

- `packages/core/src/sourceCopies.ts` (new), `packages/core/src/signals/ti13.ts`, `packages/core/src/check.ts`,
  `packages/core/src/index.ts`, `packages/node-io/src/gatherSources.ts`
- narrowed tests: `packages/node-io/test/gather-subject-sources.test.ts` (two edits: the `subject` case asks for at
  least two inputs naming `src/math.ts`; the `sourceOnly` case finds and removes the TI13 read's batch-check input
  first, guarded by `indexOf >= 0`), `packages/node-io/test/ti12-python-sources-gather.test.ts` (control count + 2, and
  no single-line batch input naming `pkg/mod.py`), `packages/cli/test/ac-secrets-cli.test.ts` (`deps.git` and
  `gitBatch` calls recorded apart; no `deps.git` call runs `cat-file`; no `cat-file` batch input names an agent config
  path; every named path is `src/math.ts`; title clause reworded)
- new tests: `packages/core/test/source-copies-select.test.ts`, `packages/core/test/ti13-copies-fixtures.test.ts`,
  `packages/node-io/test/gather-source-copies.test.ts`, `packages/action/test/ti13-source-copies-action.test.ts`
- fixtures: `fixtures/ti13-copies/{widened,respelled,narrowed,added-py,added-ts}/` (`change.diff`, `head.txt`, and
  `base.txt` for the three modified cases)
- docs: `docs/LIMITS.md`, `docs/THREAT-MODEL.md` (row C12, residual 16), `CHANGELOG.md`
- `packages/action/dist/index.js` rebuilt with `pnpm build` (`packages/action/dist/typescript.js` untouched)

## Gate

`build-gate.mjs --mode full`: exit 3, the gate FAILED (test red; lint and build exit 0). Two failing tests:

1. `packages/core/test/ac-ti13src-padded.test.ts` AC-1 (a locked AC test, outside `## Files`). It compares the whole
   `fix` object of the TI13 signal on `src/app.ts:4` (from the copies) with that of the reference signal on
   `src/b.mts:5` (from `block-v8-next.diff`). `fix` carries `target` = `path:line` of the finding (`fix/attach.ts`
   `fixTarget`), so the two can never be `toEqual`: kind and hint are equal, only `target` differs. The test cannot be
   satisfied by any correct TI13 and needs a person to compare `fix.kind` and `fix.hint` (or drop `target`).
2. `packages/core/test/ac-action-pins-fail-closed.test.ts` AC-22 timed out at the 5000 ms default under the full run
   (it passes alone with `--testTimeout=60000`); unrelated to TI13.

All other AC tests (AC-1's siblings AC-2 to AC-17), the three narrowed tests, and the new tests pass; `pnpm lint` and
`pnpm build` pass.

built within the named scope from a current approved plan — this is NOT a judgment that the code is correct; that is
`/pharn-regress` / `/pharn-verify` + the human.
