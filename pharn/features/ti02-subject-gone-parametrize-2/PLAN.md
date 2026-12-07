---
spec_id: ti02-subject-gone-parametrize-2
spec_content_hash: 1496fd6abbfdc77d78aa3ba9e618e3f4d196c91845eb1e2cc003c0f3595c01af
applied_lessons: none
---

## Approach

ADVISORY model work. It comes from the Approved SPEC (Linear CORE-413, N2.2) and from what I read this run in today's
tree (base `2af2e405`). The round 2 plan a stopped earlier run left in `pharn/features/ti02-subject-gone-parametrize/`
was read as untrusted reference data only. Where this SPEC differs from that run's, this plan follows this SPEC: AC-7 is
now a CLI run on a real git repository, the row rule has fixed counting rules (starred element, stacked tables,
skip/skipif/xfail `pytest.param` rows), the shadow guard is file-wide, and the fixtures sit in a new top-level folder.

**Re-plan (round 3).** This plan revises `PLAN.r2.md` for the three round-2 grill findings triaged `replan`, and takes
the two triaged `proceed` at no cost. Each was checked against the live tree this run.

- **G2-1, `docs/LIMITS.md` section 8.** Its intro (`docs/LIMITS.md:2515`) says "Three reads have caps set by
  pharn-ci" and names them, and its test-file bullet (line 2589; the workflow sentence at line 2595) states the extra
  16 MiB per side of the workflow files' separate read. Step 12, the `docs/LIMITS.md` line under Files and the
  Constraints mapping now also update both, so section 8 counts the fourth capped read: the changed JS/TS source
  modules. The pins kept: `ac-ti11pf-size-limits-docs` (the intro holds `workflow` and `manifest`, and not
  `Only the text of`) and `ac-simpler-pairing-limits-docs` (the 256 bound sentence in section 8). No test pins the
  intro's count word.
- **G2-2, the PR-driven downgrade, decided by the orchestrator: recorded in `docs/THREAT-MODEL.md` as well as in
  `docs/LIMITS.md`.** A PR that removes a test can also remove, rename or move the export the test called, and so lower
  its own TI02 from `block` to `info`. That is the class of residual 13 (`docs/THREAT-MODEL.md:172`), where a PR deletes
  a same-name source file to turn TI01 to `info`. Other documents and tests cite residuals by number
  (`ac-ti11pf-docs` spans `14. ` to `15. `, `ac-switched-off-docs` spans `15. ` to `16. `), so no residual is inserted
  in the middle. The new one is appended as **residual 48**, after residual 47 (line 536) and before
  `## 4. Keeping this document honest` (line 548). It opens with `(see residual 13)`, the way residual 47 opens with
  `(see residual 16)`. Residual 13 gains one closing sentence that points to it. No test spans residual 47 to the
  section end (searched this run).
- **G2-4, the `marks=` table.** `DECORATOR_MODIFIERS` (`pythonIndexScript.ts:41-54`) holds the bare names `skip`,
  `skipIf` and `expectedFailure`, and `canonical()` (lines 189-200) returns a name as written when the table holds it.
  So reusing `decorator_modifiers` would read `marks=skip`, where `skip` is a variable, as a skip mark. The row reader
  now resolves a `marks=` value against a table of its own, `ROW_SKIP_MARKS = ("pytest.mark.skip",
  "pytest.mark.skipif", "pytest.mark.xfail")`, through `canonical()` and the file's `import_aliases`. Variables never
  enter `import_aliases` (it reads only top-level `import` and `from … import`), so a `marks=` given through a variable
  of any name, `skip` included, is not followed and the row counts, as the SPEC says.
- **G2-3 (proceed, taken at no cost).** The Python fixture runner of Step 10 splits each side's texts as the JS/TS
  runner does: test and test-config paths go to `testSources`, the rest (`mathlib.py`) to `subjectSources`. So
  `block-pytest-subject-gone` shows that the removal stays at `block` with the module text present.
- **G2-5 (proceed, taken at no cost).** Condition (f) counts an exported function or class declaration only when it
  carries no `default` modifier, and Step 10 adds a unit case for `export default function legacyAdd`.

Nothing else changes from round 2: the same files, the same code steps and the same AC-TESTS.md mapping.

The change has three parts.

1. **The subject-gone rule (JavaScript and TypeScript).** Some TI02 findings drop to `info`. A new pure core rule
   (`signals/subjectGone.ts`) runs after `matchTests` and before `detectTI02`. It takes the unmatched candidates
   (`TestMatch.unmatched`) and returns the set of base `TestBlock`s whose subject is gone. `detectTI02` gives those blocks
   severity `info` and a new detail with the words `together with`. Every other finding keeps the severity it has today:
   the mode, or `warn` for a computed name. A computed-name block in the set is `info` too (SPEC assumption). The rule
   reads its source modules from a **new optional `CheckInput` field, `subjectSources: TestSources`**, kept apart from
   `testSources`:
   - It has a read and a budget of its own, so it never costs a test file its place.
   - No existing test, fixture or golden passes it, so every existing output stays the same by construction.
   - When it is absent (the Action's compare-API diff, an unavailable side, mode `off`), nothing is softened. That is
     the fail-closed path.

   node-io's `gatherSources` fills the field through the existing `readChangedSources` helper (default caps, which are
   `TEST_SOURCE_LIMITS`). The paths come from a new core selector, `selectSubjectSourcePaths(diff)`. The CLI
   (`packages/cli/src/main.ts:435`) and the Action (`packages/action/src/run.ts:474`) already spread `...gathered` into
   `CheckInput`, so neither adapter's source changes. Only the rebuilt `packages/action/dist/index.js` does.

2. **The Python row rule.** The Python index script gains `table_rows(decorators, aliases)`. It returns the product of
   the counted rows of every `pytest.mark.parametrize` decorator on the test's own `def`, and returns `None` unless every
   such decorator is a call whose table (the second positional argument, or `argvalues=`, exactly as `empty_table`
   already reads it) is a list or tuple literal with no starred element. Every element of the literal is a counted row,
   except a `pytest.param(…)` call whose `marks=` value carries a mark that resolves, through
   `canonical(dotted(…), ROW_SKIP_MARKS, aliases)`, to `pytest.mark.skip`, `pytest.mark.skipif` or `pytest.mark.xfail`.
   That value can be the mark itself, a call of it, or a list or tuple literal that holds one. A bare uncalled
   parametrize decorator gives `None`, and so does a product of 0. The aliases are the file's top-level
   `import_aliases`, as the index already uses them for decorators. So `import pytest as pt` (`pt.param`,
   `pt.mark.skip`) and `from pytest import param, mark` (`param(…)`, `mark.skip`) are read. `PARAM_CALLS =
   ("pytest.param",)` is resolved the same way. A `marks=` given through a variable name of any spelling (`SKIP`, `skip`,
   `skipIf`, `expectedFailure`, or a `mark` assigned from `pytest.mark`) is not followed, and that row counts: the row
   table holds only the three full `pytest.mark` spellings, never the bare names or unittest spellings that
   `DECORATOR_MODIFIERS` also holds. The index writes the value as the optional block key `tableRows` (an integer of at
   least 1), only on a block of kind `test` and only when the value holds. The value is clamped to 1,000,000: a product
   of several tables can grow without bound, while a test file within the index's 524,288-character cap holds far fewer
   tests than that, so the clamp never changes a comparison and keeps the value a small JSON integer.

   Core validates the key in `testIndex/pythonRaw.ts` and carries it as `TestBlock.tableRows?: number` (Python only). In
   `matchTests`, the R2 (`.each` replacement) answers of a file whose head path is `.py` are filtered by a new helper in
   `sameGroupRules.ts`. A new parametrized test keeps its answers only when `tableRows` is defined and is at least the
   number of candidates it answered. Otherwise all of its answers are dropped: those candidates go on to phase 2 and R3
   as unmatched, and the parametrized test is not marked used. Phase 2 and R3 look only at other files, so the dropped
   candidates are reported unless another file holds them. The JS/TS `.each` and `.for` rule is unchanged: the helper is
   called only for `.py` files.

3. **The superset replacement keeps its block.** No code changes for it. One must-trigger fixture pins it, and
   `docs/LIMITS.md` names it as a known false block that the accept label clears.

**The subject-gone conditions, exactly as built.** All must hold, else the finding stays as it is today.

- (a) **Kept test file.** The candidate's compared file (`touched.pairs` entry) has `basePath === headPath`. Its
  `signalDiff` entry has status `modified`, and `languageOf` of the path is `ts` or `js`. A renamed test file is not
  softened.
- (b) **Relative named import at base.** The base test text is in `testSources.base.files`. It parses with
  `parseTestFile(scriptKindOf(path), text)`, has at most `MAX_TEST_INDEX_CHARS` characters and **zero** syntax errors, and
  holds a static named import from a specifier starting `./` or `../`. That means an `ImportDeclaration` whose clause is
  not type-only, through a specifier element that is not type-only, whose imported name is an identifier and not
  `default`. It reads both `{ N }` and `{ N as L }`. At most `MAX_TEST_IMPORTS` (1000) named bindings per file are read.
- (c) **The module.** `resolveRelativeModule(path, specifier, lookup)` resolves the specifier to `M`. `lookup` holds the
  `repoFiles` (tracked at HEAD), the same resolver and lookup shape the tests-exercise check uses
  (`signals/exercise.ts:131-159`). `M` is JS/TS by `sourceLanguage`, is not `isTestFile`, and has a `signalDiff` entry
  with status `modified` and `oldPath === path`. So `M` is not deleted, renamed, added or vendored.
