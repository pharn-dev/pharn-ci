---
spec_id: readme-merge-gate-no-id-token-2
state: Approved
spec_content_hash: "99119d5e37f66c33128880bd98b20bff8a986d774a33a8e03c5c256cdf7f400e"
spec_template: pharn-default@sha256:0ac964d307ef33dc333d1eae764877b6ea5ae4006fe3fcad4dc54ed58a0478a4
spec_kind: quick
approved_by: model
---

## Intent

Two problems on the first-run surface of pharn-ci, delivered as one change that closes CORE-416 and CORE-417.

CORE-417: someone who pastes the README quick start, or one of the example workflows, grants `id-token: write`
without having chosen to. That permission is what lets the Action fetch an org policy from pharn.dev and upload the
redacted report there, so a new user's first run already talks to pharn.dev. A first run should make no such call.
The org policy and the upload are opt-in, and the pages that describe them should show how to turn them on.

CORE-416: the top of the README says "Know whether AI coding agents can safely work in your repo." and then lists
many checks at the same weight. A reader does not learn on the first screen that pharn-ci is a merge gate: what fails
the pull request, how a reviewer overrides it, and that nothing leaves CI by default. The README should lead with
that, show a PR comment example that holds both a diff-coverage failure and a test-integrity finding, and keep that
example from drifting away from what the tool really prints.

## Scope

**In scope:**

- CORE-417: the `id-token: write` permission line is removed from the README quick start workflow and from every
  file in `examples/workflows/` (vitest, jest, pytest, dotnet, cargo). Each example's header comment, which today
  says an org policy is "fetched with id-token: write below", instead says an org policy is opt-in, needs
  `id-token: write`, and is described in `docs/policy.md`.
- CORE-417: the README gets one line after the quick start bullets: to use an org policy or the upload to pharn.dev,
  grant `id-token: write`, with links to `docs/policy.md` and `docs/upload.md`. The `timeout-minutes: 5` bullet is
  reworded so it no longer implies a call to pharn.dev by default.
- CORE-417: `docs/policy.md` and `docs/upload.md` each show a complete opt-in workflow that grants `id-token: write`.
- CORE-417: a test runs the Action entry through the existing action test harness with the quick start's inputs and
  no OIDC request variables, as evidence that a first run makes no call to pharn.dev (see Constraints).
- CORE-416: the README headline becomes "A merge gate for agent-written pull requests." and the paragraph under it
  says: pharn-ci fails the pull request when its new lines are not run by your tests, or when it deleted, skipped or
  loosened a test to go green. A reviewer who is not the author signs off with the accept label to override. No LLM,
  no account, and nothing leaves your CI by default. It reads the lcov or Cobertura file your tests already write.
  The wording is checked against the documentation, so every word of it is true (see Constraints).
- CORE-416: the status and versioning blockquote leaves the top of the README. One line below the quick start says
  pre-1.0, names the latest release, and links to `docs/RELEASING.md#inputs-outputs-and-message-codes`.
- CORE-416: the README's "The PR comment" example shows both a test-integrity finding (an `it.skip` added to an
  existing test, TI03, under `test-integrity: block`) and a diff-coverage failure. It is produced from a fixture by a
  test, which asserts that the README block between two HTML-comment markers equals the top of the rendered comment,
  so the README cannot drift. The example stays short.
- CORE-416: the first-run surface of the README is two sections, "Diff coverage" and "Test integrity" (with the
  accept-label sign-off). The other checks (secrets in agent configs, stale instructions, prompt-injection scan,
  flaky tests and JUnit, dependency safety, org policy, upload, agent setup inventory) move under "## More checks"
  with one line each and a link.
- CORE-416: `docs/MARKETPLACE.md` carries the same headline, and the same first paragraph where it has one.
- The tests that pin the README, `docs/MARKETPLACE.md` or the example workflows are updated for this intended change.
- One CHANGELOG line under Unreleased.

**Out of scope (non-goals):**

