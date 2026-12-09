---
spec_id: npm-pkg-base-fallback
state: Approved
spec_content_hash: b3110811f6a3cad812700917418afcd29e991ee2ce95601c5e46a4c18d0a3853
approved_by: model
spec_template: pharn-default@sha256:0ac964d307ef33dc333d1eae764877b6ea5ae4006fe3fcad4dc54ed58a0478a4
---

## Intent

CORE-418 (N3, part of the epic CORE-402). Two things stop a team from trying the pharn-ci CLI on its own repository
today.

First, the CLI is not on npm. The only way to run it is to clone this repository, install its workspace and build it,
so `npx pharn-ci check` does not work. The owner wants the CLI published to npm under the unscoped name `pharn-ci`, as
a package that holds the CLI bundle and nothing that runs at install, so one `npx` line runs the check.

Second, without `--base` the CLI compares against `origin/main` and stops with a git error when that ref is missing.
A repository whose default branch is `master`, or a local repository with no remote, fails on its first run. The CLI
should take the base such a repository has, say which one it took, and name the fix when it finds none.

The decisions are final. The orchestrating session took them as the owner's delegate (`/tmp/pharn-n3/N3-418.md`, items
1 to 9, under `/tmp/pharn-n3/BRIEF.md`).

## Scope

**In scope:**

- A staging script, `node scripts/npm-package.mjs <dir>`, that writes the publishable package `pharn-ci` into the
  directory it is given: the CLI bundle as `index.js`, the repository's `LICENSE`, a short `README.md` written for
  npm, and a generated `package.json`.
- The CLI's default base when `--base` is not given: the first of `origin/main`, `origin/master`, `main` and `master`
  that resolves to a commit in the local repository; one stderr line when the base taken is not `origin/main`; exit
  `2` with the fix named when none resolves.
- The `--help` text for `--base`.
- Docs: `docs/cli.md` (the npm run first, then the build from source; the `--base` default), `docs/RELEASING.md` (the
  npm step of a release and the owner's one-time setup), `SECURITY.md` and `docs/THREAT-MODEL.md` (npm as a second
  distribution channel and how to verify a copy), one line in `README.md`, two entries in `CHANGELOG.md`, and the
  sentences in `docs/` that say the CLI is not published to npm (`docs/cli.md`, `docs/RELEASING.md`,
  `docs/LIMITS.md`).

**Out of scope (non-goals):**

- Anything under `.github/workflows`. The release workflow's npm pack and publish jobs (item 10 of the decisions) are
  added after this loop, as a second commit on the same branch, with their own test.
- The publish itself. The first `npm publish`, the GitHub environment `npm-publish` and the Trusted Publisher on
  npmjs.com are the owner's one-time steps. This increment documents them and performs none of them.
- Publishing or renaming a workspace package: `packages/cli` stays `@pharn-ci/cli` and private.
- A fetch, or any other network call, to find a base.
- A config key that sets the base.
- The Action's base resolution.
- A version bump or a release.
- Edits to `AGENTS.md` and `CLAUDE.md`, and to the skill copies under `.agents/skills/`, which are pinned from their
  own repository (`skills-lock.json`) and say the CLI is not on npm; they are updated there after the first npm
  release.

## Acceptance Criteria

- **AC-1** Given a CLI bundle built from the current sources and an empty target directory When
  `node scripts/npm-package.mjs <dir>` is run for that bundle Then it exits `0` and the directory holds exactly four
  files, `package.json`, `index.js`, `LICENSE` and `README.md`, where `index.js` is byte-identical to the bundle and
  its first line is `#!/usr/bin/env node`, and `LICENSE` is byte-identical to the repository's `LICENSE`
  - verify: integration
- **AC-2** Given a package staged by `node scripts/npm-package.mjs <dir>` When its `package.json` is read Then `name`
  is `pharn-ci`, `version` equals the `version` of `packages/cli/package.json`, `bin` is exactly
  `{ "pharn-ci": "index.js" }`, `type` is `module`, `engines.node` is `>=24`, `license` is `Apache-2.0`, `repository`
  is exactly `{ "type": "git", "url": "git+https://github.com/pharn-dev/pharn-ci.git" }`, `files` lists exactly
  `index.js`, `LICENSE` and `README.md`, `homepage` and `bugs` each hold an `https://` URL, and `keywords` is a list
  that is not empty
  - verify: integration