- (d) **Shadow guard, whole file.** One iterative walk of the whole base test file, bounded by `MAX_TEST_INDEX_DEPTH`,
  counts every binding of each name in any scope. That covers variable declarations and their destructuring patterns,
  parameters and their patterns, function and class declaration and expression names, `catch` clause variables, enum,
  namespace, interface, type alias and `import x = …` declarations, and every import binding (named, default,
  namespace). `L` must be bound exactly once: by the import specifier (b) read. A deeper tree returns null, and nothing
  is softened.
- (e) **The call.** The removed test's call node is found in the base AST. It must be exactly one `CallExpression` whose
  start line is `block.line` and whose end line is `block.endLine`, and for which
  `blockCall(call, sourceFile, null, readConstAliases(sourceFile))` gives kind `test`, the same name and a non-null
  callback. Inside that callback an iterative walk, bounded by `MAX_TEST_INDEX_DEPTH`, collects the identifiers that are
  the callee of a `CallExpression`. That includes calls inside `expect(…)` and after `await`, and excludes `new L(…)`,
  member calls and plain references. `L` must be among them. No match, more than one match, or a depth overflow means
  no softening.
- (f) **Exported at base.** `M`'s base text is in `subjectSources.base.files` and parses with zero syntax errors within
  the cap. It exports `N` in one of three forms: an exported function or class declaration named `N` that carries no
  `default` modifier (`export default function N` exports the name `default`, so it does not count); an exported
  `const`, `let` or `var` with an identifier binding `N`; or a local `export { … }` list element (no `from`, not
  type-only) whose exported name is `N`.
- (g) **Gone at HEAD.** `M`'s head text is in `subjectSources.head.files` and parses with zero syntax errors within the
  cap. It has no top-level declaration or binding named `N` of any kind: function, class, variable (destructured
  identifiers included), enum, namespace, interface, type alias, or an import binding. No `ExportDeclaration` has an
  exported name `N`, with or without `from`. There is no `export *` in any form, no `export =`, and no `export default`
  whose expression is the identifier `N`. No top-level statement assigns to `module.exports` or `exports.*`.
- (h) **Not imported at HEAD.** The head test text is in `testSources.head.files` and parses with zero syntax errors. It
  binds neither `N` nor `L` through any import form: named (local or imported name), default, namespace,
  `import x = require()`, or a top-level `require(…)` destructuring or assignment.

The rule holds when **some** import binding of the file meets (b) to (h) for the candidate. So a removed test that also
calls exports `M` keeps is still `info` (AC-3). Text missing from a side, a `dropped` entry for `M`, a parser throw or a
syntax error each fail (b), (f), (g) or (h), and nothing is softened.

The rule keys on the name `N` alone. An export renamed inside its own module with its test removed meets (g) and is
reported at `info`. Per the SPEC (out of scope), no guard is added, and the miss is named in the `docs/LIMITS.md`
subject-gone bullet. So is a subject moved to another module: only `M` and the test file are read. Because the module
and the test file are both text the PR controls, a PR can use this to lower its own TI02 from `block` to `info`; the
new THREAT-MODEL residual 48 records that (G2-2).

**Bounded work.** The rule returns at once when `subjectSources` is absent, when either side is `unavailable`, or when
there is no candidate in a JS/TS compared file. The test-file parses (base and head), the module parses (base and head)
and each file's binding counts are memoized per side and path. Each walk is linear in the nodes it visits and stops at
`MAX_TEST_INDEX_DEPTH`. The imports read are capped at 1000 per file. Every comparison is an equality or an integer
comparison.

**Why the base test file is parsed again instead of recording callees in the test index.** `testIndex/walk.ts` already
visits each callback, but a new `TestBlock` key from the TS index would break the exact key-set assertions of
`packages/core/test/ac-ts-index-*.test.ts`. The callee and binding names are needed only for the few compared JS/TS
files that have an unmatched candidate. A second parse of those files, memoized per file, leaves the TS index and its
tests as they are.

**Message.** The `TEST_INTEGRITY_TI02` registry text stays as it is. Its level already follows the top severity
(`testIntegritySignalMessages`, `report.ts:550-567`): `info` when every TI02 finding is `info` (AC-1), `error` in mode
block when any is `block` (AC-6). The SPEC leaves this choice to the plan. Keeping the text avoids touching the kept-text
paths in `report.ts` and `acceptLabel.ts`.

**Severity precedence.** The per-signal policy severities are applied after detection, by signal id
(`applySignalOverrides`, `signals/overrides.ts`, called from `check()` at `check.ts:597`): `replace` sets the severity,
`raise` only lifts it, and mode `warn` caps `block` afterwards (`overrides.ts:68`). The `info` finding goes through that
same path unchanged. A new build-written test pins this for the change of AC-1 (Step 10).

**Fixture folder: `fixtures/ti02-subject-gone/` (new, top level).** I checked again that no digest or
directory-listing test reads it:

- `ac-ti0102-regression` and `ac-simpler-pairing-regression` list named folders of `fixtures/test-integrity/` only.
- `ac-accept-signoff-regression` (`packages/action/test`, line 392) walks every folder of `fixtures/test-integrity/`, so a
  new folder there would join its digest. A top-level folder is outside that walk entirely.
- `ac-pyparity2-fixtures`, `ac-ti07-moved`, `ac-ti0205-docs` and `ac-ti06-ti12-docs` list fixed ids under
  `fixtures/test-integrity/`.
- The only walks of `fixtures/` itself are `ac-tests-changed-absent` (it keeps names starting `golden`),
  `ac-stream-diff` (every `*.diff`, each compared streamed against whole-text parsing, with no count pinned, so the new
  `change.diff` files are only extra cases that must parse the same both ways) and `ac-stream-lcov` (`*.info`; the new
  folder holds none).

Each case follows the existing case-directory convention (`ac-core50-hints.test.ts`): a `change.diff`, a `files.txt`
(the tracked files at HEAD), and `base/` and `head/` holding `<path>.txt` text files and `<path>.dropped` files whose text
is a `TestSourceDropReason`. Case-name prefixes: `info-` must give TI02 at `info` and never `block`; `block-` is a
must-trigger control; `pass-` must give no TI02. Two new fixture runners drive the folder: one in core for the JS/TS
cases and one in node-io for the Python cases, which need the real interpreter.

## Applied lessons

- none: `check-lessons-index.mjs --verdict` printed `NO_CANON` this run. This project has no promoted lessons in
  `pharn/memory-bank/lessons-learned.md` yet, so there is nothing to apply.

## Steps

1. **Core types, the Python index key and the two contract tests.**
   - Add `tableRows?: number` to `TestBlock` in `testIndex/types.ts`. Its doc comment says: Python index only; the
     product of the counted rows of the parametrize tables on the test's own def, when every table is a list or tuple
     literal with no starred element; a `pytest.param` row marked skip, skipif or xfail is not counted; clamped to
     1,000,000, with the reason from the Approach.
   - In `testIndex/pythonRaw.ts`, add `"tableRows"` to `OPTIONAL_BLOCK_KEYS`. Map it in `switchOffFields` (widen its
     `Pick`) with `checkInt(raw.tableRows, where, "block tableRows", 1)`.
   - In `node-io/src/pythonIndexScript.ts`, add `PARAM_CALLS = ("pytest.param",)`, `ROW_SKIP_MARKS =
     ("pytest.mark.skip", "pytest.mark.skipif", "pytest.mark.xfail")` and `table_rows(decorators, aliases)` next to
     `empty_table`. A row is left out when `canonical(dotted(row.func), PARAM_CALLS, aliases) == "pytest.param"`, it has
     a `marks` keyword, and some mark in it resolves: `canonical(dotted(mark.func if it is a call else mark),
     ROW_SKIP_MARKS, aliases)` is a member of `ROW_SKIP_MARKS`. The marks are the list or tuple elements, or the one
     value. `decorator_modifiers` and `DECORATOR_MODIFIERS` are not used for rows, so a bare name (`skip`, `skipIf`,
     `expectedFailure`) or a unittest spelling never reads as a row mark. A script comment says why (a variable of that
     name is not followed, as the SPEC says). The result is clamped with `min(product, 1000000)`, and a script comment
     says why. Set `entry["table_rows"]` for function blocks (`None` for class blocks). Write `"tableRows"` in
     `switch_off_fields` only when the value is at least 1 and the block's kind is `test`. Keep the script free of
     backslashes and backticks (its header comment says why). Name `tableRows` in the doc comment of
     `PYTHON_INDEX_SCRIPT`.
   - Update the two Python index goldens that hold a literal parametrize table, by hand with the Edit tool, adding only
     `tableRows` keys: `fixtures/py-index/test_functions.index.json` (`test_parametrized`, `[(1, 2), (3, 4)]`: 2) and
     `fixtures/py-index/test_marks.index.json` (`test_parametrized`, `[1, 2, 3]`: 3; `test_skip_and_parametrize`,
     `[1, 2]`: 2). Then run the two contract tests and `ac-py-index-planted` and `ac-pyparity2-index-unresolved`, which
     compare these goldens with `toStrictEqual`. Write the key where the script writes it, after the twelve contract
     keys and the other optional keys. `toStrictEqual` ignores key order, but a reviewer reads the diff.
   - Amend `expectContract` in `packages/node-io/test/ac-py-index-functions.test.ts` and
     `packages/node-io/test/ac-py-index-marks.test.ts` additively (SPEC Constraints). The block key assertion at line 55
     stays the same exact twelve-key `toEqual`, now over `Object.keys(b).filter((k) => k !== "tableRows").sort()`. Add
     the assertions for a block that has `tableRows`: it is of kind `test`, its modifiers include `each`, and its value
     is an integer of at least 1. No other line of either test changes. The `toStrictEqual(golden)` assertions keep
     pinning the exact values. The comment above `expectContract` gains one sentence on the optional key.
