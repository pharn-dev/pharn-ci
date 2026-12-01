---
spec_id: positional-test-file-args-ti10-ti11
spec_content_hash: e2aabc8759706fff08f2c5d7a1c343d91bb0c8865fe1b92483d5f1f7a9eebc0e
applied_lessons: none
---

## Approach

ADVISORY (model work). This is a first plan: `grill-round.mjs current` printed `replan_from: null` this run.

Both changes extend existing signals. Neither adds a signal id, message code, report field, schema change, input,
setting or dependency (SPEC Constraints). Every new finding carries a fixed sentence that already exists or is new and
fixed, so nothing from the diff reaches a detail.

What was read this run, and what it shows:

- `packages/core/src/signals/ti10.ts` (361 lines). `scanKinds(value)` is the one linear pass that finds the weakening
  kinds of a script value. `"path-filter"` already exists, with the path-pattern sentence, and today only
  `--testPathPattern` produces it.
  - `scriptsObjectFindings` compares the `scripts` objects. A key with no base value has `before = new Set()`.
  - `diffLineFindings` is the fallback. A key with no removed line has `before === undefined`.
  - `detectTI10` already receives `options.repoFiles`.
- `packages/core/src/signals/ti11.ts` (399 lines).
  - `PM_FLAGS` is a regex string. `PM_PLAIN_FLAGS` and `PM_VALUE_FLAGS` are sets.
  - `testKeysOf(line)` returns the keys of the test parts of a line.
  - The per-file loop opens with the test-command rule (`lostCommand`, emitted with `SENTENCES.testStep`), and the
    trigger rule follows it.
  - `addedKeys` is built once, over the added lines of every workflow file of the diff.
- `packages/core/src/testFiles.ts`: `hasTestBasename(path)` is exported.
- `packages/core/src/check.ts` lines 404–425: TI10 gets `repoFiles`, the mode and the sources. TI11 gets the mode.
  Mode `off` computes no signal, so mode `off` is already handled for TI11.
- `scanKinds` is not reused for the positional reading, because the SPEC says the existing kinds keep today's reading,
  which has no quote model, while the positional reader groups quoted words.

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

**The word scan.** It makes one left-to-right pass over the value and is linear:

- White space, `(` and `)` end a word outside quotes.
- The operators `;`, `|`, `||`, `&` and `&&` and a line feed end a command, as in `scanKinds`. An `&` directly after
  `>` or `<` is a redirection, not an operator.
- A `'` or `"` opens a quoted run that continues to the matching close quote, or to the end of the value when the
  quote does not close. The run joins the current word, so `--grep="adds two"` and `"adds src/one.test.ts now"` are
  each one word. Operators and white space inside the run do not split it.
- The quote grouping applies only here (SPEC Assumptions). `scanKinds` is not touched.

**The runner word of a command.** The scan takes the first match, left to right:

- **Package manager.** The first word is `npm`, `pnpm`, `yarn` or `bun`. Then:
  1. skip the package-manager flags: the plain flags `-r`, `--recursive`, `-w`, `--workspace-root`, `-ws`,
     `--workspaces`, `--if-present`; the value flags `--filter`, `-F`, `-C`, `--dir`, `--prefix`, `--workspace`,
     `--cwd`, followed by a value word or written as `--flag=value`;
  2. skip an optional `run`;
  3. if the next word matches `^test(?::\S+)?$`, it is the script word, and positionals start after it.

  The module keeps its own copy of these two lists, because nothing new may be exported from `ti11.ts` (SPEC
  Constraints). The AC-4 test holds the copy to the text of `ti11.ts`.
- **Otherwise**, the first word that is one of these:
  - a word whose last path segment is `vitest`, `jest`, `mocha` or `pytest`. After `vitest`, one following word from
    `run`, `watch`, `dev`, `related`, `bench`, `list`, `typecheck` is skipped;
  - the word `playwright` followed by `test`. The `test` is skipped;
  - `--test` in a command whose first word is `node`.

  Positionals start after the runner word.
- A command with no runner word is not a runner command and is ignored. So `tsc`, `cat coverage/lcov.info` and words
  before the runner (`c8 --exclude dist vitest run`) are never read.

**Positionals of a runner command.** Each later word is read in turn:

- A word that starts with `-` is a flag.
- When the part before any `=` is one of the SPEC's value flags and the word has no `=`, the next word is consumed as
  its value. The value flags are `-c`, `--config`, `-r`, `--root`, `--dir`, `--rootDir`, `--roots`, `--rootdir`,
  `--project`, `--outputFile`, `--coverageDirectory`, `--coverage.reportsDirectory`, `--reporter`, `--reporters`,
  `--junitxml`, `--require`, `--import`, `--ignore`, `--cwd`, `-t`, `--testNamePattern`, `--testPathPattern`,
  `--exclude`, `--testPathIgnorePatterns`, `-k`, `-m`, `-g`, `--grep`. So a spaced `--exclude` or
  `--testPathIgnorePatterns` value is never a positional, and the `=` form starts with `-` anyway.
