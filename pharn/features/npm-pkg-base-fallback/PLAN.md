---
spec_id: npm-pkg-base-fallback
spec_content_hash: b3110811f6a3cad812700917418afcd29e991ee2ce95601c5e46a4c18d0a3853
applied_lessons: none
---

## Approach

ADVISORY: this is model work. Only the frontmatter and the shape of `## Files` are floor-checked.

**Re-plan, round 3.** This plan revises `PLAN.r2.md`. It addresses the two findings that `grill-triage.r2.json` marked
`replan`:

- **G2-1, row G3 claimed more than the setup delivers.** Both ways the triage names are taken. Step 8 adds a fourth
  owner step to the npm one-time setup, after the Trusted Publisher: set the package's publishing access to require
  two-factor authentication and disallow tokens. Step 10 narrows row G3's token threat to an npm token stored in CI,
  which is what Trusted Publishing removes. The row's Residual now says that the owner's npm account can still publish
  by hand, and that the setting of step 4 is an owner setting on npmjs.com that nothing in this repository enforces or
  checks. Residual 50 says the same.
- **G2-3, the default bundle path was never run.** Step 5 adds a seventh case to the build-owned script test. It runs
  the script without `--bundle` and accepts either of the two outcomes the git-ignored dist allows. The script's
  shebang refusal now also names `pnpm build`, so both exit-`1` paths read the same in that case.