- **AC-3** Given a package staged by `node scripts/npm-package.mjs <dir>` When its `package.json` is read Then it
  has no `scripts` key, no `private` key, and no key whose name ends in `ependencies` (`dependencies`,
  `devDependencies`, `peerDependencies`, `optionalDependencies`, `bundleDependencies`)
  - verify: integration
- **AC-4** Given a package staged by `node scripts/npm-package.mjs <dir>` When `node <dir>/index.js check --help` and
  `node <dir>/index.js --version` are run Then both exit `0`, the first prints the usage text that names
  `pharn-ci check`, and the second prints the `version` of the staged `package.json`
  - verify: integration
- **AC-5** Given a package staged by `node scripts/npm-package.mjs <dir>` When its `README.md` is read Then it holds
  the command `npx pharn-ci`, says the CLI needs Node 24 or later, every link in it is an absolute `https://` URL, and
  at least one link points under `https://github.com/pharn-dev/pharn-ci`
  - verify: integration
- **AC-6** Given no CLI bundle at the path the script reads the bundle from When `node scripts/npm-package.mjs <dir>`
  is run Then it exits with a code other than `0`, stderr names the missing bundle's path and the fix `pnpm build`,
  and `<dir>` holds no `package.json`
  - verify: integration
- **AC-7** Given a git repository with no remote and no `.pharn/ci.yml`, local branches `main` and `master` on
  different commits, and `HEAD` on a third branch with one more commit than `main` When `pharn-ci check --format json`
  is run without `--base` Then exactly one stderr line starts with `base:` and it is
  `base: main (origin/main not found)`, and the exit code and the report's `diffCoverage` equal those of the same
  command run with `--base main`, whose stderr has no line that starts with `base:`
  - verify: integration
- **AC-8** Given a git repository with no `.pharn/ci.yml` in which `origin/main` does not resolve, `origin/master`
  and a local branch `main` resolve to different commits, and `HEAD` has one more commit than `origin/master` When
  `pharn-ci check --format json` is run without `--base` Then exactly one stderr line starts with `base:` and it is
  `base: origin/master (origin/main not found)`, and the exit code and the report's `diffCoverage` equal those of the
  same command run with `--base origin/master`
  - verify: integration
- **AC-9** Given a git repository with no `.pharn/ci.yml` in which, of `origin/main`, `origin/master`, `main` and
  `master`, only the local branch `master` resolves, and `HEAD` is on another branch with one more commit When
  `pharn-ci check --format json` is run without `--base` Then exactly one stderr line starts with `base:` and it is
  `base: master (origin/main not found)`, and the exit code and the report's `diffCoverage` equal those of the same
  command run with `--base master`
  - verify: integration
- **AC-10** Given a git repository in which none of `origin/main`, `origin/master`, `main` and `master` resolves When
  `pharn-ci check` is run without `--base` Then the exit code is `2`, stdout is empty, and stderr holds the text
  `pass --base <branch>` and names `origin/main`, `origin/master`, `main` and `master` as the refs it tried
  - verify: integration
- **AC-11** Given the CLI When `pharn-ci --help` is run Then the `--base` line of the usage text ends with
  `Default: origin/main, else origin/master, main, master`
  - verify: unit
- **AC-12** Given `docs/cli.md` When it is read Then the first section after the title is headed
  `Run it on your repository`; that section's first code block has at most three lines and holds a command that
  writes a coverage report and the command `npx pharn-ci@<version> check`; the section says the version must be one
  published to npm and that the CLI needs Node 24 or later; and the build from source
  (`pnpm install && pnpm build`) comes after that section
  - verify: unit
- **AC-13** Given `docs/cli.md` When its `--base` entry is read Then it names the order `origin/main`,
  `origin/master`, `main`, `master`, the stderr line `base: <ref> (origin/main not found)` and the exit code `2` when
  none of the four resolves, and says that when the base taken is the commit `HEAD` is on the run reports that there
  is no change to measure
  - verify: unit
- **AC-14** Given `docs/RELEASING.md` When it is read Then it describes the npm step of a release (the tarball is
  packed in a job without `id-token`; the publish job holds `id-token: write` and the environment `npm-publish`; the
  publish runs with `--provenance --access public --ignore-scripts`; it is skipped when the version is already on
  npm), and its one-time setup lists, in this order, creating the GitHub environment `npm-publish`, the first
  `npm publish` of `pharn-ci` by hand from the directory `scripts/npm-package.mjs` stages at the released tag, and
  adding the Trusted Publisher on npmjs.com for the repository `pharn-dev/pharn-ci`, the workflow `release.yml` and
  the environment `npm-publish`
  - verify: unit
