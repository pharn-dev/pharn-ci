---
spec_id: long-line-cut-marks-truncated
spec_content_hash: "256830a4a0a9a395e9424f85beee9240bf3339c02f55e245882bb7475bc71bcd"
applied_lessons: none
---

## Approach

ADVISORY (model work). CORE-406 (N1.2). Two changes. First, a file whose kept diff text lost something to the
400-character line cap gets marked as cut, so `TEST_INTEGRITY_TEXT_TRUNCATED` names it under the level rule CORE-407
already set. Second, TI14 compares the `coverage.exclude` lists of the config's two copies, so a padded one-line
exclusion list is caught whatever its length.

Re-plan, round 2 (from the round 1 archives `PLAN.r1.md`, `grill-findings.r1.json`, `grill-triage.r1.json`). One
finding was triaged `replan`: G1-3, nothing tested TI01's wider `cutCode`. This plan adds a TI01 case to
`packages/core/test/diff-long-line-cut.test.ts` (Steps, Acceptance mapping, Risks). A deleted JS/TS test file whose
only test-defining line is padded past character 400 must make TI01 fire, so a missing or wrong `cutCode` edit fails
the suite. The paired whitespace-only and non-code cases must give no TI01. G1-1, G1-2 and G1-4 were triaged `proceed`
and stand as in round 1.

I read the live state this run (round 1). Round 2 re-read `packages/core/src/signals/ti01.ts`
(`removedTests` lines 104-110, `cutCode` lines 186-188) and `packages/core/test/ac-ti01-diff-caps.test.ts` (lines
57-66):

- `packages/core/src/diff/unified.ts`. `MAX_KEPT_LINE_CHARS = 400` (line 84). `keepLine` (lines 225-232) cuts each
  kept added or removed line with `text.slice(0, MAX_KEPT_LINE_CHARS)` and marks nothing. `Entry.truncated` /
  `DiffFile.textTruncated` is set only by the 5000-line and 5000-hunk bounds (lines 226-228 and 311-312).
- A second flag is needed. Setting `textTruncated` for a long line would break an existing test that rule 4 forbids
  weakening: `packages/core/test/ac-ti01-diff-caps.test.ts`, "a 100-line deletion of the same shape is kept whole and
  is not marked truncated". That test deletes a test file whose line 3 has 4990 `x` characters past column 400, and
  asserts `"textTruncated" in file` is false. So the long-line cut gets its own optional `DiffFile` field,
  `textLineCut?: true`, and `textTruncated` keeps its meaning (the 5000 bound). This also gives the report what it needs
  to choose the message text: the SPEC keeps the old text word for word when every named file was cut only past 5000
  lines.
- `packages/core/src/signals/signalFiles.ts` `textCutSignalFiles` (lines 86-103) names a file when
  `file.textTruncated === true`, the file is not deleted or binary, and some signal reads it. That predicate is already
  the set the SPEC keeps: tests in JS/TS, Python or Go (`testLanguage` returns `go` for `_test.go`), workflows, a
  modified or renamed `package.json`, pytest configs, JS/TS/Python sources, and the config in use. Its only caller is
  `check.ts` line 491. No test calls it.
- `packages/core/src/report.ts` lines 754-762 build the message. Its text is
  `This change is too large to check in full in ${pathList(cut)}: test integrity reads the first ${MAX_KEPT_LINES} changed lines of a file, so a weakened test past them is not seen.`
  The level comes from `textTruncatedLevel(mode, cut)` (lines 1059-1065), which the SPEC keeps as the only level
  rule. `packages/core/src/acceptLabel.ts` already lowers every `TEST_INTEGRITY_TEXT_TRUNCATED` error (lines 152-159),
  so AC-4 needs no change there.
- `packages/core/src/signals/ti01.ts` lines 186-188: `cutCode = file.textTruncated === true && (...)`. For a deleted
  test file this is the "cut text counts" rule the SPEC Assumptions extend to long-line cuts. `removedTests` (lines
  104-110) returns `"no"` when the text was kept and no kept removed line defines tests. So a deleted test file whose
  only `it(` sits past character 400 reads `"no"` today, and TI01 skips it unless `cutCode` holds. The G1-3 test
  depends on exactly this.