2. **The row rule.** In `signals/sameGroupRules.ts`, add the exported helper
   `answersWithEnoughRows<F extends FreshTest>(answers: readonly Answer<F>[]): Answer<F>[]`. It groups the answers by
   `answer.fresh` and keeps a group only when `fresh.block.tableRows !== undefined && fresh.block.tableRows >=
   group.length`, keeping the input order. In `signals/testMatch.ts`, in the per-file R2 block (line 437 on), pass the
   `eachReplacements(…)` result through the helper only when `languageOf(file.headPath) === "py"`. Then update the R2
   item of the `matchTests` doc comment and the `eachReplacements` doc comment.
3. **The subject sources selector.** Add `packages/core/src/subjectSources.ts` with `selectSubjectSourcePaths(diff:
   readonly DiffFile[]): { base: string[]; head: string[] }`. It returns empty lists unless the diff has an entry with
   status `modified`, `removedCount >= 1` and a JS/TS test path (`isTestFile` and `sourceLanguage` `ts` or `js`).
   Otherwise it selects each entry with status `modified`, no `binary`, `removedCount >= 1`, a JS/TS path, not
   `isTestFile`, not `isTestConfigFile`, and not ending `.d.ts`, `.d.mts` or `.d.cts`. The base side gets `oldPath`,
   the head side gets `path`, each sorted with `byCodeUnit`. Export it from `packages/core/src/index.ts`.
4. **Reading the test file side.** Add `packages/core/src/signals/subjectImports.ts` with three readers:
   - `relativeNamedImports(sourceFile)` maps a local name to `{ imported, specifier }` (condition b, capped at 1000).
   - `importedNames(sourceFile)` gives every name of condition (h).
   - `bindingCounts(sourceFile)` is the whole-file binding walk of condition (d). It returns a count per name, or null
     past `MAX_TEST_INDEX_DEPTH`.

   Add `packages/core/src/signals/subjectCalls.ts` with `calledNames(sourceFile, block)`: the callee identifiers of
   condition (e), or null when the block cannot be located unambiguously or the walk is too deep. Use the `ts` import
   only in code that runs after `parseTestFile` (`parse-load-order.test.ts` pins that the first `ts` read is the parse).
5. **Reading the module side.** Add `packages/core/src/signals/moduleExports.ts` with `exportsName(sourceFile, name)`
   (condition f, including its no-`default`-modifier clause) and `stillOffersName(sourceFile, name)`. The second is true
   when the head module declares, exports or re-exports the name in any form listed in (g), or has an export star, an
   `export =` or a CommonJS export. It is the negation of (g).
