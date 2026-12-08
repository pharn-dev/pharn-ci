# BUILD — policy-codex-mcp (iteration 1)

Advisory record of the build stage.

- Plan built: `pharn/features/policy-codex-mcp/PLAN.md` (round 3).
- Chain gate: GREEN (`check-plan-spec-agree.mjs`).
- Test-stage gate: `READY test-first` (`check-test-stage.mjs`, exit 0).
- Scope set (fix #7): the 46 paths of the plan's `## Files`, set by `set-writes-scope.cjs --from-plan`, reconcile baseline anchored after it.
- Gate result: passed — `build-gate.mjs --mode full` GREEN (exit 0: test, lint, build); targeted run GREEN (exit 0).
- skills: mode=none (catalogue exit 0, no installed skills).
- Seams: none touched; the seam walk was a no-op.

Files written:

- `packages/core/src/policy/settings/paths.ts`, `codexMcp.ts` (new), `types.ts`, `model.ts`
- `packages/core/src/policy/rules/p09.ts`
- `packages/core/src/dependencies/toml.ts` (`literalString` newline check bounded to the string)
- `packages/core/test/policy-codex-mcp-reader.test.ts`, `policy-codex-mcp-cases.test.ts`, `toml-literal-strings.test.ts`
- `fixtures/policy-settings/codex/*` (9 cases)
- `docs/policy.md`, `docs/LIMITS.md`, `docs/THREAT-MODEL.md`, `SECURITY.md`, `CHANGELOG.md`
- `packages/action/dist/index.js` (rebuilt by `pnpm build`; `typescript.js` unchanged)

Deviations from the plan, for the pull request body:

- The `violates-key-forms` fixture writes the escaped header with the eight-digit TOML escape (a backslash, `U`, `00000061`)
  in place of the plan's four-digit one: the write tool decoded the four-digit escape to a plain `a`, so the fixture would
  have lost its backslash. The case asserts the file holds a backslash and does not spell the name plainly. Both escapes
  decode to `a` in the same reader branch.
- The `docs/policy.md` table's P13 row says whatever the agent for workflows and CODEOWNERS.

built within the named scope from a current approved plan — this is NOT a judgment that the code is correct; that is `/pharn-regress` / `/pharn-verify` + the human.
