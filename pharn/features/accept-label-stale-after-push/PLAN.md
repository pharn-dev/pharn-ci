---
spec_id: accept-label-stale-after-push
spec_content_hash: d0927a55dd82c81803d98e2c7e5e17ff8ea99f7d648f3da641c52b1ce010eb3a
applied_lessons: none
---

## Approach

> ADVISORY: model work. The verdicts named here come from the floor checkers, not from this plan. The build reads
> this plan, never the SPEC, so every rule of the SPEC the build must follow is restated here.

> Re-plan (round 3, from `PLAN.r2.md`). The two findings of round 2 triaged `replan` are addressed: G2-2 (a fraction
> shorter than three digits is padded on the right before it is cut, so `.5` is 500 ms, and a planned test pins it:
> Core step 1 and `## Steps`) and G2-3 (the `docs/LIMITS.md` sentence on a push run that cannot read what it needs is
> reworded to what the build does: the label is not removed on either path, only the block path reports it as
> unreadable, and a read fails whether or not it was retried: Acceptance mapping, AC-12). G2-1 was triaged `proceed`
> (the commit trailer the SPEC requires). Everything else stands as in round 2 (which addressed G1-3 and G1-4 of
> round 1).

CORE-589 (N6.1, part of CORE-585). In `test-integrity: block` the accept label (`pharn/accepted`, the `accept-label`
input, or an app policy's `test_integrity.accept_label`) signs off block findings today for the pull request as a
whole. After this change the label is **stale** after a push, and the Action **removes** a stale label from the pull
request, so a later run that no push started cannot honour it either.

Live state read this run (base `3019cf9f`):

- `packages/core/src/acceptLabel.ts` holds `AcceptIgnoredReason = "author" | "not-user" | "no-event" | "unreadable"`,
  `decideAcceptLabel({ label, authorLogin, events })` (newest `labeled` event for the label, compared
  case-insensitively, decides; actor checks), `acceptLabelApplies(report)` (mode `block` and a block signal or a
  liftable unreadable error), `ignoreAcceptLabel(report, label, reason)` with the `IGNORED_BECAUSE` table, and
  `carriesAcceptLabel(labels, label)`. Core may not use `Date` (biome.json bans the global in `packages/core`).
- `packages/core/src/dependencies/registry.ts` already holds a time parser: a private `daysFromCivil(year, month,
  day)` (Hinnant's `days_from_civil`, lines ~59-67) and the exported `parseIsoTime(text: string): number | null`
  (lines ~69-95), used by `earliest()` for npm and PyPI first-publish times and pinned by
  `packages/core/test/dependencies-registry.test.ts` ("parses ISO 8601 times by hand") and
  `packages/core/test/dependencies-growth.test.ts`. Its regex `ISO_TIME` is lax on purpose, for registry answers: it
  accepts a date with no time (`2026-10-20`), a space instead of `T`, no seconds, no zone (read as UTC, PyPI's form),
  an offset (`+02:00`), any day 01-31 in any month (`2026-02-31` becomes 3 March), second 60, and surrounding
  whitespace (`text.trim()`); it takes a `string` only and returns `null`.
- `packages/action/src/accept-label.ts` holds `applyAcceptLabel(deps, report, label, pullNumber)`: it reads
  `getPullRequestSignoff` (author and labels), then `listIssueEvents` in at most 10 pages, then `decideAcceptLabel`,
  and logs `accept label ignored: <reason>` or `accept label honoured`.
- `packages/action/src/run.ts` line ~513: `signoffNumber = eventName === "pull_request" && pr ? pr.number :
  target?.number`, then the policy label, then `applyAcceptLabel(deps, checked, label, signoffNumber)`. The
  `ActionContext.payload` type has no `action` and `pull_request` has no `updated_at` field yet; the `GitHubApi`
  interface has no label-removal call.
- `packages/action/src/api.ts` `createGitHubApi` builds Octokit lazily; `index.ts` wraps every request in
  `withRequestPolicy` (`packages/action/src/request-policy.ts`, read this run: 30 s timeout, one retry on a 5xx, a
  network error, a 429 or a rate-limit 403; a plain 403, any other 4xx and a timed-out request are final, never
  retried).
- Verified in round 1 with the installed `@actions/github`: `octokit.rest.issues.removeLabel({ owner: "acme", repo:
  "demo", issue_number: 42, name: "team/tests ok" })` sends `DELETE
  https://api.github.com/repos/acme/demo/issues/42/labels/team%2Ftests%20ok`. So passing the configured name to
  Octokit yields the URL-encoded path of AC-7; the build does not encode it by hand (that would double-encode).
- No existing Action test sends a payload `action` `synchronize` or a `head_ref_force_pushed` event, so the existing
  accept-label tests reach none of the new paths.

### Core (pure; AGENTS rule 1)

1. **A strict time parser in a new module `packages/core/src/isoInstant.ts`, sharing the calendar arithmetic with the
   registry parser (G1-3, chosen on purpose).**
   - **Why not reuse `parseIsoTime`.** The SPEC's fail-closed rule refuses any time that is not GitHub's form, and
     `parseIsoTime` is lax for registry answers (live state above). Its laxness would fail open here: a push time
     `2026-10-20` (date only) reads as midnight, so a label applied at noon, before a push later that day, would count;
     `2026-02-31` and second 60 are accepted. Making `parseIsoTime` strict instead would change what the dependency
     check reads from PyPI (no zone) and npm, a behaviour change outside this SPEC. So the accept label gets its own
     strict parser and `parseIsoTime` keeps its behaviour byte for byte.
   - **What is shared.** `daysFromCivil` moves, unchanged, from `registry.ts` into `isoInstant.ts` as an export, and
     `registry.ts` imports it (`import { daysFromCivil } from "../isoInstant.js";`, as other `dependencies/` modules
     import `../text.js`) and deletes its private copy. Nothing else in `registry.ts` changes: `ISO_TIME`,
     `parseIsoTime` and `earliest` stay. `dependencies-registry.test.ts` and `dependencies-growth.test.ts` are the
     regression for the move and pass unchanged.
   - `parseIsoInstant(value: unknown): number | undefined`, the instant in milliseconds since 1970-01-01T00:00:00Z, or
     `undefined` when unreadable. No `Date`, `Intl` or clock (banned in core): pure arithmetic, through
     `daysFromCivil`.
   - Accepted form, and nothing else: a string of at most 40 characters matching
     `^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.(\d{1,9}))?Z$` (GitHub's `YYYY-MM-DDTHH:MM:SSZ`, with an
     optional fraction), never trimmed. Month 01-12, day 01 to the month's length (leap years: divisible by 4 and not
     by 100, or by 400), hour 00-23, minute 00-59, second 00-59. Anything else is `undefined`: a non-string (the
     number 0, `undefined`, `null`), the empty string, `not-a-time`, `yesterday`, `soon`, a date with no time, a space
     instead of `T`, no zone, an offset such as `+02:00`, a lower-case `t` or `z`, surrounding whitespace, a 30
     February.
   - Instant: `daysFromCivil(year, month, day)` times 86 400 000, plus the time of day, plus the fraction in
     milliseconds. **The fraction digits are a decimal fraction of a second (G2-2):** pad them on the right with zeros
     to three digits, then keep the first three, and read those as milliseconds. So `.5` is 500 ms, `.05` is 50 ms,
     `.10` is 100 ms, `.123` is 123 ms and `.123999` is 123 ms (more digits are cut, never rounded: two times in the
     same millisecond compare equal, which reads as stale, the fail-closed side). Never read the digits as a whole
     number of milliseconds (`.5` as 5 ms would order `12:00:00.5Z` before `12:00:00.10Z`, which can fail open).
2. **`AcceptIgnoredReason` gains `"stale"`** (additive; the message code stays `TEST_INTEGRITY_ACCEPT_IGNORED`; no
   report field, no schema change).
3. **`decideAcceptLabel(input: { label: string; authorLogin: string; events: unknown; push?: { at?: unknown } })`**.
   `push` present means "a push started this run"; `push.at` is the push time as the payload gave it (any value). The
   order of judgement:
   1. Exactly today's steps first: events not a list → `unreadable`; no `labeled` event for the label → `no-event`;
      actor not an object, type not a string → `unreadable`; type not `User` → `not-user`; login not `GITHUB_LOGIN`
      → `unreadable`; login is the author's → `author`. A label ignored for any of these keeps that reason; staleness
      is judged only for a label that would otherwise count.
   2. Collect every event that is a record with `event === "head_ref_force_pushed"` (anywhere in the list).
   3. **No `push` and no force-push event → `{ honoured: true, by: login }` exactly as today, and no timestamp is
      read** (so the existing tests that honour a `labeled` event without `created_at` keep passing unchanged).
   4. Otherwise read every time the rules need, before judging any: the newest `labeled` event's `created_at`; when
      `push` is present, `push.at`; every force-push event's `created_at`. Any of them `parseIsoInstant` cannot read
      → `unreadable` (**an unreadable time beats stale**, in both directions: a stale push with an unreadable
      force-push event, and an unreadable push time with a force-push event later than the label).
   5. **Stale** when `push` is present and `pushTime >= labelTime` (the label counts only when strictly later than the
      push), or when any force-push event has `forcePushTime >= labelTime` (a force push in the same second makes it
      stale). → `{ honoured: false, reason: "stale" }`.
   6. Otherwise `{ honoured: true, by: login }`.
4. **`IGNORED_BECAUSE.stale`** = `commits were pushed after the label was applied, so the label must be applied
   again`. The full message is then exactly `The accept label "<label>" was ignored: commits were pushed after the
   label was applied, so the label must be applied again.` (`warn`, inserted after the `TEST_INTEGRITY_TI*` messages
   as for every reason; it names the configured label only, no login, nothing from the API). The four existing texts
   do not change, so the five texts differ. The fix hints of `TEST_INTEGRITY_ACCEPTED` and
   `TEST_INTEGRITY_ACCEPT_IGNORED` do not change.

### Action

5. **`ActionContext.payload`** (run.ts) gains `action?: unknown`, and `payload.pull_request` gains
   `updated_at?: unknown` (both untrusted; `labels?: unknown` is already there). `github.context.payload` already
   carries both at run time.
6. **`GitHubApi.removeLabel(issueNumber: number, name: string): Promise<void>`** (run.ts interface, doc comment: the
   one write the accept label makes, `DELETE /repos/{owner}/{repo}/issues/{n}/labels/{name}`, only for the configured
   label and only when it is stale) and its implementation in `api.ts`: `connect()`, then
   `await octokit.rest.issues.removeLabel({ owner, repo, issue_number: issueNumber, name })`. One request per call
   (the request policy of `index.ts` still applies: a 5xx, network error or rate limit is retried once, as for every
   request; a plain 403 and a 404 are final and reject).
7. **The push**, computed in run.ts next to `signoffNumber`: only when `deps.context.eventName === "pull_request"`,
   the payload has a `pull_request`, and `deps.context.payload.action === "synchronize"`:
   `push = { at: pr.updated_at, labels: pr.labels }`; otherwise `undefined`. A `labeled` run, any other payload
   action, a `pr-number` run (`workflow_run`, `workflow_dispatch`), `push`, `merge_group` and `pull_request_target`
   runs get no push. `applyAcceptLabel(deps, checked, label, { pullNumber: signoffNumber, push })`.
8. **`applyAcceptLabel(deps, report, label, run: { pullNumber: number | undefined; push?: { at: unknown; labels:
   unknown } })`** (accept-label.ts). `label` is the configured label (input, or the app policy's after
   `validateAcceptLabel`), already folded to `pharn/accepted` for a default spelling.
   - `labelled = withAcceptLabel(report, label)`; `pullNumber === undefined` → return `labelled` (as today).
   - **Block path** (`acceptLabelApplies(labelled)`, unchanged condition): as today (read the pull request, ignore as
     `unreadable` when its author or labels cannot be read, return `labelled` with no request and no message when it
     does not carry the label, read the events, ignore as `unreadable` when they cannot be read), then
     `decideAcceptLabel({ label, authorLogin, events, ...(push ? { push: { at: push.at } } : {}) })`. Not honoured →
     `deps.info("accept label ignored: <reason>")` and `ignoreAcceptLabel(labelled, label, reason)` as today; **when
     the reason is `stale`, then `await removeStale()`** (below). Honoured → `accept label honoured` and
     `acceptTestIntegrity` as today.
   - **Sweep path** (new): not the block path, `push` present, and `labelled.testIntegrity.mode === "block"` (the mode
     the report holds, so a `block` an org policy sets counts; never the `test-integrity` input alone). Then:
     `carriesAcceptLabel(push.labels, label) === false` → return `labelled`, no request at all. Otherwise (`true`, or
     `"unreadable"` because the payload list is missing or not a list of named labels) read the pull request once with
     `getPullRequestSignoff`; a rejection, an unreadable author or labels, or a pull request that does not carry the
     label → return `labelled`. Read the events (same `readEvents`); unreadable → return `labelled`. Decide with
     `push`; only `stale` → `await removeStale()`. **The sweep path never changes the report** (no
     `TEST_INTEGRITY_ACCEPT_IGNORED`, no `TEST_INTEGRITY_ACCEPTED`, no `testIntegrity.accepted`, same verdict) **and
     logs nothing but the removal line**.
   - Anything else (not block path, no push or mode not `block`) → return `labelled`, no request (as today).
   - **`removeStale()`**: `try { await deps.api.removeLabel(pullNumber, label); deps.info("accept label removed:
     stale"); } catch { deps.info("accept label not removed: the request failed"); }`. The name is always the
     configured `label`, never a name read from the API or the payload (AC-6: configured `team/tests-ok` while
     GitHub spells it `Team/Tests-OK` → the request names `team/tests-ok`). The failure line is fixed: no error
     message, no status number; never `deps.warning`, never `setFailed`, never a throw. The report of the run is the
     one computed before the removal; the step's result is what the findings alone decide.
   - At most one removal per run (applyAcceptLabel runs once per run). A run that consults the label makes at most
     today's requests (one pull request read, the event pages) plus the one removal.
   - `Reads` becomes `Pick<ActionDeps, "api" | "info">` as today (the removal uses `api` and `info` only).

### Docs (Markdown; the 400-character rule does not apply to Markdown, CHANGELOG or table rows)

9. Rewrite the docs named in `## Files` as listed there, with the wording AC-12 and AC-13 require (restated in
   `## Acceptance mapping`). `pnpm build` rebuilds `packages/action/dist/index.js` (AGENTS rule 7).

## Applied lessons

- none — `node pharn/floor/check-lessons-index.mjs . --verdict` printed `NO_CANON`: this project has no promoted
  lessons in `pharn/memory-bank/lessons-learned.md`, so there is nothing to apply.

## Steps

- Write `packages/core/src/isoInstant.ts`: the exported `daysFromCivil` (moved unchanged from `registry.ts`, with its
  doc comment) and `parseIsoInstant`, with a doc comment naming the accepted form, how a fraction becomes milliseconds
  (padded on the right to three digits, then cut), that core reads no clock, and why it is stricter than
  `parseIsoTime` (fail closed on anything but GitHub's form).
- In `packages/core/src/dependencies/registry.ts`: delete the private `daysFromCivil` and import it from
  `../isoInstant.js`; change nothing else (`ISO_TIME`, `parseIsoTime`, `earliest` keep their text and behaviour).
- In `packages/core/src/acceptLabel.ts`: add `"stale"` to `AcceptIgnoredReason`; add the optional `push` input to
  `decideAcceptLabel` and the force-push and push rules in the order of Approach step 3 (keep the existing early
  returns byte-for-byte in behaviour); add `IGNORED_BECAUSE.stale`; update the doc comments (`decideAcceptLabel`
  names both rules, fail-closed, and that no time is read when neither applies).
- In `packages/action/src/run.ts`: extend `ActionContext.payload` (`action?: unknown`, `pull_request.updated_at?:
  unknown`); add `removeLabel` to `GitHubApi` with its doc comment; compute `push` beside `signoffNumber` and pass
  `{ pullNumber: signoffNumber, push }`; update the comment above the call.
- In `packages/action/src/api.ts`: implement `removeLabel` with `octokit.rest.issues.removeLabel`.
- In `packages/action/src/accept-label.ts`: the new `run` argument, the sweep path, `removeStale()`, and the doc
  comment of `applyAcceptLabel` (when the label is looked at now, and the one write).
- Fixtures and the build's own fixture-based tests (AGENTS rule 3, must-trigger and must-not-trigger, every report
  validated with `expectValidReport`): `fixtures/accept-label/events-reviewer-noon.json` (an earlier `labeled` `bug`
  event by `octo-author` at `2026-10-20T09:00:00Z`, then `labeled` `pharn/accepted` by `Reviewer-1`, type `User`, at
  `2026-10-20T12:00:00Z`), `events-force-pushed-after.json` (the same plus `head_ref_force_pushed` at
  `2026-10-20T12:30:00Z`), `events-force-pushed-before.json` (the same with the force push at
  `2026-10-20T11:30:00Z`); `packages/core/test/accept-label-stale.test.ts` reads them through `decideAcceptLabel` and
  `ignoreAcceptLabel` (stale with a later push and with the later force push; honoured with an earlier push, with the
  earlier force push, and with no push and no force push even when the `labeled` event has no `created_at`; the
  `stale` message validates); `packages/core/test/iso-instant.test.ts` covers `parseIsoInstant` (GitHub's form, the
  epoch, a leap day; the fraction, pinned exactly (G2-2): `2026-10-20T12:00:00.5Z` is 500 ms after
  `2026-10-20T12:00:00Z` and later than `2026-10-20T12:00:00.10Z` (100 ms), `.05` is 50 ms, `.123456789` is 123 ms,
  and `.1234` equals `.123`; refusals: 30 February, 29 February 2025, hour 24, second 60, an offset, lower-case `z`,
  `""`, `0`, `undefined`, `not-a-time`, `yesterday`, `soon`, and the lax forms `parseIsoTime` accepts: a date with no
  time, a space instead of `T`, no zone, surrounding whitespace; ordering of two instants one second apart).
- Docs: LIMITS, action, output, safety, THREAT-MODEL D1 and D5, SECURITY, CHANGELOG (Acceptance mapping, AC-12 and
  AC-13).
- `pnpm build`, then `pnpm lint` and `pnpm test`. Every added or removed line in source, test, workflow or
  `package.json` files stays under 400 characters; a long run-time string is built with `[...].join("")`, never
  `"a" + "b"` (esbuild folds that into one long `dist` line).
- Commit title `fix: the accept label is stale after a push, and the Action removes it (CORE-589)`, the message ending
  with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`; the pull request says "Part of CORE-585" and
  "Closes CORE-589".

## Files

- `packages/core/src/isoInstant.ts` — new: the exported `daysFromCivil` moved from `registry.ts`, and `parseIsoInstant(value: unknown): number | undefined`, the strict pure parser of GitHub's ISO-8601 UTC times
- `packages/core/src/dependencies/registry.ts` — the private `daysFromCivil` deleted and imported from `../isoInstant.js`; `parseIsoTime` and everything else unchanged
- `packages/core/src/acceptLabel.ts` — `"stale"` in `AcceptIgnoredReason`, the optional `push` input of `decideAcceptLabel`, the push and force-push rules, `IGNORED_BECAUSE.stale`
- `packages/action/src/run.ts` — `ActionContext.payload.action` and `pull_request.updated_at`, `GitHubApi.removeLabel`, the push computed beside `signoffNumber` and passed to `applyAcceptLabel`
- `packages/action/src/api.ts` — `removeLabel(issueNumber, name)` through `octokit.rest.issues.removeLabel`
- `packages/action/src/accept-label.ts` — the `run` argument with `push`, the sweep path of a `synchronize` run with no block finding, the stale removal and its two fixed info lines
- `packages/action/dist/index.js` — rebuilt with `pnpm build` (AGENTS rule 7)
- `fixtures/accept-label/events-reviewer-noon.json` — new: Reviewer-1 applies `pharn/accepted` at 2026-10-20T12:00:00Z
- `fixtures/accept-label/events-force-pushed-after.json` — new: the same, with a `head_ref_force_pushed` event at 2026-10-20T12:30:00Z
- `fixtures/accept-label/events-force-pushed-before.json` — new: the same, with a `head_ref_force_pushed` event at 2026-10-20T11:30:00Z
- `packages/core/test/accept-label-stale.test.ts` — new: fixture-based must-trigger and must-not-trigger tests of the push and force-push rules, reports validated with `expectValidReport`
- `packages/core/test/iso-instant.test.ts` — new: `parseIsoInstant` accepted and refused values, and the fraction read as a decimal fraction of a second
- `docs/LIMITS.md` — "Not tied to a commit" rewritten to what remains, including a push run that cannot read what it needs (AC-12, G1-4, G2-3)
- `docs/action.md` — the Accept label section: the label stops counting after a push and the Action removes it, a push run in block looks also with no block finding, the token it needs (AC-12)
- `docs/output.md` — the `TEST_INTEGRITY_ACCEPT_IGNORED` row names the stale reason (AC-12)
- `docs/safety.md` — "Small token footprint" names the removal of the stale configured accept label (AC-13)
- `docs/THREAT-MODEL.md` — rows D1 and D5: the new write, the stale rules, the fail-open removal and the residual (AC-13)
- `SECURITY.md` — Data handling names the removal of the configured accept label among what the Action does with the token (AC-13)
- `CHANGELOG.md` — one line under `## [Unreleased]`, `### Changed`, naming CORE-589 (AC-12)

### Explicitly not touched

- `schema/report.v2.json` — no field, no message code; `AcceptIgnoredReason` is not in the report
- `schema/report.v1.json` — never changed
- `packages/core/src/report.ts` — no report type changes
- `packages/core/src/index.ts` — already exports `decideAcceptLabel`, `ignoreAcceptLabel` and the `AcceptIgnoredReason` type; the build's tests import `isoInstant.js` directly
- `packages/core/src/fix/table.ts` — the hints of `TEST_INTEGRITY_ACCEPTED` and `TEST_INTEGRITY_ACCEPT_IGNORED` stay
- `packages/core/test/dependencies-registry.test.ts` — the regression for the `daysFromCivil` move; passes unchanged
- `packages/core/test/dependencies-growth.test.ts` — the regression for `parseIsoTime`'s length guard; passes unchanged
- `action.yml` — no new input; the `github-token` description stays (SPEC assumption)
- `packages/action/src/index.ts` — the request policy wraps the new call already
- `packages/action/src/request-policy.ts` — no exemption for the removal
- `packages/cli` — the CLI never honours the label and makes no request
- `packages/action/test/harness.ts` — the AC tests add `removeLabel` to their own fake APIs
- `fixtures/golden/report.json` — a default `pull_request` run (no payload `action`) is unchanged
- `packages/action/dist/typescript.js` — `typescript5` is not bumped
- every existing test under `packages/*/test` — none is weakened, skipped or edited; the existing accept-label tests send no `synchronize` payload and no force-push event and pass unchanged

## Acceptance mapping

- **AC-1** → Approach 3 (step 5, push rule): push `12:00:01Z` and `12:00:00Z` against a label at `12:00:00Z` →
  `stale` (`>=`), `11:59:59Z` → honoured by `Reviewer-1`; the author's list → `author` (step 1 runs before any time).
- **AC-2** → Approach 3 (force-push rule, no push): force push `12:00:01Z` / `12:00:00Z` → `stale`, `11:59:59Z` →
  honoured.
- **AC-3** → Approach 1 and 3 (step 4): `push: {}` / `{ at: "not-a-time" }` / `{ at: "" }` / `{ at: 0 }` →
  `unreadable`; label `created_at` missing or `yesterday` with a push → `unreadable`; a force-push event with no
  `created_at`, with or without a push → `unreadable`; push `not-a-time` with a force push later than the label →
  `unreadable` (unreadable beats stale).
- **AC-4** → Approach 4: `ignoreAcceptLabel(blockReport, "team/tests-ok", "stale")` adds exactly one
  `TEST_INTEGRITY_ACCEPT_IGNORED` `warn` message, text `The accept label "team/tests-ok" was ignored: commits were
  pushed after the label was applied, so the label must be applied again.`, different from the four others; signals
  untouched, verdict `fail`, valid against the schema.
- **AC-5** → Approach 7 and 8 block path: a `synchronize` payload with `updated_at` `13:00:00Z` / `12:00:00Z` → stale:
  blocks stand, `fail`, one ignored message (no login), info `accept label ignored: stale` then
  `accept label removed: stale`, one `removeLabel(7, "pharn/accepted")`; `11:00:00Z` (a re-run of the push's job after
  a later sign-off) → honoured, no removal.
- **AC-6** → Approach 8 `removeStale()` names the configured label: input `team/tests-ok`, and an app policy's
  `team/tests-ok` with the input at its default (run.ts already folds the policy label into `label`), while GitHub
  spells `Team/Tests-OK` → stale, one `removeLabel(7, "team/tests-ok")`.
- **AC-7** → Approach 6: `createGitHubApi(...).removeLabel(42, "team/tests ok")` over a real Octokit with a captured
  `fetch` sends one `DELETE .../repos/acme/demo/issues/42/labels/team%2Ftests%20ok` (verified in round 1); a 200
  resolves, a 403 rejects (a plain 403 is not retried).
- **AC-8** → Approach 3 and 7: (a) payload `labeled` → no push, no force push → honoured; (b) `labeled` with a force
  push at `12:30:00Z` → stale, removal; (c) a `pr-number` run on `workflow_run` with that force push → stale, removal
  on pull request 42 (no push; pr-number runs know only force pushes); (d) force push at `11:30:00Z` → honoured.
- **AC-9** → Approach 3 step 1 and 4 through the Action: (a) no `updated_at` (`push.at` undefined), (b) `soon`, (c)
  `0`, (d) label without `created_at`, (e) `yesterday`, (f) a force-push event without `created_at` → `unreadable`,
  info `accept label ignored: unreadable`, no removal; (g) the author applied it → `author`, info
  `accept label ignored: author`, no removal. Blocks stand, step fails, one ignored message, no `accepted`.
- **AC-10** → Approach 8 `removeStale()` catch: a 403 (`Resource not accessible by integration`), a 404 and a network
  error → one info line `accept label not removed: the request failed` (no message text, no status), no
  `accept label removed: stale`, no warning, no error, the step failed once by the findings and the report written
  and valid; the AC-11 (a) run with a 403 → step not failed, same report as AC-11 (a).
- **AC-11** → Approach 8 sweep path: (a) block mode from the input, no finding, payload labels and the pull request
  carry the label → one `removeLabel(7, "pharn/accepted")`, info `accept label removed: stale`, step passes, report
  without accept messages or `accepted`, same verdict as (b); (b) payload labels without it → no
  `getPullRequestSignoff`, no `listIssueEvents`, no removal; (c) mode `warn` → nothing asked; (d) `updated_at`
  `11:00:00Z` → not stale, no removal, same verdict as (b); (e) block findings and a pull request without the label
  → the block path, no events request, no removal, blocks stand; (f) input `warn`, app policy mode `block` → the
  report's `testIntegrity.mode` is `block` → as (a); (g) payload `labeled` → no push, no sweep, nothing asked.
- **AC-12** → docs:
  - `docs/LIMITS.md`, "What the accept label misses", the **Not tied to a commit** entry no longer says the label stays
    after a later push. It says what remains: a label carries no commit id, so the Action compares times, and a push
    that lands seconds before the label is applied cannot be told apart from one after it; a stale label that was not
    removed, because the token is read-only (a fork pull request) or because no run the push started reached the
    removal (none started, or it was skipped or cancelled), is honoured again by a later run that no push started; a
    `pr-number` run knows no push time, only force pushes.
  - Then, as its own sentence in the same entry, after the sentences above and leaving their wording intact (G1-4,
    reworded for G2-3 to what the build does): a push run that reaches the label but cannot read what it needs — the
    pull request or its issue events (a read that fails, whether or not the Action retried it), or a time (the push
    time, or the labeling event's time, missing or not in GitHub's form) — does not remove the label, so a later run
    that no push started honours it again for the new commits; this holds whether or not the push run has a block
    finding, and only a push run with a block finding also says in its report that the label was ignored as
    unreadable. The sentence must not say that a run with no block finding reports or logs anything about the label,
    and must not say a failed read was always retried (a plain 403, another 4xx and a timeout are never retried).
    (Not named there, because a later run is no better off: an event list over 1,000 events, already its own entry,
    and an unreadable force-push event time, which every later run reads too.) Do not split or reword the phrases
    AC-12 requires ("a push that lands seconds before", "a label carries no commit id", "read-only", "no run the push
    started reached the removal", "a later run that no push started", "knows no push time, only force pushes").
  - `docs/action.md`, Accept label section: replace the "Not tied to a commit" bullet (no longer "a later push keeps
    the label") with a bullet saying the label stops counting after a push (a `synchronize` run counts it only when it
    was applied after the push; a force push after it makes it stale on every run) and that the Action removes the
    stale label from the pull request; the "When it is looked at" bullet adds that a push run (`synchronize`) in
    `test-integrity: block` looks at the label also with no block finding, so a stale label is removed; the "Token"
    bullet names `pull-requests: write` or `issues: write` as what the removal needs (the quick start's
    `pull-requests: write` has it; a read-only token, such as a fork pull request's, cannot remove it). Keep the link
    to `docs/LIMITS.md`.
  - `docs/output.md`: the `TEST_INTEGRITY_ACCEPT_IGNORED` row adds the reason "commits were pushed after the label was
    applied (the Action then removes the label)".
  - `CHANGELOG.md`: under `## [Unreleased]`, under the existing `### Changed` heading (never a new `###` heading kind),
    a line naming CORE-589 that says the accept label stops counting after a push and the Action removes the stale
    label from the pull request.
- **AC-13** → security docs:
  - `docs/THREAT-MODEL.md` row D1: the token's new write, the removal of one label, the configured accept label, from
    the pull request under review, with `DELETE /repos/{owner}/{repo}/issues/{n}/labels/{name}`, which
    `pull-requests: write` or `issues: write` allows. Row D5: names that request; the label is stale after a push (a
    `synchronize` run whose `pull_request.updated_at` is not earlier than the newest labeling event) or after a later
    force push (`head_ref_force_pushed`); an unreadable time is `unreadable`, never removed; a failed removal is one
    fixed info line and never fails the step; the residual replaces "The label is not tied to a commit." with: a stale
    label that was not removed is honoured again by a later run that no push started. Cite only test names that exist
    (the new AC test titles once `/pharn-test` has written them, or none).
  - `SECURITY.md`, Data handling, the "Repo owner/name, PR number, base and head SHAs or refs" row: add the removal of
    the configured accept label from the pull request when it is stale
    (`DELETE /repos/{owner}/{repo}/issues/{n}/labels/{name}`, needs `pull-requests: write` or `issues: write`).
  - `docs/safety.md`, "Small token footprint": name the removal of the configured accept label, when it is stale,
    among what the token writes (next to "It updates only a comment its own login wrote").

## Risks & open questions

- **Rules the build must keep (restated from the SPEC).** Core stays pure: no file, process, network, clock (`Date`)
  or random access in `packages/core/src`; the push time comes in as data. One new GitHub API request, the removal,
  at most once per run; no other request, no network call beyond the GitHub API, the CLI makes none, no new
  dependency. The removal names the configured label only, URL-encoded (by Octokit). The step never fails because of
  the removal. No extra API request when the payload's `pull_request.labels` (sweep path) or the pull request read
  (block path) says the label is absent. Fail closed: a missing or non-ISO time wherever the rules need it →
  `unreadable`, never removed; unreadable beats stale. Where no push applies and the list holds no force-push event the
  decision is exactly today's and no timestamp is read. `merge_group`, `push`, `pull_request_target` and the CLI
  behave exactly as today. No message, field, comment line or log line holds API or payload text beyond today's
  validated login when honoured. No field or message code added, removed, renamed or retyped. Never weaken, skip or
  delete an existing test (AGENTS rule 4). Every changed line in test, source, workflow, `package.json` and folded
  `dist` stays under 400 characters (the repository checks itself in `test-integrity: block`).
- **The `daysFromCivil` move (G1-3).** It touches `packages/core/src/dependencies/registry.ts`, a file outside the
  accept label, for one reason only: the calendar arithmetic lives once. If the move would change any behaviour of
  `parseIsoTime` (a failing `dependencies-registry.test.ts` or `dependencies-growth.test.ts`), that is a stop, not a
  test edit: keep the private copy in `registry.ts` instead and duplicate nothing else.
- **Known pins.** None is expected to move: no schema change, no new message code, no new field on every Action
  report, and the CHANGELOG line goes under the existing `### Changed`. If the build finds otherwise, the pins the
  SPEC names (`ac-precision-v030-schema` AC-9, `ac-pyparity2-unchanged` AC-20, `ac-test-sources-docs` AC-16,
  `ac-py-index-docs` AC-19, `ac-stream-action` AC-8, `ac-stream-adapters` AC-11, `ac-release030-changelog-shape`
  AC-2) are a stop, not a silent re-pin: they are not in `## Files`.
- **For `/pharn-test` (advisory).** A matching test that passes before the build is RED. Several cases of AC-1, AC-2,
  AC-8, AC-9 and AC-11 behave today exactly as the SPEC wants (the honoured, `author` and "nothing asked" cases), so
  keep each AC's cases in tests whose assertions also cover a case that fails today, rather than one passing `it` per
  case. Passing `"stale"` and the `push` input before they exist may fail a typecheck gate on the test files; a cast
  through `unknown` keeps the tests type-clean. The removal is observed on the fake API as
  `removeLabel(issueNumber: number, name: string)`.
- **Unverified GitHub behaviour (SPEC assumptions).** The push rule rests on `pull_request.updated_at` of a
  `synchronize` payload never being earlier than a labeling event made before the push; GitHub documents only its
  type (G1-2, proceeded: a person may capture one `synchronize` payload, label then push, before relying on the rule in
  production). A re-run receiving the original payload is not checked. GitHub matching the removal name
  case-insensitively is not checked (a 404 is the fixed info line). Only the `Z` form is accepted: a GHES payload with
  an offset would make the label `unreadable` on push runs (fail-closed), noted for a person.
- **Wider LIMITS wording.** AC-12 words the second remaining limit for any stale label that was not removed (read-only
  token, or no run of the push reached the removal: cancelled by a `concurrency` group, skipped, or none started), as
  the SPEC chose, and this plan adds the push run that could not read what it needs (G1-4, worded for G2-3); a person
  decides whether those gaps need more than lines in the docs.
- **Race.** A reviewer who applies the label again between this run's event read and its removal loses the fresh
  label (fail-closed side); not named in `docs/LIMITS.md`, which lists only what is still missed.
