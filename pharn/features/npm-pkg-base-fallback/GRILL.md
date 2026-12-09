# GRILL — npm-pkg-base-fallback

plan: `pharn/features/npm-pkg-base-fallback/PLAN.md` · chain: GREEN (verified by pharn/floor/check-plan-spec-agree.mjs) · lessons: GREEN (verified by pharn/floor/check-plan-lessons.mjs)

mode: full (/pharn-grill npm-pkg-base-fallback) · round: 3 (re-plan from r2)

skills: mode=none (no-skills); read=[]

grillers: 10 registered, 10 printed (pharn/floor/griller-extract.mjs) — 139039 B of griller files, 72251 B printed; deep omission: 10 pharn-owned, 0 other; left out where present: guarantee-audit (10), machine-readable-emission (10), two-layers (10), layer-1 (10), finding-output (10); kept whole: none

## Deterministic plan scans (`pharn/floor/grill-scan.mjs`)

Advisory: each finding below gates nothing. The scanners detect a pattern's presence on a line; a scanner finding
is not the griller's judgment.

Findings: none (no secrets, PII or i18n scanner hit).

- `scan-plan-migrations`: mentions false. Not a finding: whether the plan needs or adequately declares this is the migrations griller's judgment.
- `scan-plan-observability`: mentions true — lines 194 (logging). Not a finding: whether the plan needs or adequately declares this is the observability griller's judgment.

## Findings

<!-- GRILL-FINDINGS:BEGIN — rendered by pharn/floor/grill-findings.mjs from grill-findings.json; do not edit -->
```yaml
- id: G3-1
  type: FINDING
  rule_id: "P1"
  severity: minor
  file: "pharn/features/npm-pkg-base-fallback/PLAN.md:205"
  problem: "The round-3 default-path case spawns the script with the repository root as its cwd, the one directory where a cwd-relative default (the resolution Approach part 2 rules out) gives the same absolute path as the script-relative one, so both branches pass for that wrong implementation too, and the exit-0 branch checks only the entry names, not that index.js equals packages/cli/dist/index.js; running the spawn with cwd set to the mkdtemp directory (the script and <dir> passed as absolute paths) and comparing the bytes in the exit-0 branch would make the case catch it."
  evidence: "Run the script from the repository root with only one positional, a path under the test's `mkdtemp` directory that does not exist yet, and no `--bundle`. ... A wrong resolution from the script's location then fails in both outcomes"
```
<!-- GRILL-FINDINGS:END -->

## Summary (ADVISORY — model judgment; the finding text above quotes the untrusted plan as DATA)

Round 3 re-reads the revised plan against the live tree at `053e136f`. Findings from earlier rounds are not raised
again. `grill-triage.r2.json` sent G2-1 and G2-3 to a re-plan and let G2-2 proceed. `grill-triage.r1.json` settled
G1-1 to G1-6.

**What the re-plan answers.**

- **G2-1 (row G3 claimed more than the setup delivers).** The plan makes both changes the triage offered. Step 8 adds a
  fourth owner step to the npm one-time setup, after the Trusted Publisher: set publishing access to require
  two-factor authentication and disallow tokens. Step 10 narrows the row's threat to an npm token stored in CI. It
  adds the setting as a mitigation, named as an owner setting on npmjs.com that nothing in this repository enforces or
  checks. The row's Residual and residual 50 now name the owner's npm account and the window before step 4. Step 9
  keeps `SECURITY.md` from saying that no token can publish. The sentence AC-16 needs ("Trusted Publishing … no npm
  token is stored") stays in the row. Step 4 mentions the Trusted Publisher only after step 3 and names no
  environment, workflow or publish command, so the order AC-14 reads (AC-TESTS.md: the environment, then the hand
  publish, then the Trusted Publisher) is unchanged. Risks says the plan relies on npm behaviour that no network call
  checked this run: the setting exists, and Trusted Publishing still works under it. The plan tells the build to word
  the step by its effect rather than quote a menu path. That is a stated bound, not a new concern.
- **G2-3 (the default bundle path was never run).** Step 5 adds a case that runs the script without `--bundle`. It
  accepts exit `0` with the four files, or exit `1` naming `<repo>/packages/cli/dist/index.js` and `pnpm build`. There
  is a precedent for this shape: `packages/core/test/ac-ts-index-deps-dist.test.ts:40-41` already reads
  `packages/cli/dist/index.js` only when it exists (read this run). The URL offset the plan gives for the test,
  `../../../packages/cli/dist/index.js` from `packages/cli/test/`, does resolve to the repository root. The script's
  own `../packages/cli/dist/index.js` from `scripts/` does too. G3-1 is a follow-on. The case runs from the repository
  root, where a cwd-relative default and a script-relative default are the same path, so the case does not tell them
  apart. The exit-`0` branch also never compares the copied bytes. The forms the docs give (the hand publish and the
  release pack job) also run from the root, so G3-1 is minor.

**Plan claims re-checked this run.** All of these hold:

- `const base = values.base ?? "origin/main"` at `packages/cli/src/main.ts:291`.
- The "not published to npm" sentences at `docs/cli.md:71` and `docs/LIMITS.md:2792`.
- The `docs/RELEASING.md` headings `## Verify the release` at `:151` and `## One-time setup` at `:172`.
- Rows G1 and G2 are the only `| G` rows of `docs/THREAT-MODEL.md`, and residual 49 is the last numbered item.
- No test under `packages/core/test` reads the `| G<n> |` rows or counts the residuals, so appending row G3 and residual
  50 breaks no existing assertion that was found.
- `packages/cli/dist/index.js` exists in this worktree and starts with `#!/usr/bin/env node`.

**Grillers.**

- **Architecture and coupling.** These found the same fit as round 2. The new CLI module is reached only from `main.ts`.
  `runRevisions` is reused through its existing `printedBase` parameter. The script stands alone under `scripts/`.
  Nothing new is shared and mutable.
- **Testability.** Presence recognized. Adequacy raised G3-1.
- **Error handling.** Presence recognized: the refusals, their exit codes, and the untested read failure of a tracked
  input, stated as a bound.
- **Documentation and comprehension.** The round-3 WHYs are written down: why step 4 comes last, why there are two
  outcomes, and why `realpathSync` is used.
- **Security and privacy.** Scanners clean. The G2-1 narrowing removes the claim that went too far, and nothing else
  of concern was found.
- **Observability.** The one scanner mention, line 194, is the `usage:` line a test asserts. It is not a runtime that
  needs observing. A CLI's stderr lines (`base:` and the refusals) are its observable surface, and the plan declares
  them.
- **Performance.** The fallback makes at most four local `rev-parse` calls, so there is no scaling risk.

ADVISORY VERDICT: 1 concern raised (0 blocking-severity, 1 advisory) — for the human to weigh before /pharn-build.
This is model judgment, not a statement that the plan is sound.
