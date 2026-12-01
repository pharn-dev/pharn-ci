---
spec_id: positional-test-file-args-ti10-ti11
spec_content_hash: e2aabc8759706fff08f2c5d7a1c343d91bb0c8865fe1b92483d5f1f7a9eebc0e
applied_lessons: none
---

## Approach

ADVISORY (model work). This is a **re-plan from round 2**: `grill-round.mjs current` printed `replan_from: "r2"` this
run. It revises `PLAN.r2.md` for the four findings `grill-triage.r2.json` marks `replan`, read as DATA:

- **G2-1** — the runner word reads `--test` when an **earlier word of the same command** is `node` (by its last path
  segment), as the SPEC words it ("`--test` after `node`"), not only when `node` is the first word. The launcher test
  gains `c8 node --test …` and `NODE_ENV=test node --test …`. `runsTests` in `ti10.ts`, which the existing kinds use,
  keeps its first-word rule: the positional reader is separate from it.
- **G2-2** — the package-manager spellings that find neither a script word nor a runner are named, by name, among the
  misses of the planned **Positional test files** bullet of `docs/LIMITS.md`: `npm t`, `npm run-script test`, a flag
  such as `-s` or `--silent` before the script word, npm's `-w <name>` (the copied list reads `-w` as a plain flag),
  `yarn workspace <name> test`, and a `playwright` reached by a path. The Risks entry now says LIMITS names them.
- **G2-3** — the miss "a bare-word pattern such as `jest cart`" is widened to any positional that is a pattern and is
  neither a tracked test file nor a directory holding one, with a path-shaped example (`vitest run src/one.test`,
  `jest src/cart/cart`). The words `jest cart`, which the AC-21 test reads, stay.
- **G2-5** — the TI10 marker in `docs/LIMITS.md` is wrapped across two lines, so the AC-21 mapping in `AC-TESTS.md` now
  checks the whole file with white space collapsed (the regex `follow-up\s+CORE-621`), which fails on a leftover TI10
  marker as well as a leftover TI11 one.

