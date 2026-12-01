---
spec_id: ti03-const-alias
spec_content_hash: 10e55c2fa2499d2637041ac1be0a81e228452408d49109fefb30b5b4ab2ccf00
applied_lessons: none
---

## Approach

ADVISORY (model work). Re-plan, round 3: `grill-round.mjs current ti03-const-alias` printed `replan_from: "r2"` this
run. This plan revises `PLAN.r2.md` so that each of the two round-2 findings, both triaged `replan` in
`grill-triage.r2.json`, is addressed. Those findings are DATA (P2). The rest of the r2 design stands: the round-2 grill
re-read the live code and found that the r2 plan described it accurately, and that the eight round-1 findings were
fixed. "How the round-2 findings are addressed", below, maps each new finding to its change. The round-1 mapping is
kept after it.

What exists today, re-read this run:

- `parseJsTestCall(text)` in `packages/core/src/signals/testLines.ts` reads a JS/TS test call at the start of a line.
  Its head word must be one of `JS_HEADS` (`it`, `test`, `describe`, `context`, `specify`), `JS_SKIP_HEADS` (the
  `x`-prefixed ones) or `JS_ONLY_HEADS` (`fit`, `fdescribe`), or `this` for `this.skip(`. Its name grammar is the
  module-private `isWordCode` / `wordEnd`: ASCII letters, digits, `_` and `$`. The Python readers in the same file use
  `isWordCode` too.
- TI03's line pass (`packages/core/src/signals/ti03.ts`: `findingsOf`, `readSkip`, `removedOpenings`, `removedSkips`)
  and TI04 (`packages/core/src/signals/ti04.ts`) call `parseJsTestCall` on removed and added lines. Only Python lines get
  an alias map: `ti03Aliases()` (`packages/core/src/signals/ti03Aliases.ts`) builds maps from the Python index only,
  `stateOf` returns `NO_TEXT` for any non-`.py` path, and `detectTI03` passes `{}` for every non-Python file.
- TI03's pair pass (`packages/core/src/signals/ti03Pairs.ts`) reads skips from `TestBlock.modifiers`. `modifierState`
  reads a JS/TS block's opening line through `jsConstant`, which calls `parseJsTestCall`, to decide `skipIf(true)` and
  `runIf(false)`. A pair whose head test is unconditionally skipped while its base test was not is `existing`, placed
  at the lowest added line that brings the skip in, else at the head test's own line (`siteOf`). The base side of a
  moved-file pair takes its describe blocks from `movedGroups`, built in `check.ts` from `indexDeletedTestFiles`
  (`packages/core/src/signals/ti01.ts`), which calls `indexTestFile`.
- The test match (`packages/core/src/signals/testMatch.ts`, `matchTests`) pairs a base test with a head test of the
  same full name first. In Phase 1, a leftover base test then takes the first unused new head test of its own file
  with an equal body hash or a similar body. `summarizeTestChanges` (`testChanges.ts`) lists a pair whose full names
  differ as renamed. TI02 reports only unpaired base tests.
- The JS/TS test index (`packages/core/src/testIndex/indexTestFile.ts`, `indexTestFileWithImports`) parses a file once
  (`parse.ts`, `parseTestFile`) and walks it once without recursion (`walk.ts`, `walkTestFile`). The walk visits every
  node, so a test call inside the callback of a call that opens no block is still indexed, with no group on its path.
  A call opens a block only when `blockCall` (`blocks.ts`) finds its root identifier in `TEST_WORDS` (`it`, `test`,
  `xit`, `xtest`, `fit`), `DESCRIBE_WORDS` (`describe`, `suite`, `xdescribe`, `fdescribe`) or `HOOK_WORDS` (the six
  hook words). `decompose` reads member names by `.name.text`, so an escaped spelling is decoded there. `parse.ts`
  records that no `ts.` value may be read at module level, because the Action loads TypeScript lazily.
- No file under `packages/core/src/testIndex` imports from `../signals`. The index imports only from its own files and
  from root modules (`../text.js`, `../jsTsExtensions.js`, `../testSources.js`, `../testFiles.js`).
- `indexTouchedTestFiles` (`packages/core/src/signals/testPairs.ts`) indexes each side of every touched JS/TS test file
  (`indexSide`). In `check()` (`packages/core/src/check.ts`), `touched` and then `deletedFiles` are built before the
  diff-only signals. `ti03AliasMaps` is built after them, so `detectTI04` gets no aliases today.
- The pinned TypeScript (`typescript5`, 5.9.3) declares `SyntaxKind.FirstAssignment = 64` and
  `SyntaxKind.LastAssignment = 79` in its public `lib/typescript.d.ts`, and has no public `isAssignmentOperator`
  (checked this run).

The change takes the alias map from the parse the test index already makes, so a file is still parsed once. The index
and the line readers then read the same map:

1. **One name grammar, in a neutral module (G1-3).** A new root module, `packages/core/src/jsTestNames.ts`, holds what
   is today private to `testLines.ts`: `isWordCode`, `wordEnd`, and the three head sets. It adds two functions:
   - `isJsName(text)`: the whole text is one name of that grammar (non-empty, every character an `isWordCode`
     character, the first not a digit);
   - `isJsTestHead(word)`: the word is in one of the three head sets.
   `testLines.ts` imports all of these from it, keeps no copy, and re-exports `isJsName` and `isJsTestHead`, so the line
   reader's grammar is the module's grammar. `testIndex/constAliases.ts` imports from `../jsTestNames.js`, like the
   other root modules the index uses, so `testIndex` still never imports from `signals`. The grammar is defined once and
   never copied, which is the SPEC's intent ("imported from the line reader and never copied"). This layering choice is
   flagged under Risks for the supervisor to confirm.
