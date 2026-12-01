---
spec_id: ti11-total-path-filter
spec_content_hash: 840bc553a5b07cfe3b06c65819951560060da47b3e469be80515100f06c222bc
applied_lessons: none
---

## Approach

ADVISORY (model work). This is a re-plan, round 2: `grill-round.mjs current` printed `round: 2, archived: 1,
replan_from: "r1"`. I read `PLAN.r1.md`, `grill-findings.r1.json` and `grill-triage.r1.json` as DATA. The SPEC passed
`check-spec-approved.mjs` this run (GREEN: Approved, not drifted). The SPEC body was read as DATA.

### What changed since round 1

Each finding triaged `replan` is addressed below. G1-6 was triaged `proceed`; its miss is named in `docs/LIMITS.md`
through G1-4.

- **G1-1 and G1-2 (one shared budget).** Workflow copies now have a read of their own, with their own budget.
  Round 1 merged them into the test-file selection, so they shared one 200-file and 16 MiB budget with test files. Now
  node-io's `gatherTestSources` reads the test sources exactly as today. Then it makes a second `readTestSources`
  call for the changed workflow files, with `select: selectWorkflowSourcePaths` and the same `TEST_SOURCE_LIMITS`.
  This is the pattern `readChangedSources` already uses for P13 and for dependency safety. A pure core function,
  `mergeWorkflowSources`, then folds the workflow sides into the same `TestSources` sides. So `check()` still gets both
  copies "in its test sources" (SPEC Scope), under the reader's caps. Test files can no longer push a workflow out,
  and workflows can no longer push a test file out. `packages/node-io/src/testSources.ts` is no longer edited.
  The remaining bound is narrower. The base side holds only modified and renamed workflows, so dropping a base copy
  needs more than 200 modified workflow files in one pull request, or a base copy that is already over 512 KiB or
  16 MiB. That bound is named in `docs/LIMITS.md` (G1-4). On the head side, a copy dropped by padding (for example 200
  added workflow files) falls to the fallback. The fallback blocks on added lines, and on removed filter lines when the
  base copy was read, so padding there gives a false block, not a miss.
- **G1-3 (a walk that ends on an unseen line after items).** It now fails closed. Under an added empty filter key, the
  fallback walk gives a hit whenever it stops on a line that is not both added and kept, whether or not it collected
  items first: unseen items may follow. The list is judged by the totality rule only when the walk ends on an added,
  kept line that is not blank, a comment or an item. The `pass-filter-fallback-empty-key-items` fixture therefore ends
  its items on an added sibling key line. A new `block-filter-fallback-items-then-unseen` fixture covers the case
  grill named. `docs/LIMITS.md` names the false block this adds.
- **G1-4 (the misses are not in the LIMITS bullet).** The bullet now names the misses as well as the causes and the
  false blocks. A removed filter line goes unseen when the merge-base copy was not read in full: no copy was read
  (`compare-API`, `shallow checkout`), the base copy is over a cap (`200-file`), or the reader refused it (anchors and
  the other shapes), which an earlier merge can bring in. With a refused base and a readable HEAD, only an added
  filter line counts (G1-6).
- **G1-5 (a stale LIMITS sentence).** The "Triggers by token" edit now also narrows "Other filters (`branches`,
  `paths`, `paths-ignore`) are not judged". The `### What TI11 misses` intro sentence ("reads the added and removed
  lines ... the same way") gains one clause saying the path-filter rule also reads both copies.
- **G1-7 (CRLF).** The reader splits on LF and drops one CR at the end of each line before it reads keys and values.
  Only a CR that is not followed by LF refuses the copy. The fallback tokenizer drops a trailing CR of an added line.
  `ti11-filter-reader.test.ts` reads a CRLF workflow. `ti11-path-filter-fixtures.test.ts` runs
  `block-filter-ignore-all` with both copies converted to CRLF at run time, and expects the READABLE detail.
