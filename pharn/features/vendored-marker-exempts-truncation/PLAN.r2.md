---
spec_id: vendored-marker-exempts-truncation
spec_content_hash: 809ab70c8b3fde3ab43ccfc257832a6149100b0514c4d56c0538a746afae46a4
applied_lessons: none
---

## Approach

ADVISORY: model work. Nothing below is a guarantee. The floor checks at grill, build, regress and verify judge it.

This is the round-2 plan. It revises `PLAN.r1.md` for the five round-1 grill findings that triage marked `replan`
(G1-1, G1-2, G1-3, G1-4, G1-6). `## Round-1 findings addressed` below says how each one is handled. G1-5 and G1-7
were triaged `proceed` and stay as round 1 left them.

The SPEC asks for two changes to how `TEST_INTEGRITY_TEXT_TRUNCATED` and the test-integrity signals see the diff.
Both are made in `packages/core`. The only new I/O is one read of the merge-base `.gitattributes`, done in
`packages/node-io` (AGENTS.md rule 1).

1. **The removed-side rule (AC-7).**
   - The diff reader keeps `textLineCut` exactly as it is, because TI01 reads it for a deleted test file, which has
     removed lines only (`signals/ti01.ts` line 188, and the CORE-406 tests in `diff-long-line-cut.test.ts` that pin
     it).
   - A new optional `DiffFile` flag, `textAddedLineCut`, is set only when an **added** kept line loses a character
     other than a space, a tab or a carriage return to the 400-character cap.
   - **The flag is evaluated on its own (G1-1).** Today `keepLine` (`diff/unified.ts` line 244) tests the cut only
     while `!e.lineCut`. If the added-side flag were set inside that branch, a long removed line earlier in the same
     file would set `lineCut` first, the branch would never run again, and a later long added line would go
     unflagged. That is a fail-open. So `keepLine` gets a second, separate statement that runs for every added line,
     guarded only by `kind === "added"`, the length test and `!e.addedLineCut`. It does not depend on `e.lineCut`.
   - `textCutSignalFiles` reads `textTruncated || textAddedLineCut`, and `lineCutSignalFiles` reads
     `textAddedLineCut`.
   - The 5000-line cap (`textTruncated`) still counts added plus removed lines. A long removed line is still cut at
     400 characters in `hunks`, and `docs/LIMITS.md` says so.

