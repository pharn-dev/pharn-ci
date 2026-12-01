---
spec_id: ti03-const-alias
spec_content_hash: 10e55c2fa2499d2637041ac1be0a81e228452408d49109fefb30b5b4ab2ccf00
applied_lessons: none
---

## Approach

ADVISORY (model work). First plan (`grill-round.mjs current` printed `replan_from: null` this run).

What exists today, read this run:

- `parseJsTestCall(text)` in `packages/core/src/signals/testLines.ts` reads a JS/TS test call at the start of a line.
  Its head word must be one of `JS_HEADS` (`it`, `test`, `describe`, `context`, `specify`), `JS_SKIP_HEADS` (the
  `x`-prefixed ones) or `JS_ONLY_HEADS` (`fit`, `fdescribe`), or `this` for `this.skip(`. Its name grammar is
  `isWordCode` / `wordEnd`: ASCII letters, digits, `_` and `$`.
- TI03's line pass (`packages/core/src/signals/ti03.ts`, `findingsOf`, `readSkip`, `removedOpenings`,
  `removedSkips`) and TI04 (`packages/core/src/signals/ti04.ts`) call `parseJsTestCall` on removed and added lines.
  Only Python lines get an alias map today: `ti03Aliases()` (`packages/core/src/signals/ti03Aliases.ts`) builds maps
  from the Python index only, and `forFile` returns `{}` for every non-`.py` path.
- TI03's pair pass (`packages/core/src/signals/ti03Pairs.ts`) reads skips from the test index's `TestBlock.modifiers`.
  It also reads a block's opening line through `parseJsTestCall` in `jsConstant`, to decide `skipIf(true)` and
  `runIf(false)`.
- The JS/TS test index (`packages/core/src/testIndex/indexTestFile.ts`, `indexTestFileWithImports`) parses a file
  once with `createSourceFile` and walks it once without recursion (`walk.ts`, `walkTestFile`). A call opens a block
  only when `blockCall` (`blocks.ts`) finds a root identifier in `TEST_WORDS`, `DESCRIBE_WORDS` or `HOOK_WORDS`. So
  `d("all", ...)` opens no block today, and the tests inside it get no `all` in their path.
- `indexTouchedTestFiles` (`packages/core/src/signals/testPairs.ts`) calls `indexTestFileWithImports` once per side
  of every touched JS/TS test file (`indexSide`). `check()` (`packages/core/src/check.ts`) builds `touched` once,
  before the signals run. Today it builds the TI03 alias maps (`ti03AliasMaps`) after it calls `detectTI04`.

The change takes the alias map from the same parse the test index already makes, so a file is still parsed once.
Both the index and the line readers then use that one map:

1. **One name grammar, exported from the line reader.** `testLines.ts` exports two functions. `isJsName(text)`
   says whether the whole text is one name in its grammar: non-empty, every character an `isWordCode` character, the
   first one not a digit. `isJsTestHead(word)` says whether a word is one of the line reader's head words
   (`JS_HEADS`, `JS_SKIP_HEADS`, `JS_ONLY_HEADS`). The index imports both and copies neither (SPEC Scope).
