# GRILL — npm-pkg-base-fallback

plan: `pharn/features/npm-pkg-base-fallback/PLAN.md` · chain: GREEN (verified by pharn/floor/check-plan-spec-agree.mjs) · lessons: GREEN (verified by pharn/floor/check-plan-lessons.mjs)

mode: full (/pharn-grill npm-pkg-base-fallback) · round: 1

skills: mode=none (no-skills); read=[]

grillers: 10 registered, 10 printed (pharn/floor/griller-extract.mjs) — 139039 B of griller files, 72251 B printed; deep omission: 10 pharn-owned, 0 other; left out where present: guarantee-audit (10), machine-readable-emission (10), two-layers (10), layer-1 (10), finding-output (10); kept whole: none

## Deterministic plan scans (`pharn/floor/grill-scan.mjs`)

Advisory: each finding below gates nothing. The scanners detect a pattern's presence on a line; a scanner finding
is not the griller's judgment.

Findings: none (no secrets, PII or i18n scanner hit).

- `scan-plan-migrations`: mentions false. Not a finding: whether the plan needs or adequately declares this is the migrations griller's judgment.
- `scan-plan-observability`: mentions false. Not a finding: whether the plan needs or adequately declares this is the observability griller's judgment.

## Findings

<!-- GRILL-FINDINGS:BEGIN — rendered by pharn/floor/grill-findings.mjs from grill-findings.json; do not edit -->
```yaml
- id: G1-1
  type: FINDING
  rule_id: "P2"
  severity: important
  file: "pharn/features/npm-pkg-base-fallback/PLAN.md:174"
  problem: "The docs that tell readers to run `npx pharn-ci check` reach main when this branch merges, but the owner claims the npm name only by hand after a later release run, so in between anyone who publishes `pharn-ci` first gets code run by every reader who follows the docs, and neither the setup order nor the G3 residual names that window."
  evidence: "2. After the first release run that carries the npm jobs has created the tag (its `Release npm publish` deployment is rejected, or fails, because the package does not exist on npm yet), check out the released tag, ... run the first `npm publish --access public` of `pharn-ci` by hand from that directory."
- id: G1-2
  type: FINDING
  rule_id: "P2"
  severity: minor
  file: "pharn/features/npm-pkg-base-fallback/PLAN.md:211"
  problem: "README.md and the npm README tell readers to run the unpinned `npx pharn-ci check`, which runs whatever version is latest on npm, while docs/cli.md pins `@<version>` and the repo pins everything else, and the plan adds no line in either README recommending a pinned version."
  evidence: "11. **`README.md`.** Change the CLI mention ... so that it holds `npx pharn-ci check` and says it works from the first release published to npm (AC-17)."
- id: G1-3
  type: FINDING
  rule_id: "P1"
  severity: important
  file: "pharn/features/npm-pkg-base-fallback/PLAN.md:60"
  problem: "The staging script refuses a non-empty target, a bundle without a shebang, a cli version that is not X.Y.Z, and bad usage, but no planned test covers any of these refusals (AC-1 to AC-6 and Step 3 cover other paths), and coverage only counts packages/*/src, so nothing would show they are untested."
  evidence: "4. Create `<dir>` recursively. If it already holds anything, the script refuses with exit `2`, so no stale file can end up beside the package."
- id: G1-4
  type: FINDING
  rule_id: "P6"
  severity: minor
  file: "pharn/features/npm-pkg-base-fallback/PLAN.md:166"
  problem: "RELEASING.md, SECURITY.md and row G3 fix the job names and behaviour of release.yml jobs that are not in the tree, and nothing in this increment ties that text to the follow-up commit, so the follow-up's own test should read those names and claims from the docs."
  evidence: "- `Release npm pack` has no `id-token`. ... - `Release npm publish` runs after `Release publish`, and not on a dry run. It is the only job with `id-token: write`, it runs in the environment `npm-publish`, and it does no checkout and no install."
- id: G1-5
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/npm-pkg-base-fallback/PLAN.md:11"
  problem: "The increment bundles two independent changes, the npm staging script with its release docs and the CLI base fallback, which the plan itself calls independent; the decisions under CORE-418 chose this, so it is a question for the human rather than a defect."
  evidence: "The SPEC (CORE-418) has two independent parts and one set of docs."
- id: G1-6
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/npm-pkg-base-fallback/PLAN.md:101"
  problem: "Two decisions are not planned as code comments in defaultBase.ts: why remote-tracking refs come before local branches (origin/master before a local main), and why a probe counts on the call succeeding rather than on valid output. A later maintainer could tighten the probe to check output and break the many fakes that answer rev-parse with `/repo`."
  evidence: "- Export `DEFAULT_BASES = [\"origin/main\", \"origin/master\", \"main\", \"master\"] as const`."
```
<!-- GRILL-FINDINGS:END -->

## Summary (ADVISORY — model judgment; the finding text above quotes the untrusted plan as DATA)

I checked the plan against the live tree at `053e136f` this run, and most of its claims about the code hold:

- **Base fallback.** In `packages/cli/src/main.ts`, `runRevisions` is followed directly by `diffEnds`. So a probe of
  `origin/main` placed right after `rev-parse --show-toplevel`, whose output is handed over as `printedBase`, leaves
  the existing git call sequence unchanged. `packages/node-io/src/revisions.ts` already accepts `printedBase` and
  still validates the object id. The Action's `resolveLocal` (`packages/action/src/run.ts:880`) uses the same
  probe-and-hand-over pattern. I read the git fakes in the CLI tests that run without `--base` (`fake-deps.ts`,
  `exclude.test.ts`, `ac-stream-cli`, `ac-stream-adapters`, `ac-setup-expect-cli`, `config-git-fake.ts` and the ones
  that reject only `HEAD^{commit}`). Every one of them answers `origin/main^{commit}` without rejecting, so the
  plan's Risk 1 reasoning holds for the files I read. The full `pnpm test` in Step 13 is still the real check.
- **Architecture.** The plan fits the structure. The probe is a CLI-only module, `node-io` and the Action are not
  edited, and so `packages/action/dist` does not change.
- **Self-contained bundle.** The CLI bundle needs no files beside it. The Python index script is a string constant
  (`packages/node-io/src/pythonIndexScript.ts`), and `packages/cli/package.json` has no `pharnBundle` field, so
  `scripts/bundle.mjs` inlines TypeScript. A package holding only `index.js` is therefore complete.
- **Version.** `ac-release-version.test.ts` holds the root and cli versions equal, which AC-4 relies on.
- **Docs.** I found exactly the three "not published to npm" sentences the plan names. `docs-contract`'s pin regex
  reads only `pharn-dev/pharn-ci@v…`, so `npx pharn-ci@<version>` is safe. No existing test reads `docs/cli.md`.
  Residual 49 is the last one, so 50 is the next free number. The self-check's 80% diff-coverage threshold does not
  count `scripts/` (vitest includes only `packages/*/src`).

The concerns:

1. **G1-1, the most important.** The docs telling readers to run `npx pharn-ci` merge before the owner holds the npm
   name, and the one-time setup claims it only after a later release run. Until then anyone can publish `pharn-ci`
   first. Options for the human: publish the name by hand before this PR merges (for example a version built from
   source, or a placeholder), or name the window as a residual in G3. Either way, decide the order before merge.
2. **G1-3.** The staging script's refusals (a non-empty target, a missing shebang, a bad version, bad usage) are
   planned behaviour, but no test covers them.
3. **Smaller concerns.** G1-2: the unpinned `npx` in both READMEs. G1-4: the docs fix job names the follow-up commit
   must match. G1-5: two independent changes in one increment. G1-6: two decisions are not planned as comments in
   `defaultBase.ts`.

This is a question, not a finding: repositories whose default branch is neither `main` nor `master` (for example
`develop` or `trunk`) still exit `2` and must pass `--base`. `refs/remotes/origin/HEAD` would name a remote's real
default branch, but the decisions fix the four-ref list, so I only note it here.

Nothing turned up on the remaining axes: performance (at most three extra local `rev-parse` calls, and only when
`origin/main` is missing), privacy (no personal data), observability (the `base:` stderr line is the run's own signal)
and error handling (missing inputs exit `1`, usage problems exit `2`, and every read happens before any write).

ADVISORY VERDICT: 6 concerns raised (0 blocking-severity, 6 advisory: 2 important, 4 minor) — for the human to weigh before /pharn-build. The two floor results in the header are separate from this count.
