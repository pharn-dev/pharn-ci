---
spec_id: vendored-marker-exempts-truncation
spec_content_hash: 809ab70c8b3fde3ab43ccfc257832a6149100b0514c4d56c0538a746afae46a4
applied_lessons: none
---

## Approach

ADVISORY: model work. Nothing below is a guarantee; the floor checks at grill, build, regress and verify judge it.

The SPEC asks for two separate changes to how `TEST_INTEGRITY_TEXT_TRUNCATED` and the test-integrity signals see the
diff. Both are made in `packages/core`. The only new I/O is one read of the merge-base `.gitattributes`, done in
`packages/node-io` (AGENTS.md rule 1).

1. **The removed-side rule (AC-7).** The diff reader keeps `textLineCut` exactly as it is, because TI01 reads it for a
   deleted test file, which has removed lines only (`signals/ti01.ts` line 188, and the CORE-406 tests in
   `diff-long-line-cut.test.ts` that pin it). A new optional `DiffFile` flag, `textAddedLineCut`, is set only when an
   **added** kept line loses a character other than a space, a tab or a carriage return to the 400-character cap.
   `textCutSignalFiles` then reads `textTruncated || textAddedLineCut` and `lineCutSignalFiles` reads
   `textAddedLineCut`. The 5000-line cap (`textTruncated`) still counts added plus removed lines. A long removed line
   is still cut at 400 characters in `hunks`; `docs/LIMITS.md` says so.

2. **The vendored exemption (AC-1, AC-2, AC-4 to AC-6, AC-8, AC-9).**
   - A new pure module, `packages/core/src/gitattributes.ts`, parses the root `.gitattributes` text into rules for
     `linguist-vendored` and answers whether a repo path is vendored. It only accepts the five pattern forms the SPEC
     names, it fails closed and it builds no regular expression from file text.
   - A new module, `packages/core/src/signals/vendoredFiles.ts`, applies the rename rule to each `DiffFile` and
     splits the parsed diff in two: the entries the signals read, and the vendored entries that were removed. A
     renamed entry is exempt only when both paths are vendored. An added or modified entry is judged by `path`, a
     deleted entry by `oldPath`.
   - `check()` gets a new optional input, `CheckInput.baseGitattributes?: string | undefined`: the text of the root
     `.gitattributes` at the merge base. Absent means that copy was not read, is not there or could not be read, and
     then no file is exempt. Right after it parses the diff, `check()` derives `signalDiff`. With no
     `baseGitattributes`, or in mode `off`, `signalDiff` is the same array as `parsedDiff`, so every existing input
     gives the same report as before. Every test-integrity signal and the cut lists read `signalDiff`: the touched
     and deleted test-file indexing, `matchTests`, TI01 to TI17, the comparison, TI03's line and pair passes,
     `textCutSignalFiles` and `lineCutSignalFiles`. Diff coverage, the gate inputs (`CONFIG_CHANGED_IN_DIFF`,
     `TEST_FILES_DELETED`), the prompt-injection scan, dependency safety, the policy rules and the tests-exercise
     check keep reading `parsedDiff`, which they do today. The SPEC scopes the exemption to the cut and the signals.
   - A new info message, `TEST_INTEGRITY_VENDORED_SKIPPED`, names every exempted entry that a signal selects by name.
     That is the entries `keepSignalFileText` keeps, plus snapshot files by either path (TI08 counts them by name).
     Its text names the files (`pathList`, at most `MAX_NAMED_PATHS`), `.gitattributes` and `linguist-vendored`, and
     says the marker was read from the merge-base copy. It is not emitted in mode `off`.
   - **Why a new code** (the SPEC prefers none and leaves the choice to the plan): no existing code fits.
     - Reusing `TEST_INTEGRITY_TEXT_TRUNCATED` at `info` contradicts AC-1, which wants no such message naming the
       file.
     - `TEST_INTEGRITY_INDEX_UNAVAILABLE` is a per-file error that the accept label lifts (`isLiftableUnreadableError`),
       and consumers read it as "this test file could not be read".
     - `TEST_INTEGRITY_OFF` means that the whole check is off.
     - Adding a message code within v2 is allowed (AGENTS.md rule 2) once it is documented in the code table of
       `docs/output.md`. The schema's `code` is a free string, so `schema/report.v2.json` does not change.