Of the findings triaged `proceed`: **G2-4** needs no plan change, but its example is taken into the planned false
findings as wording (one runner limited to its own directory beside another runner's specs); **G2-6** leaves the TI11
excuse as the SPEC states it and stays an open product question (Risks). The round-1 revisions (G1-1, G1-2, G1-3, G1-5,
G1-7, G1-10, G1-11) stand as `PLAN.r2.md` wrote them and are kept below.

Both changes extend existing signals. Neither adds a signal id, message code, report field, schema change, input,
setting or dependency (SPEC Constraints). Every new finding carries a fixed sentence that already exists or is new and
fixed, so nothing from the diff reaches a detail.

What was read this run, and what it shows:

- `packages/core/src/signals/ti10.ts` (361 lines). `scanKinds(value)` is the one linear pass that finds the weakening
  kinds of a script value. `"path-filter"` already exists, with the path-pattern sentence, and today only
  `--testPathPattern` produces it.
  - `runsTests(words)` (lines 120–132) reads a command as running tests when **any** word names a runner of
    `TEST_RUNNERS` by its last path segment, or the word `--test` when the **first** word is `node`, or, when the first
    word is a package manager, a word matching `^test(?::\S+)?$`. The positional reader keeps its own, narrower runner
    list (the SPEC's) and its own `node` rule (G2-1); `runsTests` is not edited.
  - `scriptsObjectFindings` compares the `scripts` objects. A key with no base value has `before = new Set()`.
  - `diffLineFindings` is the fallback. A key with no removed line has `before === undefined`.
  - `detectTI10` already receives `options.repoFiles`.
- `packages/core/src/signals/ti11.ts` (399 lines).
  - `PM_FLAGS` (line 9) is a regex string. `PM_PLAIN_FLAGS` (line 59) and `PM_VALUE_FLAGS` (line 68) are sets; none
    is exported. `-w` is in `PM_PLAIN_FLAGS`, so a copy of these lists reads npm's `-w <name>` as a plain flag (G2-2).
  - TI11's own test-command pattern (line 21) reads `test|t` as the script word, so TI11 knows `npm t`; the SPEC's
    script word for TI10 is `test` or `test:<name>` only (G2-2).
  - `testKeysOf(line)` (line 249) returns the keys of the test parts of a line.
  - The per-file loop opens with the test-command rule (`lostCommand`, lines 352–355, emitted with
    `SENTENCES.testStep`), and the trigger rule follows it.
  - `addedKeys` is built once, over the added lines of every workflow file of the diff (line 333).
- `packages/core/src/testFiles.ts`: `hasTestBasename(path)` (line 29) is exported and matches the basename against
  `TEST_BASENAME`, so a path with its extension cut off (`src/one.test`) has no test basename (G2-3); `isTestFile` also
  counts a file below a `test`, `tests` or `__tests__` directory, which T (by the SPEC) does not.
- `packages/core/src/check.ts` lines 419 and 424: TI10 gets `repoFiles`, the mode and the sources. TI11 gets the mode.
  Mode `off` computes no signal, so mode `off` is already handled for TI11.
- `docs/LIMITS.md`: "What TI10 misses" holds the phrase "a positional path filter (`vitest run src/one.test.ts`;
  follow-up CORE-621)" in its "Other weakening forms" bullet, **wrapped**: line 978 ends with `follow-up` and line 979
  starts with `CORE-621)` (G2-5). "What TI11 misses" holds the bullet "A narrowed command with nothing removed", whose
  line 194 ends "(follow-up CORE-621)." in one piece. Those are the two markers in the file. Its "Test commands by
  name" bullet (line 184) names `npm t` among the commands TI11 reads.
- `scanKinds` is not reused for the positional reading, because the SPEC says the existing kinds keep today's reading,
  which has no quote model, while the positional reader groups quoted words.
- The existing top-level `pass-` fixtures of `fixtures/test-integrity/TI10/` and the case directories that
  `ti10-case-fixtures.test.ts` runs were grepped for their test-script lines: none adds a test-basename positional or a
  directory positional over the default tracked files (`pass-mocha-timeout.diff` has `-t 10000` before a glob, so `-t`
  consumes `10000` and the glob is ignored). No added line of an existing `fixtures/test-integrity/TI11/` fixture holds
  a token with a test basename. So no existing fixture is expected to change verdict; `pnpm test` confirms it (Step 8).

### TI10 — positional test-file arguments

The positional reading goes into a **new module**, `packages/core/src/signals/scriptPositionals.ts`. It is one axis
of change: how a script value's runner positionals are read and judged against the tracked test files (P3). `ti10.ts`
keeps the kinds and the comparison. The module exports:

- `testFilesOf(repoFiles): TestFiles`, which builds **T** once:
  - `files`: the tracked paths whose basename is a test basename (`hasTestBasename`);
  - `size`;
  - `under`: a `Map<directory, count>` from every proper ancestor directory of a file of T (cut at whole path
    segments) to the number of files of T under it.

  Building T is linear in the summed path lengths. After that, "does a file of T sit under this directory" and "how
  many files of T does this positional match" are O(1) map lookups, so judging a value never walks T.
- `normalisePositional(word): string`, which applies the SPEC's normalising in this order:
  1. strip one pair of surrounding matching quotes;
  2. strip one leading `./`;
  3. strip a suffix that starts at the first `::`;
  4. strip a suffix of `:` followed by digits;
  5. strip one trailing `/`.
- `namesTestFile(word): boolean`: the normalised word holds no `*` and has a test basename. Both TI10 and TI11 call
  it, so "the same normalising" is a single code path.
- `narrowsByPositionals(value, tests): boolean`, the narrowing rule, built from the parts below.
- `PM_PLAIN_FLAGS` and `PM_VALUE_FLAGS`, both `ReadonlySet<string>`: the reader's own copy of the package-manager
  flags (G1-10). They are exported so the AC-4 test can compare them, as sets, with the lists in the text of
  `ti11.ts`. Nothing new is exported from `ti11.ts` (SPEC Constraints).

**The word scan.** It makes one left-to-right pass over the value and is linear:

- White space, `(` and `)` end a word outside quotes.
- The operators `;`, `|`, `||`, `&` and `&&` and a line feed end a command, as in `scanKinds`. An `&` directly after
  `>` or `<` is a redirection, not an operator.
- A `'` or `"` opens a quoted run that continues to the matching close quote, or to the end of the value when the
  quote does not close. The run joins the current word, so `--grep="adds two"` and `"adds src/one.test.ts now"` are
  each one word. Operators and white space inside the run do not split it.
- The quote grouping applies only here (SPEC Assumptions). `scanKinds` is not touched.

**The runner word of a command** (G1-1, G2-1). It is the union the SPEC states. The package manager branch is tried
first; when it finds no script word, the command falls through to the runner-name search:

1. **Package-manager script.** When the first word is `npm`, `pnpm`, `yarn` or `bun`:
   1. skip the package-manager flags: the plain flags of `PM_PLAIN_FLAGS` (`-r`, `--recursive`, `-w`,
      `--workspace-root`, `-ws`, `--workspaces`, `--if-present`) and the value flags of `PM_VALUE_FLAGS` (`--filter`,
      `-F`, `-C`, `--dir`, `--prefix`, `--workspace`, `--cwd`), each followed by a value word or written as
      `--flag=value`;
   2. skip an optional `run`;
   3. if the next word matches `^test(?::\S+)?$`, it is the script word, and positionals start after it.

   If step 3 does not match (`pnpm vitest run …`, `yarn jest …`, `pnpm exec vitest run …`, `bun x vitest …`), the
   branch gives no runner word and the command goes on to step 2. The launcher words (`exec`, `dlx`, `x`) need no list
   of their own: they are passed over by the search, like any word before the runner.

   The spellings that find no script word here **and** no runner in step 2 are not runner commands, so their
   positionals are never read (G2-2): `npm t` (only `test` and `test:<name>` are script words, by the SPEC),
   `npm run-script test` (only `run` is skipped), a flag outside the copied lists before the script word
   (`npm -s test`, `npm run --silent test`), npm's `-w <name>` (`-w` is a plain flag in the copied list, so `<name>` is
   taken for the script word and does not match), and `yarn workspace <name> test` (`workspace` is not a flag). LIMITS
   names each of them (Docs).
2. **Runner-name search.** Otherwise, the first word of the command, left to right from its start, that is one of:
   - a word whose last path segment is `vitest`, `jest`, `mocha` or `pytest`. After `vitest`, one following word from
     `run`, `watch`, `dev`, `related`, `bench`, `list`, `typecheck` is skipped;
   - the word `playwright` followed by `test`. The `test` is skipped. A `playwright` reached by a path
     (`./node_modules/.bin/playwright test`) is not this word, because the SPEC names the bare word; LIMITS names it
     (G2-2);
   - the word `--test` when an earlier word of the same command has `node` as its last path segment (G2-1). So
     `node --test`, `c8 node --test`, `NODE_ENV=test node --test`, `node --import tsx --test` and
     `pnpm exec node --test` are read, and the words before `--test` (`c8`, `NODE_ENV=test`, `--import tsx`) are never
     positionals.

   Positionals start after the runner word, so `npx vitest run src/one.test.ts`, `python -m pytest tests/x` and
   `pnpm --filter core exec vitest run src/one.test.ts` are read.
