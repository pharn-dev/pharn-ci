---
feature: assertions-switched-off-in-place
stage: pharn-build
plan: pharn/features/assertions-switched-off-in-place/PLAN.md
---

# BUILD — assertions-switched-off-in-place

Advisory record. Built within the named scope from a current approved plan.

- **Plan built:** `pharn/features/assertions-switched-off-in-place/PLAN.md` (round 3 of the fourth run of this intent).
- **Chain gate:** GREEN (`check-plan-spec-agree.mjs`, exit 0).
- **Test-stage gate (Step 0, verbatim):** `READY test-first — the mapping holds and the lock records a red run over the pinned tests`.
- **Scope set (fix #7):** the 92 paths of the plan's `## Files`, by `set-writes-scope.cjs --from-plan`; the reconcile baseline was anchored after it.
- **skills:** `mode=none` (`catalogue-installed-skills.mjs` exit 0, no installed skills). Seams: none touched; no seam walk.

## Gate result

- Gate: **failed**. `build-gate.mjs --mode full` reported `RED (exit 3)`: test exit 1 (21 failed, 3935 passed), lint exit 0,
  build exit 0.
- All 21 failing tests are `TestTimeoutError` (20 at the default 5000 ms, `ac-stream-diff` at 120000 ms) on a host whose load
  average was 50 to 140 while other sessions ran. None is an assertion failure. They include tests this change does not touch
  (`ac-review-medium-inputs`, `ac-sticky-comment-io`, `ac-paths-schema`, `ac-report-v2-schema`, `ac-dependency-caps-fail-closed`).
- Not part of the gate (a diagnosis only, run directly, not through the gate line): the same 21 files, with `--testTimeout=300000`,
  all passed. That does not turn the gate green.
- Targeted runs (`--mode targeted`) were red three times for the same reason, the first calls of `check()` inside the nine AC tests
  taking 7 to 9 s under load.

## Files written

Source: `packages/core/src/testIndex/{types,falseCondition,bodySkip,runnerNames,walk,indexTestFile,pythonRaw}.ts`,
`packages/node-io/src/pythonIndexScript.ts`, `packages/core/src/signals/{testPairs,ti06,ti03Pairs,ti03Exit,ti03,runnerShadow,ti17}.ts`,
`packages/core/src/check.ts`.

Tests: `packages/core/test/switched-off-{fixtures,ti03-cap,index,growth}.test.ts`,
`packages/node-io/test/switched-off-python-fixtures.test.ts`.

Fixtures: `fixtures/switched-off/` (22 cases, `change.diff` plus `base/` and `head/` `.txt` files).

Docs: `docs/checks/test-integrity.md`, `docs/LIMITS.md`, `docs/THREAT-MODEL.md`, `CHANGELOG.md`. Rebuilt: `packages/action/dist/index.js`.

## Notes for review

- Four edits to `packages/core/src/signals/testPairs.ts` were made with a one-off script run through Bash, not with the
  write tools. The file is inside the declared scope; reconcile will see the write.
- One empty scratch file was created and removed under `pharn/.run/` through Bash, and the full gate's output was once redirected to
  a file under `pharn/.run/` and removed.
- `isLiteralFalse` reads the numeric literal by its parsed text, so `0.0` is also read as `0` (TypeScript normalizes the text).
- The in-body skip of an existing test ships at `warn` in every mode (the precision cannot be measured at this stage).
- No schema, `report.ts`, `registry.ts` or `overrides.ts` change; no new dependency.

built within the named scope from a current approved plan — this is NOT a judgment that the code is correct; that is `/pharn-regress` / `/pharn-verify` + the human.