2. **The vendored exemption (AC-1, AC-2, AC-4 to AC-6, AC-8, AC-9).**
   - A new pure module, `packages/core/src/gitattributes.ts`, parses the root `.gitattributes` text into rules for
     `linguist-vendored` and answers whether a repo path is vendored. It accepts only the five pattern forms the SPEC
     names, it fails closed, and it builds no regular expression from file text.
   - A new module, `packages/core/src/signals/vendoredFiles.ts`, applies the rename rule to each `DiffFile` and
     splits the parsed diff in two: the entries the signals read, and the vendored entries that were removed.
     - A renamed entry is exempt only when both paths are vendored.
     - An added or modified entry is judged by `path`, a deleted entry by `oldPath`.
   - `check()` gets a new optional input, `CheckInput.baseGitattributes?: string | undefined`: the text of the root
     `.gitattributes` at the merge base.
     - Absent means that copy was not read, is not there or could not be read. Then no file is exempt.
     - Right after it parses the diff, `check()` derives `signalDiff`. With no `baseGitattributes`, or in mode `off`,
       `signalDiff` is the same array as `parsedDiff`, so every existing input gives the same report as before.
   - **Every test-integrity reader of the diff reads `signalDiff`.** In `check.ts` today that is:
     - the touched and deleted test-file indexing (`indexTouchedTestFiles`, `indexDeletedTestFiles`). The
       `testPaths = deletedTestFiles(parsedDiff)` line feeds the `TEST_FILES_DELETED` gate input (`check.ts` lines 348
       and 702), so it keeps reading `parsedDiff`;
     - TI01 to TI17, including the comparison, TI07, TI09 and TI12, and TI03's line and pair passes;
     - `textCutSignalFiles` and `lineCutSignalFiles`;
     - **`binaryTouchedTestFiles` (G1-3).** `check.ts` line 687 passes `parsedDiff` to it today. It moves to
       `signalDiff`, so a binary test file that the merge base marks vendored raises no per-file
       `TEST_INTEGRITY_INDEX_UNAVAILABLE` error. The SPEC says a vendored file "is not read by any test-integrity
       signal", and that message is the per-file test-integrity verdict on a test file whose text was not read.
       Such a file is still named by the info message, because `keepSignalFileText` keeps a test path whatever its
       content.
   - **What keeps reading `parsedDiff`.** Diff coverage, the gate inputs (`CONFIG_CHANGED_IN_DIFF`,
     `TEST_FILES_DELETED`), the prompt-injection scan, dependency safety, stale instructions, the policy rules and
     the tests-exercise check. The SPEC scopes the exemption to the cut and the signals. The build lists each
     `parsedDiff` use in `check.ts` and sorts it into one of these two groups. It reports any use it cannot sort and
     does not guess (`/pharn-loop` S7).
   - **A new info message, `TEST_INTEGRITY_VENDORED_SKIPPED`.**
     - It names every exempted entry that a signal selects by name. That is the entries `keepSignalFileText` keeps,
       plus snapshot files by either path (TI08 counts them by name).
     - **It names every such file, with no cap (G1-4).** The SPEC says the message "names each changed vendored file
       the exemption skipped, … so a skipped file is never silent". `pathList`'s `MAX_NAMED_PATHS` cap of five,
       with its "and N more" tail, would leave some unnamed, and this plan does not narrow the SPEC. A new helper in
       `report.ts` lists all the paths, sorted by code unit, each in a code span. `## Risks` names the cost.
     - Its text names `.gitattributes` and `linguist-vendored`, and says the marker was read from the merge-base copy
       and that no test-integrity signal reads these files. It is not emitted in mode `off`.
   - **Why a new code.** The SPEC prefers none and leaves the choice to the plan, but no existing code fits:
     - Reusing `TEST_INTEGRITY_TEXT_TRUNCATED` at `info` contradicts AC-1, which wants no such message naming the
       file.
     - `TEST_INTEGRITY_INDEX_UNAVAILABLE` is a per-file error that the accept label lifts
       (`isLiftableUnreadableError`), and consumers read it as "this test file could not be read".
     - `TEST_INTEGRITY_OFF` means that the whole check is off.
     - AGENTS.md rule 2 allows a new message code within v2 once it is documented in the code table of
       `docs/output.md`. The schema's `code` is a free string (`pattern ^[A-Z][A-Z0-9_]*$`), and `text` has no
       `maxLength`, so `schema/report.v2.json` does not change.

3. **The merge-base read.**
   - `gatherSources()` reads `.gitattributes` at the merge base with the existing
     `readConfigFileAt(deps, { revisions, path: ".gitattributes" })` and returns it as
     `GatheredSources.baseGitattributes`.
   - That reader already does what this file needs: merge base only, never `HEAD` or the working tree, no symbolic
     links followed, a 1 MiB cap (`CONFIG_FILE_MAX_BYTES`), UTF-8 only, and it never throws.
   - It runs only when the mode is not `off` and the diff came from local git (`baseAndHeadUnread(options) === null`,
     a parsed diff and `revisions`).
   - `absent` adds nothing. `unreadable` adds nothing and logs one line that names the reason and no file text.
   - The CLI (`packages/cli/src/main.ts` line 428) and the Action (`packages/action/src/run.ts`) both already spread
     `...gathered` into `CheckInput`, so neither source file changes. The Action's dist is rebuilt (AGENTS.md
     rule 7).
   - A compare-API diff, PR-number mode and an unresolvable merge base read nothing, so no file is exempt. That
     matches the SPEC: no merge-base copy, no exemption. (G1-7 was triaged `proceed`: no new hint.)
   - A `.gitattributes` that the pull request adds or edits is never read, so a pull request cannot exempt its own
     file (AC-3).

