---
spec_id: npm-pkg-base-fallback
spec_content_hash: b3110811f6a3cad812700917418afcd29e991ee2ce95601c5e46a4c18d0a3853
applied_lessons: none
---

## Approach

ADVISORY: this is model work. Only the frontmatter and the shape of `## Files` are floor-checked.

The SPEC (CORE-418) has two independent parts and one set of docs. All three are planned against the live tree at
`053e136f`, read this run.

**1. The CLI's default base (`packages/cli` only).** Today `runCheck` in `packages/cli/src/main.ts` sets
`const base = values.base ?? "origin/main"` and hands it to `runRevisions(deps, base)` (`packages/node-io/src/revisions.ts`).
When `origin/main` does not resolve, the resolution comes back `unresolved` and the `git diff` that follows fails, so the
run exits `2` with `could not diff against "origin/main" (fetch it, or pass --base <ref>)`. The fallback goes in a new
CLI module, `packages/cli/src/defaultBase.ts`. Without `--base`, it asks git about each of
`origin/main`, `origin/master`, `main` and `master` in turn, using exactly the arguments `runRevisions` itself uses
(`rev-parse --verify --quiet --end-of-options <ref>^{commit}`). It takes the first call that succeeds and keeps that
call's output. `main.ts` then passes the output to `runRevisions(deps, ref, printed)` through the `printedBase` parameter
that already exists (the Action's `resolveLocal` in `packages/action/src/run.ts` already works this way). As a result:

- **The git calls are unchanged when `origin/main` resolves.** The sequence is still `rev-parse --show-toplevel`, the
  base `rev-parse`, the `HEAD` `rev-parse`, then `merge-base`, so every existing test that fakes git without `--base`
  sees the same calls. Probing earns its place by the fact that the call **succeeds**, not by the shape of its output:
  `fakeDeps` (`packages/cli/test/fake-deps.ts`) answers every `rev-parse` with `/repo`, and today's
  `TEST_SOURCES_NOT_READ` line ("no commit id was printed") must stay as it is. `runRevisions` still validates the
  object id, exactly as today.
- **The bare names are asked as git resolves them.** The probe asks `main` and `master` by their bare names, as
  `--base main` does, so a run that falls back to `main` resolves the same commit as `--base main` (AC-7 compares the
  two). The SPEC leaves this choice to the plan. As a consequence, a tag named `main` is taken just as `--base main`
  would take it.
- **Any failed probe moves on to the next ref**, whatever the cause (SPEC, Assumptions).
- **The `base:` line.** When the ref taken is not `origin/main`, the CLI prints `base: <ref> (origin/main not found)` on
  stderr, with no `pharn-ci:` prefix, like the existing `coverage: … (auto-discovered)` line. It goes through `deps.stderr`,
  which escapes at the sink.
- **When nothing resolves**, `runCheck` throws an `Error`, so `main()` prints `pharn-ci: <message>` and exits `2` with
  empty stdout. The message names the four refs and says `pass --base <branch>`.
- **An explicit `--base` is untouched.** There is no probe and no `base:` line, and a `--base` that does not resolve
  keeps today's `could not diff against "<base>"` and exit `2`.
- **A fallback base still counts as "no `--base`" everywhere else:** `loadConfigInUse` still gets `diff: null` (the
  working-tree config), and the base-is-HEAD text keeps its `the base "<ref>"` wording.

The Action does not import `packages/cli`, and `packages/node-io` is not edited. So `packages/action/dist` does not
change and needs no rebuild (AGENTS.md rule 7).

**2. The npm package (a staging script).** The new `scripts/npm-package.mjs <dir> [--bundle <path>]` uses Node
built-ins only. It never installs anything, never runs the bundle and makes no network call. It does every read
before any write:

1. Parse the arguments with `node:util` `parseArgs`. It takes exactly one positional `<dir>` and an optional
   `--bundle <path>`. Wrong usage exits `2` with a usage line.
2. Read the bundle. The default is `packages/cli/dist/index.js`, resolved from the script's own location (`new URL`),
   not from the cwd. `--bundle` is resolved against the cwd. If the bundle is missing or unreadable, the script exits
   `1` and stderr names the absolute path and the fix `pnpm build` (AC-6). It also refuses a bundle whose first line is
   not `#!/usr/bin/env node`.
3. Read the root `LICENSE`, the tracked npm README `packages/cli/npm-README.md`, and the `version` of
   `packages/cli/package.json`, which must be `X.Y.Z`.
4. Create `<dir>` recursively. If it already holds anything, the script refuses with exit `2`, so no stale file can
   end up beside the package.
5. Write the four files:
   - `index.js`: a byte copy of the bundle, mode `0o755`.
   - `LICENSE`: a byte copy.
   - `README.md`: a byte copy of `packages/cli/npm-README.md`.
   - `package.json`: generated as `JSON.stringify(manifest, null, 2) + "\n"`.
6. Print the staged directory on stdout.

The manifest's keys, in this order:

- `name`: `"pharn-ci"`
- `version`: the version of `packages/cli/package.json`
- `description`: the description of `packages/cli/package.json`
- `keywords`: `["ci", "github-action", "coverage", "diff-coverage", "ai-agents", "code-review", "security", "cli"]`
- `homepage`: `"https://github.com/pharn-dev/pharn-ci#readme"`
- `bugs`: `{ "url": "https://github.com/pharn-dev/pharn-ci/issues" }`
- `repository`: `{ "type": "git", "url": "git+https://github.com/pharn-dev/pharn-ci.git" }`
- `license`: `"Apache-2.0"`
- `type`: `"module"`
- `bin`: `{ "pharn-ci": "index.js" }`
- `files`: `["index.js", "LICENSE", "README.md"]`
- `engines`: `{ "node": ">=24" }`

The manifest has no `scripts` key, no `private` key and no `*ependencies` key (AC-2, AC-3). `packages/cli/package.json`
stays `@pharn-ci/cli` and private. The npm README is a tracked file, so the docs-links test reads it, and every link in
it is absolute `https://`.

**3. The docs.** The SPEC names the docs: `docs/cli.md`, `docs/RELEASING.md`, `SECURITY.md`, `docs/THREAT-MODEL.md`,
`docs/LIMITS.md`, `README.md` and `CHANGELOG.md`. The text about the release workflow's npm jobs follows item 10 of the
decisions, which the SPEC cites. It describes the jobs that the second commit adds. Nowhere does the text call those
jobs "enforced" or held by a test, and the new threat-model row is `Partly enforced`.

## Applied lessons

- none: `check-lessons-index.mjs --verdict` printed `NO_CANON`. This project has no promoted memory-bank lessons
  (`pharn/memory-bank/lessons-learned.md` holds none), so there was nothing to apply.

## Steps

1. **`packages/cli/src/defaultBase.ts` (new).**
   - Export `DEFAULT_BASES = ["origin/main", "origin/master", "main", "master"] as const`.
   - Export
     `findDefaultBase(git: (args: string[]) => Promise<string>): Promise<{ ref: string; printed: string } | null>`. It
     loops over `DEFAULT_BASES` and calls `git(["rev-parse", "--verify", "--quiet", "--end-of-options", `${ref}^{commit}`])`.
     The first call that resolves returns `{ ref, printed }`. A rejection goes on to the next ref. If all four reject,
     it returns `null`.
   - Export `noDefaultBaseMessage(): string`. Suggested wording: `no base to diff against: none of origin/main,
     origin/master, main or master resolves to a commit in this repository; fetch the base branch, or pass --base
     <branch>`.
   - Export `fallbackLine(ref: string): string` → `` `base: ${ref} (origin/main not found)` ``.
   - Nothing in the module fetches anything, and every ref it names is a constant.
2. **`packages/cli/src/main.ts`.**
   - In `HELP`, change the `--base` line to end with `Default: origin/main, else origin/master, main, master` (AC-11).
   - In `runCheck`, right after the `rev-parse --show-toplevel` call, replace `const base = values.base ?? "origin/main"`
     with the following. When `values.base !== undefined`, use it as today, with no probe. Otherwise
     `await findDefaultBase((args) => deps.git(args))`:
     - `null` → `throw new Error(noDefaultBaseMessage())`;
     - otherwise `base = found.ref` and `printedBase = found.printed`, and when `base !== "origin/main"` call
       `deps.stderr(`${fallbackLine(base)}\n`)`.
   - Pass `printedBase` as the third argument of `runRevisions(deps, base, printedBase)`.
   - Leave alone every later use of `values.base === undefined`: the config copy, and `named` in the base-is-HEAD
     text. A fallback base counts as no `--base`.
3. **`packages/cli/test/default-base.test.ts` (new; the build's own regression tests, not AC tests).**
   - With `fakeDeps(coverage)` and no `--base`: stderr has no line that starts with `base:`, the first base `rev-parse`
     call names `origin/main^{commit}`, and the list of git calls equals the one today's code makes.
   - With `--base develop` and a git fake that rejects `develop^{commit}`: no `origin/main`, `origin/master`, `main` or
     `master` probe is made, there is no `base:` line, and the exit is `2` with `could not diff against "develop"` when
     the diff fails (the Constraints' explicit-`--base` rule).
   - Unit-test `findDefaultBase` on a fake git: the order of the four refs, a rejection moves to the next, and the probe
     arguments end with `--end-of-options`, `<ref>^{commit}`.
   - Keep every line under 400 characters. Real git is not needed here.
4. **`scripts/npm-package.mjs` (new).** Write it as described in Approach part 2. Keep it Biome-clean, with every line
   under 400 characters, and give it a header comment (usage, what it writes, that it installs and runs nothing). It
   exits `0` on success, `1` for a missing or bad input file, and `2` for usage or a non-empty target.
5. **`packages/cli/npm-README.md` (new).** This is the README written for npm.
   - One paragraph on what pharn-ci is: a CLI and GitHub Action that checks whether AI coding agents can safely work in
     a repo.
   - A run of at most three lines with `npx pharn-ci`, for example
     `npx vitest run --coverage --coverage.reporter=lcov` then `npx pharn-ci check`.
   - The sentence "needs Node 24 or later".
   - That the CLI makes no network call of its own.
   - How to verify a copy: `npm audit signatures`.
   - Links, all absolute `https://`, to `https://github.com/pharn-dev/pharn-ci`, its `docs/cli.md`, `SECURITY.md` and
     `LICENSE` on GitHub (AC-5). No relative link, and no `pharn-dev/pharn-ci@v…` pin (the docs-contract test reads
     pins only in its own files, but keep the README free of them anyway).
6. **`docs/cli.md`.**
   - Restructure it so that the first section after `# CLI` is `## Run it on your repository`. That section's first
     code block has at most three lines: a coverage-writing command (`npx vitest run --coverage --coverage.reporter=lcov`)
     and `npx pharn-ci@<version> check …`.
   - The section says `<version>` must be a version published to npm (from the first release published to npm) and
     that the CLI needs Node 24 or later. It names no version number (SPEC, Assumptions).
   - Then `## Build from source`, with the existing `pnpm install && pnpm build` block, and then the usage block and the
     options list as they are.
   - Rewrite the `--base` bullet (AC-13):
     - the order `origin/main`, `origin/master`, `main`, `master`, asked only in the local repository, never fetched;
     - the stderr line `base: <ref> (origin/main not found)`;
     - exit `2` naming `--base <branch>` when none of the four resolves;
     - that an explicit `--base` never falls back;
     - that when the base taken is the commit `HEAD` is on (a local repository with no remote, `HEAD` on `main`), the
       run reports that there is no change to measure.
   - Delete the closing "The CLI is not published to npm yet; build it from source."
7. **`docs/RELEASING.md`.**
   - Replace the intro's "The CLI is not published to npm yet." with a sentence saying the release also publishes the
     CLI to npm as `pharn-ci`.
   - Add a section on the npm step (AC-14):
     - `Release npm pack` has no `id-token`. It installs, builds, stages with `node scripts/npm-package.mjs <dir>`, runs
       `npm pack`, checks the tarball's version and `node <dir>/index.js --version`, and uploads the tarball.
     - `Release npm publish` runs after `Release publish`, and not on a dry run. It is the only job with
       `id-token: write`, it runs in the environment `npm-publish`, and it does no checkout and no install.
     - It runs `npm publish <tarball> --provenance --access public --ignore-scripts`.
     - It is skipped when the version is already on npm.
   - Add an npm block to `## One-time setup`, in this order:
     1. Create the GitHub environment `npm-publish`, protected like `release`.
     2. After the first release run that carries the npm jobs has created the tag (its `Release npm publish`
        deployment is rejected, or fails, because the package does not exist on npm yet), check out the released tag,
        run `pnpm install --frozen-lockfile && pnpm build && node scripts/npm-package.mjs <dir>`, and run the first
        `npm publish --access public` of `pharn-ci` by hand from that directory. That version carries no provenance
        attestation.
     3. Add the Trusted Publisher on npmjs.com: repository `pharn-dev/pharn-ci`, workflow `release.yml`, environment
        `npm-publish`. Later releases publish themselves, and a re-run for the version published by hand skips it as
        already on npm.
   - Optionally add a step to `## Verify the release`: `npm view pharn-ci@X.Y.Z version`, and the provenance on the npm
     page.
8. **`SECURITY.md`.**
   - Under `## Security surface`, add a bullet for the npm package `pharn-ci` as the CLI's second distribution channel
     (AC-15). It says:
     - how to verify a copy: `npm audit signatures` after installing it, and the provenance attestation on its npm page,
       which links the release workflow run and the commit;
     - that the tarball holds only the bundle (`index.js`), `LICENSE`, `README.md` and a `package.json` with no install
       scripts (no scripts at all) and no dependencies;
     - that the version published by hand carries no provenance attestation;
     - that `npx` fetching the package from the npm registry is npm's request, not the CLI's. The CLI still makes no
       network call of its own.
9. **`docs/THREAT-MODEL.md`.**
   - Add row `G3` after `G2` (AC-16): the npm package `pharn-ci`, supply chain. The threats are a stolen npm token
     publishing a malicious version, and a tampered tarball. The mitigations:
     - Trusted Publishing (OIDC) from `release.yml`'s publish job in the environment `npm-publish`, so no npm token is
       stored;
     - the publish job checks out nothing, installs nothing and runs no package scripts (`--ignore-scripts`), and
       publishes the tarball the pack job built, with provenance;
     - the tarball holds only `index.js`, `LICENSE`, `README.md` and a `package.json` with no scripts and no
       dependencies, as `scripts/npm-package.mjs` stages it. Cite this increment's package test for what the package
       holds, and only for that.
   - The row's **Residual**: the tarball is built in a job with the dev dependencies installed (as residual 4 says for
     the Action bundle), and the first version is published by hand without provenance. Status: `Partly enforced`.
   - Append residual **50** to `## 3. Named residual risks`, citing `(G3)`. Append it rather than renumber, because
     tests read items by number, for example item 44.
10. **`docs/LIMITS.md`.** In `## 6. Distribution`, replace "The CLI is not published to npm yet …" with a bullet that
    names the npm package `pharn-ci` (`npx pharn-ci check`, from the first release published to npm) and says a
    version from before the first npm release is built from source (`pnpm install && pnpm build`) (AC-19).
11. **`README.md`.** Change the CLI mention (`The CLI (`pharn-ci check`) is in [CLI](docs/cli.md)…`) so that it holds
    `npx pharn-ci check` and says it works from the first release published to npm (AC-17).
12. **`CHANGELOG.md`.** Add two entries under the existing `## [Unreleased]` → `### Added`, with no new heading
    (AC-18). Each names CORE-418:
    - the CLI is published to npm as `pharn-ci`;
    - without `--base`, the CLI falls back to `origin/master`, `main` and `master` when `origin/main` is missing, prints
      `base: <ref> (origin/main not found)`, and exits `2` naming `--base <branch>` when none resolves.
13. **Checks before handing off.**
    - Run `pnpm vitest run packages/cli` and then `pnpm test`, the whole suite. Every existing CLI test without `--base`
      must stay green (rule 4).
    - Run `pnpm lint`.
    - Grep `README.md`, `SECURITY.md` and `docs/` for `not published to npm`, reading line breaks as spaces.
    - Confirm that `git status` shows no change under `packages/action/dist`.

## Files

- `packages/cli/src/defaultBase.ts` — new: the four default refs, `findDefaultBase(git)` (probe by `rev-parse --verify --quiet --end-of-options <ref>^{commit}`, first success wins, keeps its output), the `base:` line and the no-base message
- `packages/cli/src/main.ts` — `--base` help line; without `--base`, take the base from `findDefaultBase`, print the `base:` line when it is not `origin/main`, throw (exit 2) when none resolves, and pass the probe's output to `runRevisions` as `printedBase`
- `packages/cli/test/default-base.test.ts` — new, build-owned regression tests: unchanged git calls and no `base:` line when `origin/main` resolves, no probe and today's error for an explicit `--base`, the probe order and arguments
- `scripts/npm-package.mjs` — new: stages the npm package `pharn-ci` (`index.js`, `LICENSE`, `README.md`, generated `package.json`) into `<dir>`, reading the bundle from `packages/cli/dist/index.js` or `--bundle <path>`
- `packages/cli/npm-README.md` — new: the README written for npm, copied by the script as the package's `README.md`; absolute `https://` links only
- `docs/cli.md` — `Run it on your repository` first (npx, the npm version, Node 24), then the build from source; the `--base` default and fallback; the "not published to npm" sentence removed
- `docs/RELEASING.md` — the npm step of a release and the npm one-time setup (environment, first publish by hand at the tag, Trusted Publisher); intro sentence updated
- `SECURITY.md` — npm as the CLI's second distribution channel, how to verify a copy, what the tarball holds, no provenance for the version published by hand
- `docs/THREAT-MODEL.md` — row G3 (the npm package, `Partly enforced`) and residual 50 citing it
- `docs/LIMITS.md` — the Distribution bullet names the npm package `pharn-ci` and the build from source for earlier versions
- `README.md` — the CLI mention holds `npx pharn-ci check`, from the first release published to npm
- `CHANGELOG.md` — two `### Added` entries under Unreleased, each naming CORE-418

### Explicitly not touched

- `.github/workflows/release.yml` — the npm pack and publish jobs come in the second commit after this loop (SPEC, out of scope)
- `packages/cli/package.json` — stays `@pharn-ci/cli` and private; only read by the script
- `packages/node-io/src/revisions.ts` — reused as it is (`runRevisions` with `printedBase`)
- `packages/action/src/run.ts` — the Action's base resolution does not change
- `packages/action/dist/index.js` — no module the Action bundles changes, so no rebuild
- `packages/core/src/check.ts` — core and Report v2 do not change
- `schema/report.v2.json` — no new field or message code
- `scripts/bundle.mjs` — reused by the tests to build the CLI bundle into a temporary directory
- `AGENTS.md` — no statement in it becomes false (SPEC, Assumptions)
- `CLAUDE.md` — no new convention
- `.agents/skills/pharn-ci-install/SKILL.md` — pinned from its own repository (`skills-lock.json`); it and the other skill copies that say the CLI is not on npm are updated upstream after the first npm release

## Acceptance mapping

- AC-1 → `scripts/npm-package.mjs` copies the bundle byte for byte as `index.js` (the bundle starts with the shebang;
  the script refuses one that does not), copies `LICENSE` byte for byte, and writes exactly four files into an empty
  `<dir>`. The test builds the bundle with `scripts/bundle.mjs … --shebang` into a temporary directory and passes it
  with `--bundle`.
- AC-2 → the manifest in Approach part 2: the name, the version from `packages/cli/package.json`, the exact `bin`,
  `type`, `engines`, `license` and `repository`, `files` with exactly the three names, `homepage` and `bugs.url` as
  `https://` URLs, and the non-empty `keywords`.
- AC-3 → the manifest has no `scripts`, no `private` and no `*ependencies` key.
- AC-4 → `index.js` is the CLI bundle, so `check --help` prints `HELP` (which names `pharn-ci check`) and exits `0`.
  `--version` prints the root version that `scripts/bundle.mjs` compiles in, and
  `packages/core/test/ac-release-version.test.ts` holds it equal to `packages/cli/package.json`, which the manifest
  copies.
- AC-5 → `packages/cli/npm-README.md` holds `npx pharn-ci` and "Node 24 or later", and links only to absolute
  `https://` URLs, among them `https://github.com/pharn-dev/pharn-ci`.
- AC-6 → the bundle is read before anything is written. A missing one exits `1`, with stderr naming its absolute path
  and `pnpm build`, and no `package.json` is written.
- AC-7 → there is no remote, so `origin/main` and `origin/master` fail and the bare `main` resolves. The run prints
  `base: main (origin/main not found)`, and `runRevisions` gets the same commit `--base main` resolves, so the exit
  code and `diffCoverage` match. An explicit `--base main` prints no `base:` line.
- AC-8 → `origin/main` fails and `origin/master` is the second candidate. Its line is
  `base: origin/master (origin/main not found)`, and the resolution matches `--base origin/master`.
- AC-9 → only `master` resolves (the fourth candidate), so the line is `base: master (origin/main not found)` and the
  resolution matches `--base master`.
- AC-10 → all four probes fail, `runCheck` throws, and `main()` prints `pharn-ci: no base to diff against: none of
  origin/main, origin/master, main or master … pass --base <branch>` on stderr with nothing on stdout and exits `2`.
- AC-11 → the `--base` line of `HELP` ends with `Default: origin/main, else origin/master, main, master`.
- AC-12 → `docs/cli.md` opens with `## Run it on your repository`, whose code block of at most three lines holds the
  coverage command and `npx pharn-ci@<version> check`. The section names the npm-published version and Node 24 or
  later, and `## Build from source` follows it.
- AC-13 → the rewritten `--base` bullet of `docs/cli.md` (Step 6).
- AC-14 → the npm section and the npm one-time setup block of `docs/RELEASING.md` (Step 7), in the required order.
- AC-15 → the npm bullet of `SECURITY.md` (Step 8).
- AC-16 → row G3 (`Partly enforced`, with Trusted Publishing, no npm token, nothing installed, no package scripts, and
  the dev-dependency residual) and residual 50 citing `G3` (Step 9).
- AC-17 → the `README.md` CLI mention (Step 11).
- AC-18 → the two `### Added` entries naming CORE-418 (Step 12).
- AC-19 → the three "not published to npm" sentences are gone (`docs/cli.md`, `docs/RELEASING.md` wrapped over two
  lines, `docs/LIMITS.md`), and the LIMITS Distribution bullet names `pharn-ci` and the build from source for earlier
  versions.

## Risks & open questions

- **Existing CLI tests without `--base` (rule 4).** Every git fake read this run answers the base `rev-parse` without
  rejecting: `fakeDeps` and `ac-setup-expect-cli`/`exclude` return `/repo`, `config-git-fake` returns `BASE_OID`,
  `ac-stream-adapters`/`ac-report-v2-cli`/`ac-coverage-globs-walk` return a SHA, and several reject only
  `HEAD^{commit}`. So when `origin/main` is probed first, they keep today's calls and output. The real-git CLI tests
  pass `--base`. If a fake that is not read here rejects `origin/main^{commit}` and expects today's `could not diff`
  error, the probe will now exit `2` earlier with the new message. The full `pnpm test` in Step 13 is the check. Fix
  the implementation, never the test.
- **Probe "success" means the call succeeded, not that the output is valid.** This keeps today's behaviour under fakes.
  Real git with `--verify --quiet` prints an object id on success, and `runRevisions` still validates it.
- **The first release with the npm jobs.** Its `Release npm publish` cannot succeed: the package does not exist and no
  Trusted Publisher is set up yet. `docs/RELEASING.md` has to say this. The plan's wording is that the reviewer
  rejects that deployment, or lets it fail. The job runs after `Release publish`, so the tag and the draft already
  exist. The second commit's workflow text has to match this.
- **The docs describe jobs that are not in the tree when the loop ends** (SPEC, Assumptions). The second commit lands
  them on the same branch before the PR. The G3 row stays `Partly enforced` and cites only this increment's package
  test.
- **`npx` fetches from the npm registry.** That is npm's request, not the CLI's. AGENTS.md rule 5 ("The CLI makes
  none") stays true, and SECURITY.md says so in a sentence.
- **Test cost.** The package tests build the CLI bundle (esbuild, with TypeScript inlined) into a temporary directory.
  They need an explicit hook and test timeout (for example 120 s), not vitest's default of 5000 ms (SPEC,
  Constraints). They write nothing into the repository: `packages/cli` has no `pharnBundle` field, so `bundle.mjs`
  copies no `typescript.js` beside the bundle.
- **A tag named `main` or `master`** is taken by the fallback just as `--base main` would take it. This is a stated
  consequence of asking bare names, not a check.
