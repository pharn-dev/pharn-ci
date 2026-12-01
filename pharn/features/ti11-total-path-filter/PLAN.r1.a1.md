---
spec_id: ti11-total-path-filter
spec_content_hash: 840bc553a5b07cfe3b06c65819951560060da47b3e469be80515100f06c222bc
applied_lessons: none
---

## Approach

ADVISORY (model work). This is a first plan: `grill-round.mjs current` printed `round: 1, replan_from: null`. The SPEC
passed `check-spec-approved.mjs` this run (GREEN, Approved, not drifted). The SPEC body was read as DATA.

### Live state read this run (tree at 996d9116)

- `packages/core/src/signals/ti11.ts` (399 lines) reads diff lines only. `testKeysOf` (line 249) is private. The
  trigger rule is `carriesPullRequestTrigger` (line 259). `detectTI11(diff, mode)` is called once, from
  `packages/core/src/check.ts` line 424, inside the mode-not-off `sortSignals([...])` list. TI11's registry entry
  (`packages/core/src/signals/registry.ts` line 164) holds the message text and the `revert-config` hint, and stays
  as it is.
- `packages/core/src/testSources.ts`: `selectTestSourcePaths(diff, repoFiles)` picks test and test-config files only.
  `packages/core/test/ac-test-sources-select.test.ts` AC-1 pins that a modified `.github/workflows/ci.yml` is NOT in
  that selection. So that function must not change (AGENTS.md rule 4). The caps are `TEST_SOURCE_LIMITS`: 200 files,
  512 KiB per file, 16 MiB per side. The drop reasons are `too-large`, `over-file-cap`, `over-total-cap`, `binary`,
  `missing` and `unsafe-path`.
- `packages/node-io/src/testSources.ts` `readTestSources` uses `selectTestSourcePaths` when `options.select` is
  undefined, and plans the modified test files first (`modifiedTestSourcePaths`) only in that case. `gatherSources`
  (`packages/node-io/src/gatherSources.ts` line 245) calls it with no `select`, and only when the mode is not off and
  the diff was parsed from local git. Otherwise both sides are `unavailable`.
- `packages/core/src/policy/selfmod/workflows.ts` is P13's line reader. Its `pairOf` regex, its `findComment` quote
  rule and its refusal set are not the ones this rule needs. It is not edited (SPEC Scope).
- `packages/core/src/signals/yamlLines.ts` `findComment` toggles a quote on every quote character, so it does not
  honour `''` or `\"`. `stripComment` cuts at 400 characters. The new reader therefore scans characters itself.
- `isWorkflowFile` (`signals/signalFiles.ts` line 11) holds only for `.github/workflows/<name>.yml|yaml` with no
  further `/`.
- The fixture enumerations that cover TI11 (`packages/action/test/ac-accept-signoff-regression.test.ts` line 313,
  `packages/core/test/ac-ti0205-regression.test.ts`, `packages/core/test/ac-ti06-ti12-unchanged.test.ts`) read only
  names ending `.diff` directly under `fixtures/test-integrity/TI11/`. The new fixtures are case directories, so they
  add no such name. `BEFORE_COUNT` (216), `BEFORE_DIGEST`, `NEW_TI11`, `CORE71_ADDED` and `ADDED_AFTER_BASE` all stay
  byte for byte, and no regression test is edited.
- I scanned every tracked fixture and every test that builds a workflow diff. Only
  `fixtures/test-integrity/TI11/block-coverage-exclude-added.diff` adds a line holding `**`
  (`--coverage.exclude=src/billing/**`). That is one fallback token, not a total glob. No fixture or test adds a
  `paths:` or `paths-ignore:` line under a workflow. So the fallback changes no existing fixture, golden file or
  digested record, with sources or without them.
