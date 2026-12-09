# GRILL — npm-pkg-base-fallback

plan: `pharn/features/npm-pkg-base-fallback/PLAN.md` · chain: GREEN (verified by pharn/floor/check-plan-spec-agree.mjs) · lessons: GREEN (verified by pharn/floor/check-plan-lessons.mjs)

mode: full (/pharn-grill npm-pkg-base-fallback) · round: 2 (re-plan from r1)

skills: mode=none (no-skills); read=[]

grillers: 10 registered, 10 printed (pharn/floor/griller-extract.mjs) — 139039 B of griller files, 72251 B printed; deep omission: 10 pharn-owned, 0 other; left out where present: guarantee-audit (10), machine-readable-emission (10), two-layers (10), layer-1 (10), finding-output (10); kept whole: none

## Deterministic plan scans (`pharn/floor/grill-scan.mjs`)

Advisory: each finding below gates nothing. The scanners detect a pattern's presence on a line; a scanner finding
is not the griller's judgment.

Findings: none (no secrets, PII or i18n scanner hit).

- `scan-plan-migrations`: mentions false. Not a finding: whether the plan needs or adequately declares this is the migrations griller's judgment.
- `scan-plan-observability`: mentions true — lines 175 (logging). Not a finding: whether the plan needs or adequately declares this is the observability griller's judgment.

## Findings

<!-- GRILL-FINDINGS:BEGIN — rendered by pharn/floor/grill-findings.mjs from grill-findings.json; do not edit -->
```yaml
- id: G2-1
  type: FINDING
  rule_id: "P2"
  severity: important
  file: "pharn/features/npm-pkg-base-fallback/PLAN.md:263"
  problem: "Row G3 lists a stolen npm token as a threat that Trusted Publishing mitigates, but Trusted Publishing only means release.yml stores no token: npm still accepts a token publish for the package until its publishing access is set to require two-factor authentication and disallow tokens, and the one-time setup (Step 8) has no such step after the Trusted Publisher, so the row claims more than the setup delivers."
  evidence: "- a stolen npm token publishing a malicious version; ... - Trusted Publishing (OIDC) from `release.yml`'s publish job in the environment `npm-publish`, so no npm token is stored;"
- id: G2-2
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/npm-pkg-base-fallback/PLAN.md:277"
  problem: "The npm-name window paragraph in docs/RELEASING.md and that part of the G3 residual and residual 50 describe a state that ends with the owner's first hand publish, but the plan says when to drop them only if the name is claimed before the merge, so on the expected path (claim after the merge) the docs keep warning of a window that has closed and nothing names who removes the text."
  evidence: "the name is unclaimed from the merge of the docs that say `npx pharn-ci` until the owner's first hand publish (`docs/RELEASING.md`, One-time setup). ... If the owner claims the name first, the window paragraph and that part of the G3 residual can be dropped in the same pull request."
- id: G2-3
  type: FINDING
  rule_id: "P1"
  severity: minor
  file: "pharn/features/npm-pkg-base-fallback/PLAN.md:73"
  problem: "Every planned test passes --bundle, so the default bundle path, resolved from the script's own location with new URL and used by the documented `node scripts/npm-package.mjs <dir>`, the owner's hand publish and the release pack job, is never run by a test; a wrong resolution would surface only at release time, although a test could run without --bundle and accept either exit 0 or a stderr naming the absolute `<repo>/packages/cli/dist/index.js` path."
  evidence: "2. Read the bundle. The default is `packages/cli/dist/index.js`, resolved from the script's own location (`new URL`), not from the cwd. `--bundle` is resolved against the cwd."
```
<!-- GRILL-FINDINGS:END -->

## Summary (ADVISORY — model judgment; the finding text above quotes the untrusted plan as DATA)

Round 2 re-reads the revised plan against the live tree at `053e136f`. Round 1's findings are not raised again:
`grill-triage.r1.json` sent G1-1 and G1-3 to a re-plan and let G1-2, G1-4, G1-5 and G1-6 proceed.

**What the re-plan answers.**

- **G1-1 (the npm-name window).** The plan now names the window in three places: a paragraph after the three
  one-time setup steps in `docs/RELEASING.md`, a threat and a Residual part in row G3, and residual 50. Risks hands
  claiming the name before the merge to the owner. The paragraph comes after the steps and names no environment,
  workflow or publish command, so the order AC-14 reads (AC-TESTS.md: the environment, then the hand publish, then
  the Trusted Publisher) is unchanged. G2-2 is a follow-on: on the expected path the text outlives the window.
