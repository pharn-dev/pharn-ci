# BUILD — text-truncated-tail-scan-3

- **Plan built:** `pharn/features/text-truncated-tail-scan-3/PLAN.md` (the plan written after the SPEC amend, against
  the SPEC pin `d32d7db823697af52fc21fc98d5ce916d5de9a9105ef9e1032a383fdad8fe01b`; the SPEC was re-approved by the
  person after the `/pharn-loop` run 3 stop).
- **Chain gate:** GREEN (`check-plan-spec-agree.mjs`).
- **Test-stage gate:** `READY test-first — the mapping holds and the lock records a red run over the pinned tests`
- **Scope (fix #7):** the 38 paths of the plan's `## Files` (`set-writes-scope.cjs --from-plan`), anchored by
  `reconcile-baseline.mjs --anchor --by pharn-build`.
- **Gate:** passed. `build-gate.mjs --mode targeted` exit 0 (24 declared test files); `build-gate.mjs --mode full`
  exit 5 on the first call (budget), then exit 0 on the same line again: `test` 0, `lint` 0, `build` 0.
- **Deletions:** `apply-plan-deletions.mjs` exit 0, nothing marked.
- **skills:** mode=none (no installed skills).
- **Files written:** `packages/core/src/diff/tailScan.ts` and `packages/core/src/signals/tailTriggers.ts` (new);
  `packages/core/src/diff/unified.ts`, `packages/core/src/check.ts`, `packages/core/src/signals/` (`signalFiles.ts`,
  `alwaysTrue.ts`, `runnerShadow.ts`, `selfComparison.ts`, `testLines.ts`, `ti03Aliases.ts`, `ti03Exit.ts`, `ti04.ts`,
  `ti08.ts`, `ti13.ts`, `ti16.ts`, `wildcardExpected.ts`); tests `packages/core/test/tail-scan.test.ts` and
  `tail-triggers-readers.test.ts` (new) and the existing tests the plan names (`ac-long-line-cut`,
  `ac-removed-long-line`, `ac-vendored-marker-exempt`, `ac-vendored-marker-patterns`, `check-vendored-exempt`,
  `diff-long-line-cut`, `packages/cli/test/ac-vendored-marker-cli`); `fixtures/tail-scan/`; docs (`docs/LIMITS.md`,
  `docs/output.md`, `docs/checks/test-integrity.md`, `docs/THREAT-MODEL.md`, `docs/PRECISION.md`,
  `docs/precision/f7-tail-scan/review-ts.csv`); `CHANGELOG.md`; `packages/action/dist/index.js` (rebuilt).
- **AC-14 measurement (the build's report, DATA):** the 600 frozen TypeScript PRs re-run on base `ad105d9` plus this
  change: `TEST_INTEGRITY_TEXT_TRUNCATED` on 1 of 600 (0.2 %), down from 6 of 600 (1.0 %); the one left is
  shadcn-ui/ui#11208, cut past 5000 lines.
- **Long lines in the diff:** the `docs/output.md` `TEST_INTEGRITY_TEXT_TRUNCATED` table row is 765 characters (the
  pinned docs tests require every phrase in that one row); `packages/action/dist/index.js` loses the old 407-character
  `keepSignalFileText` line (removed, not added). The base `docs/output.md` already holds ten lines over 400.

Built within the named scope from a current approved plan — this is NOT a judgment that the code is correct; that is
`/pharn-regress` / `/pharn-verify` + the human.
