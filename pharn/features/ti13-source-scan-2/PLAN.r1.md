---
spec_id: ti13-source-scan-2
spec_content_hash: 00e8e676e38850d614fc6648870a7d7271f3bc6029d39bc5e8f6ea995dea23fa
applied_lessons: none
---

## Approach

ADVISORY: model work, derived from the Approved SPEC (`pharn/ARCHITECTURE.md §6`, plan stage). First plan of this run
(`grill-round.mjs current` printed round 1, `replan_from: null`). Everything below was read live in this worktree at
`7bedd15b`.

**The shape mirrors TI02's subject read and the TI04/TI14 runs.** core decides what is read and how the copies are
judged; node-io reads; `check()` takes the copies as a new optional input; `pharn-ci check` and the Action already spread
`...gathered` into the `CheckInput` (`packages/cli/src/main.ts:450`, `packages/action/src/run.ts:486`), so a new
`GatheredSources` field reaches `check()` with no edit to either adapter.

1. **What is read (core, pure).** A new module `packages/core/src/sourceCopies.ts` holds
   `selectSourceCopyPaths(diff)` and `SOURCE_COPY_LIMITS`. The selector takes every diff entry that is not binary, not
   deleted, whose new path is not a test file (`isTestFile`) and has a source language (`coverageSourceLanguage` from
   `signals/signalFiles.ts`, the same two tests `detectTI13` uses today). An added entry puts its `path` on the head side;
   a modified or renamed entry puts its `oldPath` on the base side and its `path` on the head side (a file renamed from a
   path that is not a source file is still compared with the text at its old path, as the SPEC's Assumptions say). Each
   side is de-duplicated and in code-unit order (`byCodeUnit`). `SOURCE_COPY_LIMITS` is its own constant with the test
   sources' three values (200 files, 524,288 bytes per file, 16,777,216 bytes per side), so no cap is larger than the
   test sources'. The plan order is the reader's default (code-unit order): when a side passes the file cap, the paths
   last in code-unit order are dropped first (the SPEC leaves this choice to the plan). The selector does not filter
   on added lines, on vendored paths or on kept text, because the SPEC's scope names every added, modified or renamed
   source file, and the three narrowed tests depend on that (see Risks).
2. **How it is read (node-io).** `gatherSources()` gets one more step, `gatherSourceCopies`, placed right after
   `gatherSubjectSources`. It returns `undefined` (no read, no log) when the effective mode is `off`, when
   `baseAndHeadUnread(options)` is not null (compare API, PR-number mode, unavailable diff, no revisions), and when
   `selectSourceCopyPaths(diff.parsed)` selects nothing (no git call). It then calls `options.revisions.resolve()`; when
   that is `unresolved` it returns `undefined` and logs nothing, because `gatherTestSources` already logged that reason
   (its `readTestSources` resolves first and logs `could not read the test and test-config files from git …` on any
   local diff in a mode that is not off). Otherwise it calls the existing `readTestSources(deps, { revisions, diff,
   select: selectSourceCopyPaths, limits: SOURCE_COPY_LIMITS })`: one `git cat-file --batch-check` for both sides, one
   `git cat-file --batch` for the blobs the plan keeps, committed objects only, through the shared `gitBatch` that sets
   `GIT_NO_LAZY_FETCH=1` (`packages/node-io/src/io.ts:155`), so a blob that is not local reads as `missing` and is never
   fetched. When the result's base side is `unavailable` (a git step failed after the revisions resolved) it logs one
   line: `pharn-ci: could not read the changed source files from git, so TI13 judged them from their diff lines:
   <reason>`, where the reason is the reader's own (`git cat-file --batch-check failed: <first line of the error>`, or the
   `--batch` step). The line names TI13 and the git step and never file text. The result goes into
   `GatheredSources.sourceCopies`. `readChangedSources` is not reused because it logs for an unresolved revision too.
