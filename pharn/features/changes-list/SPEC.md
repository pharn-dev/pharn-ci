---
spec_id: changes-list
state: Approved
spec_content_hash: "2dd8cdfcdb1d58c934a16a18b82bc164e5c938e2813e2aa60440b1c69344f2fb"
approved_by: model
spec_template: pharn-default@sha256:0ac964d307ef33dc333d1eae764877b6ea5ae4006fe3fcad4dc54ed58a0478a4
---

## Intent

Linear CORE-466 (L2.2, part of the epic CORE-458). A pharn-ci report says too little about what a change touched.
`diffCoverage.files` lists only the files with at least one coverable added line, and for each of them only the
uncovered lines. A commit that adds the lines 4 to 9 of `src/math.js` and creates `NOTES.md` gives one entry,
`{"path":"src/math.js","coveredLines":3,"coverableLines":4,"uncoveredLines":[6]}`, and `NOTES.md` appears nowhere
in the report (checked on the built CLI on 2026-11-28). The diff parser already knows the added lines of every file
and the report drops them; the positions of the hunks are kept only together with their text, and only for the files
the test-integrity signals read.

The reader of the report that needs this is pharn.dev (pharn-app). It answers "which run added this line" from the
reports it stores, and it has already shipped its side: the intake reader, the table and the matching were built
against the shape decided in CORE-465. So Report v2 must list every changed file of a run with the positions of its
added lines and of its hunks, as numbers only, under exactly the names that reader uses, and in the next pharn-ci
release. No line of code and no text of the diff may leave the job for it.

## Scope

**In scope:**

- An optional top-level `changes` object in `schema/report.v2.json` (additive; the report stays `schemaVersion` 2),
  with a definition for the file entry and one for the hunk, every field described in the schema (what it is, when
  it is present, its cap), marked "since 0.13.0". The TypeScript types of the report match it.
- The diff parser keeps, for every file and with no option, the four numbers of each hunk header (old start, old
  line count, new start, new line count), without any text, for at most 1000 hunks per file, and marks a file whose
  hunks ran past that.
- A pure function of core that builds `changes` from the parsed diff under the rules decided in CORE-465: merging
  the added lines into ranges, the caps on files, ranges, hunks and path length, the size budget, `linesTruncated`
  and `truncated`.