4. **The docs, and the locked CORE-406 and CORE-407 docs tests (G1-2).** The decision: **the locked tests are not
   edited, and the three passages they read stay silent on the exemption, but they are reworded so that what they
   say is true and complete for the files they describe.**
   - **The tests.** `ac-cut-blocks-all-files-docs.test.ts` (CORE-407) bars ".gitattributes" and `/exclud/i` from three
     passages: the LIMITS §8 `The diff.` item, the output.md `TEST_INTEGRITY_TEXT_TRUNCATED` row, and the
     test-integrity.md paragraph(s) that hold "5000 changed lines". `ac-long-line-cut-docs.test.ts` (CORE-406)
     requires phrases in the same passages.
   - **Why the tests are not edited.** Every assertion they make stays true after this change. Removing the
     ".gitattributes" assertion would delete an assertion from a locked test, which AGENTS.md rule 4 forbids as a
     way to make CI pass. The repository's own `ci` dogfood step also reads that change as a weakened test.
   - **Why the passages stay true without naming the exemption.** Each passage is about the files a test-integrity
     signal reads. The output.md row opens "A file a test-integrity signal reads"; the LIMITS item says "When a
     signal reads the cut file"; the test-integrity.md paragraph lists the kinds of file. After this change a
     vendored file is not one a signal reads. The one sentence that would become false is the LIMITS claim that a
     cut generated file "fails `block` on every pull request that changes it past the cut", with "two ways past
     it". That sentence and test-integrity.md line 88 ("A cut generated file gets past `block` …") are therefore
     scoped to **a generated file a signal reads**. Each passage then points by plain text to the place that
     documents the exemption: the new `Vendored files.` item in LIMITS, and the next paragraph in test-integrity.md.
   - **No gaming.** The three passages name neither `linguist-vendored` nor `.gitattributes`. They do not describe
     the exemption under another name to get past the test's letter. The exemption is documented in full only in
     the new LIMITS item and the new test-integrity.md paragraph. The tests do not read those, and neither holds the
     phrase "5000 changed lines".
   - `## Risks` flags the decision for the human who reviews the pull request.

### The `.gitattributes` reader (`gitattributes.ts`)

**Parsing**, one pass over the text, linear in its length:

- Split on `\n`, drop a trailing `\r`, and trim spaces and tabs at both ends. Skip blank lines and lines that start
  with `#`.
- Split the rest into tokens on runs of spaces and tabs. The first token is the pattern; the others are attributes.

**State of `linguist-vendored` on a line.** The last token that names `linguist-vendored` decides:

- `linguist-vendored` or `linguist-vendored=true` is `set`.
- `-linguist-vendored` is `unset`.
- `!linguist-vendored` is `unspecified`.
- `linguist-vendored=<any other value>` is `other`.
- A line with no such token is ignored, whatever its pattern.

**Pattern forms.** A pattern is interpretable only if it holds none of `?`, `[`, `\` or `"`, does not start with `!`
or `/`, does not end with `/` and has no empty segment. Then it must be one of the five forms:

| Pattern                           | Matches                                            |
| --------------------------------- | -------------------------------------------------- |
| `**/name` (no `*` or `/` in name) | a path whose basename is `name`                    |
| `dir/**` (no `*` in `dir`)        | a path that starts with `dir/` and goes on past it |
| `*.ext` (no `*` or `/` after `*`) | a path whose basename ends with `.ext`             |
| a bare name (no `/`, no `*`)      | a path whose basename is the name                  |
| a path with `/` and no `*`        | exactly that path                                  |

Anything else is uninterpretable. Matching is case-sensitive.

**Failing closed.**

- An uninterpretable line whose state is `set` grants nothing.
- An uninterpretable line whose state is `unset`, `unspecified` or `other` makes the reader exempt **no path at
  all** (AC-8: `lib/[x].js -linguist-vendored`). The SPEC's Assumptions say such a line "leaves no path exempt".
- This also covers an `[attr]` macro line that unsets the marker.

**Precedence**, as in git: for a path, the last interpretable line that matches it and names `linguist-vendored`
decides. The path is vendored only when that line's state is `set`.

**Cost.** Matching one path costs one pass over the rules. The text is at most 1 MiB (`readConfigFileAt`).

## Round-1 findings addressed

- **G1-1** (`replan`): the added-side flag is evaluated on its own, not behind `!e.lineCut` (Approach 1, Step 1).
  Step 10 adds a unit test and a `check()` test with a long removed line followed by a long added line in one file,
  in both orders, so this fail-open would fail a test.
- **G1-2** (`replan`): the locked docs tests are not edited. The three passages stay silent on the exemption and are
  scoped to the files a signal reads (Approach 4, Step 12).
- **G1-3** (`replan`): `binaryTouchedTestFiles` reads `signalDiff` (Approach 2, Step 5). A `check()` test covers a
  binary vendored test file (Step 10).
- **G1-4** (`replan`): the info message names every skipped file, with no cap (Approach 2, Step 6). A `check()` test
  covers seven skipped files (Step 10). No AC test assumes more than one name.
- **G1-6** (`replan`): `splitVendoredFiles` takes the config path and the repo root, and `check()` passes them
  (Step 4, Step 5).
- **G1-5** and **G1-7** (`proceed`): unchanged from round 1.

## Applied lessons

- none: `check-lessons-index.mjs --verdict` printed `NO_CANON`. This project has no promoted lessons in
  `pharn/memory-bank/lessons-learned.md` yet, so there was nothing to read or cite.

## Steps

