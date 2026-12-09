# BUILD — readme-merge-gate-no-id-token-2

Advisory record of one `/pharn-build` run (loop iteration 1, quick mode).

- **Plan built:** `pharn/features/readme-merge-gate-no-id-token-2/PLAN.md`.
- **Chain gate:** GREEN, by `check-plan-spec-agree.mjs` (exit 0), run after the writes.
- **Test-stage gate (Step 0, verbatim):** `READY test-first — the mapping holds and the lock records a red run over the pinned tests`
- **Writes-scope set (fix #7), 18 paths from the plan's `## Files`:** `README.md`, `docs/MARKETPLACE.md`,
  `docs/policy.md`, `docs/upload.md`, `docs/RELEASING.md`, `examples/workflows/{vitest,jest,pytest,dotnet,cargo}.yml`,
  `CHANGELOG.md`, `fixtures/readme-example/{pr.diff,coverage.info,cart.test.base.txt,cart.test.head.txt,files.txt}`,
  `packages/core/test/ac-discovery-examples-shape.test.ts`, `packages/action/test/first-run-no-pharn-dev.test.ts`.
- **Gate result:** passed. `build-gate.mjs --mode targeted` exit 0; `--mode full` exit 0 (test, lint, build).
- **Files written:** the 18 paths above. No file under `packages/*/src`, no `action.yml`, no schema; `packages/action/dist`
  is unchanged.
- **Intended test change:** AC-15 in `ac-discovery-examples-shape.test.ts` now asserts the examples do not grant
  `id-token: write` (CORE-417). The pull request should say why (AGENTS.md rule 4).
- **README example:** pasted from the AC-3 test's render of `fixtures/readme-example/`; the fixture was not edited to fit
  it. The rendered top has the two findings only (`DIFF_COVERAGE_BELOW_THRESHOLD`, `TI03`).
- **Evidence test:** `first-run-no-pharn-dev.test.ts` passed on its first run, as the plan expected. It pins two info lines
  (`app-client.ts` no-token line, `UPLOAD_NO_TOKEN_LINE` in `upload.ts`); the pull request names both.
- **Not done here:** step 8's wording of `docs/RELEASING.md` bullet at lines 86-87 needed no change (it does not name the
  badges). The skills follow-up issue is opened after the PR, not by this build.
- skills: mode=none (catalogue exit 0, no installed skills); seams: none touched, no seam walk.

Built within the named scope from a current approved plan — this is NOT a judgment that the code is correct; that is
`/pharn-regress` / `/pharn-verify` + the human.