3. **The merge-base read.** `gatherSources()` reads `.gitattributes` at the merge base with the existing
   `readConfigFileAt(deps, { revisions, path: ".gitattributes" })` and returns it as `GatheredSources.baseGitattributes`.
   That reader already does the right thing for this file: merge base only, never `HEAD` or the working tree, no
   symbolic links followed, a 1 MiB cap, UTF-8 only, never throws. It runs only when the mode is not `off` and the
   diff came from local git (`baseAndHeadUnread(options) === null`, a parsed diff and `revisions`). `absent` adds
   nothing. `unreadable` adds nothing and logs one line that names the reason and no file text. The CLI
   (`packages/cli/src/main.ts`) and the Action (`packages/action/src/run.ts`) both already spread `...gathered` into
   `CheckInput`, so neither source file changes. The Action's dist is rebuilt (AGENTS.md rule 7).
   - A compare-API diff, PR-number mode and an unresolvable merge base read nothing, so no file is exempt. That
     matches the SPEC: no merge-base copy, no exemption.
   - A `.gitattributes` that the pull request adds or edits is never read, so a pull request cannot exempt its own
     file (AC-3).

### The `.gitattributes` reader (`gitattributes.ts`)

**Parsing**, one pass over the text, linear in its length:

- Split on `\n`, drop a trailing `\r`, trim spaces and tabs at both ends. Skip blank lines and lines that start with
  `#`.
- Split the rest into tokens on runs of spaces and tabs. The first token is the pattern; the others are attributes.

**State of `linguist-vendored` on a line.** The last token that names `linguist-vendored` decides:

- `linguist-vendored` or `linguist-vendored=true` is `set`.
- `-linguist-vendored` is `unset`.
- `!linguist-vendored` is `unspecified`.
- `linguist-vendored=<any other value>` is `other`.
- A line with no such token is ignored, whatever its pattern.

**Pattern forms.** A pattern is interpretable only if it holds none of `?`, `[`, `\` or `"`, does not start with `!`
or `/`, does not end with `/` and has no empty segment. Then it must be one of the five forms:

| Pattern                           | Matches                                         |
| --------------------------------- | ----------------------------------------------- |
| `**/name` (no `*` or `/` in name) | a path whose basename is `name`                 |
| `dir/**` (no `*` in `dir`)        | a path that starts with `dir/` and goes on past it |
| `*.ext` (no `*` or `/` after `*`) | a path whose basename ends with `.ext`          |
| a bare name (no `/`, no `*`)      | a path whose basename is the name               |
| a path with `/` and no `*`        | exactly that path                               |

Anything else is uninterpretable. Matching is case-sensitive.

**Failing closed.** An uninterpretable line whose state is `set` grants nothing. One whose state is `unset`,
`unspecified` or `other` makes the reader exempt **no path at all** (AC-8: `lib/[x].js -linguist-vendored`). The
SPEC's Assumptions say such a line "leaves no path exempt". It also covers an `[attr]` macro line that unsets the
marker.

**Precedence**, as in git: for a path, the last interpretable line that matches it and names `linguist-vendored`
decides. The path is vendored only when that line's state is `set`.

**Cost.** Matching one path costs one pass over the rules. The text is at most 1 MiB (`readConfigFileAt`).

## Applied lessons

- none: `check-lessons-index.mjs --verdict` printed `NO_CANON`. This project has no promoted lessons in
  `pharn/memory-bank/lessons-learned.md` yet, so there was nothing to read or cite.

## Steps

1. **`packages/core/src/diff/unified.ts`**
   - Add the `textAddedLineCut?: true` field to `DiffFile`, documented beside `textLineCut`.
   - Add an `addedLineCut` flag to `Entry`. In `keepLine`, set it only for `kind === "added"`, with the same
     `hasInkFrom` test.
   - In `finish`, emit `textAddedLineCut: true` only when the flag is set.
   - Leave `textLineCut` as it is.
2. **`packages/core/src/signals/signalFiles.ts`**
   - `textCutSignalFiles` reads `textTruncated === true || textAddedLineCut === true`.
   - `lineCutSignalFiles` reads `textAddedLineCut === true`.
   - Update both doc comments to say that a long line on the removed side does not count.
3. **`packages/core/src/gitattributes.ts`** (new)
   - `parseVendoredAttributes(text: string): VendoredAttributes`.
   - `isVendoredPath(attributes: VendoredAttributes, path: string): boolean`.
   - Both follow the rules in the Approach. Linear parsing, no regular expression built from the text.
