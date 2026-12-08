# BUILD — ti10-pipe-after-run-and-quotes-2 (CORE-591)

Advisory record. Built from `pharn/features/ti10-pipe-after-run-and-quotes-2/PLAN.md` (re-plan round 3).

- **Chain gate:** GREEN, by `check-plan-spec-agree.mjs`.
- **Test-stage gate (verbatim):** `READY test-first — the mapping holds and the lock records a red run over the pinned tests`
- **Writes-scope set (fix #7):** 48 paths from the plan's `## Files` (the TI10 scan, the two test files, the 36 fixture files and the one deletion, the docs, the CHANGELOG, the precision files, the rebuilt action dist).
- **Gate result:** passed — `build-gate.mjs --mode full` exit 0 (test, lint, build), after a targeted run exit 0.
- **skills:** mode=none (catalogue exit 0, no installed skills).
- **Seam-config:** GREEN (no seam touched).

## Files written

- `packages/core/src/signals/ti10.ts` — `BACKSLASH`, `CONTROL_WORDS`, `quoteModel`, `scan(value, model)` with the quote state and the pipe-after-the-run pipeline logic, the kinds kept from the old reading, both readings per value (`scanKinds`, `kindsOf`), the `reported` two-reading test used in `scriptsObjectFindings` and `diffLineFindings`, doc comments.
- `packages/core/test/ti10-case-fixtures.test.ts` — the `block-pipe-after-and-upload` entry and its comment removed from `DOCUMENTED_LIMITS`.
- `packages/core/test/ti10-pipe-quote-keeps.test.ts`, `packages/core/test/ti10-pipe-quote-growth.test.ts` — new.
- `fixtures/test-integrity/TI10/`: `pass-pipe-after-and-upload`, `pass-quoted-pipe`, `block-pipe-run-tee`, `block-pipe-coverage-upload`, `block-pipe-after-semicolon`, `block-pipe-upload-or-true`, `block-pipe-into-xargs`, `block-quoted-exclude`, `block-unbalanced-quote-pipe`, each with a `-sources` case; `block-pipe-after-and-upload/change.diff` deleted by `apply-plan-deletions.mjs` and its emptied directory removed with `rmdir`.
- `docs/LIMITS.md`, `docs/checks/test-integrity.md`, `CHANGELOG.md`, `docs/PRECISION.md`, `docs/precision/core-591/TI10.md`.
- `packages/action/dist/index.js` — rebuilt with `pnpm build` (`typescript.js` byte-identical).

## Corpus (plan step 9)

The corpus was run (1,200 PRs, 0 errors, load under 5). TI10 gives one row, the `honojs/hono#5433` false block that the n1-rerun baseline already holds, so no repository differed and the parent CLI (copied before any edit to `$TMPDIR/pharn-591-parent-cli/index.js`) was not needed. False-block rate 0.1 % (1 of 1,200).

Iteration 2: `docs/precision/core-591/review.csv` is now written (the verify report listed it as missing), with the Write tool, from the generated run file; `cmp` shows it byte-identical to that file, and `node scripts/corpus-rate.mjs docs/precision/core-591/review.csv` prints 1,200 PRs, 0 errors, TI10 1 block (FP), 0.1 %, "ships as block".

Iteration 2 gate: the first full runs were red only through 57 `Test timed out in 5000ms` failures while the host load average was 50 to 130 (other sessions); no assertion failed. After the load fell, `build-gate.mjs --mode full` ran again: test exit 0 (419.7 s), lint exit 0, build exit 0, result GREEN (exit 0). No source, test or fixture file changed in this iteration.

built within the named scope from a current approved plan — this is NOT a judgment that the code is correct; that is `/pharn-regress` / `/pharn-verify` + the human.