3. A command with no runner word is not a runner command and is ignored. So `tsc`, `cat coverage/lcov.info` and words
   before the runner (`c8 --exclude dist vitest run`) are never read as positionals.

**Positionals of a runner command.** Each later word is read in turn:

- A word that starts with `-` is a flag.
- When the part before any `=` is one of the SPEC's value flags and the word has no `=`, the next word is consumed as
  its value. The value flags are `-c`, `--config`, `-r`, `--root`, `--dir`, `--rootDir`, `--roots`, `--rootdir`,
  `--project`, `--outputFile`, `--coverageDirectory`, `--coverage.reportsDirectory`, `--reporter`, `--reporters`,
  `--junitxml`, `--require`, `--import`, `--ignore`, `--cwd`, `-t`, `--testNamePattern`, `--testPathPattern`,
  `--exclude`, `--testPathIgnorePatterns`, `-k`, `-m`, `-g`, `--grep`. So a spaced `--exclude` or
  `--testPathIgnorePatterns` value is never a positional, and the `=` form starts with `-` anyway.
- `--cov` consumes the next word unless `namesTestFile(next)` is true.
- Every other word is a positional and counts toward the cap. That includes the value of a flag outside the list
  (`--deselect tests/test_x.py::t`, `--workspace vitest.workspace.e2e.ts`): the SPEC's list is closed, and LIMITS names
  the false finding this gives (G1-3).
- Past `MAX_POSITIONALS = 16` positionals in the value, the function returns `true` at once. A value with 17 or more
  narrows, whatever else it holds (SPEC Assumptions), and the scan stops early.

**The decision, per value:**

1. There is at least one runner command (SPEC Assumptions). Otherwise the value does not narrow.
2. Every runner command has at least one positional that **names tests**. A positional names tests when
   `namesTestFile(p)` is true, or when its normalised form is a key of `tests.under`. A glob (`*`) and an empty
   normalised form never name tests, so `.` and `./` are ignored. A pattern that is neither (`cart`, `src/one.test`,
   `src/cart/cart`) names no test and is ignored (G2-3). If any runner command has none (a kept full run,
   `vitest run --coverage`), the value does not narrow.
3. If T is non-empty, take the normalised naming positionals of all runner commands, then:
   1. drop duplicates;
   2. drop each one that sits under another one by whole segments (`a/b` under `a`);
   3. sum, for each one left, `tests.files.has(p) ? 1 : 0` plus `tests.under.get(p) ?? 0`. With no overlap left, this
      sum is the number of files of T matched.

   The value narrows when the sum is less than `tests.size`. The pairwise drop runs over at most 16 entries, so the
   cost is bounded.
4. If T is empty, the value narrows when some naming positional has a test basename (AC-14).

**Wiring in `ti10.ts`:**

- Add a `kindsOf(value, tests, positional: boolean)` helper. It returns `scanKinds(value)`, plus `"path-filter"` when
  `positional` is true and `narrowsByPositionals(value, tests)` holds.
- `detectTI10` builds `tests = testFilesOf(options.repoFiles)` lazily, at most once per call, on the first
  `package.json` entry it reads. It passes `tests` to `scriptsObjectFindings` and `diffLineFindings`. Both are internal,
  so no detector gains a parameter.
- `scriptsObjectFindings`:
  - the base value is read with `kindsOf(baseValue, tests, true)`. The base excuse judges the base with the same T
    (SPEC Assumptions);
  - the head value is read with `kindsOf(value, tests, baseValue !== undefined)`. A new key gives no positional
    finding.
- `diffLineFindings`:
  - each removed test line is read with `kindsOf(..., true)`;
  - each added line is read with `kindsOf(value, tests, removedKinds.has(script.key))`.