4. **`packages/core/src/signals/vendoredFiles.ts`** (new)
   - `splitVendoredFiles(diff: readonly DiffFile[], baseGitattributes: string | undefined)` returns
     `{ signalDiff: readonly DiffFile[]; skipped: string[] }`.
   - With no text, or with no entry exempt, `signalDiff` is the input array itself.
   - `skipped` is the sorted list of exempted paths that a signal selects by name: `keepSignalFileText` (with the
     config path and repo root) or `isSnapshotFile` on either path.
5. **`packages/core/src/check.ts`**
   - Add `baseGitattributes?: string | undefined` to `CheckInput`. Its doc comment says: read at the merge base by
     the adapters; never `HEAD`; absent means no exemption; read only for the test-integrity signals and the cut.
   - After `parsedDiff`, when `parsedDiff !== null` and the mode is not `off`, call `splitVendoredFiles`.
   - Replace `parsedDiff` with `signalDiff` in every test-integrity use listed in the Approach.
   - Pass `vendoredSkippedFiles` to `buildReport`.
6. **`packages/core/src/report.ts`**
   - Add `"TEST_INTEGRITY_VENDORED_SKIPPED"` to `MessageCode`, after `TEST_INTEGRITY_TEXT_TRUNCATED`.
   - Add `vendoredSkippedFiles?: readonly string[] | undefined` to `BuildReportInput`.
   - Unless the mode is `off`, push one `info` message after the `TEST_INTEGRITY_TEXT_TRUNCATED` block. Its text
     names the files with `pathList`, `.gitattributes` at the merge base and `linguist-vendored`, and says that no
     test-integrity signal reads them. Every source line stays under 400 characters.
