---
spec_id: ti04-test-index-2
spec_content_hash: 2d08237e723ee12776d555ee5a30a993de1cd96a0325679499cfcdf5f6655492
applied_lessons: none
---

## Approach

ADVISORY — model work, derived from the Approved SPEC (`pharn/ARCHITECTURE.md §6`, plan stage). Round 3: a revision of
`PLAN.r2.md` that addresses the one round-2 grill finding triaged `replan` (G2-1). The note at the end of this section
maps it to its change. G2-2 was triaged `proceed`, and what it points at stays as it was. The round-1 changes (G1-1 to
G1-5) are kept as they stood in round 2.

The JS/TS test index records the focus of every focusing call during its existing walk, as a separate list beside the
blocks: one record per call, holding a kind (`test` or `describe`), the call's own name and the line where the call
starts. The list is returned next to `result` by `indexTestFileWithImports`, the same way `aliases` and `runner` are, so
`TestIndex`, `TestBlock`, the Python index and every other signal stay as they are. `indexTouchedTestFiles` hands TI04
one map keyed by head path, with entries only for the JS/TS files whose focus the index can decide: a compared file
indexed on both sides, or an added file indexed at `HEAD`, where the base list is empty. `detectTI04` takes that map. For
a file in the map it compares the two lists by identity (kind plus own name, a set per side). Each head record whose
identity the base lacks gives one signal at its line, at most one per line. It reads no diff line for that file. Every
other JS/TS test file keeps today's line reader, unchanged, with its alias maps, so the check never fails open.

"Indexed" means what the SPEC's Assumptions say: the test index parsed the side's text and did not refuse it. The index
refuses a side only above `MAX_TEST_INDEX_SYNTAX_ERRORS` (10, `testIndex/types.ts`; checked in `indexTestFile.ts`). So a
side with 1 to 10 syntax errors is indexed, and TI04 decides it by the index with no diff line behind it. On such a side
TypeScript's error recovery, not the runner's parser, decides whether a focus call exists. This plan keeps that
behaviour, because it follows the SPEC, and step 11 names it in `docs/LIMITS.md` as a residual. Whether such a side
should fall back to the line reader instead is a SPEC question, listed under Risks.

**Which calls count as a focus** follows the line reader's rule (`parseJsTestCall` in `signals/testLines.ts`), read on
the syntax tree in place of a line. The rule is applied to every `CallExpression` C:

- C's callee is a plain root identifier followed only by `.name` property accesses. Every word is read by its source
  text, so a word written with an escape (`it.only(`) is not read, as `isPlain` in `testIndex/constAliases.ts`
  already refuses one for an alias.
- **The callee shapes the rule does not read** (G2-1), each a runnable focus that gives no record: a `?.` anywhere in
  the chain or on C itself (`it?.only(`, `it.only?.(`); element access (`it["only"](`); a parenthesized, asserted or
  comma callee (`(it.only)(`, `(it as any).only(`, `(0, it.only)(`); a non-null assertion in the chain (`it!.only(`);
  and a call or tagged template inside the chain (``it.only.each`table`(…)``). The line reader reads none of them
  either: `parseLiteralJsTestCall` (`signals/testLines.ts`) reads a head word, then only `.word` members, then blanks
  and `(`. So leaving them unread follows the SPEC's non-goal on spellings neither reader reads today. They are
  residuals of the indexed path, and step 11 names them in `docs/LIMITS.md` and keeps residual 15 wide enough to cover
  them. Whether the index path should read any of them is a change of the SPEC's scope (Risks).
- The root is a line-reader head word (`it`, `test`, `describe`, `context`, `specify`, `fit`, `fdescribe`). Or it is a
  same-file top-level `const` alias from `readConstAliases`, substituted the way `blockCall` substitutes it: the alias's
  root, then its members, then the call's own members.
- **A `fit` or `fdescribe` root is a focus whatever members follow it** (G1-1). This covers bare `fit(`, `fit.each(t)(`,
  `fdescribe.each(t)(`, `fit.skip(` and `fit.concurrent(`. The line reader starts the token at `only` for a
  `JS_ONLY_HEADS` head and never overwrites it (`testLines.ts`, `parseLiteralJsTestCall`). The index's `TEST_WORDS` also
  gives `fit` the `only` modifier whatever follows (`testIndex/blocks.ts`).