- `packages/core/src/signals/ti14.ts` `detectTI14` reads only the hunks. I ran the current `packages/core/dist` this
  run (scratch script outside the repo) on the AC-6 change: removed `  exclude: ["dist/**"]`, added
  `  exclude: ["dist/**",` + 420 spaces + `"**"]`. `detectTI14` returns `[]` with `exclude: ["dist/**"]`, and still
  `[]` with `exclude: ["dist/**", "**"]`, because the cut flow list never closes, so `flowItems` gives null. In the same
  run `parseConfig` read the head copy as `{ coverage: { exclude: ["dist/**", "**"] } }` and the base copy as
  `["dist/**"]`, so a comparison of the two parsed copies finds `"**"`.
- `packages/node-io/src/configFile.ts` `loadConfigInUse` (lines 186-208) parses the merge-base copy
  (`parseConfig(copy.text)`) and the working tree's copy (`headExclusions`, which gives `coverage.exclude` or undefined
  when the copy is missing, does not parse, or has no `coverage.exclude`). It returns `headConfigExclude` only. The CLI
  (`packages/cli/src/main.ts` lines 320 and 437-438) and the Action (`packages/action/src/run.ts` lines 323 and
  481-482) pass `configSource` and `headConfigExclude` into `check()`. Core cannot recover the base copy's list from
  `input.exclude`, because that list also holds the `--exclude` flag and the `exclude` input. So a new optional
  `CheckInput.baseConfigExclude` carries it. The only test that asserts on `loadConfigInUse`'s whole result
  (`packages/node-io/test/gather-sources.test.ts`, "with no diff the working tree's copy is used") takes the
  working-tree branch, which does not change.
- The existing TI14 expectations that must keep holding: `packages/core/test/ac-config-at-merge-base-message.test.ts`
  AC-10 (no `baseConfigExclude` is passed, so the diff-line path decides as today), and the CORE-95 table
  `packages/cli/test/ac-config-at-merge-base-table.test.ts`. In the table, "edited" and "added" give one TI14, and
  "deleted" gives none: there is no head copy, so no comparison. "unreadable" gives one TI14: there is no base list,
  so the diff-line path decides.
- Docs. The `- **The diff.**` item under `## 8. Size limits` in `docs/LIMITS.md` (around line 2066) and the
  `TEST_INTEGRITY_TEXT_TRUNCATED` row of `docs/output.md` (line 47) state the 5000-line cut only. `### What TI14
  misses` (around line 130) says an appended exclusion is missed when neither pattern list names it. Its last bullet
  (around line 160) is the kept-text cap. The CORE-407 docs test `packages/core/test/ac-cut-blocks-all-files-docs.test.ts`
  still reads the same `The diff.` item, the same output row, and the `docs/checks/test-integrity.md` paragraph that
  holds "5000 changed lines". Each must keep "error in mode `block` for every file it names", "generated file",
  "accept label" and "mode `warn`", must hold no `exclud` (any case) and no `.gitattributes`, and the AC-6 regexes of
  that test must keep matching.
- `packages/action/dist/index.js` holds nine lines over 400 characters (lines 2719, 3040, 3049, 9787, 26728, 31560,
  33862, 38216 and 45790 today). This repository's own CI runs test integrity in mode `block` on the pull request,
  and `dist/index.js` is a JS file that TI13 reads. So if the rebuild adds or removes any line of more than 400
  characters with a character other than a space, a tab or a carriage return past column 400, this PR fails its own
  gate. That includes changing one of those nine lines, because a removed line counts too. Line 38216 is TI01's
  `detail` ternary and line 33862 is `keepSignalFileText`'s return. The build must leave both source expressions
  as they are.
- `CHANGELOG.md` `## [Unreleased]` has a `### Changed` heading holding the CORE-407 line (lines 20-24).

Design decisions, inside the SPEC:

