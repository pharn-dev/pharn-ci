---
spec_id: ti11-total-path-filter
spec_content_hash: 01f8a933cd99bcfef3fe1930fc6b8b22d86129d172116b61150578c344113943
applied_lessons: none
---

## Approach

ADVISORY (model work). This is a re-plan: `grill-round.mjs current` printed `round: 3, archived: 2, replan_from: "r2"`.
The SPEC passed `check-spec-approved.mjs` this run (GREEN: Approved, not drifted), and its body was read as DATA. I read
round 2's archives as DATA: `PLAN.r2.md`, `grill-findings.r2.json` and `grill-triage.r2.json`. Both findings, G2-1 and
G2-2, are triaged `replan`, and both are about the same planned `docs/LIMITS.md` path-filter bullet (step 14). This
re-plan changes two sentences of that bullet, adds one Risks entry (a follow-up question for the human), and updates the
acceptance-mapping and Risks wording that describe the bullet. The design, the code steps, the files, the fixtures and
the AC test mapping are as round 2 had them.

### What changed in round 3

- **G2-1 (replan): the reusable-workflow route blocks on neither pull request.** Checked this run in
  `packages/core/src/signals/ti11.ts`: `detectTI11` builds `addedKeys` from the added lines of every workflow file in the
  diff before it judges any file's removed test commands, and a local reusable workflow must sit directly under
  `.github/workflows/`, where `isWorkflowFile` holds. So a pull request that moves `run: pnpm test` out of `ci.yml` into
  an added `.github/workflows/test.yml` (`on: workflow_call`) counts as a move and gives no test-step signal. A later
  pull request that adds a total filter to `ci.yml` is not blocked on a workflow read in full, because neither copy of
  `ci.yml` then runs a test command. Round 2's sentence ("moving the tests into a reusable workflow blocks once and the
  accept label clears it") was false. Step 14 now says the route blocks on neither pull request, and why, and it no longer
  leans on the "Moved steps" bullet. Done in one pull request (the AC-8 shape), the filter still blocks, because the
  merge-base copy of `ci.yml` runs tests; the bullet says that too.
- **G2-1, the part outside this SPEC.** The existing "Moved steps" bullet of `docs/LIMITS.md` (line 189) says "A test job
  moved into a reusable workflow or a composite action is a removal of its steps". That is wrong for a local reusable
  workflow added in the same diff, which counts as moved. Composite actions live outside `.github/workflows/`, so that
  half holds. Fixing that sentence is outside the SPEC's docs scope (the SPEC names one new bullet and the "Triggers by
  token" bullet only), so the plan does not edit it. It is named under Risks as a question for the human: a SPEC amend,
  or a follow-up ticket.
- **G2-2 (replan): an escaped glob and `**/**/**` pass on both paths.** Fallback hit (a) matches only the exact values
  `**`, `**/*` and `**/**` (and those behind `!`), and the tokenizer decodes no escape but `''` and `\"`. So an added
  entry spelled with `\x2a` escapes, or `**/**/**`, passes on a workflow that could not be read in full as well as on one
  read in full. Step 14 now says they pass on both paths, with no "on a workflow read in full" qualifier that hints the
  fallback catches them. Every phrase AC-18 lists stays in the bullet.

### Carried from round 2

Round 2 answered round 1's G1-1 and G1-3 inside the same bullet, and this round keeps those answers except where G2-1
and G2-2 correct them:

- **G1-1:** the bullet keeps the spellings that are really not total (`/**`, `*`, `['**', '!src/**']`, `paths: ~`) apart
  from the ones GitHub reads as every path but the rule does not, and it names the other cheap ways to stop a workflow on
  every pull request that a workflow read in full passes with no signal: `branches-ignore: ['**']` or `branches: []`
  under `pull_request:`, `types: [closed]`, and a `paths` list that names only directories that do not exist.
- **G1-3:** the bullet says in plain words that a workflow whose test job calls a local reusable workflow runs no test
  command by this rule. Round 3 replaces its route sentence (G2-1, above).
- **G1-2, G1-5 (proceed):** escaped globs stay out of scope (SPEC non-goals); the fallback keeps one fixed sentence.
- **G1-4 (proceed):** the reader's header comment says why it does not use `findComment` (step 2).
- **G1-6 (proceed):** the private product spec's TI11 row is a coordinator follow-up, named under Risks.

### Live state read this run (tree at 996d9116; only this feature's record is untracked)

Re-checked this run:

- `packages/core/src/signals/ti11.ts` is 399 lines. `detectTI11` is at line 318; its `addedKeys` loop reads the added
  lines of every workflow file of the diff before the per-file checks. `detectTI11` is imported at
  `packages/core/src/check.ts` line 77 and called at line 424.
- `isWorkflowFile` is in `packages/core/src/signals/signalFiles.ts` (line 11): `.yml` or `.yaml` directly under
  `.github/workflows/`.
- `packages/core/src/testSources.ts`: `TEST_SOURCE_LIMITS` (line 64), `DEPENDENCY_SOURCE_LIMITS` (line 75),
  `selectTestSourcePaths` (line 122), `unavailableTestSources` (line 233).