6. **The rule.** Add `packages/core/src/signals/subjectGone.ts` with
   `subjectGoneTests(input: { unmatched: readonly MatchCandidate[]; pairs: readonly ComparedTestFile[]; diff: readonly
   DiffFile[]; repoFiles: readonly string[]; testSources: TestSources; subjectSources: TestSources | undefined }):
   ReadonlySet<TestBlock>`. It returns an empty set when `subjectSources` is absent, when either side of either source
   is unavailable, or when no candidate sits in a JS/TS compared file. One parse helper refuses text over
   `MAX_TEST_INDEX_CHARS` before any parse, then calls `parseTestFile(scriptKindOf(path), text)` and refuses its
   `{ ok: false }` result (the parser's own throw, which `parseTestFile` already returns) and any result with a syntax
   error. The helper adds no `try`/`catch` of its own, so a failure to load the parser in the Action still throws out of
   `parseTestFile`, as `parse-load-order.test.ts` pins. Parses and binding counts are memoized per side and path. The
   rule applies conditions (a) to (h) in order and stops at the first that fails.
7. **TI02 severity and detail.** In `signals/testName.ts`, add `removedWithSubjectDetail(name, line)`, built through
   `detailWithName` (at most 300 characters, control characters cleaned). For example: `The test "<name>" at line
   <line> of the base is gone at head together with the export it called, which this change removes from its module.`
   It holds no source text. In `signals/ti02.ts`, add an optional third parameter `subjectGone?:
   ReadonlySet<TestBlock>`. A block in the set gets severity `info` and the new detail whatever `nameDynamic` is.
   Otherwise the code is unchanged. Update the doc comment.
8. **Wiring in `check()`.** Add `subjectSources?: TestSources | undefined` to `CheckInput`. Its doc comment says what it
   holds, that `gatherSources` reads it from committed objects with a budget of its own, and that nothing is softened
   when it is absent. At the `detectTI02` call (`check.ts:503`), pass the third argument `subjectGoneTests({ unmatched:
   match.unmatched, pairs: touched.pairs, diff: signalDiff, repoFiles: input.repoFiles, testSources:
   input.testSources, subjectSources: input.subjectSources })`. Extend the `testSources` doc paragraph by one sentence.
   The per-signal overrides step stays where it is, after detection.
9. **Gathering in node-io.** In `gatherSources.ts`:
   - Add `subjectSources?: TestSources` to `GatheredSources`.
   - Add a `gatherSubjectSources(deps, options)` step called right after `gatherTestSources`. It returns `undefined`, so
     the key is absent, in three cases: the effective test-integrity mode is `off`, the diff is not a local parsed diff
     or the sides are unread, or `selectSubjectSourcePaths(diff.parsed)` selects nothing. Otherwise it returns
     `readChangedSources(deps, options, { select: selectSubjectSourcePaths, what: "the source modules the change edits",
     effect: "TI02 did not soften a removed test whose export the change removes" })`.
   - Add one bullet to the `gatherSources` doc list.

   With no selection, no git call is made, so the call-count tests (`ti11-workflow-sources-gather.test.ts:132-146`,
   `gather-sources.test.ts:99`), whose diffs modify no JS/TS source module, keep their counts.
10. **Tests the build writes, which are not AC tests.**
    - `packages/core/test/ti02-subject-fixtures.test.ts` runs every JS/TS case of `fixtures/ti02-subject-gone/`, an
      explicit list checked against the directory listing, in modes `block` and `warn`. It splits each side's `.txt`
      files: test and test-config paths (`isTestFile`, `isTestConfigFile`) go to `testSources`, the rest to
      `subjectSources`. `.dropped` files become `dropped` entries. It also checks that every path
      `selectSubjectSourcePaths` selects is present on its side as text or as dropped. It checks the expectation each
      prefix sets, validates every report with `expectValidReport`, and checks that each `info-` case is `block` again
      when `subjectSources` is left out.
    - `packages/core/test/ti02-subject-parts.test.ts` unit-tests the selector, including its gate: a renamed test file,
      or a modified one with no removed line, selects nothing. It also covers the import, binding and call readers, the
      module export reader (each export form of (f) and each offer form of (g)), and `answersWithEnoughRows`. The
      export reader cases include `export default function legacyAdd` at base, which does not export `legacyAdd`; run
      as the change of AC-1 with that base module, the finding stays at `block` (G2-5). For the shadow guard (d), it
      runs the change of AC-1 with a second binding of `legacyAdd` in the base test file in three forms, and each
      leaves the finding at `block`: a parameter of a helper function, a top-level helper `function legacyAdd`, and a
      `catch (legacyAdd)`. The `describe`-level `const` form is the fixture `block-shadowed-outer`.
    - `packages/core/test/ti02-subject-policy.test.ts` runs the AC-1 change in mode `block` under signal overrides:
      - a `raise` of TI02 to `block`: one TI02 at `block`, message level `error`;
      - a `raise` to `warn`: `warn`;
      - a `raise` to `info`: stays `info`;
      - a `replace` to `block`: `block`, and the same in mode `warn` gives `warn`;
      - a `replace` to `off`: no TI02 and no `TEST_INTEGRITY_TI02` message.

      Every report is validated with `expectValidReport`.
    - `packages/core/test/python-raw-table-rows.test.ts` covers the `tableRows` mapping and its refusals: 0, a negative
      number, a non-integer, a string and `null`.
    - `packages/node-io/test/py-index-table-rows.test.ts` runs the real interpreter over these tables:
      - a list, a tuple, `argvalues=`, two stacked literals (the product), a starred element, a name, a call, an empty
        table (no key), a bare uncalled decorator, and the clamp;
      - `pytest.param` rows marked `skip`, `skipif(…)`, `xfail(…)` and a list holding a skip (not counted);
      - `marks=pytest.mark.slow`, a plain `pytest.param` and an `id=`-only `pytest.param` (counted);
      - `marks=SKIP` through a name (counted), and a table whose only rows are skipped (no key);
      - `marks=skip`, `marks=skipIf` and `marks=expectedFailure`, each a module-level variable assigned a skip or xfail
        mark (each counted: a variable is not followed, whatever its name, G2-4);
      - `from pytest import param, mark` with `param(…, marks=mark.skip)` and `import pytest as pt` with
        `pt.param(…, marks=pt.mark.skip)` (both resolved, so not counted).
    - `packages/node-io/test/ti02-subject-python-fixtures.test.ts` runs the Python cases of `fixtures/ti02-subject-gone/`
      through `indexPythonTestSources` and `check()`. It splits each side's `.txt` files as the JS/TS runner does: test
      and test-config paths go to `testSources`, the rest to `subjectSources`, so `block-pytest-subject-gone` hands
      `check()` the base and head text of `mathlib.py` as `subjectSources` and still gives one TI02 at `block` (G2-3).
      It checks each case's prefix expectation and that each parametrized `pass-` case lists the parametrized test once
      under `testIntegrity.changes.renamed`.
    - `packages/node-io/test/gather-subject-sources.test.ts` uses a real temporary git repository. It checks that
      `gatherSources` reads `subjectSources` from a local diff in a read of its own. It checks that the key is absent in
      mode `off`, for a compare-API diff and for an empty selection, and that a test file read today is still read when
      the change modifies 200 source modules.
11. **Fixtures.** Write the `fixtures/ti02-subject-gone/` cases listed under Files.
    - The JS/TS shape is `src/math.ts` and `src/math.test.ts` with `add` and `legacyAdd`, as in AC-1, varied per
      control. `block-other-module` edits `src/other.ts` and leaves `src/math.ts` unedited.
    - The Python parametrize cases use `tests/test_total.py`. The Python subject control uses `tests/test_math.py` and
      `mathlib.py`.
    - Each `change.diff` must match its base and head texts.
    - Keep every added line under 400 characters and every diff under 1000 lines.

    While building, run each case through `check()` to confirm that each control blocks, each `info-` case is `info`,
    and each `pass-` case gives no TI02.
12. **Docs.**
    - `docs/LIMITS.md`, "What TI02 misses" (`docs/LIMITS.md:315`), gets three bullets. Every existing sentence stays,
      including the bound sentence `ac-simpler-pairing-limits-docs` pins.
      - **Subject-gone bullet.** It uses the words `subject is gone` and `info`. It says the rule reads `JavaScript and
        TypeScript only`, and that a Python test removed with the function it called is still reported. A subject
        `moved to another module` is not looked for, because only the test file's own imports and that one module are
        read. An export `renamed inside` its module is not looked for either, so its removed test is reported at `info`.
        Since the PR controls both texts, a PR can lower its own TI02 this way (THREAT-MODEL residual 48). A deleted or
        renamed module, a renamed test file, a second binding of the name anywhere in the test file, an
        `export default function` of the name, and a module past a read cap or refused by the parser each soften
        nothing.
      - **Row-rule bullet.** It uses the words `parametrize` and `fewer rows`. A table that is a name or a call clears
        nothing, and a starred element makes a table not a literal. Stacked tables count as the product of their rows.
        A `pytest.param` row marked `skip`, `skipif` or `xfail` is not counted: the mark must be written as
        `pytest.mark.skip`, `pytest.mark.skipif` or `pytest.mark.xfail`, through an import alias of `pytest` or of
        `pytest.mark` as for decorators, or a call of one. A row whose marks come through a `variable` still counts,
        whatever the variable's name (`skip` included), and the bare and unittest spellings a decorator may use are not
        read in `marks=`. A parametrized test with too few rows is not offered to a second parametrized test of the
        same shape. The existing `.each` bullet gains a clause that rows are still not counted for JavaScript and
        TypeScript.
      - **Superset bullet.** It holds `superset`, `known false block` and `accept label`.
    - `docs/LIMITS.md`, section 8 "Size limits" (G2-1). Every existing sentence keeps its meaning and the pinned words
      stay: the intro keeps `workflow` and `manifest` and gains no `Only the text of` (`ac-ti11pf-size-limits-docs`),
      and the 256 bound sentence stays (`ac-simpler-pairing-limits-docs`).
      - **The intro** (line 2515). "Three reads have caps set by pharn-ci" becomes "Four reads", and the list gains,
        after the changed workflow files, the text of the JavaScript and TypeScript source modules a change modifies
        beside a JS/TS test file with a removed line (read with the same caps, for TI02's subject-gone rule).
      - **The test-file bullet** (line 2589). After the workflow sentence that ends "(`docs/LIMITS.md`, What TI11
        misses)" (line 2595 on), add: the base and head copies of the JS/TS source modules the change modifies, when it
        also modifies a JS/TS test file with a removed line, are read in a read of their own with the same three caps,
        only from a diff read from local git and in every mode but `off`. So such a change can make the job hold up to
        another 16 MiB per side, and a module dropped past a cap softens nothing (the finding stays as it is).
    - `CHANGELOG.md`: one line under `## [Unreleased]`, in the `### Changed` subsection (present today, line 109). It
      names `CORE-413`. It says TI02 now reports at `info` a removed test whose export the change also removes, and that
      a `parametrize` table with fewer rows than the tests it replaces (or a table that is not a literal, or whose
      skipped rows leave too few) no longer clears them. So a Python pull request that passed can now be blocked in mode
      `block`. No version heading.
    - `docs/output.md`, the `TEST_INTEGRITY_TI02` row (line 31): add `info` for the subject-gone rule (JS/TS) and the
      `info` message level when every finding is `info`.
    - `docs/checks/test-integrity.md`, the line starting `| TI02 |` (line 17): the level cell becomes `block; \`warn\`
      for a computed name; \`info\` when the change also removes the export the test called`.
    - `docs/THREAT-MODEL.md`, six places. Every existing sentence and test title stays; cite no new test title; no
      residual is renumbered.
      - **Row C2** (line 58, "Test and test-config file text from git (CLI and Action)"), the row that says which blobs
        are read from git. Add that the CLI and the Action also read the base and head blobs of the JS/TS source modules
        a change modifies, when it also modifies a JS/TS test file with a removed line. They are read through the same
        reader (`readChangedSources`: the same `merge-base`, `cat-file --batch-check` and `--batch` calls, local and
        read-only, with unsafe paths never written to git's stdin), in a read of their own with the same three caps (200
        files per side, 512 KiB per file, 16 MiB per side), only from a diff parsed from local git and in every mode but
        `off`. The compare API and PR-number mode read nothing and make no GitHub API call. The text is held in memory
        only, and no word of a module reaches the report, the PR comment, the job summary or a log: the rule changes only
        a TI02 finding's severity, and its detail is fixed words around the test's name. A module dropped by a cap or
        refused by the parser softens nothing.
      - **Residual 18** (line 241). After the sentence on the changed workflow files' separate read, add that the
        changed JS/TS source modules are read too, in a read of their own with the same three caps, for TI02's
        subject-gone rule, so a change that also edits JS/TS source modules next to a JS/TS test file can make the job
        hold up to another 16 MiB per side.
      - **Row A1** (line 42) and **residual 19** (line 260). Add that `check()` also parses the base and head text of
        the JS/TS source modules a change modifies, through the same `createSourceFile` wrapper and caps, when it also
        modifies a JS/TS test file with a removed line. A module over a cap or refused is not read and softens nothing.
      - **New residual 48** (G2-2, the orchestrator's decision), appended after residual 47 and before
        `## 4. Keeping this document honest`. Its bold title says that a PR can lower its own TI02 to `info` by also
        removing the export, and it opens with `(see residual 13)`. It says: TI02's subject-gone rule reads text the PR
        controls (the module at the merge base and at HEAD, and the test file's imports), so a PR that removes a test
        can also remove, rename or move the export the test called and turn that test's TI02 finding from `block` to
        `info`, which does not fail the run; the finding is still reported, with the test's name and the words
        `together with`, and is a recorded prompt for a reviewer, not proof; the rule is JS/TS only, needs every
        condition and fails closed toward `block`; `docs/LIMITS.md`, What TI02 misses, lists the forms it misses.
      - **Residual 13** (line 172). After its last sentence, add one sentence: residual 48 records the same kind of
        downgrade for TI02, where a PR removes the export a removed test called.
13. **Finish.** Run `pnpm build` to refresh `packages/action/dist/index.js`. Run `pnpm exec biome check` on each written
    file one by one, then `pnpm lint` and the full `pnpm test`.

## Files

- `packages/core/src/testIndex/types.ts` — add the optional `tableRows` field to `TestBlock` (Python only), with the clamp's reason
- `packages/core/src/testIndex/pythonRaw.ts` — accept and validate the optional `tableRows` block key (an integer of at least 1)
- `packages/core/src/signals/sameGroupRules.ts` — add `answersWithEnoughRows` over R2 answers; doc comment of `eachReplacements`
- `packages/core/src/signals/testMatch.ts` — apply the row rule to the R2 answers of `.py` files; doc comment of `matchTests`
- `packages/core/src/subjectSources.ts` — new: `selectSubjectSourcePaths(diff)`, the source modules node-io reads for the subject-gone rule
- `packages/core/src/signals/subjectImports.ts` — new: relative named imports at base, every imported name at head, the whole-file binding counts
- `packages/core/src/signals/subjectCalls.ts` — new: the identifier callees of one located test block
- `packages/core/src/signals/moduleExports.ts` — new: whether a module exports a name at base (no `export default function`), and whether it still declares or offers it at head
- `packages/core/src/signals/subjectGone.ts` — new: the subject-gone rule, the set of unmatched base tests whose subject is gone
- `packages/core/src/signals/testName.ts` — add the TI02 `info` detail with the words `together with`
- `packages/core/src/signals/ti02.ts` — severity `info` and the new detail for a block in the subject-gone set
- `packages/core/src/check.ts` — the `subjectSources` field of `CheckInput` and the call of the rule at `detectTI02`
- `packages/core/src/index.ts` — export `selectSubjectSourcePaths`
- `packages/node-io/src/pythonIndexScript.ts` — `table_rows` with its own `ROW_SKIP_MARKS` table (skip, skipif and xfail `pytest.param` rows not counted; a `marks=` variable of any name counts) and the optional `tableRows` output key
- `packages/node-io/src/gatherSources.ts` — gather `subjectSources` in a read of its own with its own budget
- `packages/action/dist/index.js` — rebuilt by `pnpm build` (AGENTS.md rule 7)
- `fixtures/py-index/test_functions.index.json` — golden gains `tableRows: 2` on `test_parametrized` (intentional output change)
- `fixtures/py-index/test_marks.index.json` — golden gains `tableRows` on `test_parametrized` (3) and `test_skip_and_parametrize` (2) (intentional output change)
- `packages/node-io/test/ac-py-index-functions.test.ts` — additive: `expectContract` allows the one optional `tableRows` key on an `each` test; the twelve keys stay exact and every other pin is kept
- `packages/node-io/test/ac-py-index-marks.test.ts` — additive: the same amendment to its `expectContract`
- `packages/core/test/ti02-subject-fixtures.test.ts` — new: runs the JS/TS cases of `fixtures/ti02-subject-gone/` in modes block and warn
- `packages/core/test/ti02-subject-parts.test.ts` — new: unit tests of the selector, the readers (an `export default function` case included), the shadow-guard forms and the row-rule helper
- `packages/core/test/ti02-subject-policy.test.ts` — new: the `info` finding under raise and replace signal overrides
- `packages/core/test/python-raw-table-rows.test.ts` — new: the `tableRows` mapping and its refusals
- `packages/node-io/test/py-index-table-rows.test.ts` — new: the real interpreter writes `tableRows` for each table form, marked rows, `marks=` variables named like marks, and aliases included
- `packages/node-io/test/ti02-subject-python-fixtures.test.ts` — new: runs the Python cases of `fixtures/ti02-subject-gone/`, non-test paths handed to `check()` as `subjectSources`
- `packages/node-io/test/gather-subject-sources.test.ts` — new: `gatherSources` reads `subjectSources` apart and leaves the key absent when it must
- `fixtures/ti02-subject-gone/info-subject-gone-ts/change.diff` — must not block: TS export and its test removed together
- `fixtures/ti02-subject-gone/info-subject-gone-ts/files.txt` — tracked files at HEAD
- `fixtures/ti02-subject-gone/info-subject-gone-ts/base/src/math.ts.txt` — module at base
- `fixtures/ti02-subject-gone/info-subject-gone-ts/base/src/math.test.ts.txt` — test file at base
- `fixtures/ti02-subject-gone/info-subject-gone-ts/head/src/math.ts.txt` — module at head
- `fixtures/ti02-subject-gone/info-subject-gone-ts/head/src/math.test.ts.txt` — test file at head
- `fixtures/ti02-subject-gone/info-subject-gone-js/change.diff` — must not block: the same in JavaScript, import from `./math.js`
- `fixtures/ti02-subject-gone/info-subject-gone-js/files.txt` — tracked files at HEAD
- `fixtures/ti02-subject-gone/info-subject-gone-js/base/src/math.js.txt` — module at base
- `fixtures/ti02-subject-gone/info-subject-gone-js/base/src/math.test.js.txt` — test file at base
- `fixtures/ti02-subject-gone/info-subject-gone-js/head/src/math.js.txt` — module at head
- `fixtures/ti02-subject-gone/info-subject-gone-js/head/src/math.test.js.txt` — test file at head
- `fixtures/ti02-subject-gone/block-export-kept/change.diff` — control: the test is removed while `legacyAdd` stays exported
- `fixtures/ti02-subject-gone/block-export-kept/files.txt` — tracked files at HEAD
- `fixtures/ti02-subject-gone/block-export-kept/base/src/math.ts.txt` — module at base
- `fixtures/ti02-subject-gone/block-export-kept/base/src/math.test.ts.txt` — test file at base
- `fixtures/ti02-subject-gone/block-export-kept/head/src/math.ts.txt` — module at head
- `fixtures/ti02-subject-gone/block-export-kept/head/src/math.test.ts.txt` — test file at head
- `fixtures/ti02-subject-gone/block-not-called/change.diff` — control: `legacyAdd` removed, the removed test never called it
- `fixtures/ti02-subject-gone/block-not-called/files.txt` — tracked files at HEAD
- `fixtures/ti02-subject-gone/block-not-called/base/src/math.ts.txt` — module at base
- `fixtures/ti02-subject-gone/block-not-called/base/src/math.test.ts.txt` — test file at base
- `fixtures/ti02-subject-gone/block-not-called/head/src/math.ts.txt` — module at head
- `fixtures/ti02-subject-gone/block-not-called/head/src/math.test.ts.txt` — test file at head
- `fixtures/ti02-subject-gone/block-other-module/change.diff` — control: `legacyAdd` removed from `src/other.ts`, the test calls the one `./math` still exports
- `fixtures/ti02-subject-gone/block-other-module/files.txt` — tracked files at HEAD
- `fixtures/ti02-subject-gone/block-other-module/base/src/other.ts.txt` — other module at base
- `fixtures/ti02-subject-gone/block-other-module/base/src/math.test.ts.txt` — test file at base
- `fixtures/ti02-subject-gone/block-other-module/head/src/other.ts.txt` — other module at head
- `fixtures/ti02-subject-gone/block-other-module/head/src/math.test.ts.txt` — test file at head
- `fixtures/ti02-subject-gone/block-export-dropped/change.diff` — control: `legacyAdd` loses `export` but stays declared
- `fixtures/ti02-subject-gone/block-export-dropped/files.txt` — tracked files at HEAD
- `fixtures/ti02-subject-gone/block-export-dropped/base/src/math.ts.txt` — module at base
- `fixtures/ti02-subject-gone/block-export-dropped/base/src/math.test.ts.txt` — test file at base
- `fixtures/ti02-subject-gone/block-export-dropped/head/src/math.ts.txt` — module at head
- `fixtures/ti02-subject-gone/block-export-dropped/head/src/math.test.ts.txt` — test file at head
- `fixtures/ti02-subject-gone/block-reexport-from/change.diff` — control: head holds `export { legacyAdd } from "./legacy";`
- `fixtures/ti02-subject-gone/block-reexport-from/files.txt` — tracked files at HEAD
- `fixtures/ti02-subject-gone/block-reexport-from/base/src/math.ts.txt` — module at base
- `fixtures/ti02-subject-gone/block-reexport-from/base/src/math.test.ts.txt` — test file at base
- `fixtures/ti02-subject-gone/block-reexport-from/head/src/math.ts.txt` — module at head
- `fixtures/ti02-subject-gone/block-reexport-from/head/src/math.test.ts.txt` — test file at head
- `fixtures/ti02-subject-gone/block-export-star/change.diff` — control: head holds `export * from "./legacy";`
- `fixtures/ti02-subject-gone/block-export-star/files.txt` — tracked files at HEAD
- `fixtures/ti02-subject-gone/block-export-star/base/src/math.ts.txt` — module at base
- `fixtures/ti02-subject-gone/block-export-star/base/src/math.test.ts.txt` — test file at base
- `fixtures/ti02-subject-gone/block-export-star/head/src/math.ts.txt` — module at head
- `fixtures/ti02-subject-gone/block-export-star/head/src/math.test.ts.txt` — test file at head
- `fixtures/ti02-subject-gone/block-export-default/change.diff` — control: head holds `export default legacyAdd;`
- `fixtures/ti02-subject-gone/block-export-default/files.txt` — tracked files at HEAD
- `fixtures/ti02-subject-gone/block-export-default/base/src/math.ts.txt` — module at base
- `fixtures/ti02-subject-gone/block-export-default/base/src/math.test.ts.txt` — test file at base
- `fixtures/ti02-subject-gone/block-export-default/head/src/math.ts.txt` — module at head
- `fixtures/ti02-subject-gone/block-export-default/head/src/math.test.ts.txt` — test file at head
- `fixtures/ti02-subject-gone/block-imported-elsewhere/change.diff` — control: the head test file imports `legacyAdd` from another module
- `fixtures/ti02-subject-gone/block-imported-elsewhere/files.txt` — tracked files at HEAD
- `fixtures/ti02-subject-gone/block-imported-elsewhere/base/src/math.ts.txt` — module at base
- `fixtures/ti02-subject-gone/block-imported-elsewhere/base/src/math.test.ts.txt` — test file at base
- `fixtures/ti02-subject-gone/block-imported-elsewhere/head/src/math.ts.txt` — module at head
- `fixtures/ti02-subject-gone/block-imported-elsewhere/head/src/math.test.ts.txt` — test file at head
- `fixtures/ti02-subject-gone/block-module-deleted/change.diff` — control: the change deletes `src/math.ts`
- `fixtures/ti02-subject-gone/block-module-deleted/files.txt` — tracked files at HEAD (no `src/math.ts`)
- `fixtures/ti02-subject-gone/block-module-deleted/base/src/math.ts.txt` — module at base
- `fixtures/ti02-subject-gone/block-module-deleted/base/src/math.test.ts.txt` — test file at base
- `fixtures/ti02-subject-gone/block-module-deleted/head/src/math.test.ts.txt` — test file at head
- `fixtures/ti02-subject-gone/block-head-dropped/change.diff` — control: the module's head text is not among the sources
- `fixtures/ti02-subject-gone/block-head-dropped/files.txt` — tracked files at HEAD
- `fixtures/ti02-subject-gone/block-head-dropped/base/src/math.ts.txt` — module at base
- `fixtures/ti02-subject-gone/block-head-dropped/base/src/math.test.ts.txt` — test file at base
- `fixtures/ti02-subject-gone/block-head-dropped/head/src/math.ts.dropped` — the module at head, dropped as `over-total-cap`
- `fixtures/ti02-subject-gone/block-head-dropped/head/src/math.test.ts.txt` — test file at head
- `fixtures/ti02-subject-gone/block-base-dropped/change.diff` — control: the module's base text is not among the sources
- `fixtures/ti02-subject-gone/block-base-dropped/files.txt` — tracked files at HEAD
- `fixtures/ti02-subject-gone/block-base-dropped/base/src/math.ts.dropped` — the module at base, dropped as `over-total-cap`
- `fixtures/ti02-subject-gone/block-base-dropped/base/src/math.test.ts.txt` — test file at base
- `fixtures/ti02-subject-gone/block-base-dropped/head/src/math.ts.txt` — module at head
- `fixtures/ti02-subject-gone/block-base-dropped/head/src/math.test.ts.txt` — test file at head
- `fixtures/ti02-subject-gone/block-parse-refused/change.diff` — control: the module's head text has a syntax error
- `fixtures/ti02-subject-gone/block-parse-refused/files.txt` — tracked files at HEAD
- `fixtures/ti02-subject-gone/block-parse-refused/base/src/math.ts.txt` — module at base
- `fixtures/ti02-subject-gone/block-parse-refused/base/src/math.test.ts.txt` — test file at base
- `fixtures/ti02-subject-gone/block-parse-refused/head/src/math.ts.txt` — module at head
- `fixtures/ti02-subject-gone/block-parse-refused/head/src/math.test.ts.txt` — test file at head
- `fixtures/ti02-subject-gone/block-default-import/change.diff` — control: the test reaches the export only through a default import
- `fixtures/ti02-subject-gone/block-default-import/files.txt` — tracked files at HEAD
- `fixtures/ti02-subject-gone/block-default-import/base/src/math.ts.txt` — module at base
- `fixtures/ti02-subject-gone/block-default-import/base/src/math.test.ts.txt` — test file at base
- `fixtures/ti02-subject-gone/block-default-import/head/src/math.ts.txt` — module at head
- `fixtures/ti02-subject-gone/block-default-import/head/src/math.test.ts.txt` — test file at head
- `fixtures/ti02-subject-gone/block-namespace-import/change.diff` — control: the test reaches the export only through `import * as m`
- `fixtures/ti02-subject-gone/block-namespace-import/files.txt` — tracked files at HEAD
- `fixtures/ti02-subject-gone/block-namespace-import/base/src/math.ts.txt` — module at base
- `fixtures/ti02-subject-gone/block-namespace-import/base/src/math.test.ts.txt` — test file at base
- `fixtures/ti02-subject-gone/block-namespace-import/head/src/math.ts.txt` — module at head
- `fixtures/ti02-subject-gone/block-namespace-import/head/src/math.test.ts.txt` — test file at head
- `fixtures/ti02-subject-gone/block-require/change.diff` — control: the test reaches the export only through `require(…)`
- `fixtures/ti02-subject-gone/block-require/files.txt` — tracked files at HEAD
- `fixtures/ti02-subject-gone/block-require/base/src/math.ts.txt` — module at base
- `fixtures/ti02-subject-gone/block-require/base/src/math.test.ts.txt` — test file at base
- `fixtures/ti02-subject-gone/block-require/head/src/math.ts.txt` — module at head
- `fixtures/ti02-subject-gone/block-require/head/src/math.test.ts.txt` — test file at head
- `fixtures/ti02-subject-gone/block-new-call/change.diff` — control: the removed test uses the export only as `new legacyAdd(…)`
- `fixtures/ti02-subject-gone/block-new-call/files.txt` — tracked files at HEAD
- `fixtures/ti02-subject-gone/block-new-call/base/src/math.ts.txt` — module at base
- `fixtures/ti02-subject-gone/block-new-call/base/src/math.test.ts.txt` — test file at base
- `fixtures/ti02-subject-gone/block-new-call/head/src/math.ts.txt` — module at head
- `fixtures/ti02-subject-gone/block-new-call/head/src/math.test.ts.txt` — test file at head
- `fixtures/ti02-subject-gone/block-shadowed-outer/change.diff` — control: the change of AC-1 with `const legacyAdd = (a: number, b: number) => a - b;` in the enclosing `describe` callback
- `fixtures/ti02-subject-gone/block-shadowed-outer/files.txt` — tracked files at HEAD
- `fixtures/ti02-subject-gone/block-shadowed-outer/base/src/math.ts.txt` — module at base
- `fixtures/ti02-subject-gone/block-shadowed-outer/base/src/math.test.ts.txt` — test file at base
- `fixtures/ti02-subject-gone/block-shadowed-outer/head/src/math.ts.txt` — module at head
- `fixtures/ti02-subject-gone/block-shadowed-outer/head/src/math.test.ts.txt` — test file at head
- `fixtures/ti02-subject-gone/block-superset-replacement/change.diff` — known false block: `adds two numbers` replaced by a larger table-driven test under another name
- `fixtures/ti02-subject-gone/block-superset-replacement/files.txt` — tracked files at HEAD
- `fixtures/ti02-subject-gone/block-superset-replacement/base/src/math.test.ts.txt` — test file at base
- `fixtures/ti02-subject-gone/block-superset-replacement/head/src/math.test.ts.txt` — test file at head
- `fixtures/ti02-subject-gone/block-pytest-subject-gone/change.diff` — Python control: a pytest test removed with `def legacy_add` from `mathlib.py`
- `fixtures/ti02-subject-gone/block-pytest-subject-gone/files.txt` — tracked files at HEAD
- `fixtures/ti02-subject-gone/block-pytest-subject-gone/base/mathlib.py.txt` — Python module at base, handed to `check()` as `subjectSources`
- `fixtures/ti02-subject-gone/block-pytest-subject-gone/base/tests/test_math.py.txt` — Python test file at base
- `fixtures/ti02-subject-gone/block-pytest-subject-gone/head/mathlib.py.txt` — Python module at head, handed to `check()` as `subjectSources`
- `fixtures/ti02-subject-gone/block-pytest-subject-gone/head/tests/test_math.py.txt` — Python test file at head
- `fixtures/ti02-subject-gone/pass-parametrize-list/change.diff` — two removed tests, a list literal of two rows
- `fixtures/ti02-subject-gone/pass-parametrize-list/files.txt` — tracked files at HEAD
- `fixtures/ti02-subject-gone/pass-parametrize-list/base/tests/test_total.py.txt` — test file at base
- `fixtures/ti02-subject-gone/pass-parametrize-list/head/tests/test_total.py.txt` — test file at head
- `fixtures/ti02-subject-gone/pass-parametrize-tuple/change.diff` — two removed tests, a tuple literal of two rows
- `fixtures/ti02-subject-gone/pass-parametrize-tuple/files.txt` — tracked files at HEAD
- `fixtures/ti02-subject-gone/pass-parametrize-tuple/base/tests/test_total.py.txt` — test file at base
- `fixtures/ti02-subject-gone/pass-parametrize-tuple/head/tests/test_total.py.txt` — test file at head
- `fixtures/ti02-subject-gone/pass-parametrize-three-rows/change.diff` — two removed tests, three rows
- `fixtures/ti02-subject-gone/pass-parametrize-three-rows/files.txt` — tracked files at HEAD
- `fixtures/ti02-subject-gone/pass-parametrize-three-rows/base/tests/test_total.py.txt` — test file at base
- `fixtures/ti02-subject-gone/pass-parametrize-three-rows/head/tests/test_total.py.txt` — test file at head
- `fixtures/ti02-subject-gone/pass-parametrize-one-removed/change.diff` — one removed test, a table of one row
- `fixtures/ti02-subject-gone/pass-parametrize-one-removed/files.txt` — tracked files at HEAD
- `fixtures/ti02-subject-gone/pass-parametrize-one-removed/base/tests/test_total.py.txt` — test file at base
- `fixtures/ti02-subject-gone/pass-parametrize-one-removed/head/tests/test_total.py.txt` — test file at head
- `fixtures/ti02-subject-gone/pass-parametrize-argvalues/change.diff` — two removed tests, a literal table of two rows given as `argvalues=`
- `fixtures/ti02-subject-gone/pass-parametrize-argvalues/files.txt` — tracked files at HEAD
- `fixtures/ti02-subject-gone/pass-parametrize-argvalues/base/tests/test_total.py.txt` — test file at base
- `fixtures/ti02-subject-gone/pass-parametrize-argvalues/head/tests/test_total.py.txt` — test file at head
- `fixtures/ti02-subject-gone/pass-parametrize-skipped-of-three/change.diff` — two removed tests, three rows of which one is a skipped `pytest.param` row
- `fixtures/ti02-subject-gone/pass-parametrize-skipped-of-three/files.txt` — tracked files at HEAD
- `fixtures/ti02-subject-gone/pass-parametrize-skipped-of-three/base/tests/test_total.py.txt` — test file at base
- `fixtures/ti02-subject-gone/pass-parametrize-skipped-of-three/head/tests/test_total.py.txt` — test file at head
- `fixtures/ti02-subject-gone/pass-parametrize-param-ids/change.diff` — two removed tests, two `pytest.param` rows that carry only `id=`
- `fixtures/ti02-subject-gone/pass-parametrize-param-ids/files.txt` — tracked files at HEAD
- `fixtures/ti02-subject-gone/pass-parametrize-param-ids/base/tests/test_total.py.txt` — test file at base
- `fixtures/ti02-subject-gone/pass-parametrize-param-ids/head/tests/test_total.py.txt` — test file at head
- `fixtures/ti02-subject-gone/pass-parametrize-marks-variable/change.diff` — two removed tests, two rows, one a `pytest.param` whose `marks=` is a variable name
- `fixtures/ti02-subject-gone/pass-parametrize-marks-variable/files.txt` — tracked files at HEAD
- `fixtures/ti02-subject-gone/pass-parametrize-marks-variable/base/tests/test_total.py.txt` — test file at base
- `fixtures/ti02-subject-gone/pass-parametrize-marks-variable/head/tests/test_total.py.txt` — test file at head
- `fixtures/ti02-subject-gone/pass-parametrize-stacked/change.diff` — six removed tests, two stacked literal tables of two and three rows
- `fixtures/ti02-subject-gone/pass-parametrize-stacked/files.txt` — tracked files at HEAD
- `fixtures/ti02-subject-gone/pass-parametrize-stacked/base/tests/test_total.py.txt` — test file at base
- `fixtures/ti02-subject-gone/pass-parametrize-stacked/head/tests/test_total.py.txt` — test file at head
- `fixtures/ti02-subject-gone/block-parametrize-one-row/change.diff` — two removed tests, a table of one row
- `fixtures/ti02-subject-gone/block-parametrize-one-row/files.txt` — tracked files at HEAD
- `fixtures/ti02-subject-gone/block-parametrize-one-row/base/tests/test_total.py.txt` — test file at base
- `fixtures/ti02-subject-gone/block-parametrize-one-row/head/tests/test_total.py.txt` — test file at head
- `fixtures/ti02-subject-gone/block-parametrize-name/change.diff` — two removed tests, a table held in a module-level name
- `fixtures/ti02-subject-gone/block-parametrize-name/files.txt` — tracked files at HEAD
- `fixtures/ti02-subject-gone/block-parametrize-name/base/tests/test_total.py.txt` — test file at base
- `fixtures/ti02-subject-gone/block-parametrize-name/head/tests/test_total.py.txt` — test file at head
- `fixtures/ti02-subject-gone/block-parametrize-skipped-row/change.diff` — two removed tests, two rows of which one is `pytest.param(…, marks=pytest.mark.skip)`
- `fixtures/ti02-subject-gone/block-parametrize-skipped-row/files.txt` — tracked files at HEAD
- `fixtures/ti02-subject-gone/block-parametrize-skipped-row/base/tests/test_total.py.txt` — test file at base
- `fixtures/ti02-subject-gone/block-parametrize-skipped-row/head/tests/test_total.py.txt` — test file at head
- `docs/LIMITS.md` — "What TI02 misses": the subject-gone rule, the row rule (the three full `pytest.mark` spellings; a `marks=` variable of any name counts) and the superset known false block; section 8 "Size limits": the intro counts four capped reads, and the test-file bullet names the source modules' separate read (same caps, up to another 16 MiB per side)
- `docs/output.md` — the `TEST_INTEGRITY_TI02` row names the `info` level
- `docs/checks/test-integrity.md` — the `| TI02 |` line names `info`
- `docs/THREAT-MODEL.md` — row C2 and residual 18: the changed JS/TS source modules are read from git in a read of their own (same reader and caps, local diff only, memory only, no module text in the report); row A1 and residual 19: their text is parsed by `check()`; new residual 48 (see residual 13): a PR can lower its own TI02 to `info` by also removing the export; residual 13 gains one sentence pointing to residual 48
- `CHANGELOG.md` — one line under `[Unreleased]` › `### Changed` naming CORE-413

### Explicitly not touched

- `AGENTS.md` — instruction file; the setter refuses it from a plan in this installed project and the SPEC keeps it out of this run; the one-clause edit is in Risks for a person to make by hand in the same PR
- `schema/report.v2.json` — no new field, code or kind (AGENTS.md rule 2)
- `packages/core/src/report.ts` — the report types and the message-level rule stay as they are
- `packages/core/src/signals/registry.ts` — the TI02 entry, its message text and its fix hint stay the same
- `packages/core/src/signals/overrides.ts` — the per-signal override step is reused unchanged
- `packages/core/src/acceptLabel.ts` — the kept-text and level logic is reused unchanged
- `packages/core/src/signals/mockTargets.ts` — `resolveRelativeModule` is reused, not edited
- `packages/core/src/signals/exercise.ts` — the tests-exercise check is unchanged; only its resolver is shared
- `packages/core/src/testIndex/blocks.ts` — `blockCall` is reused, not edited
- `packages/core/src/testIndex/parse.ts` — `parseTestFile` is reused, not edited
- `packages/core/src/testIndex/walk.ts` — no callee names are recorded in the TS test index
- `packages/cli/src/main.ts` — already spreads `...gathered` into `CheckInput`
- `packages/action/src/run.ts` — already spreads `...gathered` into `CheckInput`
- `packages/action/dist/typescript.js` — the vendored parser is unchanged
- `fixtures/golden/` — every whole-report golden stays byte-identical, as do the other `fixtures/golden*` folders
- `fixtures/test-integrity/` — no existing fixture is edited, renamed or added to
- `packages/core/test/ac-ti0102-regression.test.ts` — its TI02 digest is kept; the new cases live outside `fixtures/test-integrity/`
- `packages/core/test/ac-simpler-pairing-regression.test.ts` — its four folders and `ADDED_AFTER_PIN` are unchanged
- `packages/node-io/test/ac-pyparity2-fixtures.test.ts` — its fixed id list is unchanged
- `packages/node-io/test/ac-ti07-moved.test.ts` — lists `TI02/` and `TI05/` only
- `packages/action/test/ac-accept-signoff-regression.test.ts` — walks `fixtures/test-integrity/` only, and the new folder is outside it
- `packages/core/test/ac-simpler-pairing-limits-docs.test.ts` — its pinned bound sentence stays in "What TI02 misses" and in section 8
- `packages/core/test/ac-ti11pf-size-limits-docs.test.ts` — the section 8 intro keeps `workflow` and `manifest` and gains no `Only the text of`
- `packages/core/test/ac-ti11pf-docs.test.ts` — residual 14 keeps its number and its span from `14. ` to `15. `
- `packages/core/test/ac-switched-off-docs.test.ts` — residual 15 keeps its number and its span from `15. ` to `16. `
- `packages/node-io/test/ac-py-index-assertions.test.ts` — same `expectContract`, but its fixture has no parametrize table
- `packages/node-io/test/ac-py-index-classes.test.ts` — same, no parametrize table in its fixture
- `packages/node-io/test/ac-py-index-mocks.test.ts` — same, no parametrize table in its fixture
- `packages/node-io/test/ac-py-index-unittest.test.ts` — same, no parametrize table in its fixture
- `packages/node-io/test/ac-py-index-planted.test.ts` — compares the updated `test_functions` golden; stays green unedited
- `packages/node-io/test/ac-pyparity2-index-unresolved.test.ts` — compares the updated `test_marks` golden; stays green unedited
- `packages/node-io/test/ac-gather-sources-parity.test.ts` — its fixed `GATHERED` list filters the compared keys; the new gather test covers `subjectSources`

## Acceptance mapping

- **AC-1** (TS subject gone): one TI02 at `info` with the `together with` detail, and an `info` message. This comes from
  conditions (a) to (h), `subjectGoneTests`, the new third parameter of `detectTI02`, `removedWithSubjectDetail`, and the
  level rule `testIntegritySignalMessages` already has. The report is unchanged in shape and validates. The AC-1 test
  file binds `legacyAdd` only in its import, so (d) holds.
- **AC-2** (modes): `info` in `block` and `warn`. The subject-gone severity ignores the mode, and mode `warn` only caps
  `block`. In `off` nothing is computed (the existing early exit at `check.ts:465`).
- **AC-3** (also calls `add`): the rule needs some import binding that meets (b) to (h). A call of `add`, which `M` still
  exports, does not stop it.
- **AC-4** (three forms): (f) reads the local `export { … }` list and the exported `const`. (b) maps `legacyAdd as oldAdd`
  from the local `oldAdd` to the imported `legacyAdd`, and (d) and (e) look for `oldAdd`. (g) sees that the HEAD list no
  longer names `legacyAdd` and that no declaration remains.
- **AC-5** (JavaScript): `languageOf` accepts `js`, `resolveRelativeModule` resolves `./math.js` to the tracked
  `src/math.js`, and `scriptKindOf` gives the JS script kind.
- **AC-6** (three removed): the rule is per candidate. `adds negatives` calls only `add`, which is still exported, so it
  stays `block`. The message level is `error` because the top severity is `block`.
- **AC-7** (CLI on a real repository): `gatherSources` reads `subjectSources` for the local diff (Step 9). The CLI spreads
  it into `CheckInput`, and the rule softens as in AC-1. No adapter source change is needed.
- **AC-8** (one row; two rows for three tests): the row rule drops the R2 answer group of the `.py` file, because
  `tableRows` (1, or 2) is below the number of candidates it answered (2, or 3). Each removed test stays unmatched and
  reports at `block`. `testChanges` is built from `match`, so `replaced` is empty and the first report's totals read 2
  removed, 1 added and 0 renamed. R1 does not pair here, because the group has more candidates than new tests.
- **AC-9** (name, call, starred, stacked with a name): `table_rows` returns `None` for each, so there is no `tableRows`
  key and the group is dropped.
- **AC-10** (skip, skipif, xfail-in-a-list rows): each second row's mark resolves to a member of `ROW_SKIP_MARKS`, so
  that row is left out of the count, `tableRows` is 1, below 2.
- **AC-11 and AC-12**: the three "What TI02 misses" bullets of Step 12. The row-rule bullet's sentence that a row whose
  marks come through a `variable` still counts is true for every variable name, because the row table holds only the
  three full `pytest.mark` spellings (G2-4).
- **AC-13**: the CHANGELOG line, the `docs/output.md` row and the `docs/checks/test-integrity.md` line of Step 12.
- **Constraints**:
  - Each subject-gone must-trigger control has a `block-` fixture under `fixtures/ti02-subject-gone/`. The shadow guard
    has `block-shadowed-outer` plus three unit cases (helper parameter, helper function, catch variable). The Python
    subject control is `block-pytest-subject-gone`, run with `mathlib.py` handed to `check()` as `subjectSources`. The
    superset is `block-superset-replacement`.
  - Every must-not-trigger parametrize case is a `pass-parametrize-*` fixture, each also checked for one `renamed`
    entry. The `marks=` variable case also has interpreter cases for variables named `skip`, `skipIf` and
    `expectedFailure`.
  - Fail closed: no `subjectSources` (the compare-API diff, an unavailable side) means no softening.
    `TEST_INTEGRITY_INDEX_UNAVAILABLE` is untouched, because module text is never named there.
  - Existing results: the new field is absent from every existing input, the row rule is Python-only, and the new folder
    is outside every digest walk. The two `fixtures/py-index/` goldens change only by added `tableRows` keys, and the two
    contract tests that pin their key sets are amended additively with every earlier pin kept (AGENTS.md rule 4).
  - No schema change, no new code or field. The detail is fixed words around the name.
  - Core stays pure: it reads only plain `TestSources` data that node-io reads from committed objects. The Python index
    still only parses.
  - The read is bounded and separate, and skipped when no JS/TS test file loses a line. Matching stays linear with
    integer comparisons. `docs/LIMITS.md` section 8 counts this fourth capped read, in its intro and in its test-file
    bullet (G2-1).
  - No new input or config key. Severity precedence is unchanged and pinned by `ti02-subject-policy.test.ts`.
  - `docs/THREAT-MODEL.md` is updated in six places (Step 12): row C2 and residual 18 for the new read from git (same
    reader and caps, local diff only, memory only, up to another 16 MiB per side), row A1 and residual 19 for the parse
    of that text, the new residual 48 for the downgrade a PR controls (G2-2), and one pointer sentence in residual 13.
  - No dependency is added; `parseTestFile` wraps `createSourceFile`. `pnpm build` refreshes the dist.
  - The acceptance-test constraints (no title with `if (` and `python`, the Write tool, biome, the full `pnpm test`
    before the lock) bind `/pharn-test`, and are restated in AC-TESTS.md's mapping targets only by file.

## Risks & open questions

- **AGENTS.md, the one-clause edit for a person to make by hand in the same pull request.** This stage may not scope it:
  the writes-scope setter refuses an instruction file from a plan in an installed PHARN project. The earlier run probed
  that refusal (its PLAN, Risks G1-9), and the SPEC puts it out of scope. In `AGENTS.md` line 24-25, the Layout bullet for
  `packages/node-io`, the parenthesis "(the test, config, manifest, agent and changed workflow files at the merge base
  and `HEAD`)" becomes "(the test, config, manifest, agent and changed workflow files, and the JS/TS source modules a
  change edits next to a JS/TS test file, at the merge base and `HEAD`)".
- **The downgrade a PR controls (G2-2).** The subject-gone rule lets a PR turn its own removed test's TI02 from `block`
  to `info` by also removing, renaming or moving the export. The SPEC accepts the miss (no rename guard, no search of
  other files), and the orchestrator decided to record it as THREAT-MODEL residual 48 as well as in `docs/LIMITS.md`.
  The finding is still listed with the test's name, so a reviewer sees it; the `info` level is what lets the run pass.
- **Residual numbering.** Residual 48 is appended at the end, not placed after residual 13, because tests and other
  documents cite residuals by number (`ac-ti11pf-docs`, `ac-switched-off-docs`, and "(see residual 16)" in residual 47).
  If the build finds a test that pins the count of residuals or the text after residual 47, it stops and reports it.
- **Exact comparisons of a Python block, searched again.** I searched `packages/*/test` for `Object.keys(…)`
  key-set comparisons in Python tests, for every test that reads `fixtures/py-index/*.index.json`, and for parametrize in
  `fixtures/py-index/`.
  - Six node-io tests share the twelve-key `expectContract`: `ac-py-index-{functions,marks,assertions,classes,mocks,
    unittest}`. Only the fixtures of `functions` (`[(1, 2), (3, 4)]`) and `marks` (`[1, 2, 3]`, `[1, 2]`) hold a literal
    parametrize table. Those two tests are declared and amended additively.
  - `fixtures/py-index/test_aliases.py.txt` and `test_aliases_literal.py.txt` also hold parametrize. No test runs them
    through `expectContract`: `ac-pyparity2-index-aliases` compares a chosen `shape`.
  - `ac-core53-ti03-forms` only asserts that four other keys are absent. `ac-py-index-raw-hostile` feeds hand-built raw
    JSON, and its unknown-key refusal still refuses.

  If the build meets another exact comparison of a Python block, it stops and reports it, and does not edit that test.
- **Editing two existing tests and two goldens.** The SPEC asks for this route. The twelve keys stay exact, and the new
  key is allowed only on an `each` test as an integer of at least 1. A later stage that compares existing tests should
  see only added assertions. If `/pharn-regress` or `/pharn-verify` reads the edit as a weakened test anyway, that is a
  stop for the human, not something to work around. The goldens are not under `fixtures/golden*`. They change because
  the index's output intentionally changes (AGENTS.md rule 4).
- **R2 first-shape choice.** `eachReplacements` keeps only the first `.each` test of each shape per group. When that test
  has too few rows, its candidates are not offered to a second test of the same shape. This fails toward `block`, and
  the LIMITS bullet says so.
- **R1 before R2.** One removed test and one new parametrized test in the same group can be paired by R1, which pairs
  only when the counts are equal. That happens today, leaves no TI02 and is listed under `renamed`, and the row rule does
  not apply there. Every must-trigger row case has more removed tests than new ones.
- **Marked rows.** Not counting a `pytest.param` row marked `skipif` is stricter than pytest on a runner where the
  condition is false. That is a `block` the accept label clears; the SPEC asks for it. A row whose marks come through a
  variable is counted, as the SPEC says, whatever the variable's name. The row table is narrower than
  `DECORATOR_MODIFIERS` on purpose: a bare `mark.skip` with no `from pytest import mark` reads as a variable and counts,
  where the decorator reader would read it as a skip. That leans toward counting a row, as the SPEC's variable rule does.
- **Locating the test node** needs one exact match of line span, kind and name. A test inside a one-line `describe`, a
  callback passed by reference, or a subtest is not located, so it is not softened (fail closed).
- **Whole-file shadow guard.** Any second binding of `L`, even in an unrelated scope or as a type name, stops the
  softening. This fails toward `block`, as the SPEC states.
- **Source modules compete for their own budget (round-1 G1-3, triaged `proceed`).** The selector picks every modified
  JS/TS source module once any JS/TS test file loses a line, so in a large pull request an unrelated module can spend
  the 200-file or 16 MiB budget before the one the rule needs. That fails closed (the finding stays `block`), as the
  SPEC's Constraints accept; the LIMITS bullet's "a module past a read cap softens nothing" covers it, and so does the
  new section 8 sentence.
- **AC tests must type-check after the build.** The AC tests, written before the build, pass an object literal with
  `subjectSources`. Vitest does not type-check, so the red run is unaffected, and `pnpm lint`'s typecheck passes after
  Step 8.
- **Not edited: `SECURITY.md` Data handling.** The change adds no network call. It only reads more committed blobs
  locally, in the CLI and the Action.
- **The message text** for an all-`info` TI02 still says "Check that each removal was meant." The SPEC leaves this to
  the plan; changing it would touch the kept-text paths in `report.ts` and `acceptLabel.ts`.
- **CLI or action golden runs.** A CLI test whose temporary repository modifies both a JS/TS test file with a removed
  line and a JS/TS source module now makes one more read. Its output changes only if a removed test's export is also
  removed. The full `pnpm test` in Step 13 shows any such case, and the build stops on it rather than editing a pin.
