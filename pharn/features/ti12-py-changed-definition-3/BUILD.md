# BUILD — ti12-py-changed-definition-3 (iteration 1)

Advisory record. Built from `pharn/features/ti12-py-changed-definition-3/PLAN.md` (the round-2 re-plan, `replan_from: r2`).

- **Chain gate:** GREEN, by `check-plan-spec-agree.mjs` (re-run after the build; it was not run before the first write, which Step 2 puts first — recorded as a deviation).
- **Test-stage gate:** `READY test-first — the mapping holds and the lock records a red run over the pinned tests`.
- **Writes-scope (fix #7):** 72 paths from the plan's `## Files`, set by `set-writes-scope.cjs --from-plan`; the reconcile baseline was anchored after it.
- **Gate result:** `build-gate.mjs --mode targeted` exit 0 (21 test files); `--mode full` exit 0 (test, lint, build all exit 0). Passed.
- **skills:** mode=none (the catalogue found no installed skills).
- **Seams:** none touched, so Step 2c was a no-op. No `(delete)` paths in the plan (`apply-plan-deletions.mjs` deleted nothing).

## Files written

Source: `packages/core/src/diff/unified.ts`, `signals/pythonSourceFiles.ts`, `signals/changedLines.ts`, `signals/pythonDefinitions.ts`, `signals/mockTargets.ts`, `signals/ti12.ts`, `check.ts`, `chunkInputs.ts`, `testIndex/pythonTypes.ts`, `testIndex/pythonPlan.ts`, `testIndex/pythonRawChecks.ts`, `testIndex/pythonSourceRaw.ts`, `testIndex/pythonRaw.ts`, `testIndex/pythonOutcome.ts`, `testIndex/pythonSides.ts`, `index.ts`; `packages/node-io/src/pythonIndexScript.ts`, `pythonIndex.ts`, `pythonSources.ts`, `gatherSources.ts`, `index.ts`; `packages/cli/src/main.ts`; `packages/action/src/run.ts`; `packages/action/dist/index.js` (rebuilt by `pnpm build`).

Fixtures: new TI12 cases `pass-py-other-method`, `pass-py-imported-class`, `pass-py-stdlib-spy`, `warn-py-changed-function`, `warn-py-changed-method`, `warn-py-import-hop`, `warn-py-source-unread`; HEAD sources added to `warn-py-patch`, `warn-py-mocker-src`, `warn-py-monkeypatch`.

Build-side tests: `packages/core/test/diff-new-ranges.test.ts`, `python-module-search.test.ts`, `ti12-python-definitions.test.ts`, `ti12-python-definitions-growth.test.ts`, `py-index-source-raw.test.ts`, `py-index-source-plan.test.ts`; `packages/node-io/test/py-index-sources-script.test.ts`, `py-index-sources-budgets.test.ts`, `py-index-sources-growth.test.ts`, `ti12-python-sources-gather.test.ts`, `ti12-python-fixtures.test.ts`.

Docs: `docs/LIMITS.md`, `docs/THREAT-MODEL.md`, `docs/checks/test-integrity.md`, `docs/safety.md`, `CHANGELOG.md`.

## Deviations from the plan (for the reviewer)

- **Step 17, exports.** `ReadDiffOptions`, `DiffRange`, `keepPythonSourceRanges`, `PythonSourceBinding` and `PythonSourceDefinition` are not exported from `packages/core/src/index.ts`: the existing `index-exports.test.ts` requires every index export to be imported by the CLI, the Action, node-io or scripts, and none of these is. Everything else in step 17 is exported.
- **`STEP_UNITS`** is defined in `mockTargets.ts` (the module search charges it) and re-exported by `pythonDefinitions.ts`, to avoid an import cycle.
- **A Bash write.** The first edit of `packages/core/src/diff/unified.ts` was made with a Python script through Bash, against the stage's rule; every later file was written with the write tools. The file's content is the intended one; `/pharn-verify`'s reconcile gate may report it.
- The plan's Step 1 pin search was done by running the whole suite (all green) rather than by a separate grep pass.

built within the named scope from a current approved plan — this is NOT a judgment that the code is correct; that is `/pharn-regress` / `/pharn-verify` + the human.