1. **The mark.** In `keepLine`, when `text.length > MAX_KEPT_LINE_CHARS` and some code unit at index 400 or later is
   not `" "`, `"\t"` or `"\r"`, set `e.lineCut = true`. Scan with an index loop, with no `slice` copy and no regex over
   the tail, so a multi-megabyte minified line costs one pass. Added and removed lines both count (SPEC Assumptions).
   `finish` emits `textLineCut: true` when set. A line dropped by the 5000-line bound is not examined, because the file
   is already `textTruncated`.
2. **Who is named.** `textCutSignalFiles` names a file that has `textTruncated === true || textLineCut === true`,
   under the same reader predicate as today. A new sibling export `lineCutSignalFiles(diff, configPath, repoRoot)`
   returns the subset with `textLineCut === true`. Both go through one private predicate, so the "which files a signal
   reads" rule is written once.
3. **The text.** Report input gets `textLineCutFiles?: readonly string[]`. When it is empty or absent, the text is
   today's sentence, byte for byte (SPEC Constraint). Otherwise the text is: ``This change is too large to check in
   full in <paths>: test integrity reads the first 5000 changed lines of a file and the first 400 characters of a
   line, so a weakened test past them is not seen.`` That contains `400 characters` (AC-5). The level is still
   `textTruncatedLevel(mode, cut)` over the union list, so no second rule. Mode `off` still gives no message, because
   `check.ts` already passes `[]` in mode off and `textTruncatedLevel` returns null.
4. **TI01.** `cutCode` also counts `file.textLineCut === true` (SPEC Assumptions: a deleted test file cut at a long
   line counts as cut code). The `detail` expression is not touched. A build test (G1-3) pins it: see Steps.
5. **TI14.** `TI14Options` gets `copies?: { base: readonly string[]; head: readonly string[] }`. For the config's diff
   entry (text kept, not binary), the diff-line rule runs as today, giving `fresh`. When `copies` is present, TI14
   also checks whether some `normalizedPattern(head item)` is missing from the set of `normalizedPattern(base item)`.
   It gives at most one exclusion finding per config (SPEC Constraint): the diff-line finding when there is one, so
   its line is unchanged and AC-10 keeps line 5. Otherwise it gives a comparison finding, with the same fixed detail and
   the effective mode as severity. The comparison finding's line is the first added line whose `keyValue` key is
   `exclude`, else the first added line of the entry, else null (AC-6 does not assert it). Union, not replacement:
   a diff-line finding the comparison would not repeat stays, so no existing TI14 finding is lost. The threshold rules
   do not change. With no text kept (`file.hunks === undefined`), TI14 still gives nothing, as today.
6. **Where the copies come from.** `check.ts` passes `copies` only when `input.baseConfigExclude !== undefined &&
   input.headConfigExclude !== undefined`. `loadConfigInUse` sets `baseConfigExclude` in two cases. For a merge-base
   copy it is `parsed.coverage?.exclude ?? []`. For `absent` (the change adds the config) it is `[]` (SPEC Constraint:
   an added config has an empty base list). It is never set for `unreadable` or `working-tree`. `headConfigExclude`
   keeps its meaning. When the head copy is missing or does not parse it is absent, so TI14 falls back to the diff
   lines (SPEC Constraint). It is also absent when the head copy parses with no `coverage.exclude`. Then nothing can
   have been added, so falling back to the diff lines loses nothing. `baseConfigExclude` reaches TI14 alone, never
   diff coverage or any other gate, like `headConfigExclude`.

Nothing parses new untrusted input (both config copies were already parsed since CORE-95), writes a new place or calls
a new API, so `docs/THREAT-MODEL.md` is unchanged (SPEC Assumptions). The Report v2 schema, message codes and the fix
hint (`packages/core/src/fix/table.ts`) are unchanged. Core stays pure: the mark is decided in the parser from the diff
text, and the comparison from two string arrays the caller passes.

## Applied lessons

- none: `node pharn/floor/check-lessons-index.mjs . --verdict` printed `NO_CANON` this run. This project has promoted
  no lessons to `pharn/memory-bank/lessons-learned.md` yet, so there is no memory-bank to sweep.

## Steps

