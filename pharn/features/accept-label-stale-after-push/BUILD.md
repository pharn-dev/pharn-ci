# BUILD — accept-label-stale-after-push

ADVISORY record (thin). Not a judgment that the code is correct.

- Plan built: `pharn/features/accept-label-stale-after-push/PLAN.md` (round 3).
- Chain gate: GREEN (`check-plan-spec-agree.mjs`, Step 2 — the build was started from a plan whose carried spec hash the floor
  accepted at the Step 0 setter; not re-run separately in this record).
- Test-stage gate (Step 0, verbatim): `READY test-first — the mapping holds and the lock records a red run over the pinned tests`
- Writes-scope set (fix #7): 19 paths from the plan's `## Files` (source, dist, fixtures, tests, docs, CHANGELOG, SECURITY).
- Installed skills: `skills:` mode=none (catalogue exit 0, no skills).
- Gate: passed. `build-gate.mjs --mode targeted` exit 0; `--mode full` exit 0 (test, lint, build all exit 0).

## Files written

- `packages/core/src/isoInstant.ts` (new: `daysFromCivil` moved, `parseIsoInstant`)
- `packages/core/src/dependencies/registry.ts` (private `daysFromCivil` removed, imported)
- `packages/core/src/acceptLabel.ts` (`stale` reason, `push` input, force-push and push rules, message text)
- `packages/action/src/run.ts`, `packages/action/src/api.ts`, `packages/action/src/accept-label.ts`
- `packages/action/dist/index.js` (rebuilt with `pnpm build`)
- `fixtures/accept-label/events-reviewer-noon.json`, `events-force-pushed-after.json`, `events-force-pushed-before.json`
- `packages/core/test/accept-label-stale.test.ts`, `packages/core/test/iso-instant.test.ts`
- `docs/LIMITS.md`, `docs/action.md`, `docs/output.md`, `docs/safety.md`, `docs/THREAT-MODEL.md` (D1, D5), `SECURITY.md`, `CHANGELOG.md`

## Deviation from the plan (for the human)

`GitHubApi.removeLabel` is declared optional (`removeLabel?(...)`) in `packages/action/src/run.ts`, where the plan says a
required method. Reason: the existing fake API in `packages/node-io/test/ac-gather-sources-parity.test.ts` (outside
`## Files`, an existing test that must not be edited) builds a full `GitHubApi` without it, and a required method made
`pnpm lint` (typecheck) fail there. The real API from `createGitHubApi` always has it; `removeStale()` treats a missing method
like a failed request (the fixed info line, never a throw). A reviewer may prefer a required method plus an edit to that test.

built within the named scope from a current approved plan — this is NOT a judgment that the code is correct; that is `/pharn-regress` / `/pharn-verify` + the human.
