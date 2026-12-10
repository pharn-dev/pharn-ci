---
spec_id: ti11-parsed-workflow-2
spec_content_hash: "4983e7424703303ce4b1ea53ddee8e804cee1840694824b5ccf78f08afa55056"
applied_lessons: none
---

## Approach

ADVISORY model work, planned from the Approved SPEC and from the live tree read this run (7bedd15b). This is round 2:
`grill-round.mjs current` gave `replan_from: "r1"`, so this plan revises `PLAN.r1.md` for the round-1 findings triaged
`replan` (G1-1, G1-2, G1-3). It also takes in G1-9, which the triage allowed. The findings triaged `proceed` (G1-4 to
G1-8) stay as round 1 left them. "Changes from round 1" below maps each finding to its change.

TI11 today (`packages/core/src/signals/ti11.ts`, `detectTI11`) reads only the added and removed diff lines of each
workflow entry. `stripComment` in `packages/core/src/signals/yamlLines.ts` cuts every line at 400 characters, and
`testKeysOf` (`ti11Keys.ts`), `keyValue` and `listItem` all go through it, so a command past character 400 is never
seen. The pool that keeps a removed step is every added line's keys, including a block of text under `env:`. A changed
command pairs with the added line at the same position in the hunk (`inPlacePairs`). The trigger rule is
`carriesPullRequestTrigger` over any removed and added line.

Both copies of each added, modified or renamed workflow already reach `check()` in `testSources`. They come through
`selectWorkflowReadPaths` (`packages/core/src/workflowSources.ts`) and node-io's `gatherTestSources`, which reads git
objects at the merge base and at `HEAD` under the caps of 200 files, 512 KiB per file and 16 MiB per side. The reader
the SPEC names, `readWorkflowLayout` (`packages/core/src/configChange/workflowLayout.ts`, CORE-415), already walks jobs
and steps once, fails closed and never throws. Its first act is to run every whole-file refusal of
`readWorkflowFilters`:

- anchors, aliases, tags and merge keys;
- a second document;
- tabs in indentation;
- U+0085, U+2028, U+2029 and a lone CR;
- flows or quoted scalars that never close.

The change has six parts. Core stays pure (AGENTS.md rule 1). `check()` keeps its signature. The adapters do not
change, and node-io changes only one log string (part 7).

1. **One reader, extended (Constraint "Reader", finding G1-1 of the first run).** `readWorkflowLayout(text, options?)`
   gets one option, `{ wholeLines: true }`.
   - Without the option, behaviour does not change at all. A line over 400 characters still refuses the copy, so
     `CONFIG_CHANGED_IN_DIFF` gets the same layout, level and text for every input.
   - With the option, the 400-character refusal is skipped. That is the only switch. It is also the only case where
     the two callers see a copy differently: TI11 reads a copy that holds a line over 400 characters, and the level
     rule refuses it, as the SPEC requires.
   - Inside, the reader switches to whole-line helpers. For a line of at most 400 characters they return exactly what
     today's helpers return, because today's helpers only add `line.slice(0, 400)`. Default mode caps every line it
     reads at 400, so its results are unchanged byte for byte.

   The reader also records what TI11 needs. It adds no refusal and keeps every refusal it has:
   - `layout.events`: `{ name, line }` for each event the top-level `on:` names. Scalar and flow-list items sit on
     the `on:` line. Keys and `- ` items sit at the first indented level under `on:`, each on its own line. A value
     that is a block scalar names nothing, so a head copy that writes `on: |` loses its events and fails closed.
   - `job.line`, `job.keys` and `job.matrix`:
     - `job.keys` holds each key at the job's key column as `{ value, line }`, the value as the whole-line `keyValue`
       gives it.
     - `job.matrix` is a `Map<key, { line, items }>` for each list directly under `strategy.matrix`. A flow list counts
       its items with `flowItems`. A block list counts the `- ` lines at the list's first dash column, so an item that
       is a mapping counts once. A matrix written as a flow mapping or as an expression holds no list.
   - `step.keys` and `step.runLines`:
     - `step.keys` holds each step-level key as `{ value, line }`, the same as the job's.
     - `step.runLines` holds `{ line, text }` entries. A one-line `run:` gives one entry: the whole line, at `runLine`.
       A `run:` block scalar gives one entry per non-blank content line.
     - `step.test` is computed with the whole-line key reader. Default mode caps every line at 400, so `step.test` is
       the same value there.

   The header comment's "at most 400 characters of a line" changes to say that only the default mode caps.

2. **Whole-line helpers.**
   - `yamlLines.ts` gains `stripCommentWhole`, `keyValueWhole` and `listItemWhole`. The existing `stripComment`,
     `keyValue` and `listItem` become thin wrappers that cut at 400 first, so they return the same values for every
     input.
   - `ti11Keys.ts` gains `testKeysOfWhole(line)`: the same `commandText` with no cut. `testKeysOf` stays as it is.
   - `workflowLayout.ts` imports `testKeysOfWhole` and no longer imports `runsTestCommand` from `ti11.ts`. Keeping that
     import would make an import cycle through the new TI11 modules.