Everything else is as in round 2. G2-2 was triaged `proceed` and leaves the plan unchanged. The round-1 changes (G1-1,
the npm-name window; G1-3, the script's refusals) stay.

The SPEC (CORE-418) has two independent parts and one set of docs. All three are planned against the live tree at
`053e136f`, read this run. These reads were repeated this run:

- `const base = values.base ?? "origin/main"` at `packages/cli/src/main.ts:291`, the `--base` help line at `:112`, and
  `could not diff against "${base}"` at `:304`;
- rows G1 and G2 in section 2 of `docs/THREAT-MODEL.md`, and residual 49 as the last item of section 3;
- the three "not published to npm" sentences, in `docs/cli.md:71`, `docs/RELEASING.md:5-6` and `docs/LIMITS.md:2792`;
- the `## ` headings of `docs/RELEASING.md` (`## Verify the release` at `:151`, `## One-time setup` at `:172`);
- `packages/cli/package.json` (`@pharn-ci/cli`, `0.12.0`, private, and a `build` script that runs
  `scripts/bundle.mjs … dist/index.js --shebang`);
- `packages/cli/dist/index.js` exists in this worktree (a local build). It is git-ignored, so CI runs the tests with no
  dist, which is why Step 5's new case accepts two outcomes.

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

1. Parse the arguments with `node:util` `parseArgs` (`strict: true`, `allowPositionals: true`). It takes exactly one
   positional `<dir>` and an optional `--bundle <path>`. No positional, more than one, or an unknown option exits `2`
   with a usage line on stderr, before anything is read or written.
2. Read the bundle. The default is `packages/cli/dist/index.js`, resolved from the script's own location
   (`fileURLToPath(new URL("../packages/cli/dist/index.js", import.meta.url))`), not from the cwd. `--bundle` is
   resolved against the cwd. If the bundle is missing or unreadable, the script exits `1` and stderr names the absolute
   path and the fix `pnpm build` (AC-6). It also refuses, with exit `1`, a bundle whose first line is not
   `#!/usr/bin/env node`. **Round 3 (G2-3):** that message names the absolute path and the fix `pnpm build` too, so
   every exit-`1` refusal about the bundle reads the same.
3. Read the root `LICENSE`, the tracked npm README `packages/cli/npm-README.md`, and the `version` and `description`
   of `packages/cli/package.json`. The script does not check the version's format (round 2, G1-3). No test could
   reach that refusal without writing into the repository, and the format is already held elsewhere:
   `ac-release-version.test.ts` holds the cli version equal to `VERSION`, and the release job's
   `node <dir>/index.js --version` check (SPEC, Assumptions) compares it with the bundle. The script copies the value
   as it reads it. A failure to read or parse one of these three tracked files exits `1` with the path named. That
   path is not tested, because a test would have to remove a tracked file.
4. Create `<dir>` recursively. If it already holds anything, the script refuses with exit `2` and writes nothing, so no
   stale file can end up beside the package.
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

The text also states the npm-name window (G1-1). This branch's docs tell readers to run `npx pharn-ci`, but the owner
claims the unscoped name only by the hand publish of the one-time setup, at a tag a later release run creates. Until
then anyone could publish `pharn-ci` first, and a reader who follows the docs would run that code. Closing the window
is the owner's step, and the publish is out of scope (SPEC, Scope). So the docs name the window, and they say the
release carrying the npm jobs should follow the merge directly.

**Round 3 (G2-1): what Trusted Publishing does and does not stop.** Trusted Publishing means `release.yml` keeps no npm
token. It does not stop npm from accepting a token publish for the package: the owner publishes the first version by
hand from an npm account, and npm keeps accepting token publishes after a Trusted Publisher is added unless the
package's publishing access is changed. So the docs claim only what the setup does. The threat that Trusted Publishing
answers is an npm token stored in CI. A fourth setup step closes token publishing, and it is an owner setting on
npmjs.com that nothing in this repository enforces or checks. What remains, the owner's npm account itself, is a stated
residual.

## Applied lessons

- none: `check-lessons-index.mjs --verdict` printed `NO_CANON` this run. This project has no promoted memory-bank
  lessons, so there was nothing to apply.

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
   exits `0` on success, `1` for a missing or bad input file (the bundle, its shebang, or a tracked input), and `2` for
   usage or a non-empty target. Both bundle refusals (missing or unreadable, and no shebang) name the bundle's absolute
   path and `pnpm build` (round 3).
5. **`packages/cli/test/npm-package-script.test.ts` (new; round 2, G1-3, and round 3, G2-3; build-owned regression
   tests, not AC tests).** It drives the script's refusals and its default bundle path. It never builds the real
   bundle: the script does not run the bundle, so a temporary file holding `#!/usr/bin/env node\n` stands in for a
   valid one. Each case spawns `node scripts/npm-package.mjs …` with `process.execPath` from the repository root, with
   an explicit test timeout (for example 60 s, not vitest's 5000 ms default; SPEC, Constraints). All paths it writes
   are under one `mkdtemp` directory, removed in `afterAll`, so nothing is written into the repository.
   - **A non-empty target.** `<dir>` holds one file, `stale.txt`, and a valid stand-in bundle is passed with `--bundle`.
     Expect exit `2`, stderr naming `<dir>`, and the sorted entries of `<dir>` still exactly `["stale.txt"]`, with
     `stale.txt`'s bytes unchanged.
   - **A bundle without the shebang.** `--bundle` names a temporary file holding `console.log(1)\n`, and `<dir>` is an
     empty directory. Expect exit `1`, stderr naming the bundle's path and `pnpm build`, and `<dir>` still empty.
   - **No positional.** Run with only `--bundle <stand-in>`. Expect exit `2` and a stderr line starting with `usage:`.
     There is no target to inspect.
   - **Two positionals.** Pass two empty temporary directories and `--bundle <stand-in>`. Expect exit `2`, a `usage:`
     line, and both directories still empty.
   - **An unknown option.** Pass `--bogus` with an empty `<dir>`. Expect exit `2`, a `usage:` line, and `<dir>` still
     empty.
   - **A target that does not exist yet.** As a positive control, so that the refusals are not the script's only
     outcome, name a path under the temporary directory that does not exist, with a valid stand-in. Expect exit `0` and
     the four files in it. This needs no real bundle, because the script only copies the bytes.
   - **Round 3 (G2-3): the default bundle path.** Run the script from the repository root with only one positional, a
     path under the test's `mkdtemp` directory that does not exist yet, and no `--bundle`. This is the form the SPEC,
     the hand publish and the release pack job use. The dist is git-ignored, and CI runs the tests before
     `pnpm build`, so accept exactly one of two outcomes:
     - exit `0`, and the sorted entries of `<dir>` are exactly `LICENSE`, `README.md`, `index.js` and `package.json`
       (a built dist was found where the script looks for it); or
     - exit `1`, stderr holds the absolute path of `packages/cli/dist/index.js` under the repository root and
       `pnpm build`, and `<dir>` holds no `package.json`.

     Any other exit code fails the case, and so does an exit-`1` stderr that names some other path. Compute the
     expected path from the test file's own location (`fileURLToPath(new URL("../../../packages/cli/dist/index.js",
     import.meta.url))`) and pass it through `realpathSync` of the repository root, because Node resolves the spawned
     script's `import.meta.url` through symlinks. A wrong resolution from the script's location then fails in both
     outcomes: with no dist, the stderr names another path; with a dist, the script would read some other file, which
     fails as missing (exit `1` with the wrong path) unless that file exists. The case writes only under the
     `mkdtemp` directory and never builds, deletes or touches `packages/cli/dist`.
   - The cli-version format refusal is not tested because it is dropped (Approach part 2, step 3). A failure to read a
     tracked input (`LICENSE`, `packages/cli/npm-README.md`, `packages/cli/package.json`) is not tested: it would mean
     removing a tracked file, and the script must exit `1` naming the path there. Write this bound as a comment at the
     top of the test file.
   - Keep every line under 400 characters.
6. **`packages/cli/npm-README.md` (new).** This is the README written for npm.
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
7. **`docs/cli.md`.**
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
8. **`docs/RELEASING.md`.**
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
     4. **Round 3 (G2-1).** In the package's settings on npmjs.com, set its publishing access to require two-factor
        authentication and disallow tokens. From then on no npm token, the owner's included, can publish a version,
        and the Trusted Publisher of step 3 still can. Say that this is a setting on npmjs.com that nothing in this
        repository enforces or checks, and that it does not stop a publish from the owner's own npm account with its
        second factor (`docs/THREAT-MODEL.md` row G3).

     Step 4 comes after the Trusted Publisher, so the order AC-14 reads (the environment, then the hand publish, then
     the Trusted Publisher) is unchanged. Step 4 names no environment, no workflow and no `npm publish` command.
   - **Round 2 (G1-1): name the window in the npm block.** Put a short paragraph directly **after** the numbered steps.
     Do not put it before them, so the AC-14 order is the first time each is named. It says:
     - the unscoped name `pharn-ci` is not held by this project until step 2's hand publish;
     - the docs on `main` already tell readers to run `npx pharn-ci` from the merge of the npm change, so until then
       anyone who publishes `pharn-ci` first would have their code run by readers who follow them;
     - cut the release that carries the npm jobs, and do step 2, directly after that merge, and do not leave a release
       gap between them;
     - the window is a stated residual of `docs/THREAT-MODEL.md` row G3.

     The paragraph names no environment, workflow or publish command, so it cannot change the order AC-14 reads.
   - None of the new text may hold the phrase AC-19 searches for (`not published to npm`), with line breaks read as
     spaces. Write "is not held by this project" or "does not exist on npm yet" instead.
   - Optionally add a step to `## Verify the release`: `npm view pharn-ci@X.Y.Z version`, and the provenance on the npm
     page.
