---
spec_id: config-base-unreadable
state: Approved
spec_content_hash: bb2fb43136ed54a51405158cff8d6b7a302121d41b8028d81b1d14fbf0a30575
approved_by: model
spec_template: pharn-default@sha256:0ac964d307ef33dc333d1eae764877b6ea5ae4006fe3fcad4dc54ed58a0478a4
---

## Intent

Linear CORE-408 (N1.4). Since 0.12.0 (CORE-95) a pull request that edits, deletes or renames away the pharn-ci config
in use (`.pharn/ci.yml`, or the file the `config` input or `--config` names) is checked with the config's copy at the
merge base. When that copy cannot be read, the run goes on with no config at all. The common way to get there is the
Action on a shallow checkout (the default `actions/checkout` depth of 1): the base commit is not in the checkout, the
diff comes from the GitHub compare API, and no merge-base copy can be read. A repository that keeps its threshold only
in `.pharn/ci.yml` then has no threshold for that pull request, and in the default `test-integrity: warn` mode the
only sign is a `CONFIG_CHANGED_IN_DIFF` warning, so the run exits 0. Any pull request can reach this by appending one
comment line to the config: the gate it would have been graded by disappears (docs/THREAT-MODEL.md residual 37).

Repository owners who rely on `.pharn/ci.yml` for their gate want such a run to fail closed and to say how to fix
the checkout, without pharn-ci making any new network call to fetch the base copy.

## Scope

**In scope:**

- A new message code, `CONFIG_BASE_UNREADABLE`, level `error`, on every report whose change modifies, deletes or
  renames away the config in use while that config's copy at the merge base could not be read. Its text names the
  config's path and says to check out the full history with `fetch-depth: 0`.
- The rule is the same for the Action and for the CLI with `--base`, for `.pharn/ci.yml` and for a config named by
  the `config` input or `--config`.
- The accept label does not lower it.
- The documentation that describes the unreadable case: the code table in `docs/output.md`, `docs/config.md`,
  `docs/action.md`, `docs/LIMITS.md`, `docs/THREAT-MODEL.md` (row C10, row E1 where it describes the config message,
  and residual 37 rewritten to what remains), and a line under Unreleased in `CHANGELOG.md`.

**Out of scope (non-goals):**

- Fetching the base copy of the config over the network (the compare or contents API) or deepening the checkout with
  `git fetch`: the fix is fail-closed with no new network call.
- Lowering the error to a warning when the workflow inputs or an org policy already fix the settings the config could
  carry.
- Changing the level or the text of `CONFIG_CHANGED_IN_DIFF`.
- Runs that read the working tree's config today: PR-number mode, a diff that is unavailable, and the CLI without
  `--base`.
- A pull request that adds the config where the merge base has none: it keeps running on the inputs and defaults.

## Scenarios

- A repository keeps `coverage.threshold: 80` only in `.pharn/ci.yml` and runs the Action on `pull_request` with the
  default depth-1 checkout. A pull request appends a comment line to `.pharn/ci.yml`. Today the run passes with no
  threshold and a warning. After this change the report carries `CONFIG_BASE_UNREADABLE` as an error, the verdict is
  `fail`, the step fails, and the comment tells the owner to set `fetch-depth: 0` on `actions/checkout`. With that set,
  the next run reads the base copy and grades the pull request against 80.
- The same repository, same shallow checkout, and a pull request that does not touch the config: nothing changes; the
  working tree's config is read and its threshold applies as today.

## Acceptance Criteria

- **AC-1** Given a `check()` input whose diff modifies `.pharn/ci.yml`, with the config source given as `unreadable`,
  no threshold and test-integrity mode `warn`, and a second input that differs only in that its diff deletes
  `.pharn/ci.yml`
  When `check()` runs on each
  Then each returned report holds exactly one `CONFIG_BASE_UNREADABLE` message, at level `error`, whose text contains
  `.pharn/ci.yml` and `fetch-depth: 0`, the verdict is `fail`, and the report validates against
  `schema/report.v2.json`
  - verify: unit
- **AC-2** Given `check()` inputs whose diff modifies the config in use with the config source `unreadable`, one for
  every pairing of threshold (none, 0, 80) and test-integrity mode (`off`, `warn`, `block`)
  When `check()` runs on each
  Then every report holds exactly one `CONFIG_BASE_UNREADABLE` message at level `error` and the verdict `fail`, and
  `CONFIG_CHANGED_IN_DIFF` keeps the level it has today for that pairing (`error` under a threshold or in mode
  `block`, `warn` otherwise)
  - verify: unit
- **AC-3** Given `check()` inputs whose diff modifies `.pharn/ci.yml` with the config source `unreadable`, and inputs
  that differ only in the config source (`merge-base`, `absent`, or none given) or in a diff that changes only a file
  under `.github/workflows/` and leaves the config alone
  When `check()` runs on each
  Then the `unreadable` input's report holds one `CONFIG_BASE_UNREADABLE` error, and none of the other reports holds a
  `CONFIG_BASE_UNREADABLE` message
  - verify: unit
- **AC-4** Given a git repository whose base commit's `.pharn/ci.yml` sets `coverage.threshold: 80` and a pull request
  commit that appends a comment line to it, checked out with depth 1 so the base commit is not in the checkout, and
  the Action run on a `pull_request` event with no `threshold` input, `policy: never` and `upload: never`, whose
  compare API returns the pull request's diff
  When the Action's `run()` runs
  Then the written report holds one `CONFIG_BASE_UNREADABLE` error whose text contains `.pharn/ci.yml` and
  `fetch-depth: 0`, the verdict is `fail`, the step is marked failed, the compare API is called exactly once, and no
  `fetch` is made
  - verify: integration