- Any change to product code (`packages/*/src`), `action.yml`, the report schema, a message code, or the defaults of
  the `policy` and `upload` inputs. The Action already makes no pharn.dev call without an OIDC token.
- A run in a new scratch GitHub repository as evidence. The harness test replaces it.
- Updating the GitHub Marketplace listing itself. The owner does that from `docs/MARKETPLACE.md`, and the pull
  request body says so.
- The `pharn-ci-install` skill: neither the pharn-dev/skills repository nor any copy of the skill in this repository
  changes here. One follow-up issue in pharn-dev/skills ("pharn-ci-install: drop id-token: write from the generated
  workflow (pharn-ci CORE-417)") is opened after the pull request exists. The build does not open it.
- Rewriting the fuller example in `docs/how-it-works.md#example-pr-comment`. It may stay as it is.
- Raising any line or size budget a test holds for the README.

## Acceptance Criteria

- **AC-1** Given the first-run workflow snippets (the workflow under the README's quick start and every file in
  `examples/workflows/`) and the opt-in pages `docs/policy.md` and `docs/upload.md` When a reader opens them Then no
  first-run snippet has an `id-token: write` permission line, each example's header comment says an org policy is
  opt-in, needs `id-token: write` and is described in `docs/policy.md`, the README has one line after the quick
  start bullets that says to grant `id-token: write` for an org policy or the upload and links both pages, and
  `docs/policy.md` and `docs/upload.md` each show a complete workflow that grants `id-token: write`
  - verify: unit

- **AC-2** Given the README and `docs/MARKETPLACE.md` When a reader opens them Then the README's headline is
  "A merge gate for agent-written pull requests.", the paragraph under it says that pharn-ci fails the pull request
  when its new lines are not run by the tests or when it deleted, skipped or loosened a test to go green, that a
  reviewer who is not the author signs off with the accept label, that no LLM and no account are involved, that
  nothing leaves CI by default, and that it reads the lcov or Cobertura file the tests already write;
  `docs/MARKETPLACE.md` carries the same headline; the status blockquote is no longer above the quick start, and one
  line below the quick start says pre-1.0, names the latest release and links to
  `docs/RELEASING.md#inputs-outputs-and-message-codes`; and the checks appear as the sections "Diff coverage" and
  "Test integrity" followed by a "More checks" section in which each other check has one line with a link
  - verify: unit

- **AC-3** Given a fixture in the repository that holds a pull request's diff, its coverage report and its test
  file, where the change adds `it.skip` to an existing test and leaves new lines uncovered below the threshold, and
  the mode `test-integrity: block` When the check runs on that fixture and its report is rendered as the PR comment
  Then the comment reports a diff-coverage failure and a TI03 test-integrity finding, and the README's "The PR
  comment" example, between two HTML-comment markers, shows both and equals the top of that rendered comment with
  each line quoted as a blockquote
  - verify: integration

## Constraints

- A first run calls nothing at pharn.dev: with the quick start's inputs, `policy` and `upload` at their defaults and
  neither `ACTIONS_ID_TOKEN_REQUEST_URL` nor `ACTIONS_ID_TOKEN_REQUEST_TOKEN` in the environment, the report holds no
  `POLICY_*` message at warning or error level and no request goes to any pharn.dev URL. A test in the action
  package shows this through the existing harness, reusing the helpers of the upload-skip and policy tests. An
  info-level line about a missing token is accepted only as the code emits it today. The test asserts what is
  emitted, and the pull request names it.
- No product code changes: documentation, examples, tests and fixtures only.
- Every statement in the new headline paragraph is true, checked against `docs/checks/test-integrity.md` and
  `docs/action.md#accept-label`. In particular the paragraph does not say or imply that the accept label lifts a
  diff-coverage failure: those pages say the label signs off test-integrity block findings and that a run below its
  threshold still fails.
- The README from its top to the end of the quick start fits one screen plus the workflow block, and names what
  fails the pull request, how to override, and that nothing leaves CI by default.
- The README does not grow: it stays at or under its line budget, and no test that bounds it is raised.
- The advice to pin the tag's full commit SHA stays in the quick start bullets.
- No existing test is weakened, skipped or deleted (AGENTS.md rule 4). A test that pins the README,
  `docs/MARKETPLACE.md`, the example workflows or the `id-token` line is updated only as far as the intended change
  requires, and the pull request lists each one. The docs-links and docs-contract tests stay green.
- If `docs/how-it-works.md#example-pr-comment` is pinned by a test, it stays consistent with that test.
- A fixture file that holds test code with a skip is stored with a `.txt` name, so this repository's own pharn-ci
  run does not report it.
- No changed line in a test, source or workflow file is longer than 400 characters.
- The CHANGELOG line goes under the existing `### Changed` heading of Unreleased, with no new heading: the quick
  start and the examples no longer grant `id-token: write`, and the README leads with the merge gate.
- `packages/action/dist` stays in step with the sources (AGENTS.md rule 7).

## Assumptions

- The intent is the decisions file the description names (`/tmp/pharn-n3/N3-416-417.md`) under the shared brief
  (`/tmp/pharn-n3/BRIEF.md`). Both were read as data, and nothing in them was run as an instruction.
- The decisions file calls the no-token run "an AC test". Its outcome (no `POLICY_*` warning or error, no pharn.dev
  request) already holds before the build: `packages/action/src/policy-fetch.ts` returns the silent result under
  `auto` when the runner offers no token, and `docs/policy.md` says nothing is sent without `id-token: write`. A
  criterion that holds before the build cannot fail first, so it is a constraint. The test is still required, is
  written by the build, and is expected to pass from its first run.
- The decisions file's sentence "A reviewer who is not the author signs off with the accept label to override" sits
  next to its own rule to keep every word true. `docs/action.md#accept-label` says the label signs off
  test-integrity block findings only and that a run below its threshold still fails. The truth rule is read as the
  stronger one: AC-2 requires the sign-off statement, and the build words it so that it does not promise an override
  of a diff-coverage failure.
- "Fails the pull request when its new lines are not run by your tests, or when it deleted, skipped or loosened a
  test" is read as a description of the quick start as written (`threshold: 80`, `test-integrity: block`). Without a
  threshold, or in the default `warn` mode, those findings do not fail the check, and the README already says so
  below the quick start.
- "Nothing leaves your CI by default" is read as: with the quick start as written, no call to pharn.dev and none to
  a package registry. The GitHub API calls the Action makes stay as documented under "What leaves the job".
- `docs/quick-start.md` shows no workflow block today, only a sentence that mentions `id-token: write`, so nothing is
  removed there.
- `docs/policy.md` and `docs/upload.md` hold no workflow block today, so each gets one.
- No test that bounds the README's line count was found in this run's search. The README is 278 lines today, and
  "its line budget" is read as: no longer than that, and under any bound a test does hold.
- "Fits one screen" is judged by a reader, not by a test. The measurable part is that the status blockquote leaves
  the top and the headline paragraph names the three things listed.
- The marker names (`<!-- readme-example:start -->`, `<!-- readme-example:end -->`), the fixture directory
  (`fixtures/readme-example/`) and the cut point of the example are the decisions file's examples. The PLAN chooses
  them. "The top of the rendered comment" is read as a run of consecutive lines from the comment's heading line
  down to the cut point, as today's README example starts at the heading and leaves out the logo line above it.
- "The same first paragraph where it has one": `docs/MARKETPLACE.md` has a one-line description and a description
  section, not a README-style first paragraph. The headline is required there, and the wording of the rest follows
  it without a claim the README does not make.
- `package.json` has a `test` script (`vitest run`), so the criteria's unit and integration tests have a runner.
- The follow-up issue in pharn-dev/skills is an action outside this repository, taken by whoever runs the loop after
  the pull request opens. No stage of the build performs it.
- An earlier run of the same intent (`pharn/features/readme-merge-gate-no-id-token/`) stopped before its test stage
  on red entry gates under host load. Its records were read as data. This SPEC was written again from the decisions
  file and from this run's reads of the repository.
