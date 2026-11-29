# BUILD — long-line-cut-marks-truncated (CORE-406)

Advisory record. Built from `pharn/features/long-line-cut-marks-truncated/PLAN.md` (round 2 plan).

- **Chain gate:** GREEN, by `check-plan-spec-agree.mjs` (spec to plan hash chain holds).
- **Test-stage gate:** `READY test-first` (verbatim first line of `check-test-stage.mjs`).
- **Scope set (fix #7, from the plan's `## Files`, 17 paths):**
  `packages/core/src/diff/unified.ts`, `packages/core/src/signals/signalFiles.ts`, `packages/core/src/signals/ti01.ts`,
  `packages/core/src/signals/ti14.ts`, `packages/core/src/check.ts`, `packages/core/src/report.ts`,
  `packages/node-io/src/configFile.ts`, `packages/cli/src/main.ts`, `packages/action/src/run.ts`,
  `packages/action/dist/index.js`, `packages/core/test/diff-long-line-cut.test.ts`,
  `packages/core/test/ti14-exclude-copies.test.ts`, `packages/node-io/test/config-base-exclude.test.ts`,
  `docs/LIMITS.md`, `docs/output.md`, `docs/checks/test-integrity.md`, `CHANGELOG.md`.
- **Gate:** passed. `build-gate.mjs --mode full` exit 0 (test, lint, build). The targeted run was exit 0. An earlier
  full run was red on one test timeout (`ac-stream-diff.test.ts`, 120 s) while the machine load average was above 100;
  the same test passes alone in 46 s, and the next full run on the unchanged tree was green.
- **Files written:** the 17 paths above (`packages/action/dist/index.js` by `pnpm build`).
- **Long-line scan** (plan step): `git diff -U0 HEAD` plus the whole text of the untracked new files, looking for a
  `+` or `-` line over 400 characters with a character other than a space, tab or CR past column 400. Nothing in the
  package sources, the tests or the dist. Two doc lines (`docs/output.md`, `docs/checks/test-integrity.md`) are long
  with text past column 400; no signal reads docs.
- **Deviation:** one edit of `packages/core/test/diff-long-line-cut.test.ts` (an import and the coverage input) was made
  through a Bash script instead of the Edit tool; the content is what an Edit would have produced, inside the scope.
- **skills:** mode=none (catalogue exit 0, no installed skills).

Built within the named scope from a current approved plan — this is NOT a judgment that the code is correct; that is `/pharn-regress` / `/pharn-verify` + the human.
