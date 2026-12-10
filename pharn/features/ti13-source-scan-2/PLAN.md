---
spec_id: ti13-source-scan-2
spec_content_hash: 00e8e676e38850d614fc6648870a7d7271f3bc6029d39bc5e8f6ea995dea23fa
applied_lessons: none
---

## Approach

ADVISORY: model work, derived from the Approved SPEC (`pharn/ARCHITECTURE.md §6`, plan stage). This is the third plan
round (`grill-round.mjs current` printed round 3, `replan_from: "r2"`). It revises `PLAN.r2.md` for the two findings
triaged `replan` in `grill-triage.r2.json`, and leaves the rest as it stood:

- G2-1: step 6 now has `ac-secrets-cli.test.ts` record the `deps.git` arguments apart from the `gitBatch` calls, and
  keep an assertion that no `deps.git` call has `cat-file` as its first argument, beside the planned assertions on the
  batch inputs. So the narrowing takes out only what the TI13 read adds.
- G2-2: step 6 now has the `subject` case of `gather-subject-sources.test.ts` require at least two batch inputs that
  name `src/math.ts` and no test file (one is the subject read's, one the TI13 read's), as the SPEC's Constraints entry
  for that file allows (a count per case: two in `subject`, one in `sourceOnly`). The r2 Risks sentence that accepted
  the overlap is gone; Risks now says how this edit is read against the SPEC's count of three changed tests.

G2-3 was triaged `proceed`: no step changes, and Risks now also names `packages/core/test/diff-new-ranges.test.ts`
among the tests that read every `.diff` under `fixtures/`. G1-5 and G1-7 (round 1, `proceed`) stand as before.
Everything below was read live in this worktree at `7bedd15b`.