- `check()` writes `changes` on every report whose diff it read (the CLI's local diff, the Action's local diff, the
  Action's compare-API diff, PR-number mode), also for a diff that lists no file, computed from the whole diff
  before any coverage exclusion, ignore setting or file-kind filter. It writes no `changes` when the diff is
  unavailable.
- The upload carries `changes` through its existing code path; a test on the upload's `report.json` shows that the
  paths and numbers are there and that no text of an added line is.
- `docs/output.md` documents the object: its fields, when it is present, its caps, and that the comment and the
  job summary never render it.
- One line under **Unreleased** in `CHANGELOG.md`, under a heading kind that section already has.
- Fixtures for the criteria below under `fixtures/changes/`.
- Every golden `report.json` (`fixtures/golden*/report.json`) and every test that compares a whole report or pins
  the schema or the report types gains `changes` on purpose; the pull request's description says which and why.
- `packages/action/dist` is rebuilt.

**Out of scope (non-goals):**

- Rendering `changes` in the pull request comment or the job summary; `render/markdown.ts` and every golden
  `report.md` stay as they are.
- Any new message code.
- Any config key, CLI flag or Action input that turns `changes` off or filters it.
- The text of `README.md`, `SECURITY.md`, `docs/upload.md`, `docs/safety.md`, `docs/LIMITS.md`,
  `docs/THREAT-MODEL.md` and `docs/MARKETPLACE.md`: CORE-467, a parallel pull request, owns them, the new wording
  of what leaves the job included.
- pharn-app: its reader, its storage and its matching.
- The existing `testIntegrity.changes` object (the tests-changed summary), which keeps its name, place and meaning.
- What `diffCoverage` lists and how the verdict is computed.
- The text excerpts some test-integrity signals already carry (`base`, `head`, `detail`).
- The release itself.

## Acceptance Criteria

- **AC-1** Given seven fixture diffs under `fixtures/changes/`, each the whole diff of one run:
  `added.diff`, which creates `src/new.js` with three lines (hunk header `@@ -0,0 +1,3 @@`);
  `modified.diff`, which changes `src/math.js` in one hunk with the header `@@ -3,2 +3,8 @@` that adds the lines 4
  to 9;
  `rename-edited.diff`, which renames `src/a.ts` to `src/b.ts` and, in one hunk with the header `@@ -1,3 +1,4 @@`,
  adds line 2;
  `rename-pure.diff`, which renames `src/a.ts` to `src/b.ts` and has no hunk;
  `deleted.diff`, which deletes the three-line file `old.txt` (hunk header `@@ -1,3 +0,0 @@`);
  `binary.diff`, which creates `logo.png` and shows it as binary (`Binary files /dev/null and b/logo.png differ`);
  and `unknown-to-coverage.diff`, which creates `db/migrations/0001_init.sql` with two lines (hunk header
  `@@ -0,0 +1,2 @@`) and is run with the coverage report `fixtures/changes/math.info`, which names `src/math.js`
  only
  When `check()` runs on the text of each diff
  Then the `changes` of each report deep-equals an object whose only key is `files`, holding exactly one entry with
  no key besides the ones written here:
  for `added.diff`, `{ "path": "src/new.js", "status": "added", "addedLines": [[1, 3]], "hunks": [{ "oldStart": 0,
  "oldLines": 0, "newStart": 1, "newLines": 3 }] }`;
  for `modified.diff`, `{ "path": "src/math.js", "status": "modified", "addedLines": [[4, 9]], "hunks":
  [{ "oldStart": 3, "oldLines": 2, "newStart": 3, "newLines": 8 }] }`;
  for `rename-edited.diff`, `{ "path": "src/b.ts", "oldPath": "src/a.ts", "status": "renamed", "addedLines":
  [[2, 2]], "hunks": [{ "oldStart": 1, "oldLines": 3, "newStart": 1, "newLines": 4 }] }`;
  for `rename-pure.diff`, `{ "path": "src/b.ts", "oldPath": "src/a.ts", "status": "renamed", "addedLines": [],
  "hunks": [] }`;
  for `deleted.diff`, `{ "path": "old.txt", "status": "deleted", "addedLines": [], "hunks": [{ "oldStart": 1,
  "oldLines": 3, "newStart": 0, "newLines": 0 }] }`;
  for `binary.diff`, `{ "path": "logo.png", "status": "added", "binary": true, "addedLines": [], "hunks": [] }`;
  and for `unknown-to-coverage.diff`, `{ "path": "db/migrations/0001_init.sql", "status": "added", "addedLines":
  [[1, 2]], "hunks": [{ "oldStart": 0, "oldLines": 0, "newStart": 1, "newLines": 2 }] }`, while the
  `diffCoverage.files` of that report holds no entry for `db/migrations/0001_init.sql`
  - verify: integration
- **AC-2** Given `fixtures/changes/two-files.diff`, the diff `git diff --unified=0` gives for a commit that creates
  `NOTES.md` with two lines (hunk header `@@ -0,0 +1,2 @@`) and adds the lines 4 to 9 of `src/math.js` (hunk header
  `@@ -3,0 +4,6 @@`), with `NOTES.md` listed first, and the coverage report `fixtures/changes/math.info`, in which
  four of those six lines of `src/math.js` are coverable and line 6 alone has no hit
  When `check()` runs on that diff and that coverage report
  Then `changes.files` of the report deep-equals, in this order, `{ "path": "NOTES.md", "status": "added",
  "addedLines": [[1, 2]], "hunks": [{ "oldStart": 0, "oldLines": 0, "newStart": 1, "newLines": 2 }] }` and
  `{ "path": "src/math.js", "status": "modified", "addedLines": [[4, 9]], "hunks": [{ "oldStart": 3, "oldLines": 0,
  "newStart": 4, "newLines": 6 }] }`, while `diffCoverage.files` holds exactly one entry, for `src/math.js` with
  `uncoveredLines` equal to `[6]`, and none for `NOTES.md`
  - verify: integration
- **AC-3** Given `fixtures/changes/ranges.diff`, whose one hunk (header `@@ -3,4 +3,8 @@`) adds the lines 4, 5, 6
  and 9 of `src/list.js` and keeps the lines 7 and 8 as context, and `fixtures/changes/no-counts.diff`, whose one
  hunk has the header `@@ -7 +7 @@` and replaces line 7 of `src/one.js`
  When `check()` runs on the text of each diff
  Then the one entry of the first report's `changes.files` has `addedLines` equal to `[[4, 6], [9, 9]]` and `hunks`
  equal to `[{ "oldStart": 3, "oldLines": 4, "newStart": 3, "newLines": 8 }]`, and the one entry of the second
  report's has `hunks` equal to `[{ "oldStart": 7, "oldLines": 1, "newStart": 7, "newLines": 1 }]` and `addedLines`
  equal to `[[7, 7]]`
  - verify: unit
- **AC-4** Given these generated diffs, where the serialized size of a `changes` object is the number of UTF-8
  bytes of `JSON.stringify(changes, null, 2)`:
  (a) 3001 files, each created with one line;
  (b) one file with 1001 hunks, each adding one line, no two of the added lines adjacent;
  (c) one file whose single hunk adds 1001 lines with a context line between every two of them;
  (d) three files, each created with one line, whose paths are 10, 4097 and 4096 UTF-16 code units long, in that
  order, and after them a rename with an edit whose old path is 4097 code units long and whose new path is short;
  (e) 600 files, each created with one line under a path of 4000 characters, and after them one file created with
  one line under a path of 10 characters;
  (f) two files, each created with one line under a short path
  When `check()` runs on the text of each diff
  Then for (a) `changes.files` holds 3000 entries, the first 3000 files of the diff in its order, `changes.truncated`
  is 1 and no entry has a `linesTruncated` key;
  for (b) the entry's `hunks` holds exactly the positions of the first 1000 hunk headers, its `addedLines` exactly
  the first 1000 one-line ranges, its `linesTruncated` is `true`, and `changes` has no `truncated` key;
  for (c) the entry's `addedLines` holds exactly the first 1000 one-line ranges, its `hunks` holds the one hunk, and
  its `linesTruncated` is `true`;
  for (d) `changes.files` holds exactly the file with the 10-unit path and the file with the 4096-unit path, in
  that order, and `changes.truncated` is 2;
  for (e) `changes.files` holds the first k files of the diff in its order for one k below 600, the serialized size
  of `changes` is at most 2,097,152, the same object with the entry of file k+1 appended to `files` and `truncated`
  lowered by one has a serialized size over 2,097,152, `changes.truncated` is 601 minus k, and the last file, the
  one with the short path, is not listed;
  and for (f) `changes.files` holds both files, `changes` has no `truncated` key and neither entry has a
  `linesTruncated` key
  - verify: unit
- **AC-5** Given a generated diff of 3000 files, each with a path of about 300 characters and several separate
  added lines, built so that no single file's entry is larger than 90,000 bytes when serialized and the entries
  together are larger than the size budget, and a coverage report that names every one of those files and has a
  hit on each added line
  When `check()` runs on them in test-integrity mode `block`, the report is serialized the way the CLI and the
  Action write `report.json` (`JSON.stringify(report, null, 2)` and a newline), and the upload bundle is built from
  it
  Then the report's `changes` has a `truncated` of at least 1 and a serialized size (the UTF-8 bytes of
  `JSON.stringify(changes, null, 2)`) over 2,000,000 and at most 2,097,152, and both the serialized report and the
  upload's `report.json` are under 5,242,880 UTF-8 bytes
  - verify: integration