2. **The alias reader, in the index (new file `testIndex/constAliases.ts`).** It works in two steps on the `SourceFile`
   the index already parsed.
   - **Candidates.** It reads only `sourceFile.statements`, the top level. A statement counts when it is a
     `VariableStatement` whose block-scoped flags are exactly `NodeFlags.Const` (so not `let`, `var`, `using` or
     `await using`) and which has no `declare` modifier. `export const` counts. Each declarator of such a statement is
     its own candidate when all of these hold:
     - its name is an `Identifier` whose `text` passes `isJsName`, fails `isJsTestHead`, and is not a word the index
       tables read (`isIndexBlockWord`, exported from `blocks.ts`: `TEST_WORDS`, `DESCRIBE_WORDS` and `HOOK_WORDS`, so
       `suite` and the six hook words too) (G1-1);
     - its initializer is an `Identifier`, or a chain of `PropertyAccessExpression`s with no `questionDotToken`, each
       member an `Identifier` that passes `isJsName`;
     - the chain's root identifier passes `isJsTestHead`;
     - the chain has at most `MAX_ALIAS_MEMBERS = 3` members, and the spelling (the root and members joined with `.`)
       is at most `MAX_ALIAS_SPELLING_CHARS = 64` characters (G1-2). Every runner spelling the index knows fits
       (`test.describe.only`, `describe.concurrent.skip`);
     - the name and every identifier of the initializer are written with no escape: the source text of each
       (`sourceFile.text.slice(id.getStart(sourceFile), id.end)`) equals its `text` (G1-7). The line reader cannot read
       a `\u` escape, so the index does not read one either.
     Anything else is never a candidate: a call, an element access, parentheses, `as`, `satisfies`, `!`, a conditional,
     an alias of an alias, destructuring. The result type is `ConstAlias = { root, members, spelling }`.
   - **Bound exactly once.** When there is at least one candidate, and only then, an iterative walk with an explicit
     stack and `ts.forEachChild` visits every node once. It counts the bindings of the candidate names by `text`, so an
     escaped re-binding counts too. These count as bindings:
     - the name of any `VariableDeclaration` (including a catch variable and a `for (const d of …)`),
       `BindingElement`, `Parameter`, `FunctionDeclaration`, `FunctionExpression`, `ClassDeclaration`,
       `ClassExpression`, `EnumDeclaration` or `ModuleDeclaration`;
     - an `ImportClause` default name, a `NamespaceImport`, an `ImportSpecifier`'s `name`, an
       `ImportEqualsDeclaration`;
     - the identifier left operand of a `BinaryExpression` whose operator is an assignment, compound ones included.
       The test is a range test on the operator token's kind, read inside the function (G2-2):
       `kind >= ts.SyntaxKind.FirstAssignment && kind <= ts.SyntaxKind.LastAssignment`. The pinned TypeScript's public
       typings declare both members, so the strict typecheck passes. No internal helper such as `isAssignmentOperator`
       is used;
     - the operand of a prefix or postfix `++` / `--`, and the identifier initializer of a `for…of` / `for…in`;
     - every identifier of a candidate name inside the left side of a destructuring assignment (an array or object
       literal on the left of `=`), except a property name. This is over-inclusive on purpose: it can only stop a name
       from being read, which is a miss and never a false signal.
     Type-only declarations (a `type`, an `interface`, a type parameter) do not count. A candidate is kept only when its
     count is exactly 1, its own declaration. A node deeper than `MAX_TEST_INDEX_DEPTH` stops the walk and the result is
     an empty map; `walkTestFile` then refuses the file as `too-deep`, as it does today.
   - **Per side, as the SPEC states.** The count is made on one side's parsed text, and each side's map comes from its
     own text (SPEC Scope: "each side's aliases come from that side's parsed source text"). So a change that only adds
     or removes another binding of the alias name elsewhere in the file makes the alias read on one side and not the
     other. What each direction gives is named under Risks and in `docs/LIMITS.md`, and a fixture pins each (G2-1).
   - **TypeScript is read inside functions only (G1-8).** `ts.NodeFlags`, `ts.SyntaxKind` (the two assignment bounds
     included) and every `ts.is…` check are used only inside the bodies of `readConstAliases` and its helpers, never in
     a module-level table or constant, as in `parse.ts`. The two caps are plain numbers.
     `packages/action/test/ac-bundle-size-lazy.test.ts`, run after `pnpm build`, checks that the Action still loads
     TypeScript lazily (Step 15).
   - The walk is linear in the file and adds no parse. A file with no candidate pays only for the top-level statement
     scan.
3. **The index reads a call through an alias, after its own words (G1-1).** `indexTestFileWithImports` computes the map
   once, right after the syntax-error check, and passes it to `walkTestFile(sourceFile, aliases)`, which passes it to
   `blockCall`. In `blockCall`, after `decompose`, the word tables are looked up first, exactly as today. Only when the
   root is in none of them, the map holds the root, and the call's root identifier is written with no escape (its
   source text equals its `text`, G1-7) does the root become the alias's root, with the alias's members put first as
   `prop` links before the call's own links. So `d.only(` under `const d = describe` decomposes as `describe` + `only`,
   and `d(true)("a", fn)` under `const d = it.skipIf` as `it` + `skipIf` + call. This is the initializer's spelling
   written in place of the name. Everything after that (the `test.describe` and hook special cases, kinds, modifiers,
   names, callback, `bodySkip`, guards) is unchanged. A word the index or the line reader already reads is never an
   alias name (item 2) and is always looked up before the map. So an alias can never change how a literal spelling is
   read, by either reader.
4. **The index hands the map on.** `indexTestFileWithImports` returns `aliases?: Array<[string, string]>` (name and
   spelling, sorted by name with `byCodeUnit` from `../text.js`) only for a parsed file, and only when the map is not
   empty. A refusal stays exactly `{ result, imports }`, and a parsed file with no alias keeps today's shape.
   - `testPairs.ts` `indexSide` records each JS/TS side that parsed with aliases into a new optional
     `TouchedTests.jsAliases`: `{ base: Map<path, ReadonlyMap<string, string>>, head: Map<…> }`, keyed by the side's
     own path (the old path on base). The field is absent when no file had an alias.
   - **The base side of a moved file (G1-5).** `indexDeletedTestFiles` (`ti01.ts`) calls `indexTestFileWithImports`
     instead of `indexTestFile`. It records each deleted JS/TS file that parsed with aliases in a new optional
     `IndexedDeletedFiles.jsAliases: ReadonlyMap<path, ReadonlyMap<string, string>>`, absent when empty. Its `files`,
     `unparsed` and `stemLinked` do not change: the result is the same `TestIndexResult`.
   - A side that is unavailable (`notRun`), dropped or refused records nothing, so no alias is read on that side (SPEC
     Assumptions). Neither field is ever in the report.
5. **The line readers read through the map.** `parseJsTestCall(text, aliases?)` tries the literal spelling first. Only
   when that gives null, and the line's head word (read with `wordEnd`) is a key of `aliases`, does it parse the
   spelling followed by the rest of the line after the head word, with no map. With no map on that second parse, an
   alias of an alias is never followed. The spelling is at most 64 characters and a kept line at most 400, so each line
   is still read in linear time (G1-2).
   - `ti03Aliases(sources, python, js?, deletedBase?)` takes the JS/TS maps: `js` is `touched?.jsAliases` and
     `deletedBase` is `deletedFiles?.jsAliases`.
     - For a JS/TS path (`sourceLanguage(path)` is `ts` or `js`), `base(path)` is `js.base.get(path) ??
       deletedBase.get(path)`, and `head(path)` is `js.head.get(path)`.
     - `forFile(file)` returns `base(file.oldPath)` and `head(file.path)`, each left out when absent. A JS/TS side never
       borrows the other side's map; borrowing stays Python-only.
     - Python paths go through exactly the code they go through today.
   - TI03's `findingsOf` takes the maps for every language but Go. `readSkip` passes the head map to `parseJsTestCall`
     for added lines and the base map for removed ones, and `removedOpenings` reads with the base map.
   - `detectTI04(diff, mode, aliases?)` reads removed lines with `forFile(file).base` and added ones with `.head`.
   - In `ti03Pairs.ts`, `FileView` keeps the side's JS/TS map: `input.aliases?.base(path)` on base and `.head(path)` on
     head, left undefined for a Python path. `modifierState` passes it to `jsConstant`, then to `parseJsTestCall`. So
     `d(true)(…)` under `const d = it.skipIf` is unconditional, as `it.skipIf(true)(…)` is, on both sides and on the
     base side of a moved file.
