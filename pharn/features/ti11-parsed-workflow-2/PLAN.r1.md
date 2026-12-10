---
spec_id: ti11-parsed-workflow-2
spec_content_hash: "4983e7424703303ce4b1ea53ddee8e804cee1840694824b5ccf78f08afa55056"
applied_lessons: none
---

## Approach

ADVISORY model work, planned from the Approved SPEC and from the live tree read this run (7bedd15b). First plan of
this run (`grill-round.mjs current` gave `replan_from: null`).

TI11 today (`packages/core/src/signals/ti11.ts`, `detectTI11`) reads only the added and removed diff lines of each
workflow entry. `stripComment` in `packages/core/src/signals/yamlLines.ts` cuts every line at 400 characters, and
`testKeysOf` (`ti11Keys.ts`), `keyValue` and `listItem` all go through it, so a command past character 400 is never
seen. The pool that keeps a removed step is every added line's keys, a block of text under `env:` included. A changed
command pairs with the added line at the same position in the hunk (`inPlacePairs`). The trigger rule is
`carriesPullRequestTrigger` over any removed and added line.

Both copies of each added, modified or renamed workflow already reach `check()` in `testSources`, through
`selectWorkflowReadPaths` (`packages/core/src/workflowSources.ts`) and node-io's `gatherTestSources`, which reads git
objects at the merge base and at `HEAD` under the 200-file, 512 KiB and 16 MiB caps. The reader the SPEC names,
`readWorkflowLayout` (`packages/core/src/configChange/workflowLayout.ts`, CORE-415), already walks jobs and steps once,
fails closed and never throws. Its first act is to run every whole-file refusal of `readWorkflowFilters`: anchors,
aliases, tags, merge keys, a second document, tabs in indentation, U+0085/U+2028/U+2029, a lone CR, and flows or
quoted scalars that never close.

The change has five parts. Core stays pure (AGENTS.md rule 1), node-io and the adapters do not change, and
`check()` keeps its signature.