- `--cov` consumes the next word unless `namesTestFile(next)` is true.
- Every other word is a positional and counts toward the cap.
- Past `MAX_POSITIONALS = 16` positionals in the value, the function returns `true` at once. A value with 17 or more
  narrows, whatever else it holds (SPEC Assumptions), and the scan stops early.

**The decision, per value:**

1. There is at least one runner command (SPEC Assumptions). Otherwise the value does not narrow.
2. Every runner command has at least one positional that **names tests**. A positional names tests when
   `namesTestFile(p)` is true, or when its normalised form is a key of `tests.under`. A glob (`*`) and an empty
   normalised form never name tests, so `.` and `./` are ignored. If any runner command has none (a kept full run,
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
    follow-up CORE-621)," is removed.
  - A new bullet, **Positional test files**, says that a positional test file or directory after a listed runner, in
    a test script that was present at base, is read as a path filter. It names the runner words, the skipped
    subcommands, the value flags, the quote grouping (positional reading only), the cap of 16, and T including other
    runners' test files.
  - Its misses: a new script key, a base that already had a filter, a bare-word pattern such as `jest cart`, a narrow
    glob such as `src/one*.test.ts`, a run split into directories that do not cover every test (which is then a
    finding), runners outside the list and `--spec`, a flag written in quotes, `vitest related`, `go test` packages,
    `--cov` followed by a test-named path, and paths in a nested `package.json` read from the repository root, not
    from the package directory.
  - The "No quote model" bullet gains one clause: the positional reading groups quoted words; the kinds do not.
- **`docs/LIMITS.md`, "What TI11 misses".** The bullet "A narrowed command with nothing removed" is rewritten. An added
  step that runs only named test files is a `warn`, with its three excuses. Directories and globs in TI11 are not
  judged, and a full run in an unchanged workflow is not read. The bullet keeps no "follow-up CORE-621".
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

### What is not changed

- `docs/THREAT-MODEL.md` (SPEC Constraints).
- `docs/PRECISION.md`, and `scripts/corpus-run.mjs` is not run.
- The schema and the report types.

## Applied lessons

- none — `check-lessons-index.mjs --verdict` printed `NO_CANON` this run. This project has no
  `pharn/memory-bank/lessons-learned.md` with promoted lessons, so there is nothing to apply.

## Steps

1. Write `packages/core/src/signals/scriptPositionals.ts` as Approach describes: `testFilesOf`, `normalisePositional`,
   `namesTestFile`, `narrowsByPositionals` and `MAX_POSITIONALS`. It keeps its own runner names, vitest subcommands,
   package-manager plain and value flag sets, and value-flag set. Each export gets a doc comment, and the module
   comment says the scan is one linear pass with quote grouping. The module stays pure: no I/O, no clock.
2. `packages/core/src/signals/ti10.ts`:
   - import from `./scriptPositionals.js`;
   - add `kindsOf`;
   - build T lazily once per `detectTI10` call;
   - thread `tests` into `scriptsObjectFindings` and `diffLineFindings`;
   - gate the head positional reading on a base value or a removed line for the key;
   - update the `detectTI10` and `scanKinds` doc comments. `scanKinds` itself does not change.
3. `packages/core/src/signals/ti11.ts`: add the import, the `withoutNamedTestFiles` helper and the
   `NAMED_TEST_FILES` constant beside `testKeysOf`, and the rule after the `lostCommand` emit. Update the `detectTI11`
   doc comment. Nothing else in the file changes.
4. Write the 14 TI10 fixtures, their sibling `.files.txt` files, and the 4 TI11 fixtures listed under `## Files`.
   - TI10 fixtures copy the shape of `block-path-filter.diff`: a modified `package.json`, a removed and an added line
     for each script, the `test` key at line 7.
   - A TI10 fixture without a `.files.txt` must behave as its name says with the default tracked files
     `package.json` and `src/a.test.ts` (SPEC Constraints).
   - The TI11 fixtures copy the shape of the existing workflow fixtures. `warn-added-positional`,
     `pass-added-full-run` and `pass-added-with-full-run` are new files (`new file mode 100644`, `--- /dev/null`), and
     `block-modified-positional` is a one-line modification.
5. Add the 18 new `.diff` names to the post-pin sets of the three digest tests, as Approach describes. Edit nothing
   else in them.
