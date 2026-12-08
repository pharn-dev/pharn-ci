---
spec_id: accept-label-stale-after-push
state: Approved
spec_content_hash: d0927a55dd82c81803d98e2c7e5e17ff8ea99f7d648f3da641c52b1ce010eb3a
approved_by: model
spec_template: pharn-default@sha256:0ac964d307ef33dc333d1eae764877b6ea5ae4006fe3fcad4dc54ed58a0478a4
---

## Intent

CORE-589 (N6.1, part of the epic CORE-585). In `test-integrity: block` a reviewer who is not the PR author signs off
block findings by applying the accept label (`pharn/accepted`, or the configured name). Today that sign-off belongs to
the pull request as a whole: the label stays after a later push, so findings a new commit adds are accepted too, and
nobody looked at them. `docs/LIMITS.md` names this ("Not tied to a commit"). A team that runs the gate in `block`
needs the sign-off to stop covering commits pushed after it, without a reviewer having to remember to remove the
label.

The decision (final, taken by the orchestrator) is option 1: the accept label is stale after a push, and the Action
removes a stale label from the pull request, so a later run that no push started cannot honour it either. A label
applied after the last push still counts, as today, also when the job of that push is run again.

## Scope

**In scope:**

- A new reason a label does not count, `stale` (a new value of the `AcceptIgnoredReason` type; additive). The message
  code stays `TEST_INTEGRITY_ACCEPT_IGNORED`.
- The push rule: on a `pull_request` run whose payload `action` is `synchronize`, the push time is the payload's
  `pull_request.updated_at`, and the label counts only when its newest `labeled` event's `created_at` is strictly
  later than that push time. A missing `updated_at` or `created_at`, or one that is not an ISO-8601 time, makes the
  label ignored as `unreadable` (fail closed).
- The force-push rule: on every run that consults the label (any payload action, `pr-number` runs too), a
  `head_ref_force_pushed` issue event whose `created_at` is later than the newest `labeled` event makes the label
  stale. It reads the event list the label check already reads; no new request.
- A run started by applying the accept label itself (payload `action` `labeled`) counts as today, subject to the
  force-push rule.
- When both could apply, an unreadable time beats stale: the label is ignored as `unreadable` and is not removed.
- Removal: a run that judges the label stale removes it from the pull request with one request,
  `DELETE /repos/{owner}/{repo}/issues/{n}/labels/{name}`. The name is the configured label (the `accept-label` input
  or an app policy's label), URL-encoded, never a name the API returned. Any failure of that request (403 from a
  read-only token on a fork pull request, 404 because the label is already gone, a network error) is one fixed `info`
  line; the step never fails because of it, and the label is still ignored for this run.
- On a `synchronize` run with test integrity in mode `block`, the label is consulted, and removed when stale, also
  when the run has no block finding, so a stale label never survives to a later run. The mode is the one the report
  holds (`testIntegrity.mode`), the same source the label check reads today, so a `block` an org policy sets counts.
  No extra API request is made when the pull request does not carry the label (the payload's `pull_request.labels`,
  or the pull request read the label check already makes, says so).
- `decideAcceptLabel` stays a pure function: the push time is passed in as data, and the API request lives in the
  Action.
- Docs: `docs/LIMITS.md` ("Not tied to a commit" rewritten to what remains), `docs/action.md`, `docs/output.md` (the
  new reason in the code table), `docs/safety.md` (what the token writes), a line under Unreleased in `CHANGELOG.md`,
  `docs/THREAT-MODEL.md` rows D1 and D5, `SECURITY.md` (what the token writes). The Action's committed `dist` rebuilt
  with `pnpm build`.
- Tests: core unit tests for `decideAcceptLabel` with the new inputs, and Action tests in the existing accept-label
  style (the Action harness with a fake GitHub API), must-trigger and must-not-trigger, with every report validated
  by `expectValidReport`.

**Out of scope (non-goals):**