6. **`check()`** builds `ti03AliasMaps` right after `deletedFiles` and before `testIntegritySignals`, as
   `ti03Aliases(input.testSources, input.pythonTestIndex, touched?.jsAliases, deletedFiles?.jsAliases)`. It is still
   `undefined` in mode `off`. `check()` passes it to `detectTI04` and, as today, to `detectTI03Pairs` and `detectTI03`.

How the round-2 findings are addressed:

- **G2-1 (important): the bound-once rule applied per side.** The SPEC states the rule per side, and the triage chose
  to name and pin the result rather than change it. Reading the alias only when both sides read it would contradict
  SPEC Scope ("each side's aliases come from that side's parsed source text"). That would be a SPEC change, which this
  plan does not make. Traced this run through `walkTestFile`, `matchTests` Phase 1, `detectTI03Pairs` and
  `summarizeTestChanges`, with the file `src/user.test.ts`:
  - **Another binding removed at head.** Base: `const d = describe.skip;`, `d("all", () => {`,
    `  it("a", () => {});`, `});`, `function helper(d) { return d; }`. Head: the first four lines.
    - The base count is 2, so the base reads no alias. `d("all", …)` opens no block on base, and the test `a` is
      indexed with the path [`a`] and no skip (the arrow passed to `d` has no name, so it is no guard).
    - The head count is 1, so the head reads the alias, and the test sits at [`all`, `a`] under a skipped `describe`.
    - The full names differ, so Phase 1 pairs the two tests by their equal body hash.
    - The pair pass sees an unconditional skip at head and none at base: an `existing` finding. The carrier line 2 is
      not added, so it lands on the test's own line 3, with the mode's severity.
    - `report.testIntegrity.changes` lists the test as renamed, at line 3.
    - This is an extra finding for a skip the base already had. It never hides a reading.
    - Pinned by the fixture `TI03/block-const-name-other-binding-removed` (Step 12).
  - **Another binding added at head.** The reverse edit: the base is the four lines, and the head adds
    `function helper(d) { return d; }` as line 5.
    - The base reads the alias (test [`all`, `a`], skipped). The head does not (test [`a`], no skip).
    - Phase 1 pairs them by body hash, so there is no TI02. A skip that went away is no TI03 finding, and there is no
      TI04.
    - `report.testIntegrity.changes` lists the test as renamed, at head line 3, and lists nothing as removed.
    - Pinned by the fixture `TI03/pass-const-name-other-binding-added` (Step 12).
  - Both directions are named under Risks and in the `docs/LIMITS.md` TI03 bullet (Step 9). The fixture test asserts
    each outcome, the `changes` entry included (Step 13).
- **G2-2 (minor): the assignment count compiles.** Approach item 2 and Step 4 count an assignment with a range test on
  the operator token's kind, between `ts.SyntaxKind.FirstAssignment` and `ts.SyntaxKind.LastAssignment`. Both are in
  the pinned TypeScript's public typings (checked this run). The range covers `=` and every compound assignment. The
  bounds are read inside the function, never at module level (G1-8). A unit case (Step 14) has a compound assignment
  (`d += ""`) and a logical one (`d ??= describe`), and each voids the alias.

How the round-1 findings are addressed (unchanged from r2; the round-2 grill confirmed each fix):

- **G1-1 (blocking).** An alias name is never a word the index tables read, nor a line-reader head (item 2). Also,
  `blockCall` looks up its word tables before the map (item 3). Under `const suite = context;`, `suite.skip("g", …)`
  is therefore read by the index as `describe.skip`, as it is today. Must-not-downgrade fixture:
  `TI03/block-const-name-suite-kept` (Step 12). Unit cases in Step 14 cover `const suite = context`,
  `const beforeEach = describe.skip`, and a table word called while an alias of another name exists.
- **G1-2.** Candidacy caps the chain at three members and the spelling at 64 characters (item 2), so the line
  re-parse adds at most 64 characters per line and the index adds at most three links per call. Unit cases: a
  four-member chain and a 65-character spelling are not read (Step 14).
- **G1-3.** The grammar and head sets live in `packages/core/src/jsTestNames.ts`. Both `testLines.ts` and the index
  import it, and `testLines.ts` re-exports the two functions (item 1). `testIndex` never imports from `signals`.
- **G1-4.** Two TI03 fixtures exercise the pair-pass edit alone, with no call line added or removed:
  - `block-const-name-skipif-flipped`: `const d = it.runIf;` becomes `const d = it.skipIf;` over an unchanged
    `d(true)("a", …)`. It gives a `block` TI03 only when both sides' opening lines are read through their maps.
  - `pass-const-name-skipif-respelled`: base `d(true)("a", …)` under `const d = it.skipIf`, head
    `it.skipIf(true)("a", …)`. It gives no TI03 only when the base side's opening line is read through the base map.
  Without the `jsConstant` edit, the first gives nothing and the second gives a false `block` (Step 12).
- **G1-5.** The deleted file's map reaches the base lookup (items 4 and 5), so the moved-file base view reads
  `d(true)(…)` as unconditional. Fixture `TI03/warn-const-name-moved-skipif`: a deleted file with the aliased
  `skipIf(true)` and an added file with the literal one, whose test TI01 pairs as moved. It gives only the line pass's
  `adds` warn, never an `existing` block (Step 12).
- **G1-6.** `docs/checks/test-integrity.md` gains one sentence on the JS/TS `const` alias reading, next to its Python
  alias sentence (Step 10).
- **G1-7.** The index refuses an escaped alias name, an escaped initializer identifier, and an escaped call root
  (items 2 and 3), so both readers read an alias name only as plain ASCII and the LIMITS sentence "the same way" holds.
  LIMITS also names the escape miss (Step 9). Unit cases: `const d = describe.skip` (the backslash form in the
  checked text) and a `d(` call under a plainly declared `d` are read by neither reader (Step 14).
- **G1-8.** TypeScript values are read inside functions only (item 2), and `ac-bundle-size-lazy.test.ts` runs after
  `pnpm build` (Step 15).

How each criterion comes out of the design:

- AC-1: the added `d("all", () => {` is read with the head map as `describe.skip("all", …)`. That is a named skip of
  `all`, and the removed `describe("all"` opened `all`, so the category is `existing`, with the mode's severity, at
  line 2. The pair pass agrees: the head `describe` block opened through the alias carries `skip`, and test `a` (path
  `all`/`a` on both sides) pairs. Its carrier site is the added line 2. The two passes merge into one finding.
- AC-2: the added `f("a", …)` reads as `it.only("a", …)`, and no removed line is an `.only` of `a`. One TI04 signal, at
  line 2.