- **AC-6** Given a diff built in the test that adds lines to a JavaScript source file and creates a Markdown file,
  where one added line of each file holds a string in the shape of an AWS access key ID (the secret shape S05,
  assembled at run time) and one added line of each holds a marker word that occurs nowhere else in the inputs,
  neither file being a test file or an agent config file
  When `check()` runs on the diff, the report is serialized with `JSON.stringify(report, null, 2)`, and the upload
  bundle is built from it
  Then `changes.files` of the report and of the upload's `report.json` lists both files, each with the `addedLines`
  ranges that cover the lines holding the two strings, and neither the key-shaped string nor the marker word occurs
  anywhere in the serialized report or in the upload's `report.json`
  - verify: integration
- **AC-7** Given four runs of `check()`: one whose diff is the empty text; one whose diff is unavailable; one whose
  diff is `fixtures/changes/two-files.diff` while the coverage file is missing; and one whose diff is
  `fixtures/changes/two-files.diff` with `fixtures/changes/math.info` and a coverage `exclude` list holding the
  glob `src/**`
  When each report is returned
  Then the first report's `changes` deep-equals `{ "files": [] }`; the second report has no `changes` key and its
  messages hold `DIFF_UNAVAILABLE`; the third report's `changes.files` lists `NOTES.md` and `src/math.js`; and the
  fourth report's `changes.files` deep-equals the two entries the same diff gives without the `exclude` list, while
  its `diffCoverage.files` holds no entry for `src/math.js`
  - verify: integration