- `merge_group` runs: untouched. They never ask about the label today and do not after this change.
- Tying the sign-off to a commit id. A label carries none; this change compares times only.
- A push time for `pr-number` runs (`workflow_run`): they know no push time, only force pushes.
- The CLI, `push` runs and `pull_request_target` runs: they never honour the label and make no new request.
- A new message code, a new report field, a new Action input, a change to `schema/report.v1.json`, or any new
  dependency.
- Removing a label that is ignored for another reason (applied by the author, by a non-user account, with no labeling
  event, or unreadable).
- Checking the applier's repository permission.
- Changing the fix hints of `TEST_INTEGRITY_ACCEPTED` and `TEST_INTEGRITY_ACCEPT_IGNORED`.

## Scenarios

- A reviewer applies `pharn/accepted` to a pull request with two block findings; the check passes with warnings. The
  author then pushes a commit that adds a third block finding. The run that push starts ignores the label, says in
  its report that commits were pushed after the label was applied, fails, and removes the label from the pull
  request. The reviewer looks at the new commit and applies the label again; the run that starts honours it.
- The author pushes, and afterwards the reviewer applies the label. Somebody re-runs the job the push started. That
  job still has the push's payload, the label is newer than the push, and the label counts.
- A pull request from a fork runs with a read-only token. After a push the label is ignored for that run, the
  removal is refused, the log holds one line saying the label was not removed, and the step's result is what the
  findings alone decide.
- The author force-pushes after the sign-off. A later `pr-number` run (from `workflow_run`) knows no push time, sees
  the force-push event after the labeling event, ignores the label and removes it.
- The author pushes a commit that adds no finding. The run that push starts passes, and it still removes the label,
  so a later commit's findings are not signed off by the old label.

## Acceptance Criteria

- **AC-1** Given an event list whose newest `labeled` event for the default accept label was made by `Reviewer-1`
  (type `User`, not the pull request author) with `created_at` `2026-10-20T12:00:00Z`, and a second list that differs
  only in that this event was made by the pull request author
  When `decideAcceptLabel` is given the first list together with a push time, in turn `2026-10-20T12:00:01Z`,
  `2026-10-20T12:00:00Z` and `2026-10-20T11:59:59Z`, and the second list with the push time `2026-10-20T12:00:01Z`
  Then the first two return a decision that is not honoured with reason `stale`, the third returns a decision that
  is honoured by `Reviewer-1`, and the second list returns a decision that is not honoured with reason `author`
  - verify: unit
- **AC-2** Given the first event list of AC-1 with one more event of kind `head_ref_force_pushed`, whose `created_at`
  is in turn `2026-10-20T12:00:01Z`, `2026-10-20T12:00:00Z` and `2026-10-20T11:59:59Z`, and no push time
  When `decideAcceptLabel` decides
  Then the first two return a decision that is not honoured with reason `stale`, and the third returns a decision
  that is honoured by `Reviewer-1`
  - verify: unit
- **AC-3** Given the first event list of AC-1
  When `decideAcceptLabel` is told that a push started the run, with a push time that is in turn missing,
  `not-a-time`, an empty string and the number 0; is given the push time `2026-10-20T13:00:00Z` while the newest
  `labeled` event has no `created_at`, and again while that event's `created_at` is `yesterday`; is given no push
  while the list holds a `head_ref_force_pushed` event with no `created_at`; is given the push time
  `2026-10-20T13:00:00Z` while the list holds a `head_ref_force_pushed` event with no `created_at`; and is given the
  push time `not-a-time` while the list holds a `head_ref_force_pushed` event with `created_at`
  `2026-10-20T12:30:00Z`
  Then each returns a decision that is not honoured with reason `unreadable`
  - verify: unit
- **AC-4** Given a report in mode `block` that holds block signals, and the label `team/tests-ok`
  When `ignoreAcceptLabel` is applied to it with the reason `stale`
  Then the result holds exactly one `TEST_INTEGRITY_ACCEPT_IGNORED` message, at level `warn`, whose text names
  `team/tests-ok`, says that commits were pushed after the label was applied and that the label must be applied
  again, and differs from the text each of the reasons `author`, `not-user`, `no-event` and `unreadable` gives; every
  block signal is still a block, the verdict is `fail`, and the result validates against `schema/report.v2.json`
  - verify: unit