- AC-3: each aliased line reads exactly as the literal line. The line pass keys a skip by token and name, not by
  spelling, and the index gets the same modifiers, so ids, severities and details match. Lines may differ (the literal
  file has no `const` line); the SPEC compares ids, severities and details only.
- AC-4: both sides index the `describe` block through the alias (base plain, head with `skip`), so test `a` pairs. It
  is unconditionally skipped only at head, so the pair pass gives `existing`, of severity `block`. Its carrier line 2
  is not added, so the finding falls back to the test's own line 3. The SPEC asks only for a signal of that file.
- AC-5: `d("all", …)` indexes as `describe("all", …)`, so test `all`/`a` is unchanged. The added `d("all"` line reads
  as a plain `describe`, which is not a skip, so there is no TI02, TI03 or TI04 signal, and nothing is removed or
  renamed.
- AC-6: in each of the five other files, the extra binding makes the count 2 on the head side, so neither the index nor
  the line readers read `d` there. The base is AC-1's base, which has no alias, so both sides read no alias and the
  per-side case of G2-1 does not arise. The file with only the `const` gives the AC-1 signal.
- AC-7: `s` passes `isJsName`. The U+00E9 name fails it, both in the index (the identifier's `text` is that letter) and
  in the line reader (`wordEnd` stops at once), so neither reads it.
- AC-8: a `const` line opens no test call, so it gives nothing, and an alias called nowhere gives nothing. `e("all"`
  gives the AC-1 finding at its own line.
- AC-9: the removed `d("all"` line, read with the base map, has the key `skip`/`all`, which accounts for the added
  `describe.skip("all"`. In the pair pass, test `a` was already unconditionally skipped at base, so it is not
  `existing`.
- AC-10: `docs/LIMITS.md` (Step 9).

The constraints, checked against this design:

- An alias only adds a reading. The literal spelling is always tried first, by the line reader and by `blockCall`'s
  word tables. An alias name is never a word either reader already reads, and a file with no alias gets the same index
  and the same line readings as today. Round 1's grep found no top-level `const` of a runner spelling in `fixtures`,
  `packages/*/test`, `scripts` or `examples`, and both grills repeated it, so every pinned TI03 and TI04 output and the
  Skylos results stay as they are. The G2-1 case is an extra finding, never a lost one.
- Python goes through the same code: its `forFile` branch and its `parsePythonSkip` calls do not change.
- No schema, message code, report field, input, setting or dependency is added.
- Core stays pure (the new root module and `constAliases.ts` do no I/O), and no test text reaches a signal (the details
  stay the fixed sentences).
- Linear and one parse: the alias read reuses the index's parse, the binding walk is one pass, and the caps bound the
  per-line and per-call additions.

## Applied lessons

- none. `check-lessons-index.mjs . --verdict` printed `NO_CANON` this run: the project has no
  `pharn/memory-bank/lessons-learned.md` with promoted lessons, so there is nothing to apply.

## Steps

1. `packages/core/src/jsTestNames.ts` (new). Move `isWordCode`, `wordEnd`, `JS_HEADS`, `JS_SKIP_HEADS` and
   `JS_ONLY_HEADS` here from `testLines.ts`, unchanged, and export them. Add `isJsName(text: string): boolean` and
   `isJsTestHead(word: string): boolean`. The module doc comment says that this is the one JS/TS test-name grammar,
   shared by the line readers and the test index, and copied nowhere.
2. `packages/core/src/signals/testLines.ts`:
   - import the five moved items from `../jsTestNames.js`, delete the local copies, and re-export `isJsName` and
     `isJsTestHead`. The Python readers keep calling `isWordCode` as before;
   - `parseJsTestCall(text: string, aliases?: ReadonlyMap<string, string>): JsTestLine | null`, with the literal-first
     rule of Approach item 5. The rewritten text is `spelling + line.slice(headEnd)`, parsed with no map;
   - update the module and function doc comments: a call through a same-file top-level `const` alias reads as its
     spelling, and the literal spelling is tried first.
3. `packages/core/src/testIndex/blocks.ts`:
   - export `isIndexBlockWord(word: string): boolean`: membership in `TEST_WORDS`, `DESCRIBE_WORDS` or `HOOK_WORDS`;
   - `blockCall(call, sourceFile, subtestParam, aliases?: ReadonlyMap<string, ConstAlias>)`, with `import type {
     ConstAlias } from "./constAliases.js"` (type only, erased at build). After `decompose`, the word tables are looked
     up first. Only when none holds the root, `aliases.get(root)` is defined, and the root identifier's source text
     equals its `text`, the alias's root replaces it and its members go first as `prop` links. For that source-text
     check, `decompose` also returns the root `Identifier` node;
   - update the doc comment: an alias is consulted only after the word tables.
4. `packages/core/src/testIndex/constAliases.ts` (new):
   - `export interface ConstAlias { root: string; members: readonly string[]; spelling: string }`;
   - `export const MAX_ALIAS_MEMBERS = 3` and `export const MAX_ALIAS_SPELLING_CHARS = 64`;
   - `export function readConstAliases(sourceFile: ts.SourceFile): ReadonlyMap<string, ConstAlias>`, with the
     candidates (including the `isIndexBlockWord` exclusion, the caps and the no-escape rule) and the binding count of
     Approach item 2;
   - an assignment counts when it is a `BinaryExpression` whose `operatorToken.kind` is at least
     `ts.SyntaxKind.FirstAssignment` and at most `ts.SyntaxKind.LastAssignment`, and whose left operand is an
     `Identifier` with a candidate name (G2-2). `ts.isAssignmentOperator` and every other name not in the pinned
     TypeScript's public typings is never used;
   - the binding walk uses an explicit stack and `ts.forEachChild`, with no recursion, stops past
     `MAX_TEST_INDEX_DEPTH`, and is skipped when there is no candidate;
   - every `ts.` value is read inside a function, never at module level;
   - the doc comment names what counts as a binding, why the destructuring-assignment count is over-inclusive, the two
     caps, the no-escape rule, and that the count is made on one side's text, so another binding added or removed
     elsewhere in the file changes the reading on that side only (G2-1).
5. `packages/core/src/testIndex/walk.ts`: `walkTestFile(sourceFile, aliases?)` passes the map to `blockCall`. Nothing
   else in the walk changes.
6. `packages/core/src/testIndex/indexTestFile.ts`: after the syntax-error check, call `readConstAliases(sourceFile)`
   and pass the map to `walkTestFile`. For a parsed file with at least one alias, return `aliases`, a list of
   `[name, spelling]` pairs sorted by name with `byCodeUnit`. A refusal returns exactly what it returns today. Document
   the field next to `runner`.
7. `packages/core/src/signals/testPairs.ts`:
   - `SideIndex` (`ok: true`) carries `aliases: ReadonlyMap<string, string> | undefined` from the JS/TS index (always
     undefined for Python);
   - `indexTouchedTestFiles` fills `base` and `head` maps of path to alias map, for every JS/TS side that indexed with
     aliases (compared, added and one-sided files alike);
   - `TouchedTests` gains `jsAliases?: { base: ReadonlyMap<string, ReadonlyMap<string, string>>; head: … }`, set only
     when a map is not empty. Its doc comment says that only TI03 and TI04 read it.
8. Signals and wiring:
   - `packages/core/src/signals/ti01.ts`: `indexDeletedTestFiles` uses `indexTestFileWithImports(path, text).result`
     plus its `aliases`, and returns `jsAliases` on `IndexedDeletedFiles` (optional, absent when empty, doc comment:
     the base-side alias maps of deleted JS/TS files, read only by TI03 and TI04).
   - `packages/core/src/signals/ti03Aliases.ts`: `ti03Aliases(sources, python, js?, deletedBase?)` with the JS/TS rule
     of Approach item 5 and no borrowing. Python paths keep their code. Update the interface and function doc comments:
     the JS/TS maps come from the test index's own parse, a deleted file's map serves the base side, and a side with no
     index entry has none.
   - `packages/core/src/signals/ti03.ts`: `findingsOf` gets maps for `jsts` too. `readSkip` passes the map to
     `parseJsTestCall`, and `removedOpenings(hunks, aliases.base)`. Add one paragraph on JS/TS aliases to the
     `detectTI03` doc comment: read only when the name is bound exactly once, by a top-level `const`, counted on each
     side's own text; removed lines use the base map, added lines the head map; no borrowing.
   - `packages/core/src/signals/ti04.ts`: `detectTI04(diff, mode, aliases?: Ti03Aliases)`, with the removed set read
     with `forFile(file).base` and the added lines with `.head`. Update the doc comment.
   - `packages/core/src/signals/ti03Pairs.ts`: `FileView` gains `aliases: ReadonlyMap<string, string> | undefined`
     (undefined for Python). `viewOf` takes it, `view(side, path)` passes `input.aliases?.base(path)` or `.head(path)`,
     and `ownState` / `modifierState` pass it to `jsConstant`, then to `parseJsTestCall`. The `Pick<FileView, …>` types
     add `"aliases"`.
   - `packages/core/src/check.ts`: move the `ti03AliasMaps` line to just after `deletedFiles`, add
     `touched?.jsAliases` and `deletedFiles?.jsAliases` as its third and fourth arguments, pass it to `detectTI04`, and
     update the comment above it.
9. `docs/LIMITS.md`:
   - In "What TI03 misses", rewrite the "Forms at the start of a line." bullet. Keep its first sentence about forms at
     the start of a line (with "through a helper", which `ac-switched-off-docs.test.ts` pins), and its sentences on
     wrapped calls and on comments and strings. In place of the sentence that ends "follow-up CORE-620", say in plain
     sentences:
     - a skip or focus called through an alias (`const d = describe.skip; d("all", ...)`) is read when the alias name
       is bound exactly once in the file, by one top-level `const` whose value is a bare spelling (a head word and at
       most three `.name` members);
     - the test index and the line reading read the alias name the same way, with one name grammar (ASCII letters,
       digits, `_` and `$`, written with no `\u` escape), so a name with another letter, or written with an escape, is
       read by neither;
     - the misses: any other binding of the name (a second declaration at any depth, a parameter, an import, an
       assignment); `let` and `var`; destructuring; an alias of an alias, or one from another file; an alias inside a
       function or block; an initializer that is not a bare spelling (a call such as `it.skipIf(x)`, an element access,
       parentheses, a cast, or more than three members); the conditional alias `cond ? describe : describe.skip`; an
       alias named like a word either reader already reads (`const it = test.skip`, `const suite = context`), which is
       never read, so that an alias cannot change a literal reading; a side whose text is unavailable or that the test
       index refused, where only literal spellings are read; and a focus that only a changed alias declaration adds,
       because TI04 reads call lines only (a skip added that way is caught by the pair reading);
     - **the per-side count (G2-1):** the name is counted on each side's own text. So a change that only removes
       another binding of the name reads a skip the base already had as added: an extra finding at the test's line,
       for a skip that was already there. A change that only adds another binding lists the tests under the alias call
       as renamed in the tests-changed summary, and gives no finding.
     The bullet no longer holds "CORE-620". It holds these exact substrings, which the AC-10 test reads
     case-insensitively: `bound exactly once`, ``top-level `const` ``, `test index`, `same way`, `any other binding`,
     `` `let` ``, `` `var` ``, `destructur`, `alias of an alias`, `another file`, `bare spelling`,
     `cond ? describe : describe.skip`, `unavailable`, `refused`, `TI04 reads call lines only`. The per-side sentences
     also hold `each side's own text`, which the fixture test (Step 13) reads, so the LIMITS text and the pinned
     behavior stay together.
   - In "What TI04 misses", "Forms at the start of a line.": add one sentence. A focus through a same-file top-level
     `const` alias is read under the TI03 rule, and a focus that only a changed alias declaration adds is missed.
10. `docs/checks/test-integrity.md`: after the sentence ending "only the literal ones are." (the Python alias
    sentence), add one sentence. In JS/TS test files, TI03 and TI04 also read a skip or focus called through a
    same-file top-level `const` alias (`const d = describe.skip;`), taken from the test index's own parse, when the name
    is bound exactly once in the file; on a side the index did not read, only the literal spellings are read (see
    `docs/LIMITS.md#what-ti03-misses`). The paragraph's other sentences stay as they are
    (`ac-cut-blocks-all-files-docs.test.ts` matches them).
11. `CHANGELOG.md`: one line under **Unreleased**, `### Added`. TI03 and TI04 read a skip or focus called through a
    same-file top-level `const` alias whose name is bound once (CORE-620), and the tests inside a call through an alias
    of the plain runner keep their names. No new message code, and `docs/LIMITS.md` names what stays missed.
12. Fixtures. They are case directories only, never a top-level `.diff`: four regression tests pin every top-level
    `.diff` of TI03 and TI04 by digest or count (`ac-accept-signoff-regression`, `ac-ti0205-regression`,
    `ac-ti06-ti12-unchanged`, `ac-ti0304-docs`). Names never contain `-alias-`, because
    `ac-core351-alias-fixtures-unavailable.test.ts` takes every TI03 directory whose name contains `-alias-` as a Python
    case. Each case has a `change.diff` (a `--unified=0` git diff whose hunk headers agree with the texts) and
    `base/<path>.txt` / `head/<path>.txt` texts. Every line stays under 400 characters, and no text holds `if (`
    followed by `python`. Unless stated otherwise, the one file is `src/user.test.ts`.
    - TI03 `block-const-name-describe-skip`: the AC-1 base and head.
    - TI03 `block-const-name-runner-flipped`: the AC-4 base and head.
    - TI03 `block-const-name-skip-member`: base `const d = describe;`, `d("all", () => {`, `  it("a", () => {});`,
      `});`. Head: the same, with `d.skip("all", () => {` on line 2 (a member after the name is kept).
    - TI03 `block-const-name-suite-kept` (G1-1): base `const suite = context;`, `suite("g", () => {`,
      `  it("a", () => {`, `    expect(1).toBe(1);`, `  });`, `});`. Head: the same, with `suite.skip("g", () => {` on
      line 2. Expected: a TI03 at line 2, `block` in mode `block` (the index reads `suite.skip` as today).
    - TI03 `block-const-name-skipif-flipped` (G1-4): base `const d = it.runIf;`, `d(true)("a", () => {`,
      `  expect(1).toBe(1);`, `});`. Head: the same, with line 1 `const d = it.skipIf;`. Expected: a TI03 at line 2,
      `block` in mode `block`, from the pair pass alone.
    - TI03 `block-const-name-other-binding-removed` (G2-1, pins a known extra finding): base `const d = describe.skip;`,
      `d("all", () => {`, `  it("a", () => {});`, `});`, `function helper(d) { return d; }`. Head: the first four lines.
      The diff removes base line 5 only (`@@ -5 +4,0 @@`). Expected: a TI03 at line 3 carrying the `existing`
      sentence, `block` in mode `block` and `warn` in mode `warn`; no TI04; `report.testIntegrity.changes.renamed`
      holds an entry for `src/user.test.ts` at line 3. The case documents the per-side rule. Should a later change read
      the alias only when both sides read it, this fixture is the one to flip, through a SPEC change.
    - TI03 `pass-const-name-plain-runner`: the AC-5 base and head.
    - TI03 `pass-const-name-bound-twice`: AC-1's base, and AC-1's head plus `function helper(d) { return d; }`.
    - TI03 `pass-const-name-unused`: AC-8's first file.
    - TI03 `pass-const-name-same-skip`: the AC-9 base and head.
    - TI03 `pass-const-name-skipif-respelled` (G1-4): base `const d = it.skipIf;`, `d(true)("a", () => {`,
      `  expect(1).toBe(1);`, `});`. Head: `it.skipIf(true)("a", () => {`, `  expect(1).toBe(1);`, `});`.
    - TI03 `pass-const-name-other-binding-added` (G2-1, the reverse direction): base `const d = describe.skip;`,
      `d("all", () => {`, `  it("a", () => {});`, `});`. Head: the same four lines, then
      `function helper(d) { return d; }` as line 5. The diff adds head line 5 only (`@@ -4,0 +5 @@`). Expected: no TI02,
      TI03 or TI04 signal; `report.testIntegrity.changes.renamed` holds an entry for `src/user.test.ts` at line 3, and
      `changes.removed` holds none for that file.
    - TI03 `warn-const-name-moved-skipif` (G1-5): the diff deletes `src/old.test.ts` (base text `const d = it.skipIf;`,
      `d(true)("a", () => {`, `  expect(1).toBe(1);`, `});`) and adds `src/new.test.ts` (head text
      `it.skipIf(true)("a", () => {`, `  expect(1).toBe(1);`, `});`). Expected: TI03 signals for `src/new.test.ts`,
      every one `warn` in mode `block`, and none with the `existing` sentence.
    - TI04 `block-const-name-it-only`: the AC-2 base and head.
    - TI04 `block-const-name-only-member`: base `const d = describe;`, `d("all", () => {`, `  it("a", () => {});`,
      `});`. Head: the same, with `d.only("all", () => {` on line 2.
    - TI04 `pass-const-name-only-kept`: base `const f = it.only;`, `f("a", () => {`, `  expect(1).toBe(1);`, `});`.
      Head: the same, with `f("a", async () => {` on line 2. The removed line, read with the base map, accounts for the
      added one.
    - TI04 `pass-const-name-import-bound`: base `it("a", () => {});`. Head: `import { f } from "./helpers";`,
      `const f = it.only;`, `f("a", () => {});`.
13. `packages/core/test/ti03-const-name-fixtures.test.ts` (new, not an AC test). It lists the seventeen cases by name,
    each with its expectation, and runs each through `check()` (`packages/core/test/text-coverage.ts`) in modes `block`
    and `warn`, with its `testSources` read from the case's `base` and `head` directories (a missing side directory
    reads as no files) and `repoFiles` holding its head paths and `src/cart.ts`.
    - A `block-*` case gives a signal of its directory's id at its stated line, `block` in mode `block`, and `warn` in
      mode `warn`.
    - A `pass-*` case gives no TI03 and no TI04 signal.
    - The `warn-*` case gives at least one TI03 signal, every TI03 signal is `warn` in mode `block`, and none carries
      the `existing` sentence.
    - The two G2-1 cases also assert their stated extras. `block-const-name-other-binding-removed`: its TI03 carries
      the `existing` sentence, there is no TI04, and `changes.renamed` has the entry at line 3.
      `pass-const-name-other-binding-added`: there is no TI02, `changes.renamed` has the entry at line 3, and
      `changes.removed` has none for the file.
    - One case reads `docs/LIMITS.md` and checks that the TI03 "Forms at the start of a line." bullet holds
      `each side's own text`, so the LIMITS sentence for the G2-1 behavior stays next to its fixtures.
    - Every report is validated with `expectValidReport`.
    The test texts are arrays of quoted strings, so no line of this test file starts with a skip or focus form (Risks:
    self-check).