1. **One reader, extended (Constraint "Reader", finding G1-1).** `readWorkflowLayout(text, options?)` gets one option,
   `{ wholeLines: true }`. Without it, behaviour does not change at all. A line over 400 characters still refuses the
   copy, so `CONFIG_CHANGED_IN_DIFF` gets the same layout, level and text for every input. With it, the 400-character
   refusal is skipped. That is the only switch, and the only case where the two callers see a copy differently:
   TI11 reads a copy holding a line over 400 characters, and the level rule refuses it, as the SPEC requires. Inside,
   the reader switches to whole-line helpers. For a line of at most 400 characters they return exactly what today's
   helpers return, because today's helpers only add `line.slice(0, 400)`. Default mode caps every line it reads at
   400, so its results are unchanged byte for byte. The reader also records what TI11 needs, adds no refusal, and
   keeps every refusal it has:
   - `layout.events`: `{ name, line }` for each event the top-level `on:` names. Scalar and flow-list items sit on
     the `on:` line. Keys and `- ` items sit at the first indented level under `on:`, each on its own line. A value
     that is a block scalar names nothing (a head copy that writes `on: |` therefore loses its events and fails
     closed).
   - `job.line`, `job.keys` (each key at the job's key column, as `{ value, line }`, the value as whole-line
     `keyValue` gives it) and `job.matrix` (`Map<key, { line, items }>` for each list directly under
     `strategy.matrix`). A flow list counts its items with `flowItems`. A block list counts the `- ` lines at the
     list's first dash column, so an item that is a mapping counts once. A matrix written as a flow mapping or as an
     expression holds no list.
   - `step.keys` (each step-level key as `{ value, line }`, the same as the job's) and `step.runLines`
     (`{ line, text }`). A one-line `run:` gives one entry: the whole line, at `runLine`. A `run:` block scalar gives
     one entry per non-blank content line. `step.test` is computed with the whole-line key reader. Default mode
     caps every line at 400, so `step.test` is the same value there.

   The header comment's "at most 400 characters of a line" changes to say that only the default mode caps.

2. **Whole-line helpers.** `yamlLines.ts` gains `stripCommentWhole`, `keyValueWhole` and `listItemWhole`. The
   existing `stripComment`, `keyValue` and `listItem` become thin wrappers that cut at 400 first, so they return the
   same values for every input. `ti11Keys.ts` gains `testKeysOfWhole(line)` (the same `commandText` with no cut), and
   `testKeysOf` stays as it is. `workflowLayout.ts` imports `testKeysOfWhole` and no longer imports
   `runsTestCommand` from `ti11.ts`, which would otherwise make an import cycle through the new TI11 modules.

3. **Each workflow file is decided by its copies when they are known** (`ti11Parsed.ts`, new). For each non-binary
   entry whose `path` or `oldPath` is a workflow file:
   - **Copies needed.** The base copy at `oldPath` is needed unless the status is `added`. The head copy at `path` is
     needed when `path` is a workflow file and the status is not `deleted`. A copy that is not needed is `absent`,
     a value of its own: the base of an added file, or the head of a file deleted or renamed out of the folder (to
     another directory or into a subdirectory of `.github/workflows/`).
   - **Each needed copy** is `known` (a side that is available holds the path in `files`, and
     `readWorkflowLayout(text, { wholeLines: true })` returns a layout) or `unknown`. A copy is `unknown` when there are
     no `testSources`, the side is `unavailable`, the path is in `dropped` (any reason), the path is not on an
     available side at all, or the reader returns null. Each side is indexed once per call.
   - **All needed copies known → parsed path.** Any needed copy unknown → today's diff-line path for that file, with
     today's findings, and only when the entry holds hunks, as today. A pure rename with no hunks and a known base is
     judged too (AC-14), which today it never is. One with an unknown base gives nothing, as today (Constraint, the
     rename-out miss).

4. **Step pairing** (`ti11Steps.ts`, new; linear in the number of jobs and steps). Jobs pair by id only. Inside a job
   pair, steps pair in four passes, each over the steps still unpaired:
   1. Step `id` (the `id` key's value read by `scalarText`), with a queue per value, paired in order.
   2. Step `name` (likewise).
   3. `run` text: a one-line run's value, or a block's content lines trimmed and joined with `\n`, with a queue per
      text, so N identical `echo hi` steps pair in order (AC-18, second shape).
   4. Place: the k-th base step still unpaired pairs with the k-th head step still unpaired. A step moved elsewhere
      in the job was already paired by name or run text, so it takes no place from the steps that stayed (AC-17).
      This is the plan's choice of "place" (SPEC Assumptions). It is linear, needs no ordering of the pairs, and gives
      what every criterion asks. In AC-1 the checkout steps pair by place and Test has no partner, so it is a
      removed step. In AC-17 checkout pairs with checkout and the test step with the respelled one.

   A base step with no partner, or in a job with no partner, has no counterpart. So does a head step. Each step
   carries its job's pair.

5. **The rules over the parsed state** (`ti11Parsed.ts`). Every rule keeps its condition, sentence and level, and
   reuses today's helpers, which move unchanged from `ti11.ts` to `ti11Compare.ts` (new): `splitFlags`, `keptBy`,
   `classifyKey`, `byBaseOf`, `coverageByBaseOf`, `withoutNamedTestFiles`, `SENTENCES`, `NAMED_TEST_FILES`,
   `DISABLING_IF` and `ifExpression`.
   - **Step keys.** Each run line's keys come from `testKeysOfWhole(text)`, computed once per line. A base run line's
     *removed keys* are its keys that its step's counterpart's keys lack (all of them when there is no counterpart).
     A head run line's *added keys* are its keys that its counterpart's keys lack (all of them when there is none).
     So only a step's `run` text counts. A line under `with:` or `env:` never does (AC-6, AC-7).
   - **One pool for both paths** (in `ti11.ts`). The global added-key set is every line-path file's added-line keys
     plus every parsed file's added step keys, and the global removed-key set is built the same way.
     `excusingWorkflows` (`ti11Callers.ts`, unchanged) runs over every TI11 file. The kept pool is the added keys of
     the excusing files, and a non-excusing file (an uncalled local reusable workflow) also keeps its own removed keys
     with its own added keys, as today. For a parsed file the pool holds only keys on `run` lines of steps, so no
     decoy line (an `env:` block, a `with:` input, a comment) can excuse a removed step. It is a subset of today's
     added lines with one exception the SPEC asks for: the steps of a job whose id changes have no counterpart, so
     their keys enter the pool even where the diff shows only the job's key line (AC-18, third shape; SPEC
     Assumptions, "a job is the same job on both sides by its id alone"). A line-path file's added lines still play
     their part (SPEC Assumptions).
   - **Removed, changed and narrowed** (the mode's severity). Base test steps are walked in base line order, and each
     removed key goes through `classifyKey(key, kept, [keptCoverage, ownCoverage])`. `narrowed` gives the
     narrowed-scope signal on that base line (the first such line). For `lost`: with no counterpart, the removed-step
     signal on that base line (the first such line). With a counterpart, the same-run rule is judged once per step
     pair, and when it gives no excuse, the changed-command signal goes on that base line (the first such line). The
     same-run excuse holds only when all of these hold:
     - both steps have a one-line `run:`;
     - the file is not cut (`textTruncated` or `textLineCut`);
     - neither the step nor its job gains `continue-on-error: true`, a disabling `if:` or a `timeout-minutes` of 0 or
       1 (the gain test below);
     - `sameTestRun(baseValue, headValue, contextOf(file))` holds (`ti11SameRun.ts` and `inPlaceContexts`, unchanged;
       the root `package.json`, `working-directory`, package-manager env, package-manager config and Python gates all
       stay as they are).

     An excused head step is left out of the named-files rule, as today.
   - **Named test files** (`warn`). The rule runs only when the file gave none of the three signals above. Its
     candidates are the head run lines of steps that were not excused. A line fires when it holds an added key `k`
     for which `withoutNamedTestFiles(k)` is not null, the global added set lacks that full key, and the global
     removed set lacks `k`. The signal goes on the lowest such head line.
   - **Removed trigger** (the mode's severity). The removed events are the members of `pull_request` and
     `pull_request_target` that the base events name and the head events do not (an absent head names none, and an
     absent base gives nothing). The signal goes on the lowest base line among the base events that name a removed
     event, and a workflow that loses both events gives one signal (AC-8, AC-9, AC-10).
   - **Reduced matrix** (`warn`). For each head job with a base counterpart, a head matrix list fires when the base
     job's list of the same key has more items. The signal goes on the lowest head key line (AC-12). A list outside
     `strategy.matrix` is no matrix.
   - **Gains** (`warn`). The three gains are each own key of a head job or step:
     - `continue-on-error` with value `true`;
     - `if` whose `ifExpression` matches `DISABLING_IF`;
     - `timeout-minutes` matching `^\d+$` with a value of at most 1.

     A key counts as gained when its counterpart lacks the same key with the same value, or there is no counterpart.
     Each of the three gives its own signal, on the lowest head line among its gains (AC-11, AC-16). The same gain
     test withdraws the same-run excuse (AC-16, a tightening for the timeout that the SPEC asks for).
   - **Paths.** Every finding carries the entry's `path`. Base-side findings carry the merge-base copy's line numbers
     and head-side findings the `HEAD` copy's.

   `detectTI11` keeps its signature and its binary pass. It splits the files into parsed and line-path files, builds
   the pool, runs today's per-file line body (moved into a function, logic unchanged) for line-path files and the
   parsed rules for parsed files, and sorts as today. `ti11Filters.ts`, `check.ts`, the registry entry, the message
   code, the fix hint and the accept rule do not change.

6. **The wider read** (`workflowSources.ts`). `selectWorkflowSourcePaths` still skips binary entries. Head:
   `path` when it is a workflow file and the status is not `deleted`. Base: `oldPath` when the status is not
   `added` and either `path` or `oldPath` is a workflow file. That adds the merge-base copy of a deleted workflow and
   of one renamed out of the folder, and keeps the base copy of one renamed into it. `selectWorkflowReadPaths` still
   adds `package.json` at `HEAD` only when the head list is not empty (AC-22). node-io's `gatherTestSources` already
   reads whatever core selects, with the same caps, git subcommands and objects-only read, so it does not change. A
   failed read is a drop, so the copy is `unknown`.

**Why the reader is extended, not duplicated.** One reader means one set of refusals, one walk and one definition of
"step that runs tests" for both callers. The only divergence is the line-length option above, and the SPEC requires
it.

**Deleted line-reading code.** No line rule becomes unused: a workflow with an unknown copy keeps every one of them,
and `inPlacePairs` and `oneLineRunCommand` still serve the line path and `workflowEdit.ts`. The build deletes whatever
the TypeScript compiler or Biome then reports as unused (the `runsTestCommand` import in `workflowLayout.ts` is
replaced), and records the net source-line change for the pull request.

## Applied lessons

- none: `check-lessons-index.mjs --verdict` printed `NO_CANON`. This project has no promoted lessons in
  `pharn/memory-bank/lessons-learned.md`, so none bear on this feature.

## Steps

1. `yamlLines.ts`: add `stripCommentWhole`, `keyValueWhole` and `listItemWhole`, and rewrite `stripComment`,
   `keyValue` and `listItem` as the 400-cut wrappers. Run the existing yamlLines, config and TI11 tests and confirm
   they pass.
2. `ti11Keys.ts`: add `testKeysOfWhole`.
3. `workflowLayout.ts`: the `wholeLines` option, the whole-line helpers, the recorded `events`, `job.line`,
   `job.keys`, `job.matrix`, `step.keys` and `step.runLines`, and the new import. Confirm that
   `config-change-readers.test.ts`, `config-change-fixtures.test.ts`, `ac-cfginfo-*` and `ac-config-changed`
   pass unchanged.
4. `ti11Compare.ts`: move the key-comparison helpers and sentences out of `ti11.ts` without edits, and run the TI11
   suite (every result unchanged).
5. `ti11Steps.ts`: job and step pairing as in Approach 4.
6. `ti11Parsed.ts`: copy resolution, step keys, and the parsed rules as in Approach 3 and 5.
7. `ti11.ts`: split the files, build one pool, move the line body into a function, and call the parsed rules.
   Rewrite the doc comment for both paths.
8. `workflowSources.ts`: the selection and its doc comment. In `ti11-workflow-source-select.test.ts`, change the
   expected base list of the case with a deleted entry to `[".github/workflows/gone.yml"]` and keep its input (the
   recorded exception, named in the pull request).
9. Fixtures for AC-10: `block-trigger-event-mapping` and `block-trigger-event-flow`, each with `change.diff` and
   `base/.github/workflows/ci.yml.txt` and `head/.github/workflows/ci.yml.txt`, laid out like the `block-filter-*`
   cases. Each runs a test step (`- run: npx vitest run`). The diff is the exact unified diff between the two copies.
10. Build-written tests (new files, below): the Constraints outcomes, the never-fail-open cases, the reader's new
   records and its unchanged default, and the pairing.
11. Docs: `docs/LIMITS.md` (`### What TI11 misses` rewritten to the pinned phrases below, keeping every phrase the
   existing doc tests pin; section 8's TI11 sentence), `docs/THREAT-MODEL.md` (residual 14 rewritten to the pinned
   phrases; row A12 notes that TI11 reads the same copies with the same reader in whole-line mode),
   `docs/checks/test-integrity.md` (the paragraph "TI11 judges a test command that a pull request changes in
   place ..." now says a step is paired by id, name, `run` text and place when its copies are known, and by its
   position in the hunk otherwise, and keeps the changed-command sentence), and one `CHANGELOG.md` entry under the
   existing `### Changed` heading of `## [Unreleased]`.
12. `pnpm build` (rebuilds `packages/action/dist/index.js`; the bundle must stay under the 2,500,000-byte cap of
    `ac-bundle-size-dist.test.ts`, which leaves about 198 KB of headroom today), then `pnpm test` and `pnpm lint`.
13. Self-check: no changed line of a test, source or workflow file over 400 characters (padding is built at run
    time with `.repeat`), and no file under this repository's `.github/workflows/` edited.

### Pinned doc phrases (AC-20, AC-21)

The doc test folds white space to one space and compares case-insensitively. The builder writes each phrase
verbatim.

**`docs/LIMITS.md`, `### What TI11 misses`** (from that heading to the next `## ` or `### ` heading). It must contain:

- "compares the triggers, jobs and steps of each changed workflow's committed copies at the merge base and at `HEAD`"
- "matches a step inside its job by id, then name, then `run` text, then place"
- "reads the diff lines only for a workflow with an unknown copy"
- "no copy read", "compare-API diff", "`pr-number` mode", "shallow checkout", "a copy past a size cap", "a binary file",
  "a shape the reader refuses"
- "a workflow with an unknown copy keeps every miss of the line reading"
- "a workflow renamed out of `.github/workflows/` with no edit whose merge-base copy is unknown gives no finding"
- "command text inside a step's script (a heredoc) still counts as a test command"
- "folded over several lines in a `>` block" and "continued with a backslash at the end of a line"
- "text under a step's `with:` is not read, so a test command an action runs from an input is not seen"
- "`continue-on-error`, `if` and `timeout-minutes` are read only as a job's or a step's own key"
- "a step with no counterpart by id, name or `run` text is paired with the step at its place in the job"
- "a step moved into a job that does not run on pull requests still counts as moved"
- "removing one of `pull_request` and `pull_request_target` is a finding even where the other stays or is added, in
  every spelling of `on:`"
- "a respelled test command is a finding where its step or its job gains `continue-on-error: true`, a disabling `if:`
  or a timeout of 0 or 1"
- "a job whose id changes has no counterpart, so such a key it already had is reported as added"

It must not contain:

- "- **No context lines.**"
- "- **Matrix by one-line list.**"
- "- **Kept text is capped**"
- "a block list loses no entry here"
- "A test command removed from one place and added anywhere in the workflow files of the same diff counts as moved"

Scoped to unknown copies: the one bullet starting "- **Triggers by token.**" (an existing test requires it) contains
"unknown copy", and so does every bullet holding "unchanged lines before it in the hunk". A bullet is a line starting
`- ` together with its indented continuation lines.

How folded and continued commands are read, decided here: line by line, like today's line reader. A `>` block's
lines are each read as their own command, so a command folded across lines is matched by the text on each line. A
backslash continuation is read the same way, so a flag on a continuation line is not part of the key. The section
says this and what it misses.

**`docs/THREAT-MODEL.md`, residual 14** (from the line starting "14. " to the line starting "15. "). It must contain:

- "decides from the parsed copies of a changed workflow at the merge base and at `HEAD`"
- "read from git objects and never from the working tree"
- "the merge-base copy of a workflow the change deletes or renames out of the folder is read too"
- "under the caps of the existing workflow read"
- "the `run` text of a parsed copy is read whole"
- "no longer cut at 400 characters"
- "a copy the reader cannot follow sends that file to the diff-line reading"
- "a matching line elsewhere in the diff excuses a removed step only for a workflow with an unknown copy"

It must not contain "elsewhere in the diff to excuse a removed step". It keeps "could not be read in full", which
`ac-ti11pf-docs.test.ts` pins, and the two sentences `ac-ti11-moved-reusable-composite.test.ts` pins anywhere in the
file.

**`CHANGELOG.md`.** In the `## [Unreleased]` section, one bullet under `### Added`, `### Changed`, `### Fixed` or
`### Security` contains both "TI11" and "CORE-426". The builder uses `### Changed`.

## Files

- `packages/core/src/signals/yamlLines.ts` — `stripCommentWhole`, `keyValueWhole` and `listItemWhole`. `stripComment`, `keyValue` and `listItem` become 400-cut wrappers with identical results
- `packages/core/src/signals/ti11Keys.ts` — `testKeysOfWhole(line)`, with no 400-character cut. `testKeysOf` unchanged
- `packages/core/src/configChange/workflowLayout.ts` — option `{ wholeLines: true }` (skips only the 400-character refusal); whole-line helpers inside; records `events`, `job.line`, `job.keys`, `job.matrix`, `step.keys` and `step.runLines`; imports `testKeysOfWhole` instead of `runsTestCommand`; header comment. Default mode is unchanged
- `packages/core/src/signals/ti11Compare.ts` — new: the key-comparison helpers, sentences and `if:` test moved unchanged from `ti11.ts`
- `packages/core/src/signals/ti11Steps.ts` — new: job pairing by id, and step pairing by id, name, `run` text and place
- `packages/core/src/signals/ti11Parsed.ts` — new: copy resolution (known, unknown, absent), step keys, and the rules over the parsed state
- `packages/core/src/signals/ti11.ts` — `detectTI11` splits parsed and line-path files, builds one pool, and keeps the line body (moved into a function, logic unchanged) and the binary pass; doc comment
- `packages/core/src/workflowSources.ts` — the base side also selects the `oldPath` of a deleted workflow and of one renamed out of the folder; doc comments
- `packages/core/test/ti11-workflow-source-select.test.ts` — recorded exception: the deleted-entry case keeps its input and expects base `[".github/workflows/gone.yml"]`
- `packages/core/test/ti11-parsed-outcomes.test.ts` — new: every "Outcomes that hold today and stay" case of the SPEC Constraints; the rename-out-with-unknown-base miss; a binary workflow; each unknown-copy kind (no sources, unavailable side, each drop reason, absent path, reader refusal, each on the base side alone and the head side alone) giving today's finding and messages
- `packages/core/test/ti11-workflow-layout-detail.test.ts` — new: the reader's new records (events in every `on:` spelling, job and step keys, matrix flow and block lists, run lines of one-line and block runs); a line over 400 characters refused by default and read with `wholeLines`; default layouts unchanged
- `packages/core/test/ti11-step-pairing.test.ts` — new: the four pairing passes, the queues for repeated names and run texts, place pairing after a move, and jobs paired by id only
- `fixtures/test-integrity/TI11/block-trigger-event-mapping/change.diff` — new: drops `pull_request:` from a block mapping that also holds `pull_request_target:`
- `fixtures/test-integrity/TI11/block-trigger-event-mapping/base/.github/workflows/ci.yml.txt` — new: merge-base copy with both events as block-mapping keys and one test step
- `fixtures/test-integrity/TI11/block-trigger-event-mapping/head/.github/workflows/ci.yml.txt` — new: the base copy without the `pull_request` key
- `fixtures/test-integrity/TI11/block-trigger-event-flow/change.diff` — new: `on: [pull_request, pull_request_target]` to `on: [pull_request_target]`
- `fixtures/test-integrity/TI11/block-trigger-event-flow/base/.github/workflows/ci.yml.txt` — new: merge-base copy with the two-event flow list and one test step
- `fixtures/test-integrity/TI11/block-trigger-event-flow/head/.github/workflows/ci.yml.txt` — new: the copy with `on: [pull_request_target]`
- `docs/LIMITS.md` — `### What TI11 misses` rewritten to the pinned phrases, keeping every phrase the existing doc tests pin; section 8's TI11 sentence on the kept-text caps
- `docs/THREAT-MODEL.md` — residual 14 rewritten to the pinned phrases; row A12 names TI11 as a second reader of the same copies
- `docs/checks/test-integrity.md` — the in-place paragraph: pairing by id, name, `run` text and place for known copies, and by position in the hunk otherwise
- `CHANGELOG.md` — one Unreleased entry under `### Changed` naming TI11 and CORE-426
- `packages/action/dist/index.js` — rebuilt by `pnpm build` (AGENTS.md rule 7)

### Explicitly not touched

- `schema/report.v2.json` — unchanged; no field, code or setup kind
- `packages/core/src/report.ts` — no type changes
- `packages/core/src/check.ts` — `detectTI11(signalDiff, mode, testSources)` keeps its call and signature
- `packages/core/src/signals/registry.ts` — TI11's entry, message, hint and accept level unchanged
- `packages/core/src/signals/ti11Filters.ts` — the path-filter rule, its fallback and its two sentences unchanged
- `packages/core/src/signals/workflowFilters.ts` — reused as the reader's first refusal pass
- `packages/core/src/signals/ti11Callers.ts` — `excusingWorkflows` reused as it is
- `packages/core/src/signals/ti11InPlace.ts` — `inPlacePairs`, `oneLineRunCommand` and `inPlaceContexts` reused
- `packages/core/src/signals/ti11SameRun.ts` — `sameTestRun` reused
- `packages/core/src/signals/ti11Coverage.ts` — `workflowCoverage` reused
- `packages/core/src/configChange/workflowEdit.ts` — calls `readWorkflowLayout` in default mode; level and text unchanged
- `packages/core/src/configChange/level.ts` — unchanged
- `packages/node-io/src/gatherSources.ts` — reads what core selects; its log sentence for a failed workflow read stays as it is
- `packages/cli/src/main.ts` — unchanged
- `packages/action/src/run.ts` — unchanged
- `fixtures/test-integrity/TI11/` — every existing case and `.diff` unchanged; only the two new case directories are added
- `packages/core/test/ti11-path-filter-fixtures.test.ts` — unchanged; its `block-filter-*` and `pass-filter-*` table does not match the new names
- `packages/action/test/ac-accept-signoff-regression.test.ts` — unchanged; it hashes only top-level `.diff` files, which run without copies
- `.github/workflows/` — no workflow of this repository is edited

## Acceptance mapping

- AC-1 → the padded `run:` is read whole (whole-line reader and `testKeysOfWhole`), Test has no counterpart (checkout
  pairs by place), and so the removed-step signal lands at base line 10. The mode sets the severity and the message
  level.
- AC-2 → the head key `vitest run || true` is lost against `vitest run`, the pair matches by name, and `sameTestRun`
  refuses `||`, so the changed-command signal lands at base line 10. `TEST_INTEGRITY_TEXT_TRUNCATED` is untouched.
- AC-3 → the copies are whole past the diff's 5000-line cap, so the removed step lands at base line 5011. The
  truncation message is untouched.
- AC-4 → the steps pair by name, name and id. The key is lost, but `sameTestRun` reads both as `vitest run` through
  the root script, so no signal.
- AC-5 → the steps pair by name and `make test` is no same run, so the changed-command signal lands at line 10.
- AC-6 → the `env:` block is no step, so the pool lacks the key and the removed step lands at line 10.
- AC-7 → only `run` text counts, so the `pytest` package line gives nothing.
- AC-8 → events come from `on:` only. The first workflow's `pull_request` is removed at line 3 (the `env:` key does not
  count). The padded flow list is read whole, so the second gives line 2.
- AC-9 → the per-event removed-trigger rule, on the first base line naming a removed event (lines 2, 2, 2, 3, 2, 4).
- AC-10 → the two fixtures through `check()` with both copies give one removed trigger each, on the base line naming
  `pull_request`.
- AC-11 → step-level keys are read whole and gained against the counterpart, or the step has no counterpart (the added
  `e2e.yml`), so each gives its warn at line 11. The truncation message is untouched.
- AC-12 → the block list under `strategy.matrix` shrinks, so the warn lands at head line 9. `with: args` is no
  matrix, so it gives nothing.
- AC-13 → `e2e.yml` takes the line path for an unknown copy (anchor refused on one side, dropped for too-large,
  binary or missing, or absent) and `ci.yml` the parsed path. Two removed-step signals at line 10.
- AC-14 → the base copy of a pure rename out of the folder and of a deleted workflow is selected and read, the head is
  absent, and so both the removed trigger (line 3) and the removed step (line 10) fire, under the entry's `path`,
  through the CLI and the Action.
- AC-15 → the copies come from git objects (node-io, unchanged), so the working-tree base text is not read. One
  removed step at line 10, and the CLI exits 1.
- AC-16 → the job or step gains `continue-on-error: true`, `if: false` or a timeout of 1. That withdraws the same-run
  excuse, so the changed command blocks at line 15 beside the gain's warn at line 7 or 16.
- AC-17 → Setup and Lint pair by name, and checkout and the test step pair by place. The same run through the root
  script, so no signal.
- AC-18 → pairing by queue and by place and the pool are linear. The ratio stays below 8 over N = 1,500 and 6,000 in
  all three shapes, the third through the job-id change with the pool.
- AC-19 → every helper the `run` text passes through is linear in its length (whole-line comment strip, `keyValue`,
  `commandText`, `TEST_COMMAND`, `keyOf`, `splitFlags`, `workflowCoverage`). The ratio stays below 8 at four times
  the length.
- AC-20 → `docs/LIMITS.md` holds the pinned phrases, holds none of the removed ones, and scopes "Triggers by token" and
  the hunk pairing to unknown copies.
- AC-21 → residual 14 holds the pinned phrases and `CHANGELOG.md` has a `### Changed` entry naming TI11 and CORE-426.
- AC-22 → `selectWorkflowSourcePaths` selects base `oldPath` for deleted and renamed-out workflows (not binary, not
  nested), and the head list is empty, so no `package.json` is added.
- AC-23 → a rename inside the folder compares the old-path base with the new-path head, so the removed step lands at
  line 10 under `.github/workflows/tests.yml`.

## Risks & open questions

- **Existing tests that now take the parsed path.** Every test that passes both copies of a workflow now runs the
  parsed rules:
  - core: the `block-filter-*` and `pass-filter-*` fixtures, `ac-ti11pf-*` and `core50-binary-statuses`;
  - CLI and Action over real repositories: `ac-ti11cip-cli`, `ac-ti11pf-cli`, `ac-long-line-cut-cli`,
    `ac-long-line-cut-action`, `ac-config-changed`, `ac-cfginfo-adapters`, `policy-p13-action` and `ac-ti1411-*`;
  - node-io: `ti11-workflow-*-gather`.

  The CORE-412 tests (`ac-ti11cip-changed`, `respell`, `scripts` and `readme`) and the in-place fixtures pass a head
  copy only, so they stay on the line path. The SPEC requires every one of these tests to pass unchanged. Any
  difference is a defect to fix in the parsed rules, never a test to edit, except a test that pins behaviour the
  SPEC changes on purpose. That is the PR's call, and it must name each such test.
- **A detail that changes.** A block `run:` that loses a test line while its step keeps a counterpart now gives the
  changed-command sentence, where today's line reader gives the removed-step one. Both are at the mode's level on the
  same base line. This follows from "the step's command changed" being judged apart from "the step is gone" (SPEC
  Intent). It goes in the PR's list of differences.
- **Place pairing.** A test step deleted where a step with no id, name or `run` stands at its place (for instance
  `- run: npm test` before a `- uses:` step that stays) pairs with that step, and gives the changed-command sentence
  instead of the removed-step one. Both block. The SPEC's Assumptions accept this ("a test step replaced by another
  step gives the changed-command sentence").
- **Gains on unpaired steps.** A step moved to another job, or a job whose id changes, keeps a `continue-on-error:
  true`, `if: false` or short timeout, and that now warns as gained. The SPEC states it for a job; for a step it
  follows from "has no counterpart". `docs/LIMITS.md` names it. Corpus differences are listed in the PR.
- **Matrix `exclude:`.** A matrix `exclude:` list that shrinks warns as a reduced matrix (more combinations, not
  fewer), as today's flow-list rule already does for a one-line list. Not narrowed here (P7).
- **Precision corpus.** It is re-run outside the pipeline. Expected differences:
  - removed false blocks of the CORE-412 kind;
  - added true positives of the per-event trigger rule;
  - new misses where a test command ran from an action input under `with:`;
  - new blocks from a gained timeout withdrawing the same-run excuse.

  The PR lists each one and the net source-line change.
- **node-io log sentence.** "TI11 judged their path filters from the diff alone" (a stderr log, not a report message)
  is now incomplete: TI11 also judges steps from the diff when that read fails. It is left unchanged to keep node-io
  out of scope. A follow-up may reword it.
- **AC tests and the self-check.** Every padded input in the AC tests and the build tests is built at run time
  (`" ".repeat(420)`, `"x".repeat(420)`), so no committed line is over 400 characters. AC-10's test reads its fixture
  directories inside the test body, because the build adds them after `/pharn-test`.