- **AC-5** Given a `pull_request` run for pull request 7 (author `octo-author`) with `test-integrity: block` on a diff
  with block findings, whose payload has `action` `synchronize` and `pull_request.updated_at` in turn
  `2026-10-20T13:00:00Z`, `2026-10-20T12:00:00Z` and `2026-10-20T11:00:00Z`, the pull request carrying the default
  accept label, and the newest `labeled` event for that label made by `Reviewer-1` (type `User`) at
  `2026-10-20T12:00:00Z`
  When the Action runs
  Then the first two runs keep every block signal a block, have the verdict `fail` and a failed step, hold exactly
  one `TEST_INTEGRITY_ACCEPT_IGNORED` message (`warn`) that says commits were pushed after the label was applied and
  names no login, hold no `TEST_INTEGRITY_ACCEPTED` message and no `testIntegrity.accepted`, log the info lines
  `accept label ignored: stale` and `accept label removed: stale`, and make exactly one label-removal call (the
  request `DELETE /repos/{owner}/{repo}/issues/{n}/labels/{name}`), for pull request 7 and the default accept label's
  name; the third run, a re-run of the push's job after a later sign-off, lowers every block signal to `warn`,
  records `testIntegrity.accepted` as the label and `Reviewer-1`, does not fail the step and makes no label-removal
  call; and every report validates against `schema/report.v2.json`
  - verify: integration
- **AC-6** Given the first run of AC-5 with the accept label configured as `team/tests-ok`, once through the
  `accept-label` input and once through an app policy's `test_integrity.accept_label` with the input left at its
  default, while the pull request's label list and the `labeled` event both spell the label `Team/Tests-OK`
  When the Action runs
  Then each run ignores the label as stale, keeps every block signal a block, and makes exactly one label-removal
  call whose label name is `team/tests-ok`, never `Team/Tests-OK`
  - verify: integration
- **AC-7** Given the Action's GitHub API client for the repository `acme/demo`, built over an Octokit whose HTTP
  requests are captured
  When it is asked to remove the label `team/tests ok` from pull request 42, once with the server answering 200 and
  once with the server answering 403
  Then each attempt sends exactly one HTTP request, with the method `DELETE` and a URL whose path is
  `/repos/acme/demo/issues/42/labels/team%2Ftests%20ok`; the first attempt resolves and the second rejects
  - verify: integration
- **AC-8** Given the setup of AC-5 (the label applied by `Reviewer-1` at `2026-10-20T12:00:00Z`) in four runs: (a) a
  `pull_request` run whose payload has `action` `labeled` and `pull_request.updated_at` `2026-10-20T12:00:05Z`; (b)
  the same run with one more issue event, `head_ref_force_pushed` at `2026-10-20T12:30:00Z`; (c) a `pr-number` run
  on a `workflow_run` event with that force-push event; (d) that `pr-number` run with the force-push event at
  `2026-10-20T11:30:00Z` instead
  When the Action runs
  Then runs (a) and (d) honour the label: every block signal is lowered to `warn`, `testIntegrity.accepted` names
  `Reviewer-1`, the step does not fail and no label-removal call is made; and runs (b) and (c) ignore it as stale:
  every block signal stays a block, the step fails, the report holds exactly one `TEST_INTEGRITY_ACCEPT_IGNORED`
  message, the log holds the info line `accept label ignored: stale`, and exactly one label-removal call is made, for
  that pull request and the default accept label's name
  - verify: integration
- **AC-9** Given the first run of AC-5 where, in turn, (a) the payload has no `pull_request.updated_at`, (b) has
  `updated_at` `soon`, (c) has `updated_at` as the number 0, (d) with `updated_at` `2026-10-20T13:00:00Z` the newest
  `labeled` event has no `created_at`, (e) with that `updated_at` the newest `labeled` event has `created_at`
  `yesterday`, (f) with that `updated_at` the event list holds one more event, `head_ref_force_pushed` with no
  `created_at`, and (g) with that `updated_at` the newest `labeled` event was made by `octo-author`
  When the Action runs
  Then every run keeps every block signal a block, fails the step, holds exactly one
  `TEST_INTEGRITY_ACCEPT_IGNORED` message, records no `testIntegrity.accepted` and makes no label-removal call; runs
  (a) to (f) say in that message that the pull request or its labeling events could not be read and log the info
  line `accept label ignored: unreadable`; and run (g) says that the PR author applied the label and logs the info
  line `accept label ignored: author`
  - verify: integration
