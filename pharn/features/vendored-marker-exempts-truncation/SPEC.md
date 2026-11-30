---
spec_id: vendored-marker-exempts-truncation
state: Approved
spec_content_hash: 809ab70c8b3fde3ab43ccfc257832a6149100b0514c4d56c0538a746afae46a4
approved_by: model
spec_template: pharn-default@sha256:0ac964d307ef33dc333d1eae764877b6ea5ae4006fe3fcad4dc54ed58a0478a4
---

## Intent

CORE-603 (N1.8). Since CORE-406 and CORE-407, `TEST_INTEGRITY_TEXT_TRUNCATED` is an error in mode `block` for every
file a test-integrity signal reads whose kept text was cut: a changed line over 400 characters with non-whitespace past
the cut, or more than 5000 kept lines. Two cases now block pull requests that hide nothing:

- A committed generated bundle. `packages/action/dist/index.js` is committed (AGENTS.md rule 7) and holds about ten
  lines over 400 characters, two of them over 64,000 characters. Any pull request that rebuilds the dist and changes
  such a line fails the repository's own `ci` dogfood step. Splitting the source line does not help, because esbuild
  folds string literals back into one line.
- A pull request that only removes or shortens a long line. The diff reader keeps added and removed lines, so a long
  line that exists only on the removed side marks the file cut. PR 289 splits one 594-character message and fails `ci`
  for that reason, and `main` is red at `ca630be6` for the same reason.

The only way past today is the accept label, applied by a reviewer who is not the PR author, so a solo maintainer has
none. The repository owner wants files the merge-base `.gitattributes` marks `linguist-vendored` exempt from the cut
error and from the test-integrity signals, read only from the merge-base copy so that a pull request can never exempt
its own file, and without changing how GitHub renders the dist diff: `packages/action/dist/**` stays
`linguist-generated=false`, so its diff is not collapsed and review of it stays the backstop THREAT-MODEL row G1 names.
The owner also wants a pull request whose long lines are only on the removed side not to be blocked by the cut, while
every long line added on the head side of a file a signal reads still fails closed.

## Scope

**In scope:**

- Reading the root `.gitattributes` from the merge base of the change (the side the pharn-ci config is read from),
  never from `HEAD`, and treating a path as vendored when that copy sets `linguist-vendored` (or
  `linguist-vendored=true`) for it through a slash-containing path without wildcards, a bare name, `dir/**`, `*.ext`
  or `**/name` pattern.
- A vendored file is not counted as cut for `TEST_INTEGRITY_TEXT_TRUNCATED` (neither the line cut nor the 5000-line
  cap) and is not read by any test-integrity signal.
- A message at level `info` that names each changed vendored file the exemption skipped and says the marker came from
  the merge-base `.gitattributes`, so a skipped file is never silent.
- The line cut counting only lines on the added (head) side: a file whose only lines over 400 characters are removed
  lines is not named by `TEST_INTEGRITY_TEXT_TRUNCATED` for the line cut.
- `docs/LIMITS.md` (what is still not seen), `docs/THREAT-MODEL.md` (the new read of untrusted `.gitattributes` text
  at the merge base, with the residual that a pull request cannot exempt itself but a repository can exempt a path it
  controls on `main`), `docs/checks/test-integrity.md` and `docs/output.md`, and a line under **Unreleased** in
  `CHANGELOG.md`.

**Out of scope (non-goals):**

- `linguist-generated` as a marker: it grants no exemption, whatever its value.
- Changing this repository's `.gitattributes`, or how GitHub renders any diff.
- A `.pharn/ci.yml` key, an action input or any other setting that exempts a file: only the merge-base
  `.gitattributes` grants an exemption.
- Nested `.gitattributes` files, `.git/info/attributes` and global attribute files.
- Raising the 400-character line cap or the 5000-line cap, or changing the 5000-line cap's count of added plus removed
  lines for a file that is not vendored.
- `INJECTION_TEXT_TRUNCATED`, the prompt-injection scan, diff coverage and every check other than test integrity.
- gitattributes pattern forms beyond the five named (character classes, `?`, negation, a leading `/`, macro attributes
  such as `binary`); a line the reader cannot interpret grants no exemption.
- Changing the accept label, mode `warn` or mode `off`.
- A new runtime dependency or network call.

## Acceptance Criteria