9. **`SECURITY.md`.**
   - Under `## Security surface`, add a bullet for the npm package `pharn-ci` as the CLI's second distribution channel
     (AC-15). It says:
     - how to verify a copy: `npm audit signatures` after installing it, and the provenance attestation on its npm page,
       which links the release workflow run and the commit;
     - that the tarball holds only the bundle (`index.js`), `LICENSE`, `README.md` and a `package.json` with no install
       scripts (no scripts at all) and no dependencies;
     - that the version published by hand carries no provenance attestation;
     - that `npx` fetching the package from the npm registry is npm's request, not the CLI's. The CLI still makes no
       network call of its own.
   - **Round 3 (G2-1).** The bullet claims no more than row G3: it may say that the release workflow keeps no npm
     token, and it does not say that no token can publish the package.
10. **`docs/THREAT-MODEL.md`.**
    - Add row `G3` after `G2` (AC-16): the npm package `pharn-ci`, supply chain. The threats are:
      - **(round 3, G2-1)** an npm token stored in CI leaking and publishing a malicious version;
      - a tampered tarball;
      - **(round 2, G1-1)** someone else publishing the unscoped name `pharn-ci` before this project claims it.
    - The mitigations:
      - Trusted Publishing (OIDC) from `release.yml`'s publish job in the environment `npm-publish`, so no npm token is
        stored;
      - the publish job checks out nothing, installs nothing and runs no package scripts (`--ignore-scripts`), and
        publishes the tarball the pack job built, with provenance;
      - the tarball holds only `index.js`, `LICENSE`, `README.md` and a `package.json` with no scripts and no
        dependencies, as `scripts/npm-package.mjs` stages it. Cite this increment's package test for what the package
        holds, and only for that;
      - **(round 3, G2-1)** the package's publishing access set to require two-factor authentication and disallow
        tokens (`docs/RELEASING.md`, One-time setup, step 4). Name it as an owner setting on npmjs.com that nothing in
        this repository enforces or checks.
    - The row's **Residual** has four parts:
      - the tarball is built in a job with the dev dependencies installed (as residual 4 says for the Action bundle);
      - the first version is published by hand without provenance;
      - **(round 3, G2-1)** the owner's npm account can still publish a version by hand, with its second factor, and an
        npm token can publish until setup step 4 is done or if that setting is changed later. Neither shows in this
        repository;
      - **(round 2, G1-1)** the name is unclaimed from the merge of the docs that say `npx pharn-ci` until the owner's
        first hand publish (`docs/RELEASING.md`, One-time setup). In that window a package someone else publishes
        under the name would run for readers who follow the docs. Nothing in this repository enforces the order: it
        rests on the owner releasing directly after the merge.
    - Status: `Partly enforced`.
    - Append residual **50** to `## 3. Named residual risks`, citing `(G3)`. Append it rather than renumber, because
      tests read items by number, for example item 44. Residual 50 states, in this order, the dev-dependency build, the
      hand-published first version, the owner's npm account and the token setting (round 3), and the name window.
    - None of the new text may hold the phrase `not published to npm` (AC-19).