- **AC-10** Given the first run of AC-5 where the label-removal call rejects, in turn, with an HTTP 403 error whose
  message is `Resource not accessible by integration`, with an HTTP 404 error and with a network error; and run (a)
  of AC-11 where it rejects with that HTTP 403 error
  When the Action runs
  Then the first three runs end as the first run of AC-5 does except for the removal line (the label ignored as
  stale, every block signal a block, the step failed once, the report written and valid), the fourth does not fail
  the step and writes the same report as run (a) of AC-11; all four make exactly one label-removal call and log
  exactly one info line about the failed removal, `accept label not removed: the request failed`, which holds none
  of the error's message and no status number; none logs the line `accept label removed: stale`; and none logs a
  warning or an error about the removal
  - verify: integration
- **AC-11** Given `pull_request` runs for pull request 7 whose payload has `action` `synchronize` and
  `pull_request.updated_at` `2026-10-20T13:00:00Z`, where `Reviewer-1` applied the default accept label at
  `2026-10-20T12:00:00Z`: (a) mode `block` from the `test-integrity` input, a diff with no test-integrity finding,
  the payload's `pull_request.labels` holding the label and the pull request still carrying it; (b) as (a), with the
  payload's labels not holding it; (c) as (a) in mode `warn`; (d) as (a) with `updated_at` `2026-10-20T11:00:00Z`;
  (e) mode `block`, a diff with block findings, and a pull request that does not carry the label; (f) as (a) with
  the `test-integrity` input `warn` and an app policy whose `test_integrity.mode` is `block`; (g) as (a) with the
  payload `action` `labeled`
  When the Action runs
  Then runs (a) and (f) each make exactly one label-removal call, for pull request 7 and the default accept label's
  name, log the info line `accept label removed: stale`, do not fail the step, and write a report with no
  `TEST_INTEGRITY_ACCEPT_IGNORED` message, no `TEST_INTEGRITY_ACCEPTED` message and no `testIntegrity.accepted`, run
  (a) with the same verdict as run (b); runs (b), (c) and (g) make no request for the pull request's author and
  labels, no issue-events request and no label-removal call; run (d) makes no label-removal call and has the same
  verdict as run (b); run (e) makes no issue-events request and no label-removal call, and keeps every block signal
  a block; and every report validates against `schema/report.v2.json`
  - verify: integration
- **AC-12** Given the repository's user documentation
  When `docs/LIMITS.md`, `docs/action.md`, `docs/output.md` and `CHANGELOG.md` are read
  Then the "Not tied to a commit" entry of `docs/LIMITS.md` no longer says the label stays after a later push, and
  says what remains: a push that lands seconds before the label is applied cannot be told apart, because a label
  carries no commit id; a stale label that was not removed, because the token is read-only (a fork pull request) or
  because no run the push started reached the removal (none started, or it was skipped or cancelled), is honoured
  again by a later run that no push started; a `pr-number` run knows no push time, only force pushes; the Accept
  label section of `docs/action.md` no longer says a later push keeps the label, says the label stops counting after
  a push and that the Action removes it, says a push run in `test-integrity: block` looks at the label also with no
  block finding, and names `pull-requests: write` or `issues: write` as what the removal needs; the
  `TEST_INTEGRITY_ACCEPT_IGNORED` row of the code table in `docs/output.md` names the reason that commits were pushed
  after the label was applied; and `CHANGELOG.md` has, under `## [Unreleased]` and under a `###` heading that is
  there today, a line that names CORE-589 and says the Action removes the stale label
  - verify: unit