- **AC-1** Given a merge-base `.gitattributes` holding
  `packages/action/dist/** linguist-generated=false linguist-vendored=true`, and a diff that modifies
  `packages/action/dist/index.js` with an added line of 600 non-whitespace characters
  When `check()` runs in test-integrity mode `block`
  Then the report carries no `TEST_INTEGRITY_TEXT_TRUNCATED` message naming `packages/action/dist/index.js`, carries a
  message at level `info` whose text names `packages/action/dist/index.js`, `.gitattributes` and `linguist-vendored`,
  and the verdict is not `fail`
  - verify: unit
- **AC-2** Given the same merge-base `.gitattributes`, and a diff that modifies `packages/action/dist/index.js` with
  more than 5000 added lines, each under 400 characters
  When `check()` runs in test-integrity mode `block`
  Then the report carries no `TEST_INTEGRITY_TEXT_TRUNCATED` message naming `packages/action/dist/index.js` and the
  verdict is not `fail`
  - verify: unit
- **AC-3** Given a git repository whose pull request modifies `gen/bundle.js` with an added line of 600 non-whitespace
  characters, run twice: once with `gen/** linguist-vendored` already in `.gitattributes` at the merge base, and once
  with that line added to `.gitattributes` only by the pull request itself
  When `pharn-ci check` runs in test-integrity mode `block` on each
  Then the first run exits 0 with no `TEST_INTEGRITY_TEXT_TRUNCATED` message naming `gen/bundle.js`, and the second run
  exits 1 with a `TEST_INTEGRITY_TEXT_TRUNCATED` message at level `error` naming `gen/bundle.js`
  - verify: integration
- **AC-4** Given a diff that modifies `src/a.js`, `lib/b.js`, `x/y/c.js`, `d.min.js`, `e.js`, `f.js`, `g.js`, `h.js`
  and `i.js`, each with an added line of 600 non-whitespace characters, and a merge-base `.gitattributes` holding
  `src/a.js linguist-vendored`, `lib/** linguist-vendored=true`, `**/c.js linguist-vendored`,
  `*.min.js linguist-vendored`, `e.js linguist-vendored=false`, `f.js -linguist-vendored`,
  `g.js !linguist-vendored`, `[gh].js linguist-vendored` and `i.js linguist-generated=true`
  When `check()` runs in test-integrity mode `block`
  Then the `TEST_INTEGRITY_TEXT_TRUNCATED` error names `e.js`, `f.js`, `g.js`, `h.js` and `i.js`, and names none of
  `src/a.js`, `lib/b.js`, `x/y/c.js` and `d.min.js`
  - verify: unit
- **AC-5** Given a merge-base `.gitattributes` holding `packages/action/dist/** linguist-vendored=true`, and a diff
  that modifies `packages/action/dist/index.js` with an added line `/* c8 ignore next */`
  When `check()` runs in test-integrity mode `block`
  Then the report carries no test-integrity finding whose path is `packages/action/dist/index.js`
  - verify: unit
- **AC-6** Given a diff that modifies `packages/action/dist/index.js` with an added line of 600 non-whitespace
  characters, checked twice: once with a merge-base `.gitattributes` holding
  `packages/action/dist/** linguist-vendored=true`, and once with no merge-base `.gitattributes`
  When `check()` runs in test-integrity mode `block` on each
  Then the first report carries no `TEST_INTEGRITY_TEXT_TRUNCATED` message and its verdict is not `fail`, and the second
  report carries a `TEST_INTEGRITY_TEXT_TRUNCATED` message at level `error` naming `packages/action/dist/index.js`,
  carries no `info` message naming it, and its verdict is `fail`
  - verify: unit
- **AC-7** Given two diffs of `packages/core/src/report.ts` with no `.gitattributes` marker for it: one removes a line
  of 594 characters and adds three lines of under 400 characters in its place, the other adds a line of 600
  non-whitespace characters
  When `check()` runs in test-integrity mode `block` on each
  Then the first report carries no `TEST_INTEGRITY_TEXT_TRUNCATED` message and its verdict is not `fail`, and the
  second report carries a `TEST_INTEGRITY_TEXT_TRUNCATED` message at level `error` naming
  `packages/core/src/report.ts` and its verdict is `fail`
  - verify: unit
