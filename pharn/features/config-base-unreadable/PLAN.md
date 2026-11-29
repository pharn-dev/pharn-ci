---
spec_id: config-base-unreadable
spec_content_hash: bb2fb43136ed54a51405158cff8d6b7a302121d41b8028d81b1d14fbf0a30575
applied_lessons: none
---

## Approach

ADVISORY (model work). Round 2: a re-plan of `PLAN.r1.md` that addresses the five round-1 grill findings triaged
`replan` (G1-1 to G1-5, `grill-triage.r1.json`). What changed from round 1 is listed at the end of this section.

CORE-408 (N1.4): when a change modifies, deletes or renames away the pharn-ci config in use and the config's copy at
the merge base cannot be read, the report gains one new message, `CONFIG_BASE_UNREADABLE`, at level `error` under
every threshold, test-integrity mode and org policy. The verdict is then `fail`. The accept label does not lower it.
Its text names the config's path, names both kinds of cause (a shallow checkout, or a copy there that is not a
readable regular file), and says to check out the full history with `fetch-depth: 0`. `CONFIG_CHANGED_IN_DIFF` keeps
its level and its text.

Live state, read this run:

- The adapters already pass the needed fact. `packages/node-io/src/configFile.ts` `configCopyInUse` (line 134-136)
  returns `{ source: "unreadable" }` for a modified or deleted config when the run has no `revisions` (the Action's
  compare-API diff on a shallow checkout), when `configRepoPath` is null, and when `readConfigFileAt` reads the copy as
  unreadable or absent. `readConfigFileAt` (lines 62-97) reads as unreadable a base revision that is not usable or does
  not resolve (no merge base: a shallow checkout, no common history), a link or other non-regular tree entry, a blob
  over 1 MiB, text that is not UTF-8, and any git failure. `loadConfigInUse` passes `configSource: "unreadable"` on,
  and the CLI and the Action hand it to `check()`. So no adapter, git call or network call changes (SPEC
  Constraints).
- `packages/core/src/check.ts` copies `input.configSource` into the report builder input and computes
  `changedConfigPaths` from the parsed diff (`[]` when there is no diff). The doc comment of `CheckInput.configSource`
  says it changes only `CONFIG_CHANGED_IN_DIFF`.
- `packages/core/src/report.ts` `buildReport`, lines 679-691: `source` is `input.configSource` only when
  `changedConfigPaths` includes the config in use (`configRepoPath`, default `.pharn/ci.yml`). `CONFIG_CHANGED_IN_DIFF`
  is an `error` when `source === "unreadable"` and a threshold is set or the mode is `block`, otherwise a `warn`.
  `configSourceText` (lines 1038-1053) writes its sentences; its unreadable sentence already says "no base commit in
  the checkout, or no regular file there". Every path goes through `codeSpan`. `verdictOf` gives `fail` for any
  `error` message. `MessageCode` starts at line 261.