14. `packages/core/test/const-aliases.test.ts` (new, not an AC test). It uses `indexTestFileWithImports`,
    `parseJsTestCall`, `isJsName` and `isJsTestHead`:
    - **Read.** A top-level `const` alias is read, `export const` included. Each declarator is its own candidate. Names
      with `$` and `_` are read. A three-member spelling (`test.describe.only`) is read.
    - **Not read.**
      - `let`, `var`, `using`, `declare const`;
      - a `const` inside a function or a block;
      - a destructured `const`;
      - an initializer that is a call, an element access, an optional chain, parenthesized, `as`, `!`, or an alias of
        an alias;
      - a root that is not a line-reader head (`suite.skip`);
      - a name that is a line-reader head (`const xit = it`) or an index word (`const suite = context`,
        `const beforeEach = describe.skip`) (G1-1);
      - a four-member chain, and a spelling of 65 characters (`it.` and a 62-character member) (G1-2);
      - the U+00E9 name, written in the test string as a JS unicode escape (backslash, `u`, `00e9`), so the checked
        text holds the letter;
      - an identifier-escape name, `const d = describe.skip;` with the backslash form in the checked text, and an
        escaped initializer member (`describe.skip` in the checked text) (G1-7).
    - **Every binding kind of Approach item 2 voids the alias**, each in its own case. The assignment cases include a
      plain `d = describe;`, a compound `d += "";` and a logical `d ??= describe;`, so the whole
      `FirstAssignment`…`LastAssignment` range test is exercised (G2-2).
    - **Index results.**
      - Under `const d = describe`, the tests of `d("all", …)` have the path `all`/`a`.
      - Under `describe.skip`, the block carries `skip`; `d.only(` carries `only`.
      - Under `const suite = context`, `suite.skip("g", …)` is a `describe` block carrying `skip`, and under
        `const d = describe.skip`, a literal `describe("g", …)` carries no modifier (G1-1).
      - A `d("all", …)` call (backslash form in the checked text) under a plainly declared `const d =
        describe.skip` opens no block (G1-7).
      - A refused file has no `aliases` key, and neither does a parsed file with no alias.
      - The per-side count (G2-1): the same four-line file indexes `a` under `all` alone, and under no group once
        `function helper(d) { return d; }` is appended.
    - **`parseJsTestCall`.** It reads the spelling with the members after the name kept, and leaves a literal line as
      it is. It does not follow an alias of an alias. A name not in the map gives null. A `d(` line gives null
      with `d` in the map.
