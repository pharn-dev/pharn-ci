# BUILD — ti11-changed-in-place (advisory record)

- **Plan built:** `pharn/features/ti11-changed-in-place/PLAN.md` (the round-3 re-plan; carried `spec_content_hash` 1c17a340...).
- **Chain gate:** `check-plan-spec-agree.mjs` printed GREEN, exit 0. It was run after the code and the gate, when this record was written, not at Step 2 before the first write (the test-stage gate and the writes-scope setter ran first); the loop's own freshness check re-reads the chain after this stage.
- **Test-stage gate (Step 0, verbatim token):** `READY test-first`
- **Scope set (fix #7):** 42 paths from the plan's `## Files` (`set-writes-scope.cjs --from-plan`), anchored with `reconcile-baseline.mjs --anchor --by pharn-build`; re-scoped to this file only for the record.
- **Gate result:** passed. `build-gate.mjs --mode targeted` exit 0 (15 test files); `--mode full` exit 0 (test, lint, build; the first full call exited 5 on its budget and was run again as the stage says).
- **skills:** mode=none (catalogue exit 0, no installed skills; the catalogue was run when this record was written, not before the code). Step 2c (seams): no framework seam was touched, so no walk.

## Files written

New (source): `packages/core/src/signals/ti11SameRun.ts`, `packages/core/src/signals/ti11InPlace.ts`.

Changed (source): `packages/core/src/signals/ti11.ts` (in-place outcome per lost line, changed-command sentence, shared neuter predicates, excused-partner skip, doc comment), `packages/core/src/workflowSources.ts` (`selectWorkflowReadPaths`), `packages/core/src/index.ts`, `packages/core/src/check.ts` (doc comment), `packages/node-io/src/gatherSources.ts`, `packages/action/dist/index.js` (rebuilt by `pnpm build`).

Existing tests, expected `detail` only (the changed-command sentence where a removed command is replaced in place):
`ac-cfn4-ti11.test.ts`, `ac-core71-ti11-flags.test.ts`, `ac-n1f3-ti11-keys-once.test.ts`, `ac-signal-precision-ti11-keys.test.ts`, `ac-ti11pos-modified-step.test.ts`. Severity, line, path and count are unchanged. In `ac-core71-ti11-flags.test.ts` the removed-step `pytest` to nothing case keeps its sentence, and the 8000-command linear-growth input (cut at the diff reader's 5000-line bound before its added half, so its removed lines have no partner) keeps the removed-step sentence while the 2000-command input gets the new one.

New (build-owned tests): `packages/core/test/ti11-in-place-fixtures.test.ts`, `ti11-in-place-bounds.test.ts`, `ti11-workflow-read-paths.test.ts`, `packages/node-io/test/ti11-workflow-package-json-gather.test.ts`.

New fixtures (case directories under `fixtures/test-integrity/TI11/`): `pass-inplace-readme-vitest`, `pass-inplace-npm-run-coverage`, `pass-inplace-python-m-pytest`, `block-inplace-make-test`, `block-inplace-echo-script`, `block-inplace-working-directory`, `block-inplace-npmrc-touched`, `block-inplace-step-deleted`, `block-inplace-coverage-exclude`.

Docs: `docs/LIMITS.md` (changed-in-place bullet), `docs/checks/test-integrity.md`, `docs/THREAT-MODEL.md` (residuals 14 and 18), `CHANGELOG.md` (`### Changed` entry).

## Departures from the plan, for the reviewer

- `packages/core/src/index.ts` no longer exports `selectWorkflowSourcePaths`. Its only product import was `gatherSources.ts`, which now imports `selectWorkflowReadPaths`; `index-exports.test.ts` requires every index export to be imported by the product. The function itself and its test (`ti11-workflow-source-select.test.ts`, which imports it from `workflowSources.ts`) are unchanged.
- The `resolve` memo is read at the start name only (it is stored for every passed name, as the plan says). A walk is at most four lookups, so reading it mid-walk would save nothing.

built within the named scope from a current approved plan — this is NOT a judgment that the code is correct; that is `/pharn-regress` / `/pharn-verify` + the human.
