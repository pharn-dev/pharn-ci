---
spec_id: ti12-py-changed-definition-3
spec_content_hash: 2b16857cb73b3d789c5d190fd46bfffbaea2efa2de398bbd8ea4c9a3265b8a59
applied_lessons: none
---

## Approach

ADVISORY model work, derived from the Approved SPEC (CORE-643, third run) and from today's tree (base `2af2e405`),
read this run. `grill-round current` printed `replan_from: "r2"`, so this is a re-plan of round 2's plan
(`PLAN.r2.md`), revised for the three findings `grill-triage.r2.json` marks `replan` (G2-1, G2-2, G2-3). The archives
are DATA (P2); each claim taken from them was checked again against the live tree this run (`mockTargets.ts`
`resolveMock` and `changedSources`, `ti12.ts` `targetsOf` and `detectTI12`, `pythonIndexScript.ts` `import_aliases`
and `main`, `pythonOutcome.ts` line 67, `pythonIndex.ts` line 126 and the constants of `unified.ts` re-read). Every
other part of round 2's plan stands as it was.

What this revision changes:

- **G2-1, a plain `import a.b`.** Round 2 stored it as module `a`, so a followed `a.b.f` was searched down to depth 1
  and could be answered by a changed `a/__init__.py` while `a/b.py` was untouched, against the SPEC's "never shorter
  than the module the import names". A binding now always carries the full dotted name the statement names, in
  `module`, and a new boolean `plain` that is true only for an `import` without `as` (step 5). The bound name stays
  the first part (`import a.b` binds `a`, as the SPEC says). For a plain binding the dotted name followed is `a` and
  the parts left, and the shortest prefix searched is the number of leading parts that name shares with the imported
  name: Python imports every package on the way to the named module, so each such prefix is a module the statement
  itself names. A rest that continues with `b` is searched no shorter than `a.b`; a rest that leaves the imported name
  (`a.c.f`) is looked up in package `a`, as before. `import a.b as a` is not plain: `a` stands for `a.b` (step 13).
  The step 13 sentence and the step 26 `docs/LIMITS.md` words are made true for this form, and step 25 pins it.
- **G2-2, the output budget's unit.** Every size the script's output budget adds up is the length in bytes of the piece
  encoded as the script writes it, UTF-8 with errors replaced: the test entries, the source entries, the refusals
  reserved and the `[`, `,` and `]` separators (step 18). Core's 64 MiB cap and the spawn's `maxBuffer` are UTF-8
  bytes too. The budgets test gains a case whose non-ASCII names make a character count fit and a byte count not
  (step 25).
- **G2-3, no path is hashed inside a lookup.** The changed-file index now gives every changed file an integer id once,
  when it is built (step 12). The trie answers ids, the lookup's per-file tables are an array indexed by id, the memo's
  outer level is an array indexed by id, and TI12's per-file target maps and its moved set are keyed by id (steps 13
  and 14). A path string is hashed only while the index and the lookup are built, once per path, and read back from the
  id when a finding is written. The uncharged-work list and the sentence that each charged unit pays for a constant
  amount of work say so, and a long changed path joins the budget case and the growth test.

Kept from rounds 1 and 2, as the stopped second run's three grill rounds and this run's two narrowed it:

- **D8, the owner's choice.** The hunk ranges are opt-in on `readDiffChunks`: a new `ReadDiffOptions` field asks for
  them, the CLI and the Action pass it, and a caller that does not pass it gets exactly today's output. So
  `packages/core/test/ac-stream-diff.test.ts` and every other comparison of `readDiffChunks` with `parseUnifiedDiff`
  stay as they are, and no existing test needs an edit for the ranges.
- **The linear module search (G1-1).** Today's search joins `parts.slice(0, k)` for every `k`; it is replaced by a walk
  over a trie of the changed paths, built once per `detectTI12` call, with the same candidates in the same order and
  the same result for every input, pinned against a verbatim copy of today's loop (step 12).
- **Ranges absent on an added file (G1-2).** `changedLinesOf` answers `"unknown"` for any entry without `newRanges`, or
  with `newRangesCut`, before it looks at the status (step 4).
- **The fixed budget (G1-3, G1-7).** A fixed number of charged units per call, `LOOKUP_BUDGET_UNITS = 2^25`, which no
  input grows, with its arithmetic called an estimate and not a bound (step 13).
- **The script's grammar.** The script's own text stays valid Python 3.8 grammar (the existing pin). The source pass
  parses file text exactly as `build()` does today, `ast.parse(text, "<pharn-ci-python-index>")` with no
  `feature_version`, so a source with syntax newer than 3.8 is read when the runner's Python accepts it. The script uses
  no standard-library call newer than 3.8 (no `ast.unparse`, no `str.removeprefix`).