3. **The new `check()` input.** `CheckInput.sourceCopies?: TestSources | undefined` in `packages/core/src/check.ts`,
   documented beside `subjectSources`, and handed to `detectTI13(signalDiff, testIntegrity.mode, input.sourceCopies)`.
   No report field, schema, message code or setting changes. Signals still read `signalDiff`, so a file the merge
   base's `.gitattributes` marks vendored gives no TI13, as today.
4. **The decision (core, `signals/ti13.ts`).** `detectTI13(diff, mode, copies?)`. Per diff entry, the entry tests stay
   first and unchanged (`hunks === undefined`, binary, test file, no source language → nothing), so a diff that reaches
   `check()` parsed without kept text still yields no TI13. Then:
   - Look up the copies: the head text of `file.path` in `copies.head.files`, and, for a modified or renamed entry, the
     base text of `file.oldPath` in `copies.base.files` (a side that is `unavailable`, or a path that is dropped or not
     listed, is unknown). Each side is turned into a `Map` once per call.
   - **Known** means: an added entry has its head text; a modified or renamed entry has both texts. A known file is
     decided from the copies; every other file (and every file when `copies` is absent) goes through today's diff-line
     reader, moved unchanged into a helper (`fromDiffLines`), with every finding and message it gives today.
   - **The scan.** Each copy is split at line feeds (`text.split("\n")`, so line `i` is the git line `i`), and every line
     goes through today's `markerOf(line, language)` with the language of the file's new path: the first hint of a line
     counts, a hint inside a string counts, no tokenizer. A hit gives a key of family (`istanbul`, `v8`, `c8`, `pragma`)
     and kind (`line` when `markerOf` says `lineLevel`, else `wide`). The comment style and the normalized marker text are
     not part of the key, as the SPEC's Assumptions say. The base copy gives a count per key; the head copy gives, per
     key, the ascending list of lines that hold it. An added file has a base count of zero for every key.
   - **The findings.** For each key whose head count exceeds its base count by `extra`, the head lines of that key are
     split into the lines the change adds (`file.addedLines`, which the reader keeps whole, with no 5000 cap) and the
     rest. The order in which lines are excused is: the lines not added, lowest first, then the added lines, lowest
     first; the last `extra` lines of that order are the findings. So the findings sit on added lines, the lowest added
     lines are excused first, and only copies that disagree with the diff can put a finding on a line that was not added
     (Risks). Severity is `warn` for a `line` key in a file whose status is `added`, else the mode (today's rule). The
     detail is the family's fixed sentence (`DETAILS`); no text of a copy reaches a signal.
   - All signals of both paths then go through today's `capFindings(…, MAX_FINDINGS_PER_FILE, () => 0)` and sort, so
     the cap of 20 on the lowest lines per file holds for both.
   - Time: one split and one left-to-right pattern run per line (today's `JS_MARKER` and `PY_MARKER` have no nested
     quantifier; `lineLevelJs` reads one word), a `Set` for the added lines, a `Map` per side. Linear in the copies'
     length (AC-13).
5. **What stays.** The diff-line reader, the kept text of source files, `TI13_TAIL_TRIGGERS` and the tail scan's TI13
   spellings stay, because the fallback and `TEST_INTEGRITY_TEXT_TRUNCATED` read them; nothing in the truncation code
   changes, so the message keeps its presence, level and text for every file, one whose copies are read included. No
   line-reading code becomes unused, so nothing is deleted.

**How each SPEC example comes out** (checked by hand against the rule above): AC-1 and AC-9: count 0 → 1 on an added
line, one finding each. AC-2: line 5005 is in `addedLines`, so it is found though the kept text stops at 5000. AC-3:
`src/a.ts` counts 1 → 1 (no finding); `src/b.ts` counts 1 → 2 with added hint lines 2 and 4, the lowest (2) is excused,
the finding is at 4. AC-4: Istanbul `line` 1 → 0 and Istanbul `wide` 0 → 1, one finding at line 1. AC-5: C8 `line`
1 → 2 with added hint lines 1 and 3, the finding is at 3. AC-6: the added `.py` pragma and the added `next` hint are
`warn`, the added `file` hint keeps the mode. AC-7: `src/a.ts` from its copies; `src/b.ts` has an unknown copy in each
variant, so today's reader gives its line-4 finding and misses the padded line 5; the truncation message is untouched.
AC-8: 25 extra hints, the cap keeps lines 1 to 20. AC-10 to AC-12 and AC-14 run the real read.

## Applied lessons

- none: the lessons verdict was `NO_CANON` (this project has no promoted lessons in `pharn/memory-bank/lessons-learned.md`).

## Steps

1. **`packages/core/src/sourceCopies.ts` (new).** `selectSourceCopyPaths(diff: readonly DiffFile[]): { base: string[];
   head: string[] }` and `SOURCE_COPY_LIMITS: TestSourceReadLimits` as in Approach 1, each with a doc comment that says
   what TI13 reads, that the read is one of its own, and that core decides the plan from object types and sizes. It
   imports `isTestFile`, `coverageSourceLanguage`, `byCodeUnit` and the `TestSourceReadLimits` type. No I/O (AGENTS.md
   rule 1).
2. **`packages/core/src/index.ts`.** Export `selectSourceCopyPaths` and `SOURCE_COPY_LIMITS`. node-io imports both, which
   keeps `packages/core/test/index-exports.test.ts` green (every index export is imported by the product).
3. **`packages/core/src/signals/ti13.ts`.** Add the optional third parameter `copies?: TestSources | undefined`, the
   `Kind` type, the per-side lookup, the scan, the count and the findings of Approach 4. Move today's per-file body into
   `fromDiffLines(file, language, mode)` unchanged. Rewrite the doc comment of `detectTI13` to say both paths. Every hint
   spelling stays built from parts, so the file holds no comment that TI13 itself would read as a marker. Two-argument
   callers (`packages/core/test/tail-triggers-readers.test.ts` and the other TI13 tests) keep working.
4. **`packages/core/src/check.ts`.** Add `sourceCopies?: TestSources | undefined` to `CheckInput` with a doc comment (what
   it holds, that node-io reads it from a local diff only in a read of its own, that a missing side, a dropped file or
   its absence leaves the file to the diff-line reader), and pass it to `detectTI13`.
5. **`packages/node-io/src/gatherSources.ts`.** Add `sourceCopies?: TestSources` to `GatheredSources`, the bullet for it
   in the `gatherSources` doc comment, and `gatherSourceCopies` as in Approach 2, called after `gatherSubjectSources`.
6. **Narrow the three tests the SPEC names**, each keeping its expectation, with a comment that says why (the TI13 read
   of CORE-426 now also reads the changed source files):
   - `packages/node-io/test/gather-subject-sources.test.ts`, "leaves subjectSources absent when nothing is selected":
     before the `inputs.some(…"src/math.ts")` assertion, remove one occurrence of the TI13 read's batch-check input,
     `${sourceOnly.baseSha}:src/math.ts\n${sourceOnly.headSha}:src/math.ts\n` (the merge base is the base commit in
     this linear history), with `indexOf` and `splice`; then assert that no remaining input names `src/math.ts`. It
     never asserts that the input appears exactly once (in the `subject` repository the subject read sends the same
     bytes).
   - `packages/node-io/test/ti12-python-sources-gather.test.ts`, line 128: the gatherer records each batch input beside
     its args; the assertion becomes `control.gitBatchCalls.length + 2` (the TI13 read's check and read calls for
     `pkg/mod.py`), and a new assertion that no batch input is a single line naming `:pkg/mod.py` (the TI12 read's
     request for `pkg/mod.py` at `HEAD` alone stays absent; the TI13 check input has two lines, its read input names
     object ids only).
   - `packages/cli/test/ac-secrets-cli.test.ts`, line 107: `runCli` also records each `gitBatch` input; for the plain
     repository the assertion becomes that the paths named by the `<rev>:<path>` lines of every `cat-file` input hold no
     agent config path (`agentConfigSecretPaths(scanAgentSetup(paths))` is empty, both imported from `@pharn-ci/core`,
     which exports them). Both A7 message assertions stay as they are.
7. **Fixture-based tests of the new path (AGENTS.md rule 3).** Four cases under `fixtures/ti13-copies/`, each a
   directory with `change.diff` (a `--unified=0` git diff), `base.txt` and `head.txt` (a fixture named like a source
   file is stored as `.txt`): `widened` (an Istanbul `next` hint rewritten in place as `file`: one finding, where the
   diff-line reader gives none), `respelled` (the `/*` spelling rewritten as `//` in place: none, where the reader gives
   one), `narrowed` (a `file` hint rewritten as `next`: one, which pins the LIMITS residual), and `added-py` (an added
   `.py` file with a pragma line: one `warn`; no `base.txt`). `packages/core/test/ti13-copies-fixtures.test.ts` runs
   each through `check()` (from `text-coverage.ts`) twice, with and without `sourceCopies`, asserts the TI13 signals of
   each run against a table in the test, and validates every report with `expectValidReport`. The new `.diff` files
   are also read by `ac-stream-diff.test.ts`, which only checks that streamed and whole parsing agree.
8. **Selector unit test.** `packages/core/test/source-copies-select.test.ts`: added, modified and renamed entries (old
   path on the base side), and none for a deleted entry, a binary entry, a test file, a `.md` file, or a source file
   renamed to a test file. A rename from a non-source path to a source path is selected with its old path. Sides are
   de-duplicated and sorted, and `SOURCE_COPY_LIMITS` equals `TEST_SOURCE_LIMITS` value by value.
9. **Gather test.** `packages/node-io/test/gather-source-copies.test.ts`, real git on temporary repositories (as
   `gather-subject-sources.test.ts` does): both sides read into `sourceCopies` (a rename read at its old path at the
   merge base); no `sourceCopies` and no batch input naming a source path when only a test file or a `.md` file changes;
   no `sourceCopies` in mode `off` and for a compare-API diff; and with a base that does not resolve, no log line holds
   `TI13`. None of these is an AC.
10. **`docs/LIMITS.md`.**
    - `### What TI13 misses`: a new opening sentence, and the bullets reworked so the section holds these phrases
      (AC-15; the docs test folds case and whitespace): `per family and per reach`, `merge base`, `whose base or head
      copy is unknown`, `inside a string`, `later line of a block comment`, `two hints on one line count as one`,
      `removed elsewhere in the same file`, `narrowed from a whole file or a range to one line`, `moved to another file`
      and `did not come from local git`. The old bold opener `**Kept text is capped**` goes; the 5000-line and
      400-character caps move into the bullet about a file whose copy is unknown or a run whose diff did not come from
      local git, and every bullet that names `5000` also names `unknown`. The sentence ``A diff that reaches `check()`
      already parsed without kept text yields no TI13.`` stays word for word, in the bullet that also keeps the 20-per-file
      cap. The "Other tools' markers", "Markers in test files" and new-file `warn` bullets stay. The moves bullet is
      rewritten: with copies it is counting per family and reach; for the fallback, a removed line with the same
      normalized marker still accounts for one added marker.
    - `## 8. Size limits`, the opening paragraph (up to the first `- ` line): `Four reads have caps` becomes a sentence
      with no count, the list gains `the text of the changed Python source files at `HEAD` (read with the same caps, for
      TI12, when a Python test file is indexed)` and `the text of the changed JS/TS and Python source files at the merge
      base and at `HEAD` (read with the same caps, in a read of its own, for TI13)`, and keeps `workflow` and `manifest`
      (`ac-ti11pf-size-limits-docs.test.ts` reads them) and does not say `Only the text of`.
11. **`docs/THREAT-MODEL.md`.**
    - A new row `| C12 |` right after `| C11 |` in the section 2 table: the text of the changed JS/TS and Python source
      files from git at the merge base and at `HEAD` (TI13; CLI and Action, local diff only); the threat as C11 words it;
      the mitigation: the C2 reader in a read of its own, capped per side by file count (200), bytes per file
      (512 KiB) and bytes in all (16 MiB), a blob not local in a partial clone read as missing, the text scanned line by
      line in time linear in its length and never parsed or run, none of it reaches the report (a finding holds a path,
      a line number and a fixed sentence); status `Enforced today`. The row holds the AC-16 phrases: `TI13`, `merge
      base`, `HEAD`, `CLI and Action`, `local diff only`, `file count`, `bytes per file`, `bytes in all`, `line by
      line`, `linear`, `never parsed or run` and `none of it reaches the report`.
    - Residual 16 keeps its first words (`16. **TI10 and TI13 …`, which `ac-switched-off-docs.test.ts` and
      `ac-ti04idx-docs.test.ts` use as the end of residual 15) and every existing sentence, and gains: `TI13 decides from
      the text of each changed source file at the merge base and at `HEAD` (row C12) and reads the kept diff lines only
      for a file whose copy is unknown`, plus the copies' own residuals (counting per family and reach, a removed hint
      excusing an added one in the same file).
