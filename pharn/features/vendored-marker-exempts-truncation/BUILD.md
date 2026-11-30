# BUILD — vendored-marker-exempts-truncation

ADVISORY record. Nothing here is a guarantee.

- Plan built: `pharn/features/vendored-marker-exempts-truncation/PLAN.md` (round 3).
- Chain gate: GREEN, by `check-plan-spec-agree.mjs`.
- Test-stage gate (Step 0, verbatim): `READY test-first — the mapping holds and the lock records a red run over the pinned tests`
- Scope set (fix #7, from the plan's `## Files`): 24 paths, the `packages/core`, `packages/node-io`, `fixtures/vendored-marker`, `docs`, `CHANGELOG.md` and `packages/action/dist/index.js` paths the plan names.
- Gate (Step 4): `build-gate.mjs --mode full` passed (exit 0: test, lint, build). A first full run was red (exit 1) on five tests and was fixed within scope (below).
- skills: mode=none (catalogue exit 0, no installed skills).

## Files written

- `packages/core/src/diff/unified.ts`, `packages/core/src/signals/signalFiles.ts` — `textAddedLineCut`, set by its own statement; the cut lists read it.
- `packages/core/src/gitattributes.ts`, `packages/core/src/signals/vendoredFiles.ts` — new: the `linguist-vendored` reader and the split of the diff.
- `packages/core/src/check.ts`, `packages/core/src/report.ts`, `packages/core/src/fix/table.ts` — `CheckInput.baseGitattributes`, `signalDiff`, `exerciseTouched`, the `TEST_INTEGRITY_VENDORED_SKIPPED` code and fix entry.
- `packages/node-io/src/gatherSources.ts` — reads the merge-base `.gitattributes`.
- `packages/core/test/ac-fix-hints-mapping.test.ts` — one mapping added (kind `none`).
- New tests: `packages/core/test/gitattributes-vendored.test.ts`, `packages/core/test/diff-added-line-cut.test.ts`, `packages/core/test/check-vendored-exempt.test.ts`, `packages/node-io/test/gather-gitattributes.test.ts`.
- Fixtures: `fixtures/vendored-marker/{forms,poisoned,poisoned-prefixed-value,this-repo,binary-test.diff}.txt`.
- Docs: `docs/output.md`, `docs/checks/test-integrity.md`, `docs/LIMITS.md`, `docs/THREAT-MODEL.md` (A10, residual 46), `CHANGELOG.md`.
- `packages/action/dist/index.js` — rebuilt.

## Departures from the plan, and what the first red run found

- The merge-base read is skipped (no git call) when the tracked files are a non-empty list without a root `.gitattributes` and the diff does not touch one. Reason: the locked `packages/cli/test/ac-secrets-cli.test.ts` (AC-18) asserts no `cat-file` call for a repo with no scannable agent path, which an unconditional read would break. A repo with none at HEAD, and a change that does not delete or rename one, has none at the merge base to read; the other cases still read it.
- The `TEST_INTEGRITY_VENDORED_SKIPPED` fix hint avoids the word "exemption" (`ac-fix-hints-words.test.ts` bans it).
- No locked test was edited, skipped or weakened.
- The `parsedDiff` uses in `check.ts` are sorted: signals, the comparison, TI03, the cut lists, the exercise-free binary-test list and the touched-test indexing read `signalDiff`; `testPaths`, `configPaths`, diff coverage, the injection scan, stale instructions, dependencies, policy rules and the tests-exercise check read `parsedDiff`. No use was left unsorted.

built within the named scope from a current approved plan — this is NOT a judgment that the code is correct; that is `/pharn-regress` / `/pharn-verify` + the human.