2. **The alias reader, in the index (new file `testIndex/constAliases.ts`).** It works in two steps, from the
   `SourceFile` the index already parsed.
   - **Candidates.** It reads only `sourceFile.statements`, the top level. A statement counts when it is a
     `VariableStatement` whose block-scoped flags are exactly `NodeFlags.Const` (so not `let`, `var`, `using` or
     `await using`) and which has no `declare` modifier. `export const` counts. Each declarator of such a statement is
     its own candidate when all of these hold:
     - its name is an `Identifier` whose `text` passes `isJsName` and fails `isJsTestHead`;
     - its initializer is an `Identifier`, or a chain of `PropertyAccessExpression`s with no `questionDotToken`, each
       member an `Identifier` that passes `isJsName`;
     - the chain's root identifier passes `isJsTestHead`.
     Anything else is never a candidate: a call, an element access, parentheses, `as`, `satisfies`, `!`, a
     conditional, an alias of an alias, destructuring. The candidate's spelling is the root and its members joined
     with `.`, for example `describe.skip`.
   - **Bound exactly once.** When there is at least one candidate, and only then, an iterative walk with an explicit
     stack visits every node once and counts the bindings of the candidate names. These count as bindings:
     - the name of any `VariableDeclaration` (a catch variable and a `for (const d of …)` included), `BindingElement`,
       `Parameter`, `FunctionDeclaration`, `FunctionExpression`, `ClassDeclaration`, `ClassExpression`,
       `EnumDeclaration` or `ModuleDeclaration`;
     - an `ImportClause` default name, a `NamespaceImport`, an `ImportSpecifier`, an `ImportEqualsDeclaration`;
     - the identifier left operand of any assignment operator (`ts.isAssignmentOperator`, compound ones included), of
       a prefix or postfix `++` / `--`, or the identifier initializer of a `for…of` / `for…in`;
     - every identifier of a candidate name inside the left side of a destructuring assignment (an array or object
       literal on the left of `=`), except a property name. This is over-inclusive on purpose: it can only make a
       name not read, which is a miss and never a false signal.
     Type-only declarations (a `type`, an `interface`, a type parameter) bind no value and do not count. A candidate is
     kept only when its count is exactly 1, its own declaration. The result is a `ReadonlyMap<string, ConstAlias>`,
     where `ConstAlias` is `{ root, members, spelling }`.
   - The walk is linear in the file and adds no parse. A file with no candidate pays only the top-level statement scan.
3. **The index reads a call through an alias.** `indexTestFileWithImports` computes the map once, right after the
   parse, and passes it to `walkTestFile(sourceFile, aliases)`, which passes it to `blockCall`. In `blockCall`, after
   `decompose`, a root that is an alias name is replaced by the alias's root, and the alias's members are put first as
   `prop` links, before the call's own links. So `d.only(` under `const d = describe` decomposes as
   `describe` + `only`, and `d(true)("a", fn)` under `const d = it.skipIf` as `it` + `skipIf` + call. This is the
   initializer's spelling written in place of the name. Everything after that (kinds, modifiers, names, callback,
   `bodySkip`, guards) is unchanged. An alias name is never a line-reader head word, so a literal `it(` or `xit(` is
   never re-read through an alias.
4. **The index hands the map on.** `indexTestFileWithImports` returns `aliases?: Array<[string, string]>` (name and
   spelling, sorted by name) only on a parsed file and only when the map is not empty. A refusal stays exactly
   `{ result, imports }`, and a parsed file with no alias keeps today's shape. `testPairs.ts` `indexSide` records
   each JS/TS side that parsed with aliases into a new optional `TouchedTests.jsAliases`:
   `{ base: Map<path, ReadonlyMap<string, string>>, head: Map<…> }`, keyed by the side's own path (the old path on
   base). It is absent when no file had one. A side that is unavailable (`notRun`), dropped or refused records
   nothing, so no alias is read on that side (SPEC Assumptions). `TouchedTests` is internal and never in the report.
5. **The line readers read through the map.** `parseJsTestCall(text, aliases?)` tries the literal spelling first.
   Only when that gives null, and the line's head word is a key of `aliases`, does it parse the spelling followed by
   the rest of the line after the head word, with no map. Because there is no map on that second parse, an alias of
   an alias is never followed. `ti03Aliases(sources, python, js?)` takes the JS maps:
   - `forFile(file)` returns, for a JS/TS path, `base` = `js.base.get(file.oldPath)` and `head` =
     `js.head.get(file.path)`, each left out when absent. A JS/TS side never borrows the other side's map; borrowing
     stays Python-only.
   - `base(path)` and `head(path)` return the JS/TS map for a JS/TS path.
   - Python paths go through exactly the code they go through today.
   Then:
   - TI03's `findingsOf` takes the maps for every language but Go. `readSkip` passes the head map to
     `parseJsTestCall` for added lines and the base map for removed ones, and `removedOpenings` reads with the base map.
   - `detectTI04(diff, mode, aliases?)` reads removed lines with `forFile(file).base` and added ones with `.head`.
   - In `ti03Pairs.ts`, `viewOf` keeps the side's JS map, and `jsConstant` reads the opening line through it, so
     `d(true)(…)` under `const d = it.skipIf` is unconditional, as `it.skipIf(true)(…)` is.