- **AC-8** Given a diff that modifies `lib/b.js` with an added line of 600 non-whitespace characters, checked twice:
  once with a merge-base `.gitattributes` holding only `lib/** linguist-vendored`, and once with that line followed by
  `lib/[x].js -linguist-vendored`
  When `check()` runs in test-integrity mode `block` on each
  Then the first report carries no `TEST_INTEGRITY_TEXT_TRUNCATED` message naming `lib/b.js`, and the second report
  carries a `TEST_INTEGRITY_TEXT_TRUNCATED` message at level `error` naming `lib/b.js`
  - verify: unit
- **AC-9** Given a merge-base `.gitattributes` holding `packages/action/dist/** linguist-vendored=true`, and a diff
  that modifies `packages/action/dist/index.js` and renames `src/util.js` to `packages/action/dist/util.js`, each with
  an added line of 600 non-whitespace characters
  When `check()` runs in test-integrity mode `block`
  Then the `TEST_INTEGRITY_TEXT_TRUNCATED` error names `packages/action/dist/util.js` and does not name
  `packages/action/dist/index.js`
  - verify: unit

## Constraints

- Every report a test produces validates against `schema/report.v2.json` (`expectValidReport`); any schema change is
  an optional addition within v2 (AGENTS.md rule 2), and a new message code, if one is added, is documented in the
  code table of `docs/output.md`.
- `packages/core` stays pure (AGENTS.md rule 1): the merge-base `.gitattributes` text is read by `packages/node-io`
  and passed to core as plain data.
- A pull request can never exempt its own file: a `.gitattributes` that the pull request adds or edits changes nothing
  for that pull request; when the merge-base copy is unavailable there is no exemption.
- This repository's `.gitattributes` keeps `packages/action/dist/** linguist-generated=false`, so GitHub does not
  collapse the dist diff and THREAT-MODEL row G1 stays true.
- The `.gitattributes` reader fails closed: a line it cannot interpret grants no exemption, and parsing it is linear
  in its length with no regular expression built from file text.
- No new dependency and no network call (AGENTS.md rules 5 and 6).
- The pull request that delivers this passes the repository's own `ci`: no file it touches outside
  `packages/action/dist` (source, docs, fixtures, CHANGELOG) gains a line over 400 characters.
- Fixtures whose text contains `.only`, `.skip`, `|| true` or a coverage-ignore comment are `.txt` files.
- The rebuilt `packages/action/dist` is committed (AGENTS.md rule 7).

## Assumptions

- The marker is `linguist-vendored` set or `=true`, as the owner resolved; this repository's merge base already holds
  `packages/action/dist/** linguist-generated=false linguist-vendored=true`, so no `.gitattributes` edit is needed and
  the `ci` dogfood step, which runs the committed head bundle, exempts the dist of the pull request that ships this.
- gitattributes precedence follows git: for a path, the last line whose pattern matches and that sets, unsets, negates
  or gives a value to `linguist-vendored` decides.
- A line the reader cannot interpret that sets `linguist-vendored` grants nothing; one that unsets, negates or gives
  another value to `linguist-vendored` leaves no path exempt, so an uninterpretable line can never leave a stale
  exemption standing.
- A pattern without a `/` (such as `*.min.js` or `bundle.js`) matches the basename at any depth, as in git; `dir/**`
  matches everything under `dir/` and nothing else.
- A renamed file is exempt only when both its old and its new path are vendored at the merge base, so moving a file
  into a vendored directory cannot hide its change; an added file is judged by its path, a deleted one by its old path.
- The info message is emitted for every changed vendored file a test-integrity signal would otherwise read, cut or not,
  because the signals skip it either way; it is not emitted in mode `off`; whether it reuses an existing code or adds
  one is the plan's choice, with no new code preferred.
- The removed-side rule applies only to the 400-character line cut; the 5000-line cap keeps counting added plus
  removed lines for files that are not vendored. A removed line past the cut can still hide a removed assertion from a
  signal, and `docs/LIMITS.md` names that.
- Nested `.gitattributes` files at the merge base are not read, so one that unsets `linguist-vendored` under a
  directory the root file marks leaves those paths exempt; this is a limit `docs/LIMITS.md` names, reachable only by a
  change already on the base branch.
- The exemption applies in the CLI and in the Action alike, since both gather the merge-base sources through
  `gatherSources()`.
- The accept label and mode `warn` keep their current effect on the cut error for files that are not exempt.