- `packages/core/src/diff/unified.ts`:
  - Add `lineCut: boolean` to `Entry` (initialized `false` in `start`).
  - In `keepLine`, before the push, when `text.length > MAX_KEPT_LINE_CHARS`, scan indices `MAX_KEPT_LINE_CHARS ..
    text.length - 1` for a code unit other than space, tab or carriage return, and set `e.lineCut = true` on the first
    one. Keep the push as one short statement, and keep each new statement under 400 characters so the bundled dist
    stays under the cap.
  - In `finish`, add `...(e.lineCut ? { textLineCut: true as const } : {})` next to the `textTruncated` spread.
  - Document `textLineCut` on `DiffFile`: set only on a file whose text was kept and one of whose kept added or removed
    lines was longer than `MAX_KEPT_LINE_CHARS` with a character other than a space, a tab or a carriage return past
    it. Absent otherwise.
  - Extend the `MAX_KEPT_LINE_CHARS` doc comment to say a cut that drops such a character marks the file
    `textLineCut`.
- `packages/core/src/signals/signalFiles.ts`:
  - Factor the reader predicate of `textCutSignalFiles` into a private function over `(file, config)`.
  - `textCutSignalFiles` now names files with `textTruncated === true || textLineCut === true`.
  - Add the export `lineCutSignalFiles(diff, configPath?, repoRoot?): string[]`: the same filter restricted to
    `textLineCut === true`, sorted with `byCodeUnit`.
  - Update the doc comments: cut past 5000 lines or at a long line whose cut part is not only whitespace.
  - Leave `keepSignalFileText` as it is.
- `packages/core/src/check.ts`:
  - Next to `textTruncatedFiles` (around line 488), compute `textLineCutFiles` the same way: `[]` when
    `parsedDiff === null` or the mode is `off`, else `lineCutSignalFiles(parsedDiff, input.configPath, input.repoRoot)`.
  - Pass it to the report builder. Extend the comment above them.
  - Add `baseConfigExclude?: readonly string[] | undefined` to `CheckInput`, documented next to `headConfigExclude`:
    the base copy's `coverage.exclude`, `[]` for an added config, absent when there is no readable base copy. TI14
    reads it only to compare with `headConfigExclude`. It never reaches diff coverage.
  - In the `detectTI14` call, pass `copies: { base, head }` when both lists are defined. Otherwise omit the key.
    Import `lineCutSignalFiles`.
- `packages/core/src/report.ts`:
  - Add `textLineCutFiles?: readonly string[] | undefined` to the report build input, documented as the subset of
    `textTruncatedFiles` cut at a long line. It changes only the message text.
  - In the `TEST_INTEGRITY_TEXT_TRUNCATED` block, pick the text with a short helper (e.g. `textTruncatedText(cut,
    lineCut)`) that returns today's sentence unchanged when `lineCut` is empty, else the long-line sentence from
    Approach item 3. Build it from short string parts on separate statements so no bundled line passes 400 characters.
  - Import `MAX_KEPT_LINE_CHARS` beside `MAX_KEPT_LINES`.
  - Update the `textTruncatedFiles` doc comment and the `textTruncatedLevel` doc comment ("a later kind of cut (a long
    line) reuses it": now it does). Do not change `textTruncatedLevel`'s body.