- For any other root, the first member that bears a token decides, as `tokenOf` does today. The call is a focus only
  when that token is `only`. A skip head (`xit`, `xdescribe`, …) is never a focus, and neither is a chain whose first
  token-bearing member is a skip (`it.skip.only`).
- The kind is `describe` for a `describe`, `context` or `fdescribe` root, and for a `test` root whose first member is
  `describe`. Every other root gives `test`.

Every call expression is checked, including one that is the callee of another call. The line reader reads
`it.only.each(t)("n", fn)` from its inner call `it.only.each(t)`, and the plain-chain rule above matches exactly that
inner call. The outer call's callee is a call, so it never matches, and nothing is counted twice.

**The record's name is the name text the block index records** (G1-4, and the SPEC's Assumption on names that are not a
plain string). Starting at C, the walk climbs while the parent is a `CallExpression` whose callee is the current node.
The name comes from the first argument of the outermost call reached (`it.only.each(t)("n", fn)` gives the name of
`"n"`, not of `t`). It is `nameFromArgument(argument, each, sourceFile).name`, where `each` is true when the effective
chain (after alias substitution) holds an `each` or `for` member, as `blockCall` passes it. When the outermost call has
no argument, the name is the empty string. So, on the indexed path, renaming a focused `.each` test gives a signal, and
editing only its table gives none. That is the SPEC's Constraint that a focused block whose own name changes gives one.
The line reader names the same call after the table. This difference is new on the indexed path; Risks names it for the
corpus comparison. The line is `lineOf(C.getStart(sourceFile))`, which is also the line where the outermost call starts.

Recording the focus adds no parse and no second walk. It is one extra check per call expression in `walkTestFile`, and
each chain node belongs to exactly one callee chain. Only the innermost call of a call chain has a plain-chain callee,
so only that call climbs. The time therefore stays linear. `packages/core/src` stays pure.

Grill findings and where each is addressed:

- G1-1 → the `fit`/`fdescribe` bullet above; step 3; step 10 tests `fit.each`, `fdescribe.each` and `fit.skip`.
- G1-2 → step 11 keeps the `fit` helper false-positive sentence in "What TI04 misses", widened to any call position in
  an indexed file; Risks names it for the corpus comparison.
- G1-3 → the "Indexed" paragraph above; step 11 names the syntax-error residual; Risks carries the SPEC question.
- G1-4 → the naming paragraph above takes the outer call's name, as the block index does; step 3; step 10 tests it.
- G1-5 → step 11 keeps "at most 20 signals per file" stated for every file, apart from the 400-character and
  5000-line caps.
- G2-1 → the "callee shapes the rule does not read" bullet above; step 3 refuses them by name; step 10 pins that each
  gives no focus record; step 11 names them as residuals of the indexed path in `docs/LIMITS.md` and in the residual
  sentence of `docs/THREAT-MODEL.md` residual 15; Risks carries the SPEC-scope question.
- G2-2 (proceed) → the name climb stays as step 3 writes it.

## Applied lessons

- none — `check-lessons-index.mjs --verdict` printed `NO_CANON` this run: this project has no promoted lessons in
  `pharn/memory-bank/lessons-learned.md` yet, so there is nothing to apply.

## Steps

1. Move the member-token rule to the shared root module. `JsToken`, `JS_SKIP_WORDS`, `JS_ONLY_WORD` and `tokenOf` move
   from `signals/testLines.ts` to `jsTestNames.ts`, and `tokenOf` is exported as `jsMemberToken`. `testLines.ts` imports
   them and re-exports `JsToken` and `JS_ONLY_WORD`, so `ti04.ts` and every other importer reads them as before. The
   test index can then use the rule without depending on `signals`, and no spelling is typed twice.
2. Export `nameFromArgument` from `testIndex/blocks.ts`. Nothing else in that file changes.
3. Add `testIndex/focus.ts`. It holds the `TestFocus` type (`{ kind: "test" | "describe"; name: string; line: number }`)
   and `focusCall(call, sourceFile, aliases)`, which returns `{ kind, name }` or `null` under the rule in Approach:
   - the plain-chain test on the callee, which returns `null` for every callee shape the Approach lists as unread: a
     `questionDotToken` on C or on any link, an element access, a parenthesized, `as`, type-assertion, comma or
     non-null node, a call or tagged template inside the chain, and a word whose source text is not its plain name;
   - the `fit`/`fdescribe` root as a focus whatever members follow it;
   - the first token-bearing member deciding for every other root;
   - the climb to the outermost call for the name, with `each` set from the effective chain.

   Its doc comment names the unread callee shapes and points at `docs/LIMITS.md`. It reads no `ts.` value at module
   level, because the Action loads TypeScript lazily.