12. **`CHANGELOG.md`.** One entry under the existing `### Changed` of `## [Unreleased]`: TI13 counts the coverage-ignore
    hints in the text of the changed JS/TS and Python source files at the merge base and at HEAD (CORE-426), read from
    git in a read of its own with the test files' caps; a hint padded past character 400 or added after 5000 changed
    lines is now found, a hint the merge base already had is no longer reported again when the change re-indents it,
    and a one-line hint widened in place to a whole-file or range hint is reported; a file whose copy is unknown and a
    diff from the GitHub compare API keep the diff-line reader. It holds `TI13`, `merge base`, `HEAD`, `source files`
    and `CORE-426`, and no other Unreleased entry holds both `TI13` and `CORE-426`.
13. **`pnpm build`** to refresh `packages/action/dist/index.js` (AGENTS.md rule 7; the dist-freshness tests fail until
    it is rebuilt). Then `pnpm lint` and `pnpm test`.
14. **Dogfood hygiene.** Every hint spelling in a test or a source file is built from parts, padded lines are built at
    run time with `repeat()`, and no changed line of a test, source or workflow file is longer than 400 characters.

## Files

- `packages/core/src/sourceCopies.ts` — new: `selectSourceCopyPaths` and `SOURCE_COPY_LIMITS`, what the TI13 read reads and its caps
- `packages/core/src/signals/ti13.ts` — `detectTI13` takes the source copies: per-family-and-kind counts at the merge base and at `HEAD`, findings on added lines, today's diff-line reader as the fallback
- `packages/core/src/check.ts` — `CheckInput.sourceCopies` (documented) passed to `detectTI13`
- `packages/core/src/index.ts` — exports `selectSourceCopyPaths` and `SOURCE_COPY_LIMITS`
- `packages/node-io/src/gatherSources.ts` — `gatherSourceCopies` and `GatheredSources.sourceCopies`, with its log rule
- `packages/node-io/test/gather-subject-sources.test.ts` — narrowed: the TI13 read's batch-check input is taken out once before the subject read is judged
- `packages/node-io/test/ti12-python-sources-gather.test.ts` — narrowed: control count plus the TI13 read's two calls, and the TI12 head-only request still absent
- `packages/cli/test/ac-secrets-cli.test.ts` — narrowed: no `cat-file` input names an agent config path; both A7 assertions stay
- `packages/core/test/source-copies-select.test.ts` — new: the selector and the caps
- `packages/core/test/ti13-copies-fixtures.test.ts` — new: the four fixture cases with and without copies
- `packages/node-io/test/gather-source-copies.test.ts` — new: the read through `gatherSources()` on real git, and its silence when the revisions do not resolve
- `fixtures/ti13-copies/widened/change.diff` — fixture: a `next` hint widened to `file` in place
- `fixtures/ti13-copies/widened/base.txt` — fixture: base text of the widened case
- `fixtures/ti13-copies/widened/head.txt` — fixture: head text of the widened case
- `fixtures/ti13-copies/respelled/change.diff` — fixture: a `/*` hint respelled as `//` in place
- `fixtures/ti13-copies/respelled/base.txt` — fixture: base text of the respelled case
- `fixtures/ti13-copies/respelled/head.txt` — fixture: head text of the respelled case
- `fixtures/ti13-copies/narrowed/change.diff` — fixture: a `file` hint narrowed to `next` in place
- `fixtures/ti13-copies/narrowed/base.txt` — fixture: base text of the narrowed case
- `fixtures/ti13-copies/narrowed/head.txt` — fixture: head text of the narrowed case
- `fixtures/ti13-copies/added-py/change.diff` — fixture: an added `.py` file with a pragma line
- `fixtures/ti13-copies/added-py/head.txt` — fixture: head text of the added `.py` file
- `docs/LIMITS.md` — "What TI13 misses" rewritten for the copies; section 8's opening paragraph names every capped read without a count
- `docs/THREAT-MODEL.md` — new row C12 for the TI13 read; residual 16 says TI13 decides from the two copies
- `CHANGELOG.md` — one entry under Unreleased `### Changed`
- `packages/action/dist/index.js` — rebuilt with `pnpm build`

