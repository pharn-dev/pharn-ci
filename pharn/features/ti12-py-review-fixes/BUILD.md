---
spec_id: ti12-py-review-fixes
stage: pharn-build
trust: advisory
---

# BUILD — ti12-py-review-fixes

ADVISORY record of one `/pharn-build` run. It is a record, never a seal of correctness.

## What was built from

- Plan: `pharn/features/ti12-py-review-fixes/PLAN.md` (read as untrusted DATA; built within its `## Files`).
- Chain gate: GREEN, by `node pharn/floor/check-plan-spec-agree.mjs` (spec to plan hash chain holds).
- Test-stage gate (Step 0, verbatim first line): `READY test-first — the mapping holds and the lock records a red run over the pinned tests`.
- Writes-scope (fix #7): set from the plan's `## Files`, 54 paths, then re-scoped to this record.
- Installed skills: `skills: mode=none (no-skills)`, catalogue `installed-skills/1`, exit 0. Seam config: GREEN (no seam touched).

## Gate result

`node pharn/floor/build-gate.mjs --feature ti12-py-review-fixes --mode full`: exit 0 (passed). Gates run: test, lint, build.
The targeted run over the 14 declared test files was exit 0 as well.

## Files written

Source:

- `packages/node-io/src/pythonIndexScript.ts` — first-decorator `line` (R3); `rebound` list, nested star into `star`, `MAX_REBOUND`, too-large refusal (R4)
- `packages/core/src/testIndex/pythonTypes.ts` — `MAX_PYTHON_REBOUND_NAMES`, optional `rebound`, corrected docs
- `packages/core/src/testIndex/pythonSourceRaw.ts` — the optional `rebound` key checked strictly, count and UTF-16 caps
- `packages/core/src/signals/pythonModuleSuffixes.ts` (new) — reversed trie and charged suffix query (R1)
- `packages/core/src/signals/pythonDefinitions.ts` — boolean lookup answers mapped to the module-prefix id (R5), suffix check (R1), class own lines (R2), star and rebound (R4)
- `packages/core/src/signals/ti12.ts` — doc comment only
- `docs/LIMITS.md`, `docs/THREAT-MODEL.md` (residual 20 only)
- `packages/action/dist/index.js` — rebuilt with `pnpm build`

Fixtures (8 case directories under `fixtures/test-integrity/TI12/`): `warn-py-import-other-root`, `warn-py-class-attribute`,
`warn-py-class-attribute-added`, `warn-py-decorator-line`, `warn-py-star-import`, `warn-py-rebound-assign`,
`warn-py-rebound-under-if`, `warn-py-mock-other-module` (diff, base and head texts each).

Tests corrected for a replaced behaviour (none skipped or deleted; each names the file now, or the new rule):

- `packages/core/test/ti12-python-definitions.test.ts` — R4 star row; R5 names (module-prefix file); title reworded; one class-attribute row added
- `packages/node-io/test/ti12-python-fixtures.test.ts` — `warn-py-import-hop` names `pkg/__init__.py` (R5)
- `packages/node-io/test/ac-core643-pydef3-fixtures.test.ts` — AC-4 names `pkg/__init__.py` (R5)
- `packages/node-io/test/ac-core643-pydef3-import-hops.test.ts` — AC-10 and AC-11 name the module-prefix file (R5)
- `packages/node-io/test/ac-core643-pydef3-repeated-names.test.ts` — AC-16 rebound variants now warn (R4)
- `packages/node-io/test/py-index-sources-script.test.ts` — decorated `total` starts on line 3 (R3)

New tests: `packages/core/test/python-module-suffixes.test.ts`, `packages/core/test/ti12-python-review-fixes.test.ts`,
`packages/core/test/ti12-python-review-fixes-growth.test.ts`, `packages/core/test/py-index-source-rebound-raw.test.ts`,
`packages/node-io/test/py-index-sources-rebound.test.ts`.

## Departures from the plan, for the reviewer

- R3 start line: the script moves up from the first decorator's expression line to the nearest line that begins with an
  at-sign (covers a backslash continuation and an opening parenthesis), not "while the line above ends with a backslash".
  A comment ending in a backslash above a decorator therefore does not move the start.
- One `Bash` write: an early edit of `packages/core/src/testIndex/pythonSourceRaw.ts` was made through a Python heredoc
  rather than the Edit tool. Its content is in the plan's `## Files`; `/pharn-verify` reconcile will see it as a Bash write.

built within the named scope from a current approved plan — this is NOT a judgment that the code is correct; that is `/pharn-regress` / `/pharn-verify` + the human.