1. **`packages/core/src/diff/unified.ts`**
   - Add the `textAddedLineCut?: true` field to `DiffFile`, documented beside `textLineCut`.
   - Add an `addedLineCut: boolean` field to `Entry`, initialised to `false` beside `lineCut`.
   - In `keepLine`, leave the existing `lineCut` statement as it is. Add a **separate** statement after it:
     `if (kind === "added" && text.length > MAX_KEPT_LINE_CHARS && !e.addedLineCut) e.addedLineCut = hasInkFrom(text, MAX_KEPT_LINE_CHARS);`.
     It must not be nested in, or short-circuited by, the `!e.lineCut` test (G1-1).
   - In `finish`, emit `textAddedLineCut: true` only when the flag is set, beside `textLineCut`.
2. **`packages/core/src/signals/signalFiles.ts`**
   - `textCutSignalFiles` reads `textTruncated === true || textAddedLineCut === true`.
   - `lineCutSignalFiles` reads `textAddedLineCut === true`.
   - Update both doc comments to say that a long line on the removed side does not count.
3. **`packages/core/src/gitattributes.ts`** (new)
   - `parseVendoredAttributes(text: string): VendoredAttributes`.
   - `isVendoredPath(attributes: VendoredAttributes, path: string): boolean`.
   - Both follow the rules in the Approach: linear parsing, no regular expression built from the text.
4. **`packages/core/src/signals/vendoredFiles.ts`** (new)
   - The signature (G1-6):
     `splitVendoredFiles(diff: readonly DiffFile[], baseGitattributes: string | undefined, configPath?: string, repoRoot?: string): { signalDiff: readonly DiffFile[]; skipped: string[] }`.
   - With no text, or with no entry exempt, `signalDiff` is the input array itself.
   - `skipped` is the list of exempted paths that a signal selects by name, sorted by code unit (`byCodeUnit`):
     `keepSignalFileText(configPath, repoRoot)` keeps the entry, or `isSnapshotFile` holds for either path.
5. **`packages/core/src/check.ts`**
   - Add `baseGitattributes?: string | undefined` to `CheckInput`. Its doc comment says: read at the merge base by
     the adapters; never `HEAD`; absent means no exemption; read only for the test-integrity signals and the cut.
   - After `parsedDiff`, when `parsedDiff !== null` and the mode is not `off`, call
     `splitVendoredFiles(parsedDiff, input.baseGitattributes, input.configPath, input.repoRoot)`.
   - Replace `parsedDiff` with `signalDiff` in every test-integrity use listed in the Approach. That includes the
     `binaryTouchedTestFiles(parsedDiff)` call that builds `testIndexUnavailable` (G1-3).
   - Pass `vendoredSkippedFiles` to `buildReport`, on the early-return paths too wherever the test-integrity
     messages are built.
6. **`packages/core/src/report.ts`**
   - Add `"TEST_INTEGRITY_VENDORED_SKIPPED"` to `MessageCode`, after `TEST_INTEGRITY_TEXT_TRUNCATED`.
   - Add `vendoredSkippedFiles?: readonly string[] | undefined` to `BuildReportInput`.
   - Add a helper, for example `allPaths(paths)`, that lists every path in a code span, joined by `, `, with no cap
     (G1-4). `pathList` and `MAX_NAMED_PATHS` stay as they are for every other message.
   - Unless the mode is `off`, push one `info` message after the `TEST_INTEGRITY_TEXT_TRUNCATED` block when the list
     is not empty. Its text names the files with that helper, `.gitattributes` at the merge base and
     `linguist-vendored`, and says that no test-integrity signal reads them. Every source line stays under 400
     characters.
7. **`packages/core/src/fix/table.ts`**
   - Add a `TEST_INTEGRITY_VENDORED_SKIPPED` entry of kind `none`. Its hint says to check the named files by hand if
     they are not generated or third-party code, and that the base branch's `.gitattributes` grants the exemption.
8. **`packages/core/test/ac-fix-hints-mapping.test.ts`**
   - Add `TEST_INTEGRITY_VENDORED_SKIPPED` to its `OPERATIONAL` (kind `none`) list, with a one-line comment, as
     CORE-408 did for `CONFIG_BASE_UNREADABLE`.
   - The test maps every documented code to a kind, so a new code has to be added there. This adds a mapping and
     weakens nothing (AGENTS.md rule 4).