4. In `testIndex/walk.ts`, call `focusCall` for every `CallExpression`, whether or not it opens a block, and push a
   record with `lineOf(node.getStart(sourceFile))`. `WalkResult` gains `focus: TestFocus[]`, in source order. Drafts,
   mocks, ranges, imports and runner names do not change. The source file is parsed with parent nodes set
   (`testIndex/parse.ts`), so the climb can read `node.parent`.
5. In `testIndex/indexTestFile.ts`, `indexTestFileWithImports` returns `focus` on a parsed file only (an empty list when
   there is none), whatever its `syntaxErrors` count up to the refusal cap, and never on a refusal. `indexTestFile` and
   `TestIndexResult` stay as they are.
6. In `signals/testPairs.ts`, the ok branch of `SideIndex` carries the JS/TS side's `focus`. `TouchedTests` gains an
   optional `jsFocus: ReadonlyMap<string, { base: readonly TestFocus[]; head: readonly TestFocus[] }>`, keyed by head
   path. It has an entry for a compared JS/TS file whose two sides indexed (`base.ok && head.ok`), and for an added
   JS/TS file whose head indexed (base `[]`). It is absent when empty and never in the report. Its doc comment says that
   only TI04 reads it. Nothing else in the returned object changes.
7. In `signals/ti04.ts`, the signature becomes `detectTI04(diff, mode, aliases?, focus?)`. The existing guards (no
   hunks, binary, not a test file, not JS/TS) stay first. For a file whose `file.path` is in `focus`:
   - build the base identity set (`kind + "\0" + name`);
   - push one signal (same `id`, severity `mode`, path, `DETAIL`) per head record whose identity is absent, at most one
     per line;
   - skip the line reader for that file.

   For every other file, today's loop runs unchanged. `capFindings` and the final sort stay. Rewrite the doc comment to
   say which path decides when. Keep `TI04_TAIL_TRIGGERS`, which the fallback and the cut rule still read.
8. In `check.ts`, pass `touched?.jsFocus` as the fourth argument of `detectTI04`. Update the comment above
   `ti03AliasMaps` so it says that TI04 reads the alias maps only on its fallback.
9. Deletion check: after steps 1 to 8, look for line-reading code that nothing uses any more. Discovery this run found
   none. The fallback still uses `parseJsTestCall`, the alias maps, `TI04_TAIL_TRIGGERS` and `tailAliasNames`, so no
   deletion is planned. If the build finds an unused export in a file listed below, it removes it.
10. Add `packages/core/test/test-index-focus.test.ts`. It indexes inline texts with `indexTestFileWithImports` and
    asserts the `focus` records:
    - Each of the SPEC's ten spellings gives one record of the right kind, name and line in three positions: at the
      start of a line, after another statement, and wrapped over two lines.
    - `fit.each(t)("n", fn)`, `fdescribe.each(t)("n", fn)` and `fit.skip("n", fn)` each give one record (G1-1).
    - `it.only.each(t)("n", fn)` gives one record named like the block index's name for that test. A text that differs
      only in the outer name gives a different record name. A text that differs only in the table gives the same one
      (G1-4).
    - A non-test call `expect(fit(points))` in a test body gives one record. This pins the widened false positive that
      step 11 documents (G1-2).
    - A text with one syntax error that the index still parses gives its focus records (G1-3).
    - An alias call gives one record, and a changed alias declaration alone changes the record.
    - Strings, templates and comments give none. So do `suite.only`, `it.skip.only`, `xit.only`, `solver.fit(x)` and an
      alias bound twice.
    - Each unread callee shape gives no record (G2-1): an escaped head (`it.only(`), an optional chain
      (`it?.only(`) and an optional call (`it.only?.(`), element access (`it["only"](`), a parenthesized callee
      (`(it.only)(`), a comma callee (`(0, it.only)(`), a non-null assertion (`it!.only(`) and a tagged-template `each`
      (``it.only.each`table`(…)``).
    - A refusal has no `focus` key.
    - Blocks, mocks and aliases match a run that ignores `focus`.

    Focus markers are built from parts, and no line is longer than 400 characters.