- **AC-8** Given a temporary git repository whose base commit holds `src/math.js` and whose head commit creates
  `NOTES.md` with two lines and adds the lines 4 to 9 of `src/math.js`, and the Action's test harness set up for
  the same change twice, once for a pull request whose diff is read through the compare API and once in PR-number
  mode, the compare API answering both with the text `git diff --unified=0` gives for that change
  When `pharn-ci check --format json` runs in the repository and the Action runs in each of the two setups
  Then the report the CLI prints and the `report.json` each Action run writes all carry a `changes` that deep-equals
  `{ "files": [{ "path": "NOTES.md", "status": "added", "addedLines": [[1, 2]], "hunks": [{ "oldStart": 0,
  "oldLines": 0, "newStart": 1, "newLines": 2 }] }, { "path": "src/math.js", "status": "modified", "addedLines":
  [[4, 9]], "hunks": [{ "oldStart": 3, "oldLines": 0, "newStart": 4, "newLines": 6 }] }] }`, and each of the three
  reports passes `expectValidReport`
  - verify: integration
- **AC-9** Given the reports `check()` returns for every fixture diff under `fixtures/changes/`, and five altered
  copies of the `modified.diff` report: one whose file entry has the `status` `copied`, one whose entry has
  `"binary": false`, one whose `addedLines` is `[4]` (a bare number), one whose `changes.truncated` is 0, and one
  whose hunk has an `oldStart` of -1
  When each report is validated against `schema/report.v2.json`
  Then every unaltered report has a `changes` key and passes `expectValidReport`, the description of the schema's
  top-level `changes` property contains `since 0.13.0`, and the schema rejects each of the five altered copies
  - verify: integration

## Constraints

- The shape is an external contract with pharn-app's shipped reader and is final (CORE-465): `changes.files[]` with
  `path`, `oldPath`, `status`, `binary`, `addedLines`, `hunks` and `linesTruncated`, and `changes.truncated`; the
  status values `added`, `modified`, `renamed` and `deleted`; an added-line range as an inclusive 1-based
  `[start, end]` pair, ascending, never overlapping, adjacent lines merged, a single line as `[n, n]`; a hunk as
  `{ "oldStart", "oldLines", "newStart", "newLines" }`, integers of at least 0, as the header gives them, a missing
  count being 1. Nothing is renamed.
- Presence of the optional keys is final too: `oldPath` only on a rename; `binary` only as `true`, on a file the
  diff shows as binary; `linesTruncated` only as `true`, on a file a per-file cap cut; `truncated` only when a cap
  left files out, an integer of at least 1, the number of diff files that are not in `files`.
- `path` is `DiffFile.path` as it is: repo-relative, forward slashes, the new path, and the old path for a deleted
  file. `files` is in the order the diff lists the files.
- The caps are final (CORE-465): at most 3000 files; at most 1000 `addedLines` ranges and at most 1000 `hunks` per
  file, the first 1000 of each being kept; a file whose `path` or `oldPath` is longer than 4096 UTF-16 code units
  is left out; the serialized `changes` object is at most 2 MiB (2,097,152 bytes), files being added in diff order
  and every file from the first one that does not fit being left out.
- `changes` holds paths and numbers only. No line of code and no text of the diff enters the report through it.
- No setting turns `changes` off or hides a file from it: no config key, flag, input, coverage exclusion, ignore
  list or file-kind filter.
- `changes` is absent when the diff is unavailable; the report then carries its `missing` reason as today.
- The pull request comment and the job summary do not render `changes`: every golden `report.md` is byte-identical
  to today's, and `render/markdown.ts` does not change.
- The upload's code path does not change: redaction treats the strings of `changes` like every other string of the
  report, so a path that matches a secret shape is redacted.
- A serialized `report.json` stays under the upload limit of 5 MiB (5,242,880 bytes) with `changes` at its caps.
- The parser's memory stays bounded on a hostile diff: at most 1000 hunk positions are kept per file. What the
  `keepRanges` option and `newRanges` give their current callers does not change.
- AGENTS.md rule 1: `packages/core/src` stays pure (no I/O, no clock, no randomness, no Node type); the byte count
  is made without `TextEncoder` if core's types do not have it.
- AGENTS.md rule 2: within Report v2 only optional fields are added; no field is removed, renamed or retyped; the
  types in `packages/core/src/report.ts` match the schema.
- AGENTS.md rule 3: the change ships with fixtures, and every report a test produces is validated with
  `expectValidReport`.
- AGENTS.md rule 4: no existing test is weakened, skipped or deleted. A golden `report.json`, a whole-report
  comparison or a schema pin changes only by gaining `changes` (for a schema or types pin, only by the new
  definitions), it is regenerated with the repository's own golden step and its diff is reviewed; no comparison is
  loosened.
- AGENTS.md rule 6: no new dependency. Rule 5: no new network call.
- AGENTS.md rule 7: `packages/action/dist` is rebuilt and committed, and the existing bound on the dist's size
  still holds.