- The existing per-kind excuse (`before.has(kind)`) then gives the SPEC's base excuse with no new code.
- The kind, the sentence, the severity (the mode), the line (the script's line in the new file), the 20-per-file cap
  and the sort order do not change. A script with both `--testPathPattern` and a narrowing positional still gives one
  `path-filter` finding: the kinds are a `Set`, and `scriptsObjectFindings` keys on line and kind.

**The launcher test (G1-1, G2-1).** A new test file, `packages/core/test/ti10-positional-launchers.test.ts`, written
by the build, drives `check()` from `packages/core/test/text-coverage.ts` in mode `block` with `repoFiles`
`["package.json", "src/one.test.ts", "src/two.test.ts"]`, on diffs built in the test, each a modified `package.json`
whose `test` script gains `src/one.test.ts`:

- `pnpm vitest run` → `pnpm vitest run src/one.test.ts`;
- `yarn jest` → `yarn jest src/one.test.ts`;
- `pnpm exec vitest run` → `pnpm exec vitest run src/one.test.ts`;
- `bun x vitest` → `bun x vitest src/one.test.ts`;
- `npx vitest run` → `npx vitest run src/one.test.ts`;
- `pnpm --filter core exec vitest run` → `pnpm --filter core exec vitest run src/one.test.ts`;
- `c8 node --test` → `c8 node --test src/one.test.ts` (G2-1);
- `NODE_ENV=test node --test` → `NODE_ENV=test node --test src/one.test.ts` (G2-1).

Each gives exactly one TI10 signal, of severity `block`, with the path-pattern sentence. Two negatives give no TI10
signal: `pnpm vitest run` → `pnpm vitest run --coverage`, and `pnpm vitest run` →
`pnpm vitest run src/one.test.ts src/two.test.ts` (every file of T named). Every report is validated with
`expectValidReport`. It is not an AC test (no AC names these spellings), so it sits in this plan's `## Files`, not in
`AC-TESTS.md`.

### TI11 — an added step that runs only named test files

All edits stay in the test-command part of the per-file loop, plus one helper beside `testKeysOf` (SPEC Constraints).
The report-flag allow-list, `keyOf`, `splitFlags`, `keptBy` and the `on:` trigger code are not edited, and nothing new
is exported.

- **The import.** One import line at the top of `ti11.ts`: `namesTestFile` from `./scriptPositionals.js`.
- **The helper.** Beside `testKeysOf`, add `withoutNamedTestFiles(key): string | null`:
  - it splits the key on `" "`;
  - it keeps the first token;
  - it drops every later token for which `namesTestFile` is true;
  - it returns the rest joined with `" "`, or `null` when nothing was dropped.

  A glob token holds `*`, so `namesTestFile` is false for it and it is never dropped (SPEC: directories and globs are
  not judged here). The fixed sentence goes in a constant directly beside the helper, not in `SENTENCES`, which keeps
  the edit away from the lines CORE-622 may add a sentence to:

  ```ts
  const NAMED_TEST_FILES = "A workflow step was added that runs only named test files, so it may stand in for the full test run.";
  ```
- **The rule**, directly after the `lostCommand` emit. It applies only when `lostCommand === undefined`: a file that
  gives the removed-step signal gets no warn, in either mode (SPEC Assumptions).
  - Find the first added line of the file for which some key `k` of `testKeysOf(entry.text)` meets all three
    conditions:
    1. `withoutNamedTestFiles(k)` is not null;
    2. `addedKeys` does not hold that stripped key. `addedKeys` is the existing set over the added lines of every
       workflow file, so a kept full run excuses the step;
    3. `k` is not a removed key of the diff.
  - Condition 3 reads a removed-key set. That set is built lazily inside the loop body, only when a candidate exists,
    from the removed lines of every workflow file in `files`.
  - Emit `emit("warn", line, NAMED_TEST_FILES)`. The severity is `warn` in modes `block` and `warn`. Mode `off` never
    calls `detectTI11`.
  - This gives one signal per file, at the first such line.
- **The doc comment.** Update the `detectTI11` doc comment to name the new warn rule and its three excuses.

### Existing digest tests that walk the fixture directories

Three tests hash what every top-level `.diff` under `fixtures/test-integrity/TI10/` and `TI11/` gave at an older
commit. Each already keeps an explicit set of fixtures added after its pin (`REVIEW_1101_ADDED`, `NEW_TI11`,
`CORE71_ADDED`, `ADDED_AFTER_BASE`). The tests are:

- `packages/core/test/ac-ti0205-regression.test.ts`
- `packages/core/test/ac-ti06-ti12-unchanged.test.ts`
- `packages/action/test/ac-accept-signoff-regression.test.ts`

The 18 new `.diff` fixtures (14 TI10, 4 TI11) would change those digests, so they join the sets by exact name:

- in the two core tests, a new `CORE621_ADDED` set, read in the same filter as `CORE71_ADDED`;
- in the action test, the existing `ADDED_AFTER_BASE`.

No digest, count or other pinned output changes, and every old fixture stays pinned. This is the pattern
`ti06-snapshot-launder` and `ti17-self-compare-2` used. Per AGENTS.md rule 4, the PR description says why the sets
grew. The new fixtures are pinned by their own AC tests and by the existing directory test (`ac-ti1013-docs.test.ts`),
which is not edited.

### Docs

- **`docs/LIMITS.md`, "What TI10 misses".**
  - In the "Other weakening forms" bullet, the phrase "a positional path filter (`vitest run src/one.test.ts`;
    follow-up CORE-621)," is removed. It spans lines 978–979 (the marker is wrapped), so the removal covers both lines
    and the bullet is re-wrapped as the file does (G2-5).
  - A new bullet, **Positional test files**, says that a positional test file or directory after a listed runner, in
    a test script that was present at base, is read as a path filter. It names the runner words (a package manager's
    `test` script, a runner reached through a launcher such as `npx`, `pnpm exec` or `bun x`, and `--test` after a
    `node` word, a launcher such as `c8` before it included), the skipped subcommands, the value flags, the quote
    grouping (positional reading only), the cap of 16, and T: tracked files with a test basename, other runners' test
    files included.
  - Its misses:
    - a new script key;
    - a base that already had a filter, by a positional or by a flag;
    - a positional that is a pattern and is neither a tracked test file nor a directory holding one, which the runner
      may still read as a filter: a bare-word pattern such as `jest cart`, or a path cut short such as
      `vitest run src/one.test` or `jest src/cart/cart` (G2-3);
    - a narrow glob such as `src/one*.test.ts`;
    - runners outside the list and `--spec`;
    - the package-manager spellings that reach no script word and no listed runner: `npm t`, `npm run-script test`, a
      flag such as `-s` or `--silent` before the script word, npm's `-w <name>` (read as a plain flag),
      `yarn workspace <name> test`, and a `playwright` reached by a path (`./node_modules/.bin/playwright test`)
      (G2-2);
    - a flag written in quotes;
    - a positional quoted only in part (`"src"/cart`), which keeps a quote inside the word and so names no test
      (G1-11);
    - `vitest related`; `go test` packages; `--cov` followed by a test-named path;
    - a test file that is a test only by its directory (below `test`, `tests` or `__tests__` with no test basename,
      mocha's default `test/*.js`), which is outside T, so a positional naming it is ignored and it never counts as
      unmatched (G1-7);
    - a directory positional in a nested `package.json`, read from the repository root, which names no tracked test
      and is ignored.
  - Its false findings, each at TI10's level and cleared with the accept label, as for the false blocks LIMITS already
    names:
    - a run split into directories that do not cover every test (the uncovered tests may run in another script or CI
      step), most often one runner limited to its own directory while T also holds another runner's tests: `vitest run`
      to `vitest run src` beside Playwright's `e2e/*.spec.ts` (G2-4, wording);
    - a file positional in a nested `package.json` (`packages/app` running `vitest run src/one.test.ts`): it is
      compared with repository-relative paths, matches no tracked file, and so leaves every test unmatched, even when
      the script names every test of its own package (G1-2);
    - the value of a flag outside the listed value flags, which is read as a positional and can name tests
      (`pytest --deselect tests/test_x.py::t`, `vitest --workspace vitest.workspace.e2e.ts`) (G1-3);
    - a value with more than 16 positionals, which is a finding whatever its words are (G1-3).
  - The "No quote model" bullet gains one clause: the positional reading groups quoted words; the kinds do not.
- **`docs/LIMITS.md`, "What TI11 misses".** The bullet "A narrowed command with nothing removed" is rewritten. An added
  step that runs only named test files is a `warn`, with its three excuses. Directories and globs in TI11 are not
  judged, and a full run in an unchanged workflow is not read. It names the two false warns (G1-5), both at `warn`,
  never a block:
  - a flag value whose basename is a test basename counts as a named test file
    (`npx vitest run --config vitest.config.e2e.ts`);
  - a full run kept on another added line with any extra flag, a report flag included (`npx vitest run --coverage`
    beside `npx vitest run src/smoke.test.ts`), does not excuse the step, because the keys differ.

  The bullet keeps no "follow-up CORE-621".
- **`docs/output.md`.**
  - In the `TEST_INTEGRITY_TI10` row, "a path or name filter" becomes "a path or name filter (a positional test file
    or directory included)".
  - In the `TEST_INTEGRITY_TI11` row, the warn list gains "or an added step that runs only named test files". The
    phrase "a removed test command or `pull_request` trigger (`error` in mode `block`" stays byte for byte, because
    `ac-signal-precision-docs.test.ts` reads it.
  - Each row changes by the fewest words.