11. Docs.
    - In `docs/LIMITS.md`, rewrite "What TI04 misses" to the AC-13 wording. TI04 compares the focus the JS/TS test
      index records at the merge base and at `HEAD`, per kind and own name. It reads diff lines only for a file whose
      base or head index is unknown.
    - Name these residuals there:
      - the index parses by file extension (a runner that compiles `.ts` as TSX);
      - text run through `eval` and `new Function`;
      - V8's HTML-like comments;
      - a focus copied onto a second block of the same kind and name;
      - a side the index parsed with up to ten syntax errors, where TypeScript's error recovery decides whether a focus
        call exists (G1-3);
      - the callee shapes the index does not read in an indexed file, though each runs as a focus (G2-1): a word
        written with an escape, an optional chain or optional call, element access, a parenthesized, asserted or comma
        callee, a non-null assertion, and a tagged-template `each`; the line reader does not read them either, so a
        file with an unknown index misses them too;
      - a file with an unknown index keeps the line reader's misses: the start of a line, the removed-line excuse, the
        400-character and 5000-line caps of the kept text, and a focus that only an alias declaration adds.
    - Keep the false-positive sentence about a helper named `fit` (G1-2), widened. In an indexed file, a call to a
      function named `fit` or `fdescribe` anywhere in the code (`expect(fit(points))`), not only at the start of a
      line, gives TI04 unless the base had a focus of the same kind and name. In a file with an unknown index, it fires
      at the start of a line, as today.
    - Keep "at most 20 signals are given per file" stated for every file, indexed or not, in its own sentence apart
      from the kept-text caps (G1-5).
    - Keep the "JS/TS only" bullet as it stands.
    - In the TI03 "Forms at the start of a line" bullet, limit the alias-declaration focus miss to a file whose index
      is unknown, and keep the words "TI04 reads call lines only".
    - In `docs/THREAT-MODEL.md`, revise residual 15 to the AC-14 wording. Keep its opening `15. **TI03 and TI04` and
      the setup-file names other doc tests pin. Its residual sentence keeps the general clause that a PR can write a
      focused-run marker in a form the scans and the index do not read, and names as examples both the parse-mode
      forms AC-14 requires (a runner that compiles `.ts` as TSX, text run through `eval` or `new Function`, V8's
      HTML-like comments) and the unread callee shapes (an escaped word, an optional chain, element access, a
      parenthesized or comma callee), so it covers every residual LIMITS names (G2-1). The removed-line excuse stays
      only for a file whose index is unknown.
    - In `CHANGELOG.md`, add one entry under `## [Unreleased]` → `### Changed` naming TI04, the test index and
      CORE-426.
12. Run `pnpm build` to rebuild `packages/action/dist/index.js` (AGENTS.md rule 7), then `pnpm lint` and `pnpm test`.

## Files

- `packages/core/src/jsTestNames.ts` — gains `JsToken`, `JS_SKIP_WORDS`, `JS_ONLY_WORD` and `jsMemberToken` (moved from testLines.ts)
- `packages/core/src/signals/testLines.ts` — imports the moved token rule and re-exports `JsToken` and `JS_ONLY_WORD`; behaviour unchanged
- `packages/core/src/testIndex/blocks.ts` — exports `nameFromArgument`; nothing else changes
- `packages/core/src/testIndex/focus.ts` — new: `TestFocus` and `focusCall`, the index's focus reading (fit/fdescribe with any members; outer-call name; unread callee shapes refused and named in its doc comment)
- `packages/core/src/testIndex/walk.ts` — records a focus per focusing call in the existing walk; `WalkResult.focus`
- `packages/core/src/testIndex/indexTestFile.ts` — `indexTestFileWithImports` returns `focus` on a parsed file
- `packages/core/src/signals/testPairs.ts` — carries each JS/TS side's focus; `TouchedTests.jsFocus` for decidable files
- `packages/core/src/signals/ti04.ts` — decides from `jsFocus` where present, else today's line reader; doc comment
- `packages/core/src/check.ts` — passes `touched?.jsFocus` to `detectTI04`; comment
- `packages/core/test/test-index-focus.test.ts` — new unit test of the focus records, the unread callee shapes included (not an AC test)
- `docs/LIMITS.md` — "What TI04 misses" rewritten with the residuals (the unread callee shapes included), the widened `fit` helper sentence and the 20-signal cap; TI03 alias-declaration clause narrowed
- `docs/THREAT-MODEL.md` — residual 15 revised; its residual sentence covers the parse-mode forms and the unread callee shapes
- `CHANGELOG.md` — one `### Changed` entry under Unreleased
- `packages/action/dist/index.js` — rebuilt by `pnpm build`