- **AC-15** Given `SECURITY.md` When it is read Then it names npm as a second distribution channel of the CLI, says
  how to verify a copy (`npm audit signatures`, and the provenance attestation on the npm page, which links the
  release workflow run and the commit), says the tarball holds only the bundle, `LICENSE`, `README.md` and a
  `package.json` with no install scripts, and says the version published by hand carries no provenance attestation
  - verify: unit
- **AC-16** Given `docs/THREAT-MODEL.md` When it is read Then the table of surfaces, threats and mitigations has a row
  for the npm package that says Trusted Publishing is used so no npm token is stored, that the publish job installs
  nothing and runs no package scripts, and, as a residual, that the tarball is built in a job with the dev
  dependencies installed; the row's status is `Partly enforced`; and the numbered list of named residual risks has an
  entry that cites that row's id
  - verify: unit
- **AC-17** Given `README.md` When it is read Then its mention of the CLI holds the command `npx pharn-ci check` and
  says it works from the first release published to npm
  - verify: unit
- **AC-18** Given `CHANGELOG.md` When its `Unreleased` section is read Then, under the `### Added` heading, one entry
  says the CLI is published to npm as `pharn-ci` and one says the CLI falls back to `origin/master`, `main` and
  `master` when `origin/main` is missing, each naming CORE-418
  - verify: unit
- **AC-19** Given `README.md`, `SECURITY.md` and the tracked Markdown files under `docs/` When they are searched with
  line breaks read as spaces Then none holds the text `not published to npm`, and the Distribution section of
  `docs/LIMITS.md` names the npm package `pharn-ci` and says a version from before the first npm release is built
  from source
  - verify: unit

## Constraints

- With `origin/main` resolving and no `--base`, the run is as today: the base is `origin/main` and stderr holds no
  line that starts with `base:`.
- An explicit `--base` never falls back and prints no `base:` line. One that does not resolve keeps today's exit `2`
  and today's message.
- The CLI makes no network call (`AGENTS.md` rule 5). The fallback asks only the local repository whether a ref
  resolves to a commit, and never fetches.
- `packages/core` stays pure (`AGENTS.md` rule 1). No new dependency, runtime or dev (rule 6). The staging script
  installs nothing and makes no network call.
- `packages/cli` stays `@pharn-ci/cli` with `"private": true`. No workspace package is published.
- The Action's base resolution, inputs and outputs do not change. If a module the Action bundles changes,
  `packages/action/dist` is rebuilt and committed (rule 7).
- Report v2 does not change: no new field, no new message code.
- The tests make no network call (`npm pack --dry-run`, if used, must not reach the registry). They do not need
  `packages/cli/dist` to exist: it is git-ignored and CI runs the tests before `pnpm build`. They write nothing into
  the repository, and they assert no fixed time budget. A test that builds the bundle or starts a process allows for
  a loaded host: it does not rely on the test runner's default 5000 ms timeout.
- No existing test is weakened, skipped or deleted (rule 4). The docs-links test stays green, with the npm README
  counted if it is a tracked file.
- The changelog entries go under the existing `### Added` heading; no heading is added to `Unreleased`.
- No changed line in a test, source or script file is over 400 characters.
- The docs claim a provenance attestation only for versions the release workflow publishes, and state nothing about
  the release workflow's npm jobs as enforced by a test that is not in the tree.
- The order the one-time setup gives can be followed: the tag a hand publish is staged from exists only after the
  release run has created it, and npm accepts a Trusted Publisher only for a package that already exists.

## Assumptions

- "Published to npm" is delivered here as the staged package and the docs. The registry publish happens in the
  release workflow jobs added after this loop and in the owner's one-time setup, so no criterion observes the
  registry.
- `docs/RELEASING.md`, `SECURITY.md` and the threat-model row describe release workflow jobs that are not in the tree
  when this loop ends. They land in the same branch before the pull request, and the text follows item 10 of the
  decisions. The row cites this increment's tests only for what the package holds; the test that reads the workflow
  comes with the second commit. That is why AC-16 sets the row's status to `Partly enforced`, one of the two values
  the table uses today (read this run), and not `Enforced today`.