### Explicitly not touched

- `packages/cli/src/main.ts` and `packages/action/src/run.ts` — they already spread `...gathered` into the `CheckInput`
- `packages/node-io/src/testSources.ts` — `readTestSources` is reused as it is
- `packages/core/src/testSources.ts` — `planTestSourceReads` and `TEST_SOURCE_LIMITS` are reused as they are
- `packages/core/src/diff/unified.ts` and `packages/core/src/diff/tailScan.ts` — the kept text, its caps and the tail scan stay
- `schema/report.v2.json`, `packages/core/src/report.ts` and `docs/output.md` — no schema, field or message code change
- `packages/cli/test/fake-deps.ts`, `packages/cli/test/main.test.ts` and `packages/cli/test/exclude.test.ts` — must pass unchanged
- `fixtures/test-integrity/TI13/` — every existing TI13 fixture must give the same result, with no copies
- `packages/action/dist/typescript.js` — the pinned vendored parser; `pnpm build` must leave it byte-identical
- `CLAUDE.md` and `AGENTS.md` — instruction files; their sentence on what `gatherSources()` reads is a follow-up for a person

## Acceptance mapping

- AC-1 → Approach 4: both copies known, a count of 0 → 1 per family and kind on an added line; the padding is irrelevant
  because the copies are not cut. Detail and fix come from the same family sentence and fix kind. One
  `TEST_INTEGRITY_TI13` message, as today, from the signals.