**The shape mirrors TI02's subject read and the TI04/TI14 runs.** core decides what is read and how the copies are
judged; node-io reads; `check()` takes the copies as a new optional input; `pharn-ci check` and the Action already spread
`...gathered` into the `CheckInput` (`packages/cli/src/main.ts:450`, `packages/action/src/run.ts:486`), so a new
`GatheredSources` field reaches `check()` with no edit to either adapter. A test now checks each spread (AC-10 to AC-12
and AC-14 for the CLI, step 10b for the Action).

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
   select: selectSourceCopyPaths, limits: SOURCE_COPY_LIMITS })`: one `git cat-file --batch-check` for both sides (base
   requests first, each line `<oid>:<path>`), one `git cat-file --batch` for the blobs the plan keeps (object ids only,
   and no call when it keeps none), committed objects only, through the shared `gitBatch` that sets
   `GIT_NO_LAZY_FETCH=1` (`packages/node-io/src/io.ts:155`), so a blob that is not local reads as `missing` and is never
   fetched. When the result's base side is `unavailable` (a git step failed after the revisions resolved) it logs one
   line: `pharn-ci: could not read the changed source files from git, so TI13 judged them from their diff lines:
   <reason>`, where the reason is the reader's own (`git cat-file --batch-check failed: <first line of the error>`, or the
   `--batch` step). The line names TI13 and the git step and never file text. The result goes into
   `GatheredSources.sourceCopies`. `readChangedSources` is not reused because it logs for an unresolved revision too
   (G1-7, proceed).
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
   - `packages/node-io/test/gather-subject-sources.test.ts`, two edits, both inside the narrowing the SPEC's
     Constraints entry for this file describes:
     - "leaves subjectSources absent when nothing is selected" (line 167): before the `inputs.some(…"src/math.ts")`
       assertion, find the TI13 read's batch-check input,
       `${sourceOnly.baseSha}:src/math.ts\n${sourceOnly.headSha}:src/math.ts\n` (base request first, as
       `readTestSources` builds it; the merge base is the base commit in this linear history), with
       `const at = inputs.indexOf(ti13Input)`, then
       `expect(at, "the TI13 read's batch-check input").toBeGreaterThanOrEqual(0)`, and only then `inputs.splice(at, 1)`
       (G1-2: an unguarded `splice(-1, 1)` would remove the last recorded input, which could be the very subject-read
       input the test exists to catch). Then the existing assertion that no remaining input names `src/math.ts` runs
       unchanged. The test title stays: it still says what the test checks.
     - **New in this round (G2-2)**, the `subject` case ("reads the modified source module at both sides into
       subjectSources, …", line 136): the assertion `expect(own.length, "a batch read of the source module alone")`
       changes from `.toBeGreaterThan(0)` to `.toBeGreaterThanOrEqual(2)`, with a comment that in this repository the
       TI13 read sends the same batch-check input as the subject read (`readTestSources` builds both as the merge-base
       line and then the `HEAD` line for `src/math.ts`), so one of the two inputs is the TI13 read's and the other
       shows the subject read is a git call of its own. The `--batch` inputs hold object ids only and so never name
       `src/math.ts`, and a subject read folded into the test files' call would name `src/math.test.ts` and be
       filtered out, so the count is two exactly when both separate reads happen; the test asks for at least two, not
       exactly two. The assertion label and the test title stay. Every other assertion of the case stays as it is.
       This takes the overlap away rather than accepting it: the case again fails if the subject read is not separate.
   - `packages/node-io/test/ti12-python-sources-gather.test.ts`, line 128: the gatherer records each batch input beside
     its args; the assertion becomes `control.gitBatchCalls.length + 2` (the TI13 read's check and read calls for
     `pkg/mod.py`), and a new assertion that no batch input is a single line naming `:pkg/mod.py` (the TI12 read's
     request for `pkg/mod.py` at `HEAD` alone stays absent; the TI13 check input has two lines, its read input names
     object ids only). The test title stays: "neither reads a source nor calls the indexer" refers to the TI12 source
     read, and a comment beside the new count says the two extra calls are TI13's.
   - `packages/cli/test/ac-secrets-cli.test.ts`, line 107. **Revised in this round (G2-1).** `runCli` records the two
     channels apart: `gitCalls: string[][]` holds the args of every `deps.git` call, and `batchCalls: { args: string[];
     input: string }[]` holds the args and the input of every `deps.gitBatch` call; it returns both in place of
     `calls`, and the `catFile` helper goes (nothing else uses it). For the plain repository the old assertion
     `catFile(run.calls)` equals `[]` becomes three assertions:
     1. `gitCalls.filter((args) => args[0] === "cat-file")` equals `[]`, label `${label}: no git call runs cat-file`:
        the `deps.git` half of today's check, kept whole, because the product calls `cat-file` only through `gitBatch`
        (`packages/node-io/src/gitBlobs.ts:33` and `:59`) and the TI13 read adds no `deps.git` call;
     2. the paths named by the `<rev>:<path>` lines of the inputs of the `batchCalls` whose args start with `cat-file`
        (a line holding a `:`, the path being the text after its first `:`; `--batch` inputs hold object ids only and
        give none) hold no agent config path: `agentConfigSecretPaths(scanAgentSetup(paths))` is `[]`, both imported
        from `@pharn-ci/core`, which exports them at `packages/core/src/index.ts:69` and `:71`; label
        `${label}: no cat-file input names an agent config path`;
     3. every such path is `src/math.ts` (the TI13 read is the only read that names a path in this repository, which
        keeps the test as strict as its old "no call" form allowed for the batch half).

     Both A7 message assertions stay as they are, and the two runs on the repository with a secret are unchanged. G1-3:
     the test title's last clause `a repo with no scannable path makes no cat-file call` becomes
     `a repo with no scannable path sends no agent config path to cat-file`; the title's `AC-18:` prefix and its first
     clause stay.
7. **Fixture-based tests of the new path (AGENTS.md rule 3).** Five cases under `fixtures/ti13-copies/`, each a
   directory with `change.diff` (a `--unified=0` git diff), `head.txt` and, for a modified file, `base.txt` (a fixture
   named like a source file is stored as `.txt`; no line of any of them is longer than 400 characters):
   - `widened`: an Istanbul `next` hint rewritten in place as `file`: one finding, where the diff-line reader gives none.
   - `respelled`: the `/*` spelling rewritten as `//` in place: none, where the reader gives one.
   - `narrowed`: a `file` hint rewritten as `next`: one, which pins the LIMITS residual.
   - `added-py`: an added `.py` file with a pragma line: one `warn`; no `base.txt`.
   - `added-ts` (G1-6): an added `src/added.ts` of three lines, an Istanbul `next` block-comment hint,
     `export function a() {}` and an Istanbul `file` block-comment hint; no `base.txt`.

   `packages/core/test/ti13-copies-fixtures.test.ts` runs each case through `check()` (from `text-coverage.ts`) in mode
   `block`, asserts the TI13 signals (path, line, severity) of each run against a table in the test, and validates every
   report with `expectValidReport`. The table gives each case one or more copies variants:
   - every case: no `sourceCopies` (today's reader) and both copies read (the new path);
   - `added-ts` (G1-6, an added file whose head copy is unknown): the head side's `dropped` holding
     `{ path: "src/added.ts", reason: "too-large" }`, the head side holding neither a file nor a drop for it (absent),
     and the head side `{ unavailable: "fake" }`; each gives the diff-line reader's result with today's new-file
     severities: line 1 `warn` and line 3 `block`, the same as with no copies;
   - `respelled` (G1-6, one side unavailable): `{ base: { unavailable: "fake" }, head: <its head text> }` and
     `{ base: <its base text>, head: { unavailable: "fake" } }`; each gives the one finding the diff-line reader gives
     with no copies, where both copies read give none, so the test tells the fallback from the copies path.

   The new `.diff` files are also read by `ac-stream-diff.test.ts` and `diff-new-ranges.test.ts` (Risks); each is a
   valid git diff.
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
      normalized marker still accounts for one added marker. No test other than AC-15's reads this section.
    - `## 8. Size limits`, the opening paragraph (up to the first `- ` line): `Four reads have caps` becomes a sentence
      with no count, the list gains `the text of the changed Python source files at `HEAD` (read with the same caps, for
      TI12, when a Python test file is indexed)` and `the text of the changed JS/TS and Python source files at the merge
      base and at `HEAD` (read with the same caps, in a read of its own, for TI13)`, and keeps `workflow` and `manifest`
      (`ac-ti11pf-size-limits-docs.test.ts` reads them) and does not say `Only the text of`.
    - (G1-1) Section 8's `- **The diff.**` bullet: one sentence is added right after
      `A finding past the cut is not seen.`, and nothing in the bullet is removed or reworded. The sentence says that
      TI13 is the exception for a JavaScript, TypeScript or Python source file whose text at the merge base and at
      `HEAD` is read (the opening paragraph): it counts the hints in that text, so a hint past the cut is still seen,
      and `TEST_INTEGRITY_TEXT_TRUNCATED` still names the cut file. The sentence holds no `exclud` (any case) and no
      `.gitattributes`. Seven docs tests read section 8, and each keeps passing because nothing they look for is
      removed and the new sentence adds none of what they forbid:
      - `ac-cut-blocks-all-files-docs.test.ts` (the `The diff.` bullet): keeps `error in mode `block` for every file it
        names`, `generated file`, `accept label` and `mode `warn``; the bullet still matches no `/exclud/i` and holds no
        `.gitattributes`.
      - `ac-long-line-cut-docs.test.ts` (the bullet): keeps `400 characters`, `a space, a tab or a carriage return`,
        `` `TEST_INTEGRITY_TEXT_TRUNCATED` ``, `minified or generated line`, `error in mode `block`` and `accept label`.
      - `ac-tail-cap-docs.test.ts` (the bullet): keeps `past character 400`, `read once`, `up to 64 KiB`,
        `line-reading signals`, `a quote or a bracket still open at character 400`, `is not seen and gives no message`,
        `inline snapshot` and the nine four-case phrases (`across character 400`, `longer than 64 KiB`, `a space, a tab
        or a carriage return`, `workflow`, `` `package.json` ``, `pytest config file`, `pharn-ci config`, `JS/TS test
        file`, `` `expect.extend(` ``), and still lacks the old minified-line sentence.
      - `ac-simpler-pairing-limits-docs.test.ts` (the whole section): keeps the 256-tests sentence word for word.
      - `ac-ti09cov-docs.test.ts` (the whole section): keeps `` `.coveragerc` ``.
      - `ac-ti09eff-docs.test.ts` (the whole section): keeps `` `.coveragerc` ``, `.coveragerc.toml`, the root coverage.py
        files phrase, the "before the test files" phrase and `over-file-cap`.
      - `ac-ti11pf-size-limits-docs.test.ts` (the opening paragraph): keeps `workflow` and `manifest`, and has no
        `Only the text of`.
    - (G1-1) The opening paragraph of `## What test integrity does not catch` (up to its first blank line): the list of
      signals that also read file text gains TI13, which reads the text of the JavaScript, TypeScript and Python source
      files the change adds, modifies or renames, at the merge base and at `HEAD`; the sentence
      `A file whose changed lines run past 5000 is read only up to that point; the report names it with
      `TEST_INTEGRITY_TEXT_TRUNCATED` (section 8).` becomes a sentence that says such a file is read only up to that
      point by the signals that read its diff lines, that TI13 reads the whole text of a source file whose two copies
      are read, and that the report still names the file with `TEST_INTEGRITY_TEXT_TRUNCATED` (section 8). The list
      items of that section (``- `deleted-test` …`` and the rest) are not touched, so `ac-ti0717blk-docs.test.ts`, which
      reads only those items (its `listItems` over the section, filtered on a back-ticked name), keeps passing; no other
      test reads that paragraph.
10b. **(G1-4) The Action passes the copies.** `packages/action/test/ti13-source-copies-action.test.ts` (new, not an AC,
    like steps 8 and 9), shaped as `packages/action/test/ac-long-line-cut-action.test.ts`: `run()` and `createNodeIo`
    imported inside the test body, the `harness` and `PR_CONTEXT` of `./harness.js`, inputs `test-integrity: block`,
    `policy: never`, `upload: never`, `comment: false`, the pull request's `base.sha` and `head.sha` set to the two
    commits, no label, and `git`, `gitStream`, `gitBatch` and `listDir` from `createNodeIo(dir)`, so the diff is read
    from local git. The temporary repository's base commit holds `src/app.ts` with `export const a = 1;`, the head
    commit appends a second line of `" ".repeat(420)` followed by an Istanbul `next` block-comment hint built from
    parts, and an untracked `coverage/lcov.info` covers line 1. It asserts that the written report is valid
    (`expectValidReport`), holds exactly one TI13 signal, for `src/app.ts` at line 2 with severity `block`, and one
    `TEST_INTEGRITY_TI13` message of level `error`. Today's reader gives no TI13 there (the hint is past character 400),
    so the signal can come only from the copies the Action passed.
11. **`docs/THREAT-MODEL.md`.**
    - A new row `| C12 |` right after `| C11 |` in the section 2 table: the text of the changed JS/TS and Python source
      files from git at the merge base and at `HEAD` (TI13; CLI and Action, local diff only); the threat as C11 words it;
      the mitigation: the C2 reader in a read of its own, capped per side by file count (200), bytes per file
      (512 KiB) and bytes in all (16 MiB), a blob not local in a partial clone read as missing, the text scanned line by
      line in time linear in its length and never parsed or run, none of it reaches the report (a finding holds a path,
      a line number and a fixed sentence); status `Enforced today`. The row holds the AC-16 phrases: `TI13`, `merge
      base`, `HEAD`, `CLI and Action`, `local diff only`, `file count`, `bytes per file`, `bytes in all`, `line by
      line`, `linear`, `never parsed or run` and `none of it reaches the report`. Step 10b is the test behind its
      `CLI and Action`.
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
- `packages/node-io/test/gather-subject-sources.test.ts` — narrowed: in the `sourceOnly` case the TI13 read's batch-check input is found (index at least 0) and taken out once before the subject read is judged; in the `subject` case at least two inputs name `src/math.ts` and no test file (one is the TI13 read's)
- `packages/node-io/test/ti12-python-sources-gather.test.ts` — narrowed: control count plus the TI13 read's two calls, and the TI12 head-only request still absent
- `packages/cli/test/ac-secrets-cli.test.ts` — narrowed: `deps.git` and `gitBatch` calls recorded apart; no `deps.git` call runs `cat-file`; no `cat-file` batch input names an agent config path, and every named path is `src/math.ts`; title clause reworded to match; both A7 assertions stay
- `packages/core/test/source-copies-select.test.ts` — new: the selector and the caps
- `packages/core/test/ti13-copies-fixtures.test.ts` — new: the five fixture cases with and without copies, an added file whose head copy is dropped, absent or unavailable, and one side unavailable
- `packages/node-io/test/gather-source-copies.test.ts` — new: the read through `gatherSources()` on real git, and its silence when the revisions do not resolve
- `packages/action/test/ti13-source-copies-action.test.ts` — new: `run()` on a real repository with a local diff gives a TI13 signal for a hint padded past character 400, so the Action passes the copies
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
- `fixtures/ti13-copies/added-ts/change.diff` — fixture: an added `.ts` file with a one-line hint and a whole-file hint
- `fixtures/ti13-copies/added-ts/head.txt` — fixture: head text of the added `.ts` file
- `docs/LIMITS.md` — "What TI13 misses" rewritten for the copies; section 8's opening paragraph names every capped read without a count; one sentence added to section 8's `The diff.` bullet; the opening paragraph of "What test integrity does not catch" names TI13's read and the 5000-line sentence says who reads past it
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
- `packages/action/test/ac-long-line-cut-action.test.ts` — the model for step 10b; it keeps passing unchanged (it asserts the truncation message and the failed step, which this change leaves as they are)
- `packages/core/test/diff-new-ranges.test.ts` and `packages/core/test/ac-stream-diff.test.ts` — they read every `.diff` under `fixtures/`, the new ones included, and must pass unchanged
- `packages/core/test/ac-ti0717blk-docs.test.ts` and the seven section 8 docs tests named in step 10 — must pass unchanged
- `fixtures/test-integrity/TI13/` — every existing TI13 fixture must give the same result, with no copies
- `packages/action/dist/typescript.js` — the pinned vendored parser; `pnpm build` must leave it byte-identical
- `docs/checks/test-integrity.md` — its TI13 row names what TI13 reports and its levels, which do not change; the SPEC asks for no change there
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
  code is untouched. Step 7 adds the same branch for an added file and for a side that is `unavailable` (G1-6).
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
- AC-15 → step 10 (the "What TI13 misses" bullets and section 8's opening paragraph). AC-16 → step 11. AC-17 → step 12.

## Risks & open questions

- **Copies that disagree with the diff (stated as the SPEC requires; G1-5 triaged proceed).** Copies built by hand for
  `check()` that disagree with the diff can place a finding on a line the change did not add: when a key's count rises
  by more than the added lines that hold it, the excuse order of Approach 4 then reaches lines that were not added. A
  real run takes both copies and the diff from the same git objects (the diff is `git diff <base>...<head>`, which
  starts at the merge base, and the copies are read at the merge base and at `HEAD` of the same resolution), so this
  cannot happen there. That last claim is advisory: it rests on reading the code (`readTestSources` and the diff share
  one `RunRevisions` resolution), and the tests pin its halves (step 9 reads both sides through `gatherSources()` on real
  git, AC-3 and AC-5 show at core level that a base copy holding the hint gives no finding), not the whole.
  `docs/LIMITS.md` gets no entry for it (owner decision).
- **The `subject` case edit and the SPEC's count of three changed tests (G2-2).** The SPEC says exactly three existing
  tests change and names them by file and line; for `gather-subject-sources.test.ts` its Constraints entry allows the
  narrowing to count per case, "two in `subject`, one in `sourceOnly`". This plan reads that entry as covering the
  `subject` case's count, so the file holds two edited `it` cases but stays one of the three named test files, and the
  edit makes the case stricter than the change would leave it, not weaker. If the supervisor reads "three tests" as
  three `it` cases, the `subject` edit (step 6, second sub-bullet) is the one to drop, and the case would then pass on
  the TI13 read's input alone. The PR body names both edits of that file.
- **Tests outside the plan.** The SPEC's prototype at `7bedd15b` broke exactly the three tests of step 6 (plus the
  dist-freshness tests, which step 13 clears). This run checked the likely others by reading them:
  `ac-gather-sources-parity.test.ts` compares only a fixed list of gathered keys that does not include the new one;
  `fake-deps.ts` resolves no base (`rev-parse` prints no commit id), so the new read stays silent;
  `ac-long-line-cut-action.test.ts` pads a V8 hint in `src/app.ts` and will now also get a TI13 signal, but it asserts
  only the failed step and the truncation message, which do not change; the `many` case of
  `gather-subject-sources.test.ts` makes the TI13 read pass its 200-file cap (201 source files), which none of its
  assertions reads; the second ti12 case (`withSource` above `testOnly`) gains two calls on the larger side only; and no
  test besides AC-15's reads "What TI13 misses", none besides `ac-ti0717blk-docs.test.ts` reads "What test integrity
  does not catch" (and that one reads only its list items), and none asserts on the sentences of residual 16 that step
  11 keeps. If any other test fails, the run stops (SPEC Constraints); the plan is not widened.
- **The selector reads more than TI13 can use.** It reads files with no added line and files the merge base's
  `.gitattributes` marks vendored, which can take cap places. A file past a cap loses nothing (today's reader decides
  it), and the SPEC's scope and the narrowing of `gather-subject-sources.test.ts` both assume this selection. Filtering
  is a possible later change, not this one.
- **Fixtures.** `fixtures/ti13-copies/` is a new top-level directory. Three tests list fixture directories
  recursively and filter by suffix: `ac-stream-lcov` on `.info`, and two on `.diff`: `ac-stream-diff` (streamed and
  whole parsing agree) and, named in this round (G2-3, proceed), `diff-new-ranges.test.ts`, which checks over every
  `.diff` under `fixtures/` that the reader gives the same entries with and without `pythonSourceRanges` once the range
  keys are removed, that an entry given ranges satisfies `keepPythonSourceRanges`, and that the default read gives no
  ranges. `added-py/change.diff` adds a Python source file, so that file gets ranges there; the three checks are
  properties of the reader that hold for any diff it parses, and the fixture set already holds diffs of Python source
  files (`fixtures/test-integrity/TI13/block-pragma-no-cover.diff`). Each new `.diff` must be a valid git diff. The
  tests that list `fixtures/test-integrity/TI13` do not see the new directory.
- **Docs left as they are.** `docs/checks/test-integrity.md`'s TI13 row states what TI13 reports and its levels, which
  stay; the SPEC names only LIMITS, THREAT-MODEL and the CHANGELOG. `AGENTS.md` and `CLAUDE.md` describe what
  `gatherSources()` reads; they are instruction files this plan may not scope, so updating them is a follow-up for a
  person.
- **Outside this pipeline (SPEC Constraints, for the PR):** re-run the precision corpus (the 600 TypeScript and 600
  Python pull requests) and list every difference in the PR body. `scripts/corpus-run.mjs` runs the built CLI
  (`packages/cli/dist/index.js`) in a worktree of each pull request, so the new read runs there and can change a result
  (a respelled or re-indented hint, a widened one); the CLI dist must be built from this change first. Name the three
  narrowed test files in the PR body (AGENTS.md rule 4), with both edits of `gather-subject-sources.test.ts`, the
  reworded title of `ac-secrets-cli.test.ts` and its split recording of `deps.git` and `gitBatch` calls, and state the
  net change in source lines.