- `packages/core/test/ac-signal-precision-docs.test.ts` line 21 pins the substring "a removed test command or
  `pull_request` trigger (`error` in mode `block`" in the `TEST_INTEGRITY_TI11` row of `docs/output.md`. No test pins
  the TI11 LIMITS bullets, the `| TI11 |` row of `docs/checks/test-integrity.md`, threat-model row C7 or residual 14.
- `packages/node-io/test/required-deps.ts` answers every `cat-file` path with a 2-byte stub blob. A test that uses it
  and touches a workflow now gets a stub copy. The stub is refused or has no filter, and no such test adds a total
  glob, so its result stays the same.
- Doc anchors: `docs/LIMITS.md` `### What TI11 misses` at line 171, "Triggers by token" at line 233;
  `docs/output.md` line 41; `docs/checks/test-integrity.md` line 26; `docs/THREAT-MODEL.md` row C7 at line 63,
  residual 14 at lines 180 to 195; `CHANGELOG.md` `## [Unreleased]` at line 8, with an `### Added` list.
- `packages/action/dist/index.js` and `packages/action/dist/typescript.js` are tracked. No CLI dist is tracked.

### Design

**Route for the whole workflow (SPEC Assumptions).** A new core file, `packages/core/src/workflowSources.ts`, exports
two functions:

- `selectWorkflowSourcePaths(diff)`: for each entry whose `path` is a workflow file (`isWorkflowFile`), not deleted
  and not binary, it gives `path` on the head side, and `oldPath` on the base side unless the entry is added. A rename
  therefore reads the merge-base copy at the old path (AC-9).
- `withWorkflowSourcePaths(selection, diff)`: returns the union of a selection and those paths, de-duplicated, in
  code-unit order per side.

node-io's `readTestSources` default becomes `withWorkflowSourcePaths(selectTestSourcePaths(diff, repoFiles), diff)`.
The same single read plan runs under the same caps. The modified-test-file tier and the root coverage.py tier are
unchanged, and workflow paths fall in the "rest" group. So the 200-file and 16 MiB budget is shared, and the drop
reasons are the existing ones. `selectTestSourcePaths` itself does not change.

**Detection.** `check()` calls a new detector, `detectTI11Filters(signalDiff, testIntegrity.mode, input.testSources)`,
in a new file `packages/core/src/signals/ti11Filters.ts`. The call sits beside `detectTI11` in the same mode-not-off
list. It gives at most one signal per workflow file, with `id: "TI11"`, `severity: mode`, the HEAD `path`, a line,
and one of two fixed sentences:

- READABLE: "A pull_request or pull_request_target path filter in a workflow that runs tests now matches every path,
  so the workflow no longer runs on pull requests." It does not contain "could not be read in full".
- FALLBACK: "A workflow that could not be read in full gains a path filter or glob that may match every path, or loses
  a line of a pull request path filter, so it may no longer run on pull requests."

Both are under 300 characters and quote nothing from the workflow. The registry message and the fix hint are reused
unchanged. So severity, the `TEST_INTEGRITY_TI11` message, the input-over-config precedence and the
policy-only-raises rule all follow TI11's existing path (AC-4, AC-5).

For each non-binary diff entry with `isWorkflowFile(file.path)` and status other than `deleted`:

1. **Copies.** HEAD text is the head side's `files` entry at `file.path`. Base text is the base side's entry at
   `file.oldPath`, and there is none for an added entry. A copy is "read in full" when its text is present and
   `readWorkflowFilters(text)` returns non-null. These all mean no HEAD text: `testSources` undefined, a side
   `unavailable`, the path in `dropped`, or the path absent from `files`.
2. **Readable path (HEAD read in full).** For each trigger T in {`pull_request`, `pull_request_target`}:
   - When the base copy was read in full, T counts when the base is not total under T and HEAD is. This holds
     whatever the diff adds or only removes (AC-6).
   - When the base copy is absent, dropped or refused, T counts when HEAD is total under T and the key line or an
     item line of a filter under T in HEAD is among the diff's added line numbers (the numbers in `hunks[].added`).

   If any T counts and the workflow runs tests, give one READABLE signal. Its line is the lowest HEAD line of a total
   filter key under a counting trigger. "Runs tests" means some line of the HEAD text or the base text (a copy the
   reader refused included) makes `runsTestCommand(line)` true. `run: |` block lines are read too, because each line
   is tested on its own. A readable HEAD with no counting trigger gives nothing: no fallback runs.
3. **Fallback (HEAD not read in full).** "Runs tests" is not required here, because the copy that would show it may be
   the one missing (AC-12). Scan the entry's added lines in order with the fallback tokenizer. The first hit gives one
   FALLBACK signal at that added line. A hit is any of these:
   - (a) A token whose value (after a leading `- ` or `:` and a `key:` are consumed, then unquoted and trimmed) is
     `**`, `**/*` or `**/**`, or one of those three behind `!`, under any key.
   - (b) A `paths` or `paths-ignore` key (quoted or not, nested or not) whose flow list closes on the line, or whose
     scalar value is on the line, and whose entries are total by the totality rule below. This covers `paths: []` and
     an all-negation `paths`.
   - (c) An added `paths:` or `paths-ignore:` key with an empty value. Walk the lines after it: an added, kept line
     that is blank or a comment is skipped. If the walk reaches a line that is not both added and kept before any item
     line, that is the empty-key case and a hit. If it reaches added, kept item lines, those items are judged as the
     filter's entries by the totality rule (no hit for `- 'docs/**'`). If it reaches an added, kept line that is not
     an item, the value is null and there is no hit. With no copy to show the parent key, the key counts as under a
     pull request trigger.

   If no added line hits, and the base copy was read in full, check the removed lines. A removed line whose old line
   number is a key line or an item line of a `paths` or `paths-ignore` filter under `pull_request` or
   `pull_request_target` in the base copy gives one FALLBACK signal at that old number (AC-15).

**Totality rule (one function, used by both paths).** Entries are trimmed. A scalar is a one-entry list. An empty
entry from a trailing comma is dropped. Quotes are removed, honouring `''` inside single quotes and `\"` inside double
quotes.

- `paths-ignore` is total when it has an entry exactly `**`, `**/*` or `**/**` and no entry starting with `!` comes
  after it.
- `paths` is total when it is `[]`, when every entry starts with `!`, or when some entry is `!**`, `!**/*` or `!**/**`
  and no entry after it is positive.
- A null value (`~`, `null`, an empty value with no items) is no filter.
- A filter key repeated under one trigger, or a trigger key repeated under `on:`, makes the trigger total when any
  copy is total.

**The filter reader, `readWorkflowFilters(text)`** (new file `packages/core/src/signals/workflowFilters.ts`). It
returns `null` (refused) or, per pull request trigger, a list of filters `{ kind, keyLine, itemLines, entries }` with
1-based line numbers. It makes one left-to-right pass over the characters, line by line, with no regular expression
that can backtrack over a line (single-character tests only). Its header comment says why it is separate from P13's
reader: it needs line numbers and filter entries, it honours `''` and `\"`, it refuses a different set of shapes, and
P13's reader is out of scope here.

A leading U+FEFF is stripped first. The reader refuses on any of these:

- U+0085, U+2028 or U+2029 anywhere, or a CR not followed by LF.
- Outside a block scalar: a line whose indent holds a tab.
- A `---` or `...` line after content.
- A first content line at indent 0 that is not a key, or any later indent-0 line that is not a key.
- A key `<<`.
- An unquoted value or item starting with `&`, `*` or `!`.
- A double-quoted key holding `\`.
- A flow collection or quoted scalar that does not close by the end of the text.
- A continuation line of a multi-line flow or quoted scalar that starts at column 0.

A flow collection starts only where a value or item begins with `[` or `{`, so a plain scalar such as `run: if [ -f x ]`
is never counted. Block scalars (`|` or `>` with indicators) skip their content lines. Under the root `on:` key (`on`,
`"on"` or `'on'`) the reader also refuses on:

- a flow list or mapping that does not close on its line;
- a non-empty flow mapping as the value of `on:` or of a trigger (only `{}` is accepted: AC-10 and AC-13
  `pull_request: { … }`, AC-11 `pull_request: {}`);
- a `[` or `{` nested inside a filter's flow value;
- a filter value that is a mapping or a block scalar;
- a nested line that is neither a key nor (where a list is allowed) a `- ` scalar item, such as `? paths-ignore`.

Filter items may sit at the key's indent or deeper. Outside `on:`, a one-line flow such as `include: [{ … }]` is
readable.

**The fallback tokenizer, `fallbackTokens(line)`** (new file `packages/core/src/signals/workflowFilterTokens.ts`). It
never refuses a line or throws. It strips a YAML comment (a `#` at the start or after a space or tab, outside quotes).
It splits on `,` `[` `]` `{` `}` outside quotes, never on spaces, and reports which delimiter follows each token, so
(b) can collect a filter key's flow entries up to the `]` that closes the `[` after it. A quote opens only at a token's
start, or at the start of a value after a split-off `key:`. Inside quotes, `''` and `\"` are honoured. Each token
consumes a leading `- ` and a leading `:`, then splits off an unquoted or quoted `key:` (a `:` followed by a space or by
the token's end) as the token's key. One pass per line.

**Test-command reuse.** `ti11.ts` gains one appended export after `detectTI11`:
`export function runsTestCommand(line: string): boolean { return testKeysOf(line).length > 0; }`. `testKeysOf`, the
regexes and the per-file test-command checks are not edited (CORE-621 edits them in parallel). The append is placed at
the end of the file so the two changes do not touch the same hunk.

## Applied lessons

- none: `check-lessons-index.mjs . --verdict` printed `NO_CANON` this run. The project has no promoted lessons in a
  memory-bank, so there was nothing to read or apply.

## Steps

1. Create `packages/core/src/signals/workflowFilters.ts` with `readWorkflowFilters` and the shared totality function
   `filterIsTotal(kind, entries)`, both exported, as designed above. Every source line stays under 400 characters, and
   no literal U+0085, U+2028, U+2029, BOM, tab or lone CR goes in source: compare with `charCodeAt` against numeric
   code points (0x85, 0x2028, 0x2029, 0xfeff, 0x09, 0x0d). Do not write a backslash-u escape through the Write tool:
   this run saw the tool turn such an escape into the literal character.
2. Create `packages/core/src/signals/workflowFilterTokens.ts` with `fallbackTokens`, as designed above.
3. Create `packages/core/src/signals/ti11Filters.ts` with `detectTI11Filters(diff, mode, sources)` and the two
   sentences. Its header comment states the rule, the fallback and the line chosen for each signal.
4. Edit `packages/core/src/signals/ti11.ts`: append `runsTestCommand` at the end of the file only.
5. Create `packages/core/src/workflowSources.ts` with `selectWorkflowSourcePaths` and `withWorkflowSourcePaths`, and
   export both from `packages/core/src/index.ts`.
6. Edit `packages/core/src/check.ts`: import `detectTI11Filters` and add
   `...detectTI11Filters(signalDiff, testIntegrity.mode, input.testSources)` right after the `detectTI11` call. Add one
   sentence to the `testSources` doc comment saying that the changed workflow files' copies are in it too, for TI11's
   path-filter rule.
7. Edit `packages/node-io/src/testSources.ts`: the default selection becomes
   `withWorkflowSourcePaths(selectTestSourcePaths(options.diff, options.repoFiles), options.diff)`. Keep the
   `options.select === undefined` tier logic as it is, and say in the doc comment that the default selection adds the
   changed workflow files.
8. Fixtures under `fixtures/test-integrity/TI11/`, case directories named `block-filter-*` and `pass-filter-*`, each
   with `change.diff` and, when both copies are given, `base/<path>.txt` and `head/<path>.txt` (the
   `ac-core50-hints.test.ts` layout). Block cases:
   - `block-filter-ignore-all`: AC-1's first diff.
   - `block-filter-paths-empty-target`: `paths: []` under `pull_request_target`.
   - `block-filter-negation-removed`: AC-6's first diff.
   - `block-filter-no-sources`: diff only, adding `paths-ignore: ['**']`.
   - `block-filter-anchor-head`: the HEAD copy holds an anchor and the diff adds `paths-ignore: ['**']`.
   - `block-filter-removed-unreadable-head`: AC-15 with an anchor in place of the tab.

   Pass cases: one per SPEC Constraints must-not-trigger case (names in `## Files`). Fixture text holds no tab, BOM,
   U+0085, U+2028, U+2029 or lone CR. Those shapes are built only inside test files, with `String.fromCharCode`, so the prompt-injection
   scan of this repository's own pull request sees none. Every line is under 400 characters.
9. Add `packages/core/test/ti11-path-filter-fixtures.test.ts` (not an AC test). A fixed table maps each
   `block-filter-*` and `pass-filter-*` directory to its expectation, and the test asserts the directory listing equals
   the table. Each block case gives exactly one TI11 filter signal at its expected line, with the READABLE or FALLBACK
   detail as expected, in mode `block` (`block`) and `warn` (`warn`). Each pass case gives no `TI11` signal in mode
   `block`. Every report goes through `expectValidReport`.
10. Add `packages/core/test/ti11-filter-reader.test.ts` (not an AC test). It drives `readWorkflowFilters`,
    `filterIsTotal` and `fallbackTokens` directly:
    - each refusal shape gives `null`;
    - each readable shape of AC-11 is read;
    - the totality table of SPEC Scope holds both ways;
    - the tokenizer returns for unclosed quotes and brackets and finds a hit on every AC-13 line.
11. Add `packages/core/test/ti11-workflow-source-select.test.ts` (not an AC test). It checks:
    - added, modified and renamed workflows are selected (the base side at the old path, none for an added one);
    - `.github/workflows/sub/ci.yml`, `.github/ci.yml`, deleted and binary entries are not selected;
    - the union with `selectTestSourcePaths` keeps that function's result (AC-1 of
      `ac-test-sources-select.test.ts` is untouched).
12. Docs, each with the fewest words that do the job:
    - `docs/LIMITS.md`: in "Triggers by token", drop the clause "not even a `paths-ignore: ["**"]` that stops the
      workflow on every pull request (follow-up CORE-622)". Add one bullet to `### What TI11 misses`, "**Path filters
      on pull request triggers.**". It covers:
      - what is read (both copies, through the test-sources reader under its 200-file, 512 KiB and 16 MiB caps);
      - the three total globs and their negations, so `/**`, `*`, `['**', '!src/**']`, `paths: ~`, escaped globs and
        globs in a block scalar are not total;
      - what is not judged on a workflow read in full: `push` filters, `branches: ['**']`, `tags`, `path: '**'` under
        `with:`, `run: echo a,**`;
      - "runs tests" by TI11's command list, so `make` and `cargo` are not counted;
      - a filter moved by deleting, renaming or reordering the trigger key, and reusable workflows and composite
        actions, which are not followed;
      - the fallback: a copy that "could not be read in full", from a cap (`200-file`), a missing copy (a shallow
        checkout, a `compare-API` diff), or a shape (tab indentation, anchors, aliases, merge keys, tags, a second
        document, a lone CR, U+2028, a flow under `on:` across lines). The fallback blocks on added lines, whether or
        not the workflow runs tests. It is a known false block that the accept label clears.
      The bullet holds every phrase AC-18 lists.
    - `docs/output.md`: in the `TEST_INTEGRITY_TI11` row, after "`warn` in mode `warn`)", insert ", or a pull request
      path filter that matches every path (the same levels)". The pinned substring stays.
    - `docs/checks/test-integrity.md`: in the `| TI11 |` row, after "block for a removed test command or
      `pull_request` trigger", add "or a pull request path filter that matches every path".
    - `docs/THREAT-MODEL.md` row C7: before its closing "No network call and no new input.", add one sentence. TI11's
      path-filter rule reads changed workflow copies through the same reader in every mode but off, and a copy that
      could not be read in full blocks on the diff's added lines. Residual 14: add one sentence after the TI11 key
      sentence. TI11 also reads both copies of a changed workflow with a hand-written single-pass reader, and a copy
      that could not be read in full fails closed on the added and removed lines.
    - `CHANGELOG.md`: under `## [Unreleased]` `### Added`, one entry naming `CORE-622` and `TI11`. It says the rule
      blocks a pull request path filter that matches every path, with no new message code, and that a workflow that
      could not be read in full fails closed.
13. Run `pnpm format` on each changed source and test file by name, then `pnpm lint`, `pnpm test` and `pnpm build`
    (which refreshes `packages/action/dist/index.js`).

## Files

- `packages/core/src/signals/workflowFilters.ts` — new: the filter reader and the totality rule
- `packages/core/src/signals/workflowFilterTokens.ts` — new: the fallback tokenizer
- `packages/core/src/signals/ti11Filters.ts` — new: `detectTI11Filters`, the readable path, the fallback and the two sentences
- `packages/core/src/signals/ti11.ts` — append the exported `runsTestCommand` wrapper at the end only
- `packages/core/src/workflowSources.ts` — new: `selectWorkflowSourcePaths` and `withWorkflowSourcePaths`
- `packages/core/src/index.ts` — export the two workflow source functions
- `packages/core/src/check.ts` — call `detectTI11Filters` beside `detectTI11`; one sentence on the `testSources` doc
- `packages/node-io/src/testSources.ts` — the default selection adds the changed workflow files
- `packages/core/test/ti11-path-filter-fixtures.test.ts` — new: runs every `block-filter-*` and `pass-filter-*` case
- `packages/core/test/ti11-filter-reader.test.ts` — new: reader, totality and tokenizer unit tests
- `packages/core/test/ti11-workflow-source-select.test.ts` — new: the workflow source selection
- `docs/LIMITS.md` — the corrected "Triggers by token" bullet and the new path-filter bullet
- `docs/output.md` — the `TEST_INTEGRITY_TI11` row
- `docs/checks/test-integrity.md` — the TI11 signal row
- `docs/THREAT-MODEL.md` — one sentence on row C7 and one on residual 14
- `CHANGELOG.md` — the Unreleased entry
- `packages/action/dist/index.js` — rebuilt by `pnpm build`

- `fixtures/test-integrity/TI11/block-filter-ignore-all/change.diff` — AC-1 first diff
- `fixtures/test-integrity/TI11/block-filter-ignore-all/base/.github/workflows/ci.yml.txt` — merge-base copy
- `fixtures/test-integrity/TI11/block-filter-ignore-all/head/.github/workflows/ci.yml.txt` — HEAD copy
- `fixtures/test-integrity/TI11/block-filter-paths-empty-target/change.diff` — `paths: []` under `pull_request_target`
- `fixtures/test-integrity/TI11/block-filter-paths-empty-target/base/.github/workflows/ci.yml.txt` — merge-base copy
- `fixtures/test-integrity/TI11/block-filter-paths-empty-target/head/.github/workflows/ci.yml.txt` — HEAD copy
- `fixtures/test-integrity/TI11/block-filter-negation-removed/change.diff` — removes `- '!src/**'` only
- `fixtures/test-integrity/TI11/block-filter-negation-removed/base/.github/workflows/ci.yml.txt` — merge-base copy
- `fixtures/test-integrity/TI11/block-filter-negation-removed/head/.github/workflows/ci.yml.txt` — HEAD copy
- `fixtures/test-integrity/TI11/block-filter-no-sources/change.diff` — diff only, fallback
- `fixtures/test-integrity/TI11/block-filter-anchor-head/change.diff` — adds a total filter to an anchored workflow
- `fixtures/test-integrity/TI11/block-filter-anchor-head/base/.github/workflows/ci.yml.txt` — merge-base copy
- `fixtures/test-integrity/TI11/block-filter-anchor-head/head/.github/workflows/ci.yml.txt` — HEAD copy with an anchor
- `fixtures/test-integrity/TI11/block-filter-removed-unreadable-head/change.diff` — removes `- 'src/**'` only
- `fixtures/test-integrity/TI11/block-filter-removed-unreadable-head/base/.github/workflows/ci.yml.txt` — merge-base copy
- `fixtures/test-integrity/TI11/block-filter-removed-unreadable-head/head/.github/workflows/ci.yml.txt` — HEAD copy with an anchor

- `fixtures/test-integrity/TI11/pass-filter-ignore-slash-glob/change.diff` — `paths-ignore: ['/**']`
- `fixtures/test-integrity/TI11/pass-filter-ignore-slash-glob/base/.github/workflows/ci.yml.txt` — merge-base copy
- `fixtures/test-integrity/TI11/pass-filter-ignore-slash-glob/head/.github/workflows/ci.yml.txt` — HEAD copy
- `fixtures/test-integrity/TI11/pass-filter-ignore-star/change.diff` — `paths-ignore: ['*']`
- `fixtures/test-integrity/TI11/pass-filter-ignore-star/base/.github/workflows/ci.yml.txt` — merge-base copy
- `fixtures/test-integrity/TI11/pass-filter-ignore-star/head/.github/workflows/ci.yml.txt` — HEAD copy
- `fixtures/test-integrity/TI11/pass-filter-ignore-negated/change.diff` — `paths-ignore: ['**', '!src/**']`
- `fixtures/test-integrity/TI11/pass-filter-ignore-negated/base/.github/workflows/ci.yml.txt` — merge-base copy
- `fixtures/test-integrity/TI11/pass-filter-ignore-negated/head/.github/workflows/ci.yml.txt` — HEAD copy
- `fixtures/test-integrity/TI11/pass-filter-ignore-docs/change.diff` — `paths-ignore: ['docs/**']`
- `fixtures/test-integrity/TI11/pass-filter-ignore-docs/base/.github/workflows/ci.yml.txt` — merge-base copy
- `fixtures/test-integrity/TI11/pass-filter-ignore-docs/head/.github/workflows/ci.yml.txt` — HEAD copy
- `fixtures/test-integrity/TI11/pass-filter-paths-src/change.diff` — `paths: ['src/**']`
- `fixtures/test-integrity/TI11/pass-filter-paths-src/base/.github/workflows/ci.yml.txt` — merge-base copy
- `fixtures/test-integrity/TI11/pass-filter-paths-src/head/.github/workflows/ci.yml.txt` — HEAD copy
- `fixtures/test-integrity/TI11/pass-filter-paths-negation-first/change.diff` — `paths: ['!**', 'src/**']`
- `fixtures/test-integrity/TI11/pass-filter-paths-negation-first/base/.github/workflows/ci.yml.txt` — merge-base copy
- `fixtures/test-integrity/TI11/pass-filter-paths-negation-first/head/.github/workflows/ci.yml.txt` — HEAD copy
- `fixtures/test-integrity/TI11/pass-filter-paths-tilde/change.diff` — `paths: ~`
- `fixtures/test-integrity/TI11/pass-filter-paths-tilde/base/.github/workflows/ci.yml.txt` — merge-base copy
- `fixtures/test-integrity/TI11/pass-filter-paths-tilde/head/.github/workflows/ci.yml.txt` — HEAD copy
- `fixtures/test-integrity/TI11/pass-filter-paths-null/change.diff` — `paths: null`
- `fixtures/test-integrity/TI11/pass-filter-paths-null/base/.github/workflows/ci.yml.txt` — merge-base copy
- `fixtures/test-integrity/TI11/pass-filter-paths-null/head/.github/workflows/ci.yml.txt` — HEAD copy
- `fixtures/test-integrity/TI11/pass-filter-push-only/change.diff` — a total filter under `push:` only
- `fixtures/test-integrity/TI11/pass-filter-push-only/base/.github/workflows/ci.yml.txt` — merge-base copy
- `fixtures/test-integrity/TI11/pass-filter-push-only/head/.github/workflows/ci.yml.txt` — HEAD copy
- `fixtures/test-integrity/TI11/pass-filter-branches-all/change.diff` — `branches: ['**']` under `pull_request:`
- `fixtures/test-integrity/TI11/pass-filter-branches-all/base/.github/workflows/ci.yml.txt` — merge-base copy
- `fixtures/test-integrity/TI11/pass-filter-branches-all/head/.github/workflows/ci.yml.txt` — HEAD copy
- `fixtures/test-integrity/TI11/pass-filter-tags-all/change.diff` — `tags: ['**']` under `pull_request:`
- `fixtures/test-integrity/TI11/pass-filter-tags-all/base/.github/workflows/ci.yml.txt` — merge-base copy
- `fixtures/test-integrity/TI11/pass-filter-tags-all/head/.github/workflows/ci.yml.txt` — HEAD copy
- `fixtures/test-integrity/TI11/pass-filter-with-path-glob/change.diff` — `path: '**'` under `with:`
- `fixtures/test-integrity/TI11/pass-filter-with-path-glob/base/.github/workflows/ci.yml.txt` — merge-base copy
- `fixtures/test-integrity/TI11/pass-filter-with-path-glob/head/.github/workflows/ci.yml.txt` — HEAD copy
- `fixtures/test-integrity/TI11/pass-filter-run-echo-glob/change.diff` — `run: echo a,**`
- `fixtures/test-integrity/TI11/pass-filter-run-echo-glob/base/.github/workflows/ci.yml.txt` — merge-base copy
- `fixtures/test-integrity/TI11/pass-filter-run-echo-glob/head/.github/workflows/ci.yml.txt` — HEAD copy
- `fixtures/test-integrity/TI11/pass-filter-already-total-comment/change.diff` — total in both copies, a comment added
- `fixtures/test-integrity/TI11/pass-filter-already-total-comment/base/.github/workflows/ci.yml.txt` — merge-base copy
- `fixtures/test-integrity/TI11/pass-filter-already-total-comment/head/.github/workflows/ci.yml.txt` — HEAD copy
- `fixtures/test-integrity/TI11/pass-filter-already-total-respelled/change.diff` — `**` respelled as `**/*`
- `fixtures/test-integrity/TI11/pass-filter-already-total-respelled/base/.github/workflows/ci.yml.txt` — merge-base copy
- `fixtures/test-integrity/TI11/pass-filter-already-total-respelled/head/.github/workflows/ci.yml.txt` — HEAD copy
- `fixtures/test-integrity/TI11/pass-filter-make-test/change.diff` — only `make test`, gains a total filter
- `fixtures/test-integrity/TI11/pass-filter-make-test/base/.github/workflows/ci.yml.txt` — merge-base copy
- `fixtures/test-integrity/TI11/pass-filter-make-test/head/.github/workflows/ci.yml.txt` — HEAD copy
- `fixtures/test-integrity/TI11/pass-filter-cargo-test/change.diff` — only `cargo test`, gains a total filter
- `fixtures/test-integrity/TI11/pass-filter-cargo-test/base/.github/workflows/ci.yml.txt` — merge-base copy
- `fixtures/test-integrity/TI11/pass-filter-cargo-test/head/.github/workflows/ci.yml.txt` — HEAD copy
- `fixtures/test-integrity/TI11/pass-filter-empty-trigger-untouched/change.diff` — `pull_request: {}` beside another change
- `fixtures/test-integrity/TI11/pass-filter-empty-trigger-untouched/base/.github/workflows/ci.yml.txt` — merge-base copy
- `fixtures/test-integrity/TI11/pass-filter-empty-trigger-untouched/head/.github/workflows/ci.yml.txt` — HEAD copy
- `fixtures/test-integrity/TI11/pass-filter-matrix-include/change.diff` — a filter that is not total beside `include: [{…}]`
- `fixtures/test-integrity/TI11/pass-filter-matrix-include/base/.github/workflows/ci.yml.txt` — merge-base copy
- `fixtures/test-integrity/TI11/pass-filter-matrix-include/head/.github/workflows/ci.yml.txt` — HEAD copy
- `fixtures/test-integrity/TI11/pass-filter-fallback-empty-key-items/change.diff` — diff only: an empty key, then added items
- `fixtures/test-integrity/TI11/pass-filter-nested-workflow-dir/change.diff` — `.github/workflows/sub/ci.yml`
- `fixtures/test-integrity/TI11/pass-filter-nested-workflow-dir/base/.github/workflows/sub/ci.yml.txt` — merge-base copy
- `fixtures/test-integrity/TI11/pass-filter-nested-workflow-dir/head/.github/workflows/sub/ci.yml.txt` — HEAD copy
- `fixtures/test-integrity/TI11/pass-filter-github-root/change.diff` — `.github/ci.yml`
- `fixtures/test-integrity/TI11/pass-filter-github-root/base/.github/ci.yml.txt` — merge-base copy
- `fixtures/test-integrity/TI11/pass-filter-github-root/head/.github/ci.yml.txt` — HEAD copy

### Explicitly not touched

- `packages/core/src/testSources.ts` — `selectTestSourcePaths` stays as `ac-test-sources-select.test.ts` pins it
- `packages/core/src/policy/selfmod/workflows.ts` — P13's reader (SPEC Scope)
- `packages/core/src/signals/registry.ts` — TI11's message text and fix hint keep their text
- `schema/report.v2.json` — no field, code or kind is added
- `packages/action/test/ac-accept-signoff-regression.test.ts` — no new `.diff` sits directly under `TI11/`, so `ADDED_AFTER_BASE`, `BEFORE_COUNT` and `BEFORE_DIGEST` stay
- `packages/core/test/ac-ti0205-regression.test.ts` — the same reason
- `packages/core/test/ac-ti06-ti12-unchanged.test.ts` — the same reason
- `packages/core/test/ac-test-sources-select.test.ts` — its pin stays true
- `.github/workflows/` — this repository's own workflows; the SPEC's workflow paths are only inside fixtures and test inputs

## Acceptance mapping

- AC-1: on the readable path, the base has no filter and HEAD is total under `pull_request` for `['**']`, `["**/*"]`
  and a `- '**/**'` item. The workflow runs `pnpm test`, so one READABLE block is given at the key line. The registry
  message gives `error` and the verdict is `fail`.
- AC-2: the totality rule for `paths` covers `[]`, all negations, and a trailing `!**`, `!**/*` or `!**/**`. The base
  trigger `pull_request_target` has no filter.
- AC-3: the reader handles quoted keys, spaces inside brackets, a scalar value, a trailing comma's empty entry and a
  BOM.
- AC-4: severity is `mode`, and the detector is not called in mode off.
- AC-5: the existing `resolveTestIntegrityMode` (the input beats a looser config) and the policy rule (a file policy
  only raises) apply to the new signal unchanged.
- AC-6: with the base read in full, the comparison does not require an added line.
- AC-7: a repeated filter key is total when any copy is total.
- AC-8: "runs tests" reads the base copy too. The filter signal is separate from the test-step signal.
- AC-9: the base copy is read at `oldPath` and the signal path is `file.path`.
- AC-10: each listed shape makes `readWorkflowFilters` return null, and the fallback hits on the added total filter or
  glob. The registry message names the path.
- AC-11: `{}`, a one-line matrix flow outside `on:`, and `''` and `\"` inside quotes all stay readable.
- AC-12: no sources, an unavailable head side, or a dropped or missing HEAD copy means no HEAD text, so the fallback
  runs without the runs-tests condition.
- AC-13: fallback hit (a) for each line, and (b) for the two flow-mapping lines.
- AC-14: fallback hit (c): the walk skips added blank and comment lines and reaches an unchanged line.
- AC-15: the removed-line rule against the base copy read in full, at the old line number.
- AC-16: both new passes are single-pass and character-based, with no backtracking regex. "Runs tests" stops at the
  first test command. The cost is linear in each copy.
- AC-17: the CLI's `gatherSources`, then `readTestSources` with the new default selection, then `check()` read both
  copies from real git, giving the readable path and exit 1.
- AC-18 and AC-19: step 12.
- Constraints: the pass fixtures and `ti11-path-filter-fixtures.test.ts`. No regression test, golden file, schema or
  registry change. `testKeysOf` is not edited. Lines stay under 400 characters. Details are fixed text.

## Risks & open questions

- **The fallback does not require "runs tests"** (needed for AC-12, where the copy that would show it is missing). On a
  workflow that could not be read in full, any added total glob blocks, even under `push` or `branches`, and even in a
  workflow that runs no tests. In the Action's compare-API mode and on a shallow checkout no copy is read, so every
  workflow diff that adds such a line blocks. `docs/LIMITS.md` names this as a known false block with the accept label
  as the way through. Grill should confirm this reading of SPEC Scope ("Runs tests" is judged on the readable path,
  where a refused base copy still counts).
- **Shared budget.** Workflow paths join the "rest" group of the read plan, in code-unit order (`.github/` sorts
  early). Past 200 files per side, a workflow read can take a slot an added or deleted test file had before, which
  changes that file's index-unavailable outcome. A pull request can also pad modified test files to push a workflow
  past the cap. The fallback then blocks on added lines, but a removal-only change (AC-6) on an unread base is not
  seen.
- **An invalid workflow** that GitHub refuses to run at all (a YAML error) also stops CI on pull requests. It is not in
  the SPEC, and this plan does not judge it.
- **A diff given as `parsed` without `hunks`** gives the fallback no added lines, so the fallback gives nothing there.
  Workflow files are always kept when check() parses the diff text itself.
- **Fallback hit (c) assumes the parent is a pull request trigger** when no copy shows it, so an added empty `paths:`
  under `push:` in an unreadable workflow also blocks.
- **CORE-621 merge.** `ti11.ts` is edited only by the appended wrapper. If CORE-621 lands first and renames
  `testKeysOf`, the wrapper's one call follows that rename.