9. **`packages/node-io/src/gatherSources.ts`**
   - Add `baseGitattributes?: string` to `GatheredSources`.
   - Add a `gatherBaseGitattributes(deps, options)` step that calls `readConfigFileAt` for `.gitattributes` under
     the conditions in the Approach. On `unreadable` it logs one line, for example
     `pharn-ci: could not read .gitattributes at the merge base, so no file is exempt as linguist-vendored`.
   - Update the `gatherSources` doc list.
10. **Tests the build writes.** The AC tests belong to `/pharn-test`, in `AC-TESTS.md`. Every report these tests
    produce goes through `expectValidReport`.
    - `packages/core/test/gitattributes-vendored.test.ts` drives `parseVendoredAttributes` and `isVendoredPath` over
      fixtures. It covers:
      - every form and state, comments, CRLF, a quoted pattern, a leading `/`, a trailing `/`, `?`, an `[attr]`
        macro line, a poisoning line and last-match precedence;
      - a 1 MiB input finishing in linear time;
      - `splitVendoredFiles` over a parsed diff: a rename both ways, deleted, added, binary, the `skipped` predicate
        with a config path and repo root, and array identity with no text.
    - `packages/core/test/diff-added-line-cut.test.ts` drives the diff reader (`parseUnifiedDiff` in
      `diff/unified.ts`). It covers:
      - a file whose only long line is removed: `textLineCut` set, `textAddedLineCut` absent;
      - **one file with a long removed line followed by a long added line: both flags set (G1-1)**;
      - one file with a long added line followed by a long removed line: both flags set;
      - a deleted file keeps `textLineCut`;
      - an added line padded past 400 only with spaces, tabs or carriage returns sets no flag.
    - `packages/core/test/check-vendored-exempt.test.ts` drives `check()` in mode `block`. It covers:
      - **G1-1 end to end:** `src/a.ts` with a removed 594-character line, then an added 600-character line, in one
        hunk with no `.gitattributes`. `TEST_INTEGRITY_TEXT_TRUNCATED` is an `error` naming `src/a.ts`, and the
        verdict is `fail`.
      - **G1-3:** a binary modified test file `vendor/x.test.ts` under a merge-base `vendor/** linguist-vendored`
        gives no `TEST_INTEGRITY_INDEX_UNAVAILABLE` naming it, and the info message names it. Without the
        `.gitattributes` text, the same diff still raises that error (no regression).
      - **G1-4:** seven changed vendored source files are all named in one `TEST_INTEGRITY_VENDORED_SKIPPED` message,
        and its text holds no "more".
      - mode `off` gives no `TEST_INTEGRITY_VENDORED_SKIPPED` message.
    - `packages/node-io/test/gather-gitattributes.test.ts` drives `gatherSources` with the `fakeConfigGit` pattern
      (`packages/cli/test/config-git-fake.ts`, imported). It covers merge-base text that is returned, absent (no
      field), unreadable (no field, one log line), mode `off` (no read) and a compare-API diff (no read).
11. **Fixtures** under `fixtures/vendored-marker/`, as `.txt` files with no line over 400 characters:
    - `forms.txt`: each pattern form and marker state;
    - `poisoned.txt`: an uninterpretable unsetting line;
    - `this-repo.txt`: a copy of this repository's `.gitattributes`, asserting `packages/action/dist/index.js` is
      vendored;
    - `binary-test.diff.txt`: a unified diff in which git shows `vendor/x.test.ts` as binary (`Binary files … differ`).
    - Long diff lines are built at run time with `repeat()`.