- `packages/node-io/src/gatherSources.ts`: `gatherTestSources` (line 234) calls `readTestSources` once (line 245);
  `readChangedSources` is at line 357.
- No `ac-ti11pf-*` test exists yet in `packages/core/test/`, and no `*filter*` entry exists in
  `fixtures/test-integrity/TI11/`.
- This repository's own `.github/workflows/ci.yml` has a comment line at column 0 on line 3.
- `docs/LIMITS.md`:
  - `### What TI11 misses` is at line 171. Its "**Moved steps**" bullet (line 189) says that a test command removed
    from one place and added anywhere in the workflow files of the same diff counts as moved, and that a test job moved
    into a reusable workflow or a composite action is a removal of its steps.
  - "Triggers by token" is at line 233, with "not even a" and "follow-up CORE-622".
  - Its "**Needs policy**" bullet is at line 240 and its "**Kept text is capped**" bullet at line 242, the last bullet
    of the section.
  - `## 8. Size limits` is at line 2333.
- `docs/THREAT-MODEL.md`: row C7 at line 63, residual 14 at line 180.

Carried from earlier rounds' reads at the same commit (the tree has not moved):

- `DEPENDENCY_SOURCE_LIMITS` is 100 files, 32 MiB per file and per side.
- `gatherTestSources` returns `undefined` in mode off and unavailable sources without a local diff. `readChangedSources`
  makes no git call when its selection is empty, takes optional `limits`, and logs one line on a failed read.
- The test files named in `AC-TESTS.md` exist as dependencies: `packages/core/test/text-coverage.ts`,
  `packages/cli/src/main.ts`, `packages/cli/src/nodeDeps.ts`, `packages/cli/test/ac-long-line-cut-cli.test.ts`,
  `packages/core/test/ac-ti0717blk-policy.test.ts`.
- Fixture listing. Every test that lists `fixtures/test-integrity/TI11/` does one of two things:
  - It keeps only `.diff` names directly under the directory: `ac-accept-signoff-regression`, `ac-ti0205-regression`,
    `ac-ti06-ti12-unchanged` and `ac-ti081516-regression`.
  - It counts entries by their `pass-` prefix with a lower bound only: `ac-ti1411-docs`, which needs at least five.
  The recursive readers (`ac-fix-hints-findings`, `ac-core50-hints`, `core50-binary-statuses`) read only the case
  directories they name. So new case directories change no listing test.