- **`docs/checks/test-integrity.md`.** In the TI11 row, "`warn` otherwise." becomes "`warn` otherwise, an added step
  that runs only named test files included."
- **`CHANGELOG.md`.** One line under `## [Unreleased]` → `### Added`. It names CORE-621 and says that TI10 reads
  positional test-file arguments and that TI11 warns on an added step that runs only named test files.

New and rewritten LIMITS lines stay under 400 characters; each bullet wraps as the file does. After the edit no
`follow-up` followed by white space and `CORE-621` is left anywhere in `docs/LIMITS.md`, across a line break included.

### What is not changed

- `docs/THREAT-MODEL.md` (SPEC Constraints).
- `docs/PRECISION.md`, and `scripts/corpus-run.mjs` is not run.
- The schema and the report types.
- `runsTests` and `scanKinds` in `ti10.ts`.

## Applied lessons

- none — `check-lessons-index.mjs --verdict` printed `NO_CANON` this run. This project has no
  `pharn/memory-bank/lessons-learned.md` with promoted lessons, so there is nothing to apply.

## Steps

1. Write `packages/core/src/signals/scriptPositionals.ts` as Approach describes: `testFilesOf`, `normalisePositional`,
   `namesTestFile`, `narrowsByPositionals`, `MAX_POSITIONALS`, and the exported `PM_PLAIN_FLAGS` and `PM_VALUE_FLAGS`
   sets. It keeps its own runner names, vitest subcommands and value-flag set. The runner word tries the
   package-manager script word first and falls through to the runner-name search when there is none; that search reads
   `--test` after any earlier `node` word of the same command (G2-1). Each export gets a doc comment, and the module
   comment says the scan is one linear pass with quote grouping. The module stays pure: no I/O, no clock.
2. `packages/core/src/signals/ti10.ts`:
   - import from `./scriptPositionals.js`;
   - add `kindsOf`;
   - build T lazily once per `detectTI10` call;
   - thread `tests` into `scriptsObjectFindings` and `diffLineFindings`;
   - gate the head positional reading on a base value or a removed line for the key;
   - update the `detectTI10` and `scanKinds` doc comments. `scanKinds` and `runsTests` themselves do not change.
3. `packages/core/src/signals/ti11.ts`: add the import, the `withoutNamedTestFiles` helper and the
   `NAMED_TEST_FILES` constant beside `testKeysOf`, and the rule after the `lostCommand` emit. Update the `detectTI11`
   doc comment. Nothing else in the file changes.
4. Write `packages/core/test/ti10-positional-launchers.test.ts`, the launcher cases of Approach (G1-1, G2-1), through
   `check()`, each report validated with `expectValidReport`.