- The `CHANGELOG.md` line goes under a heading kind the Unreleased section already has; no new heading kind.
- The files CORE-467 owns are not edited: `README.md`, `SECURITY.md`, `docs/upload.md`, `docs/safety.md`,
  `docs/LIMITS.md`, `docs/THREAT-MODEL.md`, `docs/MARKETPLACE.md`.
- Each criterion is checked by one test whose title starts `AC-<n>:`. The clauses of a criterion that hold today
  already (no `changes` key for an unavailable diff, a schema that rejects an unknown status, a report under 5 MiB,
  no diff text in the output) are asserted inside that one test, next to the clauses that fail before the build.
- A secret-shaped value a test needs is assembled at run time, as the `fixtures/secrets/` templates do, and never
  committed whole, so the required `gitleaks` check stays green.
- In a file whose text the test-integrity signals keep (test files, source modules), every added or removed line
  stays under 400 characters, because this repository checks itself in mode `block`; a long path or a large diff a
  test needs is generated at run time.
- A test of how the work grows with the size of the diff uses `measureGrowth` from `packages/core/test/growth.ts`
  and never a fixed wall-clock budget.

## Assumptions

- The size budget is measured on the indented form, the UTF-8 bytes of `JSON.stringify(changes, null, 2)`. CORE-465
  says "the serialized `changes` object (JSON, UTF-8 bytes)" and gives its purpose: `report.json` stays under 5 MiB.
  The CLI, the Action and the upload all write `report.json` with two-space indentation, in which a range such as
  `[4,9]` takes about nine times its compact bytes, so a budget measured on compact JSON would not keep that
  promise. The indented form is the reading under which the cap and the 5 MiB criterion both hold.
- "Fits" is read as: `files` is the longest prefix of the listable files for which the `changes` object as the
  report carries it (its `truncated` key included) has a serialized size of at most 2,097,152 bytes. That equals
  "stop at the first file that does not fit", because adding an entry always adds more bytes than `truncated` can
  lose.
- The path cap is applied first and a file it leaves out takes no place: the cap of 3000 files and the size budget
  count the files that are listed, in diff order. `truncated` counts every diff file that is not in `files`,
  whichever cap left it out. So `files` is a prefix of the diff's files once the over-long paths are taken out.
- The two per-file caps are independent: `addedLines` keeps its first 1000 ranges and `hunks` its first 1000 hunks,
  and `linesTruncated` is `true` when either list was cut.
- `changes` is present whenever the diff was read, also on a report whose coverage is missing, empty or unmatched;
  CORE-465 ties presence to the diff alone.
- The hunk numbers in AC-2 and AC-8 are the zero-context ones, because the CLI reads `git diff --unified=0`; the
  example `3,2,3,8` of CORE-465 is the same change with context lines, as the compare API may give it, and AC-1's
  `modified.diff` uses it. Both are "as the header gives it".
- The keys are written in the order of CORE-465's example (`path`, `oldPath`, `status`, `binary`, `addedLines`,
  `hunks`, `linesTruncated`; `files` before `truncated`). No criterion depends on key order.
- The file entry and the hunk are closed objects in the schema, like every other object of Report v2; AC-9 asks
  only for the five rejections it names.
- "since 0.13.0" names the next release; the packages are at 0.12.0 today.
- The top-level `changes` and the existing `testIntegrity.changes` are different objects that share a word; only
  the first is added here.
- AC-6 uses a source file and a Markdown file on purpose. Some test-integrity signals already carry short excerpts
  of test code (`base` and `head`, dropped from the upload) and this increment does not change them; its promise
  is that `changes` adds no text.
- The brief names `ac-test-sources-docs` AC-16 and `ac-release030-changelog-shape` AC-2 among the pins to update.
  No test file of either name is in the tree today (`packages/core/test/ac-release-changelog.test.ts` is). The
  plan surveys the live pins (the tests that read `schema/report.v2.json`, hash the schema or the report types, or
  compare a whole report) and lists each one; the names in the brief are a starting list.
- The brief's other named pins exist today: `ac-precision-v030-schema`, `ac-pyparity2-unchanged`,
  `ac-py-index-docs`, `ac-stream-action`, `ac-stream-adapters`, `ac-ts-index-deps-dist`, and the golden folders
  `fixtures/golden`, `golden-accept-clause`, `golden-cobertura`, `golden-exclusions` and `golden-multi`.
- The project's `test` script runs vitest, which PHARN's gate discovery finds, so every criterion has a runner; no
  criterion is verified end to end.