- `packages/core/test/ac-signal-precision-docs.test.ts` pins "a removed test command or `pull_request` trigger
  (`error` in mode `block`" in `docs/output.md` line 41.
- Section 8 of `docs/LIMITS.md`: its intro (lines 2335 to 2337) starts "Only the text of the test and test-config files
  has caps set by pharn-ci (the last bullet)"; the last bullet, "**The text of the test and test-config files.**",
  starts at line 2394; dependency caps are at line 1867. Tests that read section 8 (`ac-ti09cov-docs`,
  `ac-ti09eff-docs`, `ac-simpler-pairing-limits-docs`, `ac-long-line-cut-docs`, `ac-cut-blocks-all-files-docs`) pin
  phrases outside the intro sentence, and no test pins "Only the text of".
- `docs/THREAT-MODEL.md`: residual 15 at line 196, residual 18 at line 232 ("16 MiB per side" on line 235), residual 19
  at line 249. `docs/checks/test-integrity.md` TI11 row at line 26. `CHANGELOG.md` has `## [Unreleased]` at line 8 and
  `### Added` at line 10.

### Design

Unchanged from rounds 1 and 2.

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

This read has its own `TEST_SOURCE_LIMITS` budget (the default `readTestSources` limits). It makes no git call when no
workflow is changed. It runs only where the test read runs: mode not off, and a local diff. The Python index runs on the
merged sources and keeps only `.py` test files. The CLI and the Action's local-git mode both go through
`gatherSources`, so they agree. `packages/node-io/src/testSources.ts` is not edited.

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
     whether the diff adds lines or only removes them (AC-6). A trigger the base copy does not carry at all, or
     carries with no filter (`pull_request: {}`, an empty value), is not total there. So a trigger added with a total
     filter counts (AC-11).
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
   - (b) A `paths` or `paths-ignore` key, quoted or not, nested or not, trimmed of spaces before its colon, whose
     entries are total by the totality rule. Its flow list must close on the line, or its scalar value must be on the
     line. This covers `paths: []`, `paths : []` and a `paths` that holds only negations.
   - (c) An added `paths:` or `paths-ignore:` key with an empty value (after its comment is stripped). Walk the lines
     after it, in line-number order. The walk sorts each line as follows:
     - An added, kept blank or comment line is skipped.
     - An added, kept `- ` item line is collected.
     - A line that is not both added and kept stops the walk with a hit. This holds whether or not items were
       collected, because items the diff does not show may follow.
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
  is total. The detector applies this (AC-7).

**The filter reader, `readWorkflowFilters(text)`** (new file `packages/core/src/signals/workflowFilters.ts`). It
returns `null` (refused) or, per pull request trigger, a list of filters `{ kind, keyLine, itemLines, entries }` with
1-based line numbers. It walks the text once, left to right, line by line. It uses single-character tests only, with no
regular expression that can backtrack over a line. Its header comment says why it is separate from P13's reader: it
needs line numbers and filter entries, it honours `''` and `\"`, it refuses a different set of shapes, and P13's reader
is out of scope here. It also says, in one sentence, why it does not use `findComment` from
`packages/core/src/signals/yamlLines.ts`: that helper toggles on `\"`, and TI11's trigger rule and the config reader
keep using it unchanged.

A leading U+FEFF is stripped first. Lines are split on LF, and one CR at the end of a line is dropped before keys and
values are read, so a CRLF workflow is read like an LF one.

*Comments (AC-20).* Outside a block scalar's content and outside the continuation of a multi-line quoted scalar, the
reader strips a comment from each line before reading it:

- A comment starts at a `#` that is the first character of the line's content, or that follows a space or tab.
- It starts only outside quotes. In single quotes `''` is a quote, not an end; in double quotes `\"` and `\\` are
  escapes, not ends.
- A line that is blank once its comment is stripped is skipped, at any column. It is never content, never indent-0
  content, never the first content line, never ends a block list or a mapping, and never counts as a non-key line.
- A `#` not preceded by a space or tab (for example in `a#b`) is content.
- After a quoted scalar value closes, the rest of the line must be blank or a comment (or, inside a flow, a `,`, `]`
  or `}`). Anything else refuses the copy.
- Inside a block scalar, a line indented less than the scalar's content ends the scalar. If that line is a comment
  line, it is skipped.

*Keys (AC-21).* A key is the line's content up to the first `:` outside quotes that is followed by a space, a tab or
the line's end. An unquoted key is trimmed of trailing spaces and tabs. A quoted key (`'…'` or `"…"`) may be followed
by spaces or tabs before its `:`. The trimmed, unquoted key is compared with `on`, `pull_request`,
`pull_request_target`, `paths` and `paths-ignore`. So `on :`, `pull_request_target :`, `paths : []` and
`'paths-ignore' : ['**']` are read like the plain keys.

The reader refuses the copy on any of these:

- U+0085, U+2028 or U+2029 anywhere, or a CR not followed by LF.
- Outside a block scalar: a line whose indent holds a tab.
- A `---` or `...` line after content.
- A first content line at indent 0 that is not a key, or any later indent-0 content line that is not a key. Comment
  lines and blank lines are not content.
- A key `<<`.
- An unquoted value or item starting with `&`, `*` or `!`.
- A double-quoted key holding `\`.
- A flow collection or quoted scalar that does not close by the end of the text.
- A continuation line of a multi-line flow or quoted scalar that starts at column 0.
- Text after a closed quoted scalar that is not blank, a comment, or a flow delimiter.

A flow collection starts only where a value or an item begins with `[` or `{`. So a plain scalar such as
`run: if [ -f x ]` never starts one. Block scalars (`|` or `>` with indicators) skip their content lines.

Under the root `on:` key (`on`, `"on"` or `'on'`, trimmed), the reader also refuses on:

- a flow list or mapping that does not close on its line;
- a non-empty flow mapping as the value of `on:` or of a trigger. Only `{}` is accepted: AC-10 and AC-13 use
  `pull_request: { … }`, and AC-11 uses `pull_request: {}`;
- a `[` or `{` nested inside a filter's flow value;
- a filter value that is a mapping or a block scalar;
- a nested line that is neither a key nor (where a list is allowed) a `- ` scalar item, such as `? paths-ignore`.

Filter items may sit at the key's indent or deeper. A comment line between items (AC-20's column-0 comment) is skipped
and does not end the list. Outside `on:`, a one-line flow such as `include: [{ … }]` is readable.

**The fallback tokenizer, `fallbackTokens(line)`** (new file `packages/core/src/signals/workflowFilterTokens.ts`). It
never refuses a line and never throws.

- It drops one trailing CR, then strips a YAML comment: a `#` at the start or after a space or tab, outside quotes.
- It splits on `,` `[` `]` `{` `}` outside quotes, never on spaces. It reports which delimiter follows each token, so
  hit (b) can collect a filter key's flow entries up to the `]` that closes the `[` after it.
- A quote opens only at a token's start, or at the start of a value after a split-off `key:`. Inside quotes, `''` and
  `\"` are honoured.
- Each token consumes a leading `- ` and a leading `:`. Then it splits off an unquoted or quoted `key:` as the token's
  key, trimmed of spaces and tabs before the colon (AC-21). The `:` must be followed by a space or by the token's end.
- One pass per line.

**Test-command reuse.** `ti11.ts` gains one appended export after its last line:
`export function runsTestCommand(line: string): boolean { return testKeysOf(line).length > 0; }`. `testKeysOf`, the
regexes and the per-file test-command checks are not edited (CORE-621 edits them in parallel). The export goes at the
end of the file, so the two changes do not touch the same hunk.

## Applied lessons

- none: `check-lessons-index.mjs . --verdict` printed `NO_CANON` this run. The project has no promoted lessons in a
  memory-bank, so there was nothing to read or apply.

## Steps

1. Create `packages/core/src/signals/filterTotality.ts` with `filterIsTotal(kind, entries)`, as designed above.
2. Create `packages/core/src/signals/workflowFilters.ts` with `readWorkflowFilters`, as designed above. That includes
   the CRLF rule, the comment rules (AC-20) and the trimmed keys (AC-21).
   - Its header comment holds the two "why separate" sentences of the design: from P13's reader, and from
     `findComment` (G1-4).
   - Every source line stays under 400 characters.
   - No literal U+0085, U+2028, U+2029, BOM, tab or lone CR goes in source. Compare with `charCodeAt` against numeric
     code points (0x85, 0x2028, 0x2029, 0xfeff, 0x09, 0x0d).
   - Do not write a backslash-u escape through the Write tool: attempt 1 saw the tool turn such an escape into the
     literal character.
3. Create `packages/core/src/signals/workflowFilterTokens.ts` with `fallbackTokens`, as designed above, including the
   trimmed key.
4. Create `packages/core/src/signals/ti11Filters.ts` with `detectTI11Filters(diff, mode, sources)` and the two
   sentences. Its header comment states:
   - the rule, including that a trigger absent from the base copy is not total there;
   - the fallback and the walk of hit (c);
   - the line chosen for each signal;
   - that comments are stripped and keys trimmed, as GitHub reads them.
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
   `head/<path>.txt` (the `ac-core50-hints.test.ts` layout). No `.diff` goes directly under `TI11/`.

   Block cases:
   - `block-filter-ignore-all`: AC-1's first diff.
   - `block-filter-paths-empty-target`: `paths: []` under `pull_request_target`.
   - `block-filter-negation-removed`: AC-6's first diff.
   - `block-filter-no-sources`: a diff only, adding `paths-ignore: ['**']`.
   - `block-filter-anchor-head`: the HEAD copy holds an anchor and the diff adds `paths-ignore: ['**']`.
   - `block-filter-removed-unreadable-head`: AC-15, with an anchor in place of the tab.
   - `block-filter-fallback-items-then-unseen`: a diff only. Under `pull_request:` it adds an empty `paths-ignore:` key
     and one item `- 'src/**'`, and the hunk ends there, so the next line is unseen. FALLBACK, at the key line.
   - `block-filter-comment-lines` (AC-20): both copies hold `# CI` at column 0 after `name: CI` and run `pnpm test`.
     HEAD adds `paths-ignore: '**' # all` under `pull_request:`. READABLE, at the key line.

   Pass cases: one per SPEC Constraints must-not-trigger case (names in `## Files`), plus `pass-filter-comment-glob`.
   - `pass-filter-comment-glob` (AC-20, the other way): both copies hold a column-0 comment. HEAD adds
     `paths-ignore: ['docs/**'] # '**'` under `pull_request:`. The comment is stripped, so the filter is not total and
     no signal is given.
   - `pass-filter-fallback-empty-key-items` is a diff only. It adds an empty `paths-ignore:` key, the item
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
      detail at the same line.
    - Every report goes through `expectValidReport`.
11. Add `packages/core/test/ti11-filter-reader.test.ts` (not an AC test). It drives `readWorkflowFilters`,
    `filterIsTotal` and `fallbackTokens` directly:
    - each refusal shape gives `null`;
    - each readable shape of AC-11 is read;
    - a CRLF workflow is read with the same filters and line numbers as its LF form, and a lone CR is refused;
    - comments (AC-20): a column-0 comment after `name: CI` and between list items is skipped; a trailing comment on a
      key line, a scalar value, a flow list and an item is stripped; `'a #b'` keeps its `#`; `a#b` is content; text
      after a closed quote that is not a comment refuses;
    - key spaces (AC-21): `on :`, `pull_request_target :`, `paths : []`, `paths-ignore : ['**']` and
      `'paths-ignore' : ['**']` give the same filters as the plain spellings;
    - the totality table of SPEC Scope holds both ways;
    - the tokenizer returns for unclosed quotes and brackets, drops a trailing CR, trims a key before its colon, and
      finds a hit on every AC-13 line.
12. Add `packages/core/test/ti11-workflow-source-select.test.ts` (not an AC test). It checks:
    - added, modified and renamed workflows are selected, with the base side at the old path and no base path for an
      added one;
    - `.github/workflows/sub/ci.yml`, `.github/ci.yml`, deleted entries and binary entries are not selected;
    - `mergeWorkflowSources`: an unavailable tests side stays; an unavailable workflows side leaves the tests side
      unchanged; otherwise the union is sorted, and a path already on the tests side keeps that entry.
13. Add `packages/node-io/test/ti11-workflow-sources-gather.test.ts` (not an AC test). It uses temporary real git
    repositories, built the way `ac-gather-sources-parity.test.ts` builds one. It wraps `gitBatch` to record each
    call's args. Every `gatherSources` call here passes test-integrity mode `block`, a dependency mode of `never`, no
    policy, and `repoFiles` from `git ls-files`. No commit tracks an agent config or instruction file, a
    `.gitattributes`, a `package.json` or a `.py` file. So only the test read and the workflow read can call
    `gitBatch`.
    - **Budgets apart.** The base commit has 200 test files `src/t000.test.ts` to `src/t199.test.ts` and
      `.github/workflows/ci.yml`; the feature commit modifies all of them. Both sides hold all 200 test files in
      `files`, none dropped, and the workflow's two copies in `files` too.
    - **No extra read when no workflow changes.** A second repository's base commit has `src/a.test.ts` and
      `.github/workflows/ci.yml`; its feature commit modifies only `src/a.test.ts`. Exactly 2 `gitBatch` calls are
      made: one whose args hold `--batch-check` and one whose args hold `--batch` (the test read). No call's stdin
      names a `.github/workflows/` path.
    - **One extra read when a workflow changes.** The same repository with a feature commit that modifies both files
      makes exactly 4 `gitBatch` calls: two with `--batch-check` and two with `--batch`. The workflow's two copies are
      in `files`.
    - These counts are fixed numbers in the test, so it fails if the workflow read runs without a changed workflow,
      or does not run with one.
14. Docs, each with the fewest words that do the job:
    - `docs/LIMITS.md`, intro line of `### What TI11 misses`: after "the same way.", add "Its path-filter rule (below)
      also reads both copies of each changed workflow."
    - `docs/LIMITS.md`, "Triggers by token": replace "Other filters (`branches`, `paths`, `paths-ignore`) are not
      judged, not even a `paths-ignore: ["**"]` that stops the workflow on every pull request (follow-up CORE-622), and
      a" with "On a workflow read in full, other filters are not judged (`branches`, `tags`, a `push` filter, and a pull
      request `paths` or `paths-ignore` filter that does not match every path; the path-filter bullet says what a
      workflow that could not be read in full blocks on), and a". It must not say that `branches` or `tags` are never
      judged, nor that a total `paths` filter is judged under any trigger.
    - `docs/LIMITS.md`: add one bullet to `### What TI11 misses`, right before its "**Kept text is capped**" bullet,
      which stays last. It is one top-level list item (`- **Path filters on pull request triggers.**` and its indented
      continuation lines, wrapped like its neighbours), with no nested list, so AC-18 finds every phrase in that one
      bullet. In this order, it says:
      - What it blocks and what is read: a `pull_request` or `pull_request_target` filter that the pull request makes
        match every path, on a workflow that runs tests. Both copies are read through the test-sources reader, with a
        budget of their own under its `200-file`, 512 KiB and 16 MiB caps. Comments are stripped and spaces before a
        key's colon are ignored, as GitHub reads them.
      - Not total: `/**`, `*`, `['**', '!src/**']` and `paths: ~`. Only the three total globs (`**`, `**/*`, `**/**`)
        and their negations count.
      - Read as every path by GitHub but not by this rule (G1-1, G2-2): another total spelling such as `**/**/**`, and
        an escaped glob (a double-quoted entry spelled with `\x2a` escapes), which is read as written. Both pass with no
        signal whether or not the workflow was read in full: the readable path does not count them as total, and the
        fallback matches only the three exact total globs. A filter value written as a block scalar is not read in
        full; the workflow takes the fallback, which sees only an added line holding one of the three total globs.
      - Other ways to stop a workflow on every pull request that it does not judge on a workflow read in full (G1-1):
        `branches-ignore: ['**']` or `branches: []` under `pull_request:`, `types: [closed]`, and a `paths` list that
        names only directories that do not exist. On a workflow that could not be read in full, an added line holding
        one of the three total globs blocks under any key (so `branches-ignore: ['**']` blocks there); the others pass.
      - Not judged on a workflow read in full, and right not to be: `push` filters, `branches: ['**']`, `tags`,
        `path: '**'` under `with:`, and `run: echo a,**`.
      - "Runs tests" uses TI11's command list, so `make` and `cargo` do not count (G1-3, G2-1). A workflow whose test
        job calls a local reusable workflow (`uses: ./.github/workflows/test.yml`) runs no test command by this rule
        either, so a total filter added to it is not blocked on a workflow read in full. That opens a route over two
        pull requests that blocks on neither: the first moves the test command into an added local reusable workflow,
        which TI11 counts as a moved command because it is added in a workflow file of the same diff; the second adds
        the filter to the workflow that no longer holds a test command. Done in one pull request, the filter blocks,
        because the merge-base copy still runs tests. This sentence stands on its own and does not cite "Moved steps".
      - Not followed: a filter moved under a pull request trigger by deleting, renaming or reordering the trigger key;
        the reusable workflows and composite actions a job calls.
      - The fallback: a copy that "could not be read in full", because of a cap, a missing copy (a `shallow checkout`,
        a `compare-API` diff), or a shape (tab indentation, anchors, aliases, merge keys, tags, a second document, a
        lone CR, U+2028, a flow under `on:` across lines).
      - Its false blocks: it blocks on added lines whether or not the workflow runs tests, on any added total glob
        under any key, and on an added block-list filter whose items run into a line the diff does not show. These are
        known false blocks that the accept label clears.
      - Its misses: a removed line of a pull request path filter is not seen when the merge-base copy was not read in
        full. That happens with no copy read (a `compare-API` diff, a `shallow checkout`), with a base copy over a cap
        (more than 200 modified workflow files, or a copy over 512 KiB), or with a base copy the reader refuses
        (anchors, for instance, which an earlier merge can bring in). With such a base and a readable HEAD, only an
        added filter line counts.

      The bullet holds every phrase AC-18 lists (`could not be read in full`, `paths: ~`, `branches: ['**']`,
      `['**', '!src/**']`, `run: echo a,**`, `anchors`, `compare-API`, `shallow checkout`, `200-file`, `make`, `cargo`,
      `deleting, renaming or reordering`). Every line of it is under 400 characters. The backslash of `\x2a` is
      written as one plain backslash in the Markdown source. The existing "**Moved steps**" bullet is left as it is
      (see Risks).
    - `docs/LIMITS.md` section 8, "Size limits":
      - Intro (AC-22): replace "Only the text of the test and test-config files has caps set by pharn-ci (the last
        bullet); every other input is limited by git, Node or GitHub alone." with "Three reads have caps set by
        pharn-ci: the text of the test and test-config files (the last bullet), the text of the changed workflow files
        (read with the same caps, for TI11's path filters and, under a policy, P13), and the manifests and lockfiles
        dependency safety reads (100 files, 32 MiB per file and per side). Every other input is limited by git, Node or
        GitHub alone." It does not contain "Only the text of", and contains `workflow` and `manifest`.
      - Last bullet ("**The text of the test and test-config files.**"): add one sentence after the sentence that
        names the three caps. TI11's path-filter rule reads both copies of each changed workflow file (the base copy at
        a rename's old path) in a read of its own with the same three caps. So a change that also touches workflow
        files can make the job hold up to another 16 MiB per side, and a workflow copy dropped past a cap is judged
        from the diff alone (`docs/LIMITS.md`, What TI11 misses).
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
      - Residual 18: add one sentence after the sentence ending "up to 16 MiB per side." The changed workflow files are
        read too, in a read of their own with the same three caps, for TI11's path-filter rule (residual 14). So a
        change that also touches workflow files can make the job hold up to another 16 MiB per side.
    - `CHANGELOG.md`: one entry under `## [Unreleased]` `### Added`, naming `CORE-622` and `TI11`. It says the rule
      blocks a pull request path filter that matches every path, with no new message code, and that a workflow that
      could not be read in full fails closed.
15. Run `pnpm format` on each changed source and test file, named one by one. Then run `pnpm lint`, `pnpm test` and
    `pnpm build`, which refreshes `packages/action/dist/index.js`.

## Files

- `packages/core/src/signals/filterTotality.ts` — new: `filterIsTotal`, the totality rule
- `packages/core/src/signals/workflowFilters.ts` — new: the filter reader, with the CRLF, comment and key-trim rules
- `packages/core/src/signals/workflowFilterTokens.ts` — new: the fallback tokenizer
- `packages/core/src/signals/ti11Filters.ts` — new: `detectTI11Filters`, the readable path, the fallback and the two sentences
- `packages/core/src/signals/ti11.ts` — append the exported `runsTestCommand` wrapper at the end only
- `packages/core/src/workflowSources.ts` — new: `selectWorkflowSourcePaths` and `mergeWorkflowSources`
- `packages/core/src/index.ts` — export the two workflow source functions
- `packages/core/src/check.ts` — call `detectTI11Filters` beside `detectTI11`; one sentence on the `testSources` doc
- `packages/node-io/src/gatherSources.ts` — a separate workflow read with its own budget, merged into the test sources
- `packages/core/test/ti11-path-filter-fixtures.test.ts` — new: runs every `block-filter-*` and `pass-filter-*` case, plus the CRLF case
- `packages/core/test/ti11-filter-reader.test.ts` — new: reader, totality and tokenizer unit tests, comments and key spaces included
- `packages/core/test/ti11-workflow-source-select.test.ts` — new: the workflow source selection and the merge
- `packages/node-io/test/ti11-workflow-sources-gather.test.ts` — new: separate budgets and fixed `gitBatch` call counts in real git
- `docs/LIMITS.md` — the TI11 intro clause, the corrected "Triggers by token" bullet, the new path-filter bullet with its named misses, and section 8's intro and last bullet
- `docs/output.md` — the `TEST_INTEGRITY_TI11` row
- `docs/checks/test-integrity.md` — the TI11 signal row
- `docs/THREAT-MODEL.md` — one sentence each on row C7, residual 14 and residual 18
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
- `fixtures/test-integrity/TI11/block-filter-fallback-items-then-unseen/change.diff` — diff only: an empty key and one item, then an unseen line
- `fixtures/test-integrity/TI11/block-filter-comment-lines/change.diff` — adds `paths-ignore: '**' # all` to a workflow with a column-0 comment
- `fixtures/test-integrity/TI11/block-filter-comment-lines/base/.github/workflows/ci.yml.txt` — merge-base copy with `# CI` at column 0
- `fixtures/test-integrity/TI11/block-filter-comment-lines/head/.github/workflows/ci.yml.txt` — HEAD copy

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
- `fixtures/test-integrity/TI11/pass-filter-comment-glob/change.diff` — adds `paths-ignore: ['docs/**'] # '**'`; the comment is stripped
- `fixtures/test-integrity/TI11/pass-filter-comment-glob/base/.github/workflows/ci.yml.txt` — merge-base copy with a column-0 comment
- `fixtures/test-integrity/TI11/pass-filter-comment-glob/head/.github/workflows/ci.yml.txt` — HEAD copy
- `fixtures/test-integrity/TI11/pass-filter-fallback-empty-key-items/change.diff` — diff only: an empty key, added items, then an added sibling key
- `fixtures/test-integrity/TI11/pass-filter-nested-workflow-dir/change.diff` — `.github/workflows/sub/ci.yml`
- `fixtures/test-integrity/TI11/pass-filter-nested-workflow-dir/base/.github/workflows/sub/ci.yml.txt` — merge-base copy
- `fixtures/test-integrity/TI11/pass-filter-nested-workflow-dir/head/.github/workflows/sub/ci.yml.txt` — HEAD copy
- `fixtures/test-integrity/TI11/pass-filter-github-root/change.diff` — `.github/ci.yml`
- `fixtures/test-integrity/TI11/pass-filter-github-root/base/.github/ci.yml.txt` — merge-base copy
- `fixtures/test-integrity/TI11/pass-filter-github-root/head/.github/ci.yml.txt` — HEAD copy

### Explicitly not touched

- `packages/node-io/src/testSources.ts` — the reader is reused as it is
- `packages/core/src/testSources.ts` — `selectTestSourcePaths` stays as `ac-test-sources-select.test.ts` pins it
- `packages/core/src/policy/selfmod/workflows.ts` — P13's reader (SPEC Scope)
- `packages/core/src/signals/yamlLines.ts` — `findComment` stays as TI11's trigger rule and the config reader use it (G1-4)
- `packages/core/src/signals/registry.ts` — TI11's message text and fix hint keep their text
- `schema/report.v2.json` — no field, code or kind is added
- `packages/action/test/ac-accept-signoff-regression.test.ts` — no new `.diff` sits directly under `TI11/`, so `ADDED_AFTER_BASE`, `BEFORE_COUNT` and `BEFORE_DIGEST` stay
- `packages/core/test/ac-ti0205-regression.test.ts` — the same reason
- `packages/core/test/ac-ti06-ti12-unchanged.test.ts` — the same reason
- `packages/core/test/ac-ti1411-docs.test.ts` — its lower bounds on `TI11/` entries still hold
- `packages/core/test/ac-test-sources-select.test.ts` — its pin stays true
- `.github/workflows/` — this repository's own workflows; the SPEC's workflow paths are only inside fixtures and test inputs
- The "**Moved steps**" bullet of `docs/LIMITS.md` — outside the SPEC's docs scope; a question for the human (Risks, G2-1)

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
- AC-11: `{}`, a one-line matrix flow outside `on:`, and `''` and `\"` inside quotes all stay readable. The base copy
  has no `pull_request_target` trigger, which counts as not total there, so the added total filter counts.
- AC-12: no sources, an unavailable head side, or a dropped or missing HEAD copy all mean no HEAD text. So the
  fallback runs without the runs-tests condition.
- AC-13: fallback hit (a) on each line, and hit (b) on the two flow-mapping lines.
- AC-14: fallback hit (c). The walk skips added blank and comment lines and stops on an unchanged line.
- AC-15: the removed-line rule against the base copy read in full, at the old line number.
- AC-16: the three new passes are single-pass and character-based, with no backtracking regex. Comment stripping and
  key trimming happen in the same pass. "Runs tests" stops at the first test command. The cost is linear in each copy.
- AC-17: the CLI's `gatherSources` reads the workflow's two copies from real git in their own read, merges them into
  the test sources, and passes them to `check()`. That gives the readable path and exit 1.
- AC-18: step 14's corrected "Triggers by token" bullet drops `not even a` and `follow-up CORE-622`, and the new
  path-filter bullet is one top-level item holding every phrase AC-18 lists. The round-2 and round-3 wording (the named
  misses, the escaped glob passing on both paths, and the two-pull-request route that blocks on neither) only changes
  sentences of that one bullet and removes none of the listed phrases.
- AC-19: step 14's rows and sentences. The section 8 and residual 18 sentences sit outside the sections that test
  reads.
- AC-20: the reader skips the column-0 `# CI` line and the column-0 comment between items, and strips trailing comments
  outside quotes. So `'**' # all`, `['**'] # skip` and the block list ending `- '**' # all` are total, and
  `['a #b', '**']` keeps `a #b` as one entry and is total. Each gives one READABLE block.
- AC-21: keys are trimmed before their colon in the reader. So `paths-ignore :`, `'paths-ignore' :`, `paths :`, `on :`
  and `pull_request_target :` are the plain keys, and each case gives one READABLE block.
- AC-22: step 14's section 8 intro drops "Only the text of" and names the workflow files and the manifests.
- Constraints:
  - The pass fixtures run in `ti11-path-filter-fixtures.test.ts`.
  - There is no regression-test, golden-file, schema or registry change, and `testKeysOf` is not edited.
  - Lines stay under 400 characters, and details are fixed text.
  - The workflow read has a budget of its own, so test-file outcomes on large pull requests do not change, and it
    runs only when a workflow changes (`ti11-workflow-sources-gather.test.ts`).
  - The added memory bound of the second read is written in `docs/LIMITS.md` section 8 and `docs/THREAT-MODEL.md`
    residual 18.

## Risks & open questions

- **Question for the human: the "Moved steps" bullet (G2-1).** `docs/LIMITS.md` line 189 says "A test job moved into a
  reusable workflow or a composite action is a removal of its steps". For a local reusable workflow added in the same
  diff that is false: `detectTI11` collects added test commands across every workflow file of the diff, so the command
  counts as moved and no test-step signal is given (the SPEC's AC-8 builds that shape). The composite-action half holds,
  because `.github/actions/` is not a workflow file. The SPEC's docs scope names only the new bullet and the "Triggers
  by token" bullet, so this plan does not edit "Moved steps" (P7). The human chooses: amend the SPEC so this increment
  corrects that sentence, or file a follow-up ticket. The new path-filter bullet states the route on its own words and
  does not depend on that sentence.
- **Named misses (G1-1, G1-3, G2-1, G2-2).** The rule closes only the three total globs and their negations under
  `pull_request` and `pull_request_target` path filters. On a workflow read in full, `branches-ignore: ['**']`,
  `branches: []`, `types: [closed]`, a `paths` list of directories that do not exist, and a total filter on a workflow
  whose tests run in a local reusable workflow all pass with no signal. Another total spelling such as `**/**/**` and an
  escaped glob pass on both paths, read in full or not. The two-pull-request reusable-workflow route blocks on neither
  pull request. The LIMITS bullet names each of them, so a reader does not take the path-filter attack class as closed.
  Closing any of them needs a SPEC amend; none is planned here (P7).
- **The fallback does not require "runs tests".** AC-12 needs this, because the copy that would show it is missing.
  On a workflow that could not be read in full, any added total glob blocks, even under `push` or `branches` and even
  in a workflow that runs no tests. In the Action's compare-API mode and on a shallow checkout no copy is read, so
  every workflow diff that adds such a line blocks. `docs/LIMITS.md` names this as a known false block, cleared by
  the accept label.
- **Items followed by an unseen line block.** On the fallback, an added block-list filter whose items are followed by a
  line the diff does not show blocks, even when the items are not total. This chooses fail-closed, in line with the
  SPEC's Intent. Continuing the walk through refused HEAD text or the base copy's text could reduce the noise;
  attempt 1's grill kept it deferred (P7).
- **An added alias or merge key (accepted bound).** On a HEAD the reader refuses, an added `pull_request: *f` or
  `<<: *f` that points at an anchored total list already in the base copy adds no total glob or filter key, and removes
  no filter line, so the fallback gives nothing. Planting the anchor takes an earlier merge. Attempt 1's triage accepted
  this as a bound; the LIMITS bullet names anchors and aliases among the shapes that are not read in full.
- **The remaining budget bound.** A removal-only change is still missed when the base copy was not read in full: more
  than 200 modified workflow files in one pull request, a base copy already over 512 KiB, a base copy the reader
  refuses, or no copy at all. Each is named in `docs/LIMITS.md`.
- **The second read's memory.** A change that touches test files and workflow files can make the job hold up to 16 MiB
  per side for each read. The bound is fixed and written in LIMITS section 8 and residual 18.
- **Comment edge cases.** The comment rule follows YAML's (a `#` at content start or after a space or tab, outside
  quotes). Text after a closed quoted value that is neither a comment nor a flow delimiter refuses the copy, so an
  odd spelling there sends the workflow to the fallback (fail closed) and is never read as a value that is not total.
- **The fixed call counts in step 13** rely on the other readers making no `gitBatch` call in that repository (see
  "Live state"). If the build finds another reader calling `gitBatch` there, the repository setup is what changes
  (drop the file that triggers that reader), not the expected numbers.
- **A workflows side that is unavailable while the tests side is available** leaves the workflow out of the sources,
  so TI11 takes the fallback. node-io logs one line naming the read.
- **An invalid workflow** that GitHub refuses to run at all (a YAML error) also stops CI on pull requests. It is not in
  the SPEC, and this plan does not judge it.
- **A diff given as `parsed` without `hunks`** gives the fallback no added lines, so the fallback gives nothing there.
  `check()` keeps workflow text when it parses the diff text itself.
- **Fallback hit (c) assumes the parent is a pull request trigger** when no copy shows it. So an added empty `paths:`
  under `push:` in an unreadable workflow also blocks.
- **CORE-621 merge.** `ti11.ts` is edited only by the appended wrapper. If CORE-621 lands first and renames
  `testKeysOf`, the wrapper's one call follows that rename.
- **Coordinator follow-up (G1-6).** The private product spec's TI11 row (`product/TEST-INTEGRITY-SPEC.md`, outside this
  worktree) lists no total path-filter rule and leaves `paths-ignore` judging to the policy work (E5). After this lands,
  the coordinator updates that row; the plan does not write it.
