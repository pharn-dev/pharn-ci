---
spec_id: changes-list
spec_content_hash: "2dd8cdfcdb1d58c934a16a18b82bc164e5c938e2813e2aa60440b1c69344f2fb"
applied_lessons: none
---

## Approach

ADVISORY: this is model work. Nothing below is a guarantee.

A re-plan (`grill-round.mjs current`: round 3, `replan_from: "r2"`). It revises `PLAN.r2.md` for the one finding of
`grill-triage.r2.json`, triaged `replan`:

- **G2-1** (the published upload threshold ignored the nesting of `changes` in `report.json`): the 2 MiB budget is
  measured on `JSON.stringify(changes, null, 2)` on its own, as the SPEC fixes, but `report.json` holds the object one
  level deeper, where every line of it after the first gains two spaces. Round 2 wrote "about 3 MiB (3,145,728 bytes)"
  as 5 MiB minus 2 MiB, which overstates the room left and errs on the side that tells a reader an upload is safe when
  it is not. This round measured it again (Discovery) and derives the figure from the in-report size: at its cap,
  `changes` takes up to about 2.45 MB of `report.json`, so the room left for the rest of the report is about 2.8 MB.
  `docs/output.md` gets that, rounded down to "about 2.6 MiB" so it errs on the warning side, and no exact byte figure
  (step 6). The G1-1 item below and the first risk say the same. Nothing else moves: the cap, the measure of the
  budget, AC-5, the code steps, the fixtures and the files stand as round 2 planned them.

Round 2's re-plan items, which stand as they were except for the corrected figure in G1-1:

- **G1-1** (the 5 MiB claim rested on AC-5's fully covered shape alone): the plan names the limit. The 2 MiB cap
  bounds `changes`, not the report; the rest of the report has no byte cap, so a run whose report without `changes`
  is over about 2.6 MiB can now cross the upload limit (G2-1 corrected this figure). That text goes into
  `docs/output.md` (step 6), the changelog line (step 7, with no figure) and the risks, where the wider reading of the
  SPEC's 5 MiB constraint line is named as a SPEC question.
- **G1-2** (unsafe numbers set `linesTruncated` outside its presence rule, and a skipped header in the middle broke the
  prefix): one rule. A hunk header with a number that is not a safe integer ends that file's `hunks`. A line number
  that is not a safe integer is not listed, and in an entry the reader built such numbers always sort last, so
  `addedLines` stays a prefix too. Neither sets `linesTruncated`, which stays true only when a per-file cap cut a list,
  as the SPEC says. The reader, the builder, the schema descriptions and `docs/output.md` all state this same rule
  (steps 1, 2, 5, 6). Whether that shortfall should carry a mark is named as a SPEC question in the risks. The plan
  does not widen the presence rule on its own.
- **G1-6** (the 400-character check was broader than the SPEC's constraint): step 12 checks only what the SPEC names,
  the files whose text the test-integrity signals keep, which for this change are the hand-written `.ts` files. It
  says plainly that the schema, the docs, the changelog, the fixtures and goldens and the rebuilt bundle are outside
  that check.

Round 2 also took four smaller points: the `path` description says the text is as the diff gives it (G1-3); step 1's
doc comment says why `newRanges` is not reused (G1-5); the six pins the SPEC names are listed as checked and left as
they are (G1-7); and the size-formula test uses a fixed seed (G1-9).

The SPEC (CORE-466) asks for an optional top-level `changes` object in Report v2. It lists every file of the diff with
its added-line ranges and its hunk header positions, paths and numbers only, under the caps and names CORE-465 fixed
with pharn-app.

Three layers, each with one reason to change:

1. **The diff parser keeps the hunk header numbers** (`packages/core/src/diff/unified.ts`). Every entry the reader
   builds gains `hunkHeaders`: the four numbers of each `@@` header exactly as written (a missing count is 1), for every
   file and every status, with no option and no text. At most `MAX_HUNK_HEADERS` (1000) are kept per file, and
   `hunkHeadersCut: true` marks a file with more headers than that. The first header with a number that is not a safe
   integer ends the kept list for that file without a mark (G1-2). The existing `hunks` field (the kept text, used by
   the test-integrity signals only), `keepRanges` and `newRanges` do not change, so their callers get what they get
   today. The internal name is `hunkHeaders` because `DiffFile.hunks` already means the kept text. The report's field
   is still named `hunks`, as CORE-465 decided.
2. **A pure builder** (`packages/core/src/changes.ts`, new): `buildChanges(files: readonly DiffFile[]): ReportChanges`,
   the report types `ReportChanges`, `ReportChangedFile` and `ReportChangeHunk`, and the caps as named constants. It
   merges added lines into ranges, applies the path cap, the per-file caps, the 3000-file cap and the 2 MiB size budget,
   and sets `linesTruncated` and `truncated`. It reads only the `DiffFile` fields it needs and never a text field.
3. **Wiring**: `check()` puts `changes: buildChanges(parsedDiff)` into the `base` object that every report path of
   `check()` spreads. So `changes` is written whenever the diff was read (as text or parsed, an empty diff included)
   and is absent exactly when the diff is unavailable (`parsedDiff === null`). It is computed from `parsedDiff`, the
   whole diff, before the vendored split, the coverage exclusions, the ignore settings and every file-kind filter.
   `buildReport` copies it into the report right after `testIntegrity`. The schema, the docs and the changelog describe
   it.

Nothing in the CLI, the Action, node-io, the upload or the renderer changes:

- Both adapters already pass the reader's own entries: `readDiffChunks` builds them with `createUnifiedDiffReader`,
  the same reader `parseUnifiedDiff` uses.
- The upload serializes the whole report through `buildUploadBundle`, which redacts every string leaf, so a path that
  matches a secret shape is redacted there like every other string.
- `render/markdown.ts` never reads the new key.

**Discovery (P6).** Read live this run (round 3): the SPEC (gate GREEN), `PLAN.r2.md`, `grill-findings.r2.json`,
`grill-triage.r2.json` and `GRILL.r2.md`; `packages/action/src/upload.ts:198` (a `reportJson` over
`UPLOAD_REPORT_MAX_BYTES` gives `too_large`) and `packages/core/src/upload/outcome.ts:5`
(`UPLOAD_REPORT_MAX_BYTES = 5_242_880`); the two writers of `report.json`, `packages/cli/src/main.ts:458` and
`packages/action/src/run.ts:578`, and `packages/core/src/upload/bundle.ts:88`, all of which write
`JSON.stringify(x, null, 2)` and a newline, so `changes` sits one level deep in each; and `docs/output.md`, whose
`## Fix hints` section the new section goes before.

**The in-report size, measured this run (G2-1).** A scratch script (`pharn/.run/changes-inreport-measure.mjs`,
gitignored) filled a `changes` object with entries of one shape up to the 2,097,152-byte standalone budget, then
measured the bytes the same object adds to a report serialized with `JSON.stringify(report, null, 2)`:

| Shape (per file) | Standalone bytes | In-report bytes | Ratio |
| --- | ---: | ---: | ---: |
| 50 two-digit one-line ranges, short path | 2,094,913 | 2,442,282 | 1.166 |
| 500 one-line ranges up to 999, short path | 2,074,698 | 2,407,883 | 1.161 |
| 1000 one-line ranges, short path | 2,091,030 | 2,419,627 | 1.157 |
| 1000 ranges and 1000 hunks, short path | 1,934,886 | 2,155,085 | 1.114 |
| 1000 hunks only | 2,000,014 | 2,192,261 | 1.096 |
| 20 ranges and 20 hunks, 300-character path | 2,094,218 | 2,323,873 | 1.110 |

Short lines with small numbers give the highest ratio; the densest shape measured was about 1.166. At the full budget
that is about 2,445,000 bytes in `report.json`, which leaves about 2,798,000 bytes (about 2.67 MiB) under 5,242,880
for the rest of the report. The plan publishes "about 2.6 MiB", rounded down, because the ratio depends on the shape
and a lower figure only warns earlier. A shape denser than these could take a little more; no exact byte figure is
published, so none has to be defended.

Round 1's plan also reports a throwaway prototype of layers 1 to 3, run outside the project against the full suite.
Neither re-plan re-ran it. Round 1 reported these results:

- With the four golden `report.json` files regenerated and the dist rebuilt, only the existing tests named in
  `## Files` below as pins failed, and only because of the new key.
- Every fixture diff below gave through `check()` exactly the object its criterion names.
- A 3000-file diff shaped like AC-5 gave a `changes` of 2,096,620 bytes (996 files listed, `truncated` 2004), a report
  of 3,635,692 bytes, and a `check()` time of about 0.6 s.
- A first version that re-serialized the whole object after each drop took 87 s on that input. That is why the budget
  is computed per entry.

The G1-2 rule changes only inputs no diff from git or GitHub can hold, and G2-1 changes only text in
`docs/output.md`, so these results still apply.

## Applied lessons

- none — `check-lessons-index.mjs --verdict` printed `NO_CANON` this run: this project has no promoted lessons in
  `pharn/memory-bank/lessons-learned.md`, so there is nothing to apply.

## Steps

1. **`packages/core/src/diff/unified.ts`**
   - Add `export interface DiffHunkHeader { oldStart: number; oldLines: number; newStart: number; newLines: number }`
     and `export const MAX_HUNK_HEADERS = 1000`, each with a doc comment. The interface's comment: the numbers as the
     header gives them, a missing count being 1. The constant's comment: the bound keeps the reader's memory bounded on
     a hostile diff.
   - `DiffFile` gains `hunkHeaders?: DiffHunkHeader[]`.
     - The reader always sets it, as an array. It is empty when the diff shows no hunk for the file (a binary file, a
       pure rename).
     - It is optional in the type so the many hand-built entries in tests stay valid. Its comment says it is "absent
       only on an entry not built by the reader".
     - Its doc comment says why `newRanges` is not reused (G1-5). `newRanges` holds the new side only, is opt-in
       through `keepRanges`, is never set on a deleted file, and has a bound of 5000. `hunkHeaders` holds all four
       numbers, for every file with no option, with a bound of 1000.
   - `DiffFile` also gains `hunkHeadersCut?: true`, set only when the file has more than `MAX_HUNK_HEADERS` hunk headers.
   - `Entry` gains `headers: DiffHunkHeader[]`, `headerCount: number`, `headersStopped: boolean` and
     `headersCut: boolean`, all initialized in `start()`.
   - In the `@@ ` branch, after the regex match: build the header from the raw groups, never from `oldCursor` /
     `cursor` (those are clamped to 1). The groups are `Number(match[1])`, `match[2] === undefined ? 1 :
     Number(match[2])`, `Number(match[3])` and `match[4] === undefined ? 1 : Number(match[4])`. Then:
     - Count the header (`headerCount++`) and set `headersCut` once `headerCount > MAX_HUNK_HEADERS`.
     - If any of the four numbers is not `Number.isSafeInteger`, set `headersStopped`. From then on no header of this
       file is kept, and nothing is marked.
     - Otherwise, push the header when `!headersStopped` and `headers.length < MAX_HUNK_HEADERS`.
     - So `hunkHeaders` is always the first N headers of the file, in diff order, and `hunkHeadersCut` means exactly
       that the per-file cap was passed.
     - Deleted files keep their headers too (`deleted.diff` expects `{1,3,0,0}`).
   - In `finish()`, emit `hunkHeaders: e.headers` and `...(e.headersCut ? { hunkHeadersCut: true } : {})` right after
     `removedCount`. That keeps `newRanges` the last key, which `diff-new-ranges.test.ts` pins and `chunkInputs.ts`'s doc
     states. Nothing else in the entry changes.
   - Update the reader's doc comments: its memory now also holds at most 1000 header positions per file, and a header
     with a number that is not a safe integer ends the file's kept positions.
2. **`packages/core/src/changes.ts`** (new and pure: no I/O, no clock, no Node type). It imports `DiffFile` and
   `MAX_HUNK_HEADERS` from `./diff/unified.js`, and `utf8ByteLength` from `./text.js`, which counts UTF-8 bytes without
   `TextEncoder`.
   - Types, keys in CORE-465's order:
     - `ReportChangeHunk { oldStart; oldLines; newStart; newLines }`
     - `ReportChangedFile { path: string; oldPath?: string; status: "added" | "modified" | "renamed" | "deleted";
       binary?: true; addedLines: [number, number][]; hunks: ReportChangeHunk[]; linesTruncated?: true }`
     - `ReportChanges { files: ReportChangedFile[]; truncated?: number }`
   - Constants: `MAX_CHANGED_FILES = 3000`, `MAX_CHANGED_RANGES = 1000`, `MAX_CHANGED_HUNKS = MAX_HUNK_HEADERS`,
     `MAX_CHANGED_PATH_UNITS = 4096` and `MAX_CHANGES_BYTES = 2_097_152`, each with a doc comment naming CORE-465.
   - `buildChanges(files)` makes one pass over the diff's files, in order:
     1. **Path cap first.** A file whose `path.length` is over 4096, or a `renamed` file whose `oldPath.length` is over
        4096, is skipped and takes no place. It counts in `truncated` only.
     2. **Entry.**
        - `path`, the `DiffFile.path` text as it is (not cleaned).
        - `oldPath`, only when `status === "renamed"`.
        - `status`.
        - `binary: true`, only when the entry has `binary === true`.
        - `addedLines`, built from the file's added line numbers. Keep only the numbers that are safe integers of at
          least 1. Remove repeats and sort ascending (the reader gives them that way already; a hand-built entry may
          not). Merge into inclusive `[start, end]` ranges (adjacent lines merged, a single line as `[n, n]`), then keep
          the first 1000 ranges. In an entry the reader built, the only numbers dropped are those past 2^53 − 1, which
          sort last, so the list stays a prefix (G1-2).
        - `hunks`, a copy of `hunkHeaders ?? []` up to the first position with a number that is not a safe integer of
          at least 0, then the first 1000 of it. This is the reader's rule again, so a hand-built entry cannot break the
          schema either. An entry not built by the reader lists no hunk.
        - `linesTruncated: true`, only when a per-file cap cut a list: more than 1000 ranges, or the entry has
          `hunkHeadersCut`. A dropped unsafe number never sets it (G1-2).
        - A deleted file's `addedLines` is `[]`, as the reader gives it.
     3. **File cap.** Once 3000 entries are listed, stop.
     4. **Size budget, exact and linear.**
        - Definitions, with `size(v)` = `utf8ByteLength(JSON.stringify(v, null, 2))`:
          - `S0 = size({ files: [] })`
          - `d(e) = size({ files: [e] }) - S0`
          - `T(t) = size({ files: [], truncated: t }) - S0` for `t >= 1`, and 0 for `t = 0`
        - For `k >= 1`, the serialized size of `{ files: [e1..ek], truncated: t }` is
          `S0 + d(e1) + ... + d(ek) - 2 * (k - 1) + T(t)`. Each entry after the first adds `",\n"` and drops the frame's
          one-off `"\n"` and `"\n  "`. Round 1's prototype predicted 2,096,620 and measured 2,096,620.
        - Before listing an entry, compute that size with the entry added, taking `t` as the number of diff files that
          would then be left out. If the size is over `MAX_CHANGES_BYTES`, stop.
        - So every file from the first one that does not fit is left out (the prefix rule), and each entry is
          serialized once, which keeps the work linear in the bytes listed.
     5. Return `{ files }`, plus `truncated: files.length - listed` only when that is at least 1.
3. **`packages/core/src/report.ts`**
   - Import the type `ReportChanges` from `./changes.js`.
   - `Report` gains `changes?: ReportChanges`, placed after `testIntegrity`. Its doc comment: since 0.13.0, present when
     the diff was read, absent when it is unavailable, never rendered.
   - `BuildReportInput` gains `changes?: ReportChanges | undefined`.
   - `buildReport` emits `...(input.changes === undefined ? {} : { changes: input.changes })` right after the
     `testIntegrity` block and before `policy`. That position keeps the existing key-order pins green:
     `junit-check.test.ts` wants `flaky` last when there is no `meta`, and `ac-polrules-report.test.ts` wants `policy`
     right before `meta`.
4. **`packages/core/src/check.ts`**: import `buildChanges`. In the `base` object, add
   `changes: parsedDiff === null ? undefined : buildChanges(parsedDiff)`, with a comment: built from the whole diff,
   before the vendored split, the exclusions and the filters, and absent only when the diff is unavailable. Every report
   path of `check()` spreads `base`, so the missing-coverage, empty, unmatched and normal paths all carry it. The
   `diff-unavailable` return does not, because `parsedDiff` is null there.
5. **`schema/report.v2.json`**: add `$defs.changedFile` and `$defs.changedHunk`, and the top-level property `changes`
   after `testIntegrity`. Insert them as text in the file's existing formatting; do not re-serialize the file. A
   description may be one long JSON line (step 12).
   - **`changes`**: `type: object`, `additionalProperties: false`, `required: ["files"]`. Its description starts with
     what the object is and contains `since 0.13.0`. It says:
     - It lists every file the diff of the run lists, in diff order, with the positions of its added lines and hunks:
       paths and numbers only, never a line of code or diff text.
     - It is present whenever the diff was read, also when coverage is missing, empty or unmatched, and it is
       `{ "files": [] }` for an empty diff. It is absent when the diff is unavailable.
     - It is not rendered in the comment or the job summary.
     - The caps: 3000 files; 1000 ranges and 1000 hunks per file; paths over 4096 UTF-16 code units left out; at most
       2,097,152 bytes of `JSON.stringify(changes, null, 2)` in UTF-8, measured on the object on its own, with files
       kept in diff order up to the first one that does not fit.
     - The cap bounds this object, not the report (G1-1); nested in a report it takes more bytes than the measure
       (G2-1). No figure for the report is given here; `docs/output.md` gives it.
     - It is not the same object as `testIntegrity.changes`.
   - **`changes.files`**: an array of `$ref: #/$defs/changedFile`, `maxItems: 3000`.
   - **`changes.truncated`**: integer, `minimum: 1`. Described as the number of diff files not in `files`, present
     only when a cap left files out.
   - **`changedFile`**: closed object, `required: ["path", "status", "addedLines", "hunks"]`. Every field is described
     (what it is, when it is present, its cap):
     - `path` (string): repo-relative, forward slashes, the new path, and the old path for a deleted file. It is the text
       as the diff gives it, after git's quoting is decoded, and is not cleaned, so a reader treats it as data (G1-3).
     - `oldPath` (string): only on a rename.
     - `status`: `enum: ["added", "modified", "renamed", "deleted"]`.
     - `binary`: `const: true`, only on a file the diff shows as binary.
     - `addedLines`: an array, `maxItems: 1000`, of arrays of exactly two integers with `minimum: 1` (`minItems: 2`,
       `maxItems: 2`). Each pair is an inclusive 1-based `[start, end]`; the pairs are ascending, never overlapping,
       with adjacent lines merged. A line numbered past 2^53 − 1 (9,007,199,254,740,991), which no diff git writes, is
       not listed and not marked.
     - `hunks`: an array, `maxItems: 1000`, of `$ref: #/$defs/changedHunk`, the first hunks of the file in diff order. A
       header with a number past 2^53 − 1 ends the list for that file without a mark: that header and every later one
       are not listed.
     - `linesTruncated`: `const: true`, only when a per-file cap cut `addedLines` or `hunks` (more than 1000 ranges, or
       more than 1000 hunk headers in the file).
   - **`changedHunk`**: closed object with the four integer fields, each `minimum: 0` and all required, described as the
     header gives them, a missing count being 1.
   - No `maxLength` on the paths. JSON Schema counts code points, and the upload's redaction may rewrite a path, so a
     length bound could reject a valid uploaded report. The 4096-unit cap stays in the description.
6. **`docs/output.md`**: a new section `## Changed files` before `## Fix hints`, marked since 0.13.0. It covers:
   - the object and its fields, and that `path` is the diff's text, not cleaned;
   - when it is present: whenever the diff was read, `{ "files": [] }` for an empty diff, and absent with
     `DIFF_UNAVAILABLE`;
   - the caps and the prefix rule, and `truncated` and `linesTruncated`;
   - the G1-2 rule: a number past 2^53 − 1 ends the file's `hunks`, or is not listed in `addedLines`, without a mark;
   - that it is computed from the whole diff, before any coverage exclusion, ignore setting or file-kind filter, and
     that no setting turns it off;
   - that it holds paths and numbers only;
   - that the comment and the job summary never render it;
   - that it is a different object from `testIntegrity.changes`;
   - **the size limit (G1-1, corrected by G2-1)**, said plainly, in these points and with no other figure:
     - The 2 MiB budget is measured on `changes` on its own (`JSON.stringify(changes, null, 2)`, UTF-8 bytes).
       `report.json` holds the object one level deeper, where each of its lines gains two spaces, so at its cap it can
       take about 2.45 MB of `report.json`.
     - The 2 MiB cap bounds `changes`, not the report. The rest of the report has no byte cap
       (`diffCoverage.files[].uncoveredLines` is never cut).
     - So a run whose report is over about 2.6 MiB without `changes` can now cross the 5 MiB (5,242,880 bytes) upload
       limit; the exact point depends on how many short lines `changes` holds. Such a run is then not
       [uploaded](upload.md) and gets `UPLOAD_TOO_LARGE`, a warning that moves a passing verdict to warn, where the
       same run uploaded before 0.13.0. The check itself runs in full.
     - Do not write "about 3 MiB" or 3,145,728 bytes, the round 2 figure G2-1 found wrong, and do not add a byte figure
       for the threshold: "about 2.6 MiB" is the measured room (about 2.67 MiB at the densest shape this plan
       measured) rounded down, so it errs on the warning side.

   No other doc file changes. CORE-467 owns README, SECURITY, upload, safety, LIMITS, THREAT-MODEL and MARKETPLACE,
   `docs/LIMITS.md`'s upload-limit item included.
7. **`CHANGELOG.md`**: one bullet under the existing `### Added` of `## [Unreleased]`, naming CORE-466. It describes the
   report's new optional `changes` object: every changed file with its added-line ranges and hunk positions, paths and
   numbers only, capped, and not rendered in the comment. The same bullet says in one clause that the 2 MiB cap bounds
   `changes`, not the whole report (G1-1), and gives no threshold figure; `docs/output.md` carries that.
8. **Fixtures** under `fixtures/changes/`, exactly as in the next section. They are the inputs AC-1, AC-2, AC-3, AC-7
   and AC-9 name. The AC tests are written before the build and read them by these names, so their bytes are part of
   this plan.
9. **The build's own tests** (not AC tests):
   - `packages/core/test/diff-hunk-headers.test.ts` checks the reader:
     - It keeps `hunkHeaders` for added, modified, renamed and deleted files, and none for a binary file or a pure
       rename.
     - A missing count is 1 (`@@ -7 +7 @@`).
     - The numbers are the raw header: `@@ -0,0 +1,3 @@` gives `0,0,1,3`, not the clamped cursor.
     - 1001 hunks keep 1000 and set `hunkHeadersCut`.
     - Five headers whose third has a number past `Number.MAX_SAFE_INTEGER` keep exactly the first two and set no
       `hunkHeadersCut`. 1001 headers whose fifth is unsafe keep the first four and set `hunkHeadersCut`.
     - `parseUnifiedDiff` and `readDiffChunks` give the same entries.
     - With and without `keepRanges`, the `newRanges` and `newRangesCut` values are unchanged, and `newRanges` is still
       the last key.
   - `packages/core/test/changes-build.test.ts` checks `buildChanges` on hand-built entries:
     - Unsorted and repeated added lines merge correctly.
     - An added line of 2^53 or more after safe lines leaves the safe lines' ranges and sets no `linesTruncated`.
     - A `hunkHeaders` list with an unsafe or negative position in the middle lists only the positions before it and
       sets no `linesTruncated`.
     - 1001 ranges, or `hunkHeadersCut`, set `linesTruncated`.
     - `oldPath` appears only on a rename, even when a modified entry's `oldPath` differs. `binary` appears only when
       true.
     - An entry without `hunkHeaders` lists no hunk.
     - The size formula equals the real serialized size on shapes from a fixed-seed generator (the seeded `mulberry32`
       already used in `packages/core/test/ac-p11-monotone.test.ts`), plus an enumerated list of edge shapes:
       multi-byte and astral paths, a lone surrogate, control characters (G1-9).
     - A growth case with `measureGrowth` from `packages/core/test/growth.ts` (doubling the file count about doubles the
       work), never a wall-clock budget.
   - Every report these tests produce through `check()` is validated with `expectValidReport`.
10. **Existing pins, updated on purpose.** Each change carries a one-line comment naming CORE-466, and the PR
    description lists each one and why.
    - **Golden snapshots.** Regenerate `fixtures/golden/report.json`, `fixtures/golden-cobertura/report.json`,
      `fixtures/golden-exclusions/report.json` and `fixtures/golden-multi/report.json` with the repository's golden
      step (`pnpm test -u`), then review the diff. Each file gains only the `changes` object after `testIntegrity`.
      Every `report.md`, `fixtures/golden-accept-clause/*.md` included, stays byte-identical. If `-u` rewrites any
      other file, revert that file and stop: it is not in scope.
    - **`fixtures/coverage-paths/package-relative/report.json` and `report-warn.json`.**
      `ac-paths-unmatched-check.test.ts` compares them with `toBe`, and `-u` does not rewrite them. Add the `changes`
      object `check()` now writes, after `testIntegrity`, and nothing else. Produce it by running the test's own
      `check()` call and writing the result with the Write tool.
    - **New helper `packages/core/test/without-changes.ts`.**
      - `withoutChanges(report)` returns a shallow copy without the top-level `changes` key and removes nothing else.
      - `withoutChangesJson(text)` does the same on a `report.json` text and writes it back as
        `JSON.stringify(x, null, 2)` and a newline, the way the goldens are written.
      - Because `changes` sits after `testIntegrity` and every other key keeps its order, removing it gives back the
        base bytes.
    - **The digest pins of the goldens** apply that helper before hashing and keep their constants unchanged:
      - `packages/action/test/ac-accept-signoff-default-golden.test.ts`,
        `packages/action/test/ac-accept-signoff-regression.test.ts` and
        `packages/core/test/ac-policy3-unchanged.test.ts`: each becomes `withoutFixJson(withoutChangesJson(...))`.
      - `packages/core/test/ac-verdict-callout-data.test.ts`, `packages/core/test/ac-header-logo-data.test.ts` and
        `packages/core/test/ac-comment-bold-data.test.ts`: their `asV1File` also destructures `changes` out, as it
        does `testIntegrity`.
      - `packages/core/test/ac-paths-partial.test.ts`: the `toV1` input and the golden-exclusions hash.
      - `packages/core/test/ac-format-golden.test.ts`: the `v1Shape` destructure.
      - No comparison is loosened. Each digest still pins every byte it pinned. The golden snapshot tests and
        `ac-format-golden`'s `asFile(report)` / `fixture(...)` equality still compare the whole report, `changes`
        included, byte for byte.
    - **`packages/core/test/unified.test.ts`**: the five full-entry `toEqual` expectations (the five tests that failed
      on round 1's prototype) gain the `hunkHeaders` each entry now carries, with a comment like the existing P14 one
      saying why. No other expectation changes.
    - **The six pins the SPEC's Assumptions name**, checked and left as they are (G1-7):
      `packages/core/test/ac-precision-v030-schema.test.ts`, `packages/action/test/ac-pyparity2-unchanged.test.ts`,
      `packages/core/test/ac-py-index-docs.test.ts`, `packages/action/test/ac-stream-action.test.ts`,
      `packages/cli/test/ac-stream-adapters.test.ts` and `packages/core/test/ac-ts-index-deps-dist.test.ts`.
      - All six existed when round 2 listed them.
      - Per round 1's full-suite prototype run, none failed.
      - Per the round 1 triage, only `ac-precision-v030-schema` (in a comment) and `ac-py-index-docs` (hashing
        `schema/report.v1.json`, which is not touched) name a file this change edits.
      - They are under `### Explicitly not touched`. If one fails in the build, that is a re-plan (risks).
11. **`packages/action/dist/index.js`**: `pnpm build` (AGENTS.md rule 7). Round 1's prototype reported that the
    rebuilt dist kept the dist-size and freshness tests green.
12. **Check.** Run `pnpm lint` and the full `pnpm test`. Then apply the SPEC's 400-character constraint where the SPEC
    puts it (G1-6). It covers the files whose text the test-integrity signals keep (`keepSignalFileText`: test files,
    JS/TS/Python source files, workflows, `package.json`, pytest config, the pharn-ci config). In this change those are
    the hand-written `.ts` files:
    - `packages/core/src/diff/unified.ts`, `packages/core/src/changes.ts`, `packages/core/src/report.ts` and
      `packages/core/src/check.ts`;
    - the new and edited test files under `packages/*/test/` named in `## Files`;
    - the AC test files of `AC-TESTS.md`.

    Every line of each new one, and every added or removed line of each edited one, is under 400 characters (for
    example `awk 'length > 400'` over each new file and over the `+`/`-` lines of `git diff -U0` for each edited one).
    Outside that check, and allowed to keep or add long lines:
    - `schema/report.v2.json` (its one-line descriptions);
    - `docs/output.md` (its table rows);
    - `CHANGELOG.md`;
    - the fixtures and the regenerated or committed `report.json` files;
    - the rebuilt `packages/action/dist/index.js`, a generated bundle that already holds long lines. The repository's
      own block-mode run judges it as it does on every rebuild.

## Fixture contents (`fixtures/changes/`)

Every file ends with one newline. Write the diff texts as below, byte for byte; the leading space of a context line is
part of it. Round 1 reported that each one, run through `check()` on the prototype with `math.info` and `files.txt`,
gave exactly the object its criterion names.

`README.txt`: one paragraph saying these are the CORE-466 inputs for the `changes` object and which tests read them.

`files.txt` (the tracked files a test passes as `repoFiles`, so `math.info` matches a tracked file):

```text
NOTES.md
db/migrations/0001_init.sql
logo.png
src/b.ts
src/list.js
src/math.js
src/new.js
src/one.js
```

`math.info` (lines 4, 5, 6 and 8 of the added 4 to 9 are coverable; line 6 alone has no hit):

```text
TN:
SF:src/math.js
DA:3,1
DA:4,1
DA:5,1
DA:6,0
DA:8,1
DA:10,1
LF:6
LH:5
end_of_record
```

`added.diff`:

```diff
diff --git a/src/new.js b/src/new.js
new file mode 100644
index 0000000..5b1c3a2
--- /dev/null
+++ b/src/new.js
@@ -0,0 +1,3 @@
+export function double(n) {
+  return n * 2;
+}
```

`modified.diff`:

```diff
diff --git a/src/math.js b/src/math.js
index 1d2e3f4..5a6b7c8 100644
--- a/src/math.js
+++ b/src/math.js
@@ -3,2 +3,8 @@
 export function add(a, b) {
+  if (typeof a !== "number") {
+    throw new TypeError("a must be a number");
+  }
+  if (typeof b !== "number") {
+    throw new TypeError("b must be a number");
+  }
   return a + b;
```

`rename-edited.diff`:

```diff
diff --git a/src/a.ts b/src/b.ts
similarity index 80%
rename from src/a.ts
rename to src/b.ts
index 1a2b3c4..5d6e7f8 100644
--- a/src/a.ts
+++ b/src/b.ts
@@ -1,3 +1,4 @@
 export const a = 1;
+export const extra = 4;
 export const b = 2;
 export const c = 3;
```

`rename-pure.diff`:

```diff
diff --git a/src/a.ts b/src/b.ts
similarity index 100%
rename from src/a.ts
rename to src/b.ts
```

`deleted.diff`:

```diff
diff --git a/old.txt b/old.txt
deleted file mode 100644
index 7c4a013..0000000
--- a/old.txt
+++ /dev/null
@@ -1,3 +0,0 @@
-first
-second
-third
```

`binary.diff`:

```diff
diff --git a/logo.png b/logo.png
new file mode 100644
index 0000000..9f2c1e4
Binary files /dev/null and b/logo.png differ
```

`unknown-to-coverage.diff`:

```diff
diff --git a/db/migrations/0001_init.sql b/db/migrations/0001_init.sql
new file mode 100644
index 0000000..2e7d9b1
--- /dev/null
+++ b/db/migrations/0001_init.sql
@@ -0,0 +1,2 @@
+CREATE TABLE users (id INTEGER PRIMARY KEY);
+CREATE INDEX users_id ON users (id);
```

`two-files.diff` (the `git diff --unified=0` form, `NOTES.md` first):

```diff
diff --git a/NOTES.md b/NOTES.md
new file mode 100644
index 0000000..3c2b1a0
--- /dev/null
+++ b/NOTES.md
@@ -0,0 +1,2 @@
+# Notes
+The math helpers check their arguments.
diff --git a/src/math.js b/src/math.js
index 1d2e3f4..5a6b7c8 100644
--- a/src/math.js
+++ b/src/math.js
@@ -3,0 +4,6 @@ export function add(a, b) {
+  if (typeof a !== "number") {
+    throw new TypeError("a must be a number");
+  }
+  if (typeof b !== "number") {
+    throw new TypeError("b must be a number");
+  }
```

`ranges.diff` (adds lines 4, 5, 6 and 9; lines 7 and 8 are context):

```diff
diff --git a/src/list.js b/src/list.js
index 3c4d5e6..7f8a9b0 100644
--- a/src/list.js
+++ b/src/list.js
@@ -3,4 +3,8 @@
 export function first(list) {
+  if (list.length === 0) {
+    return undefined;
+  }
   return list[0];
 }
+// last returns the final item.
 export function last(list) {
```

`no-counts.diff`:

```diff
diff --git a/src/one.js b/src/one.js
index 0a1b2c3..4d5e6f7 100644
--- a/src/one.js
+++ b/src/one.js
@@ -7 +7 @@ export const name = "one";
-export const answer = 41;
+export const answer = 42;
```

## Files

- `packages/core/src/diff/unified.ts` — `DiffHunkHeader`, `MAX_HUNK_HEADERS`, `DiffFile.hunkHeaders` and `hunkHeadersCut`, kept by the reader for every file with no option and no text; the first unsafe header ends the kept list without a mark; `keepRanges`/`newRanges` unchanged.
- `packages/core/src/changes.ts` — new: the `changes` report types, the CORE-465 caps and the pure `buildChanges` (ranges, path cap, per-file caps, file cap, exact linear size budget, `linesTruncated` only on a per-file cap cut, `truncated`).
- `packages/core/src/report.ts` — `Report.changes`, `BuildReportInput.changes`, emitted right after `testIntegrity`.
- `packages/core/src/check.ts` — `changes: buildChanges(parsedDiff)` in the shared `base`, absent only when the diff is unavailable.
- `schema/report.v2.json` — the optional top-level `changes` (since 0.13.0) and `$defs.changedFile` / `$defs.changedHunk`, every field described, the unsafe-number rule and the cap-bounds-`changes`-not-the-report sentence included.
- `docs/output.md` — the new `## Changed files` section, with the unsafe-number rule and the upload size limit derived from the in-report size (about 2.6 MiB, G2-1).
- `CHANGELOG.md` — one bullet under the Unreleased `### Added`, naming CORE-466.
- `fixtures/changes/README.txt` — what the fixtures are and which tests read them.
- `fixtures/changes/files.txt` — the tracked files for `repoFiles`.
- `fixtures/changes/math.info` — lcov for `src/math.js`: lines 4, 5, 6, 8 coverable, line 6 without a hit.
- `fixtures/changes/added.diff` — creates `src/new.js` (3 lines).
- `fixtures/changes/modified.diff` — `@@ -3,2 +3,8 @@` adding lines 4 to 9 of `src/math.js`.
- `fixtures/changes/rename-edited.diff` — `src/a.ts` to `src/b.ts`, adding line 2.
- `fixtures/changes/rename-pure.diff` — `src/a.ts` to `src/b.ts`, no hunk.
- `fixtures/changes/deleted.diff` — deletes the three-line `old.txt`.
- `fixtures/changes/binary.diff` — creates the binary `logo.png`.
- `fixtures/changes/unknown-to-coverage.diff` — creates `db/migrations/0001_init.sql` (2 lines).
- `fixtures/changes/two-files.diff` — the zero-context diff creating `NOTES.md` and adding lines 4 to 9 of `src/math.js`.
- `fixtures/changes/ranges.diff` — one hunk adding lines 4, 5, 6 and 9 of `src/list.js`.
- `fixtures/changes/no-counts.diff` — `@@ -7 +7 @@` replacing line 7 of `src/one.js`.
- `fixtures/golden/report.json` — regenerated golden: gains `changes` only.
- `fixtures/golden-cobertura/report.json` — regenerated golden: gains `changes` only.
- `fixtures/golden-exclusions/report.json` — regenerated golden: gains `changes` only.
- `fixtures/golden-multi/report.json` — regenerated golden: gains `changes` only.
- `fixtures/coverage-paths/package-relative/report.json` — committed `check()` output: gains `changes` only.
- `fixtures/coverage-paths/package-relative/report-warn.json` — committed `check()` output: gains `changes` only.
- `packages/core/test/without-changes.ts` — new test helper: `withoutChanges` and `withoutChangesJson`, removing only the top-level `changes`.
- `packages/core/test/diff-hunk-headers.test.ts` — new: the reader's `hunkHeaders` and `hunkHeadersCut`, the unsafe-header prefix rule, and `newRanges` unchanged.
- `packages/core/test/changes-build.test.ts` — new: `buildChanges` on hand-built entries, the unsafe-number rule, the exact size formula on a fixed seed, and a `measureGrowth` case.
- `packages/core/test/unified.test.ts` — pin: the five full-entry expectations gain `hunkHeaders`.
- `packages/core/test/ac-policy3-unchanged.test.ts` — pin: golden digests taken without `changes`.
- `packages/core/test/ac-verdict-callout-data.test.ts` — pin: `asV1File` takes `changes` out with `testIntegrity`.
- `packages/core/test/ac-header-logo-data.test.ts` — pin: `asV1File` takes `changes` out with `testIntegrity`.
- `packages/core/test/ac-comment-bold-data.test.ts` — pin: `asV1File` takes `changes` out with `testIntegrity`.
- `packages/core/test/ac-paths-partial.test.ts` — pin: the v1 digests taken without `changes`.
- `packages/core/test/ac-format-golden.test.ts` — pin: the v1-shape digest taken without `changes`.
- `packages/action/test/ac-accept-signoff-default-golden.test.ts` — pin: the golden digest taken without `changes`.
- `packages/action/test/ac-accept-signoff-regression.test.ts` — pin: the golden `report.json` digest taken without `changes`.
- `packages/action/dist/index.js` — the bundle, refreshed by `pnpm build` (AGENTS.md rule 7).

### Explicitly not touched

- `packages/core/src/render/markdown.ts` — `changes` is never rendered; every golden `report.md` stays byte-identical.
- `fixtures/golden/report.md` — unchanged, like every other `report.md` and `fixtures/golden-accept-clause/*.md`.
- `schema/report.v1.json` — the earlier version; its digest pins stay green.
- `packages/core/src/upload/bundle.ts` — the upload path does not change; it already redacts every string leaf.
- `packages/core/src/upload/outcome.ts` — `too_large` and `UPLOAD_TOO_LARGE` stay as they are; step 6 only documents them for `changes`.
- `packages/action/src/upload.ts` — no new call, no new field handling, the same 5 MiB check.
- `packages/core/src/chunkInputs.ts` — `readDiffChunks` already uses the same reader; its options do not change.
- `packages/core/src/diffCoverage.ts` — what `diffCoverage` lists and the verdict do not change; `uncoveredLines` stays uncapped (a SPEC non-goal).
- `packages/core/src/index.ts` — no new export is needed.
- `packages/core/test/without-fix.ts` — reused as it is; the new helper sits in its own file.
- `packages/core/test/diff-new-ranges.test.ts` — stays green as it is (`newRanges` is still the last key).
- `packages/core/test/junit-check.test.ts` — stays green as it is (`changes` sits before `policy`, so `flaky` is still last).
- `packages/core/test/ac-polrules-report.test.ts` — stays green as it is (`policy` still right before `meta`).
- `packages/core/test/ac-precision-v030-schema.test.ts` — a pin the SPEC names; checked, stays as it is.
- `packages/action/test/ac-pyparity2-unchanged.test.ts` — a pin the SPEC names; checked, stays as it is.
- `packages/core/test/ac-py-index-docs.test.ts` — a pin the SPEC names; hashes `schema/report.v1.json`, which is not touched.
- `packages/action/test/ac-stream-action.test.ts` — a pin the SPEC names; checked, stays as it is.
- `packages/cli/test/ac-stream-adapters.test.ts` — a pin the SPEC names; checked, stays as it is.
- `packages/core/test/ac-ts-index-deps-dist.test.ts` — a pin the SPEC names; checked, stays as it is.
- `packages/cli/src/main.ts` — passes the reader's entries as today.
- `packages/action/src/run.ts` — passes the reader's entries or the compare-API text as today.
- `packages/node-io/src/gatherSources.ts` — nothing new is read.
- `README.md` — owned by CORE-467.
- `SECURITY.md` — owned by CORE-467.
- `docs/upload.md` — owned by CORE-467.
- `docs/safety.md` — owned by CORE-467.
- `docs/LIMITS.md` — owned by CORE-467, its upload-limit item included.
- `docs/THREAT-MODEL.md` — owned by CORE-467.
- `docs/MARKETPLACE.md` — owned by CORE-467.
- `pharn/features/changes-list/AC-TESTS.md` — the AC test mapping; never in the build's scope.

## Acceptance mapping

- **AC-1** (seven fixture diffs, one entry each):
  - The reader keeps the raw header numbers for every status (step 1).
  - `buildChanges` writes `oldPath` only on a rename, `binary` only when true, and `[]` added lines for deleted and
    binary files (step 2).
  - `check()` builds it from the whole diff, so `db/migrations/0001_init.sql` is listed while `diffCoverage.files` has
    no entry for it (step 4).
  - The fixtures are in the section above; round 1 verified each one on the prototype.
- **AC-2** (`two-files.diff`, zero-context): diff order is kept, and the header is the raw `3,0,4,6` (step 1).
  `diffCoverage` is unchanged, so it lists only `src/math.js`, with `uncoveredLines` `[6]`.
- **AC-3** (`ranges.diff`, `no-counts.diff`): range merging keeps `[4, 6]` and `[9, 9]` apart across the context
  lines, and a missing count is 1 (steps 1, 2).
- **AC-4** (generated caps):
  - (a) the 3000-file cap and `truncated`;
  - (b) the reader keeps 1000 headers and marks the cut (`hunkHeadersCut`, a per-file cap), and the builder keeps 1000
    ranges and sets `linesTruncated`;
  - (c) 1000 ranges kept from one hunk;
  - (d) the path cap is applied first, on `path` and on a rename's `oldPath`, and an over-long file takes no place;
  - (e) the exact linear budget with the prefix rule. The k+1 check holds because the formula equals
    `JSON.stringify(changes, null, 2)` byte for byte;
  - (f) no cap is hit, so no key is set.

  All numbers in these diffs are safe integers, so the G1-2 rule never applies.
- **AC-5** (3000 files over the budget, block mode, upload):
  - The budget stops at the first file that does not fit, so the size is over 2,097,152 minus one entry (at most
    90,000 bytes), and so over 2,000,000.
  - The rest of this report is small because every added line is covered. Round 1's prototype gave 2,096,620 bytes for
    `changes` and 3,635,692 for the report, under 5,242,880. That report figure already includes the nesting G2-1
    names, because it is the size of the serialized report.
  - The upload path is unchanged (steps 2.4, 4).
  - What AC-5 does not show, a poorly covered run, is the limit step 6 names (risks).
- **AC-6** (a key-shaped string and a marker word on added lines): the builder reads only paths and numbers, never a
  text field, so neither string reaches `changes`. The upload copies the report as it is (steps 2, 4).
- **AC-7** (empty, unavailable, missing coverage, `exclude: src/**`):
  - `changes` sits in `base` and is built from `parsedDiff` before every exclusion.
  - On the unavailable path `parsedDiff === null`, and that path returns before `base` matters.
  - An empty diff gives `{ "files": [] }` (step 4).
- **AC-8** (the CLI on a real repository, the Action through the compare API and in PR-number mode): both adapters feed
  the same reader (`readDiffChunks`, or `{ text }` into `parseUnifiedDiff`), and `report.json` is the serialized report,
  so no adapter change is needed (Approach). The schema change keeps all three reports valid (step 5).
- **AC-9** (schema): the closed `changedFile` and `changedHunk` defs, the status enum, `binary` and `linesTruncated` as
  `const: true`, ranges as arrays of two integers of at least 1, `truncated` of at least 1, hunk numbers of at least 0,
  and the `since 0.13.0` description (step 5).

## Risks & open questions

- **SPEC question: the reach of the 5 MiB constraint (G1-1, figure corrected by G2-1).** The SPEC's constraint line
  says a serialized `report.json` stays under 5 MiB "with `changes` at its caps".
  - This plan meets that line in the shape AC-5 checks: `changes` at its 2 MiB cap, plus the rest of a report whose
    added lines are covered.
  - It cannot meet it for every run. The rest of the report has no byte cap (`diffCoverage.files[].uncoveredLines`,
    `packages/core/src/diffCoverage.ts`), and the SPEC puts both what `diffCoverage` lists and the 2 MiB budget out of
    this increment's reach (non-goals; Constraints; Assumptions).
  - The budget is measured on `changes` on its own, as the SPEC's Assumptions fix, but nested in `report.json` the
    object takes up to about 1.17 times that (about 2.45 MB at the cap, measured this run on the densest shapes). So a
    run whose report without `changes` is over about 2.6 MiB (the measured room of about 2.67 MiB, rounded down) can
    now cross the limit. Its upload is then skipped as `too_large` (`packages/action/src/upload.ts:198`), with an
    `UPLOAD_TOO_LARGE` warning that moves a passing verdict to warn (`packages/core/src/upload/outcome.ts`), where the
    same run uploaded before.
  - The threshold is a measurement over the shapes this plan tried, not a bound: a denser shape could leave a little
    less room. That is why `docs/output.md` gets a rounded-down "about" figure and no byte number (step 6).
  - The plan names this as a limit (step 6, step 7) and does not change the cap.
  - Whether the narrow reading is what the human meant, or whether a follow-up should bound the rest of the report,
    measure the budget on the nested form, or let the budget shrink to the room left under 5 MiB (each a change to
    CORE-465's contract or to the SPEC's Assumptions), is a SPEC question for the human.
  - `docs/LIMITS.md`'s upload-limit item is CORE-467's to update; CORE-467 should take the corrected figure, not
    "about 3 MiB", if it states one.
- **SPEC question: marking an unsafe-number shortfall (G1-2).**
  - A hunk header or an added line numbered past 2^53 − 1 cannot be written "as the header gives it" in JSON without
    losing precision, and a number past about 1.8e308 becomes `null`.
  - This plan keeps both lists a prefix and drops such numbers without a mark, because the SPEC allows
    `linesTruncated` only "on a file a per-file cap cut".
  - Marking the shortfall with `linesTruncated` would widen that presence rule, which is the human's call, not this
    plan's.
  - No diff from git or from GitHub's compare API can hold such a number (no file has 2^53 lines). Only a hand-made diff
    text passed to `check()` can.
  - Round 2's grill noted a leftover, not raised as a finding: after an unsafe header in the middle of a file,
    `addedLines` still lists the safe lines of later hunks while `hunks` stops, so the two lists can disagree for that
    file with no mark. Each list is still a prefix of itself. Only a hand-made diff reaches it.
- **Changed tests beyond the goldens.** The SPEC names golden `report.json` files, whole-report comparisons and schema
  pins as the tests that may change. This plan also edits `unified.test.ts` (five parser-output expectations gain
  `hunkHeaders`) and the digest pins listed in step 10 (they hash a golden or a report).
  - Each change only adds what the new field put there, or takes out exactly the new key before a digest whose
    constant stays the same. None is skipped or deleted.
  - The grill should confirm this reads as "fixing a pin", not "loosening a comparison" (AGENTS.md rule 4).
  - The alternative for the digests, re-pinning the constants to new values, would drop the "as at the base commit"
    meaning those constants carry, so the plan follows the `withoutFix` precedent instead.
- **A pin the prototype did not reach.** Round 1's prototype ran the whole suite once, so the list above is what the
  tree held then. If the build meets another existing test that fails only because of the new key or field, it cannot
  edit that file, because the file is not in scope. That is a re-plan, not a workaround.
- **Hand-built `parsed` diffs.** An entry passed to `check()` as `{ parsed }` that the reader did not build has no
  `hunkHeaders`, so its `changes` entry lists no hunk. Both adapters pass reader-built entries, so no real run is
  affected. The doc comment and `changes-build.test.ts` state this.
- **`docs/THREAT-MODEL.md` and the merge order.** AGENTS.md asks that a change adding data that leaves the job update
  the threat model in the same PR. The SPEC gives that wording to CORE-467 (a parallel pull request), so this plan does
  not touch it. The two pull requests should land in the same release. The merge order is for whoever merges them, as
  the round 1 triage of G1-8 says.
- **For `/pharn-test`.**
  - The AC tests read the fixtures above by name before the build writes them, so they fail on a missing file until
    then. That is expected for the red run.
  - Generated diffs (AC-4, AC-5, AC-6) and long paths are built at run time. The AWS-key shape of AC-6 is assembled at
    run time from parts, never committed whole.
  - Every line a test file adds stays under 400 characters (step 12).
  - AC-5's 3000-file `check()` took about 0.6 s on round 1's prototype, but a test that builds and serializes it may
    still want a timeout above vitest's default 5 s.
- **Key position.** `changes` sits after `testIntegrity` (before `policy`) because two existing tests pin the position
  of `flaky` and `policy`. CORE-465's example does not fix the top-level position, and no criterion depends on it.