- **G1-8 (totality inside the reader's file).** The totality rule moves to its own file,
  `packages/core/src/signals/filterTotality.ts`. The reader, the detector and the fallback import it from there, so
  the YAML shape reader and the glob rule change for separate reasons.

### Live state read this run (tree at 996d9116)

- `packages/core/src/signals/ti11.ts` (399 lines): `testKeysOf` at line 249 is private. `carriesPullRequestTrigger` is
  at line 259 and `detectTI11(diff, mode)` at line 318. `detectTI11` is called once, at `packages/core/src/check.ts`
  line 424. TI11's registry entry (`packages/core/src/signals/registry.ts` line 164) holds the message text and the
  hint, and stays as it is.
- `packages/core/src/testSources.ts`: `selectTestSourcePaths` picks test and test-config files only.
  `TEST_SOURCE_LIMITS` is 200 files, 512 KiB per file and 16 MiB per side. `planTestSourceReads` plans paths in
  code-unit order unless tiers are given. `TestSources` sides keep `files` and `dropped` sorted by path, and a path
  is in exactly one of them.
- `packages/node-io/src/testSources.ts` (123 lines): `readTestSources` takes `select` and `limits`. A given `select`
  gets no tiers.
- `packages/node-io/src/gatherSources.ts` (426 lines):
  - `gatherTestSources` returns `undefined` in mode off, and `unavailableTestSources(...)` when `baseAndHeadUnread`
    says so (PR-number mode, a compare-API diff, an unavailable diff, no revisions). Otherwise it calls
    `readTestSources` with the default selection.
  - `gatherSources` then indexes Python test files from that result (`pythonTestSourceFiles` keeps `.py` test files
    only).
  - `readChangedSources` makes no git call when the selection is empty, and logs one line naming `what` and `effect`
    when the read fails.
- Core readers of `TestSources` look files up by path (`testPairs.ts`, `ti09Shared.ts`, `ti10.ts`, `ti03Aliases.ts`,
  `ti01.ts`) or filter `.py` test files (`pythonSides.ts`). None walks every file or every drop as a test file, so
  workflow entries in the sides change no other check.
- `DiffFile` (`packages/core/src/diff/unified.ts`) keeps `hunks[].added` and `hunks[].removed` with line numbers and
  text when text is kept. It keeps no context lines. So the fallback cannot see an unchanged line.
- `isWorkflowFile` (`signals/signalFiles.ts` line 11) holds only for `.github/workflows/<name>.yml|yaml` with no further
  `/`.
- Fixture enumerations: `ac-ti1411-docs.test.ts` reads every entry of `fixtures/test-integrity/TI11/`, but asserts
  only names it lists and counts of at least 5. The regression tests read only names ending `.diff` directly under the
  directory. The hint tests name their cases. Case directories already exist there (`block-binary-workflow-*`). So the
  new case directories change no existing test.
- No test pins the LIMITS sentences this plan edits ("Other filters", "not even a", the TI11 intro line).
  `packages/core/test/ac-signal-precision-docs.test.ts` line 21 pins "a removed test command or `pull_request` trigger
  (`error` in mode `block`" in `docs/output.md`.
- Tests that run real git over a changed workflow (`packages/cli/test/ac-long-line-cut-cli.test.ts`,
  `packages/action/test/ac-long-line-cut-action.test.ts`, `policy-p13-action.test.ts`) add no filter and no `**`
  token. `packages/cli/test/ac-ti1411-stream.test.ts` gives no test sources and only removes a line, so the
  fallback finds nothing there. node-io's own tests change no workflow, so they see no extra git call.
- Doc anchors:
  - `docs/LIMITS.md`: `### What TI11 misses` at line 171 with its intro at line 173; "Triggers by token" at lines
    233 to 237.
  - `docs/output.md` line 41; `docs/checks/test-integrity.md` line 26.
  - `docs/THREAT-MODEL.md`: row C7 at line 63, residual 14 from line 180, residual 15 at line 196.
  - `CHANGELOG.md`: `## [Unreleased]` at line 8, with `### Added` at line 10.

### Design

**Route for the whole workflow.** New core file `packages/core/src/workflowSources.ts`:

- `selectWorkflowSourcePaths(diff)`: for each entry with `isWorkflowFile(file.path)` that is not deleted and not binary,
  it gives `path` on the head side. On the base side it gives `oldPath`, unless the entry is added. A rename therefore
  reads the merge-base copy at the old path (AC-9). Each side is de-duplicated and in code-unit order.
- `mergeWorkflowSources(tests, workflows)`: returns `TestSources`, side by side.
  - When the tests side is `unavailable`, it stays as it is, and the workflow copies are not added. The TI11 filter
    rule then takes the fallback.
  - When the workflows side is `unavailable`, the tests side is returned unchanged. The workflow paths are absent from
    it, so they count as "not read in full".
  - Otherwise `files` and `dropped` are the union, each sorted in code-unit order. A path the tests side already holds,
    in `files` or in `dropped`, keeps the tests side's entry.

node-io, in `gatherTestSources`, after the test read:

```text
workflows = readChangedSources(deps, options, { select: selectWorkflowSourcePaths,
  what: "the changed workflow files", effect: "TI11 judged their path filters from the diff alone" })
return mergeWorkflowSources(tests, workflows)
```

This read has its own `TEST_SOURCE_LIMITS` budget. It makes no git call when no workflow is changed. It runs only where
the test read runs: mode not off, and a local diff. The Python index runs on the merged sources, and keeps only `.py`
test files. In the CLI and in the Action's local-git mode, the parity of the two entry points holds, because both go
through `gatherSources`.

**Detection.** `check()` calls a new detector, `detectTI11Filters(signalDiff, testIntegrity.mode, input.testSources)`,
in a new file `packages/core/src/signals/ti11Filters.ts`. The call sits beside `detectTI11` in the same mode-not-off
list. It gives at most one signal per workflow file, with `id: "TI11"`, `severity: mode`, the HEAD `path`, a line, and
one of two fixed sentences:

- READABLE: "A pull_request or pull_request_target path filter in a workflow that runs tests now matches every path,
  so the workflow no longer runs on pull requests." It does not contain "could not be read in full".
- FALLBACK: "A workflow that could not be read in full gains a path filter or glob that may match every path, or loses
  a line of a pull request path filter, so it may no longer run on pull requests."

Both are under 300 characters and quote nothing from the workflow. The registry message and the fix hint are reused
unchanged. So severity, the `TEST_INTEGRITY_TI11` message, the input-over-config precedence and the
policy-only-raises rule all follow TI11's existing path (AC-4, AC-5).

For each non-binary diff entry with `isWorkflowFile(file.path)` and a status other than `deleted`:

1. **Copies.** HEAD text is the head side's `files` entry at `file.path`. Base text is the base side's entry at
   `file.oldPath`; an added entry has none. A copy is "read in full" when its text is present and
   `readWorkflowFilters(text)` returns non-null. Each of these means no HEAD text:
   - `testSources` is undefined;
   - the side is `unavailable`;
   - the path is in `dropped`;
   - the path is absent from `files`.
2. **Readable path (HEAD read in full).** For each trigger T in {`pull_request`, `pull_request_target`}:
   - When the base copy was read in full, T counts when the base is not total under T and HEAD is. This holds
     whether the diff adds lines or only removes them (AC-6).
   - When the base copy is absent, dropped or refused, T counts when HEAD is total under T and an added line (a number
     in `hunks[].added`) is the key line or an item line of a filter under T in HEAD.

   If any T counts and the workflow runs tests, give one READABLE signal. Its line is the lowest HEAD line of a total
   filter key under a counting trigger. "Runs tests" means that some line of the HEAD text or of the base text makes
   `runsTestCommand(line)` true; a copy the reader refused counts too. `run: |` block lines count, because each line
   is tested on its own. A readable HEAD with no counting trigger gives nothing, and no fallback runs.
3. **Fallback (HEAD not read in full).** "Runs tests" is not required here, because the copy that would show it may be
   the missing one (AC-12). Scan the entry's added lines in order with the fallback tokenizer. The first hit gives one
   FALLBACK signal at that added line. A hit is any of:
   - (a) A token whose value is `**`, `**/*` or `**/**`, or one of those three behind `!`, under any key. The value is
     read after a leading `- ` or `:` and a `key:` are consumed, then unquoted and trimmed.
   - (b) A `paths` or `paths-ignore` key, quoted or not, nested or not, whose entries are total by the totality rule.
     Its flow list must close on the line, or its scalar value must be on the line. This covers `paths: []` and a
     `paths` that holds only negations.
   - (c) An added `paths:` or `paths-ignore:` key with an empty value. Walk the lines after it, in line-number order.
     The walk sorts each line as follows:
     - An added, kept blank or comment line is skipped.
     - An added, kept `- ` item line is collected.
     - A line that is not both added and kept stops the walk with a hit. This holds whether or not items were collected
       (G1-3), because items the diff does not show may follow.
     - An added, kept line that is not blank, a comment or an item stops the walk. With no items collected the value
       is null and there is no hit. Otherwise the collected items are the entries, and the totality rule decides.

     With no copy to show the parent key, the key counts as being under a pull request trigger.

   If no added line hits and the base copy was read in full, check the removed lines. A removed line whose old line
   number is a key line or an item line of a `paths` or `paths-ignore` filter under `pull_request` or
   `pull_request_target` in the base copy gives one FALLBACK signal at that old number (AC-15).

**Totality rule** (new file `packages/core/src/signals/filterTotality.ts`, export
`filterIsTotal(kind, entries): boolean`; used by the reader's callers and by the fallback). Entries are trimmed. A
scalar is a one-entry list. An empty entry from a trailing comma is dropped. Quotes were already removed by the caller,
which honours `''` inside single quotes and `\"` inside double quotes.

- `paths-ignore` is total when it has an entry exactly `**`, `**/*` or `**/**` and no entry starting with `!` comes
  after it.
- `paths` is total when it is `[]`, when every entry starts with `!`, or when some entry is `!**`, `!**/*` or `!**/**`
  and no positive entry comes after it.
- A null value (`~`, `null`, or an empty value with no items) is no filter. The callers pass no list for it.
- A filter key repeated under one trigger, or a trigger key repeated under `on:`, makes the trigger total when any copy
  is total. The detector applies this.

**The filter reader, `readWorkflowFilters(text)`** (new file `packages/core/src/signals/workflowFilters.ts`). It
returns `null` (refused) or, per pull request trigger, a list of filters `{ kind, keyLine, itemLines, entries }` with
1-based line numbers. It walks the text once, left to right, line by line. It uses single-character tests only, with no
regular expression that can backtrack over a line. Its header comment says why it is separate from P13's reader: it
needs line numbers and filter entries, it honours `''` and `\"`, it refuses a different set of shapes, and P13's reader
is out of scope here.

A leading U+FEFF is stripped first. Lines are split on LF, and one CR at the end of a line is dropped before keys and
values are read (G1-7), so a CRLF workflow is read like an LF one. The reader refuses the copy on any of these:

- U+0085, U+2028 or U+2029 anywhere, or a CR not followed by LF.
- Outside a block scalar: a line whose indent holds a tab.
- A `---` or `...` line after content.
- A first content line at indent 0 that is not a key, or any later indent-0 line that is not a key.
- A key `<<`.
- An unquoted value or item starting with `&`, `*` or `!`.
- A double-quoted key holding `\`.
- A flow collection or quoted scalar that does not close by the end of the text.
- A continuation line of a multi-line flow or quoted scalar that starts at column 0.

A flow collection starts only where a value or an item begins with `[` or `{`. So a plain scalar such as
`run: if [ -f x ]` never starts one. Block scalars (`|` or `>` with indicators) skip their content lines.

Under the root `on:` key (`on`, `"on"` or `'on'`), the reader also refuses on:

- a flow list or mapping that does not close on its line;
- a non-empty flow mapping as the value of `on:` or of a trigger. Only `{}` is accepted: AC-10 and AC-13 use
  `pull_request: { … }`, and AC-11 uses `pull_request: {}`;
- a `[` or `{` nested inside a filter's flow value;
- a filter value that is a mapping or a block scalar;
- a nested line that is neither a key nor (where a list is allowed) a `- ` scalar item, such as `? paths-ignore`.

Filter items may sit at the key's indent or deeper. Outside `on:`, a one-line flow such as `include: [{ … }]` is
readable.

**The fallback tokenizer, `fallbackTokens(line)`** (new file `packages/core/src/signals/workflowFilterTokens.ts`). It
never refuses a line and never throws.

- It drops one trailing CR, then strips a YAML comment: a `#` at the start or after a space or tab, outside quotes.
- It splits on `,` `[` `]` `{` `}` outside quotes, never on spaces. It reports which delimiter follows each token, so
  hit (b) can collect a filter key's flow entries up to the `]` that closes the `[` after it.
- A quote opens only at a token's start, or at the start of a value after a split-off `key:`. Inside quotes, `''` and
  `\"` are honoured.
- Each token consumes a leading `- ` and a leading `:`. Then it splits off an unquoted or quoted `key:` as the token's
  key; the `:` must be followed by a space or by the token's end.
- One pass per line.

**Test-command reuse.** `ti11.ts` gains one appended export after `detectTI11`:
`export function runsTestCommand(line: string): boolean { return testKeysOf(line).length > 0; }`. `testKeysOf`, the
regexes and the per-file test-command checks are not edited (CORE-621 edits them in parallel). The export goes at the
end of the file, so the two changes do not touch the same hunk.

## Applied lessons

- none: `check-lessons-index.mjs . --verdict` printed `NO_CANON` this run. The project has no promoted lessons in a
  memory-bank, so there was nothing to read or apply.

## Steps

1. Create `packages/core/src/signals/filterTotality.ts` with `filterIsTotal(kind, entries)`, as designed above.
2. Create `packages/core/src/signals/workflowFilters.ts` with `readWorkflowFilters`, as designed above, including the
   CRLF rule.
   - Every source line stays under 400 characters.
   - No literal U+0085, U+2028, U+2029, BOM, tab or lone CR goes in source. Compare with `charCodeAt` against numeric
     code points (0x85, 0x2028, 0x2029, 0xfeff, 0x09, 0x0d).
   - Do not write a backslash-u escape through the Write tool: round 1 saw the tool turn such an escape into the
     literal character.
3. Create `packages/core/src/signals/workflowFilterTokens.ts` with `fallbackTokens`, as designed above.
4. Create `packages/core/src/signals/ti11Filters.ts` with `detectTI11Filters(diff, mode, sources)` and the two
   sentences. Its header comment states the rule, the fallback, the walk of hit (c), and the line chosen for each signal.
5. Edit `packages/core/src/signals/ti11.ts`: append `runsTestCommand` at the end of the file only.
6. Create `packages/core/src/workflowSources.ts` with `selectWorkflowSourcePaths` and `mergeWorkflowSources`. Export
   both from `packages/core/src/index.ts`.
7. Edit `packages/core/src/check.ts`:
   - Import `detectTI11Filters`, and add `...detectTI11Filters(signalDiff, testIntegrity.mode, input.testSources)`
     right after the `detectTI11` call.
   - Add one sentence to the `testSources` doc comment: it also holds the changed workflow files' copies, for TI11's
     path-filter rule, read with a budget of their own.
8. Edit `packages/node-io/src/gatherSources.ts`:
   - In `gatherTestSources`, after the test read, read the workflows through `readChangedSources` with
     `selectWorkflowSourcePaths`, and return `mergeWorkflowSources(tests, workflows)`.
   - Import both from `@pharn-ci/core`.
   - Update the `gatherSources` doc bullet for `testSources` to say that the changed workflow files are read too, with
     a budget of their own.
9. Add fixtures under `fixtures/test-integrity/TI11/`. They are case directories named `block-filter-*` and
   `pass-filter-*`. Each holds `change.diff` and, when both copies are given, `base/<path>.txt` and
   `head/<path>.txt` (the `ac-core50-hints.test.ts` layout).

   Block cases:
   - `block-filter-ignore-all`: AC-1's first diff.
   - `block-filter-paths-empty-target`: `paths: []` under `pull_request_target`.
   - `block-filter-negation-removed`: AC-6's first diff.
   - `block-filter-no-sources`: a diff only, adding `paths-ignore: ['**']`.
   - `block-filter-anchor-head`: the HEAD copy holds an anchor and the diff adds `paths-ignore: ['**']`.
   - `block-filter-removed-unreadable-head`: AC-15, with an anchor in place of the tab.
   - `block-filter-fallback-items-then-unseen` (G1-3): a diff only. Under `pull_request:` it adds an empty
     `paths-ignore:` key and one item `- 'src/**'`, and the hunk ends there, so the next line is unseen. FALLBACK, at
     the key line.

   Pass cases: one per SPEC Constraints must-not-trigger case (names in `## Files`).
   `pass-filter-fallback-empty-key-items` is a diff only. It adds an empty `paths-ignore:` key, the item
   `- 'docs/**'`, and then an added sibling key line (`branches: [main]` at the filter key's indent), all inside one
   hunk's added lines.

   Fixture text holds no tab, BOM, U+0085, U+2028, U+2029 or lone CR. Those shapes, and CRLF, are built only inside
   test files at run time, so the prompt-injection scan of this repository's own pull request sees none. Every line
   is under 400 characters.
10. Add `packages/core/test/ti11-path-filter-fixtures.test.ts` (not an AC test).
    - A fixed table maps each `block-filter-*` and `pass-filter-*` directory to its expectation, and the test asserts
      that the directory listing equals the table.
    - Each block case gives exactly one TI11 filter signal at its expected line, with the READABLE or FALLBACK detail
      as expected, in mode `block` (severity `block`) and in mode `warn` (severity `warn`).
    - Each pass case gives no `TI11` signal in mode `block`.
    - One more case runs `block-filter-ignore-all` with both copies turned to CRLF at run time, and expects the READABLE
      detail at the same line (G1-7).
    - Every report goes through `expectValidReport`.
11. Add `packages/core/test/ti11-filter-reader.test.ts` (not an AC test). It drives `readWorkflowFilters`,
    `filterIsTotal` and `fallbackTokens` directly:
    - each refusal shape gives `null`;
    - each readable shape of AC-11 is read;
    - a CRLF workflow is read with the same filters and line numbers as its LF form, and a lone CR is refused;
    - the totality table of SPEC Scope holds both ways;
    - the tokenizer returns for unclosed quotes and brackets, drops a trailing CR, and finds a hit on every AC-13
      line.
12. Add `packages/core/test/ti11-workflow-source-select.test.ts` (not an AC test). It checks:
    - added, modified and renamed workflows are selected, with the base side at the old path and no base path for an
      added one;
    - `.github/workflows/sub/ci.yml`, `.github/ci.yml`, deleted entries and binary entries are not selected;
    - `mergeWorkflowSources`: an unavailable tests side stays; an unavailable workflows side leaves the tests side
      unchanged; otherwise the union is sorted, and a path already on the tests side keeps that entry.
13. Add `packages/node-io/test/ti11-workflow-sources-gather.test.ts` (not an AC test). It uses a temporary real git
    repository, in the way `ac-gather-sources-parity.test.ts` builds one, and wraps the batch runner to count calls.
    - The base commit has 200 test files `src/t000.test.ts` to `src/t199.test.ts` and `.github/workflows/ci.yml`. The
      feature commit modifies all of them.
    - `gatherSources` in mode `block` gives all 200 test files in `files` on both sides, none dropped, and the
      workflow's two copies in `files` too: the budgets are apart (G1-1, G1-2).
    - A second commit pair that changes no workflow makes no more batch calls than before (no extra read).
14. Docs, each with the fewest words that do the job:
    - `docs/LIMITS.md`, intro line of `### What TI11 misses`: after "the same way.", add "Its path-filter rule (below)
      also reads both copies of each changed workflow."
    - `docs/LIMITS.md`, "Triggers by token": replace "Other filters (`branches`, `paths`, `paths-ignore`) are not
      judged, not even a `paths-ignore: ["**"]` that stops the workflow on every pull request (follow-up CORE-622),
      and a" with "Other filters (`branches`, `tags`, and a `paths` or `paths-ignore` filter that does not match every
      path) are not judged, and a" (G1-5).
    - `docs/LIMITS.md`: add one bullet to `### What TI11 misses`, right before the "**Kept text is capped**" bullet,
      which stays last. It is titled "**Path filters on pull request triggers.**" and says:
      - What is read: both copies, through the test-sources reader, with a budget of their own under its `200-file`,
        512 KiB and 16 MiB caps.
      - Only the three total globs and their negations count, so `/**`, `*`, `['**', '!src/**']`, `paths: ~`, escaped
        globs and globs in a block scalar are not total.
      - Not judged on a workflow read in full: `push` filters, `branches: ['**']`, `tags`, `path: '**'` under `with:`,
        and `run: echo a,**`.
      - "Runs tests" uses TI11's command list, so `make` and `cargo` do not count.
      - Not followed: a filter moved under a pull request trigger by deleting, renaming or reordering the trigger key;
        reusable workflows; composite actions.
      - The fallback: a copy that "could not be read in full", because of a cap, a missing copy (a `shallow checkout`,
        a `compare-API` diff), or a shape (tab indentation, anchors, aliases, merge keys, tags, a second document, a
        lone CR, U+2028, a flow under `on:` across lines).
      - Its false blocks: it blocks on added lines whether or not the workflow runs tests, on any added total glob
        under any key, and on an added block-list filter whose items run into a line the diff does not show. These are
        known false blocks that the accept label clears.
      - Its misses (G1-4, G1-6): a removed line of a pull request path filter is not seen when the merge-base copy was
        not read in full. That happens with no copy read (a `compare-API` diff, a `shallow checkout`), with a base copy
        over a cap (more than 200 modified workflow files, or a copy over 512 KiB), or with a base copy the reader
        refuses (anchors, for instance, which an earlier merge can bring in). With such a base and a readable HEAD,
        only an added filter line counts.

      The bullet holds every phrase AC-18 lists.
    - `docs/output.md`: in the `TEST_INTEGRITY_TI11` row, after "`warn` in mode `warn`)", insert ", or a pull request
      path filter that matches every path (the same levels)". The pinned substring stays.
    - `docs/checks/test-integrity.md`: in the `| TI11 |` row, after "block for a removed test command or
      `pull_request` trigger", add "or a pull request path filter that matches every path".
    - `docs/THREAT-MODEL.md`:
      - Row C7: before its closing "No network call and no new input.", add one sentence. TI11's path-filter rule reads
        the changed workflow copies through the same reader, with a budget of their own, in every mode but off, and a
        copy that could not be read in full blocks on the diff's added lines.
      - Residual 14: add one sentence after the TI11 key sentence. TI11 also reads both copies of a changed workflow
        with a hand-written single-pass reader, and a copy that could not be read in full fails closed on the added and
        removed lines.
    - `CHANGELOG.md`: one entry under `## [Unreleased]` `### Added`, naming `CORE-622` and `TI11`. It says the rule
      blocks a pull request path filter that matches every path, with no new message code, and that a workflow that
      could not be read in full fails closed.
15. Run `pnpm format` on each changed source and test file, named one by one. Then run `pnpm lint`, `pnpm test` and
    `pnpm build`, which refreshes `packages/action/dist/index.js`.

## Files

- `packages/core/src/signals/filterTotality.ts` — new: `filterIsTotal`, the totality rule (G1-8)
- `packages/core/src/signals/workflowFilters.ts` — new: the filter reader, with the CRLF rule
- `packages/core/src/signals/workflowFilterTokens.ts` — new: the fallback tokenizer
- `packages/core/src/signals/ti11Filters.ts` — new: `detectTI11Filters`, the readable path, the fallback and the two sentences
- `packages/core/src/signals/ti11.ts` — append the exported `runsTestCommand` wrapper at the end only
- `packages/core/src/workflowSources.ts` — new: `selectWorkflowSourcePaths` and `mergeWorkflowSources`
- `packages/core/src/index.ts` — export the two workflow source functions
- `packages/core/src/check.ts` — call `detectTI11Filters` beside `detectTI11`; one sentence on the `testSources` doc
- `packages/node-io/src/gatherSources.ts` — a separate workflow read with its own budget, merged into the test sources
- `packages/core/test/ti11-path-filter-fixtures.test.ts` — new: runs every `block-filter-*` and `pass-filter-*` case, plus the CRLF case
- `packages/core/test/ti11-filter-reader.test.ts` — new: reader, totality and tokenizer unit tests
- `packages/core/test/ti11-workflow-source-select.test.ts` — new: the workflow source selection and the merge
- `packages/node-io/test/ti11-workflow-sources-gather.test.ts` — new: the workflow read keeps its own budget in real git
- `docs/LIMITS.md` — the TI11 intro clause, the corrected "Triggers by token" bullet and the new path-filter bullet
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
- `fixtures/test-integrity/TI11/block-filter-fallback-items-then-unseen/change.diff` — diff only: an empty key and one item, then an unseen line (G1-3)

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
- `fixtures/test-integrity/TI11/pass-filter-fallback-empty-key-items/change.diff` — diff only: an empty key, added items, then an added sibling key
- `fixtures/test-integrity/TI11/pass-filter-nested-workflow-dir/change.diff` — `.github/workflows/sub/ci.yml`
- `fixtures/test-integrity/TI11/pass-filter-nested-workflow-dir/base/.github/workflows/sub/ci.yml.txt` — merge-base copy
- `fixtures/test-integrity/TI11/pass-filter-nested-workflow-dir/head/.github/workflows/sub/ci.yml.txt` — HEAD copy
- `fixtures/test-integrity/TI11/pass-filter-github-root/change.diff` — `.github/ci.yml`
- `fixtures/test-integrity/TI11/pass-filter-github-root/base/.github/ci.yml.txt` — merge-base copy
- `fixtures/test-integrity/TI11/pass-filter-github-root/head/.github/ci.yml.txt` — HEAD copy

### Explicitly not touched

- `packages/node-io/src/testSources.ts` — the reader is reused as it is; round 1's change to its default selection is dropped (G1-1)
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

- AC-1: on the readable path, the base has no filter, and HEAD is total under `pull_request` for `['**']`, `["**/*"]`
  and a `- '**/**'` item. The workflow runs `pnpm test`, so one READABLE block is given at the key line. The registry
  message gives `error`, and the verdict is `fail`.
- AC-2: the totality rule for `paths` covers `[]`, all negations, and a trailing `!**`, `!**/*` or `!**/**`. The base
  trigger `pull_request_target` has no filter.
- AC-3: the reader handles quoted keys, spaces inside brackets, a scalar value, a trailing comma's empty entry and a
  BOM.
- AC-4: severity is `mode`, and the detector is not called in mode off.
- AC-5: the existing `resolveTestIntegrityMode` (the input beats a looser config) and the policy rule (a file policy
  only raises) apply to the new signal unchanged.
- AC-6: with the base read in full, the comparison does not need an added line.
- AC-7: a repeated filter key is total when any copy is total.
- AC-8: "runs tests" reads the base copy too, and the filter signal is separate from the test-step signal.
- AC-9: the base copy is read at `oldPath`, both in core and in node-io's selection, and the signal path is
  `file.path`.
- AC-10: each listed shape makes `readWorkflowFilters` return null, and the fallback hits on the added total filter or
  glob. The registry message names the path.
- AC-11: `{}`, a one-line matrix flow outside `on:`, and `''` and `\"` inside quotes all stay readable.
- AC-12: no sources, an unavailable head side, or a dropped or missing HEAD copy all mean no HEAD text. So the
  fallback runs without the runs-tests condition.
- AC-13: fallback hit (a) on each line, and hit (b) on the two flow-mapping lines.
- AC-14: fallback hit (c). The walk skips added blank and comment lines and stops on an unchanged line.
- AC-15: the removed-line rule against the base copy read in full, at the old line number.
- AC-16: the three new passes are single-pass and character-based, with no backtracking regex. "Runs tests" stops at
  the first test command. The cost is linear in each copy.
- AC-17: the CLI's `gatherSources` reads the workflow's two copies from real git in their own read, merges them into
  the test sources, and passes them to `check()`. That gives the readable path and exit 1.
- AC-18 and AC-19: step 14.
- Constraints:
  - The pass fixtures run in `ti11-path-filter-fixtures.test.ts`.
  - There is no regression-test, golden-file, schema or registry change, and `testKeysOf` is not edited.
  - Lines stay under 400 characters, and details are fixed text.
  - The workflow read has a budget of its own, so test-file outcomes on large pull requests do not change
    (`ti11-workflow-sources-gather.test.ts`).

## Risks & open questions

- **The fallback does not require "runs tests".** AC-12 needs this, because the copy that would show it is missing.
  On a workflow that could not be read in full, any added total glob blocks, even under `push` or `branches` and even
  in a workflow that runs no tests. In the Action's compare-API mode and on a shallow checkout no copy is read, so
  every workflow diff that adds such a line blocks. `docs/LIMITS.md` names this as a known false block, cleared by
  the accept label.
- **G1-3's choice adds false blocks.** On the fallback, an added block-list filter whose items are followed by a line
  the diff does not show now blocks, even when the items are not total. This chooses fail-closed, in line with the
  SPEC's Intent that a pull request must not turn the gate off through an unreadable workflow. Grill may weigh it
  against the noise in compare-API mode. Continuing the walk through the base copy's text could reduce the noise, but
  it is not planned (P7).
- **The remaining budget bound (G1-2).** A removal-only change is still missed when the base copy was not read in
  full: more than 200 modified workflow files in one pull request, a base copy already over 512 KiB, a base copy the
  reader refuses, or no copy at all. Each is named in `docs/LIMITS.md`. Planning modified workflows first on the head
  side would need a new `first` option on `readTestSources`. It is not planned: a dropped HEAD copy only moves the
  rule to the fallback, which still blocks.
- **A workflows side that is unavailable while the tests side is available** leaves the workflow out of the sources,
  so TI11 takes the fallback. node-io logs one line naming the read. Both reads use the same git and revisions, so
  this needs a failure between two calls.
- **An invalid workflow** that GitHub refuses to run at all (a YAML error) also stops CI on pull requests. It is not in
  the SPEC, and this plan does not judge it.
- **A diff given as `parsed` without `hunks`** gives the fallback no added lines, so the fallback gives nothing there.
  `check()` keeps workflow text when it parses the diff text itself.
- **Fallback hit (c) assumes the parent is a pull request trigger** when no copy shows it. So an added empty `paths:`
  under `push:` in an unreadable workflow also blocks.
- **CORE-621 merge.** `ti11.ts` is edited only by the appended wrapper. If CORE-621 lands first and renames
  `testKeysOf`, the wrapper's one call follows that rename.