### Explicitly not touched

- `schema/report.v2.json`, `packages/core/src/report.ts` — no schema, field or message-code change
- `packages/core/src/signals/registry.ts` — TI04's id, fix, accept rule and message text stay
- `packages/core/src/testIndex/types.ts` — `TestIndex`, `TestBlock` and `MAX_TEST_INDEX_SYNTAX_ERRORS` stay; the focus list lives beside them
- `packages/core/src/testIndex/constAliases.ts` — the alias rule is reused as is
- `packages/core/src/testIndex/parse.ts` — already parses with parent nodes set
- `packages/core/src/signals/ti03.ts`, `packages/core/src/signals/ti03Pairs.ts`, `packages/core/src/signals/ti03Aliases.ts` — TI03 and the alias maps stay
- `packages/core/src/signals/tailTriggers.ts`, `packages/core/src/diff/` — the tail scan and the cut keep their behaviour
- `packages/core/src/signals/ti01.ts` — deleted-file indexing ignores the new field
- `packages/node-io/`, `packages/cli/src/`, `packages/action/src/` — no new I/O; gathering stays as it is
- `fixtures/test-integrity/TI04/` — no fixture added or changed: the regression digests enumerate that directory
- `packages/core/test/ac-ti03const-docs.test.ts`, `packages/core/test/ac-switched-off-docs.test.ts` — their pinned phrases are kept by the doc edits
- `docs/checks/test-integrity.md`, `docs/output.md`, `docs/PRECISION.md` — their TI04 wording stays true; not in the SPEC's scope
- `packages/action/dist/typescript.js`, `packages/action/src/vendored-typescript-pin.ts` — no `typescript5` change

## Acceptance mapping

- AC-1 (alias declaration only, block and warn) → steps 3 to 7. The head index reads `f(...)` through
  `const f = it.only` as a focused test `a` at line 2. The base reads `const f = it`, so it has no focus. The result is
  one signal with `DETAIL` and the TI04 fix, and the registry message, all unchanged.
- AC-2 (after another statement; wrapped over two lines) → step 4 reads every call expression. The line is the call's
  start (`getStart`), which is the line of `it` for a wrapped call. A newline and blanks between `it` and `.only` are
  trivia, not one of the unread callee shapes, so the wrapped call is read.
- AC-3 (ten spellings after `setup();`) → step 3's rule. Any member words are allowed, and the first token-bearing
  member decides (`it.only.failing`, `it.concurrent.only`, `test.describe.only`). `fit` and `fdescribe` are focus heads
  whatever follows. `context` and `specify` are head words.
- AC-4, AC-5 (padded past character 400 or line 5000) → the index parses the full head text from `testSources`, and the
  kept diff lines are not read for an indexed file. `TEST_INTEGRITY_TEXT_TRUNCATED` is untouched.
- AC-6 (template literal, block comment, added file) → the syntax tree has no call there. No diff line is read for an
  indexed file or an indexed added file.
- AC-7 (split line; renamed suite) → the identity is kind plus own name, independent of the line and of the enclosing
  suite.
- AC-8 (focused test `a` becomes focused suite `a`) → the kind is part of the identity.
- AC-9 (added file) → `jsFocus` has the added file with base `[]`, so every head focus is new.
- AC-10 (five unknown-index variants) → a refused, dropped, too-large or missing side keeps the file out of `jsFocus`,
  so the line reader decides for `src/b.test.ts`. The twelve lines `const = ;` exceed the ten-error cap, so the index
  refuses them. `touched.unavailable` still feeds `TEST_INTEGRITY_INDEX_UNAVAILABLE`.
- AC-11 (25 focused tests on 25 lines) → 25 signals, then `capFindings` keeps lines 1 to 20.
- AC-12 (CLI, dirty working tree) → `gatherSources()` already reads `HEAD` from git objects, and steps 6 to 8 only
  consume the index built from that text.