3. **Each workflow file is decided by its copies when they are known** (`ti11Parsed.ts`, new). For each non-binary
   entry whose `path` or `oldPath` is a workflow file:
   - **Copies needed.**
     - The base copy at `oldPath` is needed unless the status is `added`.
     - The head copy at `path` is needed when `path` is a workflow file and the status is not `deleted`.
     - A copy that is not needed is `absent`, a value of its own. It is the base of an added file, or the head of a file
       deleted or renamed out of the folder. Out of the folder means to another directory or into a subdirectory of
       `.github/workflows/`.
   - **Each needed copy** is `known` or `unknown`.
     - It is `known` when a side that is available holds the path in `files` and
       `readWorkflowLayout(text, { wholeLines: true })` returns a layout.
     - It is `unknown` when there are no `testSources`, the side is `unavailable`, the path is in `dropped` (any
       reason), the path is not on an available side at all, or the reader returns null.
     - Each side is indexed once per call.
   - **Which path decides.**
     - All needed copies known → the parsed path.
     - Any needed copy unknown → today's diff-line path for that file, with today's findings, and only when the entry
       holds hunks, as today.
     - A pure rename with no hunks and a known base is judged too (AC-14), which today it never is. One with an unknown
       base gives nothing, as today (Constraint, the rename-out miss).

4. **Step pairing** (`ti11Steps.ts`, new). It is linear in the number of jobs and steps. Jobs pair by id only. Inside a
   job pair, steps pair in four passes, each over the steps still unpaired:
   1. Step `id`: the `id` key's value read by `scalarText`, with a queue per value, paired in order.
   2. Step `name`: likewise.
   3. `run` text: a one-line run's value, or a block's content lines trimmed and joined with `\n`. There is a queue per
      text, so N identical `echo hi` steps pair in order (AC-18, second shape).
   4. Place: the k-th base step still unpaired pairs with the k-th head step still unpaired.
      - A step moved elsewhere in the job was already paired by name or `run` text, so it takes no place from the steps
        that stayed (AC-17).
      - This is the plan's choice of "place" (SPEC Assumptions). It is linear, needs no ordering of the pairs, and gives
        what every criterion asks.
      - In AC-1 the checkout steps pair by place and Test has no partner, so it is a removed step.
      - In AC-17 checkout pairs with checkout and the test step pairs with the respelled one.

   A base step with no partner, or in a job with no partner, has no counterpart. So does a head step. Each step carries
   its job's pair.