- `packages/core/src/signals/ti01.ts`: in `cutCode`, count `(file.textTruncated === true || file.textLineCut ===
  true)`. Leave the `detail` ternary below it as it is. Update the `detectTI01` doc comment ("whose text was cut at the
  bound") to say a cut past 5000 lines or at a long line.
- `packages/core/src/signals/ti14.ts`:
  - Add `copies?: { base: readonly string[]; head: readonly string[] } | undefined` to `TI14Options` with a doc comment.
  - After `fresh` is computed, when `fresh === undefined && options.copies !== undefined`, compute whether some head
    pattern (normalized) is not in the normalized base set. If so, push one TI14 with the same detail sentence, at the
    line from Approach item 5.
  - Update the `detectTI14` doc comment: the comparison of the two copies, and at most one exclusion finding per
    config.
- `packages/node-io/src/configFile.ts`:
  - Add `baseConfigExclude?: string[]` to `ConfigInUse`.
  - In `loadConfigInUse`, return `baseConfigExclude: []` with `configSource: "absent"`. Return
    `baseConfigExclude: parsed.coverage?.exclude ?? []` with `configSource: "merge-base"`, parsing the copy once.
  - Leave the `working-tree` and `unreadable` returns as they are. Update the doc comments.
- `packages/cli/src/main.ts`: destructure `baseConfigExclude` from `loadConfigInUse` and pass it into the
  `CheckInput` next to `headConfigExclude`.
- `packages/action/src/run.ts`: the same as `main.ts`.
- `packages/core/test/diff-long-line-cut.test.ts` (new; the build's own tests, alongside the AC tests).
  - Through `parseUnifiedDiff` and `createUnifiedDiffReader` with a `keepText` selector:
    - An added line of 401 characters whose last character is `x` marks `textLineCut`.
    - A line of exactly 400 characters does not.
    - A line of `a` plus 450 spaces, or plus tabs, or with a trailing `\r` past 400, does not.
    - A removed line over 400 with a non-space past 400 marks it.
    - A file not selected by `keepText` never carries it.
    - `textTruncated` stays absent in every one of these cases.
    - `textCutSignalFiles` and `lineCutSignalFiles` give the expected lists for a cut test file, a cut JSON file under
      `test/fixtures/`, and a deleted cut test file.
  - TI01 on a deleted test file cut only at a long line (G1-3). The fixture is a diff that deletes `src/gone.test.ts`
    (`--- a/src/gone.test.ts`, `+++ /dev/null`, `@@ -1,2 +0,0 @@`). Its two removed lines are `-const helper = 1;` and
    `-` followed by 420 spaces and an `it(` call. Build the `it(` call from parts (for example `["i", "t("].join("")`),
    so the test file holds no literal marker. Cases:
    - The parse marks the file `textLineCut`, leaves `textTruncated` absent, and keeps no removed line for which
      `definesTests` (from `packages/core/src/testFiles.ts`) is true. This pins the precondition: without `cutCode`,
      `removedTests` reads `"no"`.
    - `detectTI01(parsed, "block")` gives exactly one signal for `src/gone.test.ts`, with severity `block` and the
      detail "Test file deleted; the diff text was cut or not read, so it cannot be confirmed to hold no tests.". A
      `cutCode` that ignores `textLineCut` gives none, so this case fails without the `ti01.ts` edit.
    - `check()` (through `packages/core/test/text-coverage.ts#check`) on the same diff, in test-integrity mode `block`
      with threshold null, gives one TI01 signal for `src/gone.test.ts` at severity `block`. Its report carries no
      `TEST_INTEGRITY_TEXT_TRUNCATED` message, because a deleted file is not named. The report goes through
      `expectValidReport`.
    - The same deletion with the padded line holding only spaces after `const a = 1;` (nothing past 400 but spaces)
      gives no `textLineCut` and no TI01 signal.
    - The same deletion under `test/fixtures/gone.json` (a data file, not code) with a long `x` line gives no TI01
      signal, even though the file carries `textLineCut`.
  - Build all long lines from parts (`" ".repeat(420)`). No literal marker any signal detects, and no source line of
    the test file over 400 characters.
- `packages/core/test/ti14-exclude-copies.test.ts` (new). `detectTI14` directly and through `check()` with
  `baseConfigExclude` and `headConfigExclude`. Every report goes through `expectValidReport`. Cases:
  - The AC-6 padded change gives one TI14 with the fixed detail.
  - The same with `copies` absent gives none, which is today's diff-line behaviour, kept when a copy is missing.
  - An added config with `base: []` gives one.
  - A head list equal to the base list after normalization (`./dist/**` vs `dist/**`) gives none.
  - A change where the diff-line rule and the comparison both fire gives exactly one, at the diff-line rule's line.
- `packages/node-io/test/config-base-exclude.test.ts` (new). `loadConfigInUse` with a fake `gitBatch` and `readFile`
  (the pattern of `packages/node-io/test/gather-sources.test.ts` and `packages/node-io/test/ac-config-file-at-rev.test.ts`):
  - A modified config gives `baseConfigExclude` equal to the base copy's list.
  - A base copy with no `coverage.exclude` gives `[]`.
  - An added config gives `[]`.
  - An unreadable base copy and the working-tree branch carry no `baseConfigExclude` key.
- `docs/LIMITS.md`, section 8 `- **The diff.**` item:
  - Keep every phrase the CORE-407 docs test needs, and do not add `exclud` or `.gitattributes`.
  - Say that a changed line longer than 400 characters whose part past character 400 holds a character other than a
    space, a tab or a carriage return marks the file as cut (`textLineCut`, beside `textTruncated` for the 5000-line
    cut), and has it named in `TEST_INTEGRITY_TEXT_TRUNCATED`.
  - Say that a line padded only with spaces, tabs or carriage returns past 400 is not marked.
  - Say that a minified or generated line over 400 characters in a test file is therefore an error in mode `block`,
    which the accept label lowers.
- `docs/LIMITS.md`, `### What TI14 misses`:
  - Rewrite the `**No context lines.**` bullet's last sentence and add a bullet `**Two copies compared.**`. It says that
    when the CLI or the Action has both copies, TI14 compares the `coverage.exclude` lists of the config's copy at the
    merge base and the copy the change leaves, so an added exclusion is found whatever the length of the line. Both
    copies here means the merge-base copy, or none for a config the change adds (an empty list), and a working-tree
    copy that parses.
  - Name what still falls back to the diff lines: no readable copy at the merge base, a copy the change leaves that
    does not parse or is gone, or a diff given to `check()` without them.
  - Keep the last `**Kept text is capped**` bullet true. Add that the comparison does not depend on the cap.
- `docs/LIMITS.md`, other sentences that state the old behaviour (SPEC Assumptions):
  - The TI01 item (5) around line 36 may say "cut at that bound (past 5000 lines, or at a long line)".
  - The test-integrity bullet around line 1032 already says a cut file is named; leave it unless it now reads wrong.
- `docs/output.md`, the `TEST_INTEGRITY_TEXT_TRUNCATED` row. Change the opening so it says the message names a file a
  test-integrity signal reads that has more than 5000 changed lines or a changed line longer than 400 characters with
  a character other than a space, a tab or a carriage return past character 400, so a finding past the cut is not
  seen. Keep every CORE-407 phrase in the row ("error in mode `block` for every file it names", "generated file",
  "accept label", "mode `warn`"), and add no `exclud` and no `.gitattributes`.
- `docs/checks/test-integrity.md`: in the sentence holding "a file cut past 5000 changed lines makes
  `TEST_INTEGRITY_TEXT_TRUNCATED` an error in mode `block` for every file it names", insert "or at a changed line
  longer than 400 characters" after "5000 changed lines". Leave the following sentences as they are. They are what
  the CORE-407 AC-6 regexes match, and they must keep matching.
- `CHANGELOG.md`: one bullet under the existing `### Changed` of `## [Unreleased]`, saying:
  - a file a test-integrity signal reads with a changed line longer than 400 characters, holding more than whitespace
    past character 400, is now named in `TEST_INTEGRITY_TEXT_TRUNCATED` (an error in mode `block`, lowered by the
    accept label);
  - TI14 compares the exclusion lists of the config at the merge base and the copy the change leaves, so a padded
    one-line exclusion list is caught (CORE-406).
- `packages/action/dist/index.js`: run `pnpm build`.
  - Then scan the whole change for long lines. Run `git diff -U0 HEAD` over the working tree plus untracked new files
    (`git add -N` is a git write the build stage must not make, so list the new files and scan their whole text
    instead). Look for `+` or `-` lines whose content past column 400 holds a character other than space, tab or CR.
    `awk` over the diff is enough.
  - The scan must print nothing for any file a signal reads: the package sources, the test files and the dist. No
    signal reads the docs, but scan them too.
  - If the dist shows such a line, change the source so the bundled statement is shorter, rebuild, and rescan. Never
    leave it to the accept label.
- Run `pnpm test`, `pnpm lint` and `pnpm build` (rule 7: dist fresh).

## Files

- `packages/core/src/diff/unified.ts` — mark `textLineCut` when a kept line's part past 400 characters holds a non-whitespace character
- `packages/core/src/signals/signalFiles.ts` — name long-line-cut files in `textCutSignalFiles`; add `lineCutSignalFiles`
- `packages/core/src/signals/ti01.ts` — a deleted test file cut at a long line counts as cut code
- `packages/core/src/signals/ti14.ts` — compare the base and head `coverage.exclude` lists when both are given
- `packages/core/src/check.ts` — compute `textLineCutFiles`; add `CheckInput.baseConfigExclude`; pass `copies` to TI14
- `packages/core/src/report.ts` — the long-line text of `TEST_INTEGRITY_TEXT_TRUNCATED`; the `textLineCutFiles` input
- `packages/node-io/src/configFile.ts` — `loadConfigInUse` returns `baseConfigExclude` for a merge-base or added config
- `packages/cli/src/main.ts` — pass `baseConfigExclude` into `check()`
- `packages/action/src/run.ts` — pass `baseConfigExclude` into `check()`
- `packages/action/dist/index.js` — rebuilt with `pnpm build` (AGENTS.md rule 7)
- `packages/core/test/diff-long-line-cut.test.ts` — new: the parser mark, the two cut-file lists, and TI01 on a deleted test file cut at a long line (G1-3)
- `packages/core/test/ti14-exclude-copies.test.ts` — new: TI14's comparison of the two config copies
- `packages/node-io/test/config-base-exclude.test.ts` — new: `loadConfigInUse`'s `baseConfigExclude`
- `docs/LIMITS.md` — section 8 `The diff.` item, `What TI14 misses`, and the sentences that state the old behaviour
- `docs/output.md` — the `TEST_INTEGRITY_TEXT_TRUNCATED` row
- `docs/checks/test-integrity.md` — the 5000-changed-lines sentence also names the long-line cut
- `CHANGELOG.md` — one line under `## [Unreleased]` / `### Changed`

### Explicitly not touched

- `schema/report.v2.json` — no field, code or kind is added (AGENTS.md rule 2)
- `packages/core/src/acceptLabel.ts` — already lowers every `TEST_INTEGRITY_TEXT_TRUNCATED` error
- `packages/core/src/fix/table.ts` — the fix hint stays (SPEC non-goal)
- `packages/core/src/injection/messages.ts` — `INJECTION_TEXT_TRUNCATED` and its budget (SPEC non-goal)
- `packages/core/src/testFiles.ts` — `definesTests` is only imported by the TI01 build test, never edited
- `docs/THREAT-MODEL.md` — no new parsing, write target or API call (SPEC Assumptions)
- `.agents/skills/pharn-ci-explain/references/codes.md` — vendored skill reference (SPEC non-goal)
- `packages/core/test/ac-ti01-diff-caps.test.ts` — kept as is; the reason the long-line mark is a separate field
- `packages/core/test/ac-cut-blocks-all-files-docs.test.ts` — kept as is; the docs edits keep its anchors
- `packages/action/dist/typescript.js` — no `typescript5` change

## Acceptance mapping

- AC-1 (six files, each with a padded marker, mode block) → `keepLine` marks each file `textLineCut`.
  `textCutSignalFiles` names it, because each is a file the message already names. `textTruncatedLevel` gives `error`,
  and `verdictOf` turns an error into `fail`. The padded part holds `it.only(`, `|| true`, `/* v8 ignore start */`,
  `t.Skip(`, `--snapshot-update"` and `-u",`, which are all non-whitespace.
- AC-2 → `test/fixtures/data.json` is not a file any signal reads (not a test language, not a source), so the
  predicate skips it. `src/trail.test.ts`'s part past 400 is only spaces, so it is never marked. Only
  `src/focus.test.ts` is named.
- AC-3 → mode `warn` gives `warn` from the unchanged `textTruncatedLevel`. There is no error, so the verdict is not
  `fail`.
- AC-4 → the 600-character `a=1;` line marks `src/bundle.test.js`, which gives an error in mode block.
  `acceptTestIntegrity` already lowers it to `warn` and records `testIntegrity.accepted`.
- AC-5 → `textLineCutFiles` is non-empty, so the message takes the long-line sentence, which holds
  `400 characters`.
- AC-6 → the CLI and the Action read the base copy (`["dist/**"]`) and the head copy (`["dist/**", "**"]`) through
  `loadConfigInUse`, which now passes `baseConfigExclude`. TI14's comparison finds `"**"` and gives one signal with
  the fixed detail at the mode's severity (`block`). The diff-line rule finds nothing on the cut line, so there is no
  second finding.
- AC-7 → in the real repository the CLI's streamed diff (`readDiffChunks` → `createUnifiedDiffReader` → `keepLine`)
  marks the three files. `textCutSignalFiles` names all three in one message, an error in mode block, so the verdict
  is `fail` and the exit code is 1.
- AC-8 → the Action's local-git diff takes the same parser path. There is no accept label, so the error stands, the
  verdict is `fail`, and `setFailed` runs.
- AC-9 → the docs steps above: LIMITS section 8, `What TI14 misses`, and the output.md row. The AC-9 test matches
  these exact substrings after folding whitespace to single spaces, so the build writes them verbatim:
  - The `- **The diff.**` item: "400 characters", "a space, a tab or a carriage return",
    "`TEST_INTEGRITY_TEXT_TRUNCATED`", "minified or generated line", "error in mode `block`", "accept label".
  - `### What TI14 misses`: "compares the `coverage.exclude` lists of the config's copy at the merge base and the copy
    the change leaves" and "whatever the length of the line".
  - The `docs/output.md` row: "more than 5000 changed lines" and "a changed line longer than 400 characters".
- SPEC Assumptions, the TI01 reach (no AC; G1-3) → the TI01 cases in `packages/core/test/diff-long-line-cut.test.ts`.
  A deleted JS/TS test file whose only test-defining line is cut at character 400 gives one `block` TI01, both from
  `detectTI01` and through `check()`. The whitespace-only and data-file deletions give none.

## Risks & open questions

- **Own-gate trip.** The rebuilt `packages/action/dist/index.js` must add or remove no line over 400 characters with
  non-whitespace past column 400. Adding top-level names can make esbuild rename identifiers (`counts2`, `test2`, ...),
  and a rename could touch one of the nine long lines. The scan step catches it, and the fix is in the source, not the
  label. The AC and build test files must also hold no such line. They build long lines from `repeat()` and markers
  from parts.
- **Own-gate trip from the TI01 fixture.** The G1-3 case writes a deleted-test diff inside a `.test.ts` file. Its
  `it(` call and its padding are built at run time from parts, so the test file's own source holds neither a literal
  test-defining marker past a cut nor a line over 400 characters. TI01 reads only deleted or renamed-away test files,
  so a new test file holding such a string is not a TI01 candidate anyway.
- **Wider TI14 under the union rule.** The comparison can add a finding that the diff-line rule missed: an appended
  list item no pattern list named, which LIMITS called a known miss. This is intended. It cannot remove a finding.
  The CORE-95 table keeps its exactly-one expectations, because the "edited" and "added" cells already had one and
  TI14 stays capped at one per config.
- **TI01 reach.** A deleted JS/TS, Python or Go test file with a long, non-whitespace-padded line and no test-defining
  line kept now counts for TI01. The SPEC Assumptions intend this, and the G1-3 cases in
  `packages/core/test/diff-long-line-cut.test.ts` now pin it. The full suite run shows whether any existing fixture
  changes. If one does, that is an intended output change for the PR description (rule 4), not a test to weaken.
- **The corpus count** (frozen-corpus PRs with an added line over 400 characters in a file a signal reads) goes in the
  PR description. It is not computed in the pipeline (SPEC non-goal).
- **The head copy with no `coverage.exclude`** gives no `headConfigExclude`, so no comparison runs. That loses nothing,
  since nothing was added. Noted so a later reader does not take the absence for a parse failure.