- AC-13 → step 11, LIMITS (the required residuals, plus the unread callee shapes, which AC-13 does not forbid).
  AC-14 → step 11, THREAT-MODEL (the required parse-mode forms in the residual sentence, beside the unread callee
  shapes). AC-15 → step 11, CHANGELOG.

## Risks & open questions

- The deletion clause of the SPEC's Scope ("the line-reading code that nothing uses after the change is deleted") is
  expected to delete nothing, because the fallback keeps every line-reading piece. Step 9 checks this at build time. The
  grill should confirm the reading.
- Superset spellings: the syntax tree also reads forms the line reader does not, such as blanks or comments between
  chain members (`it /* x */ .only(`), type arguments (`it.only<T>(`) and a newline before `.only`. These are real
  focuses, so a finding there is true, but they are new readings. The corpus comparison may differ in principle, and the
  PR body lists any difference, as the Constraints ask.
- Unread callee shapes (G2-1): an escaped word, `?.` in the chain or on the call, element access, a parenthesized,
  asserted or comma callee, a non-null assertion and a tagged-template `.each` each run as a focus, and neither reader
  records them. This keeps parity with the line reader (`parseLiteralJsTestCall` reads a head word, `.word` members,
  then `(`), as the SPEC's non-goal asks, and step 11 now names them as residuals in LIMITS and covers them in the
  residual sentence of THREAT-MODEL residual 15, so the docs do not claim that TI04 catches every spelling TypeScript
  parses. Open question for the supervisor, as a SPEC change and not a choice of this plan: should the index path read
  some of them (the parser already decodes escapes, and a parenthesized or comma callee unwraps cheaply)? Reading any of
  them would be a new reading beyond the line reader and a possible corpus difference.
- Widened false positive (G1-2): in an indexed file, a call to a local function named `fit` or `fdescribe` anywhere
  (`expect(fit(points))`, `const m = fit(data)`) gives a TI04 signal when the base had no focus of that kind and name.
  The line reader fires only when such a call starts a line. This is a possible corpus difference, and the PR body
  lists it if it appears. Requiring block-like arguments for `fit` and `fdescribe` would remove it, but would leave the
  SPEC's Scope (every spelling the line reader reads, wherever the call stands). That choice belongs to the supervisor
  as a SPEC change, not to this plan.
- Syntax errors (G1-3): a side the index parsed with 1 to 10 syntax errors decides by the index, as the SPEC's
  definition of "indexed" says. TypeScript's error recovery can then hide or invent a focus call where the runner's
  parser would differ, and no diff line backstops it. LIMITS names this. Whether such a side should fall back to the line
  reader instead (for example, when `syntaxErrors > 0`) is a SPEC question for the supervisor.
- `.each` naming (G1-4): on the indexed path, a focused `.each` test is named after its outer call, as the block index
  names it. The line reader names it after its table. So, on the indexed path, a rename of a focused `.each` test gives a
  signal and a table-only edit gives none, while the fallback keeps the line reader's behaviour. This is a possible
  corpus difference, and the PR body lists it if it appears.
- Name climb (G2-2, triaged proceed): the climb passes any parent call whose callee is the current node, while
  `blockCall` accepts a call link only after a callable member. For a shape like `it.only("a", fn)()` the record takes
  the outer call's name while the block index records no block. Base and head use the same rule, so identity stays
  consistent and no finding is lost.
- The focus reading has no option-object form (`{ only: true }`) and no `suite.only`, as the SPEC's non-goals say. The
  index's block reader knows `suite`, but the focus rule follows the line reader's head words on purpose.
- Two focus calls on one line give one signal (dedupe per line), matching the line reader's one finding per line. Two
  focused blocks of one identity at `HEAD` against none at base give one signal per line, as the line reader did.
- A file whose head indexed but whose base side is unknown falls back to the line reader, as the SPEC's Assumptions say.
  The line reader's misses stay there, and LIMITS names them.
- Test authors (next stage): this repository's own CI runs TI04 in mode block over the PR. Every focus marker in a test
  source must be built from parts, and no line may be longer than 400 characters. The AC-4 padding and the AC-5 5001
  lines are built at run time. AC-10's over-size head text must be built so that the diff still shows `it.only("b"` as an
  added line.