- **The criteria this SPEC adds:** AC-13 (an added file and a rename with no hunk), AC-14 (a changed package
  `__init__.py` beside an untouched imported module), AC-19 (the opt-in reader) and AC-21 (the Action's `run()`).
- **The indexer call keeps its arity when no source changes.** `gatherSources` calls the indexer with a second argument
  only when at least one changed Python source file was read, so every existing fake and every assertion on what the
  indexer was called with sees exactly today's call.
- **`docs/development.md` is not edited.** Its `packages/node-io` table row is 383 characters today and a table row
  cannot be wrapped, so the clause would break the SPEC's 400-character rule. The SPEC does not list that file (Risks).

Today TI12 resolves a Python patch target in `packages/core/src/signals/mockTargets.ts` `resolveMock`. It finds the
changed file F that the longest module prefix names (`P.py`, `P/__init__.py`, `src/P.py`, `src/P/__init__.py`, longest
prefix first) and stops there. The change keeps that step's result, finds it in linear work, and adds a second step. The
parts left after the module prefix are looked up in F's HEAD definitions and import bindings, and the mock counts only
when the patched definition holds a changed line. Every case the rule cannot decide keeps today's result: the mock
counts, with target F or the last changed file the lookup reached.

What changes in the findings: a finding can go away; it can name a different file (the last changed file reached); it
can move to a later line (the test file's first mock that counts); and it can appear where none is given today (AC-6:
a base mock that no longer counts excuses nothing; or a test file that patches two names now resolved to two different
changed files gives two findings). No doc or changelog line claims that findings only go away.

Four pieces:

1. **The diff carries hunk ranges for Python source files, on request.** `DiffFile` keeps `addedLines`, and for kept
   files `hunks` with `newStart` but no new-side count, so context lines (`+11,7`) cannot be told apart. A new opt-in
   reader option `keepRanges` records each hunk header's raw new-side start and count for the entries it selects.
   `readDiffChunks` passes it only when its caller sets the new `pythonSourceRanges: true`; the CLI and the Action set
   it. `check()`'s own parse of a diff text passes it too, since `check()` is a caller that asks. `parseUnifiedDiff`
   and `readDiffChunks` without the option are unchanged for every input.
2. **One interpreter run also indexes the changed Python source files.** node-io reads, at HEAD from committed git
   objects, every `.py` file the diff adds, modifies or renames that is not a test file, in a read of its own through
   `readTestSources` with the same reader, the same path-safety checks and `TEST_SOURCE_LIMITS`. This plan chooses "a
   budget of the same size": no source byte counts against the test files' budget, and a source never displaces a test
   file. The read happens only when the test sources hold a `.py` test file (the interpreter's trigger today). The
   source texts ride the same `python3 -I -S -B -c` run as extra stdin items flagged `"source": true`, with ids after
   every test id and no path. The script indexes every test item exactly as today, then runs an `ast.parse`-only source
   pass over what is left of two best-effort budgets: an output budget counted in UTF-8 bytes and a start deadline.
3. **Core validates the source part strictly.** Every format break is the run's `bad-output`. A source the index
   refuses, or that the plan or the read leaves out, is "unread", and only TI12 reads that. The sources travel in a
   separate optional `sources` list on `PythonIndexRun` and `PythonTestIndex`, never in `files`, `base` or `head`, so no
   message, no `TEST_INTEGRITY_INDEX_UNAVAILABLE` entry and no other signal sees them. The script never writes a source
   entry core's checks could reject, so a hostile source cannot cost the run its test index through a format break.
4. **The rule.** A new `pythonDefinitions.ts` builds a lookup from the indexed sources and the diff's changed lines and
   resolves one Python mock (step 13). Its charged work is capped by a fixed budget of code units per call that no input
   grows, on top of caps on the parts a lookup reads; its tables are `Map`s keyed by names and arrays indexed by file id,
   so no lookup hashes a path. `detectTI12` uses it for base and head mocks alike and falls back to today's result,
   found by the same linear module search, for the whole call when the budget runs out.

No schema, report field, message code, input, `.pharn/ci.yml` key, fix-hint kind or severity changes. The TI12 registry
entry stays, and golden files stay byte-identical. core stays pure: node-io reads text and runs the interpreter; core
gets plain data. No source text reaches the report, the comment, a log or the upload: only diff paths and the test
file's own specifier reach a finding's detail.

## Applied lessons

- none — `node pharn/floor/check-lessons-index.mjs . --verdict` printed `NO_CANON` this run: the project has no
  promoted lessons in `pharn/memory-bank/lessons-learned.md`, so there was nothing to apply.

## Steps

1. **Search the pins again first (SPEC Constraint, AGENTS.md rule 4).** Grep `packages/*/test` for each of these, and
   stop and report (never edit a file this plan does not list) if one would fail:
   - readers of `fixtures/test-integrity/TI12/` (read in round 1: `ac-ti06-ti12-docs.test.ts` requires each case to
     hold `change.diff` and every other file to end `.txt`, with at least four `warn-*` and four `pass-*` cases;
     `ac-ti12-python-index.test.ts` loads every `.txt` under a case's `head/` as a test source and calls
     `indexPythonTestSources(sources)` with no changed sources, so its three cases still warn as unread;
     `ac-accept-signoff-regression.test.ts` and `ac-ti06-ti12-unchanged.test.ts` read only top-level `.diff` files of
     their directories, which the TI12 case directories are not);
   - `PYTHON_INDEX_SCRIPT` pins: `MAX_DEPTH`, `MAX_IMPORTS`, no backslash, no backtick, and the
     `ast.parse(..., feature_version=(3, 8))` parse of the script's own text (`ac-core53-python-index-forms.test.ts`);
     that pin is on the script's grammar, not on how file text is parsed;
   - stdin pins (`ac-py-index-spawn.test.ts` expects `[{ id: 0, text }]` for a test-only run, and the exact args);
   - the script's output bytes for a test-only run (step 18 writes the same bytes as today's single `json.dumps` of the
     list, so any test that compares them still holds);
   - `toEqual` on the results of `pythonIndexFromRaw`, `pythonRunOutcome`, `indexPythonTests`, `planPythonIndex` and
     `pythonTestIndexFromRun`;
   - fakes of `GatherSourcesDeps.indexPython` and of the CLI's and the Action's `indexPython` dep, and every assertion
     on their calls (`ac-ti0205-action.test.ts` records the files it is given; the others ignore their arguments);
   - every caller of `readDiffChunks` in tests (all call it with no options or with `configPath` and `repoRoot` only,
     so none sees ranges);
   - every test that imports `resolveMock` or `changedSources` (this run's grep found none outside `ti12.ts`; the build
     greps again, since `resolveMock`'s Python branch is rebuilt in step 12 with its result kept);
   - the dist size limits (`ac-ts-index-deps-dist.test.ts`, `ac-ti0205-dist.test.ts`, `ac-undici-dist.test.ts`);
   - phrases pinned in `docs/THREAT-MODEL.md` (rows A1 and C3, residual 20; e.g. `ac-ti17forms-threat-model.test.ts`,
     `ac-tail-cap-docs.test.ts`), `docs/LIMITS.md`, `docs/checks/test-integrity.md`, `docs/safety.md` and
     `CHANGELOG.md` (`ac-release-changelog.test.ts` pins the version heading only);
   - `ac-gather-sources-parity.test.ts` (its repository changes no non-test `.py` file and its indexer is
     `python-not-found`, so the gathered fields stay equal).

   Every design choice below keeps today's shapes when no source is sent, today's reader output when no range is asked
   for, and today's module-search result for every input, so none of these tests is expected to need an edit.
2. **`packages/core/src/diff/unified.ts`.** Add, with doc comments in the file's style:
   - `export interface DiffRange { start: number; count: number }`;
   - the option `keepRanges?: (file: { path: string; oldPath: string }) => boolean` on `UnifiedDiffOptions`;
   - on `DiffFile`, the optional fields `newRanges?: DiffRange[]` and `newRangesCut?: true`.

   In the reader, an entry decides `keepRanges` once, as `decideKeep` does. At each `@@` header it pushes
   `{ start: Number(match[3]), count: match[4] === undefined ? 1 : Number(match[4]) }`: the raw header values, taken
   before the cursor clamp, while fewer than `MAX_KEPT_LINES` ranges are held, and sets a cut flag after that. `finish`
   adds `newRanges` (an array, possibly empty) only for a selected entry that is not deleted, and `newRangesCut` only
   when the flag is set. Both keys come last in the entry object, after `addedTextCut`, so an entry with its range keys
   removed serializes exactly as it does without the option. An entry the option does not select, and every entry when
   the option is absent, is exactly what it is today.
3. **`packages/core/src/signals/pythonSourceFiles.ts` (new).**
   - `isPythonSourcePath(path)`: the path ends `.py` and `isTestFile` is false for it.
   - `keepPythonSourceRanges(file)`: the `keepRanges` selector over `file.path`.
   - `selectPythonSourcePaths(diff)`: `{ base: [], head: [...] }`, the path of every added, modified or renamed entry
     that is a Python source path and not binary, de-duplicated and in code-unit order (`byCodeUnit`).
4. **`packages/core/src/signals/changedLines.ts` (new).** `changedLinesOf(file: DiffFile)` returns `"all"`, `"unknown"`
   or a list of `[first, last]` intervals, deciding in this order (G1-2: the ranges are checked before the status):
   1. a `binary` entry, an entry with `newRangesCut`, and an entry with no `newRanges` are `"unknown"`, whatever their
      status, so an added file in a diff read without ranges is unread;
   2. an `added` entry is `"all"`;
   3. a rename with an empty `newRanges` is `"all"`;
   4. any other entry gives one interval per range, sorted and merged: `[start, start + count - 1]` when `count >= 1`,
      and `[max(start, 1), start + 1]` when `count === 0`.

   A modified entry with no hunk that is not a rename (a mode change) gives no interval. `holdsChangedLine(lines,
   first, last)` answers by binary search over the merged intervals; `"all"` is true. The caller treats `"unknown"` as
   an unread file. The doc comment says why the ranges come first: an entry without them comes from a caller that did
   not ask, and the SPEC keeps today's warning for it, added files included.
5. **`packages/core/src/testIndex/pythonTypes.ts`.** Add:
   - `PythonSourceDefinition { name; kind: "def" | "class"; line; endLine; parent: number | null }`;
   - `PythonSourceBinding { name: string; level: number; module: string; attr: string | null; plain: boolean }`
     (G2-1). `module` is always the full dotted module the import statement names, without the leading dots of a
     relative import (empty only for `from . import n` and its like, where `level >= 1`); `attr` is the imported name
     of a `from` import, null for an `import`; `plain` is true only for an `import` without `as`, whose bound `name`
     is the first part of `module`. So `import a.b` gives `{ name: "a", level: 0, module: "a.b", attr: null, plain:
     true }`, `import os` gives `{ name: "os", level: 0, module: "os", attr: null, plain: true }`, `import a.b as c`
     gives `{ name: "c", level: 0, module: "a.b", attr: null, plain: false }`, `import a.b as a` gives `{ name: "a",
     level: 0, module: "a.b", attr: null, plain: false }`, `from m import n as k` gives `{ name: "k", level: 0, module:
     "m", attr: "n", plain: false }`, `from .x import n` gives `{ name: "n", level: 1, module: "x", attr: "n", plain:
     false }` and `from . import n` gives `{ name: "n", level: 1, module: "", attr: "n", plain: false }`;
   - `PythonSourceIndexResult`: `{ parsed: false; reason: TestIndexRefusalReason | "lone-cr" }` or `{ parsed: true;
     definitions; bindings; starImport: boolean }`;
   - `PythonSourceIndexFile { path; result }`.

   Extend the available arm of `PythonIndexRun` with an optional `sources?: PythonSourceIndexFile[]`, present only when
   sources were sent, and document it. The doc comment of `PythonSourceBinding` says why the module is kept apart from
   the name (a followed binding is resolved no shorter than the module the statement names, step 13), and why `plain`
   is needed: `import a.b` and `import a.b as a` bind the same name to different objects (the package `a`, the module
   `a.b`). The doc comment of `starImport` says it is carried because the SPEC requires the index to give it, and that
   no TI12 decision reads it (a name not found counts with or without a star import). `lone-cr` is the reason for a
   source text holding a carriage return not followed by a line feed: Python counts such a CR as a line end and git
   does not, so the definition lines could not be matched to the diff.
6. **`packages/core/src/testIndex/pythonPlan.ts`.** Leave `planPythonIndex` as it is. Add
   `planPythonSources(files: readonly PythonSourceFile[], firstId: number)`, in input order:
   - a text with a lone CR is refused `lone-cr`;
   - a file over 524288 bytes, any file once 200 are planned, and a file that would take the running total past 16 MiB
     (with every later file) are refused `too-large`;
   - every other file gets the next id from `firstId` on and is sent as `{ id, text, source: true }`.

   Widen `pythonIndexStdin` so an item with `source: true` is written `{"id", "text", "source": true}` and every other
   item exactly as today (`{"id", "text"}`).
7. **`packages/core/src/testIndex/pythonRawChecks.ts` (new).** Move from `pythonRaw.ts` the `BadOutput` class and the
   helpers `isObject`, `hasExactKeys`, `bad`, `checkArray`, `checkInt`, `checkString`, `checkBool` and `checkKeys`, all
   exported, bodies unchanged. `pythonRaw.ts` and `pythonSourceRaw.ts` both import them; neither imports the other's
   checks, so there is one class, one catch and no cycle.
8. **`packages/core/src/testIndex/pythonSourceRaw.ts` (new).** `mapSourceEntry(value, index)`:
   - A refused entry has exactly `id`, `parsed: false` and `reason`, one of the four interpreter refusal reasons. A
     parsed entry has exactly `id`, `parsed: true`, `defs`, `binds` and `star`.
   - Each def has exactly: `name`, a string of 1 to `MAX_TEST_NAME_CHARS` UTF-16 units (JavaScript `length`); `kind`,
     `def` or `class`; `line`, an integer of at least 1; `endLine`, an integer of at least `line`; `parent`, null or an
     integer of at least 0 below the def's own position that names a `class` def.
   - Each bind has exactly: `name`, 1 to `MAX_TEST_NAME_CHARS` units; `level`, an integer from 0 to
     `MAX_TEST_NAME_CHARS`; `module`, 0 to `MAX_TEST_NAME_CHARS` units, empty only when `level >= 1`, otherwise
     non-empty parts joined by single dots (no empty part; the characters of a part are not tested, since Python allows
     non-ASCII identifiers and a check the script's output could fail would make the whole run `bad-output`); `attr`,
     null or 1 to `MAX_TEST_NAME_CHARS` units, null only when `level` is 0; `plain`, a boolean, true only when `level`
     is 0, `attr` is null and `name` equals the first part of `module` (G2-1: the script writes exactly that shape, so
     the check cannot fail on its output).
   - `star` is a boolean, and every array goes through `checkArray`'s `MAX_PYTHON_RAW_ARRAY` bound.

   A failed check throws `BadOutput` with a detail naming the entry and the field, never a value. The empty-part test
   and the first-part comparison are one linear scan each, with no regular expression. The doc comment says every
   length is in UTF-16 units, as the script measures (step 18).
9. **`packages/core/src/testIndex/pythonRaw.ts`.** Import the moved helpers. `pythonIndexFromRaw(stdout, count, sources
   = 0)`: the top level holds `count + sources` entries with ids equal to their positions; positions below `count` map
   as today, positions from `count` on through `mapSourceEntry`. The result gains `sources` only when `sources > 0`, so
   every existing `toEqual` holds.
10. **`packages/core/src/testIndex/pythonOutcome.ts`.** `pythonRunOutcome(result, count, command, sources = 0)` passes
    `sources` through and returns the mapped `sources` only when it is above 0.
11. **`packages/core/src/testIndex/pythonSides.ts`.** The available arm of `PythonTestIndex` gains an optional
    `sources?: PythonSourceIndexFile[]`; `pythonTestIndexFromRun` copies `run.sources` only when present. The file-count
    check stays on `run.files`, which holds test files only.
12. **`packages/core/src/signals/mockTargets.ts` (G1-1, G2-3).** Replace today's Python prefix loop, which joins
    `parts.slice(0, k)` for every `k`, with a search over an index of the changed paths whose work is linear in the
    specifier, and give every changed file an integer id. `resolveMock` keeps its signature and its result for every
    input.
    - `pythonPatchParts(mock)`: the dotted parts (at least two identifiers, today's `dottedParts`) of a mock whose callee
      is one of the five, else null.
    - `changedFileIndex(changed)`: `{ paths: string[]; idOf: Map<string, number>; root }`, built once from the changed
      map in one pass over its entries. Every distinct value of the map (a changed file's new path) gets the next
      integer id, in the map's order: `paths[id]` is the path and `idOf` maps the path to its id. `root` is a trie: for
      each key ending `.py` whose segments before `.py` (split on `/`) are all identifiers by today's `isIdentifier`, it
      records the id of the key's value at each module node where today's loop would build that key as a candidate:
      form 0 (`P.py`) at the segments; form 1 (`P/__init__.py`) at the segments without the last, when the last is
      `__init__` and there are at least two; form 2 (`src/P.py`) at the segments without the first, when the first is
      `src` and there are at least two; form 3 (`src/P/__init__.py`) at the segments without the first and the last,
      when both hold and there are at least three. A key with any other segment can never equal a candidate, since
      every candidate is built from identifiers. A node keeps, per form, the first id recorded and answers the lowest
      form it holds, which is today's candidate order. Children are `Map`s (step 13's reason applies). Each path is
      hashed once here, when the index is built, and never again by a search.
    - `resolvePythonModule(parts, index, longest, shortest, charge?)`: `{ id: number; k: number }`, null, or the marker
      `"exhausted"`. It walks the trie from the root along `parts[0]`, `parts[1]`, … to depth `longest` (clamped to
      `1 … parts.length`), stops at the first part with no child, and answers the deepest node at a depth from
      `shortest` to `longest` that holds an id, with `k` its depth. That is exactly the prefix today's loop returns
      first, trying `k` from `longest` down and the four candidates in order at each. Before each part's `Map` lookup it
      calls `charge(part.length + STEP_UNITS)` when given (step 13) and returns `"exhausted"` when that returns false;
      without `charge` it never returns the marker. Its work is one `Map` lookup per part walked, so at most the code
      units of `parts[0 … longest)`: no prefix is joined, no part is read twice and no path is read. It does not slice
      `rest`; the caller reads `parts` from `k` on, after its caps (step 13).
    - `resolveMock` keeps its JavaScript branch as it is. Its Python branch answers
      `index.paths[id]` for `resolvePythonModule(parts, changedFileIndex(changed), parts.length - 1, 1)`, or null:
      today's result, in linear work. TI12 builds the index once per call instead of once per mock (step 14).
    - The doc comments say what the index records, that the search tries the same candidates in the same order as
      before, that its cost is one `Map` lookup per part walked, and that ids exist so a search and a lookup never hash
      a path.
13. **`packages/core/src/signals/pythonDefinitions.ts` (new).**
    - **`Map` tables keyed by names, arrays keyed by file id (G2-3).** Every table keyed by a name from source text or a
      mock target is a `Map` (or a `Map` of `Map`s), never a plain object: definitions by name, members by parent and
      name, bindings by name, and the memo's inner level. So `constructor`, `toString`, `__proto__` and
      `hasOwnProperty` are ordinary keys (AC-17). Every table keyed by a file is an array indexed by the file's id from
      `changedFileIndex`: the per-file tables and the memo's outer level. A comment at the top of the file says why
      each.
    - **The lookup.** `pythonSourceLookup(sources: readonly PythonSourceIndexFile[] | undefined, diff: readonly
      DiffFile[], files: ChangedFileIndex)` builds, in one pass over the sources and one over the diff, a `Map` from a
      source path to its result and a `Map` from a new path to its non-deleted diff entries, then, for each id of
      `files.paths`, reads those two `Map`s once by `paths[id]` and stores at `tables[id]`: the top-level definitions by
      name; the members by parent index and name; the bindings by name; and the changed lines from `changedLinesOf` on
      that diff entry (more than one such entry gives `"unknown"`). A changed file with no parsed source gets no tables
      (unread). Each candidate list is de-duplicated as built, keeping the first occurrence: definitions by `(line,
      endLine)`, members likewise within a parent, bindings by `(level, module, attr, plain)`. Each binding stores its
      module split into parts with the part count and the dotted-name length, so later checks are O(1). The build is
      linear in the index size, the diff and the changed paths, and hashes each path a constant number of times. After
      it, nothing in the lookup reads a path: a file is its id. The lookup holds the call's memo, its budget, a `spent`
      counter (read by tests) and an `exhausted` flag.
    - **The budget (G1-3): a fixed number of charged units per `detectTI12` call.** Exported `LOOKUP_BUDGET_UNITS =
      33_554_432` (2^25) and `STEP_UNITS = 16`. The budget does not grow with any input: not with the sources, the
      diff, the bindings or the mocks. `charge(n)` subtracts `n` and adds it to `spent` when at least `n` is left and
      returns true; otherwise it sets `exhausted` and returns false, and the work it would have paid for is not done.
      Once `exhausted` is set, every later charge fails.
    - **What is charged, before it is done.** Every operation of the first pass that reads a name or touches a table:
      - each part walked in a module search (step 12), the first search of a mock included: its code units plus
        `STEP_UNITS`;
      - the cap scan of a `rest` (below): the code units it reads, at most 1001, plus `STEP_UNITS`;
      - a memo key: its length in code units, before it is built; a memo hit costs nothing more;
      - a memo miss, a candidate visit, a member visit and a changed-line test: `STEP_UNITS` each;
      - a followed binding's dotted name `D`: its length in code units before it is built (at most 1000), then its walk
        as above;
      - for a plain binding, the comparison of `D` with the imported name (G2-1): the imported name's stored length in
        code units (at most 500) plus `STEP_UNITS`, before it is made.

      Each charged unit pays for a constant amount of work: one code unit hashed, copied or compared, or, per
      `STEP_UNITS`, a few `Map` operations on a name key, a few array reads by file id, or one binary search over at
      most `MAX_KEPT_LINES` merged intervals. No charged operation hashes or compares a path, so a long changed path
      costs nothing inside a lookup (G2-3).
    - **The caps.** Exported `MAX_LOOKUP_PARTS = 32` and `MAX_LOOKUP_CHARS = 1000`. A `rest` (the parts from `k` on)
      with more than 32 parts, or longer than 1000 UTF-16 units joined with dots, is undecided and keeps today's result
      (the mock counts, with the current file). The scan reads `parts` from `k` and stops at the first part past either
      cap, before any memo key is built or any slice is taken, so it reads at most 33 parts and 1001 units. A followed
      binding whose dotted name would pass either cap is undecided the same way, decided in O(1) from the stored counts.
      The doc comment says what each rests on (1000 is twice core's 500-unit name cap; 32 is a depth well past a usual
      package layout, not measured) and that neither is a correctness bound: past either, the mock keeps today's
      warning.
    - **One mock.** `resolveMockTarget(testPath, mock, changed, files, lookup)` returns a file id, null, or
      `"exhausted"`: a JS/TS callee returns `files.idOf.get(target)` for `resolveMock(...)`'s JavaScript result, or
      null, as today (one read keyed by the path the JavaScript branch already returns, outside the lookup); a Python
      mock with no dotted target returns null; a Python mock finds `{ id: F, k }` with `resolvePythonModule(parts,
      files, parts.length - 1, 1, lookup.charge)` (today's search, now charged; null stays null; `"exhausted"` passes
      through), then the cap scan of `parts` from `k`, then answers `lookupIn(F, rest, 0)`.
    - **`lookupIn(file, rest, hops)`**, `file` an id. With the `exhausted` flag set, `"exhausted"`; then the memo
      (`memo[file]`, a `Map` keyed by `` `${hops}:${rest.join(".")}` ``, charged before the key is built; parts are
      identifiers, so the key is unambiguous). On a miss, charge a step (failed: `"exhausted"`), then:
      - an unread file answers the file: no `tables[file]` (no source, refused) or changed lines `"unknown"`;
      - the candidates for `rest[0]` are its top-level definitions, then its bindings, each in source order. None: the
        file (a name bound only by assignment, a conditional or nested definition, a name behind a star import, a
        definition the change deleted);
      - each candidate visited is charged a step;
      - **a definition candidate:** walk `rest[1..]` while the current definition is a class; at each part try every
        member of that name in the class body (a step each), depth first. A path that ends at a function, or at the
        last part, is decided by that definition's lines (a step for the changed-line test). The candidate counts,
        giving the file, when any path's definition holds a changed line. A part the class body does not define ends
        that path without counting (an inherited method, a class attribute, `constructor`). So a getter and its setter,
        or a method defined twice, count when either one's lines change (AC-15);
      - **a binding candidate:** at `hops === 3` it counts and gives the file (a fourth binding is never followed, which
        also ends any cycle). Otherwise the module parts `M` are the binding's module split on dots for `level` 0, and
        for `level` n >= 1 the file's directory parts with `n - 1` trailing parts dropped followed by the module's
        parts (fewer than `n - 1` directory parts: reaches nothing, does not count). The file's directory parts are
        split once per id when the lookup is built, never from a path inside a lookup. The dotted name `D` and the
        shortest prefix `S` depend on the binding's form:
        - not plain (`import a.b as c`, every `from` import): `D` is `M`, then `attr` when not null, then `rest[1..]`,
          and `S = max(M.length, 1)`;
        - plain (`import a.b`, G2-1): the bound name stands for the package `M[0]`, so `D` is `M[0]` then `rest[1..]`,
          and `S` is the number of leading parts `D` shares with `M` (at least 1, since `D[0]` is `M[0]`). Python
          imports every package on the way to the module the statement names and binds the first, so each such prefix
          is a module the statement names: a rest that continues with `M`'s parts is searched no shorter than the part
          of `M` it follows (`a.b.f` after `import a.b` no shorter than `a.b`), and a rest that leaves `M` at once
          (`a.c.f`) is looked up in the package `a`, as for `import a`.

        Apply the cap to `D`, then charge `D`'s length and build it (and, for a plain binding, charge the comparison and
        count the shared parts). Resolve with `resolvePythonModule(D, files, D.length, S, lookup.charge)`. So `D` itself
        is tried as a module first (a binding to a changed module counts), and no prefix shorter than `S` is answered.
        For every import form, a rest that follows the name of the module the statement names is never answered by a
        changed file above that module: an import of `pkg.core` or `pkg.other`, plain, aliased or `from`, is never
        answered by a changed `pkg/__init__.py` when the imported module's file is untouched (AC-14), and after a plain
        `import a.b` a followed `a.b.f` is never answered by a changed `a/__init__.py` when `a/b.py` is untouched.
        - **Own package:** when the hit is at `k === M.length`, `attr` is not null, and the id found is the file being
          looked up (`from . import near` or `from pkg import near` in `pkg/__init__.py`), the name stands for the
          submodule `M + [attr]`, which the longer prefixes already tried and found unchanged: this candidate does not
          count, so the lookup never re-enters the same file with the same parts (AC-14, third case). The rule holds
          only for the file itself; the same import in a sibling module that the search answers with a changed
          `pkg/__init__.py` goes on into it as any hit does, and a name it does not bind is a name not found, which
          counts and names that `__init__.py` (the SPEC's must-trigger Constraint).
        - No changed file: does not count. A changed G with no parts left: counts and gives G. Otherwise
          `lookupIn(G, restLeft, hops + 1)`, passing `"exhausted"` up.
      - the first candidate that counts gives the answer; none gives null. Only a non-`"exhausted"` answer is memoized.
    - **A name bound again (AC-16).** The index gives only top-level `def`, `async def` and `class` statements and
      top-level imports, so a name also assigned at top level, or bound again under `if` or `try`, is looked up through
      its top-level definition or import alone. The doc comment says so and points to `docs/LIMITS.md`.
    - **Why it is bounded: the worst case, in absolute terms (G1-1, G1-3, G2-3).** The doc comment states it. Uncharged
      work in one call is one pass over each input: building the changed-file index (one pass over the changed map,
      each path hashed once and its segments split once), building the lookup (one pass over the source index, which
      core has already read and checked in full under its 64 MiB output cap, one over the diff, and one read of two
      `Map`s per changed path, each path hashed a constant number of times), splitting each Python specifier (today's
      split), one `idOf` read per JavaScript mock that resolves (keyed by the path today's JavaScript branch returns),
      and, on an exhausted call, the fallback pass of step 14 (one uncharged module walk per Python mock, at most the
      specifier's own code units). No path is hashed or compared after the build: a file is an id in every search, every
      lookup, the memo, and TI12's target maps and moved set. Charged work is at most `LOOKUP_BUDGET_UNITS`, whatever
      the input. So one `detectTI12` call does work linear in its input plus at most 2^25 charged units, each a constant
      amount of work. No input makes the charged part larger: filler source files, long changed paths, thousands of
      same-name bindings and mocks with distinct long rests all draw on the same fixed budget, and once it is spent the
      call costs only its fallback pass.
    - **The budget's size: an estimate, not a bound (G1-7).** The doc comment carries this arithmetic, from the charges
      above:
      - a realistic three-hop mock, AC-11's `mocker.patch("pkg.a.X.go")`: the first walk (`pkg`, `a`, then `X` with no
        child) about 53 units; each of the three followed bindings (all `from` imports, so no plain comparison) about
        105 (cap scan, key, miss, candidate, a ten-unit `D` and its three-part walk); the last lookup in `pkg/d.py`
        about 74 (key, miss, the class, the member `go`, the changed-line test): about 450 units in all;
      - the worst ordinary mock at the caps, one candidate per name, a 32-part `rest` of 1000 units and three hops each
        through a plain binding with a 500-unit imported name and a 1000-unit `D`: about 5,070 units a hop (scan, key,
        `D`, the 516-unit comparison, a 32-part walk), about 2,550 for the last lookup with 31 member visits, about
        17,800 in all;
      - so 2^25 units hold about 74,000 distinct realistic mocks, or about 1,880 distinct mocks at the caps, in one
        call; a repeated target costs only its memo key.

      The base value is chosen so that the charged part stays a constant amount of work, on the order of 10^8 primitive
      operations, which is estimated (not measured) at well under a second of CPU on Node 24, while holding the mocks
      above. That an ordinary change stays far below the budget is an estimate, not a bound: a change that spends it
      keeps today's warning for every Python mock of the call, the side that reports more.
14. **`packages/core/src/signals/ti12.ts`.** `detectTI12(touched, diff, sources?)`:
    - builds `changedSources(diff)` as today, then the changed-file index (`changedFileIndex`) once and the lookup once;
    - first pass: resolves every base and head mock with `resolveMockTarget` into per-file target maps keyed by file id
      (G2-3), built as `targetsOf` builds them today (the first mock that counts keeps its line);
    - all or nothing: when the `exhausted` flag is set after the first pass, its maps are dropped and every mock of the
      call, base and head, is resolved again by today's rule into maps keyed by id: JavaScript as today, its path read
      once through `idOf`, Python by `resolvePythonModule(parts, files, parts.length - 1, 1)` with no charge, which gives
      `resolveMock`'s result. So the findings equal those of the same call with no sources, and base, head and the
      moved set are always built by one rule. This pass costs one uncharged module walk per Python mock, at most the
      code units of its specifier, so at most the total Python specifier text of the touched test files;
    - then compares base and head, builds the moved set (a set of ids) and reports exactly as today, the detail naming
      `files.paths[id]`. Ids are one per distinct new path, so one id is one target file and "one finding per test file
      and target file" holds as today; the findings come out in the same order, since the maps are filled in the same
      mock order.

    With `sources` undefined every Python target is unread and the result equals today's for every input. The doc
    comment says: the finding names the file that holds the patched definition (the last changed file reached); a
    Python mock counts only when the patched definition is changed; a lookup past a cap keeps today's warning; a call
    that spends its budget is resolved by today's rule as a whole, and what that pass costs; files are ids so no lookup
    hashes a path.
15. **`packages/core/src/check.ts`.**
    - Pass `keepRanges: keepPythonSourceRanges` to the text-path `parseUnifiedDiff` (check() asks for the ranges; a diff
      given as `{ parsed }` is used as given, and one parsed without ranges keeps today's warning, added files included).
    - Pass `input.pythonTestIndex?.available === true ? input.pythonTestIndex.sources : undefined` to `detectTI12`.
    - Add to the `pythonTestIndex` doc comment that only TI12 reads its source part and a refused or unread source
      changes nothing else.
16. **`packages/core/src/chunkInputs.ts`.** `ReadDiffOptions` gains `pythonSourceRanges?: boolean | undefined`, with a
    doc comment: `true` asks for the new-side hunk ranges (`newRanges`) of the Python source files (`.py`, not a test
    file); absent or false gives exactly today's output. `readDiffChunks` passes `keepRanges: keepPythonSourceRanges` to
    the reader only when it is `true`, and its doc comment says so.
17. **`packages/core/src/index.ts`.** Export `planPythonSources`, `selectPythonSourcePaths`, `keepPythonSourceRanges`,
    and the types `PythonSourceIndexFile`, `PythonSourceIndexResult`, `PythonSourceDefinition`, `PythonSourceBinding`,
    `DiffRange` and `ReadDiffOptions`.
18. **`packages/node-io/src/pythonIndexScript.ts`.**
    - **Grammar.** The script's own text stays valid Python 3.8 grammar, with no backslash and no backtick (the existing
      pins). `source_entry` parses file text as `build()` does, `ast.parse(text, "<pharn-ci-python-index>")` with no
      `feature_version`, so the runner's own grammar decides. Standard library only, now `ast`, `json`, `sys`, `time`
      and `warnings`, and no call newer than 3.8.
    - Four lines, each on a line of its own exactly as written so a test can find and replace it:
      `MAX_OUTPUT_BYTES = 67108864`, `MAX_SOURCE_ENTRIES = 524288`, `SOURCE_SECONDS = 20` and `CLOCK = time.monotonic`.
      `CLOCK()` is called once as the first statement of `main`, before the stdin read, and once before each source
      item, nowhere else. The comment above `SOURCE_SECONDS` says that of the parent's 30 s (`PYTHON_INDEX_TIMEOUT_MS`)
      the 20 s from the start of `main` bound when a source parse may start, the 10 s left cover the stdin decode, the
      test items, the last source parse started, serialization and the write, a parent timeout change should move it,
      and nothing guaranteed rests on it.
    - `source_entry(text)`: normalizes line ends and the BOM as `build` does; parses; refuses `too-deep` past
      `MAX_DEPTH` (`deeper_than_cap`); walks `tree.body` with an explicit stack, never recursion, for `FunctionDef`,
      `AsyncFunctionDef` and `ClassDef`, and each class body for the same, writing `{name, kind, line, endLine,
      parent}` with `line = lineno` (the `def` or `class` line from 3.8 on, so decorator lines stay outside) and
      `endLine = end_lineno`, in source order (a body's statements pushed in reverse, so a class comes before its
      members and a member's `parent` is an earlier position); walks `tree.body` once, front to back, for `Import` and
      `ImportFrom`, writing `{name, level, module, attr, plain}` per bound name in source order (the shapes of step 5).
      For `ImportFrom`: `module` is `node.module or ""`, `attr` the alias's name, `plain` false. For `Import` (G2-1):
      `module` is always the full `alias.name`; with `as`, `name` is the `asname` and `plain` false; without it, `name`
      is the first part of `alias.name` and `plain` true. A star sets `star`. Statements under `if`, `try` or a function
      are not walked.
    - **Names.** It refuses the file `too-large` when a def or member name, a binding name, a module or an attr is over
      `MAX_NAME` UTF-16 units (the script's `utf16_length`), when a level is over `MAX_NAME`, or when either list is over
      `MAX_SOURCE_ENTRIES`. It never cuts a source name by slicing (a slice counts code points, so a non-BMP name could
      pass the script and fail core, making the run `bad-output`). Exceptions map through `refusal`.
    - **The output budget counts UTF-8 bytes (G2-2).** `main` handles test items exactly as today, first. It serializes
      each entry, test or source, with today's `json.dumps` arguments (`ensure_ascii=False`, `separators=(",", ":")`)
      and encodes it at once with today's `.encode("utf-8", "replace")`, and every size the budget adds up is the
      `len()` of such an encoded `bytes` piece: each test entry, each source entry, each reserved refusal, and the one
      byte of each `[`, `,` and `]`. The character length of a `str` is never used. It writes `b"["`, the pieces joined
      by `b","`, and `b"]"`: the same bytes as today's single `json.dumps` of the list encoded once, since these
      separators put nothing else between the entries and the encoding with `replace` acts on each character alone.
      Each source item after the tests, in order: when `CLOCK() - started >= SOURCE_SECONDS` it is refused `too-large`
      without parsing; otherwise it is parsed and its entry serialized and encoded, and when the running byte total plus
      that piece would pass `MAX_OUTPUT_BYTES` less the bytes a `too-large` refusal of every later source item needs
      (each refusal's encoded length plus its separator, computed from the ids, all ASCII), its own encoded refusal is
      written instead, and every later source item is refused without parsing. The comment above `MAX_OUTPUT_BYTES`
      says it is in UTF-8 bytes, as core's cap (`utf8ByteLength` in `pythonOutcome.ts`) and the spawn's `maxBuffer` are.
    - Update both docstrings and call the two budgets best effort there.
19. **`packages/node-io/src/pythonIndex.ts`.** `indexPythonTests(files, deps = {}, changed = [])`: plans the tests as
    today and `changed` with `planPythonSources(changed, plan.send.length)`; with no test file sent it returns as today
    (no spawn, no `sources`); otherwise it sends the tests then the sources and calls `pythonRunOutcome(result,
    testCount, command, sourceCount)`. It adds `sources` to the run only when `changed` is not empty: one entry per
    changed file, in order, plan refusals as `{ parsed: false, reason }` and the rest from the outcome.
20. **`packages/node-io/src/pythonSources.ts`.** Add `type PythonIndexer = (files: readonly PythonSourceFile[], changed?:
    readonly PythonSourceFile[]) => Promise<PythonIndexRun>` and `indexPythonSources(tests: TestSources, changed:
    readonly PythonSourceFile[], index?: PythonIndexer)`: undefined when there is no `.py` test file, as today;
    otherwise `index(testFiles)` when `changed` is empty and `index(testFiles, changed)` otherwise, then
    `pythonTestIndexFromRun`. The default indexer is `(files, changed) => indexPythonTests(files, {}, changed ?? [])`,
    never `indexPythonTests` itself (its second parameter is `deps`). `indexPythonTestSources(sources, index)` keeps its
    signature and behaviour and delegates with `changed = []`.
21. **`packages/node-io/src/gatherSources.ts`.** `GatherSourcesDeps.indexPython` widens to `PythonIndexer`; a
    one-parameter fake stays valid and gets no sources. After the test sources, only when `pythonTestSourceFiles(
    testSources)` is not empty: read the changed Python sources with `readChangedSources` (`select:
    selectPythonSourcePaths`, `what` "the changed Python source files", `effect` "TI12 read their Python mocks without
    their definitions"); take the head side's files when available, none otherwise; and call
    `indexPythonSources(testSources, changed, deps.indexPython ?? defaultIndexer)` in place of
    `indexPythonTestSources(testSources, deps.indexPython ?? indexPythonTests)`. `readChangedSources` makes no git call
    when nothing is selected, so a change with no `.py` source makes today's git calls and today's indexer call. Update
    the function's doc list.
22. **`packages/node-io/src/index.ts`.** Export `indexPythonSources` and the `PythonIndexer` type.
23. **`packages/cli/src/main.ts` and `packages/action/src/run.ts`.** Pass `pythonSourceRanges: true` in the
    `readDiffChunks` options of the local diff (CLI line 302, `{ configPath, repoRoot, pythonSourceRanges: true }`;
    Action line 771, the `options` object). Widen the `indexPython?` dep type to `(files, changed?)` and update its doc
    comment. The Action's compare-API path (`parseUnifiedDiff(earlyDiff.diff.text)` for the config, and the text diff)
    is not changed: with it no source text is read.
24. **Fixtures.** Python files stored as `.txt`, diffs under 1000 lines, new names only, every case with `change.diff`,
    `base/tests/<test>.py.txt`, `head/tests/<test>.py.txt` and the HEAD source text under `head/`:
    - `pass-py-other-method`, `pass-py-imported-class`, `pass-py-stdlib-spy` and `warn-py-import-hop` as AC-1 to AC-4
      describe; `warn-py-changed-function` (a patch of `pkg.mod.total`, the diff edits the body of `total`);
      `warn-py-changed-method` (a patch of `pkg.mod.Installer.run`, the diff edits `run`); `warn-py-source-unread` (the
      shape of `pass-py-other-method`, with a HEAD `pkg/mod.py` the index refuses as `syntax-error`).
    - The three existing `warn-py-*` cases gain only a `head/` source file matching their diff, the changed line inside
      the patched function: `app/cart.py` (`def total(xs):` and `    return sum(x for x in xs)`), `src/pkg/prices.py`
      (`def lookup(name):` and `    return 2`), `app/store/__init__.py` (`def save(key): return str(key)`).
25. **Build-side tests (not AC tests).** Every report validated with `expectValidReport`; interpreter tests fail with
    their reason when no `python3` of 3.9 or newer is on `PATH`, none skipped; no title holds `if (` next to the word
    python; no wall-clock ceiling; growth only by the `measureGrowth` ratio below 8.
    - `packages/core/test/diff-new-ranges.test.ts`: `keepRanges` on the reader (raw starts and counts, `+N` as count 1,
      `+N,0`, an added file, a rename with no hunk as `[]`, a deleted file with none, the cut past `MAX_KEPT_LINES`);
      `readDiffChunks` with `pythonSourceRanges: true` against the same text without it over every `.diff` under
      `fixtures/`: equal once the range keys are removed, and ranges only on Python source entries.
    - `packages/core/test/python-module-search.test.ts` (new, G1-1, G2-3): `resolvePythonModule` over `changedFileIndex`
      against a verbatim copy, inside the test, of today's prefix loop: equal (the id read back through `paths`) on a
      generated corpus (changed maps of plain modules, packages, `src/` layouts, nested packages, renames with old and
      new paths, and keys with a non-identifier segment, a dot in a directory name or no `.py`; specifiers of two to
      eight parts drawn from the same segment names), and on the edge keys `__init__.py`, `pkg/__init__.py`,
      `src/__init__.py`, `src/src/__init__.py`, `src/pkg/__init__.py` and `src.py`; `resolveMock` gives the old loop's
      result on the same corpus; `paths` and `idOf` agree, one id per distinct new path, a rename's old and new keys
      giving the same id; a `shortest` and `longest` window; `charge` called once per part walked with that part's
      length plus `STEP_UNITS`, and `"exhausted"` when it refuses, with no later part read.
    - `packages/core/test/ti12-python-definitions.test.ts`: the changed-line rule and the lookup over hand-built source
      data: every must-trigger Constraint (an assignment; a name not defined or imported at top level; a def or import
      under `if` or `try`; a name not found beside a star import; a name defined or imported by name beside one; unread
      for each cause, `lone-cr` and ranges absent or cut included, and ranges absent on an added file, where a binding
      to `httpx` and a member the class does not define both still count (G1-2); a pure-removal hunk inside the
      definition; a fourth binding; an import cycle that ends; a lookup stopped by its bound); `changedLinesOf` on an
      added entry with and without `newRanges`; de-duplication and the memo; the budget: `LOOKUP_BUDGET_UNITS` the same
      for a lookup over no source, one source and 200 filler sources, a hostile call (one name bound by many imports
      with distinct 1000-unit targets in three chained changed files, beside filler sources, patched by many mocks with
      distinct long rests, and, G2-3, every chained file under a changed path of some hundred thousand code units of
      identifier directory segments) whose `spent` never passes the budget and whose findings equal the same call with
      `sources` undefined, a budget run out part-way through a call with mocks in base and head of two test files,
      equal to the same call with `sources` undefined, and a control with enough budget; the first search charged (a
      mock whose walk alone passes a budget lowered through a test-only parameter is exhausted); each cap (a `rest` of
      33 parts, of 1001 units, a followed binding over either); a getter and setter, a method defined twice, two nested
      classes of one name; the four `Object.prototype` names at top level and as members; a changed ancestor
      `pkg/__init__.py` beside an untouched imported module (each of AC-14's three shapes, plus `from .core import Name`
      with `pkg/core.py` untouched) with no finding, and beside each the same case with the imported module changed on
      the patched definition giving one finding naming that module; the sibling case (`from . import near` in a changed
      `pkg/mod.py`, a changed `pkg/__init__.py` that does not bind `near`, untouched `pkg/near.py`,
      `mocker.patch("pkg.mod.near.far")`) giving one finding naming `pkg/__init__.py`; a patch through a changed
      package `__init__.py` of a name it neither defines nor imports, reported and naming that file; and the plain
      import cases (G2-1), each with `pkg/mod.py` changed on line 14 and `import a.b` at its top: an untouched `a/b.py`
      beside a changed `a/__init__.py` that does not bind `b`, patched as `pkg.mod.a.b.f`, gives no finding; the same
      with `a/b.py` changed on the lines of `f` gives one finding naming `a/b.py`; the same with `a/b.py` changed off
      the lines of `f` gives none; `import a.b as a` with the same files and `pkg.mod.a.f`, `f` being a function of
      `a/b.py` changed on its lines, gives one finding naming `a/b.py`, and with `a/b.py` untouched gives none, the
      changed `a/__init__.py` never consulted; a rest that leaves the imported name (`pkg.mod.a.c.g` after `import
      a.b`, `a/c.py` untouched, a changed `a/__init__.py` that does not bind `c`) is looked up in package `a` and gives
      one finding naming `a/__init__.py`, as before; and `import a.b.c` with `pkg.mod.a.b.x`, an untouched `a/b/x.py`,
      a changed `a/__init__.py` and a changed `a/b/__init__.py` that does not bind `x`, gives one finding naming
      `a/b/__init__.py`, never `a/__init__.py`.
    - `packages/core/test/ti12-python-definitions-growth.test.ts` (cpu clock): growth over the source size, the number
      of mocks, duplicate bindings across three chained changed files, distinct long binding targets of one name under
      the caps, same-named members of one class, one long specifier (G1-1: a mock whose dotted target has N parts,
      against a changed path whose module has as many, so the first search walks every part; once with sources and
      once on the fallback pass), and one long changed path (G2-3: a fixed set of mocks that each make many lookups into
      changed files whose paths have N and 4N code units of directory segments), each at N and 4N.
    - `packages/core/test/py-index-source-raw.test.ts`: each malformed form is `bad-output` (a bind with a missing or
      extra key, a missing `plain`, an empty `module` at level 0, a `module` with an empty part, an empty `attr`, a null
      `attr` at level 1, `plain` true at level 1, `plain` true with an `attr`, `plain` true with a `name` that is not the
      first part of `module`, a def name of 501 units, a bad `parent`); a name of 250 non-BMP characters (500 units) is
      accepted; `sources = 0` keeps today's result shape.
    - `packages/core/test/py-index-source-plan.test.ts`: the source plan and the stdin (own budget, test ids and test
      stdin items unchanged, a source never refused because of test bytes, `lone-cr`).
    - `packages/node-io/test/py-index-sources-script.test.ts`: the real script on source text (definitions, members,
      nested classes, lines, decorators outside, conditional definitions absent, every import form of step 5 with its
      `module`, `attr`, `level` and `plain`, `import a.b`, `import a.b.c`, `import a.b as c` and `import a.b as a`
      included, star, source order of definitions and bindings, a long name refused `too-large`, a syntax error); the
      output of a run with sources whose test entries are byte-equal to those of the same run without, and the output of
      a test-only run byte-equal to today's script on the same stdin; each pinned line present exactly once and agreeing
      with core (`MAX_OUTPUT_BYTES = ` with `PYTHON_INDEX_MAX_STDOUT_BYTES`, `MAX_SOURCE_ENTRIES = ` with
      `MAX_PYTHON_RAW_ARRAY`); and cases run through `indexPythonTests(files, {}, changed)` (so through core's strict
      check), each available and not `bad-output`: a def name, a member name, an import module part and an attr of
      non-BMP identifier characters at exactly 500 UTF-16 units (kept whole) and at 502 (that source refused, the rest
      intact), a deep relative import level (deep enough and too shallow), `from . import (a as b)`, `from __future__
      import annotations`, a star import, and a class with some hundreds of nested members.
    - `packages/node-io/test/py-index-sources-budgets.test.ts`: each script budget made to fire in the real `python3`
      with one pinned line replaced (present exactly once first), with the args, cwd, env and stdin shape
      `indexPythonTests` uses, read through `pythonIndexFromRaw(stdout, tests, sources)`: the output budget (set from a
      first run so the first of three sources fits and the second does not; the third, smaller, refused untried; output
      valid; test entries unchanged); the output budget in UTF-8 bytes (G2-2: sources whose definition and member names
      are non-ASCII identifier characters of three UTF-8 bytes each, the budget set from a first run between the
      output's length in characters and its length in UTF-8 bytes once the first source is in, so that a character count
      would keep that source and the byte count refuses it; the test asserts it is refused `too-large`, the test entries
      are unchanged and the whole stdout's UTF-8 length is at most the budget); the start deadline (`CLOCK =
      iter(range(1000000)).__next__`, `SOURCE_SECONDS = 2`: the first source parsed, later ones refused); and the
      unmodified control.
    - `packages/node-io/test/py-index-sources-growth.test.ts` (wall clock, no ceiling): a source item of half the cap
      against a quarter, through `indexPythonTests(files, {}, changed)`, warm-ups checked as parsed, ratio below 8.
    - `packages/node-io/test/ti12-python-sources-gather.test.ts`: `gatherSources` with a `.py` test and a `.py` source
      (the source reaches the indexer as its second argument); with no `.py` source (the same git calls as before and the
      indexer called with one argument); with a `.py` source and no `.py` test file (no indexer call, no source read).
    - `packages/node-io/test/ti12-python-fixtures.test.ts`: the must-trigger fixture cases through the real
      interpreter, one `warn` TI12 each, the three existing `warn-py-*` cases with their sources now indexed included.

    The test-only budget parameter named above is an optional last argument of `pythonSourceLookup`
    (`budgetUnits = LOOKUP_BUDGET_UNITS`), which `detectTI12` never passes, so production always uses the constant.
26. **Docs (AC-22, AC-23, AC-24).** Every phrase an existing test pins stays; no doc line says findings only go away;
    every added or removed line under 400 characters except rows A1 and C3 of `docs/THREAT-MODEL.md`.
    - **`docs/LIMITS.md`, `### What TI12 misses`.** The opening paragraph says that for Python a patch counts only when
      the lines of the `patched definition` hold a changed line. Items, each with the words AC-22 quotes: a name bound
      by a `top-level assignment` and a name behind a `star import` are still reported; a changed source file that
      `could not be read` (over a cap, not text, refused by the index, a lone CR, past the script's deadline or output
      budget, a diff without its ranges) is still reported; at most `three import hops` are followed; a name
      `re-exported` through a file the change leaves untouched is not followed (an import is followed into the module
      it names and no shorter, so a changed package `__init__.py` above an untouched imported module is not read for
      it; after a plain `import a.b`, a name that continues with `b` is followed into `a.b` and no shorter, and a name
      that leaves it, as `a.c`, is looked up in the package `a`; in a package's own `__init__.py`, `from . import near`
      names the submodule; in a sibling module the same import is looked up in the package, and a changed
      `__init__.py` that does not bind the name is still reported and named); a `class attribute` and an inherited
      method patched through the class are not reported; an edit to only the `decorator lines` above a patched
      definition is not reported; a name a decorator or an attribute assignment creates `at run time` is not seen; a
      name a changed source file defines or imports at top level and has `bound again` (a top-level assignment, or a
      definition or import under `if` or `try`) is read through its top-level definition or import alone, so a patch of
      it is not reported when the changed code is only what the later binding names; the changed source files are
      parsed in the same interpreter run as the test files, and keeping them inside that run's limits on time and
      output is `best effort`, so a run can still be killed at 30 s and leave no Python test index. Also: a definition
      inside a hunk's context lines counts as changed, and the diffs pharn-ci builds (`git diff --unified=0`, CLI and
      Action alike) have none; the lookup caps and the fixed per-check lookup budget keep today's warning (a check that
      spends the budget reports every Python patch as before this change); vendored Python files the change touches
      count toward the source caps.
    - **`docs/THREAT-MODEL.md`.** Rows A1 and C3 and residual 20 each gain the text `changed Python source files`. Row
      C3 says they are read at `HEAD`, under the caps of the Python test files, and are only parsed, never imported or
      run. Rows A1 and C3 stay single table lines. Residual 20 says, with the words `best effort`, that parsing them in
      the same run can still cost that run its test index (the shared timeout and output cap, the two script budgets,
      a parse already started), that the script counts its output budget in UTF-8 bytes as core's cap does, and that a
      source name is measured in UTF-16 units on both sides and a source the script cannot give within core's caps is
      refused alone.
    - **`docs/checks/test-integrity.md`.** The `| TI12 |` row gains the words `patched definition`. A new wrapped
      sentence after the TI12 reading paragraph (line 37, 163 characters, left as it is) says TI12 also reads the
      `changed Python source files` at HEAD, parsed and never run. The Python paragraph (line 72) says those files are
      parsed in the same run.
    - **`docs/safety.md`.** The "Untrusted input stays data" bullet names the changed Python source files beside the
      Python test files as parsed by the runner's `python3`.
    - **`CHANGELOG.md`.** One wrapped line under `## [Unreleased]` `### Changed` (line 109) naming `CORE-643` and
      `TI12`, saying a Python patch target counts only when the patched definition is changed, with no new message
      code. No new heading.
27. **Build and check.** `pnpm build` (refreshes `packages/action/dist/index.js`), `pnpm test`, `pnpm lint`, and `pnpm
    exec biome check` on the AC test files. No long string is built from joined literals.

## Files

- `packages/core/src/diff/unified.ts` — `keepRanges` option, `DiffRange`, `newRanges` and `newRangesCut` on `DiffFile`, last in the entry
- `packages/core/src/signals/pythonSourceFiles.ts` — new: which paths are the Python source files TI12 reads, their range selector and their selection
- `packages/core/src/signals/changedLines.ts` — new: the changed lines of a diff entry, ranges checked before the status, and the interval test
- `packages/core/src/signals/pythonDefinitions.ts` — new: name-keyed Map tables and id-indexed file tables, caps, memo, the fixed charged-unit budget and its arithmetic, the module-bounded binding search with the plain-import rule, the resolution of one mock
- `packages/core/src/signals/mockTargets.ts` — the changed-file index with integer ids and its trie, the linear chargeable module search; `resolveMock` keeps its result
- `packages/core/src/signals/ti12.ts` — build the changed-file index and lookup once, resolve base and head mocks with the definitions rule into id-keyed maps, all or nothing per call; doc comment
- `packages/core/src/check.ts` — ask for ranges in the text parse, pass the index's sources to TI12; doc comment
- `packages/core/src/chunkInputs.ts` — `ReadDiffOptions.pythonSourceRanges`, opt-in; doc comment
- `packages/core/src/testIndex/pythonTypes.ts` — the source index types, the binding's full module and `plain` flag, and `PythonIndexRun.sources`
- `packages/core/src/testIndex/pythonPlan.ts` — `planPythonSources` and the stdin source flag
- `packages/core/src/testIndex/pythonRawChecks.ts` — new: `BadOutput` and the shared strict-check helpers, moved out of `pythonRaw.ts`
- `packages/core/src/testIndex/pythonSourceRaw.ts` — new: strict validation of one source entry, `plain` included, lengths in UTF-16 units
- `packages/core/src/testIndex/pythonRaw.ts` — import the moved helpers; map source ids; result `sources` only when sent
- `packages/core/src/testIndex/pythonOutcome.ts` — pass the source count through
- `packages/core/src/testIndex/pythonSides.ts` — `PythonTestIndex.sources` passthrough
- `packages/core/src/index.ts` — export the new functions and types
- `packages/node-io/src/pythonIndexScript.ts` — the source pass with the full imported module and `plain`, UTF-16 name caps that refuse and never cut, the best-effort output budget in UTF-8 bytes and the start deadline with their pinned lines; docstrings
- `packages/node-io/src/pythonIndex.ts` — `indexPythonTests` takes the changed sources and returns their entries
- `packages/node-io/src/pythonSources.ts` — `indexPythonSources` and the `PythonIndexer` type
- `packages/node-io/src/gatherSources.ts` — read the changed Python sources when a Python test file is indexed; widen `indexPython`
- `packages/node-io/src/index.ts` — export `indexPythonSources` and `PythonIndexer`
- `packages/cli/src/main.ts` — ask `readDiffChunks` for ranges; widen the `indexPython` dep type
- `packages/action/src/run.ts` — ask `readDiffChunks` for ranges on the local diff; widen the `indexPython` dep type
- `packages/action/dist/index.js` — rebuilt by `pnpm build`
- `fixtures/test-integrity/TI12/pass-py-other-method/change.diff` — new case
- `fixtures/test-integrity/TI12/pass-py-other-method/base/tests/test_mod.py.txt` — new case, base test
- `fixtures/test-integrity/TI12/pass-py-other-method/head/tests/test_mod.py.txt` — new case, head test
- `fixtures/test-integrity/TI12/pass-py-other-method/head/pkg/mod.py.txt` — new case, HEAD source
- `fixtures/test-integrity/TI12/pass-py-imported-class/change.diff` — new case
- `fixtures/test-integrity/TI12/pass-py-imported-class/base/tests/test_mod.py.txt` — new case, base test
- `fixtures/test-integrity/TI12/pass-py-imported-class/head/tests/test_mod.py.txt` — new case, head test
- `fixtures/test-integrity/TI12/pass-py-imported-class/head/pkg/mod.py.txt` — new case, HEAD source
- `fixtures/test-integrity/TI12/pass-py-stdlib-spy/change.diff` — new case
- `fixtures/test-integrity/TI12/pass-py-stdlib-spy/base/tests/test_mod.py.txt` — new case, base test
- `fixtures/test-integrity/TI12/pass-py-stdlib-spy/head/tests/test_mod.py.txt` — new case, head test
- `fixtures/test-integrity/TI12/pass-py-stdlib-spy/head/pkg/mod.py.txt` — new case, HEAD source
- `fixtures/test-integrity/TI12/warn-py-changed-function/change.diff` — new case
- `fixtures/test-integrity/TI12/warn-py-changed-function/base/tests/test_mod.py.txt` — new case, base test
- `fixtures/test-integrity/TI12/warn-py-changed-function/head/tests/test_mod.py.txt` — new case, head test
- `fixtures/test-integrity/TI12/warn-py-changed-function/head/pkg/mod.py.txt` — new case, HEAD source
- `fixtures/test-integrity/TI12/warn-py-changed-method/change.diff` — new case
- `fixtures/test-integrity/TI12/warn-py-changed-method/base/tests/test_mod.py.txt` — new case, base test
- `fixtures/test-integrity/TI12/warn-py-changed-method/head/tests/test_mod.py.txt` — new case, head test
- `fixtures/test-integrity/TI12/warn-py-changed-method/head/pkg/mod.py.txt` — new case, HEAD source
- `fixtures/test-integrity/TI12/warn-py-import-hop/change.diff` — new case
- `fixtures/test-integrity/TI12/warn-py-import-hop/base/tests/test_pkg.py.txt` — new case, base test
- `fixtures/test-integrity/TI12/warn-py-import-hop/head/tests/test_pkg.py.txt` — new case, head test
- `fixtures/test-integrity/TI12/warn-py-import-hop/head/pkg/__init__.py.txt` — new case, HEAD package init
- `fixtures/test-integrity/TI12/warn-py-import-hop/head/pkg/core.py.txt` — new case, HEAD source
- `fixtures/test-integrity/TI12/warn-py-source-unread/change.diff` — new case
- `fixtures/test-integrity/TI12/warn-py-source-unread/base/tests/test_mod.py.txt` — new case, base test
- `fixtures/test-integrity/TI12/warn-py-source-unread/head/tests/test_mod.py.txt` — new case, head test
- `fixtures/test-integrity/TI12/warn-py-source-unread/head/pkg/mod.py.txt` — new case, HEAD source the index refuses
- `fixtures/test-integrity/TI12/warn-py-patch/head/app/cart.py.txt` — HEAD source added to the existing case
- `fixtures/test-integrity/TI12/warn-py-mocker-src/head/src/pkg/prices.py.txt` — HEAD source added to the existing case
- `fixtures/test-integrity/TI12/warn-py-monkeypatch/head/app/store/__init__.py.txt` — HEAD source added to the existing case
- `packages/core/test/diff-new-ranges.test.ts` — new: the `keepRanges` option, its cut, and the opt-in `readDiffChunks`
- `packages/core/test/python-module-search.test.ts` — new: the trie search equals today's prefix loop, its ids, and its charging
- `packages/core/test/ti12-python-definitions.test.ts` — new: the changed-line rule and the lookup, every must-trigger constraint, ranges absent on an added file, caps, memo, the fixed budget with a long changed path, package-init and plain-import cases
- `packages/core/test/ti12-python-definitions-growth.test.ts` — new: linear growth with `measureGrowth`, one long specifier and one long changed path included
- `packages/core/test/py-index-source-raw.test.ts` — new: strict validation of the source part, `plain` included
- `packages/core/test/py-index-source-plan.test.ts` — new: the source plan, its budget and the stdin flag
- `packages/node-io/test/py-index-sources-script.test.ts` — new: the real script on source text and every import form, read through core's strict check, test entries and test-only output unchanged, constant pins
- `packages/node-io/test/py-index-sources-budgets.test.ts` — new: the output budget in UTF-8 bytes, a non-ASCII case included, and the start deadline, each made to fire
- `packages/node-io/test/py-index-sources-growth.test.ts` — new: the source pass grows linearly with the source text
- `packages/node-io/test/ti12-python-sources-gather.test.ts` — new: when `gatherSources` reads sources and how it calls the indexer
- `packages/node-io/test/ti12-python-fixtures.test.ts` — new: the must-trigger fixture cases through the real interpreter
- `docs/LIMITS.md` — "What TI12 misses" rewritten for the rule
- `docs/THREAT-MODEL.md` — rows A1 and C3 and residual 20 name the changed Python source files
- `docs/checks/test-integrity.md` — the TI12 row, a TI12 reading sentence, the Python paragraph
- `docs/safety.md` — the untrusted-input bullet names the changed Python source files
- `CHANGELOG.md` — one line under Unreleased, Changed

### Explicitly not touched

- `schema/report.v2.json` — no schema change (AGENTS.md rule 2)
- `packages/core/src/report.ts` — no report type change
- `packages/core/src/signals/registry.ts` — TI12 keeps its id, message, fix hint and accept rule
- `fixtures/golden/` — every golden file stays byte-identical
- `docs/PRECISION.md` — the corpus re-run follows outside this loop
- `docs/output.md` — no new message code
- `docs/development.md` — its node-io table row is 383 characters and cannot be wrapped (Risks)
- `AGENTS.md` — an instruction file; its node-io Layout sentence is the SPEC's "Needs a person" item
- `packages/core/test/ac-stream-diff.test.ts` — reused as is; `readDiffChunks` without the option is unchanged
- `packages/node-io/test/ac-ti12-python-index.test.ts` — reused as is; no changed sources are sent, so its cases still warn
- `packages/core/test/ac-ti06-ti12-docs.test.ts` — reused as is; every new fixture file ends `.txt` or `.diff`
- `packages/node-io/test/ac-py-index-spawn.test.ts` — reused as is; a test-only run's stdin and args are unchanged
- `packages/node-io/test/ac-gather-sources-parity.test.ts` — reused as is
- `packages/core/test/growth.ts` — reused helper

## Acceptance mapping

- AC-1 (`pass-py-other-method`) → steps 13 and 24: F is `pkg/mod.py`; the member `prompt` of `Installer` holds no
  changed line, so the mock does not count.
- AC-2 (`pass-py-imported-class`) → step 13: `Client` binds module `httpx`, attr `Client`, not plain; `D =
  httpx.Client`, searched down to `httpx`, reaches no changed file.
- AC-3 (`pass-py-stdlib-spy`) → step 13: `os` is a plain binding of module `os`; `D = os.replace`, `S = 1`, searched
  down to `os`, reaches none.
- AC-4 (`warn-py-import-hop`) → step 13: in `pkg/__init__.py`, `Name` binds level 1, module `core`; `M = pkg.core`,
  `D = pkg.core.Name`, which reaches the changed `pkg/core.py` with `Name` left; its class holds a changed line and the
  finding names `pkg/core.py` only.
- AC-5 → steps 13 and 14: the first call of each pair does not count and the second does, so the id-keyed target map
  keeps the second call's line (a function, a method, an `async def`, a nested-class method, `func.attr`, a bare class).
- AC-6 → step 14: base mocks go through the same rule; the base `prompt` patch resolves to nothing, so the head `run`
  patch is new.
- AC-7 → steps 12 and 13: the five callees take one path; none of the patched names holds line 14.
- AC-8 → step 13: `close` (inherited) and `timeout` (class attribute) are not members of `Installer`; `Inner`,
  `Inner.go` and `prompt.return_value` hold no changed line.
- AC-9 → step 13: `os` (plain, module `os`: `D = os.replace` or `os.path.join`, `S = 1`), `json` (plain, module
  `json.decoder`: `D = json.decoder.JSONDecoder`, `S = 2`), `c` (module `a.b`, not plain: `D = a.b.load`, `S = 2`), `C`
  (`httpx`), `Thing` (`pkg.other`) and `Near` (`pkg.near`) are each searched no shorter than the module the statement
  names and reach no changed file.
- AC-10 → step 13: `Near` follows to `pkg/near.py`, where `stop` holds no changed line and `go` and `Near` do. In
  `pkg/__init__.py`, `from . import near` gives `M = pkg`, `D = pkg.near`; the deepest node walked is the changed
  `pkg/near.py` with no part left, which counts and names `pkg/near.py`.
- AC-11 → step 13: three bindings are followed (`a` → `b` → `c` → `d`), each searched down to its own module; `X.go`
  holds the changed line and `X.stop` does not; the finding names `pkg/d.py`. The mock spends about 450 charged units
  (step 13's arithmetic), far below the budget.
- AC-12 → steps 2, 4 and 15: `+13,0` gives lines 13 and 14 (`total`); `+10,0` gives 10 and 11 (`helper`); `+11,7`
  gives 11 to 17 (`total` and `fetch`); check()'s text parse asks for the raw header ranges.
- AC-13 → steps 4 and 13: with the ranges asked for, an added `pkg/new.py` carries `newRanges` and is `"all"`, so
  `total` counts and the `Client` binding to `httpx` does not; a rename with no hunk has `newRanges` `[]`, which is
  `"all"` for `pkg/moved.py` (found through `changedSources`' new path, the old and new keys sharing one id).
- AC-14 → step 13: the followed binding is searched no shorter than its module (`pkg.other`, `pkg.near`), so the
  changed `pkg/__init__.py` never answers it; in the third case the own-package rule stops `from . import near` from
  leading back into `pkg/__init__.py`, and `pkg/near.py` is untouched.
- AC-15 → step 13: every same-named member is tried and any one counts (the setter `value`; either `load`); in variant
  four neither holds the changed line.
- AC-16 → steps 13 and 18: only top-level definitions and imports are indexed; `far` follows its import to the untouched
  `pkg/near.py`; the `helper` under `if` and the `total` under `try` are not indexed, so the top-level ones decide.
- AC-17 → steps 12 and 13: with `Map` tables (the trie's children included) a top-level `constructor`-like name is a
  name not found, which counts and names `pkg/mod.py`; as a member of `Installer` it is not defined, so it does not
  count.
- AC-18 → steps 12 and 13: in the large cases the first search walks `pkg`, `mod` and stops at `x` (no changed path
  below `pkg/mod`), charged a few dozen units, never a join of 100 prefixes; each `rest` has 101 parts, over
  `MAX_LOOKUP_PARTS`, so the cap scan stops after 33 parts and the mock keeps today's result (one finding naming
  `pkg/mod.py`), and the work per mock is constant after the specifier's split, so the ratio is near 4. In the control
  each of three bindings named `x` (`import <D> as x`, not plain) is searched down to its three-part module and reaches
  no changed file, so there is no finding (today it warns).
- AC-19 → steps 2 and 16: without the option `readDiffChunks` builds the reader exactly as today; with
  `pythonSourceRanges: true` the Python source entries `pkg/mod.py` and `pkg/new.py` gain `newRanges` (`13/0`, `30/1`;
  `1/3`) as their last key, and `tests/test_mod.py` and `docs/notes.md` gain nothing.
- AC-20 → steps 16, 19 to 21 and 23: the CLI asks for ranges, `gatherSources` reads `pkg/mod.py` at HEAD and sends it in
  the one interpreter run, and `check()` reports the `run` patch only.
- AC-21 → the same steps through the Action's local diff (`run.ts` line 771) and the shared `gatherSources`.
- AC-22 → step 26, `docs/LIMITS.md`.
- AC-23 → step 26, `docs/THREAT-MODEL.md`.
- AC-24 → step 26, `docs/checks/test-integrity.md` and `CHANGELOG.md`.

## Risks & open questions

- **G2-1 was addressed to a person; this re-plan chose the SPEC's reading.** The round 2 grill asked either to keep
  the full imported name or to pin the depth-1 reading. The triage set the re-plan to keep the full name, and this
  plan does: a plain `import a.b` is followed no shorter than the part of `a.b` the patched name continues with,
  which reports less than round 2 in one case (an untouched `a/b.py` beside a changed `a/__init__.py` that does not
  bind `b`) and matches what Python binds. A rest that leaves the imported name is still looked up in the package, as
  before. Step 25 pins both, step 26 documents them, and the supervisor may want to see the choice.
- **Behaviour the SPEC leaves to the plan, chosen on the side the stopped run's grill accepted.** A followed binding is
  searched no shorter than its module, and `from . import near` in a package's own `__init__.py` names the submodule
  and never leads back into that file. Both only remove findings in cases AC-14 names; step 25 pins them and step 26
  documents them. A sibling module's `from . import near` that the search answers with a changed `pkg/__init__.py` not
  binding `near` is reported and names that `__init__.py`, as the SPEC's must-trigger Constraint asks (round 1's G1-4,
  triaged `proceed`; the triage notes the supervisor may still want to see it).
- **An edit to the decorator lines alone is a new silent miss.** Definitions start at their `def` or `class` line
  (SPEC Assumptions); `docs/LIMITS.md` says so.
- **The module search is rebuilt (G1-1) and files become ids (G2-3).** `resolveMock`'s Python branch and TI12's first
  search walk a trie of the changed paths, and TI12's target maps and moved set are keyed by id. The result must equal
  today's for every input; `python-module-search.test.ts` compares the search with a copy of today's loop on a
  generated corpus and the edge keys, and every existing TI12 test and fixture still runs through it. A mismatch the
  corpus misses would change which file a finding names or whether one is given, so the build keeps the old loop's copy
  in that test as the oracle.
- **The fixed budget is an estimate of what ordinary input needs (G1-3, G1-7).** 2^25 charged units hold, by step 13's
  arithmetic, about 74,000 distinct realistic mocks or about 1,880 at the caps in one call; the CPU time of a spent
  budget is estimated, not measured, at well under a second. A change that spends it keeps today's warning for every
  Python mock of the call. No test holds a wall-clock budget, so the absolute time is not pinned; the build may print
  the hostile case's CPU time in that test's output for the record, never assert on it.
- **The all-or-nothing fallback** costs one more pass of today's result on a call that spends its budget: one
  uncharged module walk per Python mock, at most the specifier's own code units, so at most the Python specifier text
  of the touched test files.
- **The two script budgets are best effort.** They only turn a source into "unread", which keeps today's warning; a run
  can still pass the 30 s kill and lose its test index; the docs say so. The deadline is time-based, so a slow runner
  may leave a source unread that a fast one reads. The output budget is counted in UTF-8 bytes (G2-2), so non-ASCII
  names cannot carry the output past core's cap through it; a test entry is never refused for the budget, as today.
- **A mock specifier still has no length bound.** Its split (today's) is linear in its length, and the module search
  is now linear too, so a long specifier costs at most its own length, uncharged only on the fallback pass.
- **Vendored Python files** the change touches are read and parsed though TI12 never looks them up; they can only push
  real sources into "unread". A filter is a follow-up.
- **`docs/development.md` goes one clause stale**, as `AGENTS.md` does: its `packages/node-io` row says the `python3`
  subprocess indexes Python test files, true as far as it goes. Adding the clause would make a 383-character table row
  longer than 400, so it is left for a person with the SPEC's `AGENTS.md` item.
- **A parsed diff from a caller that does not ask for ranges** has no ranges on any entry, an added one included, so
  TI12 warns as today for its Python mocks; the CLI and the Action ask, and `check()` asks when it parses a diff text
  itself.
- **Dist size.** The change adds a few kilobytes to the CLI and Action bundles; step 1 re-reads the 12,000,000-byte
  limits.
- **For `/pharn-test`.** The AC tests drive `indexPythonSources(tests, changed)` (node-io), where `changed` is the
  case's head `.py` files that are not test files, then `check()` in mode `block` with `diff: { text }`; AC-18 measures
  `check()` alone with `measureGrowth`; AC-19 drives `readDiffChunks` with and without `{ pythonSourceRanges: true }`;
  AC-20 drives the CLI's `main()` with `nodeDeps` in a temporary repository; AC-21 the Action's `run()` with
  `packages/action/test/harness.ts` and the real git runners. The functions these name are added by the build, so each
  AC test loads them inside its test body. No title may hold `if (` next to the word python. The public targets in
  `AC-TESTS.md` are unchanged by this re-plan.