- `packages/core/src/fix/table.ts` `MESSAGE_FIXES` is a `Record` over `MessageCode`, so a new code must have an entry.
  `DIFF_UNAVAILABLE` (line 198) is the model: kind `none`, with a hint that names `fetch-depth: 0`. Hints are capped at
  200 characters (`ac-fix-hints-table.test.ts`) and may not hold the words of `ac-fix-hints-words.test.ts` (exclude,
  lower, skip, threshold, ignore, disable, exempt and their forms) or the phrases of `ac-review-medium-quick.test.ts`
  (`policy: never`, `test-integrity: off`, `coverage.exclude`, ``remove it from ` ``).
- `packages/core/src/acceptLabel.ts` `acceptTestIntegrity` lowers only the block signals and the messages
  `isLiftableUnreadableError` accepts (a `TEST_INTEGRITY_TEXT_TRUNCATED` error, or a per-file
  `TEST_INTEGRITY_INDEX_UNAVAILABLE` error). It keeps every other message as it is, so it leaves
  `CONFIG_BASE_UNREADABLE` alone without any change (AC-7).
- Pins the new code moves: the code table of `docs/output.md` must have a row for every code the core knows
  (`docs-contract.test.ts`, through `codeTable.ts`), and `ac-fix-hints-mapping.test.ts` maps every documented code and
  every `MESSAGE_FIXES` key to a kind (its `OPERATIONAL` list holds the `none` codes).
  `packages/cli/test/ac-config-at-merge-base-table.test.ts` `expected()` pins verdict `warn` for the `unreadable` state
  with no threshold in mode `warn`; that cell becomes `fail`. `fixtures/release/codes.txt` lists released codes only.
  `schema/report.v2.json` gives `code` a pattern and no enum, so it does not change.
- The other existing tests that build an unreadable source do not break: `ac-config-at-merge-base-message.test.ts`
  filters by the exact code `CONFIG_CHANGED_IN_DIFF` and asserts its level and text, which stay, and a verdict only
  where that message is already an error. `ac-config-at-merge-base-fixtures.test.ts` AC-6 runs under threshold 80, so
  the verdict is already `fail`, and both of its sides gain the message. No test pins the wording of the docs passages
  this plan rewrites (searched this run: `docs-contract.test.ts` reads `SECURITY.md` for version pins only, and no
  test reads `docs/quick-start.md`).
- Documentation outside round 1's list that describes the case (G1-2, G1-3): `docs/quick-start.md` lines 16-18 say a
  checkout without `fetch-depth: 0` is "a warning in `test-integrity: warn`"; `SECURITY.md` line 107, the Data handling
  row "Paths and refs quoted in messages", lists `CONFIG_CHANGED_IN_DIFF` among the codes that quote a path.
- The agent skills (G1-4): `.agents/skills/pharn-ci-explain/references/codes.md` (section `CONFIG_CHANGED_IN_DIFF`,
  line 211) and `.agents/skills/pharn-ci-fix/references/kinds.md` (`## none`, line 83) are vendored copies of the
  `pharn-ci` plugin of the external repository pharn-dev/skills: `skills-lock.json` pins each skill to that source with
  a `computedHash`, the last change to them was a sync commit ("update pharn-dev skills", #174), and they already lag
  this repository (codes.md still calls `TEST_INTEGRITY_TEXT_TRUNCATED` a `warn` after CORE-407). `CONTRIBUTING.md`
  ("Agent skills") says a change to message codes is reported in the PR description so the plugin is updated there.
  Editing the local copies would make them differ from their pinned source, so this plan does not edit them and names
  the follow-up instead (Risks).

The change, in core only (AGENTS.md rule 1):

- In `buildReport`, right after the `CONFIG_CHANGED_IN_DIFF` push, inside the same
  `changedConfigPaths.length > 0` block: when `source === "unreadable"` and `config !== null`, push one message with
  level `error`, code `CONFIG_BASE_UNREADABLE`, and this text, with the path through `codeSpan` as the other config
  sentences do (G1-1):

  ``The pharn-ci config `<path>` could not be read at the merge base (for example a shallow checkout without the base
  commit, or no regular file of at most 1 MiB of UTF-8 text there), and this change edits, deletes or renames it away,
  so this check fails: it cannot run with the config the repository has. On a shallow checkout, check out the full
  history (`fetch-depth: 0` on actions/checkout) so it can be read. A copy at the merge base that is not such a file
  fails every change to it, the change that replaces it included, until such a change is merged.``

  It names the path only, nothing from any copy of the config (SPEC Constraints). It does not offer the `threshold`
  input as a way out (SPEC Assumptions), and it promises no remedy the code does not give: for a link, an oversized or
  non-UTF-8 copy, the only true way out is that a change making the base copy a readable regular file gets merged,
  and that change fails this check too, so whoever may merge past a failing required check merges it. "for example"
  keeps the list honest about the causes it does not spell out (no common history, a git failure). The trigger is the
  one `CONFIG_CHANGED_IN_DIFF` already uses (the config in use is in `changedConfigPaths` and `configSource` is
  `unreadable`), with no `gated` term. Adapters pass `unreadable` only for a modified or deleted config and `absent`
  for an added one, so an added config never fires it (AC-5). A diff that touches only a workflow gives no source, so
  it never fires either (AC-3).
- Add `"CONFIG_BASE_UNREADABLE"` to `MessageCode`, after `"CONFIG_CHANGED_IN_DIFF"`.
- Add `MESSAGE_FIXES.CONFIG_BASE_UNREADABLE`, kind `none` (SPEC Assumptions), hint (182 characters, measured this run;
  no banned word or loosening phrase): "Check that the workflow checks out the full history (`fetch-depth: 0` on
  `actions/checkout`) and that the config at the merge base is a regular file of UTF-8 text, so it can be read."

The message comes after `CONFIG_CHANGED_IN_DIFF`. The CLI and the Action build their reports through the same
`check()`, so their message lists stay equal (AC-6, CORE-95 tests).

What changed from round 1:

- G1-1: the message text, the fix hint, the `docs/output.md` row, the `docs/config.md` bullet, the `docs/LIMITS.md`
  item, row C10 and the CHANGELOG line now name the non-shallow cause (a copy that is not a regular file of at most
  1 MiB of UTF-8 text) next to the shallow one, and say only what is true about getting out of it.
- G1-2: `docs/quick-start.md` joins `## Files` and `## Steps`.
- G1-3: `SECURITY.md` joins `## Files` and `## Steps`.
- G1-4: the vendored skills stay untouched (pinned to pharn-dev/skills); the follow-up is named in Risks and in the PR
  description.
- G1-5: residual 37's "What remains" names the workflow-edit route.

## Applied lessons

- none: `check-lessons-index.mjs --verdict` printed `NO_CANON` this run, because this project has promoted no lessons
  to `pharn/memory-bank/lessons-learned.md` yet.

## Steps

- `packages/core/src/report.ts`: add `"CONFIG_BASE_UNREADABLE"` to the `MessageCode` union after
  `"CONFIG_CHANGED_IN_DIFF"`. In `buildReport`, after the `CONFIG_CHANGED_IN_DIFF` push, push the
  `CONFIG_BASE_UNREADABLE` error with the text in Approach when `source === "unreadable" && config !== null`. Extend
  the comment above the block: an unreadable base copy is also always a `CONFIG_BASE_UNREADABLE` error. Update the doc
  comment of `BuildReportInput.configSource` the same way. Leave `configSourceText` and the `CONFIG_CHANGED_IN_DIFF`
  level and text exactly as they are (SPEC Out of scope).
- `packages/core/src/check.ts`: update the doc comment of `CheckInput.configSource`. It no longer changes only
  `CONFIG_CHANGED_IN_DIFF`. For `unreadable`, when that message names the config in use, the report also carries one
  `CONFIG_BASE_UNREADABLE` error, whatever the threshold, the mode or the policy. No code change in this file.
- `packages/core/src/fix/table.ts`: add the `CONFIG_BASE_UNREADABLE` entry (kind `none`, the hint in Approach), placed
  after `CONFIG_CHANGED_IN_DIFF`.
- `packages/core/test/ac-fix-hints-mapping.test.ts`: add `CONFIG_BASE_UNREADABLE` to the `OPERATIONAL` list, with a
  one-line comment (CORE-408: the fix is to the checkout or the base copy, like `DIFF_UNAVAILABLE`). This adds a code to
  the pin and loosens nothing (SPEC Constraints).
- `packages/cli/test/ac-config-at-merge-base-table.test.ts`: in `expected()`, make the `unreadable` state `fail` in
  every cell: `if (threshold || state === "unreadable") verdict = "fail";`. Add a comment that CORE-408 makes an
  unreadable base copy a `CONFIG_BASE_UNREADABLE` error under every threshold and mode. Today only the cell with no
  threshold in mode `warn` moves (`warn` to `fail`); the other three unreadable cells were `fail` already. Also assert,
  in the loop, that every `unreadable` cell holds exactly one `CONFIG_BASE_UNREADABLE` message at level `error` and
  every other cell holds none (compare codes through a widened `string`). Leave `configLevel`, the TI14 rule and every
  other assertion as they are. The PR description must say why the cell changes (AGENTS.md rule 4, SPEC Constraints).
- `docs/output.md`: add a row to the code table under `# Report v2`, after the `CONFIG_CHANGED_IN_DIFF` row, on one
  line: ``| `CONFIG_BASE_UNREADABLE` | The change modifies, deletes or renames away the pharn-ci config in use and its
  copy at the merge base could not be read (a shallow checkout without the base commit, no common history, or a copy
  there that is not a regular file of at most 1 MiB of UTF-8 text); the check ran with no config (`error` under every
  threshold, mode and org policy; the accept label does not lower it). On a shallow checkout, check out the full
  history with `fetch-depth: 0` on `actions/checkout`; a base copy that is not such a file fails every change to it
  until a change that makes it one is merged |``. Leave the `CONFIG_CHANGED_IN_DIFF` row as it is.
- `docs/config.md`: rewrite the "The copy at the merge base cannot be read" bullet (lines 49-53). Keep its list of
  causes. The check runs with no config and fails with `CONFIG_BASE_UNREADABLE`, an error under every threshold,
  `test-integrity` mode and org policy, which the accept label does not lower. `CONFIG_CHANGED_IN_DIFF` still says
  which copy was used. On a shallow checkout, check out the full history (`fetch-depth: 0`). A copy at the merge base
  that is a symbolic link or otherwise not a regular file of at most 1 MiB of UTF-8 text cannot be fixed by the
  checkout: every change to the config fails, the change that replaces the copy with a regular file included, until
  such a change is merged past the failing check. Keep the closing sentence about a copy that does not parse. The
  "adds it" bullet above already says an added config runs on the inputs and the defaults; leave it.
- `docs/action.md`: in the `config` input row of the inputs table (line 26), add that a pull request editing the
  config whose copy at the merge base cannot be read (as on a checkout without the base commit) fails with
  `CONFIG_BASE_UNREADABLE`, and that `fetch-depth: 0` on `actions/checkout` lets the base copy be read. Keep the row on
  one line, with the same cell count and the same default cell (`docs-contract.test.ts` compares the defaults).
- `docs/quick-start.md` (G1-2): in the paragraph at lines 13-18, after "...when the change modifies a test file or a
  test-runner config.", add one sentence: on such a checkout, a pull request that edits, deletes or renames away the
  pharn-ci config fails in every `test-integrity` mode with `CONFIG_BASE_UNREADABLE`, because the config's copy at the
  merge base cannot be read ([Config](config.md)). Change nothing else in the paragraph.
- `SECURITY.md` (G1-3): in the Data handling row "Paths and refs quoted in messages" (line 107), after "changed config
  or workflow paths in `CONFIG_CHANGED_IN_DIFF`", add "the config path in `CONFIG_BASE_UNREADABLE`" in the same list
  style. Keep the row on one line with the same cells.
- `docs/LIMITS.md`: in the "The config at the merge base, and what it does not cover" item (lines 2027-2035), replace
  "`CONFIG_CHANGED_IN_DIFF` is an error under a threshold or in `test-integrity: block`, otherwise a warning, so in mode
  `warn` with no `threshold` input a change on a shallow checkout runs on the defaults, without the base config's
  threshold" with the new rule: the run fails with a `CONFIG_BASE_UNREADABLE` error under every input and policy, so a
  shallow checkout fails every pull request that edits the config until the workflow sets `fetch-depth: 0`, and a base
  copy that is not a readable regular file fails every change to the config until one that makes it one is merged
  past the failing check. That is an availability cost, not a bypass. In the "A PR controls the inputs that grade it"
  item (around line 2041), after the `CONFIG_CHANGED_IN_DIFF` exception, add: when the copy at the merge base cannot be
  read, `CONFIG_BASE_UNREADABLE` is also reported, always as an error.
- `docs/THREAT-MODEL.md`:
  - Row C10 (line 64): replace "An unreadable copy runs with no config, and `CONFIG_CHANGED_IN_DIFF` says so: an error
    under a threshold or in mode `block`, a warning otherwise". The new text: an unreadable copy runs with no config
    and fails the check. `CONFIG_BASE_UNREADABLE` is an error under every input and org policy, and the accept label
    does not lower it. It names the path, the two kinds of cause and `fetch-depth: 0`, and `CONFIG_CHANGED_IN_DIFF`
    still says which copy was used. Keep "the pull request controls only the head side..." and "No new network call
    and no new write". Add `ac-config-base-unreadable-*.test.ts` to the test list in parentheses.
  - Row E1 (line 73): where it says "`CONFIG_CHANGED_IN_DIFF` is a warning.", add that a change to the config whose
    copy at the merge base cannot be read is a `CONFIG_BASE_UNREADABLE` error that fails the run, naming
    `ac-config-base-unreadable-check.test.ts`. Adjust the closing "**Residual:** ... the config warning warns but does
    not block" so it no longer reads as covering the unreadable case.
  - Residual 37 (line 407): in "What remains", drop the clause "a change whose base copy cannot be read runs with no
    config, which is an error when a threshold is in force (the input) or in mode `block`, but in mode `warn` with no
    `threshold` input is a warning and the run has no threshold". In its place: a change whose base copy cannot be
    read now fails with `CONFIG_BASE_UNREADABLE` (closed by CORE-408); what stays is availability: a shallow checkout
    fails every config-editing pull request until `fetch-depth: 0` is set. Add (G1-5): a pull request that edits the
    workflow's `config` input to point at a path it adds is checked with that config absent, so it runs on the inputs
    and the defaults with only a `CONFIG_CHANGED_IN_DIFF` warning and no `CONFIG_BASE_UNREADABLE`; protect the
    workflow with CODEOWNERS or set the `threshold` input. Keep the rest (a threshold lowered in a config change
    merged without review, the threshold input in the workflow file, the larger-applies rule, TI14 in mode
    `warn`/`off`, CODEOWNERS, the app policy).
- `CHANGELOG.md`: under `## [Unreleased]` → `### Changed` (line 33), add one line (CORE-408): a pull request that edits, deletes or renames away the pharn-ci config while its copy at the merge base
  cannot be read now fails with the new error `CONFIG_BASE_UNREADABLE`, whatever the threshold, the `test-integrity`
  mode or the org policy. Before, in mode `warn` with no threshold input, it ran on no config with only a warning. The
  usual cause is the Action on the default depth-1 checkout: set `fetch-depth: 0` on `actions/checkout`. A base copy
  that is not a regular file of at most 1 MiB of UTF-8 text (a symbolic link, for instance) fails every change to the
  config until a change that makes it one is merged. The accept label does not lower it. `CONFIG_CHANGED_IN_DIFF` is
  unchanged.
- `packages/action/dist/index.js`: run `pnpm build` (AGENTS.md rule 7) so the committed Action bundle carries the
  changed core. `packages/action/dist/typescript.js` should come out unchanged. If the build rewrites it, that is
  unexpected: report it, and do not keep the change.
- Run `pnpm test` and `pnpm lint`. Format only the changed source and test files, named one by one.

## Files

- `packages/core/src/report.ts` — `CONFIG_BASE_UNREADABLE` in `MessageCode`; `buildReport` pushes it as an error when the config in use is changed and its source is `unreadable`; doc comments updated
- `packages/core/src/check.ts` — doc comment of `CheckInput.configSource` names the new message (comment only)
- `packages/core/src/fix/table.ts` — `MESSAGE_FIXES.CONFIG_BASE_UNREADABLE`, kind `none`, hint naming `fetch-depth: 0` and a regular base copy
- `packages/core/test/ac-fix-hints-mapping.test.ts` — add `CONFIG_BASE_UNREADABLE` to the `OPERATIONAL` (kind `none`) list
- `packages/cli/test/ac-config-at-merge-base-table.test.ts` — the unreadable state is verdict `fail` in every cell, and holds exactly one `CONFIG_BASE_UNREADABLE` error, which other states lack
- `docs/output.md` — code-table row for `CONFIG_BASE_UNREADABLE` (level `error`, both causes, names `fetch-depth: 0`)
- `docs/config.md` — the unreadable-copy bullet states the new error, the shallow fix and the non-regular-file case
- `docs/action.md` — the `config` input row names the new error and `fetch-depth: 0`
- `docs/quick-start.md` — the no-`fetch-depth: 0` paragraph says a config-editing pull request fails in every mode
- `SECURITY.md` — the "Paths and refs quoted in messages" row adds the config path in `CONFIG_BASE_UNREADABLE`
- `docs/LIMITS.md` — the two passages on the config at the merge base state the new error and its availability cost
- `docs/THREAT-MODEL.md` — row C10, row E1 and residual 37 rewritten to what remains, the workflow-edit route included
- `CHANGELOG.md` — one line under Unreleased, Changed
- `packages/action/dist/index.js` — rebuilt bundle (`pnpm build`)

### Explicitly not touched

- `packages/node-io/src/configFile.ts` — already gives `unreadable` for every case the SPEC names; no new git call
- `packages/action/src/run.ts` — no new API or git call; the compare-API path already passes no revisions
- `packages/cli/src/main.ts` — passes `configSource` already
- `packages/core/src/acceptLabel.ts` — lowers only test-integrity findings; the new code stays an error unchanged
- `schema/report.v2.json` — `code` has a pattern and no enum; adding a code needs no schema edit
- `fixtures/release/codes.txt` — lists released codes only; this code is unreleased
- `packages/core/test/ac-config-at-merge-base-message.test.ts` — its `CONFIG_CHANGED_IN_DIFF` assertions still hold
- `packages/cli/test/ac-config-at-merge-base-fixtures.test.ts` — its unreadable case runs under threshold 80, already `fail`
- `packages/action/dist/typescript.js` — expected unchanged by the build
- `.agents/skills/pharn-ci-explain/references/codes.md` — vendored from pharn-dev/skills, pinned in `skills-lock.json`; updated upstream (Risks)
- `.agents/skills/pharn-ci-fix/references/kinds.md` — vendored from pharn-dev/skills, pinned in `skills-lock.json`; updated upstream (Risks)
- `README.md` — its `fetch-depth: 0` bullet says only what the setting is for; nothing there becomes untrue

## Acceptance mapping

- AC-1 (modify and delete, unreadable, no threshold, mode `warn`: one error naming `.pharn/ci.yml` and
  `fetch-depth: 0`, verdict `fail`, schema-valid). `buildReport` pushes the message whenever the config in use is in
  `changedConfigPaths` and the source is `unreadable`. `changedConfigPaths` holds `.pharn/ci.yml` for a modify and a
  delete alike. The text holds `` `.pharn/ci.yml` `` and `` `fetch-depth: 0` ``. `verdictOf` gives `fail`.
- AC-2 (every threshold none/0/80 crossed with every mode off/warn/block). There is no `gated` term, so the message is
  always one error and the verdict is `fail`. `CONFIG_CHANGED_IN_DIFF` keeps today's `error`-when-gated rule, which is
  not touched.
- AC-3 (only `unreadable` fires; `merge-base`, `absent`, no source, or a workflow-only diff do not). The push is
  guarded by `source === "unreadable"`, and `source` is undefined unless the config in use is in the diff.
- AC-4 (Action, real depth-1 checkout, compare-API diff, no threshold input). `getDiff` goes to the compare API, which
  is called once. There are no revisions, so `configCopyInUse` gives `unreadable`, and core adds the error. The step
  fails through the existing `fail` path. No adapter changes, so the same API and git calls are made and no `fetch`
  happens.
- AC-5 (delete fires; an untouched config is read from the working tree with threshold 80; an added config does not
  fire). The adapter gives `unreadable`, working-tree (no source) and `absent` for these, and core fires only on the
  first.
- AC-6 (symlinked base config, full history, Action and CLI `--base`, default path and the `config` input /
  `--config`). `readConfigFileAt` reads a `120000` entry as `unreadable`, both adapters pass it to the same `check()`,
  so both reports hold the error (its text naming the path through `codeSpan`) and the same messages. The CLI exits 1
  on `fail`.
- AC-7 (accept label from a reviewer who is not the author, mode `block`, deleted test file). `acceptTestIntegrity`
  adds `TEST_INTEGRITY_ACCEPTED`, lowers only block signals and liftable unreadable errors, and keeps
  `CONFIG_BASE_UNREADABLE` as an error. The recomputed verdict stays `fail`.
- AC-8 (code-table row with `error` and `fetch-depth: 0`). The `docs/output.md` row in Steps.

## Risks & open questions

- Availability cost (SPEC Assumptions): every repository on a depth-1 checkout now fails any pull request that edits
  `.pharn/ci.yml`, even one whose inputs already fix every setting. This is the decided stricter rule. The CHANGELOG
  and docs say how to fix it (`fetch-depth: 0`), and the PR description must say why it stays an error under every
  input.
- A repository whose base config is a symbolic link (or over 1 MiB, or not UTF-8) cannot clear the error with a pull
  request: the change that replaces the copy fails too, and someone who may merge past a failing required check has to
  merge it. The message and docs say so plainly and offer no other remedy; the PR description should name it too.
- Agent skills follow-up (G1-4): the `pharn-ci` plugin in pharn-dev/skills (vendored here under `.agents/skills/` and
  pinned by `skills-lock.json`) needs a `CONFIG_BASE_UNREADABLE` section in `pharn-ci-explain/references/codes.md` and
  the code under `## none` in `pharn-ci-fix/references/kinds.md`. Per `CONTRIBUTING.md` ("Agent skills"), the PR
  description says so; the change is made upstream and reaches this repository with the next skills sync.
- Both `CONFIG_CHANGED_IN_DIFF` (with its own `fetch-depth: 0` sentence) and `CONFIG_BASE_UNREADABLE` appear on such a
  run. That repetition is intended (SPEC Assumptions: message codes are stable API).
- The AC tests are written before `CONFIG_BASE_UNREADABLE` joins the `MessageCode` union. They must compare codes
  through a widened `string` value, never `m.code === "CONFIG_BASE_UNREADABLE"` (SPEC Assumptions), or the lint gate's
  typecheck fails before the build.
- AC-4, AC-5 and AC-7 need a real depth-1 clone (`git clone --depth 1 file://…` of the feature branch), with the
  compare-API fake returning `git diff base...head` taken from the full source repository. Without the `file://` form a
  local clone ignores `--depth`, so the test uses the `file://` URL.
- If `pnpm test` shows another existing test pinning the old verdict for an unreadable base copy, it is not in this
  plan's scope, and the build cannot edit it. Report it for a re-plan rather than loosening it. The search this run
  found only the table-test cell.