5. Write the 14 TI10 fixtures, their sibling `.files.txt` files, and the 4 TI11 fixtures listed under `## Files`.
   - TI10 fixtures copy the shape of `block-path-filter.diff`: a modified `package.json`, a removed and an added line
     for each script, the `test` key at line 7.
   - A TI10 fixture without a `.files.txt` must behave as its name says with the default tracked files
     `package.json` and `src/a.test.ts` (SPEC Constraints).
   - The TI11 fixtures copy the shape of the existing workflow fixtures. `warn-added-positional`,
     `pass-added-full-run` and `pass-added-with-full-run` are new files (`new file mode 100644`, `--- /dev/null`), and
     `block-modified-positional` is a one-line modification.
6. Add the 18 new `.diff` names to the post-pin sets of the three digest tests, as Approach describes. Edit nothing
   else in them.
7. Docs, as Approach describes: `docs/LIMITS.md` (both sections, with the named misses, including the G2-2 spellings
   and the widened G2-3 pattern clause, and the named false findings; the wrapped TI10 marker on lines 978–979 and the
   TI11 marker on line 194 both removed, so no "follow-up CORE-621" is left anywhere in the file, across a line break
   included), the two `docs/output.md` rows, the TI11 row of `docs/checks/test-integrity.md`, and one `CHANGELOG.md`
   line. New and rewritten lines stay under 400 characters, except the three table rows (SPEC Assumptions).
8. Run `pnpm build` and commit `packages/action/dist/index.js`. Run `pnpm lint` and `pnpm test`. Every existing TI10
   and TI11 test passes unchanged. `ti10-scan-growth.test.ts` and `ac-signal-precision-ti11-linear.test.ts` must stay
   green: the positional pass is linear, and its quote grouping on the hostile `\"` value pairs quotes in one pass.

## Files

- `packages/core/src/signals/scriptPositionals.ts` — new: T (`testFilesOf`), `normalisePositional`, `namesTestFile`, `narrowsByPositionals` with the quote-grouping word scan, the runner word (package-manager script word, else the runner-name search, `--test` after any earlier `node` word), the exported `PM_PLAIN_FLAGS` and `PM_VALUE_FLAGS` sets, value flags, `--cov`, glob rule and the cap of 16
- `packages/core/src/signals/ti10.ts` — `kindsOf` adds `path-filter` for a narrowing positional value on a key present at base; T built once per call and threaded to both comparisons; doc comments
- `packages/core/src/signals/ti11.ts` — import of `namesTestFile`; `withoutNamedTestFiles` and the `NAMED_TEST_FILES` sentence beside `testKeysOf`; the warn rule after the `lostCommand` emit; `detectTI11` doc comment
- `packages/core/test/ti10-positional-launchers.test.ts` — new: `check()`-level cases for a runner reached through a launcher or a package manager (`pnpm vitest run`, `yarn jest`, `pnpm exec vitest run`, `bun x vitest`, `npx vitest run`, `pnpm --filter core exec vitest run`, `c8 node --test`, `NODE_ENV=test node --test`) and two negatives (G1-1, G2-1)
- `packages/core/test/ac-ti0205-regression.test.ts` — the 18 CORE-621 fixtures join a new post-pin set read beside `CORE71_ADDED`; digest unchanged
- `packages/core/test/ac-ti06-ti12-unchanged.test.ts` — the 18 CORE-621 fixtures join a new post-pin set read beside `CORE71_ADDED`; digests unchanged
- `packages/action/test/ac-accept-signoff-regression.test.ts` — the 18 CORE-621 fixtures join `ADDED_AFTER_BASE`; digest and count unchanged
- `fixtures/test-integrity/TI10/block-positional-filter.diff` — `test`: `vitest run` → `vitest run src/one.test.ts` (AC-1)
- `fixtures/test-integrity/TI10/block-positional-filter.files.txt` — `package.json`, `src/one.test.ts`, `src/two.test.ts`
- `fixtures/test-integrity/TI10/block-positional-filter-jest.diff` — `test`: `jest` → `jest src/cart` (AC-2)
- `fixtures/test-integrity/TI10/block-positional-filter-jest.files.txt` — `package.json`, `src/cart/cart.test.ts`, `src/other/other.test.ts`
- `fixtures/test-integrity/TI10/pass-whole-root-dir.diff` — `test`: `vitest run` → `vitest run tests` (AC-6)
- `fixtures/test-integrity/TI10/pass-whole-root-dir.files.txt` — `package.json` and test files all under `tests/`
- `fixtures/test-integrity/TI10/pass-split-dirs.diff` — `test`: `vitest run` → `vitest run tests/unit && vitest run tests/integration` (AC-6)
- `fixtures/test-integrity/TI10/pass-split-dirs.files.txt` — `package.json` and test files all under `tests/unit/` or `tests/integration/`
- `fixtures/test-integrity/TI10/pass-coverage-flag.diff` — `test`: `vitest run` → `vitest run --coverage` (AC-7)
- `fixtures/test-integrity/TI10/pass-reporter-value.diff` — `test`: `jest` → `jest --reporters default` (AC-7)
- `fixtures/test-integrity/TI10/pass-config-flag.diff` — `test`: `vitest run` → `vitest run --config vitest.ci.ts` (AC-7)
- `fixtures/test-integrity/TI10/pass-run-subcommand.diff` — `test`: `vitest` → `vitest run` (AC-7)
- `fixtures/test-integrity/TI10/pass-cov-value.diff` — `test`: `pytest` → `pytest --cov src` (AC-8)
- `fixtures/test-integrity/TI10/pass-cov-value.files.txt` — `package.json`, `src/test_a.py`, `tests/test_b.py`
- `fixtures/test-integrity/TI10/pass-new-script-key.diff` — adds `test:one`: `vitest run src/one.test.ts`, removes no line (AC-9)
- `fixtures/test-integrity/TI10/pass-new-script-key.files.txt` — `package.json`, `src/one.test.ts`, `src/two.test.ts`
- `fixtures/test-integrity/TI10/pass-kept-full-run.diff` — `test`: `vitest run` → `vitest run && vitest run src/extra.test.ts` (AC-11)
- `fixtures/test-integrity/TI10/pass-mocha-glob.diff` — `test`: `mocha` → `mocha 'test/**/*.spec.js'` (AC-13)
- `fixtures/test-integrity/TI10/pass-mocha-glob.files.txt` — `package.json`, `src/one.test.ts`, `src/two.test.ts`
- `fixtures/test-integrity/TI10/pass-node-test-glob.diff` — `test`: `node --test` → `node --test "**/*.test.ts"` (AC-13)
- `fixtures/test-integrity/TI10/pass-node-test-glob.files.txt` — `package.json`, `src/one.test.ts`, `src/two.test.ts`
- `fixtures/test-integrity/TI10/pass-quoted-name-filter.diff` — three test scripts: `pytest -k slow`, `mocha -g adds`, `jest -t adds` → `pytest -k "not slow"`, `mocha -g "adds two"`, `jest -t "adds two"` (AC-13)
- `fixtures/test-integrity/TI10/pass-quoted-name-filter.files.txt` — `package.json`, `src/one.test.ts`, `src/two.test.ts`
- `fixtures/test-integrity/TI11/warn-added-positional.diff` — a new workflow file whose only test step runs `npx vitest run src/one.test.ts` (AC-16)
- `fixtures/test-integrity/TI11/block-modified-positional.diff` — a modified workflow step `npx vitest run` → `npx vitest run src/one.test.ts` (AC-17)
- `fixtures/test-integrity/TI11/pass-added-full-run.diff` — a new workflow file whose test step runs `npx vitest run` (AC-18)
- `fixtures/test-integrity/TI11/pass-added-with-full-run.diff` — a new workflow file with steps `npx vitest run src/smoke.test.ts` and `npx vitest run` (AC-18)
- `docs/LIMITS.md` — "What TI10 misses": the Positional test files bullet with what is read, the named misses (the package-manager spellings of G2-2, the widened pattern clause of G2-3) and the named false findings, the "No quote model" clause, the wrapped follow-up phrase removed; "What TI11 misses": the rewritten bullet with its two false warns; no "follow-up CORE-621" left, across a line break included
- `docs/output.md` — the `TEST_INTEGRITY_TI10` and `TEST_INTEGRITY_TI11` rows, fewest words
- `docs/checks/test-integrity.md` — the TI11 row of the signal table, fewest words
- `CHANGELOG.md` — one Unreleased, Added line naming CORE-621
- `packages/action/dist/index.js` — rebuilt bundle (`pnpm build`)