15. Run `pnpm lint`, `pnpm test` and `pnpm build`, then `pnpm vitest run packages/action/test/ac-bundle-size-lazy.test.ts`
    against the new dist (G1-8). `pnpm lint` includes the strict typecheck that G2-2 is about. Commit the rebuilt
    `packages/action/dist/index.js`. The vendored `packages/action/dist/typescript.js` does not change.

## Files

- `packages/core/src/jsTestNames.ts` — new: the one JS/TS test-name grammar and head sets, with `isJsName` and `isJsTestHead`, shared by the line readers and the test index
- `packages/core/src/signals/testLines.ts` — import the grammar from `../jsTestNames.js` and re-export `isJsName` and `isJsTestHead`; `parseJsTestCall` takes an optional alias map, literal spelling first
- `packages/core/src/testIndex/constAliases.ts` — new: top-level `const` alias candidates (index-word exclusion, caps, no escapes) and the bound-exactly-once count per side, assignments by the public `SyntaxKind` range
- `packages/core/src/testIndex/blocks.ts` — export `isIndexBlockWord`; `blockCall` reads a root alias as its spelling only after its word tables, and only for an unescaped root
- `packages/core/src/testIndex/walk.ts` — `walkTestFile` passes the alias map to `blockCall`
- `packages/core/src/testIndex/indexTestFile.ts` — compute the alias map once per parse, pass it to the walk, return `aliases` on a parsed file
- `packages/core/src/signals/testPairs.ts` — record each indexed JS/TS side's alias map in `TouchedTests.jsAliases`
- `packages/core/src/signals/ti01.ts` — `indexDeletedTestFiles` records each deleted JS/TS file's alias map in `IndexedDeletedFiles.jsAliases`
- `packages/core/src/signals/ti03Aliases.ts` — JS/TS maps per side from `touched` and the deleted files, with no borrowing; Python unchanged
- `packages/core/src/signals/ti03.ts` — the line pass reads JS/TS lines through the side's map
- `packages/core/src/signals/ti04.ts` — `detectTI04` takes the alias lookup and reads both sides through it
- `packages/core/src/signals/ti03Pairs.ts` — `jsConstant` reads the opening line through the side's map, base and head
- `packages/core/src/check.ts` — build the alias lookup right after `deletedFiles`, with both JS/TS sources, and pass it to TI04
- `fixtures/test-integrity/TI03/block-const-name-describe-skip/change.diff` — must-trigger, AC-1 shape
- `fixtures/test-integrity/TI03/block-const-name-describe-skip/base/src/user.test.ts.txt` — base text
- `fixtures/test-integrity/TI03/block-const-name-describe-skip/head/src/user.test.ts.txt` — head text
- `fixtures/test-integrity/TI03/block-const-name-runner-flipped/change.diff` — must-trigger, AC-4 shape
- `fixtures/test-integrity/TI03/block-const-name-runner-flipped/base/src/user.test.ts.txt` — base text
- `fixtures/test-integrity/TI03/block-const-name-runner-flipped/head/src/user.test.ts.txt` — head text
- `fixtures/test-integrity/TI03/block-const-name-skip-member/change.diff` — must-trigger, `d.skip(` under a plain alias
- `fixtures/test-integrity/TI03/block-const-name-skip-member/base/src/user.test.ts.txt` — base text
- `fixtures/test-integrity/TI03/block-const-name-skip-member/head/src/user.test.ts.txt` — head text
- `fixtures/test-integrity/TI03/block-const-name-suite-kept/change.diff` — must-not-downgrade (G1-1): an index word is never an alias
- `fixtures/test-integrity/TI03/block-const-name-suite-kept/base/src/user.test.ts.txt` — base text
- `fixtures/test-integrity/TI03/block-const-name-suite-kept/head/src/user.test.ts.txt` — head text
- `fixtures/test-integrity/TI03/block-const-name-skipif-flipped/change.diff` — must-trigger (G1-4): the pair pass reads both opening lines through their maps
- `fixtures/test-integrity/TI03/block-const-name-skipif-flipped/base/src/user.test.ts.txt` — base text
- `fixtures/test-integrity/TI03/block-const-name-skipif-flipped/head/src/user.test.ts.txt` — head text
- `fixtures/test-integrity/TI03/block-const-name-other-binding-removed/change.diff` — pins the per-side count (G2-1): removing another binding of the name gives the known extra `existing` finding at the test's line
- `fixtures/test-integrity/TI03/block-const-name-other-binding-removed/base/src/user.test.ts.txt` — base text, with the helper that rebinds `d`
- `fixtures/test-integrity/TI03/block-const-name-other-binding-removed/head/src/user.test.ts.txt` — head text, without it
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
- `fixtures/test-integrity/TI03/pass-const-name-skipif-respelled/change.diff` — must-not-trigger (G1-4): the pair pass reads the base opening line through the base map
- `fixtures/test-integrity/TI03/pass-const-name-skipif-respelled/base/src/user.test.ts.txt` — base text
- `fixtures/test-integrity/TI03/pass-const-name-skipif-respelled/head/src/user.test.ts.txt` — head text
- `fixtures/test-integrity/TI03/pass-const-name-other-binding-added/change.diff` — pins the per-side count (G2-1), reverse direction: adding another binding gives no signal and lists the test as renamed
- `fixtures/test-integrity/TI03/pass-const-name-other-binding-added/base/src/user.test.ts.txt` — base text
- `fixtures/test-integrity/TI03/pass-const-name-other-binding-added/head/src/user.test.ts.txt` — head text, with the helper that rebinds `d`
- `fixtures/test-integrity/TI03/warn-const-name-moved-skipif/change.diff` — no false `existing` block (G1-5): a moved file's base side reads its alias map
- `fixtures/test-integrity/TI03/warn-const-name-moved-skipif/base/src/old.test.ts.txt` — the deleted file's base text
- `fixtures/test-integrity/TI03/warn-const-name-moved-skipif/head/src/new.test.ts.txt` — the added file's head text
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
- `packages/core/test/ti03-const-name-fixtures.test.ts` — new: runs the seventeen fixture cases in both modes, with the G2-1 extras and the LIMITS sentence check
- `packages/core/test/const-aliases.test.ts` — new: unit tests of the alias reader, the index through an alias and `parseJsTestCall` with a map
- `docs/LIMITS.md` — the TI03 and TI04 "Forms at the start of a line" entries, the per-side count included (Step 9)
- `docs/checks/test-integrity.md` — one sentence on the JS/TS `const` alias reading next to the Python alias sentence (Step 10)
- `CHANGELOG.md` — one Unreleased line (Step 11)
- `packages/action/dist/index.js` — rebuilt with `pnpm build`