- **AC-5** Given the depth-1 checkout of AC-4 and three variants of the pull request: one that deletes `.pharn/ci.yml`,
  one that leaves the config alone and changes only sources, and one in a repository whose base has no config where
  the pull request adds `.pharn/ci.yml`
  When the Action's `run()` runs on each, with no `threshold` input
  Then the delete variant's report holds one `CONFIG_BASE_UNREADABLE` error and the verdict `fail`, the untouched
  variant's report holds no `CONFIG_BASE_UNREADABLE` message and is graded against the threshold of 80 read from the
  working tree, and the added variant's report holds no `CONFIG_BASE_UNREADABLE` message
  - verify: integration
- **AC-6** Given a full-history git repository whose base commit's `.pharn/ci.yml` is a symbolic link to a config file
  and whose pull request edits the link, and the same change made to a config named by the `config` input and
  `--config`
  When the Action's `run()` and the CLI's `main()` with `--base` run on it with no threshold and test-integrity mode
  `warn`
  Then both reports hold one `CONFIG_BASE_UNREADABLE` error naming the config's path, the verdict is `fail`, the CLI
  exits 1, and the CLI's messages equal the Action's (accept-label messages aside)
  - verify: integration
- **AC-7** Given the depth-1 pull request of AC-4 that also deletes a test file, run in test-integrity mode `block`,
  with the accept label applied by a reviewer who is not the pull request's author
  When the Action's `run()` runs
  Then the report holds `TEST_INTEGRITY_ACCEPTED`, `CONFIG_BASE_UNREADABLE` stays at level `error`, and the verdict is
  `fail`
  - verify: integration
- **AC-8** Given the repository's documentation
  When `docs/output.md`'s code table is read
  Then it has a row for `CONFIG_BASE_UNREADABLE` that states the level `error` and names `fetch-depth: 0`
  - verify: unit

## Constraints

- No new network call and no new git call: the runs in AC-4 to AC-7 make exactly the API and git calls the same runs
  make today (AGENTS.md rule 5; docs/THREAT-MODEL.md row C10 says "No new network call").
- `schema/report.v2.json` stays the source of truth (AGENTS.md rule 2): the change only adds a message code. It is
  documented in the code table of `docs/output.md`, which the schema's `code` description links to, and added to the
  `MessageCode` union in `packages/core/src/report.ts`. No field is removed, renamed or retyped, and every existing
  code keeps its meaning.
- core stays pure (AGENTS.md rule 1): the decision is made in core from plain data the adapters already pass.
- Every core change ships with fixture-based tests, and every report a test builds is validated against the schema
  (AGENTS.md rule 3). Inputs live under `fixtures/`.
- No existing test is weakened, skipped or deleted (AGENTS.md rule 4). The cell of
  `packages/cli/test/ac-config-at-merge-base-table.test.ts` that pins verdict `warn` for an unreadable base copy with
  no threshold in mode `warn` changes to `fail` on purpose, and the PR says why. Every other pin the new code moves
  (the fix-hint mapping of message codes, any count or list of codes) is updated to include it, not loosened.
- The CLI and the Action give the same messages for the same repository and change (as the CORE-95 tests already
  require).
- `packages/action/dist` is rebuilt and committed with the change (AGENTS.md rule 7), and `CHANGELOG.md` gets a line
  under Unreleased.
- The message names the config's path only; no text from any copy of the config reaches the report.

## Assumptions

- The new error fires for every case today's code already calls an unreadable merge-base copy, not only the shallow
  checkout: no common history, a symbolic link or other non-regular file at the path, a blob over 1 MiB, text that is
  not UTF-8, or a git failure. The shallow checkout is the case the ticket names and AC-4 pins.
- It is an error under every input and org policy. Whether those already fix every setting the base config could
  carry cannot be decided exactly: the config may raise a threshold above the input, tighten the test-integrity mode,
  turn `setup.require` on, or raise the dependency minimums. So the stricter rule wins, and the PR says so.
- The text's fix is `fetch-depth: 0`. It does not offer the `threshold` input as a way to clear the error, because the
  error stays under every input.
- `CONFIG_CHANGED_IN_DIFF` stays as it is (its level and its text, which already names `fetch-depth: 0`), so both
  messages appear on such a run. Message codes are stable API.
- The accept label lowers test-integrity block findings only. `CONFIG_BASE_UNREADABLE` is not one, so a pull request
  cannot vouch for its own config.
- In the fix-hint table the new code has the operational kind (`none`), like `DIFF_UNAVAILABLE`: the fix is to the
  checkout, not to the change.
- The CLI cannot reach the shallow case: with `--base` on a checkout that lacks the merge base, its local diff fails
  first and the CLI exits 2. It reaches the other unreadable cases, which AC-6 covers.
- The project's `test` script is `vitest run`, so the criteria's unit and integration tests have a runner.
- AC tests are written before `CONFIG_BASE_UNREADABLE` is in the `MessageCode` union, and the lint gate typechecks
  them. A test therefore compares codes through a widened value (for example a `string[]` of the report's codes),
  never `m.code === "CONFIG_BASE_UNREADABLE"` directly, which does not typecheck before the build.
- No test text contains `if (` followed by `python` (the guard in `ac-pyparity2-no-python-skip.test.ts`).
- AC-3 names `.github/workflows/` only as a reference; it asks for no write to it
- Every criterion pairs its new outcome with the cases that must stay as today, so each one fails before the build on
  its `CONFIG_BASE_UNREADABLE` part; the must-not-trigger cases alone would already hold.