12. **Docs.** Every added or changed line is 400 characters or fewer (SPEC Constraints). An existing line over 400
    characters that this step must change is rewrapped into lines of 400 characters or fewer, never extended. The
    three passages the locked docs tests read keep every phrase those tests require, and hold neither
    ".gitattributes" nor anything matching `/exclud/i` (Approach 4).
    - `docs/output.md`:
      - Add a `TEST_INTEGRITY_VENDORED_SKIPPED` row (`info`).
      - Rewrite the `TEST_INTEGRITY_TEXT_TRUNCATED` row to 400 characters or fewer. The cut counts only a long line
        on the added side. Point to `checks/test-integrity.md` for detail.
      - The row must keep "more than 5000 changed lines", "a changed line longer than 400 characters", "error in
        mode `block` for every file it names", "generated file", "accept label" and "mode `warn`".
      - A draft of 380 characters that fits:
        `` | `TEST_INTEGRITY_TEXT_TRUNCATED` | A file a test-integrity signal reads has more than 5000 changed lines, or a changed line longer than 400 characters on the added side, so a finding past the cut is not seen (`warn`; an error in mode `block` for every file it names; a cut generated file gets past `block` with the accept label or mode `warn`; [more](checks/test-integrity.md)) | ``
    - `docs/checks/test-integrity.md`:
      - In the paragraph that holds "5000 changed lines", rewrap line 84 (533 characters today) so that the long-line
        cut reads as an **added** line longer than 400 characters. Add the removed-side rule, and the detail that
        leaves the output.md row: accept label Action only, CLI exit 1, not in mode `off`, the whitespace rule.
      - Scope line 88's "A cut generated file gets past `block` …" to a generated file a signal reads. Add a plain-text
        pointer saying that the next paragraph names the files no signal reads.
      - Add a new paragraph right after it, without the phrase "5000 changed lines", on the vendored exemption. It
        covers the merge-base root `.gitattributes`, `linguist-vendored` set or `=true`, the five pattern forms, the
        rename rule, the info message (which names every skipped file), and the fact that `linguist-generated`
        grants nothing.
    - `docs/LIMITS.md`:
      - In §8, inside `- **The diff.**`, rewrap line 2166 (over 400 characters today). Scope "A cut generated file
        (a generated source file or workflow) therefore fails `block` …" to a generated file a signal reads. Add a
        plain-text pointer to the `Vendored files.` item below.
      - Rewrap lines 2167 to 2169 so that the long-line cut is an added line. Add that a long line only on the
        removed side does not count for the line cut and can still hide a removed assertion from a signal.
      - Keep "400 characters", "a space, a tab or a carriage return", "`TEST_INTEGRITY_TEXT_TRUNCATED`", "minified or
        generated line", "error in mode `block` for every file it names", "generated file", "accept label" and
        "mode `warn`" in the item.
      - Add a new `- **Vendored files.**` item right after it on what is still not seen. A vendored file is read by
        no signal. Nested `.gitattributes`, `.git/info/attributes` and global attribute files are not read. Pattern
        forms beyond the five grant nothing. A compare-API diff has no exemption.
    - `docs/THREAT-MODEL.md`:
      - Add a surface row `A10` (merge-base `.gitattributes`, parsed as untrusted text, fail-closed, linear, no
        regular expression from file text) of 400 characters or fewer. A1 to A9 exist today and A10 is free.
      - Add residual 46 as wrapped prose (45 is the last today). A pull request cannot exempt its own file, but a
        repository can exempt a path it controls on `main`, including a workflow, a `package.json` or the pharn-ci
        config. Review of `.gitattributes` changes on `main` is the backstop.
      - Keep G1 true: `packages/action/dist/**` stays `linguist-generated=false`.
    - `CHANGELOG.md`: one line under **Unreleased** (`### Changed`), 400 characters or fewer.
13. Run `pnpm build`, `pnpm lint` and `pnpm test`. Commit the rebuilt `packages/action/dist/index.js`. Before
    committing, check that no file this change touches outside `packages/action/dist` gains a line over 400
    characters.

## Files

- `packages/core/src/diff/unified.ts` — add `DiffFile.textAddedLineCut`, set by its own statement for an added kept line cut at 400 characters, independent of `lineCut`
- `packages/core/src/signals/signalFiles.ts` — the cut lists read `textAddedLineCut` instead of `textLineCut`
- `packages/core/src/gitattributes.ts` — new: parse the root `.gitattributes` for `linguist-vendored` and match a path (five forms, fail closed)
- `packages/core/src/signals/vendoredFiles.ts` — new: split the parsed diff into the signals' diff and the exempted paths (rename rule, skipped list, config path and repo root)
- `packages/core/src/check.ts` — `CheckInput.baseGitattributes`; the signals, `binaryTouchedTestFiles` and the cut lists read `signalDiff`; pass the skipped paths to the report
- `packages/core/src/report.ts` — `TEST_INTEGRITY_VENDORED_SKIPPED` code, `BuildReportInput.vendoredSkippedFiles`, an uncapped path-list helper and the info message
- `packages/core/src/fix/table.ts` — fix entry (kind `none`) for `TEST_INTEGRITY_VENDORED_SKIPPED`
- `packages/core/test/ac-fix-hints-mapping.test.ts` — add `TEST_INTEGRITY_VENDORED_SKIPPED` to the `OPERATIONAL` list
- `packages/core/test/gitattributes-vendored.test.ts` — new: parser, matcher and split tests over fixtures
- `packages/core/test/diff-added-line-cut.test.ts` — new: `textAddedLineCut` beside `textLineCut`, both line orders in one file
- `packages/core/test/check-vendored-exempt.test.ts` — new: `check()` cases for a removed then added long line, a binary vendored test file, seven named skipped files and mode `off`
- `packages/node-io/src/gatherSources.ts` — read `.gitattributes` at the merge base into `GatheredSources.baseGitattributes`
- `packages/node-io/test/gather-gitattributes.test.ts` — new: when the merge-base `.gitattributes` is read and what is returned
- `fixtures/vendored-marker/forms.txt` — new: one line per pattern form and marker state
- `fixtures/vendored-marker/poisoned.txt` — new: a vendored directory followed by an uninterpretable unsetting line
- `fixtures/vendored-marker/this-repo.txt` — new: a copy of this repository's `.gitattributes`
- `fixtures/vendored-marker/binary-test.diff.txt` — new: a diff in which `vendor/x.test.ts` is binary
- `docs/output.md` — new `TEST_INTEGRITY_VENDORED_SKIPPED` row; `TEST_INTEGRITY_TEXT_TRUNCATED` row rewritten to 400 characters or fewer
- `docs/checks/test-integrity.md` — the added-side rule, the generated-file sentence scoped to files a signal reads, and a new paragraph on the vendored exemption
- `docs/LIMITS.md` — §8 `The diff.` rewrapped and scoped, the removed-side sentence, and a new `Vendored files.` item on what is still not seen
- `docs/THREAT-MODEL.md` — surface row A10 and residual 46 for the merge-base `.gitattributes` read
- `CHANGELOG.md` — one line under Unreleased
- `packages/action/dist/index.js` — rebuilt bundle (AGENTS.md rule 7)

