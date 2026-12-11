# BUILD — ti11-parsed-workflow-2

Advisory record of one `/pharn-build` run (iteration 1). Not a seal.

- **Plan built:** `pharn/features/ti11-parsed-workflow-2/PLAN.md` (round 2, `spec_content_hash` 4983e742...).
- **Chain gate:** GREEN, by `check-plan-spec-agree.mjs`.
- **Test-stage gate (Step 0, verbatim token):** `READY test-first` (the mapping holds and the lock records a red run over the pinned tests).
- **Writes-scope set from the plan (fix #7):** the 26 paths of the plan's `## Files`, then re-scoped to this file for the record.
- **Gate result:** passed. `build-gate.mjs --mode targeted`: exit 0 (15 test files). `--mode full`: exit 0 (test 0, lint 0, build 0).
- **skills:** mode=none (catalogue exit 0, no installed skills). Seam resolution: no seam touched, so Step 2c was a no-op.

## Files written

- `packages/core/src/signals/yamlLines.ts` (whole-line helpers; the 400-cut helpers are wrappers)
- `packages/core/src/signals/ti11Keys.ts` (`testKeysOfWhole`)
- `packages/core/src/configChange/workflowLayout.ts` (`wholeLines` option; records `events`, `job.line`, `job.keys`, `job.matrix`, `step.keys`, `step.runLines`)
- `packages/core/src/signals/ti11Compare.ts` (new: moved helpers, `ifExpressionWhole`)
- `packages/core/src/signals/ti11Steps.ts` (new: job and step pairing)
- `packages/core/src/signals/ti11Parsed.ts` (new: copy resolution, the rules over the parsed state)
- `packages/core/src/signals/ti11.ts` (splits parsed and line-path files, one pool, line body moved into `judgeLines`)
- `packages/core/src/workflowSources.ts` (base `oldPath` of a deleted or renamed-out workflow)
- `packages/node-io/src/gatherSources.ts` (log sentence and comment)
- `packages/core/test/ti11-workflow-source-select.test.ts` (recorded exception: the deleted-entry case expects base `[".github/workflows/gone.yml"]`; its title says so)
- `packages/core/test/ti11-parsed-outcomes.test.ts`, `ti11-workflow-layout-detail.test.ts`, `ti11-step-pairing.test.ts`, `ti11-parsed-growth.test.ts`, `ti11-if-expression.test.ts` (new)
- `fixtures/test-integrity/TI11/block-trigger-event-mapping/` and `block-trigger-event-flow/` (new: `change.diff`, base and head copies)
- `docs/LIMITS.md`, `docs/THREAT-MODEL.md` (residual 14 and row A12), `docs/checks/test-integrity.md`, `CHANGELOG.md`
- `packages/action/dist/index.js` (rebuilt by `pnpm build`)

## Notes for the pull request

- Net source change under `packages/core/src`: about +421 / -357 lines in the five modified files, plus three new files (`ti11Compare.ts` 226 lines, `ti11Steps.ts` 100, `ti11Parsed.ts` 315). Most of the removed lines moved to `ti11Compare.ts` unchanged. The action bundle is 2,317,770 bytes, under the 2,500,000 cap.
- The whole-line `on:` reader does not read a flow mapping with content on the `on:` line: the path-filter reader refuses it first, so that copy is unknown and keeps the diff-line reading. The layout therefore has no flow-mapping event code, and `docs/LIMITS.md` says so.
- Deviations from the plan text: none in behaviour. The wide pool (G1-3) is built as planned.

built within the named scope from a current approved plan — this is NOT a judgment that the code is correct; that is `/pharn-regress` / `/pharn-verify` + the human.