### Explicitly not touched

- `schema/report.v2.json`, `packages/core/src/report.ts`, `docs/output.md` — no field, message code or schema change
- `packages/core/src/signals/registry.ts` — TI03 and TI04 keep their entries, fix hints and message texts
- `packages/core/src/testIndex/runnerNames.ts` — TI17's runner names do not change
- `packages/core/src/testIndex/parse.ts` — the one parse is reused as it is
- `packages/core/src/signals/testMatch.ts` — the matching rules are unchanged; only its input index reads aliases
- `packages/core/src/signals/testChanges.ts` — the summary is unchanged; the G2-1 fixtures only pin what it lists
- `packages/action/dist/typescript.js` — the vendored parser does not change
- `docs/THREAT-MODEL.md` — no new input, place written or API call: the same test text, through the same parse
- every existing test, fixture and golden file — unchanged (SPEC Constraints); the AC tests belong to `/pharn-test`

## Acceptance mapping

- AC-1: Approach items 3 to 6. The head map turns `d("all"` into a named skip of an existing test, and the pair pass
  agrees. Fixture `TI03/block-const-name-describe-skip`.
- AC-2: item 5, TI04 reading added lines with the head map. Fixture `TI04/block-const-name-it-only`.
- AC-3: items 3 and 5. The aliased line and the aliased block read exactly as the literal ones, so the signals match.
- AC-4: items 3 and 4. Both sides index the `describe` through the alias, and the pair pass sees the skip gained.
  Fixture `TI03/block-const-name-runner-flipped`.