11. **`docs/LIMITS.md`.** In `## 6. Distribution`, replace "The CLI is not published to npm yet …" with a bullet that
    names the npm package `pharn-ci` (`npx pharn-ci check`, from the first release published to npm) and says a
    version from before the first npm release is built from source (`pnpm install && pnpm build`) (AC-19).
12. **`README.md`.** Change the CLI mention (`The CLI (`pharn-ci check`) is in [CLI](docs/cli.md)…`) so that it holds
    `npx pharn-ci check` and says it works from the first release published to npm (AC-17).
13. **`CHANGELOG.md`.** Add two entries under the existing `## [Unreleased]` → `### Added`, with no new heading
    (AC-18). Each names CORE-418:
    - the CLI is published to npm as `pharn-ci`;
    - without `--base`, the CLI falls back to `origin/master`, `main` and `master` when `origin/main` is missing, prints
      `base: <ref> (origin/main not found)`, and exits `2` naming `--base <branch>` when none resolves.
14. **Checks before handing off.**
    - Run `pnpm vitest run packages/cli` and then `pnpm test`, the whole suite. Every existing CLI test without `--base`
      must stay green (rule 4).
    - Run `pnpm lint`.
    - Grep `README.md`, `SECURITY.md` and `docs/` for `not published to npm`, reading line breaks as spaces.
    - Confirm that `git status` shows no change under `packages/action/dist`, and no file left behind by the script
      tests.

## Files