- **AC-13** Given the repository's security documentation
  When `docs/THREAT-MODEL.md`, `SECURITY.md` and `docs/safety.md` are read
  Then row D1 of `docs/THREAT-MODEL.md` names the token's new write, the removal of one label, the configured accept
  label, from the pull request under review, with the request
  `DELETE /repos/{owner}/{repo}/issues/{n}/labels/{name}`, and says `pull-requests: write` or `issues: write` allows
  it; row D5 names that request, says the label is stale after a push or a later force push, says a failed removal
  never fails the step, and says in its residual that a stale label that was not removed is honoured again by a
  later run that no push started; the data-handling section of `SECURITY.md` names the removal of the configured
  accept label among what the Action does on GitHub with the token; and the "Small token footprint" entry of
  `docs/safety.md` names the removal of the configured accept label, when it is stale, among what the token writes
  - verify: unit

## Constraints

- Core stays pure (AGENTS rule 1): no file, process, network, clock or random access in `packages/core/src`.
  `decideAcceptLabel` is a pure function over plain data; the push time is passed in as data; every GitHub API
  request lives in `packages/action`.
- One new GitHub API request and no other: `DELETE /repos/{owner}/{repo}/issues/{n}/labels/{name}`, asked for at most
  once per run. The staleness rules read the event payload and the event list the label check already reads. No
  network call beyond the GitHub API (AGENTS rule 5); the CLI makes none; no new dependency (AGENTS rule 6).