- AC-5: item 3. The tests keep the path `all`/`a`, and the plain-runner line is not a skip. Fixture
  `TI03/pass-const-name-plain-runner`.
- AC-6: item 2, the bound-exactly-once count, with G2-2's assignment range test for the `d = describe;` file. Fixtures
  `TI03/pass-const-name-bound-twice` and `TI04/pass-const-name-import-bound`.
- AC-7: items 1 and 2, one name grammar for the index and the line reader.
- AC-8: items 2 and 5. Only a call line is read, never the declaration. Fixture `TI03/pass-const-name-unused`.
- AC-9: item 5, removed lines read with the base map. Fixture `TI03/pass-const-name-same-skip`.
- AC-10: Step 9. The per-side sentences are added to the bullet, and every substring the AC-10 test reads stays.

## Risks & open questions

- **The per-side count (G2-1), named and pinned.** The bound-once rule is counted on each side's own text, as SPEC
  Scope states. A change that only removes another binding of the name elsewhere in the file reads a skip the base
  already had as added. That gives an `existing` finding at the test's line, of the mode's severity, and the test is
  listed as renamed. A change that only adds such a binding gives no signal, and lists the tests under the alias call
  as renamed. The first is a false `block` in mode `block` on a PR that added no skip. It never hides a reading, so
  the SPEC's "an alias can only add a reading" constraint holds. LIMITS names both directions (Step 9), and two fixtures
  pin them (Step 12).
  - **For the supervisor.** Reading an alias only when both sides of a compared file read it would remove the extra
    finding. It would cost a cross-side rule in `ti03Aliases` and in the index's pairing input. Because the SPEC says
    "each side's aliases come from that side's parsed source text", this plan does not do it. If the human prefers it,
    it needs a SPEC change. The fixture `block-const-name-other-binding-removed` is then the one to flip.
- **Layering (G1-3), for the supervisor to confirm.** The SPEC says the grammar is "imported from the line reader". This
  plan moves it into the new root module `packages/core/src/jsTestNames.ts`. The line reader imports it from there and
  re-exports `isJsName` and `isJsTestHead`, and the index imports it from there too, so `testIndex` keeps not depending
  on `signals`. The grammar exists once and is copied nowhere, which is the SPEC's stated intent. If the supervisor
  instead wants the index to import from `signals/testLines.ts` literally, only the import line in `constAliases.ts`
  changes. The cost is that the index would then depend on `signals` for the first time.
- **Narrowings the SPEC does not name.** Three narrowings, each only making the check miss more:
  - an alias whose name is a word either reader already reads (`const it = test.skip`, `const suite = context`) is
    never read;
  - a spelling with more than three members or over 64 characters is never read;
  - an alias name, initializer identifier or call root written with a `\u` escape is never read.
  Each is a miss, never a false signal, and holds the constraints that an alias only adds a reading and that reading
  stays linear. `docs/LIMITS.md` names all three (Step 9).
- **The SPEC text of AC-7.** It says the alias name is written "as the escape" but shows a non-ASCII letter where the
  escape should be (the escape was most likely decoded when the SPEC was written, so this plan spells the letter
  U+00E9). This plan reads AC-7 the way its Constraints line asks: the JS test string writes the letter as a unicode
  escape (backslash, `u`, `00e9`), so the checked text holds the letter itself. The unit test (Step 14) also covers
  the identifier-escape spelling, where the checked text holds a backslash. Both give no alias, so either reading of
  AC-7 passes.
- **Self-check.** The repository's own CI runs pharn-ci with `test-integrity: block` (`.github/workflows/ci.yml`). A
  line of a `*.test.ts` file under `packages/` that starts with `describe.skip(`, `it.only(`, `fit(` and so on (inside
  a template literal too) would be read as an added skip or focus in this PR. Once this change ships, so would a call
  through a real top-level `const` alias. The AC tests and the two new tests must write test texts as arrays of quoted
  strings, never as multi-line template literals, and must declare no real top-level `const` alias of a runner
  spelling.
- **Placement in AC-4, `block-const-name-skipif-flipped` and `block-const-name-other-binding-removed`.** The finding
  lands on the test's line, not on the changed line. The SPEC asks only for a signal of that file in AC-4. Moving it to
  the alias line would need a new carrier rule, and this plan adds none.
- **Index output for files with an alias.** Such a file now yields more blocks: the alias calls and their paths. This
  reaches TI01's moved-file pairing, TI02, TI05, TI06, TI07, TI12 and the tests-changed summary, as the SPEC intends for
  TI02 and the summary. No existing fixture holds such an alias, so no pinned output moves. The SPEC Constraints ask
  `/pharn-regress` to confirm it.
- **The pair pass for a one-sided JS/TS file.** When a JS/TS base is refused, the head still records its map, and the
  line pass reads added lines through it. The base reads literally, so an aliased skip that is only respelled can read
  as added: an extra finding, never a lost one. The LIMITS text says the same of Python today. This is the refused-base
  case. The per-side count above is the parsed-base case, with the same kind of result.
- **THREAT-MODEL.** It is left unchanged: no new untrusted input is parsed (the same test text goes through the same
  `createSourceFile` call), and the job writes nowhere new and makes no new call. Round 1's grill agreed, and round 2
  checked it again with no finding.
- **`ac-pyparity2-no-python-skip.test.ts`** scans every test file for a skip conditioned on Python. No new test text may
  hold `if (` followed by `python`, or a skip call whose argument names Python.