- `packages/cli/src/defaultBase.ts` — new: the four default refs, `findDefaultBase(git)` (probe by `rev-parse --verify --quiet --end-of-options <ref>^{commit}`, first success wins, keeps its output), the `base:` line and the no-base message
- `packages/cli/src/main.ts` — `--base` help line; without `--base`, take the base from `findDefaultBase`, print the `base:` line when it is not `origin/main`, throw (exit 2) when none resolves, and pass the probe's output to `runRevisions` as `printedBase`
- `packages/cli/test/default-base.test.ts` — new, build-owned regression tests: unchanged git calls and no `base:` line when `origin/main` resolves, no probe and today's error for an explicit `--base`, the probe order and arguments
- `scripts/npm-package.mjs` — new: stages the npm package `pharn-ci` (`index.js`, `LICENSE`, `README.md`, generated `package.json`) into `<dir>`, reading the bundle from `packages/cli/dist/index.js` (resolved from the script's location) or `--bundle <path>`; both bundle refusals name the absolute path and `pnpm build` (round 3)
- `packages/cli/test/npm-package-script.test.ts` — new, build-owned regression tests: the script's refusals (a non-empty target, a bundle without the shebang, no positional, two positionals, an unknown option), one positive control into a new directory, and (round 3, G2-3) one run without `--bundle` that accepts exit 0 with the four files or exit 1 naming `<repo>/packages/cli/dist/index.js` and `pnpm build`
- `packages/cli/npm-README.md` — new: the README written for npm, copied by the script as the package's `README.md`; absolute `https://` links only
- `docs/cli.md` — `Run it on your repository` first (npx, the npm version, Node 24), then the build from source; the `--base` default and fallback; the "not published to npm" sentence removed
- `docs/RELEASING.md` — the npm step of a release and the npm one-time setup (environment, first publish by hand at the tag, Trusted Publisher, then (round 3) publishing access set to require two-factor authentication and disallow tokens), followed by the npm-name window paragraph; intro sentence updated
- `SECURITY.md` — npm as the CLI's second distribution channel, how to verify a copy, what the tarball holds, no provenance for the version published by hand; no claim that no token can publish
- `docs/THREAT-MODEL.md` — row G3 (the npm package, `Partly enforced`; the token threat narrowed to a token stored in CI, the publishing-access setting as an unenforced owner setting, the owner's account and the name window in its Residual) and residual 50 citing it
- `docs/LIMITS.md` — the Distribution bullet names the npm package `pharn-ci` and the build from source for earlier versions
- `README.md` — the CLI mention holds `npx pharn-ci check`, from the first release published to npm
- `CHANGELOG.md` — two `### Added` entries under Unreleased, each naming CORE-418

### Explicitly not touched

- `.github/workflows/release.yml` — the npm pack and publish jobs come in the second commit after this loop (SPEC, out of scope)
- `packages/cli/package.json` — stays `@pharn-ci/cli` and private; only read by the script
- `packages/cli/dist/index.js` — git-ignored build output; the round-3 test case only reads it if it exists, never builds, writes or deletes it
- `packages/node-io/src/revisions.ts` — reused as it is (`runRevisions` with `printedBase`)
- `packages/action/src/run.ts` — the Action's base resolution does not change
- `packages/action/dist/index.js` — no module the Action bundles changes, so no rebuild
- `packages/core/src/check.ts` — core and Report v2 do not change
- `schema/report.v2.json` — no new field or message code
- `scripts/bundle.mjs` — reused by the AC tests to build the CLI bundle into a temporary directory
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
  and `pnpm build`, and no `package.json` is written. The round-3 case of Step 5 runs the same refusal on the default
  path when no dist exists.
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
- AC-13 → the rewritten `--base` bullet of `docs/cli.md` (Step 7).
- AC-14 → the npm section and the npm one-time setup block of `docs/RELEASING.md` (Step 8), in the required order.
  The round-3 step 4 comes after the Trusted Publisher and the round-2 window paragraph after the steps; neither names
  the environment, the workflow or a publish command, so the order is unchanged.
- AC-15 → the npm bullet of `SECURITY.md` (Step 9).
- AC-16 → row G3 (`Partly enforced`, with Trusted Publishing, no npm token stored, nothing installed, no package
  scripts, and the dev-dependency residual) and residual 50 citing `G3` (Step 10). The round-3 narrowing changes the
  threat's wording and adds a mitigation and a Residual part; the parts AC-16 requires stay in place.
- AC-17 → the `README.md` CLI mention (Step 12).
- AC-18 → the two `### Added` entries naming CORE-418 (Step 13).
- AC-19 → the three "not published to npm" sentences are gone (`docs/cli.md`, `docs/RELEASING.md` wrapped over two
  lines, `docs/LIMITS.md`), no new text holds the phrase, and the LIMITS Distribution bullet names `pharn-ci` and the
  build from source for earlier versions.

## Risks & open questions

- **The npm-name window (G1-1): an owner decision outside this increment.** From the merge of this branch until the
  owner's first hand publish, the docs point at an unscoped npm name this project does not hold. The plan names the
  window in `docs/RELEASING.md` and in row G3 and residual 50, but naming it does not close it. Closing it means
  claiming `pharn-ci` on npm **before** the merge, for example with a hand publish of a version built from source.
  That is a publish, which the SPEC puts out of scope, and the SPEC fixes the setup order (AC-14: the hand publish is
  at the released tag). So it is the owner's choice, to make before the pull request merges. If the owner claims the
  name first, the window paragraph and that part of the G3 residual can be dropped in the same pull request.
- **The npm publishing-access setting (G2-1) was not checked against npm this run.** No network call was made. The
  plan relies on npm offering, per package, a publishing access that requires two-factor authentication and disallows
  tokens, and on Trusted Publishing still working under it. The build should word step 4 by what it does ("require
  two-factor authentication and disallow tokens") and not quote a menu path it cannot confirm. If the owner finds npm
  names the setting differently, the step's wording changes and the row's claim stays the same: the setting is the
  owner's and nothing in this repository enforces it.
- **The default-path case (G2-3) has two outcomes by design.** Locally a built `packages/cli/dist/index.js` usually
  exists (it does in this worktree), so the case takes the exit-`0` branch; in CI, which runs the tests before
  `pnpm build`, it takes the exit-`1` branch. A stale local dist still passes the exit-`0` branch, because the script
  only copies bytes; that is correct, since the case tests the path resolution, not the bundle. If the dist exists but
  lacks the shebang (built some other way), the round-3 message makes that an exit `1` naming the same path and
  `pnpm build`, so the case still passes and the reader is told to rebuild.
- **Existing CLI tests without `--base` (rule 4).** Every git fake read this run answers the base `rev-parse` without
  rejecting: `fakeDeps` and `ac-setup-expect-cli`/`exclude` return `/repo`, `config-git-fake` returns `BASE_OID`,
  `ac-stream-adapters`/`ac-report-v2-cli`/`ac-coverage-globs-walk` return a SHA, and several reject only
  `HEAD^{commit}`. So when `origin/main` is probed first, they keep today's calls and output. The real-git CLI tests
  pass `--base`. If a fake that is not read here rejects `origin/main^{commit}` and expects today's `could not diff`
  error, the probe will now exit `2` earlier with the new message. The full `pnpm test` in Step 14 is the check. Fix
  the implementation, never the test.
- **Probe "success" means the call succeeded, not that the output is valid.** This keeps today's behaviour under fakes.
  Real git with `--verify --quiet` prints an object id on success, and `runRevisions` still validates it.
- **The script's untested paths (G1-3, stated bound).** The refusals reachable through the script's arguments, and
  (round 3) the default bundle path, are tested in Step 5. A failure to read a tracked input is not, and the dropped
  version-format check moves that guard to `ac-release-version.test.ts` (equality with `VERSION`) and the release
  job's `--version` check. vitest counts coverage only for `packages/*/src`, so no coverage number reports on
  `scripts/`.
- **The first release with the npm jobs.** Its `Release npm publish` cannot succeed: the package does not exist and no
  Trusted Publisher is set up yet. `docs/RELEASING.md` has to say this. The plan's wording is that the reviewer
  rejects that deployment, or lets it fail. The job runs after `Release publish`, so the tag and the draft already
  exist. The second commit's workflow text has to match this.
- **The docs describe jobs that are not in the tree when the loop ends** (SPEC, Assumptions). The second commit lands
  them on the same branch before the PR. The G3 row stays `Partly enforced` and cites only this increment's package
  test.
- **`npx` fetches from the npm registry.** That is npm's request, not the CLI's. AGENTS.md rule 5 ("The CLI makes
  none") stays true, and SECURITY.md says so in a sentence.
- **Test cost.** The AC package tests build the CLI bundle (esbuild, with TypeScript inlined) into a temporary
  directory. They need an explicit hook and test timeout (for example 120 s), not vitest's default of 5000 ms (SPEC,
  Constraints). They write nothing into the repository: `packages/cli` has no `pharnBundle` field, so `bundle.mjs`
  copies no `typescript.js` beside the bundle. The Step 5 regression tests use a stand-in bundle or the existing dist,
  and build nothing.
- **A tag named `main` or `master`** is taken by the fallback just as `--base main` would take it. This is a stated
  consequence of asking bare names, not a check.