### Explicitly not touched

- `packages/core/test/ac-cut-blocks-all-files-docs.test.ts` — CORE-407's locked docs test; every assertion stays true (Approach 4, G1-2)
- `packages/core/test/ac-long-line-cut-docs.test.ts` — CORE-406's locked docs test; its phrases are kept
- `packages/core/test/ac-long-line-cut.test.ts` — CORE-406's AC tests; all of them add the long line, so the removed-side rule leaves them green
- `packages/core/test/diff-long-line-cut.test.ts` — pins `textLineCut` on either side, which stays as it is
- `.gitattributes` — the SPEC keeps it as it is; its merge-base copy already marks `packages/action/dist/**` vendored and `linguist-generated=false`
- `schema/report.v2.json` — the message `code` is a free string documented in `docs/output.md`; no field changes
- `packages/cli/src/main.ts` — already spreads `...gathered` into `CheckInput`
- `packages/action/src/run.ts` — already spreads `...gathered` into `CheckInput`
- `packages/core/src/signals/ti01.ts` — keeps reading `textLineCut` (either side) for a deleted test file
- `packages/core/src/signals/testPairs.ts` — `binaryTouchedTestFiles` is reused; only its argument in `check.ts` changes
- `packages/core/src/acceptLabel.ts` — the accept label and mode `warn` keep their effect on the cut error
- `packages/core/src/injection/scan.ts` — `INJECTION_TEXT_TRUNCATED` and the injection scan are out of scope
- `packages/node-io/src/configFile.ts` — `readConfigFileAt` is reused as it is
- `packages/action/dist/typescript.js` — sha256-pinned; unchanged by this build

## Acceptance mapping

- **AC-1** (vendored dist, 600-character added line, mode `block`): `splitVendoredFiles` drops
  `packages/action/dist/index.js` from `signalDiff`, so `textCutSignalFiles` does not name it. The report carries the
  `TEST_INTEGRITY_VENDORED_SKIPPED` `info` message naming the file, `.gitattributes` and `linguist-vendored`. With no
  error, the verdict is not `fail`.
- **AC-2** (more than 5000 added lines in the vendored dist): `textTruncated` is set on the entry, but the entry is
  not in `signalDiff`, so no cut message names it. The verdict is not `fail`.
- **AC-3** (CLI over a real repository): in run 1 the merge base holds `gen/** linguist-vendored`. `gatherSources`
  reads it, the file is exempt and the exit is 0. In run 2 the `.gitattributes` exists only at `HEAD`, so
  `readConfigFileAt` returns `absent` at the merge base. There is no exemption, `TEST_INTEGRITY_TEXT_TRUNCATED` is an
  `error` naming `gen/bundle.js`, and the exit is 1.
- **AC-4** (pattern forms and states): the `.gitattributes` reader decides each file.
  - `src/a.js` (exact), `lib/**`, `**/c.js` and `*.min.js` are vendored.
  - `e.js` (`=false`, other), `f.js` (unset) and `g.js` (unspecified) are not.
  - `[gh].js` is uninterpretable and `set`, so it grants nothing and `h.js` is named.
  - `i.js` names only `linguist-generated`, so its line is ignored.
