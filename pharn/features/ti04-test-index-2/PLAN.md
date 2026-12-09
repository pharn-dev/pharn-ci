---
spec_id: ti04-test-index-2
spec_content_hash: 499d260eefb8446882f9770fdef724d2353041355fb6dc0c2a4760ee14ef4df7
applied_lessons: none
---

## Approach

ADVISORY — model work, derived from the Approved SPEC (`pharn/ARCHITECTURE.md §6`, plan stage). This is a re-plan:
`grill-round.mjs current` printed round 2 with `replan_from: "r1"`, so this plan revises `PLAN.r1.md` (read this run
as untrusted data) for the two findings of `grill-findings.r1.json` that `grill-triage.r1.json` triaged `replan`, and
leaves the rest of that plan as it stood:

- **r1 G1-1** (a new false positive from the per-side alias count) → named in `docs/LIMITS.md` (step 11) and in Risks,
  the doc comment of `readConstAliases` that calls the over-inclusive count "never a false signal" is corrected (step
  2), and a fixture case pins the behaviour so the LIMITS sentence stays true (step 10b, case 4).
- **r1 G1-2** (the reason given for adding no fixture was wrong) → this plan adds six fixture case directories under
  `fixtures/test-integrity/TI04/` and one test that runs them through `check()` with both sides (step 10b). Read this
  run: every test that lists `fixtures/test-integrity/TI04` for a digest or a pinned table keeps only top-level names
  ending in `.diff` (`ac-ti0205-regression`, `ac-ti06-ti12-unchanged`, `ac-ti081516-regression`, `ac-ti0304-docs`,
  the action's `ac-accept-signoff-regression`); `ac-ti06-ti12-unchanged`'s directory loop reads `PAIR_DIRS` (`TI02`,
  `TI05`) only; `jsts-extensions-fixtures` names its directories one by one; and `ti03-const-name-fixtures` lists only
  names holding `-const-name-`. The new names hold `-index-` and never `-const-name-`, so no existing test reads them
  and none needs a change.

The SPEC was amended once before this run (AC-16, AC-17), on the supervisor's decision over the archived attempt's grill
findings G3-1 and G3-2 (`PLAN.a1.md`, `GRILL.a1.md`). The design below is the one those rounds refined.

The JS/TS test index records the focus of every focusing call during its existing walk, as a separate list beside the
blocks: one record per call, holding a kind (`test` or `describe`), the call's own name and the line where the call
starts. `indexTestFileWithImports` returns that list next to `result`, the way it returns `aliases` and `runner`, so
`TestIndex`, `TestBlock`, the Python index and every other signal stay as they are (the SPEC's "as a flag only TI04
reads"). `indexTouchedTestFiles` hands TI04 one map keyed by head path, with entries only for the JS/TS files whose
focus the index can decide: a compared file indexed on both sides, or an added file indexed at `HEAD`, whose base list
is empty. `detectTI04` takes that map. For a file in the map it compares the two lists by identity (kind plus own name,
a set per side); each head record whose identity the base lacks gives one signal at its line, at most one per line, and
no diff line of that file is read. Every other JS/TS test file keeps today's line reader, unchanged, with its alias
maps, so the check never fails open.

"Indexed" means what the SPEC's Assumptions say: the test index parsed the side's text and did not refuse it. The index
refuses a side above `MAX_TEST_INDEX_SYNTAX_ERRORS` (10, `testIndex/types.ts`, checked in `indexTestFile.ts`), so a
side with 1 to 10 syntax errors is indexed and decided by the index, through TypeScript's error recovery. Step 11 names
that residual in `docs/LIMITS.md`.

**Which calls count as a focus** follows the line reader's rule (`parseLiteralJsTestCall` in `signals/testLines.ts`),
read on the syntax tree in place of a line. It is applied to every `CallExpression` C:

- C's callee is a plain root identifier followed only by `.name` property accesses, each word written with no escape
  (its source text is its decoded text, the `isPlain` rule of `testIndex/constAliases.ts`).
- **Callee shapes left unread**, each a runnable focus that gives no record, because the line reader (head word, then
  only `.word` members, then blanks and `(`) reads none of them either, and the SPEC's non-goals exclude new spellings:
  a `?.` in the chain or on C (`it?.only(`, `it.only?.(`); element access (`it["only"](`); a parenthesized, asserted
  or comma callee (`(it.only)(`, `(it as any).only(`, `(0, it.only)(`); a non-null assertion (`it!.only(`); and a
  call or tagged template inside the chain (``it.only.each`t`(…)``). Step 11 names them as residuals.
- The root is a line-reader head word (`JS_HEADS`, `JS_SKIP_HEADS`, `JS_ONLY_HEADS` of `jsTestNames.ts`), or a
  same-file top-level `const` alias from `readConstAliases`, substituted as `blockCall` substitutes it: the alias's
  root, then its members, then the call's own members. Alias names are never head words (`candidatesOf`), so an alias
  never changes a literal reading. `readConstAliases` keeps an alias only when its name is bound exactly once on that
  side's own text (a parameter counts), so a side whose alias is unread holds no focus record for the calls through it;
  the consequence (r1 G1-1) is in Risks and step 11.
- **A `fit` or `fdescribe` root is a focus whatever members follow it** (bare `fit(`, `fit.each(t)(`, `fit.skip(`), as
  the line reader starts the token at `only` for a `JS_ONLY_HEADS` head and never overwrites it.
- For any other root, the first member that bears a token decides, as `tokenOf` does today; the call is a focus only
  when that token is `only`. A skip head (`xit`, …) is never a focus, nor is `it.skip.only`.
- The kind is `describe` for a `describe`, `context` or `fdescribe` root and for a `test` root whose first member is
  `describe`; every other root gives `test`.

Every call expression is checked, including one that is the callee of another call: the line reader reads
`it.only.each(t)("n", fn)` from its inner call, which is the one with a plain-chain callee, and the outer call's callee
holds a call, so nothing is counted twice.

**The record's name.** Starting at C, the walk climbs while the parent is a `CallExpression` whose callee is the current
node, and takes the first argument of the outermost call reached (`it.only.each(t)("n", fn)` is named after `"n"`, as
the block index names it). With no argument the name is the empty string. `each` is true when the effective chain
(after alias substitution) holds an `each` or `for` member, as `blockCall` passes it to `nameFromArgument`. The name
rule is `nameFromArgument`'s (`testIndex/blocks.ts`), with one change that AC-16 requires and the SPEC's Assumptions
allow: **the argument's source is read only up to `MAX_FOCUS_NAME_SOURCE_CHARS` (2000, four times the 500-unit name cut)
before the whitespace collapse and the cut**. A plain string or no-substitution template with no `each` is named
`cutName(argument.text)`, exactly as today. Any other argument is named from `sourceFile.text.slice(start, min(end,
start + 2000))`, with the enclosing quotes or backticks dropped for a string or template argument (the closing one only
when the slice reached the argument's end), then collapsed and cut to 500 code units. For an argument whose source is
at most 2000 characters this is exactly `nameFromArgument`'s text. For a longer one it can differ, only when its
collapsed prefix is under 500 units, and by the same rule on both sides. `nameFromArgument` itself is not changed, so
block names stay as they are (Constraint).

**Why the time is linear (AC-16).** Reusing `nameFromArgument`, which takes the whole argument's source and collapses
it before cutting it, would make nested focusing calls `fit(fit(…fit([…])…))` cost depth times argument length. With
the bounded read, each focusing call does a bounded amount of name work (at most 2000 characters read and collapsed).
The plain-chain test walks each `PropertyAccessExpression` of a callee chain at most once, because a chain walk stops
at the first call or other node, so every chain node belongs to exactly one call's walk. Only the innermost call of a
call chain has a plain-chain callee, so only it climbs, and the climb passes each callee-call link once. The work added
per file is therefore linear in its length plus 2000 per focusing call, and the focusing calls are bounded by the node
count. No second parse and no second walk are added: it is one extra check per call expression in `walkTestFile`.
AC-16 measures exactly this shape (D = 75 and 300, argument 100,000 and 400,000 characters), and `blockCall` reads no
name there, because a `fit(fit(…))` level has no block arguments (`hasBlockArguments` is false).

**Never fail open (AC-17).** A file gets a `jsFocus` entry only when every side the comparison needs indexed: both sides
for a compared file, the head side for an added file. An added file whose head the index refuses, or whose head the
sources drop, goes to `unreadAdded` as today and gets no entry, so the line reader decides it. When `notRun` is set (a
side of the sources unavailable with a compared file, or no Python for a compared `.py` file), or when no sources are
given, there is no map at all and every JS/TS test file keeps the line reader.

`packages/core/src` stays pure: the change reads only the text `gatherSources()` already passes through `testSources`.

Earlier findings and where each stands in this plan (archived attempt `a1`, then round `r1` of this SPEC):

- a1 G1-1 (`fit`/`fdescribe` with any members) → the `fit` bullet above; step 3; step 10.
- a1 G1-2 (widened false positive of a helper named `fit`) → step 11 keeps that sentence, widened; Risks.
- a1 G1-3 (a side with up to ten syntax errors) → the "Indexed" paragraph; step 11; Risks.
- a1 G1-4 (`.each` name from the outer call) → the name paragraph; step 3; step 10.
- a1 G1-5 (the 20-signal cap stated for every file) → step 11.
- a1 G2-1 (callee shapes left unread) → the bullet above; step 3; step 10; step 11.
- a1 G2-2 (the climb passes any callee-call parent) → kept, Risks.
- a1 G3-1 (unbounded name read) → the bounded name read and the linearity paragraph above; step 3; step 10; AC-16.
- a1 G3-2 (added-file fallback untested) → the fail-open paragraph above; step 6; AC-17.
- a1 G3-3 (a compared `.py` file with no `python3` sends every JS/TS file to the line reader) → step 11 adds one
  cross-reference sentence to "What TI04 misses".
- a1 G3-4 (TypeScript counts a lone CR, U+2028 and U+2029 as line breaks) → step 11 names the line drift as a residual.
- r1 G1-1 (removing another binding of an alias name reads a focus the base had as added) → step 2 (doc comment), step
  10b case 4, step 11, Risks.
- r1 G1-2 (no fixture, on a wrong reason) → step 10b; `## Files`.

## Applied lessons

- none — `check-lessons-index.mjs --verdict` printed `NO_CANON` this run: this project has no promoted lessons in
  `pharn/memory-bank/lessons-learned.md` yet, so there is nothing to apply.

## Steps

1. Move the member-token rule to the shared root module. `JsToken`, `JS_SKIP_WORDS`, `JS_ONLY_WORD` and `tokenOf` move
   from `signals/testLines.ts` to `jsTestNames.ts`, with `tokenOf` exported as `jsMemberToken`. `testLines.ts` imports
   them and re-exports `JsToken` and `JS_ONLY_WORD`, so `ti04.ts` and every other importer read them as before, and
   `TI03_TAIL_TRIGGERS` still builds from `JS_SKIP_WORDS`. The test index can then use the rule without depending on
   `signals`, and no spelling is typed twice. Behaviour of the line reader is unchanged.
2. In `testIndex/constAliases.ts`, export `isPlain`, unchanged, so the focus reader applies the same no-escape rule to
   each word. In the doc comment of `readConstAliases`, correct the clause that says the over-inclusive binding count
   "can only stop a name from being read, which is a miss and never a false signal": for TI04 on an indexed file a name
   stopped on the base side only reads a focus the base already had as added (r1 G1-1), and the comment points at
   `docs/LIMITS.md`. No code in that file changes behaviour.
3. Add `testIndex/focus.ts`, holding:
   - `MAX_FOCUS_NAME_SOURCE_CHARS = 2000`, with a doc comment saying why the name read is bounded (AC-16);
   - the `TestFocus` type, `{ kind: "test" | "describe"; name: string; line: number }`;
   - `focusCall(call, sourceFile, aliases)`, returning `{ kind, name }` or `null` under the rule in Approach: the
     plain-chain test on the callee, which returns `null` for every unread callee shape (a `questionDotToken` on C or
     on any link, element access, a parenthesized, `as`, type-assertion, `satisfies`, comma or non-null node, a call or
     tagged template inside the chain, a private name, and a word that is not `isPlain`); the alias substitution; the
     `fit`/`fdescribe` rule; the first token-bearing member for every other root, through `jsMemberToken`; the kind;
     the climb to the outermost call; and the bounded name read with `each` set from the effective chain, built on
     `collapseWhitespace` and `cutName` from `testIndex/text.ts`.

   Its doc comment names the unread callee shapes, the bounded name and the per-side alias count, and points at
   `docs/LIMITS.md`. It reads no `ts.` value at module level, because the Action loads TypeScript lazily (the same
   pattern as `blocks.ts`).
4. In `testIndex/walk.ts`, call `focusCall` for every `CallExpression`, whether or not it opens a block and whether or
   not it is the callee of another call, and push `{ kind, name, line: lineOf(node.getStart(sourceFile)) }`.
   `WalkResult` gains `focus: TestFocus[]`, in source order. Drafts, mocks, ranges, imports and runner names do not
   change. The source file is parsed with parent nodes set (`testIndex/parse.ts`), so the climb reads `node.parent`.
5. In `testIndex/indexTestFile.ts`, `indexTestFileWithImports` returns `focus` on a parsed file only (an empty list when
   there is none), whatever its `syntaxErrors` count up to the refusal cap, and never on a refusal, so a refusal stays
   exactly `{ result, imports }`. `indexTestFile` and `TestIndexResult` stay as they are. The doc comment names the new
   field and says that only TI04 reads it.
6. In `signals/testPairs.ts`, the ok branch of `SideIndex` carries the JS/TS side's `focus` (undefined for Python).
   `TouchedTests` gains an optional `jsFocus: ReadonlyMap<string, { base: readonly TestFocus[]; head: readonly
   TestFocus[] }>`, keyed by head path, with an entry only for a compared JS/TS file whose two sides indexed (`base.ok
   && head.ok`) and for an added JS/TS file whose head indexed (base `[]`). An added file whose head is refused, dropped
   or missing goes to `unreadAdded` as today and gets no entry; the `notRun` and head-unavailable early returns carry
   no map. The field is absent when empty and never in the report; its doc comment says that only TI04 reads it and
   that a file without an entry keeps the line reader. Nothing else in the returned object changes.
7. In `signals/ti04.ts`, the signature becomes `detectTI04(diff, mode, aliases?, focus?)`. The existing guards (no
   hunks, binary, not a test file, not JS/TS) stay first. For a file whose `file.path` is in `focus`:
   - build the base identity set (`kind + "\0" + name`);
   - push one signal (same `id`, severity `mode`, path, `DETAIL`) per head record whose identity is absent, at most one
     per line;
   - skip the line reader for that file.

   For every other file today's loop runs unchanged. `capFindings` and the final sort stay. Rewrite the doc comment to
   say which path decides when. `TI04_TAIL_TRIGGERS` stays: the fallback and the cut rule still read it.
8. In `check.ts`, pass `touched?.jsFocus` as the fourth argument of `detectTI04`, and update the comment above
   `ti03AliasMaps` so it says that TI04 reads the alias maps only on its fallback.
9. Deletion check (the SPEC's Scope bullet on unused line-reading code): after steps 1 to 8, look for line-reading code
   nothing uses any more. Discovery found none: the fallback still uses `parseJsTestCall`, the removed-name set, the
   alias maps through `ti03AliasMaps.forFile`, `TI04_TAIL_TRIGGERS` and `tailAliasNames`. If the build finds an unused
   export in a file listed under `## Files`, it removes it.
10. Add `packages/core/test/test-index-focus.test.ts`, which indexes inline texts with `indexTestFileWithImports` and
    asserts the `focus` records:
    - each of the SPEC's ten spellings gives one record of the right kind, name and line at the start of a line, after
      another statement, and wrapped over two lines;
    - `fit.each(t)("n", fn)`, `fdescribe.each(t)("n", fn)` and `fit.skip("n", fn)` each give one record;
    - `it.only.each(t)("n", fn)` gives one record named as the block index names that test; a text that differs only in
      the outer name gives a different record name, one that differs only in the table gives the same;
    - a non-test call `expect(fit(points))` in a test body gives one record (the widened false positive step 11 names);
    - a text with one syntax error that the index still parses gives its focus records;
    - an alias call gives one record, and a changed alias declaration alone changes the record;
    - strings, templates and comments give none, and so do `suite.only`, `it.skip.only`, `xit.only`, `solver.fit(x)`
      and an alias bound twice (a `const` plus a parameter of the same name);
    - each unread callee shape gives no record: an escaped head, `it?.only(`, `it.only?.(`, `it["only"](`,
      `(it.only)(`, `(0, it.only)(`, `it!.only(` and a tagged-template `each`;
    - the bounded name: a focusing call whose non-string argument is longer than `MAX_FOCUS_NAME_SOURCE_CHARS` gives a
      record whose name is built from the first 2000 source characters, and one whose argument is shorter gives the
      name `blockCall` would give the same argument; nested `fit(fit(fit([…])))` gives one record per level, all on
      line 1;
    - a refusal has no `focus` key, and blocks, mocks, aliases and imports match a run that ignores `focus`.

    Focus markers are built from parts and no line is longer than 400 characters; long texts are built at run time.

10b. Fixture cases (AGENTS.md rule 3; r1 G1-2). Add six case directories under `fixtures/test-integrity/TI04/`, each
    holding `change.diff` (a `--unified=0` git diff of `src/user.test.ts`, `index 1111111..2222222 100644`, hunk
    headers matching the texts, as the existing `block-const-name-it-only` case is written), `base/src/user.test.ts.txt`
    and `head/src/user.test.ts.txt` (sources stored as `.txt`, each text ending in a newline). The texts, one quoted
    line each:

    1. `block-index-after-statement` — base `setup();`, `it("a", () => {`, `  expect(1).toBe(1);`, `});`; head
       `setup(); it.only("a", () => {`, `  expect(1).toBe(1);`, `});`. TI04 at line 1.
    2. `block-index-wrapped-call` — base `it("a", () => {`, `  expect(1).toBe(1);`, `});`; head `it`,
       `  .only("a", () => {`, `  expect(1).toBe(1);`, `});`. TI04 at line 1.
    3. `block-index-alias-declaration-only` — base `const f = it;`, `f("a", () => {`, `  expect(1).toBe(1);`, `});`;
       head the same with line 1 `const f = it.only;`. TI04 at line 2.
    4. `block-index-alias-other-binding-removed` — base `const f = it.only;`, `f("a", () => {`,
       `  expect(1).toBe(1);`, `});`, `function helper(f) { return f; }`; head the first four lines. TI04 at line 2:
       the documented false positive of r1 G1-1 (the parameter `f` stops the alias on the base side only), pinned so
       the `docs/LIMITS.md` sentence of step 11 stays true.
    5. `pass-index-template-literal` — base `it("a", () => {`, `  expect(1).toBe(1);`, `});`; head `it("a", () => {`,
       ``  const text = ` ``, `it.only("x", () => {});`, `` `; ``, `  expect(1).toBe(1);`, `});` (the focus spelling at
       the start of a line inside a template literal, which the line reader would read). No TI04.
    6. `pass-index-focus-reformatted` — base `setup(); it.only("a", () => {`, `  expect(1).toBe(1);`, `});`; head
       `setup();`, `it.only("a", () => {`, `  expect(1).toBe(1);`, `});`. No TI04.

    Add `packages/core/test/ti04-index-fixtures.test.ts`, modelled on `ti03-const-name-fixtures.test.ts` (its own copy
    of the `sideFiles` helper, `check` from `text-coverage.ts`, `fixture("test-files-deleted/coverage.info")`,
    `repoRoot` `/home/runner/work/demo/demo`, `threshold` 80, `repoFiles` the head paths plus `src/cart.ts`, both sides
    with `dropped: []`). It holds a `CASES` table of the six names with their kind and line, and:
    - one test that lists the `fixtures/test-integrity/TI04` entries whose name holds `-index-` and compares the sorted
      list with the `CASES` names;
    - per case, a run in mode `block` and one in mode `warn`, each report validated with `expectValidReport`; a block
      case has exactly one TI04 signal of `src/user.test.ts`, at its line, severity `block` then `warn`, and exactly one
      `TEST_INTEGRITY_TI04` message; a pass case has no TI04 signal and no `TEST_INTEGRITY_TI04` message;
    - a comment on case 4 saying it pins a known false positive that `docs/LIMITS.md` names, so a later fix changes
      this expectation on purpose.

    The test names cases only as quoted strings, so no line of it starts with a focus form.
11. Docs.
    - In `docs/LIMITS.md`, rewrite "What TI04 misses" to the AC-13 wording: TI04 compares the focus the JS/TS test
      index records at the merge base and at `HEAD` for a test or suite of the same kind and own name, and reads the
      diff lines only for a file whose base or head index is unknown.
    - Name these residuals there:
      - the index parses by file extension (a runner that compiles `.ts` as TSX);
      - a focus inside text run through `eval` or `new Function`;
      - V8's HTML-like comments;
      - a focus copied onto a second block of the same kind and name;
      - a side the index parsed with up to ten syntax errors, where TypeScript's error recovery decides whether a focus
        call exists;
      - the callee shapes the index does not read though each runs as a focus (an escaped word, an optional chain or
        call, element access, a parenthesized, asserted or comma callee, a non-null assertion, a tagged-template
        `each`), which the line reader does not read either;
      - the name of a focusing call is read from at most 2000 characters of its argument's source, so a focused block
        whose argument is longer and whose name changes only past that point reads as the same block;
      - the signal line is TypeScript's line, which also counts a lone CR, U+2028 and U+2029 as line breaks, so in a
        file holding one before the focus the line is later than the one git shows;
      - a file with an unknown index keeps the line reader's misses (the start of a line, the removed-line excuse, the
        400-character and 5000-line caps of the kept text, a focus that only an alias declaration adds), and one
        sentence says that a compared `.py` test file with no Python interpreter stops the whole comparison, so every
        JS/TS test file of that change has an unknown index (linking the Python section).
    - Keep the false-positive sentence about a helper named `fit`, widened: in an indexed file a call to a function
      named `fit` or `fdescribe` anywhere in the code gives TI04 unless the base had a focus of the same kind and name;
      in a file with an unknown index it fires at the start of a line, as today.
    - Beside it, add the second false positive (r1 G1-1): in an indexed file a focus through an alias is read under the
      TI03 rule, whose binding count is made on each side's own text, so a change that only removes another binding of
      the alias name (a parameter, a second declaration) reads a focus the base already had through that alias as added,
      and TI04 fires at the call's line for a focus that was already there. A change that only adds another binding
      gives no finding.
    - Keep "at most 20 signals are given per file" for every file, in its own sentence apart from the kept-text caps,
      and keep the "JS/TS only" bullet as it stands.
    - In the TI03 "Forms at the start of a line" bullet, limit the missed alias-declaration focus to a file whose index
      is unknown, keeping the words "TI04 reads call lines only", every phrase `ac-ti03const-docs.test.ts` pins, and
      the phrase "each side's own text" that `ti03-const-name-fixtures.test.ts` pins in that section.
    - In `docs/THREAT-MODEL.md`, revise residual 15 to the AC-14 wording, keeping its opening `15. **TI03 and TI04` and
      the setup-file names `ac-switched-off-docs.test.ts` pins. Its residual sentence keeps the general clause that a
      PR can write a focused-run marker in a form the scans and the index do not read, names the parse-mode forms
      AC-14 requires (a runner that compiles `.ts` as TSX, text run through `eval` or `new Function`, V8's HTML-like
      comments) and the unread callee shapes, and keeps the removed-line excuse only for a file whose index is unknown.
    - In `CHANGELOG.md`, add one entry under `## [Unreleased]` → `### Changed` naming TI04, the test index and
      CORE-426.
12. Run `pnpm build` to rebuild `packages/action/dist/index.js` (AGENTS.md rule 7), then `pnpm lint` and `pnpm test`.

## Files

- `packages/core/src/jsTestNames.ts` — gains `JsToken`, `JS_SKIP_WORDS`, `JS_ONLY_WORD` and `jsMemberToken`, moved from testLines.ts
- `packages/core/src/signals/testLines.ts` — imports the moved token rule and re-exports `JsToken` and `JS_ONLY_WORD`; behaviour unchanged
- `packages/core/src/testIndex/constAliases.ts` — exports `isPlain`; the `readConstAliases` doc comment drops "never a false signal" for TI04's indexed path; no behaviour change
- `packages/core/src/testIndex/focus.ts` — new: `MAX_FOCUS_NAME_SOURCE_CHARS`, `TestFocus` and `focusCall` (focus rule, unread callee shapes, outer-call name, bounded name read)
- `packages/core/src/testIndex/walk.ts` — records a focus per focusing call in the existing walk; `WalkResult.focus`
- `packages/core/src/testIndex/indexTestFile.ts` — `indexTestFileWithImports` returns `focus` on a parsed file
- `packages/core/src/signals/testPairs.ts` — carries each JS/TS side's focus; `TouchedTests.jsFocus` for decidable files only
- `packages/core/src/signals/ti04.ts` — decides from `jsFocus` where present, else today's line reader; doc comment
- `packages/core/src/check.ts` — passes `touched?.jsFocus` to `detectTI04`; comment
- `packages/core/test/test-index-focus.test.ts` — new unit test of the focus records, unread callee shapes and bounded name included (not an AC test)
- `packages/core/test/ti04-index-fixtures.test.ts` — new: runs the six `-index-` fixture cases through `check()` with both sides, modes block and warn, and checks the case listing (not an AC test)
- `fixtures/test-integrity/TI04/block-index-after-statement/change.diff` — case 1 diff
- `fixtures/test-integrity/TI04/block-index-after-statement/base/src/user.test.ts.txt` — case 1 base text
- `fixtures/test-integrity/TI04/block-index-after-statement/head/src/user.test.ts.txt` — case 1 head text
- `fixtures/test-integrity/TI04/block-index-wrapped-call/change.diff` — case 2 diff
- `fixtures/test-integrity/TI04/block-index-wrapped-call/base/src/user.test.ts.txt` — case 2 base text
- `fixtures/test-integrity/TI04/block-index-wrapped-call/head/src/user.test.ts.txt` — case 2 head text
- `fixtures/test-integrity/TI04/block-index-alias-declaration-only/change.diff` — case 3 diff
- `fixtures/test-integrity/TI04/block-index-alias-declaration-only/base/src/user.test.ts.txt` — case 3 base text
- `fixtures/test-integrity/TI04/block-index-alias-declaration-only/head/src/user.test.ts.txt` — case 3 head text
- `fixtures/test-integrity/TI04/block-index-alias-other-binding-removed/change.diff` — case 4 diff
- `fixtures/test-integrity/TI04/block-index-alias-other-binding-removed/base/src/user.test.ts.txt` — case 4 base text
- `fixtures/test-integrity/TI04/block-index-alias-other-binding-removed/head/src/user.test.ts.txt` — case 4 head text
- `fixtures/test-integrity/TI04/pass-index-template-literal/change.diff` — case 5 diff
- `fixtures/test-integrity/TI04/pass-index-template-literal/base/src/user.test.ts.txt` — case 5 base text
- `fixtures/test-integrity/TI04/pass-index-template-literal/head/src/user.test.ts.txt` — case 5 head text
- `fixtures/test-integrity/TI04/pass-index-focus-reformatted/change.diff` — case 6 diff
- `fixtures/test-integrity/TI04/pass-index-focus-reformatted/base/src/user.test.ts.txt` — case 6 base text
- `fixtures/test-integrity/TI04/pass-index-focus-reformatted/head/src/user.test.ts.txt` — case 6 head text
- `docs/LIMITS.md` — "What TI04 misses" rewritten with its residuals, both false positives (widened `fit`, removed alias binding) and the 20-signal cap; TI03 alias-declaration clause narrowed
- `docs/THREAT-MODEL.md` — residual 15 revised to the AC-14 wording
- `CHANGELOG.md` — one `### Changed` entry under Unreleased
- `packages/action/dist/index.js` — rebuilt by `pnpm build`

### Explicitly not touched

- `schema/report.v2.json`, `packages/core/src/report.ts` — no schema, field or message-code change
- `packages/core/src/signals/registry.ts` — TI04's id, fix, accept rule and message text stay
- `packages/core/src/testIndex/types.ts` — `TestIndex`, `TestBlock` and the caps stay; the focus list lives beside them
- `packages/core/src/testIndex/blocks.ts` — `blockCall` and `nameFromArgument` stay, so block names stay
- `packages/core/src/testIndex/text.ts`, `packages/core/src/testIndex/parse.ts` — reused as they are
- `packages/core/src/signals/ti03.ts`, `packages/core/src/signals/ti03Pairs.ts`, `packages/core/src/signals/ti03Aliases.ts` — TI03 and the alias maps stay
- `packages/core/src/signals/tailTriggers.ts`, `packages/core/src/diff/` — the tail scan and the cut keep their behaviour
- `packages/core/src/signals/ti01.ts` — deleted-file indexing ignores the new field
- `packages/node-io/`, `packages/cli/src/`, `packages/action/src/` — no new I/O; gathering stays as it is
- `fixtures/test-integrity/TI04/` existing `.diff` files and case directories — unchanged; every existing TI04 fixture gives the same result
- `packages/core/test/ti03-const-name-fixtures.test.ts` — no new name holds `-const-name-`, so its listing check and `CASES` stay
- `packages/core/test/ac-ti03const-docs.test.ts`, `packages/core/test/ac-switched-off-docs.test.ts` — their pinned phrases are kept by the doc edits
- `docs/checks/test-integrity.md`, `docs/output.md`, `docs/PRECISION.md` — their TI04 wording stays true
- `packages/action/dist/typescript.js`, `packages/action/src/vendored-typescript-pin.ts` — no `typescript5` change

## Acceptance mapping

- AC-1 (alias declaration only, block and warn) → steps 3 to 8. The head index reads `f(...)` through
  `const f = it.only` as a focused test `a` at line 2; the base reads `const f = it`, so it has no focus. One signal
  with the unchanged `DETAIL` and TI04 fix, and the registry's message at the mode's level. Fixture case 3 runs the same
  shape from `fixtures/`.
- AC-2 (after another statement; wrapped over two lines) → step 4 reads every call expression; the line is the call's
  start (`getStart`), the line of `it` for the wrapped call. A newline between `it` and `.only` is trivia, not an
  unread shape. Fixture cases 1 and 2.
- AC-3 (ten spellings after `setup();`) → step 3: any members are allowed and the first token-bearing member decides
  (`it.only.failing`, `it.concurrent.only`, `test.describe.only`); `fit` and `fdescribe` are focus heads; `context` and
  `specify` are head words.
- AC-4, AC-5 (padded past character 400 or line 5000) → the index parses the whole head text from `testSources`, and no
  kept diff line is read for an indexed file. `TEST_INTEGRITY_TEXT_TRUNCATED` is untouched.
- AC-6 (template literal, block comment, added file) → the syntax tree holds no call there, and no diff line is read.
  Fixture case 5.
- AC-7 (split line; renamed suite) → the identity is kind plus own name, independent of the line and the enclosing
  suite. Fixture case 6.
- AC-8 (focused test `a` becomes focused suite `a`) → the kind is part of the identity.
- AC-9 (added file) → `jsFocus` has the added file with base `[]`, so every head focus is new.
- AC-10 (five unknown-index variants) → a refused, dropped, too-large or missing side keeps the file out of `jsFocus`
  (step 6), so the line reader decides `src/b.test.ts`; twelve `const = ;` lines exceed the ten-error cap.
  `touched.unavailable` still feeds `TEST_INTEGRITY_INDEX_UNAVAILABLE`.
- AC-11 (25 focused tests on 25 lines) → 25 signals, and `capFindings` keeps lines 1 to 20.
- AC-12 (CLI, dirty working tree) → the CLI diffs commits only and `gatherSources()` reads `HEAD` from git objects
  (`packages/cli/src/main.ts`); steps 6 to 8 only consume the index of that text.
- AC-13 → step 11, LIMITS. AC-14 → step 11, THREAT-MODEL. AC-15 → step 11, CHANGELOG.
- AC-16 (nested `fit` growth) → the bounded name read of step 3, and the linearity argument in Approach: each focusing
  call reads at most 2000 characters for its name, so D = 300 with a 400,000-character argument costs about four times
  D = 75 with 100,000. All records sit on line 1, and the per-line rule of step 7 gives one signal there.
- AC-17 (added file with a refused or dropped head; a run with an unavailable base side) → step 6 gives such an added
  file no `jsFocus` entry, and a `notRun` run no map, so the line reader gives TI04 for `src/new.test.ts` at line 1;
  `src/a.test.ts` (indexed) is decided by the index at line 1 in the first two runs, and `src/b.test.ts` by the line
  reader in the third. `unreadAdded` still names `src/new.test.ts` in `TEST_INTEGRITY_INDEX_UNAVAILABLE`.

## Risks & open questions

- The deletion clause of the SPEC's Scope is expected to delete nothing, because the fallback keeps every line-reading
  piece (step 9).
- AC-16 measures the whole `check()` run, not only the index. Nothing else in that path is known to grow with nesting
  depth (`blockCall` returns early for calls with no block arguments, `normalizeFile` and the tail scan are linear, the
  line readers read only the kept 400 characters), but the build should profile AC-16 first if its ratio is near the
  bound.
- The bounded name: a focusing call whose argument's source is longer than 2000 characters is named from that prefix,
  so a rename past it, or a whitespace-heavy argument, reads differently from the block index's name. Both sides use the
  same rule, so no focus the base lacked is hidden by a name change before character 2000, and LIMITS names the rest.
- Superset spellings: the syntax tree also reads forms the line reader does not (comments or a newline between chain
  members, type arguments `it.only<T>(`). Each is a real focus, but new; the precision corpus comparison may show it,
  and the PR body lists any difference, as the Constraints ask.
- Widened false positive (a1 G1-2): in an indexed file a call to a local function named `fit` or `fdescribe` anywhere
  (`expect(fit(points))`) gives TI04 when the base had no focus of that kind and name; the line reader fires only at the
  start of a line. Requiring block-like arguments would leave the SPEC's Scope, so it stays and LIMITS names it.
- Removed-binding false positive (r1 G1-1): the alias is read under the existing rule, which counts bindings on each
  side's own text. A base holding `const f = it.only;`, `f("a", ...)` and another binding of `f` (a parameter, a second
  declaration) has no focus record, so a change that only removes that binding gives a block-level TI04 at the call's
  line, for a focus the base already ran. Today's line reader gives nothing there (no call line is added). It is the
  TI04 mirror of TI03's `block-const-name-other-binding-removed`, which TI03 reports with its "existing" detail; TI04
  has no such detail. Avoiding it would need an alias rule other than the existing one, which the SPEC's Scope fixes,
  so it stays: LIMITS names it (step 11), the `readConstAliases` doc comment no longer calls the count "never a false
  signal" (step 2), and fixture case 4 pins it. A later fix changes case 4's expectation on purpose.
- Syntax errors (a1 G1-3): a side with 1 to 10 syntax errors decides by the index with no diff line behind it, as the
  SPEC's definition of "indexed" says; LIMITS names it.
- `.each` naming (a1 G1-4): on the indexed path a focused `.each` test is named after its outer call, as the block index
  names it, while the line reader names it after its table. A possible corpus difference, listed in the PR body if it
  appears.
- Name climb (a1 G2-2): the climb passes any parent call whose callee is the current node, while `blockCall` accepts a
  call link only after a callable member. Base and head use the same rule, so identity stays consistent.
- Two focus calls on one line give one signal (per-line rule), as the line reader gave one finding per line.
- A file whose head indexed while its base side is unknown falls back to the line reader, as the SPEC's Assumptions
  say; its misses stay there, and LIMITS names them.
- Fixture files: the new `.txt` sources and `change.diff` files hold focus spellings at the start of a line. They are
  not JS/TS test files by name, so this repository's own TI04 run does not read them, as with the existing
  `block-const-name-*` cases. The fixture test runs only with both sides; what each case gives without sources (the
  line reader) is not pinned there.
- Test authors (next stage): this repository's own CI runs TI04 in mode block over the PR, so every focus marker in a
  test source is built from parts and no line is longer than 400 characters. AC-4's padding, AC-5's 5001 lines, AC-10's
  over-size head and AC-16's nested calls and array are built at run time, and AC-10's and AC-17's broken texts keep the
  diff showing the focus as an added line at new line 1.