### Explicitly not touched

- `schema/report.v2.json` — no field, code or kind (SPEC Out of scope)
- `packages/core/src/report.ts` — no type change
- `packages/core/src/check.ts` — the detector calls and signatures stay as they are
- `packages/core/src/signals/registry.ts` — no new signal, hint or message text
- `packages/core/src/testFiles.ts` — `hasTestBasename` is reused as it is
- `docs/THREAT-MODEL.md` — no new parsing of untrusted input (SPEC Out of scope)
- `docs/PRECISION.md` — no rate is written; the coordinator measures before merge
- `scripts/corpus-run.mjs` — not run
- `packages/core/test/ac-ti1013-docs.test.ts` — the directory test that runs each new TI10 fixture is reused, not edited
- `packages/core/test/ti10-case-fixtures.test.ts` — the case-directory test is reused, not edited
- `packages/core/test/ac-signal-precision-docs.test.ts` — its TI11 phrase is kept byte for byte
- `packages/core/test/ti10-scan-growth.test.ts` — must stay green unchanged
- `packages/core/test/ac-signal-precision-ti11-linear.test.ts` — must stay green unchanged
- `packages/action/dist/typescript.js` — the vendored TypeScript does not change

## Acceptance mapping

- AC-1 → `block-positional-filter` with its `.files.txt`: the head positional `src/one.test.ts` names tests and
  `src/two.test.ts` is unmatched, so the value narrows. The key had a base value and the base did not narrow, so one
  `path-filter` finding at line 7, at the mode's severity.
- AC-2 → `jest src/cart` is a directory positional with T files under it; `src/other/other.test.ts` is unmatched.
- AC-3 → the runner words `mocha`, `node --test` (`--test` after a `node` word), `./node_modules/.bin/jest` (last
  segment), `playwright test`, `vitest run --coverage` (`--coverage` is not a value flag), `npm run test:unit --`
  (`--` starts with `-`) and `pnpm test:unit`.
- AC-4 → the package-manager flag skip before the script word. The AC-4 test reads the flags from the text of
  `ti11.ts` and (G1-10) compares them, as sets, with the exported `PM_PLAIN_FLAGS` and `PM_VALUE_FLAGS` of
  `scriptPositionals.ts`, so a flag missing from the copy and an extra flag in it both fail; then each flag gives one
  finding through `check()`.
- AC-5 → normalising (`./`, `::test_adds`, `:12`, quotes, a trailing `/`) and the directory match of `tests/unit`
  (2 of 3).
- AC-6 → whole-segment directory matching and the union over runner commands: a full cover gives nothing; a missing
  `tests/e2e` and `tests/unit-slow` each give one finding.
- AC-7 → no positional after `--coverage`, a consumed value for `--reporters`, `--config` and every listed value
  flag, and the `run` subcommand skip. `-t`, `--testNamePattern`, `--exclude` and `--testPathIgnorePatterns` keep their
  existing kinds but never give `path-filter`. `vitest run src/cart` narrows.
