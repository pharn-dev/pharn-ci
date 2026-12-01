# BUILD — ti07-ti17-block-default

- plan built: `pharn/features/ti07-ti17-block-default/PLAN.md` (round-3 plan)
- chain gate: GREEN, by `check-plan-spec-agree.mjs`
- test-stage gate (Step 0, verbatim first line): `READY test-first — the mapping holds and the lock records a red run over the pinned tests`
- fix #7 scope set: the 55 paths of the plan's `## Files` (code, the 46 existing tests it names, the docs, `CHANGELOG.md`, `packages/action/dist/index.js`)
- skills: mode=none (catalogue exit 0, no installed skills); no seam touched
- gate: `build-gate.mjs --mode full` passed, exit 0 (test, lint, build); targeted run exit 0

## Files written

- Code: `packages/core/src/signals/ti07.ts` (`detectTI07(match, diff, mode)`), `packages/core/src/signals/ti17.ts`
  (`detectTI17(diff, mode, touched?)`), `packages/core/src/check.ts` (passes the mode), `packages/core/src/signals/registry.ts`
  (TI07 `accept: "block"`), `packages/core/src/render/markdown.ts` (comment only).
- Existing tests: severity, message level, verdict and hint expectations of TI07 and TI17 in mode `block` moved from
  `warn` to `block` / `error` / `fail`; every mode-`warn` expectation kept; no assertion removed. 46 files under
  `packages/core/test/` and `packages/node-io/test/`.
- Docs: `docs/checks/test-integrity.md`, `README.md`, `docs/quick-start.md`, `docs/what-it-proves.md`, `docs/LIMITS.md`,
  `docs/output.md`, `docs/PRECISION.md` (section 3), `docs/THREAT-MODEL.md` (item 44), `CHANGELOG.md`.
- `packages/action/dist/index.js` rebuilt by `pnpm build`.

## For the PR (not done by the build)

- Dogfood in mode `block` over the branch's diff and the merge path (the accept label from a reviewer who is not the
  author) are the supervisor's, per the plan's Risks; the decision record upstream is a precondition for the merge.

Built within the named scope from a current approved plan — this is NOT a judgment that the code is correct; that is
`/pharn-regress` / `/pharn-verify` + the human.