7. **`packages/core/src/fix/table.ts`**
   - Add a `TEST_INTEGRITY_VENDORED_SKIPPED` entry of kind `none`. Its hint says to check the named files by hand
     if they are not generated or third-party code, and that the base branch's `.gitattributes` grants the
     exemption.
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
10. **Tests the build writes** (the AC tests are `/pharn-test`'s, in `AC-TESTS.md`):
    - `packages/core/test/gitattributes-vendored.test.ts` drives `parseVendoredAttributes` and `isVendoredPath`
      over fixtures. It covers every form and state, comments, CRLF, a quoted pattern, a leading `/`, a trailing
      `/`, `?`, an `[attr]` macro line, a poisoning line, last-match precedence, and a 1 MiB input finishing in
      linear time. It also covers `splitVendoredFiles` over a parsed diff: rename both ways, deleted, added, binary,
      the `skipped` predicate, and array identity with no text. It also checks `textAddedLineCut` beside an
      unchanged `textLineCut` for a deleted file.
    - `packages/node-io/test/gather-gitattributes.test.ts` drives `gatherSources` with the `fakeConfigGit` pattern
      (`packages/cli/test/config-git-fake.ts`, imported). It covers merge-base text that is returned, absent (no
      field), unreadable (no field, one log line), mode `off` (no read), and a compare-API diff (no read).
    - Every report these tests produce goes through `expectValidReport`.
11. **Fixtures** under `fixtures/vendored-marker/`, as `.txt` files of `.gitattributes` text with no line over 400
    characters: `forms.txt` (each pattern form and state), `poisoned.txt` (an uninterpretable unsetting line) and
    `this-repo.txt` (a copy of this repository's `.gitattributes`, asserting `packages/action/dist/index.js` is
    vendored). Long diff lines are built at run time with `repeat()`.
12. **Docs.** Every added or changed line stays at 400 characters or fewer (SPEC Constraints).
    - `docs/output.md`:
      - Add a `TEST_INTEGRITY_VENDORED_SKIPPED` row (`info`).
      - Rewrite the `TEST_INTEGRITY_TEXT_TRUNCATED` row to 400 characters or fewer, so the cut counts only a long
        line on the added side, and point to `checks/test-integrity.md` for detail. The row must keep the phrases
        the locked docs tests assert: "more than 5000 changed lines", "a changed line longer than 400 characters",
        "error in mode `block` for every file it names", "generated file", "accept label" and "mode `warn`".
        It must contain neither ".gitattributes" nor anything matching `/exclud/i`
        (`ac-cut-blocks-all-files-docs.test.ts`, `ac-long-line-cut-docs.test.ts`).
    - `docs/checks/test-integrity.md`:
      - Add the removed-side rule, and the detail moved out of the row (accept label Action only, CLI exit 1, not
        in mode `off`, the whitespace rule), to the paragraph that holds "5000 changed lines", on new wrapped
        lines. Do not edit its existing lines over 400 characters.
      - Add a new paragraph, without the phrase "5000 changed lines", on the vendored exemption: the merge-base
        root `.gitattributes`, `linguist-vendored` set or `=true`, the five pattern forms, the rename rule, the
        info message, and the fact that `linguist-generated` grants nothing.
    - `docs/LIMITS.md`:
      - In §8, inside `- **The diff.**`, add on new wrapped lines that a long line only on the removed side does
        not count for the line cut and can still hide a removed assertion from a signal. No `.gitattributes`, no
        "exclud".
      - Add a new `- **Vendored files.**` item right after it on what is still not seen: a vendored file is read by
        no signal; nested `.gitattributes`, `.git/info/attributes` and global attribute files are not read; pattern
        forms beyond the five grant nothing; a compare-API diff has no exemption.
    - `docs/THREAT-MODEL.md`:
      - Add a surface row `A10` (merge-base `.gitattributes`, parsed as untrusted text, fail-closed, linear, no
        regular expression from file text) of 400 characters or fewer.
      - Add residual 46 as wrapped prose: a pull request cannot exempt its own file, but a repository can exempt a
        path it controls on `main`, including a workflow, a `package.json` or the pharn-ci config. Review of
        `.gitattributes` changes on `main` is the backstop.
      - Keep G1 true: `packages/action/dist/**` stays `linguist-generated=false`.
    - `CHANGELOG.md`: one line under **Unreleased** (`### Changed`), 400 characters or fewer.
13. Run `pnpm build`, `pnpm lint` and `pnpm test`. Commit the rebuilt `packages/action/dist/index.js`.

## Files

- `packages/core/src/diff/unified.ts` — add `DiffFile.textAddedLineCut`, set only by an added kept line cut at 400 characters
- `packages/core/src/signals/signalFiles.ts` — the cut lists read `textAddedLineCut` instead of `textLineCut`
- `packages/core/src/gitattributes.ts` — new: parse the root `.gitattributes` for `linguist-vendored` and match a path (five forms, fail closed)
- `packages/core/src/signals/vendoredFiles.ts` — new: split the parsed diff into the signals' diff and the exempted paths (rename rule, skipped list)
- `packages/core/src/check.ts` — `CheckInput.baseGitattributes`; the signals and the cut lists read `signalDiff`; pass the skipped paths to the report
- `packages/core/src/report.ts` — `TEST_INTEGRITY_VENDORED_SKIPPED` code, `BuildReportInput.vendoredSkippedFiles` and the info message
- `packages/core/src/fix/table.ts` — fix entry (kind `none`) for `TEST_INTEGRITY_VENDORED_SKIPPED`
- `packages/core/test/ac-fix-hints-mapping.test.ts` — add `TEST_INTEGRITY_VENDORED_SKIPPED` to the `OPERATIONAL` list
- `packages/core/test/gitattributes-vendored.test.ts` — new: parser, matcher, split and `textAddedLineCut` tests over fixtures
- `packages/node-io/src/gatherSources.ts` — read `.gitattributes` at the merge base into `GatheredSources.baseGitattributes`
- `packages/node-io/test/gather-gitattributes.test.ts` — new: when the merge-base `.gitattributes` is read and what is returned
- `fixtures/vendored-marker/forms.txt` — new: one line per pattern form and marker state
- `fixtures/vendored-marker/poisoned.txt` — new: a vendored directory followed by an uninterpretable unsetting line
- `fixtures/vendored-marker/this-repo.txt` — new: a copy of this repository's `.gitattributes`
- `docs/output.md` — new `TEST_INTEGRITY_VENDORED_SKIPPED` row; `TEST_INTEGRITY_TEXT_TRUNCATED` row rewritten to 400 characters or fewer
- `docs/checks/test-integrity.md` — the removed-side rule and a new paragraph on the vendored exemption
- `docs/LIMITS.md` — §8 removed-side sentence and a new `Vendored files.` item on what is still not seen
- `docs/THREAT-MODEL.md` — surface row A10 and residual 46 for the merge-base `.gitattributes` read
- `CHANGELOG.md` — one line under Unreleased
- `packages/action/dist/index.js` — rebuilt bundle (AGENTS.md rule 7)

### Explicitly not touched

- `.gitattributes` — the SPEC keeps it as it is; its merge-base copy already marks `packages/action/dist/**` vendored and `linguist-generated=false`
- `schema/report.v2.json` — the message `code` is a free string documented in `docs/output.md`; no field changes
- `packages/cli/src/main.ts` — already spreads `...gathered` into `CheckInput`
- `packages/action/src/run.ts` — already spreads `...gathered` into `CheckInput`
- `packages/core/src/signals/ti01.ts` — keeps reading `textLineCut` (either side) for a deleted test file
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
- **AC-3** (CLI over a real repository): run 1's merge base holds `gen/** linguist-vendored`. `gatherSources` reads
  it, the file is exempt and the exit is 0. In run 2 the `.gitattributes` exists only at `HEAD`.
  `readConfigFileAt` returns `absent` at the merge base, so there is no exemption, and `TEST_INTEGRITY_TEXT_TRUNCATED`
  is an `error` naming `gen/bundle.js`. Exit 1.
- **AC-4** (pattern forms and states): the `.gitattributes` reader. `src/a.js` (exact), `lib/**`, `**/c.js` and
  `*.min.js` are vendored. `e.js` (`=false`, other), `f.js` (unset) and `g.js` (unspecified) are not. `[gh].js` is
  uninterpretable and `set`, so it grants nothing and `h.js` is named. `i.js` names only `linguist-generated`, so the
  line is ignored.
- **AC-5** (`c8 ignore` in the vendored dist): TI13 reads `signalDiff`, which does not hold the file, so no finding
  has that path.
- **AC-6** (with or without a merge-base `.gitattributes`): with the text, the file is exempt (as in AC-1). Without
  it, `baseGitattributes` is absent, so `signalDiff === parsedDiff`, the `error` names the file, there is no `info`
  message and the verdict is `fail`.
- **AC-7** (removed 594-character line versus added 600-character line in `report.ts`): the removed line sets only
  `textLineCut`, so no cut message. The added line sets `textAddedLineCut`, so the `error` names the file and the
  verdict is `fail`.
- **AC-8** (`lib/**` alone, then followed by `lib/[x].js -linguist-vendored`): alone, `lib/b.js` is exempt. The
  second line is uninterpretable and unsets the marker, so no path is exempt and the `error` names `lib/b.js`.
- **AC-9** (a rename from `src/util.js` into the vendored dist): the old path is not vendored, so the renamed entry
  stays in `signalDiff` and is named. `index.js` is exempt.

## Risks & open questions

- **Locked docs tests constrain the wording.**
  - `ac-cut-blocks-all-files-docs.test.ts` (CORE-407) bars ".gitattributes" and `/exclud/i` from three passages: the
    LIMITS §8 `The diff.` item, the output.md `TEST_INTEGRITY_TEXT_TRUNCATED` row, and the test-integrity.md
    paragraph(s) that hold "5000 changed lines".
  - The vendored exemption must therefore be documented outside those passages (Step 12). Those tests must not be
    edited (AGENTS.md rule 4).
  - `ac-long-line-cut-docs.test.ts` (CORE-406) requires the phrases listed in Step 12 in the same passages.
- **400-character constraint on the docs.**
  - `docs/THREAT-MODEL.md` table rows (A1, G1) and some lines of `docs/output.md`, `docs/checks/test-integrity.md`
    and `docs/LIMITS.md` already run past 400 characters. Editing one of them creates a long added line.
  - The plan adds new wrapped lines or short rows instead. The one exception is the `TEST_INTEGRITY_TEXT_TRUNCATED`
    row, which is rewritten to 400 characters or fewer, so a reviewer should check that no detail is lost:
    everything that leaves the row moves into `docs/checks/test-integrity.md`.
- **The exemption also reaches TI10, TI11 and TI14.** A path that `main` marks vendored (a workflow, a `package.json`,
  the pharn-ci config) is read by no signal at all. This is what the SPEC asks ("not read by any test-integrity
  signal"), and it can only be reached through a change already on the base branch. THREAT-MODEL residual 46 names
  it.
- **Tests-exercise check unchanged.** `TESTS_NOT_EXERCISING_CHANGES` keeps reading `parsedDiff`, so a changed
  vendored source file can still be listed there (a warning, never an error). The SPEC exempts only the cut and the
  signals.
- **Git fakes.** Tests whose fake `gitBatch` answers only expected requests now see one more set of `cat-file`
  requests, for `.gitattributes` at the merge base. Every fake checked (`config-git-fake.ts`, `required-deps.ts`)
  answers unknown requests as missing, which gives `absent` and no change. If a test asserts the exact git calls,
  the build reports it and does not weaken it.
- **The dogfood `ci` step** runs the head bundle (`uses: ./`). The shipping pull request's rebuilt
  `packages/action/dist/index.js` is exempt because the merge base already marks it vendored (SPEC Assumptions).
  Every other file the pull request touches must gain no line over 400 characters.