- AC-2 → the hint's line 5005 is in `addedLines`, which has no 5000 cap; the copy is read whole.
- AC-3 → `src/a.ts` counts 1 → 1 (no finding); `src/b.ts` counts 1 → 2, the lowest added hint line (2) is excused, the
  finding is at 4.
- AC-4 → kind is part of the key: Istanbul `wide` rises 0 → 1, a finding at line 1.
- AC-5 → base text looked up by `oldPath`, head text by `path`; C8 `line` 1 → 2, the lowest added hint line is excused.
- AC-6 → added files need only the head copy, base count zero; severity is today's new-file rule.
- AC-7 → a copy dropped for any reason, or missing, makes the file unknown, and today's reader decides it; the truncation
  code is untouched.
- AC-8 → 25 extra hints; `capFindings` keeps the lowest 20 lines.
- AC-9 → `markerOf` is today's, so a hint inside a string counts.
- AC-10 → node-io reads `<head oid>:<path>` from committed objects, never the working tree.
- AC-11 → the TI13 read is separate from the test sources' read, with its own 200-file cap; the 200 test files keep
  theirs.
- AC-12 → `src/big.ts` is `too-large` on both sides, so today's reader decides it (the padded hint is cut, no finding)
  and the truncation message names it; `src/app.ts` is decided from its copies.