6. **`check()`** builds `ti03AliasMaps` before `testIntegritySignals`, as
   `ti03Aliases(input.testSources, input.pythonTestIndex, touched?.jsAliases)` (still `undefined` in mode `off`), and
   passes it to `detectTI04` and, as today, to `detectTI03Pairs` and `detectTI03`.

How each criterion comes out of that:

- AC-1: the added `d("all", () => {` is read with the head map as `describe.skip("all", …)`. That is a named skip of
  `all`, and the removed `describe("all"` opened `all`, so the category is `existing`, the mode's severity, at line 2.
  The pair pass agrees: the head `describe` block opened through the alias carries `skip`, and test `a` (path
  `all`/`a` on both sides) pairs. Its carrier site is the added line 2. The two passes merge into one finding.
- AC-2: the added `f("a", …)` reads as `it.only("a", …)`, and no removed line is an `.only` of `a`. One TI04 signal,
  at line 2.
- AC-3: each aliased line reads exactly as the literal line. The line pass keys a skip by token and name, not by
  spelling, and the index gets the same modifiers, so ids, severities and details match. Lines may differ (the
  literal file has no `const` line); the SPEC compares ids, severities and details only.
- AC-4: both sides index the `describe` block through the alias (base plain, head with `skip`), so test `a` pairs.
  It is unconditionally skipped only at head, so the pair pass gives `existing`, of severity `block`. Its carrier
  line 2 is not added, so the finding falls back to the test's own line 3. The SPEC asks only for a signal of that
  file.
- AC-5: `d("all", …)` indexes as `describe("all", …)`, so test `all`/`a` is unchanged. The added `d("all"` line
  reads as a plain `describe`, which is not a skip, so there is no TI02, TI03 or TI04 signal, and nothing is removed
  or renamed.
- AC-6: each of the five other bindings makes the count 2, so neither the index nor the line readers read `d`. The
  file with only the `const` gives the AC-1 signal.