- **AC-5** (`c8 ignore` in the vendored dist): TI13 reads `signalDiff`, which does not hold the file, so no finding
  has that path.
- **AC-6** (with or without a merge-base `.gitattributes`): with the text, the file is exempt, as in AC-1. Without it,
  `baseGitattributes` is absent and `signalDiff === parsedDiff`. The `error` names the file, there is no `info`
  message and the verdict is `fail`.
- **AC-7** (removed 594-character line versus added 600-character line in `report.ts`): the removed line sets only
  `textLineCut`, so there is no cut message. The added line sets `textAddedLineCut`, so the `error` names the file and
  the verdict is `fail`. The build's `check-vendored-exempt.test.ts` also covers both lines in one file (G1-1).
- **AC-8** (`lib/**` alone, then followed by `lib/[x].js -linguist-vendored`): alone, `lib/b.js` is exempt. The second
  line is uninterpretable and unsets the marker, so no path is exempt and the `error` names `lib/b.js`.
- **AC-9** (a rename from `src/util.js` into the vendored dist): the old path is not vendored, so the renamed entry
  stays in `signalDiff` and is named. `index.js` is exempt.

## Risks & open questions

- **G1-2 decision, for the human who reviews the pull request.** The plan keeps CORE-406's and CORE-407's locked docs
  tests unedited (AGENTS.md rule 4). The three passages they read stay silent on the exemption, scoped to files a
  signal reads, and point by plain text to the new LIMITS item and test-integrity.md paragraph.
  - The alternative was to replace the test's ".gitattributes" ban with a stricter assertion (for example, that a
    passage naming `.gitattributes` also says "merge base"), with the reason given in the pull request.
  - That remains open to the human. The PR description names this decision so that a reviewer can choose it.
- **The info message has no cap (G1-4).** A pull request that changes thousands of vendored files that a signal
  would read (for example, a vendored `node_modules`-like tree of JS files) gets a message that names all of them.
  - The markdown renderer prints message text in full, and a GitHub comment body is limited to 65,536 characters.
  - No other message is uncapped today (`pathList`, `MAX_NAMED_PATHS = 5`).
  - The SPEC's "each" is followed here. If the human prefers a cap, that is a SPEC change.
- **Rewrapped docs lines.** LIMITS line 2166 and test-integrity.md line 84 are over 400 characters today and are
  replaced by shorter lines. That removes long lines and adds none. Markdown files are not files a test-integrity
  signal reads, so the dogfood cut does not judge them either way.
- **400-character constraint on the docs.**
  - `docs/THREAT-MODEL.md` table rows (A1, G1) and some lines of `docs/output.md`, `docs/checks/test-integrity.md` and
    `docs/LIMITS.md` already run past 400 characters. Editing one of them creates a long added line unless it is
    rewrapped.
  - The `TEST_INTEGRITY_TEXT_TRUNCATED` row is rewritten to 400 characters or fewer. A reviewer should check that no
    detail is lost: everything that leaves the row moves into `docs/checks/test-integrity.md`.
- **The exemption also reaches TI10, TI11 and TI14.** A path that `main` marks vendored (a workflow, a `package.json`,
  the pharn-ci config) is read by no signal at all. This is what the SPEC asks ("not read by any test-integrity
  signal"), and it can only be reached through a change already on the base branch. THREAT-MODEL residual 46 names it.
- **Tests-exercise check unchanged.** `TESTS_NOT_EXERCISING_CHANGES` keeps reading `parsedDiff`, so a changed vendored
  source file can still be listed there (a warning, never an error). The SPEC exempts only the cut and the signals.
- **Git fakes.** Tests whose fake `gitBatch` answers only expected requests now see one more set of `cat-file`
  requests, for `.gitattributes` at the merge base.
  - Every fake checked in round 1 (`config-git-fake.ts`, `required-deps.ts`) answers unknown requests as missing,
    which gives `absent` and no change.
  - If a test asserts the exact git calls, the build reports it and does not weaken it.
- **The dogfood `ci` step** runs the head bundle (`uses: ./`). The shipping pull request's rebuilt
  `packages/action/dist/index.js` is exempt because the merge base already marks it vendored (SPEC Assumptions, and
  `.gitattributes` at `HEAD` read this run). Every other file the pull request touches must gain no line over 400
  characters.
- **Numbering races.** A10 and residual 46 are free at `ca630be6`. A parallel N1 pull request that lands first may
  take them, and the build renumbers if so.