- AC-13 → one split and one linear pattern run per line, with a `Set` and a `Map` (Approach 4, Time).
- AC-14 → the batch-check step rejects, `readTestSources` returns both sides `unavailable` with
  `git cat-file --batch-check failed: boom`, `gatherSourceCopies` logs its one TI13 line, and `detectTI13` falls back
  to the diff lines (the hint is at line 4, unpadded, so the reader finds it).
- AC-15 → step 10. AC-16 → step 11. AC-17 → step 12.

## Risks & open questions

- **Copies that disagree with the diff (stated as the SPEC requires).** Copies built by hand for `check()` that
  disagree with the diff can place a finding on a line the change did not add: when a key's count rises by more than
  the added lines that hold it, the excuse order of Approach 4 then reaches lines that were not added. A real run takes
  both copies and the diff from the same git objects (the diff is `git diff <base>...<head>`, which starts at the merge
  base, and the copies are read at the merge base and at `HEAD` of the same resolution), so this cannot happen there.
  `docs/LIMITS.md` gets no entry for it (owner decision).
- **Tests outside the plan.** The SPEC's prototype at `7bedd15b` broke exactly the three tests of step 6 (plus the
  dist-freshness tests, which step 13 clears). This run checked the likely others by reading them:
  `ac-gather-sources-parity.test.ts` compares only a fixed list of gathered keys that does not include the new one;
  `fake-deps.ts` resolves no base (`rev-parse` prints no commit id), so the new read stays silent; and no test reads
  "What TI13 misses" or asserts on the sentences of residual 16 that step 11 keeps. If any other test fails, the run
  stops (SPEC Constraints); the plan is not widened.