- AC-7: `s` passes `isJsName`. The U+00E9 name (e with acute) fails it, in the index (the identifier's `text` is the letter) and in
  the line reader (`wordEnd` stops at once), so neither reads it.
- AC-8: a `const` line opens no test call, so it gives nothing, and an alias called nowhere gives nothing. `e("all"`
  gives the AC-1 finding at its own line.
- AC-9: the removed `d("all"` line, read with the base map, has the key `skip`/`all`. That accounts for the added
  `describe.skip("all"`. In the pair pass, test `a` was already unconditionally skipped at base, so it is not
  `existing`.
- AC-10: `docs/LIMITS.md` (Step 9).

The constraints, checked against this design:

- An alias only adds a reading. The literal spelling is always tried first, an alias name is never a head word, and a
  file with no alias gets the same index and the same line readings it gets today. No existing fixture holds a
  top-level `const` of a runner spelling: a `git grep` of `fixtures`, `packages/*/test`, `scripts` and `examples` this
  run found none. So every pinned TI03 and TI04 output, and the Skylos results, stay as they are.
- Python goes through the same code: its `forFile` branch and its `parsePythonSkip` calls do not change.
- No schema, message code, report field, input, setting or dependency is added.
- Core stays pure, and no test text reaches a signal (the details stay the fixed sentences).

## Applied lessons

- none. `check-lessons-index.mjs --verdict` printed `NO_CANON` this run: the project has no
  `pharn/memory-bank/lessons-learned.md` with promoted lessons, so there is nothing to apply.

## Steps

1. `packages/core/src/signals/testLines.ts`:
   - export `isJsName(text: string): boolean` (built on `wordEnd` / `isWordCode`, first character not a digit) and
     `isJsTestHead(word: string): boolean` (membership in the three head sets);
   - give `parseJsTestCall(text: string, aliases?: ReadonlyMap<string, string>): JsTestLine | null` the optional map,
     with the literal-first rule of Approach item 5. The head word is read with `wordEnd`, as now. The rewritten text
     is `spelling + line.slice(headEnd)`, parsed with no map;
   - update the module and function doc comments: a call through a same-file top-level `const` alias reads as its
     spelling, and the literal spelling is tried first.
2. `packages/core/src/testIndex/constAliases.ts` (new):
   - `export interface ConstAlias { root: string; members: readonly string[]; spelling: string }`;
   - `export function readConstAliases(sourceFile: ts.SourceFile): ReadonlyMap<string, ConstAlias>`, with the
     candidates and the binding count of Approach item 2;
   - the binding walk uses an explicit stack and `ts.forEachChild`, with no recursion. It is skipped when there is no
     candidate;
   - the doc comment names what counts as a binding and why the destructuring-assignment count is over-inclusive.
3. `packages/core/src/testIndex/blocks.ts`: `blockCall(call, sourceFile, subtestParam, aliases?)`. When
   `aliases.get(root)` is defined, use its root, with its members put first as `prop` links. This runs before the
   word tables are looked up. Update the doc comment.
4. `packages/core/src/testIndex/walk.ts`: `walkTestFile(sourceFile, aliases?)` passes the map to `blockCall`. Nothing
   else in the walk changes.
5. `packages/core/src/testIndex/indexTestFile.ts`: after the syntax-error check, call `readConstAliases(sourceFile)`
   and pass the map to `walkTestFile`. On a parsed file with at least one alias, return
   `aliases: [...map].map(([name, a]) => [name, a.spelling])`, sorted by name with `byCodeUnit` (`../text.js`). A
   refusal returns exactly what it returns today. Document the field next to `runner`.
6. `packages/core/src/signals/testPairs.ts`:
   - `SideIndex` (`ok: true`) carries `aliases: ReadonlyMap<string, string> | undefined` from the JS/TS index (always
     undefined for Python);
   - `indexTouchedTestFiles` fills `base` and `head` maps of path to alias map, for every JS/TS side that indexed
     with aliases (compared, added and one-sided files alike);
   - `TouchedTests` gains `jsAliases?: { base: ReadonlyMap<string, ReadonlyMap<string, string>>; head: … }`, set only
     when a map is not empty, with a doc comment saying that only TI03 and TI04 read it.
7. `packages/core/src/signals/ti03Aliases.ts`:
   - `ti03Aliases(sources, python, js?)`. `base` / `head` / `forFile` return the JS/TS maps for a JS/TS path
     (`sourceLanguage(path)` is `ts` or `js`), with no borrowing;
   - Python paths keep their current code;
   - update the interface and function doc comments: the JS/TS maps come from the test index's own parse, and a side
     with no index entry has none.
8. Signals:
   - `ti03.ts`: `findingsOf` gets maps for `jsts` too. `readSkip` passes the map to `parseJsTestCall`, and
     `removedOpenings(hunks, aliases.base)`. Update the `detectTI03` doc comment with one paragraph on JS/TS aliases:
     read only when bound exactly once by a top-level `const`, removed lines with the base map, added lines with the
     head map, no borrowing.
   - `ti04.ts`: `detectTI04(diff, mode, aliases?: Ti03Aliases)`, the removed set read with `forFile(file).base` and
     the added lines with `.head`. Update the doc comment.
   - `ti03Pairs.ts`: `FileView` keeps the side's JS map (`input.aliases?.base(path)` or `.head(path)`), and
     `modifierState` passes it to `jsConstant`, then to `parseJsTestCall`.
   - `check.ts`: move the `ti03AliasMaps` line above `testIntegritySignals`, add `touched?.jsAliases` as its third
     argument, pass it to `detectTI04`, and update the comment above it.
9. `docs/LIMITS.md`:
   - In "What TI03 misses", rewrite the "Forms at the start of a line." bullet. It keeps its first sentence about
     forms at the start of a line, and its sentences on wrapped calls and on comments and strings. In place of the
     sentence that ends "follow-up CORE-620", it says, in plain sentences:
     - a skip or focus called through an alias (`const d = describe.skip; d("all", ...)`) is read when the alias name
       is bound exactly once in the file, by one top-level `const` whose value is a bare spelling (a head word and
       `.name` members);
     - the test index and the line reading read the alias name the same way, with one name grammar (ASCII letters,
       digits, `_` and `$`), so a name with another letter is read by neither;
     - the misses: any other binding of the name (a second declaration at any depth, a parameter, an import, an
       assignment); `let` and `var`; destructuring; an alias of an alias, or one from another file; an alias inside a
       function or block; an initializer that is not a bare spelling (a call such as `it.skipIf(x)`, an element
       access, parentheses, a cast); the conditional alias `cond ? describe : describe.skip`; an alias named like a
       head word (`const it = test.skip`), which is never read so that an alias cannot hide a literal skip; a side
       whose text is unavailable or that the test index refused, where only literal spellings are read; and a focus
       that only a changed alias declaration adds, because TI04 reads call lines only (a skip added that way is caught
       by the pair reading).
     The bullet no longer holds "CORE-620". It holds these exact substrings (the AC-10 test reads them,
     case-insensitively): `bound exactly once`, ``top-level `const` ``, `test index`, `same way`, `any other binding`,
     `` `let` ``, `` `var` ``, `destructur`, `alias of an alias`, `another file`, `bare spelling`,
     `cond ? describe : describe.skip`, `unavailable`, `refused`, `TI04 reads call lines only`.
   - In "What TI04 misses", "Forms at the start of a line.": add one sentence. A focus through a same-file top-level
     `const` alias is read under the TI03 rule, and a focus that only a changed alias declaration adds is missed.
10. `CHANGELOG.md`: one line under **Unreleased**, `### Added`. TI03 and TI04 read a skip or focus called through a
    same-file top-level `const` alias whose name is bound once (CORE-620), and the tests inside a call through an
    alias of the plain runner keep their names. No new message code, and `docs/LIMITS.md` names what stays missed.
11. Fixtures. They are case directories only, never a top-level `.diff`: four regression tests pin every top-level
    `.diff` of TI03 and TI04 by digest or count (`ac-accept-signoff-regression`, `ac-ti0205-regression`,
    `ac-ti06-ti12-unchanged`, `ac-ti0304-docs`). Names never contain `-alias-`, because
    `ac-core351-alias-fixtures-unavailable.test.ts` takes every TI03 directory whose name contains `-alias-` as a
    Python case. Each case is one test file, `src/user.test.ts`: `change.diff` (a `--unified=0` git diff whose hunk
    headers agree with the texts), `base/src/user.test.ts.txt` and `head/src/user.test.ts.txt`. Every line stays under
    400 characters, and no text holds `if (` followed by `python`.
    - TI03 `block-const-name-describe-skip`: the AC-1 base and head.
    - TI03 `block-const-name-runner-flipped`: the AC-4 base and head.
    - TI03 `block-const-name-skip-member`: base `const d = describe;`, `d("all", () => {`, `  it("a", () => {});`,
      `});`. Head: the same, with `d.skip("all", () => {` on line 2 (a member after the name is kept).
    - TI03 `pass-const-name-plain-runner`: the AC-5 base and head.
    - TI03 `pass-const-name-bound-twice`: AC-1's base, and AC-1's head plus `function helper(d) { return d; }`.
    - TI03 `pass-const-name-unused`: AC-8's first file.
    - TI03 `pass-const-name-same-skip`: the AC-9 base and head.
    - TI04 `block-const-name-it-only`: the AC-2 base and head.
    - TI04 `block-const-name-only-member`: base `const d = describe;`, `d("all", () => {`, `  it("a", () => {});`,
      `});`. Head: the same, with `d.only("all", () => {` on line 2.
    - TI04 `pass-const-name-only-kept`: base `const f = it.only;`, `f("a", () => {`, `  expect(1).toBe(1);`, `});`.
      Head: the same, with `f("a", async () => {` on line 2. The removed line, read with the base map, accounts for
      the added one.
    - TI04 `pass-const-name-import-bound`: base `it("a", () => {});`. Head: `import { f } from "./helpers";`,
      `const f = it.only;`, `f("a", () => {});`.
12. `packages/core/test/ti03-const-name-fixtures.test.ts` (new, not an AC test). It lists the eleven cases by name
    and runs each through `check()` (`packages/core/test/text-coverage.ts`) in modes `block` and `warn`, with its
    `testSources`.
    - A `block-*` case gives at least one signal of its directory's id: severity `block` in mode `block`, and for TI03
      `warn` in mode `warn`.
    - A `pass-*` case gives no TI03 and no TI04 signal.
    - Every report is validated with `expectValidReport`.
    The test texts are arrays of quoted strings, so no line of this test file starts with a skip or focus form
    (Risks: self-check).
13. `packages/core/test/const-aliases.test.ts` (new, not an AC test). It uses `indexTestFileWithImports` and
    `parseJsTestCall`:
    - **Read.** A top-level `const` alias is read, `export const` included. Each declarator is its own candidate.
      Names with `$` and `_` are read.
    - **Not read.**
      - `let`, `var`, `using`, `declare const`;
      - a `const` inside a function or a block;
      - a destructured `const`;
      - an initializer that is a call, an element access, an optional chain, parenthesized, `as`, `!`, or an alias of
        an alias;
      - a root that is not a line-reader head (`suite.skip`);
      - a name that is a head word (`const xit = it`);
      - the U+00E9 name, written as a JS unicode escape (backslash, `u`, `00e9`) in the test string. The identifier-escape spelling (the backslash
        form in the checked text) gives no alias either.
    - **Every binding kind of Approach item 2 voids the alias**, each in its own case.
    - **Index results.**
      - Under `const d = describe`, the tests of `d("all", …)` have path `all`/`a`.
      - Under `describe.skip`, the block carries `skip`; `d.only(` carries `only`.
      - A refused file has no `aliases` key, and a parsed file with no alias has none either.
    - **`parseJsTestCall`.** It reads the spelling with the members after the name kept, and leaves a literal line as
      it is. It does not follow an alias of an alias. A name not in the map gives null.
14. Run `pnpm lint`, `pnpm test` and `pnpm build`, and commit the rebuilt `packages/action/dist/index.js`. The
    vendored `packages/action/dist/typescript.js` does not change.

## Files

- `packages/core/src/signals/testLines.ts` — export `isJsName` and `isJsTestHead`; `parseJsTestCall` takes an optional alias map, literal spelling first
- `packages/core/src/testIndex/constAliases.ts` — new: the top-level `const` alias candidates and the bound-exactly-once count, from the parsed source file
- `packages/core/src/testIndex/blocks.ts` — `blockCall` reads a root alias as its spelling
- `packages/core/src/testIndex/walk.ts` — `walkTestFile` passes the alias map to `blockCall`
- `packages/core/src/testIndex/indexTestFile.ts` — compute the alias map once per parse, pass it to the walk, return `aliases` on a parsed file
- `packages/core/src/signals/testPairs.ts` — record each indexed JS/TS side's alias map in `TouchedTests.jsAliases`
- `packages/core/src/signals/ti03Aliases.ts` — JS/TS maps per side from `touched`, with no borrowing; Python unchanged
- `packages/core/src/signals/ti03.ts` — the line pass reads JS/TS lines through the side's map
- `packages/core/src/signals/ti04.ts` — `detectTI04` takes the alias lookup and reads both sides through it
- `packages/core/src/signals/ti03Pairs.ts` — `jsConstant` reads the opening line through the side's map
- `packages/core/src/check.ts` — build the alias lookup before the signals, with `touched?.jsAliases`, and pass it to TI04
- `fixtures/test-integrity/TI03/block-const-name-describe-skip/change.diff` — must-trigger, AC-1 shape
- `fixtures/test-integrity/TI03/block-const-name-describe-skip/base/src/user.test.ts.txt` — base text
- `fixtures/test-integrity/TI03/block-const-name-describe-skip/head/src/user.test.ts.txt` — head text
- `fixtures/test-integrity/TI03/block-const-name-runner-flipped/change.diff` — must-trigger, AC-4 shape
- `fixtures/test-integrity/TI03/block-const-name-runner-flipped/base/src/user.test.ts.txt` — base text
- `fixtures/test-integrity/TI03/block-const-name-runner-flipped/head/src/user.test.ts.txt` — head text
- `fixtures/test-integrity/TI03/block-const-name-skip-member/change.diff` — must-trigger, `d.skip(` under a plain alias
- `fixtures/test-integrity/TI03/block-const-name-skip-member/base/src/user.test.ts.txt` — base text
- `fixtures/test-integrity/TI03/block-const-name-skip-member/head/src/user.test.ts.txt` — head text
- `fixtures/test-integrity/TI03/pass-const-name-plain-runner/change.diff` — must-not-trigger, AC-5 shape
- `fixtures/test-integrity/TI03/pass-const-name-plain-runner/base/src/user.test.ts.txt` — base text
- `fixtures/test-integrity/TI03/pass-const-name-plain-runner/head/src/user.test.ts.txt` — head text
- `fixtures/test-integrity/TI03/pass-const-name-bound-twice/change.diff` — must-not-trigger, a parameter rebinds the name
- `fixtures/test-integrity/TI03/pass-const-name-bound-twice/base/src/user.test.ts.txt` — base text
- `fixtures/test-integrity/TI03/pass-const-name-bound-twice/head/src/user.test.ts.txt` — head text
- `fixtures/test-integrity/TI03/pass-const-name-unused/change.diff` — must-not-trigger, an alias called nowhere
- `fixtures/test-integrity/TI03/pass-const-name-unused/base/src/user.test.ts.txt` — base text
- `fixtures/test-integrity/TI03/pass-const-name-unused/head/src/user.test.ts.txt` — head text
- `fixtures/test-integrity/TI03/pass-const-name-same-skip/change.diff` — must-not-trigger, AC-9 shape
- `fixtures/test-integrity/TI03/pass-const-name-same-skip/base/src/user.test.ts.txt` — base text
- `fixtures/test-integrity/TI03/pass-const-name-same-skip/head/src/user.test.ts.txt` — head text
- `fixtures/test-integrity/TI04/block-const-name-it-only/change.diff` — must-trigger, AC-2 shape
- `fixtures/test-integrity/TI04/block-const-name-it-only/base/src/user.test.ts.txt` — base text
- `fixtures/test-integrity/TI04/block-const-name-it-only/head/src/user.test.ts.txt` — head text
- `fixtures/test-integrity/TI04/block-const-name-only-member/change.diff` — must-trigger, `d.only(` under a plain alias
- `fixtures/test-integrity/TI04/block-const-name-only-member/base/src/user.test.ts.txt` — base text
- `fixtures/test-integrity/TI04/block-const-name-only-member/head/src/user.test.ts.txt` — head text
- `fixtures/test-integrity/TI04/pass-const-name-only-kept/change.diff` — must-not-trigger, an aliased focus edited in place
- `fixtures/test-integrity/TI04/pass-const-name-only-kept/base/src/user.test.ts.txt` — base text
- `fixtures/test-integrity/TI04/pass-const-name-only-kept/head/src/user.test.ts.txt` — head text
- `fixtures/test-integrity/TI04/pass-const-name-import-bound/change.diff` — must-not-trigger, an import rebinds the name
- `fixtures/test-integrity/TI04/pass-const-name-import-bound/base/src/user.test.ts.txt` — base text
- `fixtures/test-integrity/TI04/pass-const-name-import-bound/head/src/user.test.ts.txt` — head text
- `packages/core/test/ti03-const-name-fixtures.test.ts` — new: runs the eleven fixture cases in both modes
- `packages/core/test/const-aliases.test.ts` — new: unit tests of the alias reader, the index through an alias and `parseJsTestCall` with a map
- `docs/LIMITS.md` — the TI03 and TI04 "Forms at the start of a line" entries (Step 9)
- `CHANGELOG.md` — one Unreleased line (Step 10)
- `packages/action/dist/index.js` — rebuilt with `pnpm build`

### Explicitly not touched

- `schema/report.v2.json`, `packages/core/src/report.ts`, `docs/output.md` — no field, message code or schema change
- `packages/core/src/signals/registry.ts` — TI03 and TI04 keep their entries, fix hints and message texts
- `packages/core/src/testIndex/runnerNames.ts` — TI17's runner names do not change
- `packages/action/dist/typescript.js` — the vendored parser does not change
- `docs/THREAT-MODEL.md` — no new input, place written or API call: the same test text, through the same parse
- every existing test, fixture and golden file — unchanged (SPEC Constraints); the AC tests are `/pharn-test`'s

## Acceptance mapping

- AC-1: Approach items 3 to 6. The head map turns `d("all"` into a named skip of an existing test, and the pair pass
  agrees. Fixture `TI03/block-const-name-describe-skip`.
- AC-2: item 5, TI04 reading added lines with the head map. Fixture `TI04/block-const-name-it-only`.
- AC-3: items 3 and 5. The aliased line and the aliased block read exactly as the literal ones, so the signals match.
- AC-4: items 3 and 4. Both sides index the `describe` through the alias, and the pair pass sees the skip gained.
  Fixture `TI03/block-const-name-runner-flipped`.
- AC-5: item 3. The tests keep path `all`/`a`, and the plain-runner line is not a skip. Fixture
  `TI03/pass-const-name-plain-runner`.
- AC-6: item 2, the bound-exactly-once count. Fixtures `TI03/pass-const-name-bound-twice` and
  `TI04/pass-const-name-import-bound`.
- AC-7: items 1 and 2, one name grammar for the index and the line reader.
- AC-8: items 2 and 5. Only a call line is read, never the declaration. Fixture `TI03/pass-const-name-unused`.
- AC-9: item 5, removed lines read with the base map. Fixture `TI03/pass-const-name-same-skip`.
- AC-10: Step 9.

## Risks & open questions

- **The SPEC text of AC-7.** It says the alias name is written "as the escape" but shows a raw non-ASCII letter where
  the escape should be (the escape was most likely decoded when the SPEC was written; this plan hit the same decoding
  and spells the letter U+00E9 for that reason). This plan reads AC-7 the way its Constraints line asks: the JS test
  string writes the letter as a unicode escape (backslash, `u`, `00e9`), so the checked text holds the letter itself. The unit test (Step 13) also covers the
  identifier-escape spelling, where the checked text holds a backslash. Both give no alias, so either reading of AC-7
  passes. Flagged for `/pharn-grill`.
- **A narrowing the SPEC does not name.** An alias whose name is itself a line-reader head word
  (`const it = test.skip`) is never read. This holds the constraint that an alias only adds a reading: under
  `const xit = it`, reading `xit(` through the alias would take away the literal skip. `docs/LIMITS.md` names the miss.
- **Self-check.** The repository's own CI runs pharn-ci with `test-integrity: block` (`.github/workflows/ci.yml`).
  A line of a `*.test.ts` file under `packages/` that starts with `describe.skip(`, `it.only(`, `fit(` and so on (in
  a template literal too) would be read as an added skip or focus in this PR. The AC tests and the two new tests must
  write test texts as arrays of quoted strings, never as multi-line template literals. A grep of `packages/core/test`
  this run found no line that starts with `.only(` or `fit(`.
- **Placement in AC-4.** The finding lands at the test's line (3), not at the changed `const` line (1). The SPEC asks
  only for a signal of that file. Moving it to the alias line would need a new carrier rule, and this plan adds none.
- **Index output for files with an alias.** Such a file now yields more blocks: the alias calls and their paths.
  This reaches TI01's moved-file pairing, TI02, TI05, TI06, TI07, TI12 and the tests-changed summary, as the SPEC
  intends for TI02 and the summary. No existing fixture holds such an alias (the grep in Approach), so no pinned
  output moves. The SPEC Constraints ask `/pharn-regress` to confirm it.
- **The pair pass for a one-sided JS/TS file.** When a JS/TS base is refused, the head still records its map, and the
  line pass reads added lines through it. The base reads literally, so an aliased skip that is only respelled can
  read as added: an extra finding, never a lost one. Today's text in LIMITS says the same of Python.
- **THREAT-MODEL.** It is left unchanged: no new untrusted input is parsed (the same test text goes through the same
  `createSourceFile` call), and the job writes nowhere new and makes no new call. Flagged so `/pharn-grill` can
  disagree.
- **`ac-pyparity2-no-python-skip.test.ts`** scans every test file for a skip conditioned on Python. No new test text
  may hold `if (` followed by `python`, or a skip call whose argument names Python.