- The entry AC-16 asks for in the numbered list of residual risks follows the document's own practice: rows G1 and G2
  each have one. The id of the new row is the plan's choice.
- The name `pharn-ci` is free on the registry: the decisions record it as free on 2026-12-08, and this stage made no
  network call to check again.
- The docs name no version number for the first npm release. They say "from the first release published to npm", and
  `<version>` stays a placeholder.
- "In three lines" (decisions, item 5) is read as a code block of at most three lines.
- `homepage` and `bugs` point at the GitHub repository `pharn-dev/pharn-ci`. The keywords are the plan's choice.
- The staged `package.json` has no `private` key, because npm refuses to publish a private package. The decisions name
  only dependencies and scripts.
- The staged version is read from `packages/cli/package.json`, as decided. An existing test holds it equal to the
  root `package.json`, which is the version the bundle prints, so AC-4 compares the two.
- The tests build the CLI bundle themselves into a temporary directory, as the existing Action dist tests do with
  `scripts/bundle.mjs`; no test of the CLI's own dist exists today (read this run). How the script is given a bundle
  other than `packages/cli/dist/index.js` is the plan's choice.
- AC-6 is added to the decisions: the bundle is git-ignored, so a hand publish from a checkout that was not built
  would otherwise stage a package with no CLI in it. What the script does with no argument, or with a directory that
  is not empty, is the plan's choice.
- The Node 24 sentence in AC-5 and AC-12 is added to the decisions: the package declares `engines.node` `>=24`, and
  under `npx` that field only warns, so a reader on an older Node would get a failure the text does not explain.
- The script does not run the bundle. A bundle built from another version is caught by the `--version` check the
  release job runs on the staged package.
- Reading the staged directory together with the `files` list is accepted as proof of what the tarball holds.
  `npm pack --dry-run --json` is optional.
- No config key sets a base today (read this run: `packages/core/src/config.ts` has none), so "`--base` is not given"
  is the whole condition for the fallback.
- A base found by the fallback counts as "no `--base`" everywhere else: the config is read from the working tree, as
  today without `--base`. That is why AC-7 to AC-9 use a repository with no `.pharn/ci.yml`.
- With no remote and `HEAD` on `main` or `master`, the fallback takes the branch `HEAD` is on, and the run ends in
  today's report for a base that is `HEAD` (no change to measure, with the `--base` fix named) where it exited `2`
  before. Without a threshold that report is a warning, so the exit code is `0`. No criterion runs that case; AC-13
  has the docs say it.
- Whether `main` and `master` are asked as branch names only, or as git resolves the bare names, is the plan's
  choice. Any failure to resolve a ref moves on to the next one, whatever its cause, so the `base:` line says
  "not found" for a ref git could not read for another reason too.
- The `base:` stderr line has no `pharn-ci:` prefix, like today's `coverage: <path> (auto-discovered)` line. stderr
  holds other lines too, so AC-7 to AC-9 count only the lines that start with `base:`.
- The exit-`2` message of AC-10 may name fetching the base branch as well, as today's message does.
- The `--base` entry of `docs/cli.md` is updated because it would otherwise be false. The decisions name only
  `--help`.
- `docs/LIMITS.md` is not in the decisions. Its sentence "The CLI is not published to npm yet" would contradict
  `docs/cli.md` in the same tree, so AC-19 covers it. The sentence in `docs/RELEASING.md` is wrapped over two lines,
  which is why AC-19 reads line breaks as spaces.
- AC-15's sentence on the version published by hand is added to the decisions: a publish by hand cannot carry the
  attestation, and the release job then skips that version as already on npm.
- `AGENTS.md` was read this run and none of its statements becomes false: the CLI still makes no network call, and
  the `packages/cli` layout line still holds. So it gets no edit.
- The fallback entry goes under `### Added`, as decided, although `### Changed` exists. Two entries are written, one
  per change, and each names CORE-418, as the other entries name their ticket.
- PHARN's gate discovery finds the `test` script (`vitest run`). No criterion is verified end-to-end.
- The criteria were re-derived from the live tree at `053e136f`. The SPEC of an earlier run of this intent
  (`/tmp/pharn-n3/core-418-run2/npm-cli-base-fallback/`) was read as data, and its criteria are reused where they
  still hold; AC-13, the Node 24 sentences, AC-6's fix text, and AC-16's status and residual entry answer what that
  run's plan review raised.