- **The selector reads more than TI13 can use.** It reads files with no added line and files the merge base's
  `.gitattributes` marks vendored, which can take cap places. A file past a cap loses nothing (today's reader decides
  it), and the SPEC's scope and the narrowing of `gather-subject-sources.test.ts` both assume this selection. Filtering
  is a possible later change, not this one.
- **Fixtures.** `fixtures/ti13-copies/` is a new top-level directory. The tests that list fixture directories
  recursively filter by suffix (`ac-stream-lcov` on `.info`, `ac-stream-diff` on `.diff`, and the new `.diff` files are
  valid git diffs). The tests that list `fixtures/test-integrity/TI13` do not see it.
- **Docs not in scope.** The "What test integrity does not catch" opening in `docs/LIMITS.md` still says the signals read
  the diff's lines and lists which also read file text; it does not name TI13's copies. The SPEC asks for no change
  there, and `ac-ti0717blk-docs.test.ts` reads that section, so it is left alone. `AGENTS.md` and `CLAUDE.md` describe
  what `gatherSources()` reads; they are instruction files this plan may not scope, so updating them is a follow-up for
  a person.
- **Outside this pipeline (SPEC Constraints, for the PR):** re-run the precision corpus (the 600 TypeScript and 600
  Python pull requests) and list every difference in the PR body. `scripts/corpus-run.mjs` runs the built CLI
  (`packages/cli/dist/index.js`) in a worktree of each pull request, so the new read runs there and can change a result
  (a respelled or re-indented hint, a widened one); the CLI dist must be built from this change first. Name the three
  narrowed tests in the PR body (AGENTS.md rule 4), and state the net change in source lines.