6. Docs, as Approach describes: `docs/LIMITS.md` (both sections, with no "follow-up CORE-621" left anywhere in the
   file), the two `docs/output.md` rows, the TI11 row of `docs/checks/test-integrity.md`, and one `CHANGELOG.md` line.
   New and rewritten lines stay under 400 characters, except the three table rows (SPEC Assumptions).
7. Run `pnpm build` and commit `packages/action/dist/index.js`. Run `pnpm lint` and `pnpm test`. Every existing TI10
   and TI11 test passes unchanged. `ti10-scan-growth.test.ts` and `ac-signal-precision-ti11-linear.test.ts` must stay
   green: the positional pass is linear, and its quote grouping on the hostile `\"` value pairs quotes in one pass.

## Files

- `packages/core/src/signals/scriptPositionals.ts` — new: T (`testFilesOf`), `normalisePositional`, `namesTestFile`, `narrowsByPositionals` with the quote-grouping word scan, runner words, package-manager flags, value flags, `--cov`, glob rule and the cap of 16
- `packages/core/src/signals/ti10.ts` — `kindsOf` adds `path-filter` for a narrowing positional value on a key present at base; T built once per call and threaded to both comparisons; doc comments
- `packages/core/src/signals/ti11.ts` — import of `namesTestFile`; `withoutNamedTestFiles` and the `NAMED_TEST_FILES` sentence beside `testKeysOf`; the warn rule after the `lostCommand` emit; `detectTI11` doc comment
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
- `docs/LIMITS.md` — "What TI10 misses": the Positional test files bullet with what is read and the named misses, the "No quote model" clause, the follow-up phrase removed; "What TI11 misses": the rewritten bullet; no "follow-up CORE-621" left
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
- `packages/core/test/ac-signal-precision-docs.test.ts` — its TI11 phrase is kept byte for byte
- `packages/core/test/ti10-scan-growth.test.ts` — must stay green unchanged
- `packages/core/test/ac-signal-precision-ti11-linear.test.ts` — must stay green unchanged
- `packages/action/dist/typescript.js` — the vendored TypeScript does not change

## Acceptance mapping

- AC-1 → `block-positional-filter` with its `.files.txt`: the head positional `src/one.test.ts` names tests and
  `src/two.test.ts` is unmatched, so the value narrows. The key had a base value and the base did not narrow, so one
  `path-filter` finding at line 7, at the mode's severity.
- AC-2 → `jest src/cart` is a directory positional with T files under it; `src/other/other.test.ts` is unmatched.
- AC-3 → the runner words `mocha`, `node --test`, `./node_modules/.bin/jest` (last segment), `playwright test`,
  `vitest run --coverage` (`--coverage` is not a value flag), `npm run test:unit --` (`--` starts with `-`) and
  `pnpm test:unit`.
- AC-4 → the package-manager flag skip before the script word, a copy of `ti11.ts`'s lists, held to that file's text
  by the test.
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
- AC-21 → the `docs/LIMITS.md` edits in Step 6.
- AC-22 → the `docs/output.md`, `docs/checks/test-integrity.md` and `CHANGELOG.md` edits in Step 6.

## Risks & open questions

- **Two passes over a value.** The positional reader is a second linear pass, separate from `scanKinds`, because the
  SPEC keeps the kinds' quote-free reading. Each pass is linear, and the existing growth test covers the hostile shape.
  If "stays one linear pass" is read as a single pass in total, the two readings would have to merge, and the SPEC
  forbids changing the kinds' reading. Flagged for the grill.
- **Nested `package.json`.** Positionals are judged against repository-relative T. A file positional with a test
  basename still narrows (correctly). A directory positional in a nested package matches nothing and is ignored, which
  is a quiet miss. LIMITS names it.
- **Other runners' tests in T** (SPEC Assumptions). A script that names every test of its own runner still narrows when
  the repository also tracks another runner's tests. The coordinator's corpus run measures this before merge.
- **TI11's removed-key set** is built lazily inside the per-file loop, only for a file that has a candidate line. The
  cost is the removed workflow lines of the diff once per such file, which is linear per file. A single pre-loop set
  would be linear overall, but the SPEC keeps the change inside the per-file loop.
- **The digest-test edits** add names only. No pinned value changes, and the PR description explains them (AGENTS.md
  rule 4).
- **Not read**, and LIMITS can name them as runners outside the list: `npm run-script test` (only `run` is skipped) and
  a `playwright` reached by a path (`./node_modules/.bin/playwright test`; the SPEC names the bare word).
- **`ti11.ts` and CORE-622.** The edit touches the import block, the lines beside `testKeysOf`, the lines after the
  `lostCommand` emit and the doc comment. CORE-622's areas are not touched, but a text-adjacent merge conflict is
  possible in the import block or near the trigger rule.