- The label name in the request is the configured label (the `accept-label` input, or an app policy's label),
  URL-encoded; never a name read from the API or the payload.
- The step never fails because the removal failed, whatever the failure; the failure is one fixed `info` line, and
  the label is still ignored for that run.
- No extra API request when the pull request does not carry the label: the payload's `pull_request.labels`, or the
  pull request read the label check already makes, says so.
- Fail closed: a push time or an event `created_at` that is missing or not an ISO-8601 time, wherever the rules need
  it, means the label is ignored as `unreadable` and every block stays a block. An unreadable time beats stale, and
  an unreadable label is never removed.
- The no-block-finding path of a `synchronize` run reads the mode from the report's `testIntegrity.mode`, as
  `acceptLabelApplies` does, never from the `test-integrity` input alone.
- Where no push time applies (a run other than a `pull_request` run with `action` `synchronize`, or a call of
  `decideAcceptLabel` without one) and the event list holds no `head_ref_force_pushed` event, the decision is exactly
  today's and no timestamp is read: the existing tests that honour a `labeled` event without a `created_at` keep
  passing unchanged.
- `merge_group`, `push` and `pull_request_target` runs and the CLI behave exactly as today.
- No message, report field, comment line or log line of the accept label holds text the GitHub API or the event
  payload returned, other than what they hold today (a validated login when the label is honoured); the new lines
  are fixed sentences, the reason and the configured label.
- Report v2 is the source of truth (AGENTS rule 2): no field or message code is removed, renamed or retyped, no
  message code is added (`TEST_INTEGRITY_ACCEPT_IGNORED` stays), and the new reason is documented in the code table of
  `docs/output.md`.
- Never weaken, skip or delete an existing test (AGENTS rule 4). A pinned fixture or assertion that must change on
  purpose is named in the plan's `## Files` up front and explained in the PR description.
- Every core change ships fixture-based tests, both must-trigger and must-not-trigger, with inputs under `fixtures/`
  and every report a test produces validated with `expectValidReport` (AGENTS rule 3).
- The 400-character rule. The repository checks itself in `test-integrity: block`, and a changed line (added or
  removed) over 400 characters is a `TEST_INTEGRITY_TEXT_TRUNCATED` error only in files whose text the test-integrity
  signals keep: test files, source modules, workflows, `package.json`, pytest configs, and the lines of `dist` that
  esbuild folds from source. Every line added or removed in those files stays under 400 characters; a long run-time
  string is built with `[...].join("")`, because esbuild folds `"a" + "b"` into one line of `dist`. Markdown docs,
  `CHANGELOG.md` and the table rows of `docs/THREAT-MODEL.md` and `SECURITY.md` are not under this rule and may be
  edited even when a row is longer than 400 characters.
- Known pins, updated on purpose and listed in the plan's `## Files` up front when touched: a new message code or a
  schema change re-pins `ac-precision-v030-schema` AC-9, `ac-pyparity2-unchanged` AC-20, `ac-test-sources-docs` AC-16
  and `ac-py-index-docs` AC-19; a new field on every Action report breaks the whole-report goldens `ac-stream-action`
  AC-8 and `ac-stream-adapters` AC-11; a new `###` heading kind under Unreleased breaks
  `ac-release030-changelog-shape` AC-2, so the CHANGELOG line goes under a heading already there.
- A user-visible change gets a line under Unreleased in `CHANGELOG.md`. `docs/LIMITS.md` names what is still missed
  and nothing more. A change that adds a GitHub API request or a new place the Action writes updates
  `docs/THREAT-MODEL.md` in the same pull request.
- `packages/action/dist` is committed: `pnpm build` runs before committing (AGENTS rule 7).
- Commit messages end with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`, with a conventional commit
  title that names the item, such as `fix: ... (CORE-589)`. The pull request says "Part of CORE-585" and
  "Closes CORE-589".
- The plan restates every rule of this SPEC that the build must follow: the build stage reads the plan, never this
  file.
- What GitHub's documentation says, as read on 2026-12-08. The webhook reference describes the `pull_request` action
  `synchronize` as "A pull request's head branch was updated. For example, the head branch was updated from the base
  branch or new commits were pushed to the head branch.", and lists `pull_request.updated_at` as a required string
  with no description. The GraphQL reference describes a pull request's `updatedAt` as "Identifies the date and time
  when the object was last updated." The issue event reference describes `head_ref_force_pushed` as "The pull
  request's HEAD branch was force pushed.", available for pull requests in the REST API for issue events, and an
  event's `created_at` as "The timestamp indicating when the event occurred." The REST reference for "Remove a label
  from an issue" says the request needs "Issues" or "Pull requests" repository permissions (write) and "returns a 404
  Not Found status if the label does not exist". The page on re-running workflows says a re-run uses "the same
  GITHUB_SHA (commit SHA) and GITHUB_REF (git ref) of the original event that triggered the workflow run". These
  pages do not contradict reading `updated_at` of a `synchronize` payload as the push time, and they do not state it.

## Assumptions

- GitHub's webhook reference gives `pull_request.updated_at` no meaning beyond its type (Constraints). The push rule
  rests on behaviour GitHub does not document: that the `updated_at` of a `synchronize` payload is never earlier than
  the newest labeling event made before the push. If it could be earlier, a label applied before the push would
  still count. The decisions say to stop only if the docs contradict the rule; they do not, so this SPEC goes on and
  records the gap here for a person to challenge.
- A re-run of a job receives the payload of the original event, as the decisions state. GitHub's page on re-running
  workflows names the commit and the ref only (Constraints); the payload is not checked this run.
- Times are compared as instants. GitHub's form `YYYY-MM-DDTHH:MM:SSZ` is accepted; what else counts as an ISO-8601
  time is the plan's choice, as long as the unreadable values of AC-3 and AC-9 are refused.
- The force-push rule uses the same comparison as the push rule: the label counts only when its newest `labeled`
  event is strictly later than every `head_ref_force_pushed` event, so a force push in the same second makes it
  stale (AC-2). The decisions say "later"; the same second is read on the fail-closed side.
- A `head_ref_force_pushed` event whose `created_at` cannot be read makes the label `unreadable` (AC-3), by the
  fail-closed rule the decisions give for the `labeled` event.
- An unreadable time beats stale in both directions (AC-3): a stale push time with an unreadable force-push event,
  and an unreadable push time with a force-push event that is later than the label. The decisions name the rule; the
  second direction is this SPEC's reading of it.
- Staleness is judged only for a label that would otherwise count. A label ignored today as `author`, `not-user`,
  `no-event` or `unreadable` keeps that reason and is not removed (AC-1, AC-9): it can lower no block in any run.
- Only the reason `stale` leads to a removal.
- The decisions say the label is removed "with one call". This SPEC reads that as one removal asked for per run, not
  as an exemption from the request policy every GitHub API request of the Action goes through today (a timeout, and
  one retry on a 5xx, a network error or a rate limit). A retried removal that succeeds removes the stale label,
  which is what the decisions want; a plain 403 or a 404 is not retried today (AC-7).
- On a run with no block finding nothing about the label reaches the report and nothing fails the step, whatever the
  reads and the removal return: the report of run (a) of AC-11 holds no accept-label message. The decisions do not
  say whether such a run should add `TEST_INTEGRITY_ACCEPT_IGNORED`; adding it would turn a passing report into a
  warning, so it is left out. The log line `accept label removed: stale` is then the only trace of the removal.
- On a `synchronize` run with no block finding, the Action learns from the payload's `pull_request.labels` whether
  to ask at all. A payload label list that is missing or not a list of named labels does not say the pull request
  lacks the label, so the Action then reads the pull request once, as the label check does today.
- A run that consults the label makes at most the requests the label check makes today (one read of the pull
  request, the issue-events pages) plus the one removal.
- The words of the two new log lines, `accept label removed: stale` and
  `accept label not removed: the request failed`, are this SPEC's choice, in the form of the existing lines
  `accept label ignored: <reason>` and `accept label honoured`. The decisions ask only for one fixed info line on a
  failure.
- Passing the configured name to Octokit's remove-label operation yields the URL-encoded path of AC-7; the plan
  confirms it or encodes the name itself.
- GitHub matches the label name in the removal request without regard to letter case, as it does elsewhere for
  labels (AC-6). Not checked this run; if it does not, the removal answers 404, which is the fixed info line, and the
  label is still ignored for that run.
- The removal can race with a reviewer who applies the label again between the run's read of the events and its
  removal request: the fresh label is removed and the reviewer applies it once more. This is on the fail-closed side
  and is not named in `docs/LIMITS.md`, which lists only what is still missed.
- With the default `GITHUB_TOKEN` the removal starts no new workflow run. With another token it starts one
  `unlabeled` run where the workflow listens for it; that run finds no label and removes nothing, so there is no
  loop. Not checked this run against GitHub's documentation.
- The decisions give the second remaining limit for a read-only token only. AC-12 words it wider, for any stale
  label that was not removed, because the same thing happens when no run of the push reached the removal: the
  repository's quick start puts a pull request's runs in one `concurrency` group with `cancel-in-progress`, so a
  `labeled` run for any other label can cancel the push's run before it removes the label, and that `labeled` run
  then honours the old label for the new commits; a push the workflow skips (a `paths` filter, `[skip ci]`, no
  `synchronize` in its `types`) or a push made while the pull request is closed starts no such run at all. The rule
  that `docs/LIMITS.md` names what is still missed asks for it. A person decides whether the wider wording stays, and
  whether this gap needs more than a line in the docs.
- The fix hints of `TEST_INTEGRITY_ACCEPTED` ("remove the label if a later push should be judged again", pinned by
  `packages/core/test/ac-review-1101-small.test.ts`) and of `TEST_INTEGRITY_ACCEPT_IGNORED` stay as they are; the
  new message text itself says the label must be applied again, and the hint still helps where the label was not
  removed.
- The `github-token` description in `action.yml`, and the `github-token` row of the inputs table in
  `docs/action.md`, say what the token reads for the accept label and stay true; the decisions list neither, so no
  criterion asks for a change there. The Accept label section of `docs/action.md` carries the new permission.
- No report field holds the reason: it shows in the message text and in the info line, so no schema change and no
  re-pin of the schema tests is expected. If the build finds otherwise, the known pins in Constraints apply.
- No existing Action test sends a payload with `action` `synchronize` or an event list with a
  `head_ref_force_pushed` event (searched this run), so the existing accept-label tests reach none of the new paths.
- The repository's `test` script is `vitest run` and there is no end-to-end runner, so every criterion is verified
  at unit or integration level; the Action ones run through the existing Action test harness with a fake GitHub API.