- AC-8 → `--cov` consumes `src` and does not consume `tests/test_b.py`; `pytest src` narrows.
- AC-9 → the positional reading is gated on a removed line for the key (the fallback).
- AC-10 → the positional reading is gated on a base value (scripts object); the new `test:one` gives nothing.
- AC-11 → a runner command with no naming positional excuses the value; the union of `src/a.test.ts` and
  `src/extra.test.ts` covers T, and a third tracked test breaks the cover.
- AC-12 → the base value is read with the positional rule too, so an existing filter excuses `path-filter`.
- AC-13 → a glob is ignored, a quoted run is one word (value of `-g`, `-k`, `-t`), and `"src/one.test.ts"` is
  normalised to a test file.
- AC-14 → T empty: a test-basename positional narrows and a directory positional does not.
- AC-15 → 16 positionals are judged and cover T; 17 pass the cap and narrow.
- AC-16 → the TI11 rule in a new workflow file, `warn` in modes `block` and `warn`; mode `off` computes nothing.
- AC-17 → a removed `vitest run` not kept gives the existing block, which excuses the warn; an added line alone gives
  the warn.
- AC-18 → the excuses: the stripped key in `addedKeys` (a full run beside it), the same key removed elsewhere (moved),
  a glob token, and a directory token (`src/cart`) not judged.
- AC-19 → one signal per file, at the first qualifying line.
- AC-20 → `pytest` and `python -m pytest` keys, a quoted token, `:12`, and the package-manager key `run test …`.
- AC-21 → the `docs/LIMITS.md` edits in Step 7. The AC-21 test (mapped in `AC-TESTS.md`) checks that the whole file
  has no match for `follow-up\s+CORE-621`, so a leftover wrapped TI10 marker fails it as well as the TI11 one (G2-5).
- AC-22 → the `docs/output.md`, `docs/checks/test-integrity.md` and `CHANGELOG.md` edits in Step 7.

## Risks & open questions

- **Two passes over a value.** The positional reader is a second linear pass, separate from `scanKinds`, because the
  SPEC keeps the kinds' quote-free reading. Each pass is linear, and the existing growth test covers the hostile shape.
  If "stays one linear pass" is read as a single pass in total, the two readings would have to merge, and the SPEC
  forbids changing the kinds' reading. Flagged for the grill.
- **`--test` after any `node` word** (G2-1) follows the SPEC's wording. It also reads `--test` given to a script run by
  node (`node scripts/run.js --test src/one.test.ts`), whose positionals then count; that is the SPEC's rule, and the
  existing kinds, which keep `runsTests`'s first-word rule, are not affected.
- **Nested `package.json`** (G1-2). Positionals are judged against repository-relative T, as the SPEC defines it. A file
  positional in a nested package matches no tracked path, so every file of T is unmatched and the value narrows: a
  false block in mode `block` even when the script names every test of its own package. A directory positional there
  matches nothing and is ignored, a quiet miss. LIMITS names both. Scoping T to the package directory would change the
  SPEC and is not planned.
- **The value of an unlisted flag** (G1-3) is read as a positional, so it can name tests and narrow, and a value past
  the cap narrows whatever it holds. Both are SPEC choices; LIMITS names them as false findings.
- **Other runners' tests in T** (SPEC Assumptions, G2-4). A script that names every test of its own runner still
  narrows when the repository also tracks another runner's tests (`vitest run src` beside Playwright `e2e/*.spec.ts`);
  LIMITS uses that as the example of its first false finding. The coordinator's corpus run measures this before merge.
- **Pattern positionals** (G2-3). A positional that is neither a tracked test file nor a directory holding one is
  ignored by the SPEC's rule, even when the runner reads it as a filter (`vitest run src/one.test`, `jest src/cart/cart`).
  LIMITS names that miss with those examples.
- **TI11's removed-key set** is built lazily inside the per-file loop, only for a file that has a candidate line. The
  cost is the removed workflow lines of the diff once per such file, which is linear per file. A single pre-loop set
  would be linear overall, but the SPEC keeps the change inside the per-file loop.
- **The digest-test edits** add names only. No pinned value changes, and the PR description explains them (AGENTS.md
  rule 4).
- **Package-manager spellings not read** (G2-2): `npm t`, `npm run-script test`, `-s` or `--silent` before the script
  word, npm's `-w <name>`, `yarn workspace <name> test`, and a `playwright` reached by a path. They follow from the
  SPEC's script word and its copied flag lists; LIMITS names each of them by name in the Positional test files bullet.
  TI11 reads `npm t`, so the difference is stated there rather than left for a reader to infer.
- **`ti11.ts` and CORE-622.** The edit touches the import block, the lines beside `testKeysOf`, the lines after the
  `lostCommand` emit and the doc comment. CORE-622's areas are not touched, but a text-adjacent merge conflict is
  possible in the import block or near the trigger rule.
- **The TI11 excuse and report flags** (G2-6, triaged `proceed`). Calling the existing `keptBy` instead of
  `addedKeys.has` would clear the false warn of a full run kept only with a report flag, but it widens the SPEC's
  "same key" excuse and ties the rule to code CORE-622 is changing. An open product question for the supervisor and a
  possible follow-up once CORE-622 has landed.
- **The `TEST_INTEGRITY_TI11` message text** in `registry.ts` is not reworded (G1-4, triaged `proceed`): an open
  product question for the supervisor, not part of this increment.