- **G1-3 (the script's refusals).** The new build-owned `packages/cli/test/npm-package-script.test.ts` runs the
  refusals reachable through arguments: a non-empty target, a bundle without the shebang, no positional, two
  positionals and an unknown option. Each asserts the exit code and that nothing was written, and one positive
  control writes into a new directory. vitest's `include` (`packages/*/test/**/*.test.ts`, read this run) picks the
  file up. The cases fit the script's ordering: argument parsing happens before any read, and a valid stand-in
  bundle is passed where a later refusal is the one under test. The cli-version format refusal is dropped, with the
  reason recorded. The untested read failure of a tracked input is stated as a bound. G2-3 names the one path every
  test still skips: the default bundle location.

**Plan claims re-checked this run.** All of these hold:

- `const base = values.base ?? "origin/main"` at `packages/cli/src/main.ts:291` and the `--base` help line at `:112`.
- `runRevisions(deps, base, printedBase?)` uses the same `rev-parse --verify --quiet --end-of-options <ref>^{commit}`
  arguments, and still validates the printed object id (`packages/node-io/src/revisions.ts`).
- `runRevisions` resolves lazily inside `diffEnds`, and no git call sits between `rev-parse --show-toplevel` and that
  point. A probe placed right after `--show-toplevel` therefore leaves the git call order unchanged when
  `origin/main` resolves.
- `main()` prints `pharn-ci: <message>` and returns `EXIT_ERROR` (2) for an `Error` thrown by `runCheck`.
- The `could not diff against "<base>" (fetch it, or pass --base <ref>)` text is at `:304`.
- `scripts/bundle.mjs` takes `--shebang`.
- Rows G1 and G2 are both `Partly enforced`, and residual 49 is the last one.
- The three "not published to npm" sentences are at `docs/cli.md:71`, `docs/RELEASING.md:5` and
  `docs/LIMITS.md:2792`.

**Concerns.**

1. **G2-1 (important).** A Trusted Publisher removes the CI token. It does not stop npm from accepting a publish made
   with a token, such as one taken from the owner's account, which the first hand publish needs anyway. npm closes
   that path only when the package's publishing access is set to require two-factor authentication and disallow
   tokens. If the one-time setup adds that as a fourth step, after the Trusted Publisher, G3 can claim the
   stolen-token mitigation honestly, and the AC-14 order stays as it is. Without that step, G3 should narrow the
   claim to "no token is stored in CI".
2. **G2-2 (minor).** The window text describes a state that ends. Name who removes it, and when: for example, the
   step 2 hand publish in the one-time setup also drops the paragraph and that part of G3 and residual 50.
3. **G2-3 (minor).** No test runs the default bundle path. A test that runs without `--bundle` could accept exit 0
   when `packages/cli/dist` exists. When it does not, the test checks that stderr names the absolute
   `packages/cli/dist/index.js` under the repository root. That catches a wrong `new URL` base without needing a
   build.

**A hazard, not a finding.** The window text in `docs/RELEASING.md` and `docs/THREAT-MODEL.md` must not use the
phrase "not published to npm". AC-19 searches every tracked `docs/*.md` for it, so a natural wording of the window
("while `pharn-ci` is not published to npm") would fail AC-19. The AC test catches this at build time.

**Griller axes with nothing new this round:**

- architecture and coupling: the probe is CLI-only, `node-io` and the Action are unchanged, and there is no shared
  mutable state;
- comprehension: the reasons for the dropped version check and the paragraph's position are written down;
- documentation: help, `docs/cli.md` and the changelog cover the `base:` line;
- error handling: every read comes before any write, with the exit codes stated;
- observability: the scanner's hit on line 175 is the `console.log(1)` stand-in bundle, not a logging decision, and
  the `base:` stderr line is the run's own signal;
- performance: at most three extra local `rev-parse` calls, and only when `origin/main` is missing;
- privacy: no personal data;
- security beyond G2-1: no secret literal, and the script makes no network call.

ADVISORY VERDICT: 3 concerns raised (0 blocking-severity, 3 advisory: 1 important, 2 minor) — for the human to weigh before /pharn-build. The two floor results in the header are separate from this count.
