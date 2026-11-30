---
feature: ti09-coverage-scope
stage: pharn-build
trust: untrusted
---

# BUILD — ti09-coverage-scope (CORE-405, N1.1)

Advisory record of one build. It is not a judgment that the code is correct.

- **Plan built:** `pharn/features/ti09-coverage-scope/PLAN.md` (round 3 re-plan).
- **Chain gate:** GREEN, by `check-plan-spec-agree.mjs` (the plan declares the SPEC's own `spec_id` and was made against
  the current Approved, un-drifted SPEC).
- **Test-stage gate (Step 0, verbatim):** `READY test-first — the mapping holds and the lock records a red run over the
  pinned tests`.
- **Scope set (fix #7):** 83 paths from the plan's `## Files` (`set-writes-scope.cjs --from-plan`), baseline anchored
  with `reconcile-baseline.mjs --anchor`.
- **Gate result:** passed. `build-gate.mjs --mode targeted` exit 0 (17 test files); `--mode full` exit 0 (test 365.8 s,
  lint 43.9 s, build 16.1 s). Iteration 2 (see below): the gate re-run on an unchanged tree.
- **skills:** mode=none (catalogue exit 0, `installed-skills/1`, no installed skills).
- **Seams:** none touched; Step 2c was a no-op.

## Files written

Source (`packages/core/src`): `testConfig/kinds.ts`, `testConfig/read.ts`, `testConfig/rules.ts`,
`testConfig/listCompare.ts`, `testConfig/readToml.ts`, `testConfig/pyWhitespace.ts` (new),
`testConfig/readCoverage.ts` (new), `testConfig/readCoverageIni.ts` (new), `testConfig/readCoverageToml.ts` (new),
`testConfig/failUnder.ts` (new), `testConfig/coverageRules.ts` (new), `testConfig/coverageShadow.ts` (new),
`signals/ti09.ts`, `check.ts`, `testSources.ts`.

Tests (build-owned): `packages/core/test/ti09-coverage-readers.test.ts`, `ti09-coverage-pass.test.ts`,
`ti09-coverage-fixtures.test.ts`, and 21 fixture cases under `fixtures/test-integrity/TI09-coverage/`.

Docs and records: `docs/LIMITS.md`, `docs/coverage.md`, `docs/checks/test-integrity.md`, `docs/output.md`,
`docs/THREAT-MODEL.md` (row A11), `CHANGELOG.md`, `packages/action/dist/index.js` (rebuilt by `pnpm build`).

## Iteration 2

- The previous `/pharn-verify` and `/pharn-regress` reports failed only the `test` gate: 12 tests failed at head, all
  with `TestTimeoutError` (11 at the default 5000 ms, `ac-stream-diff` AC-2 at 120000 ms), none an assertion failure.
  The ACs all passed and `completeness.missing` was empty.
- Those 12 are tests of code this change does not touch (`glob.test.ts`, `ac-stream-diff`) or that it only reaches
  through `check()`. The same 12 test files, run on their own this iteration, pass (25 tests), and `glob.test.ts` AC-2
  alone took 3270 ms against 602 ms in the base run, with a machine load average above 100 at the time. The cause read
  from the evidence is host load, not the implementation. No source, test or timeout was changed this iteration, and
  the gate re-run on the unchanged tree passed.

## Notes

- `CoverageKind` is defined in `kinds.ts` (so `hasCoverageSettings` is a type guard) and re-exported by
  `readCoverage.ts`; the plan listed it under `readCoverage.ts`.
- The `omit` and `source` rules decide on the static entries first and only then look at gained or dropped opaque
  entries, so a dropped static `source` entry blocks even when a `$` entry also changed (AC-5, third case).
- One edit to `packages/core/src/check.ts` (the `detectTI09` call) was made with `sed -i` through Bash, not with the
  Edit tool; the file is inside the plan's scope and the change is the one the plan names.

built within the named scope from a current approved plan — this is NOT a judgment that the code is correct; that is
`/pharn-regress` / `/pharn-verify` + the human.