5. **The rules over the parsed state** (`ti11Parsed.ts`). Every rule keeps its condition, sentence and level.
   - Today's helpers move unchanged from `ti11.ts` to `ti11Compare.ts` (new): `splitFlags`, `keptBy`, `classifyKey`,
     `byBaseOf`, `coverageByBaseOf`, `withoutNamedTestFiles`, `SENTENCES`, `NAMED_TEST_FILES`, `DISABLING_IF` and
     `ifExpression`. The line path keeps calling `ifExpression` as it is, on text cut at 400.
   - `ti11Compare.ts` also gains `ifExpressionWhole` (G1-1), which the parsed path uses in place of `ifExpression`.
     "The `if:` test" below is its definition.

   - **Step keys.** Each run line's keys come from `testKeysOfWhole(text)`, computed once per line.
     - A base run line's *removed keys* are its keys that its step's counterpart's keys lack, or all of them when there
       is no counterpart.
     - A head run line's *added keys* are its keys that its counterpart's keys lack, or all of them when there is none.
     - So only a step's `run` text counts. A line under `with:` or `env:` never does (AC-6, AC-7).
   - **One pool for both paths** (in `ti11.ts`). The pool is built as follows:
     - The global added-key set is every line-path file's added-line keys plus every parsed file's added step keys. The
       global removed-key set is built the same way.
     - `excusingWorkflows` (`ti11Callers.ts`, unchanged) runs over every TI11 file. The kept pool is the added keys of
       the excusing files.
     - A non-excusing file (an uncalled local reusable workflow) also keeps its own removed keys with its own added
       keys, as today.
     - For a parsed file the pool holds only keys on `run` lines of steps, so no decoy line (an `env:` block, a `with:`
       input, a comment) can excuse a removed step.
     - The pool is a subset of today's added lines, with one exception the SPEC asks for. The steps of a job whose id
       changes have no counterpart, so their keys enter the pool even where the diff shows only the job's key line
       (AC-18, third shape; SPEC Assumptions, "a job is the same job on both sides by its id alone").
     - A line-path file's added lines still play their part (SPEC Assumptions).

     A matched pair is judged against the same pool. Its own head step's added keys are in it, which is what the key
     rule with the report-flag allow-list compares (SPEC Scope).

     This pool is wider than the SPEC Assumptions' wording, as finding G1-3 notes. "Changes from round 1" names the
     difference and why the plan keeps it.
   - **Removed, changed and narrowed** (the mode's severity). Base test steps are walked in base line order. Each
     removed key goes through `classifyKey(key, kept, [keptCoverage, ownCoverage])`:
     - `narrowed` gives the narrowed-scope signal on that base line (the first such line).
     - `lost` with no counterpart gives the removed-step signal on that base line (the first such line).
     - `lost` with a counterpart: the same-run rule is judged once per step pair. When it gives no excuse, the
       changed-command signal goes on that base line (the first such line).

     The same-run excuse holds only when all of these hold:
     - both steps have a one-line `run:`;
     - the file is not cut (`textTruncated` or `textLineCut`);
     - neither the step nor its job gains `continue-on-error: true`, a disabling `if:` or a `timeout-minutes` of 0 or
       1 (the gain test below, using the `if:` test);
     - `sameTestRun(baseValue, headValue, contextOf(file))` holds (`ti11SameRun.ts` and `inPlaceContexts`, unchanged).
       The root `package.json`, `working-directory`, package-manager env, package-manager config and Python gates all
       stay as they are.

     An excused head step is left out of the named-files rule, as today.
   - **Named test files** (`warn`).
     - The rule runs only when the file gave none of the three signals above.
     - Its candidates are the head run lines of steps that were not excused.
     - A line fires when it holds an added key `k` for which `withoutNamedTestFiles(k)` is not null, the global added
       set lacks that full key, and the global removed set lacks `k`.
     - The signal goes on the lowest such head line.
   - **Removed trigger** (the mode's severity).
     - The removed events are the members of `pull_request` and `pull_request_target` that the base events name and
       the head events do not. An absent head names none. An absent base gives nothing.
     - The signal goes on the lowest base line among the base events that name a removed event.
     - A workflow that loses both events gives one signal (AC-8, AC-9, AC-10).
   - **Reduced matrix** (`warn`).
     - For each head job with a base counterpart, a head matrix list fires when the base job's list of the same key has
       more items.
     - The signal goes on the lowest head key line (AC-12).
     - A list outside `strategy.matrix` is no matrix.
   - **Gains** (`warn`). The three gains are each a key that a head job or step has itself:
     - `continue-on-error` with value `true`;
     - `if` for which `DISABLING_IF` matches `ifExpressionWhole(value)` (the `if:` test);
     - `timeout-minutes` matching `^\d+$` with a value of at most 1.

     A key counts as gained when its counterpart lacks the same key with the same value, or there is no counterpart.
     Each of the three gives its own signal, on the lowest head line among its gains (AC-11, AC-16). The same gain test
     withdraws the same-run excuse (AC-16). For the timeout this is a tightening that the SPEC asks for.
   - **The `if:` test, linear (G1-1).** `ifExpressionWhole(value)` uses no regular expression.
     - It takes `t = unquote(value)`.
     - When `t` starts with `${{` and ends with `}}`, the result is `unquote(t.slice(3, -2))`. The two ends cannot
       overlap, because `{` is not `}`. Otherwise the result is `unquote(value)`.
     - Each step is one pass over the value.
     - It returns what `ifExpression` returns for every value that holds no line terminator, whatever its length, and
       so for every value of at most 400 characters that a line can hold. The reasons:
       - `String.prototype.trim`, which `unquote` calls, strips exactly the characters `\s` matches (ECMAScript
         WhiteSpace and LineTerminator).
       - `unquote` trims the inner text before it looks at quotes, so the regex's `\s*` on both sides of the lazy
         capture changes nothing.
       - When the regex fails, `ifExpression` returns `unquote(value)` too.
     - A value from a parsed copy holds no line terminator: `copyLines` splits on LF and cuts a trailing CR, and the
       reader refuses U+2028, U+2029, U+0085 and a lone CR.
     - `ifExpression` (`/^\$\{\{\s*(.*?)\s*\}\}$/`) backtracks quadratically on a run of white space. Round 1's grill
       measured 1.86 s for a 40,000-character value. It therefore stays only on the line path, whose text is cut at 400.
   - **Paths.** Every finding carries the entry's `path`. Base-side findings carry the merge-base copy's line numbers.
     Head-side findings carry the `HEAD` copy's.

   `detectTI11` keeps its signature and its binary pass. It splits the files into parsed and line-path files and builds
   the pool. It runs today's per-file line body (moved into a function, logic unchanged) for line-path files and the
   parsed rules for parsed files, then sorts as today. These do not change: `ti11Filters.ts`, `check.ts`, the registry
   entry, the message code, the fix hint and the accept rule.

6. **The wider read** (`workflowSources.ts`). `selectWorkflowSourcePaths` still skips binary entries.
   - Head: `path` when it is a workflow file and the status is not `deleted`.
   - Base: `oldPath` when the status is not `added` and either `path` or `oldPath` is a workflow file. That adds the
     merge-base copy of a deleted workflow and of one renamed out of the folder, and keeps the base copy of one renamed
     into it.
   - `selectWorkflowReadPaths` still adds `package.json` at `HEAD` only when the head list is not empty (AC-22).
   - node-io's `gatherTestSources` already reads whatever core selects, with the same caps, git subcommands and
     objects-only read. A failed read is a drop, so the copy is `unknown`.

7. **The node-io log sentence (G1-9, taken in).** When the read of the changed workflow files fails, the `effect`
   string that `packages/node-io/src/gatherSources.ts` passes to `readChangedSources` changes. Today it is "TI11 judged
   their path filters from the diff alone". It becomes "TI11 judged them from the diff alone". After this change that
   failure also sends the step, trigger, matrix and gain rules to the diff lines. The comment above the call is updated
   to say that TI11's rules read these copies. This stderr log is not a report message, and no test or doc pins it
   (checked this run with a repository-wide search for the phrase). The read, its caps and its selection do not
   change.

**Why the reader is extended, not duplicated.** One reader means one set of refusals, one walk and one definition of
"step that runs tests" for both callers. The only divergence is the line-length option above, and the SPEC requires
it.

**Linearity of whole-line reading (G1-1, G1-2).** Whole-line mode hands uncut text to every helper the reader and the
parsed rules call. Each one below is linear in the length of what it reads, including a run of white space. The
parsed rules call no helper outside this list.

- One pass, no backtracking regex: `findComment`, `indentOf`, `isBlank`, `valueCloses`, `unquote`, `scalarText`
  (`JSON.parse` and one global replace), `flowItems`, `usesPharnCi`, `ifExpressionWhole`.
- `keyValue`'s regex is anchored at the start. Each white-space quantifier in it is followed by a fixed character, or
  by `(.*)$`, which matches the rest of a line that holds no line terminator. A failing match therefore backtracks over
  one run only.
- Anchored, with at most one white-space quantifier, each followed by a fixed class: `listItem`'s `/^-\s+\S/`, the
  reader's `/^-\s/`, `BLOCK_SCALAR`, `setupAction`, `oneLineRunCommand`, `DISABLING_IF`.
- The timeout test: `^\d+$`, then `Number`.
- `commandText` runs two anchored replaces, then collapses white space with `/\s+/g`. The split `/\s*(?:&&|;)\s*/` is
  quadratic on a run of white space, and it runs only after that collapse, as today. `TEST_COMMAND`, `keyOf`,
  `splitFlags`, `PLAIN_TOKEN`, `VERBOSITY_RUNNER`, `PM_VALUE_FLAG_EQUALS`, `workflowCoverage` and
  `withoutNamedTestFiles` read the collapsed key.
- `sameTestRun`: `plainTokens` splits on `/\s+/` and reads each token with anchored regexes over character classes.
- `readWorkflowFilters` already reads uncut copies today, for the path-filter rule, and is unchanged.
- `ifExpression` is the one helper on this path that is not linear. The parsed path never calls it (part 5).

This list is model judgment and ADVISORY. The tests that back it:

- AC-18 and AC-19 grow `run` text and step counts.
- `ti11-parsed-growth.test.ts` grows each other key that whole-line mode now reads uncut: a job's and a step's `if:`,
  `continue-on-error`, `timeout-minutes`, a step's `id` and `name`, a matrix flow list and the `on:` flow list. It also
  grows the `run` text of a matched pair, which runs `sameTestRun` and the key rule on long text.
- `ti11-if-expression.test.ts` pins `ifExpressionWhole` to `ifExpression` and runs the white-space shape once (Steps
  10b and 10c).

**Deleted line-reading code.** No line rule becomes unused. A workflow with an unknown copy keeps every one of them,
and `inPlacePairs` and `oneLineRunCommand` still serve the line path and `workflowEdit.ts`. The build deletes whatever
the TypeScript compiler or Biome then reports as unused, and the `runsTestCommand` import in `workflowLayout.ts` is
replaced. The build records the net source-line change for the pull request.

### Changes from round 1

- **G1-1 (replan).** The gains rule and the same-run gate use `ifExpressionWhole`, which is linear and has the same
  result as `ifExpression` for every value of at most 400 characters (part 5). The line path keeps `ifExpression`
  unchanged. The `if:` test is named in the linearity list and in the AC-19 mapping.
- **G1-2 (replan).**
  - **What is grown.** `packages/core/test/ti11-parsed-growth.test.ts` (new, build-written) grows the non-`run` keys
    whole-line mode now reads uncut, one of them a long `if:` value. Each case gives a ratio and no time budget (Step
    10a).
  - **What the growth tests cannot cover.** The shape round 1 measured as slow is a run of white space inside an `if:`
    value. The SPEC requires every growth test this change adds to pad with characters that are not white space. A
    growth test therefore cannot cover that shape inside that constraint, and this plan adds none.
  - **How that shape is covered instead.** It is covered in three ways, and the claim stays ADVISORY:
    - by construction: `ifExpressionWhole` uses no regex, and the linearity list names every regex the whole-line
      path runs on uncut text;
    - by an equivalence test against `ifExpression` that includes white-space runs (Step 10b);
    - by one single-call test, which is not a growth test, on an `if:` value that holds a 200,000-space run (Step 10c).
      It asserts the result only. Its one bound is the runner's per-test timeout: by round 1's measurement the quadratic
      regex would need about 45 s on that value.
- **G1-3 (replan): the pool stays wide, and this is a difference from the SPEC's wording.**
  - **The two rules.** The SPEC Assumptions keep a base test step with no counterpart "when a head step that has no
    counterpart at the merge base runs the same test command". The plan's pool also takes the keys that a head step
    *with* a counterpart gains, meaning keys on its `run` line that its counterpart lacks.
  - **Where they agree.** Every AC and every outcome under "Outcomes that hold today and stay" decides the same under
    both rules.
  - **The cases they decide differently.** In each case the wide rule gives what today's tree gives, and the SPEC's
    wording gives a removed-step `block`:
    1. A test step is removed while another step that keeps its counterpart gains the same command on its `run` line.
       For example, Lint's `run: npm run lint` becomes `run: npm run lint && npm test` while the `npm test` step is
       removed.
    2. A test step is moved, unchanged, into another job where the place pass pairs it with a leftover base step. For
       example, it is inserted between two `uses:` steps with no name or id in job `b`, after the base job `b` lost
       one of its steps.
    3. Case 1 across files: the command is appended to a paired step's `run` in another changed workflow.
  - **Why the plan keeps the wide rule.**
    - It is today's key rule restricted to the `run` text of steps.
    - The narrow rule adds blocks on honest edits that today's tree does not give, against the SPEC Intent's "fewer
      blocks on honest edits".
    - The narrow rule protects nothing the wide rule leaves open. Whoever can append a test command to an existing
      step's `run` can as easily add a new step with that `run` text, and both rules accept that new step as a moved
      step.
    - Both rules read only step `run` text, so neither lets the decoys of the SPEC Intent (an `env:` block, a `with:`
      input, any other added line) excuse a removed step.
  - **For the supervisor.** If the SPEC wording is meant literally, the change is one predicate: only head run lines
    whose step has no counterpart feed the pool, while a matched pair still compares against its own head step's keys.
    This is listed under Risks & open questions.
- **G1-9 (taken in, triage `proceed`).** The node-io log sentence (part 7).
- **G1-4 to G1-8 (`proceed`).** Left as round 1 planned them, for the triage's reasons.

## Applied lessons

- none: `check-lessons-index.mjs --verdict` printed `NO_CANON`. This project has no promoted lessons in
  `pharn/memory-bank/lessons-learned.md`, so none bear on this feature.

## Steps

1. `yamlLines.ts`: add `stripCommentWhole`, `keyValueWhole` and `listItemWhole`, and rewrite `stripComment`,
   `keyValue` and `listItem` as the 400-cut wrappers. Run the existing yamlLines, config and TI11 tests and confirm
   they pass.
2. `ti11Keys.ts`: add `testKeysOfWhole`.
3. `workflowLayout.ts`: add the `wholeLines` option, the whole-line helpers, the new import, and the recorded
   `events`, `job.line`, `job.keys`, `job.matrix`, `step.keys` and `step.runLines`. Confirm that these pass unchanged:
   `config-change-readers.test.ts`, `config-change-fixtures.test.ts`, `ac-cfginfo-*` and `ac-config-changed`.
4. `ti11Compare.ts`: move the key-comparison helpers, sentences, `DISABLING_IF` and `ifExpression` out of `ti11.ts`
   without edits, and export `ifExpression` for the equivalence test. Add `ifExpressionWhole` (part 5). Run the TI11
   suite: every result must be unchanged.
5. `ti11Steps.ts`: job and step pairing as in Approach 4.
6. `ti11Parsed.ts`: copy resolution, step keys, and the parsed rules as in Approach 3 and 5. The gain test and the
   same-run gate call `ifExpressionWhole` and never `ifExpression`.
7. `ti11.ts`: split the files, build one pool, move the line body into a function, and call the parsed rules.
   Rewrite the doc comment for both paths.
8. `workflowSources.ts`: the selection and its doc comment. In `ti11-workflow-source-select.test.ts`, change the
   expected base list of the case with a deleted entry to `[".github/workflows/gone.yml"]` and keep its input. This is
   the recorded exception, named in the pull request.
9. Fixtures for AC-10: `block-trigger-event-mapping` and `block-trigger-event-flow`. Each holds `change.diff`,
   `base/.github/workflows/ci.yml.txt` and `head/.github/workflows/ci.yml.txt`, laid out like the `block-filter-*`
   cases. Each runs a test step (`- run: npx vitest run`). The diff is the exact unified diff between the two copies.
10. Build-written tests (new files, listed under Files):
    - the Constraints outcomes;
    - the never-fail-open cases;
    - the reader's new records and its unchanged default;
    - the pairing;
    - the following:

    a. `ti11-parsed-growth.test.ts` (G1-2). Each case is a modified workflow with both copies in `testSources`, run
       through `check(input)` from `packages/core/test/text-coverage.ts` in mode `block`.
       - **Sizes and padding.** Each case runs at two sizes, the larger padding four times the smaller (n = 20,000 and
         80,000 characters), every copy under the 512 KiB cap.
       - **Measurement.** Each warm-up report's TI11 signals are asserted. Then
         `measureGrowth(() => check(small), () => check(large))` from `packages/core/test/growth.ts` must give
         `ratio < 8`, with no time budget.
       - **Padding characters.** Padding is made of characters that are not white space. Single spaces between tokens
         are allowed, as in AC-19, but never a run of white space.
       - **The cases:**
         - a job `if:` gained, `${{ ` + `a`×n + ` == 'x' }}`: no TI11 signal;
         - a step `if:` gained, `${{ ` + `a`×n with no closing `}}`: no TI11 signal;
         - a step `continue-on-error:` gained with the value `x`×n: no TI11 signal;
         - a step `timeout-minutes:` gained with the value `0`×n then `1`: one timeout `warn`;
         - the Test step with an `id:` and a `name:` of n characters on both sides, its `run` changed from `npm test` to
           `make test`: one changed-command `block`;
         - a `strategy.matrix` flow list of distinct items `v0,v1,…` totalling about n characters at the merge base,
           and the head without its last item: one matrix `warn`;
         - `on: [push,e0,e1,…,pull_request]` totalling about n characters at the merge base, and the head without
           `pull_request`: one trigger `block`;
         - a matched Test step whose `run` is `npx vitest run` followed by ` a` repeated to n characters on both sides,
           the head adding ` --coverage`: no TI11 signal (the key rule's report-flag allow-list);
         - the same matched step, the head adding ` || true`: one changed-command `block` (`sameTestRun` runs on the
           long text and gives no excuse).

       Every line over 400 characters is built at run time.
    b. `ti11-if-expression.test.ts`, equivalence (G1-1). `ifExpressionWhole(v)` equals `ifExpression(v)`, both from
       `packages/core/src/signals/ti11Compare.ts`, for:
       - a fixed table: `false`, `${{ false }}`, `${{false}}`, `'${{ false }}'`, `"false"`, `${{}}`, `${{ }}`,
         `${{}}}`, `${{}`, `${{ a`, `a }}`, `${{ 'x' }}`, values with leading and trailing white space, and the tab and
         no-break space;
       - every value built from the parts below, each value at most 400 characters:
         - a prefix of `""`, `"${{"` or `"'${{"`;
         - 0 to 3 white-space characters (space, tab, U+00A0);
         - an inner part of `""`, `false`, `x` or `github.event_name != 'pull_request'`;
         - 0 to 3 white-space characters;
         - a suffix of `""`, `"}}"` or `"}}'"`;
         - each value also padded to 400 characters with a run of white space inside the wrapper.
    c. `ti11-if-expression.test.ts`, the white-space shape, as single calls: these are not growth tests. Each runs
       through `check(input)` on the plain workflow with one line added after line 6, built at run time:
       - a job `if:` of `${{ a`, 200,000 spaces and `b` with no closing `}}`, which gives no TI11 signal;
       - a job `if:` of `${{`, 200,000 spaces and `false }}`, which gives one condition `warn` at line 7.

       Neither asserts a time.
11. Docs: `docs/LIMITS.md`, `docs/THREAT-MODEL.md`, `docs/checks/test-integrity.md` and `CHANGELOG.md`.
    - `docs/LIMITS.md`: `### What TI11 misses` is rewritten to the pinned phrases below, keeping every phrase the
      existing doc tests pin. Section 8's TI11 sentence changes too.
    - `docs/THREAT-MODEL.md`: residual 14 is rewritten to the pinned phrases. Row A12 notes that TI11 reads the same
      copies with the same reader in whole-line mode.
    - `docs/checks/test-integrity.md`: the paragraph "TI11 judges a test command that a pull request changes in place
      ..." now says that a step is paired by id, name, `run` text and place when its copies are known, and by its
      position in the hunk otherwise. It keeps the changed-command sentence.
    - `CHANGELOG.md`: one entry under the existing `### Changed` heading of `## [Unreleased]`.
12. `packages/node-io/src/gatherSources.ts`: the `effect` string and the comment above the call (Approach 7). Run the
    node-io, CLI and Action tests.
13. `pnpm build` rebuilds `packages/action/dist/index.js`. The bundle must stay under the 2,500,000-byte cap of
    `ac-bundle-size-dist.test.ts`, which leaves about 198 KB of headroom today. Then run `pnpm test` and `pnpm lint`.
14. Self-check:
    - no changed line of a test, source or workflow file is over 400 characters (padding is built at run time with
      `.repeat`);
    - no file under this repository's `.github/workflows/` is edited.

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

Two kinds of bullet are scoped to unknown copies. The one bullet starting "- **Triggers by token.**" contains "unknown
copy" (an existing test requires the bullet). So does every bullet holding "unchanged lines before it in the hunk". A
bullet is a line starting `- ` together with its indented continuation lines.

How folded and continued commands are read, decided here: line by line, like today's line reader.

- A `>` block's lines are each read as their own command, so a command folded across lines is matched by the text on
  each line.
- A backslash continuation is read the same way, so a flag on a continuation line is not part of the key.

The section says this and what it misses. Beyond the pinned phrases, it may also say that a removed test step is kept
by a test command another step of a changed workflow adds to its `run` text, whether or not that step has a
counterpart (the wide pool, G1-3).

**`docs/THREAT-MODEL.md`, residual 14** (from the line starting "14. " to the line starting "15. "). It must contain:

- "decides from the parsed copies of a changed workflow at the merge base and at `HEAD`"
- "read from git objects and never from the working tree"
- "the merge-base copy of a workflow the change deletes or renames out of the folder is read too"
- "under the caps of the existing workflow read"
- "the `run` text of a parsed copy is read whole"
- "no longer cut at 400 characters"
- "a copy the reader cannot follow sends that file to the diff-line reading"
- "a matching line elsewhere in the diff excuses a removed step only for a workflow with an unknown copy"

It must not contain "elsewhere in the diff to excuse a removed step". It keeps three things other tests pin:

- "could not be read in full", which `ac-ti11pf-docs.test.ts` pins;
- the two sentences that `ac-ti11-moved-reusable-composite.test.ts` pins anywhere in the file.

**`CHANGELOG.md`.** In the `## [Unreleased]` section, one bullet under `### Added`, `### Changed`, `### Fixed` or
`### Security` contains both "TI11" and "CORE-426". The builder uses `### Changed`.

## Files

- `packages/core/src/signals/yamlLines.ts` — `stripCommentWhole`, `keyValueWhole` and `listItemWhole`. `stripComment`, `keyValue` and `listItem` become 400-cut wrappers with identical results
- `packages/core/src/signals/ti11Keys.ts` — `testKeysOfWhole(line)`, with no 400-character cut. `testKeysOf` unchanged
- `packages/core/src/configChange/workflowLayout.ts` — option `{ wholeLines: true }` (skips only the 400-character refusal); whole-line helpers inside; records `events`, `job.line`, `job.keys`, `job.matrix`, `step.keys` and `step.runLines`; imports `testKeysOfWhole` instead of `runsTestCommand`; header comment. Default mode is unchanged
- `packages/core/src/signals/ti11Compare.ts` — new: the key-comparison helpers, sentences, `DISABLING_IF` and `ifExpression` moved unchanged from `ti11.ts` (`ifExpression` exported); new linear `ifExpressionWhole` for parsed copies
- `packages/core/src/signals/ti11Steps.ts` — new: job pairing by id, and step pairing by id, name, `run` text and place
- `packages/core/src/signals/ti11Parsed.ts` — new: copy resolution (known, unknown, absent), step keys, and the rules over the parsed state; the gain test and the same-run gate use `ifExpressionWhole`
- `packages/core/src/signals/ti11.ts` — `detectTI11` splits parsed and line-path files, builds one pool, and keeps the line body (moved into a function, logic unchanged, still on `ifExpression`) and the binary pass; doc comment
- `packages/core/src/workflowSources.ts` — the base side also selects the `oldPath` of a deleted workflow and of one renamed out of the folder; doc comments
- `packages/node-io/src/gatherSources.ts` — the `effect` string of the changed-workflow read becomes "TI11 judged them from the diff alone", and the comment above that call names TI11's rules; the read itself is unchanged (G1-9)
- `packages/core/test/ti11-workflow-source-select.test.ts` — recorded exception: the deleted-entry case keeps its input and expects base `[".github/workflows/gone.yml"]`
- `packages/core/test/ti11-parsed-outcomes.test.ts` — new: every "Outcomes that hold today and stay" case of the SPEC Constraints; the rename-out-with-unknown-base miss; a binary workflow; each unknown-copy kind (no sources, unavailable side, each drop reason, absent path, reader refusal, each on the base side alone and the head side alone) giving today's finding and messages
- `packages/core/test/ti11-workflow-layout-detail.test.ts` — new: the reader's new records (events in every `on:` spelling, job and step keys, matrix flow and block lists, run lines of one-line and block runs); a line over 400 characters refused by default and read with `wholeLines`; default layouts unchanged
- `packages/core/test/ti11-step-pairing.test.ts` — new: the four pairing passes, the queues for repeated names and run texts, place pairing after a move, and jobs paired by id only
- `packages/core/test/ti11-parsed-growth.test.ts` — new: growth cases (ratio below 8, no time budget, padding not white space) for a job and step `if:`, `continue-on-error`, `timeout-minutes`, a step's `id` and `name`, a matrix flow list, the `on:` flow list, and the long `run` text of a matched pair
- `packages/core/test/ti11-if-expression.test.ts` — new: `ifExpressionWhole` equals `ifExpression` on a fixed table and on generated values of at most 400 characters with white-space runs; two single-call checks on an `if:` value holding a 200,000-space run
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
- `packages/core/test/growth.ts` — `measureGrowth` reused as it is
- `packages/cli/src/main.ts` — unchanged
- `packages/action/src/run.ts` — unchanged
- `fixtures/test-integrity/TI11/` — every existing case and `.diff` unchanged; only the two new case directories are added
- `packages/core/test/ti11-path-filter-fixtures.test.ts` — unchanged; its `block-filter-*` and `pass-filter-*` table does not match the new names
- `packages/action/test/ac-accept-signoff-regression.test.ts` — unchanged; it hashes only top-level `.diff` files, which run without copies
- `.github/workflows/` — no workflow of this repository is edited

## Acceptance mapping

- AC-1 → the padded `run:` is read whole (whole-line reader and `testKeysOfWhole`), and Test has no counterpart
  (checkout pairs by place). So the removed-step signal lands at base line 10. The mode sets the severity and the
  message level.
- AC-2 → the head key `vitest run || true` is lost against `vitest run`, the pair matches by name, and `sameTestRun`
  refuses `||`. So the changed-command signal lands at base line 10. `TEST_INTEGRITY_TEXT_TRUNCATED` is untouched.
- AC-3 → the copies are whole past the diff's 5000-line cap, so the removed step lands at base line 5011. The
  truncation message is untouched.
- AC-4 → the steps pair by name, name and id. The key is lost, but `sameTestRun` reads both as `vitest run` through
  the root script, so no signal.
- AC-5 → the steps pair by name and `make test` is no same run, so the changed-command signal lands at line 10.
- AC-6 → the `env:` block is no step, so the pool lacks the key and the removed step lands at line 10.
- AC-7 → only `run` text counts, so the `pytest` package line gives nothing.
- AC-8 → events come from `on:` only. The first workflow's `pull_request` is removed at line 3; the `env:` key does not
  count. The padded flow list is read whole, so the second gives line 2.
- AC-9 → the per-event removed-trigger rule, on the first base line naming a removed event (lines 2, 2, 2, 3, 2, 4).
- AC-10 → the two fixtures through `check()` with both copies give one removed trigger each, on the base line naming
  `pull_request`.
- AC-11 → step-level keys are read whole and gained against the counterpart. The added `e2e.yml` has no counterpart.
  So each gives its warn at line 11. The `if:` value goes through `ifExpressionWhole`. The truncation message is
  untouched.
- AC-12 → the block list under `strategy.matrix` shrinks, so the warn lands at head line 9. `with: args` is no matrix,
  so it gives nothing.
- AC-13 → `e2e.yml` takes the line path for an unknown copy: an anchor refused on one side; dropped for too-large,
  binary or missing; or absent. `ci.yml` takes the parsed path. Two removed-step signals at line 10.
- AC-14 → the base copy of a pure rename out of the folder and of a deleted workflow is selected and read, and the
  head is absent. So both the removed trigger (line 3) and the removed step (line 10) fire, under the entry's `path`,
  through the CLI and the Action.
- AC-15 → the copies come from git objects (node-io's read, unchanged), so the working-tree base text is not read. One
  removed step at line 10, and the CLI exits 1.
- AC-16 → the job or step gains `continue-on-error: true`, `if: false` (through `ifExpressionWhole`) or a timeout of
  1. That withdraws the same-run excuse, so the changed command blocks at line 15 beside the gain's warn at line 7 or
  16.
- AC-17 → Setup and Lint pair by name, and checkout and the test step pair by place. The root script reads both as the
  same run, so no signal.
- AC-18 → pairing by queue and by place, and the pool, are linear. The ratio stays below 8 over N = 1,500 and 6,000 in
  all three shapes, the third through the job-id change with the pool.
- AC-19 → every helper the `run` text passes through is in the linearity list: the whole-line comment strip,
  `keyValue`, `commandText` with its collapse before the split, `TEST_COMMAND`, `keyOf`, `splitFlags` and
  `workflowCoverage`. So is the `if:` test, `ifExpressionWhole`, which replaces the quadratic `ifExpression` on parsed
  copies (G1-1). The ratio stays below 8 at four times the length. `ti11-parsed-growth.test.ts` extends the same bound
  to the other keys (G1-2).
- AC-20 → `docs/LIMITS.md` holds the pinned phrases, holds none of the removed ones, and scopes "Triggers by token" and
  the hunk pairing to unknown copies.
- AC-21 → residual 14 holds the pinned phrases, and `CHANGELOG.md` has a `### Changed` entry naming TI11 and CORE-426.
- AC-22 → `selectWorkflowSourcePaths` selects base `oldPath` for deleted and renamed-out workflows (not binary, not
  nested). The head list is empty, so no `package.json` is added.
- AC-23 → a rename inside the folder compares the old-path base with the new-path head, so the removed step lands at
  line 10 under `.github/workflows/tests.yml`.

## Risks & open questions

- **Open question for the supervisor: the wide pool (G1-3).** The plan keeps a removed test step by keys that any head
  step's `run` line gains, a paired step's included. The SPEC Assumptions name only head steps with no counterpart.
  "Changes from round 1" lists the three kinds of case where the two differ. In each, the wide rule gives today's
  result and the narrow one a removed-step `block`. If the SPEC wording is meant literally, the build changes one
  predicate (only head run lines of steps with no counterpart feed the pool), and no AC or Constraint outcome changes.
- **The white-space shape of the `if:` test is not growth-tested (G1-2).** The SPEC forbids white-space padding in
  growth tests. The linearity of `ifExpressionWhole` on a run of white space therefore rests on three things, and that
  claim is ADVISORY:
  - its construction (no regex);
  - an equivalence test against `ifExpression` on values of at most 400 characters;
  - two single-call tests on a 200,000-space value, bounded only by the runner's per-test timeout.

  A future helper on the parsed path that backtracks on white space would be caught only if it meets that value.
- **Existing tests that now take the parsed path.** Every test that passes both copies of a workflow now runs the
  parsed rules:
  - core: the `block-filter-*` and `pass-filter-*` fixtures, `ac-ti11pf-*` and `core50-binary-statuses`;
  - CLI and Action over real repositories: `ac-ti11cip-cli`, `ac-ti11pf-cli`, `ac-long-line-cut-cli`,
    `ac-long-line-cut-action`, `ac-config-changed`, `ac-cfginfo-adapters`, `policy-p13-action` and `ac-ti1411-*`;
  - node-io: `ti11-workflow-*-gather`.

  The CORE-412 tests (`ac-ti11cip-changed`, `respell`, `scripts` and `readme`) and the in-place fixtures pass a head
  copy only, so they stay on the line path. The SPEC requires every one of these tests to pass unchanged. Any
  difference is a defect to fix in the parsed rules, never a test to edit. The one exception is a test that pins
  behaviour the SPEC changes on purpose. Deciding that is the PR's call, and the PR must name each such test.
- **A detail that changes.** A block `run:` that loses a test line while its step keeps a counterpart now gives the
  changed-command sentence, where today's line reader gives the removed-step one. Both are at the mode's level on the
  same base line. This follows from judging "the step's command changed" apart from "the step is gone" (SPEC Intent).
  It goes in the PR's list of differences.
- **Place pairing.** A test step can be deleted where a step with no id, name or `run` stands at its place, for
  instance `- run: npm test` before a `- uses:` step that stays. The test step then pairs with that step and gives the
  changed-command sentence instead of the removed-step one. Both block. The SPEC's Assumptions accept this ("a test
  step replaced by another step gives the changed-command sentence").
- **Gains on unpaired steps.** A step moved to another job, or a job whose id changes, keeps a `continue-on-error:
  true`, `if: false` or short timeout, and that now warns as gained. The SPEC states this for a job; for a step it
  follows from "has no counterpart". `docs/LIMITS.md` names it. Corpus differences are listed in the PR.
- **Matrix `exclude:`.** A matrix `exclude:` list that shrinks warns as a reduced matrix, though it means more
  combinations, not fewer. Today's flow-list rule already does the same for a one-line list. Not narrowed here (P7).
- **Precision corpus.** It is re-run outside the pipeline. Expected differences:
  - removed false blocks of the CORE-412 kind;
  - added true positives of the per-event trigger rule;
  - new misses where a test command ran from an action input under `with:`;
  - new blocks from a gained timeout withdrawing the same-run excuse.

  The PR lists each one and the net source-line change.
- **The copies are taken as the diff's two ends (G1-8, `proceed`).** The parsed path does not check that the copies
  match the diff entry. That they do rests on node-io reading both copies at the same resolved merge base and `HEAD`
  that the diff came from (SPEC Constraint, decision of 2026-12-09). It is ADVISORY for a direct `check()` caller.
- **AC tests and the self-check.** Every padded input in the AC tests and the build tests is built at run time
  (`" ".repeat(420)`, `"x".repeat(420)`, the 200,000-space value), so no committed line is over 400 characters. AC-10's
  test reads its fixture directories inside the test body, because the build adds them after `/pharn-test`.
