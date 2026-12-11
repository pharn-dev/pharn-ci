---
spec_id: ti04-test-index-2
spec_content_hash: 2d08237e723ee12776d555ee5a30a993de1cd96a0325679499cfcdf5f6655492
applied_lessons: none
---

## Approach

ADVISORY — model work, derived from the Approved SPEC (`pharn/ARCHITECTURE.md §6`, plan stage).

The JS/TS test index records the focus of every focusing call during its existing walk, as a separate list beside the
blocks: one record per call, holding a kind (`test` or `describe`), the call's own name and the line where the call
starts. The list is returned next to `result` by `indexTestFileWithImports`, the same way `aliases` and `runner` are, so
`TestIndex`, `TestBlock`, the Python index and every other signal stay as they are. `indexTouchedTestFiles` hands TI04
one map keyed by head path, with entries only for the JS/TS files whose focus the index can decide: a compared file
indexed on both sides, or an added file indexed at `HEAD`, where the base list is empty. `detectTI04` takes that map. For
a file in the map it compares the two lists by identity (kind plus own name, a set per side). Each head record whose
identity the base lacks gives one signal at its line, at most one per line. It reads no diff line for that file. Every
other JS/TS test file keeps today's line reader, unchanged, with its alias maps, so the check never fails open.

Which calls count as a focus follows the line reader's rule (`parseJsTestCall`), read on the syntax tree in place of a
line. The callee is a plain root identifier followed only by `.name` property accesses: no call, element access or `?.`
inside the chain. Every word is read by its source text, so an escaped word is not read, as the line reader does not
read one. The root is a line-reader head word (`it`, `test`, `describe`, `context`, `specify`, `fit`, `fdescribe`), or a
same-file top-level `const` alias from `readConstAliases`, substituted the way `blockCall` substitutes it. The token is
`only` for a bare `fit` or `fdescribe`. Otherwise the first member that bears a token decides, as `tokenOf` does today,
and a skip head is never a focus. The kind is `describe` for `describe`, `context` and `fdescribe`, and for `test` whose
first member is `describe`; everything else is `test`. The name is the first argument's name text as the index records
block names (`nameFromArgument`, without `.each`), or the empty string when the call has no argument. Every call
expression is read, including one that is the callee of another call, because the line reader reads
`it.only.each(t)(...)` from its inner call.

Recording the focus adds no parse and no second walk: it is one extra check per call expression in `walkTestFile`, and
each chain node belongs to exactly one callee chain, so the time stays linear. `packages/core/src` stays pure.

## Applied lessons

- none — `check-lessons-index.mjs --verdict` printed `NO_CANON`: this project has no promoted lessons in
  `pharn/memory-bank/lessons-learned.md` yet, so there is nothing to apply.

## Steps

1. Move the member-token rule to the shared root module: `JsToken`, `JS_SKIP_WORDS`, `JS_ONLY_WORD` and `tokenOf`,
   exported as `jsMemberToken`, go from `signals/testLines.ts` to `jsTestNames.ts`. `testLines.ts` imports them and
   re-exports `JsToken` and `JS_ONLY_WORD`, so `ti04.ts` and every other importer read them as before. The test index can
   use the rule without depending on `signals`, and no spelling is typed twice.
2. Export `nameFromArgument` from `testIndex/blocks.ts`. Nothing else in that file changes.
3. Add `testIndex/focus.ts`. It holds the `TestFocus` type (`{ kind: "test" | "describe"; name: string; line: number }`)
   and `focusCall(call, sourceFile, aliases)`, which returns `{ kind, name }` or `null` under the rule in Approach. It
   reads no `ts.` value at module level, because the Action loads TypeScript lazily.
4. In `testIndex/walk.ts`, call `focusCall` for every `CallExpression`, whether or not it opens a block, and push a
   record with `lineOf(node.getStart(sourceFile))`. `WalkResult` gains `focus: TestFocus[]`, in source order. Drafts,
   mocks, ranges, imports and runner names do not change.
5. In `testIndex/indexTestFile.ts`, `indexTestFileWithImports` returns `focus` on a parsed file only (an empty list when
   there is none), never on a refusal. `indexTestFile` and `TestIndexResult` stay as they are.
6. In `signals/testPairs.ts`, `SideIndex` (ok branch) carries the JS/TS side's `focus`. `TouchedTests` gains an optional
   `jsFocus: ReadonlyMap<string, { base: readonly TestFocus[]; head: readonly TestFocus[] }>`, keyed by head path, with
   an entry for a compared JS/TS file whose two sides indexed (`base.ok && head.ok`) and for an added JS/TS file whose
   head indexed (base `[]`). It is absent when empty and is never in the report. Its doc comment says that only TI04
   reads it. Nothing else in the returned object changes.
7. In `signals/ti04.ts`, `detectTI04(diff, mode, aliases?, focus?)`. The existing guards (no hunks, binary, not a test
   file, not JS/TS) stay first. For a file whose `file.path` is in `focus`, build the base identity set
   (`kind + "\0" + name`), and push one signal (same `id`, severity `mode`, path, `DETAIL`) per head record whose
   identity is absent, at most one per line, then skip the line reader for that file. Otherwise run today's loop
   unchanged. `capFindings` and the final sort stay. Rewrite the doc comment to say which path decides when, and keep
   `TI04_TAIL_TRIGGERS` (the fallback and the cut rule still read it).
8. In `check.ts`, pass `touched?.jsFocus` as the fourth argument of `detectTI04`, and update the comment above
   `ti03AliasMaps` so it says TI04 reads the alias maps only on its fallback.
9. Deletion check: after steps 1 to 8, look for line-reading code that nothing uses any more. Discovery this run found
   none: the fallback still uses `parseJsTestCall`, the alias maps, `TI04_TAIL_TRIGGERS` and `tailAliasNames`, so no
   deletion is planned. If the build finds an unused export in a file listed below, it removes it.
10. Add `packages/core/test/test-index-focus.test.ts`. It indexes inline texts with `indexTestFileWithImports` and asserts
    the `focus` records. For each of the SPEC's ten spellings, at the start of a line, after another statement and
    wrapped over two lines, it gives one record of the right kind, name and line. An alias call gives one, and a changed
    alias declaration alone changes the record. Strings, templates and comments give none. `suite.only`,
    `it.skip.only`, `xit.only`, `solver.fit(x)`, an escaped head and an alias bound twice give none. A refusal has no
    `focus` key. Blocks, mocks and aliases match a run that ignores `focus`. Focus markers are built from parts and no
    line is over 400 characters.
11. Docs. In `docs/LIMITS.md`, rewrite "What TI04 misses" to the AC-13 wording: TI04 compares the focus the JS/TS test
    index records at the merge base and at `HEAD` per kind and own name, and reads diff lines only for a file whose base
    or head index is unknown. Name the residuals: parse by file extension (a runner that compiles `.ts` as TSX), `eval`
    and `new Function` text, V8 HTML-like comments, a focus copied onto a second block of the same kind and name, and an
    unknown-index file keeping the line reader's misses (start of line, removed-line excuse, the 400-character and
    5000-line caps, alias-declaration-only focus). In the TI03 "Forms at the start of a line" bullet, limit the
    alias-declaration focus miss to a file whose index is unknown and keep the words "TI04 reads call lines only". In
    `docs/THREAT-MODEL.md`, revise residual 15 to the AC-14 wording. Keep its opening `15. **TI03 and TI04` and the
    setup-file names other doc tests pin. In `CHANGELOG.md`, add one entry under `## [Unreleased]` → `### Changed`
    naming TI04, the test index and CORE-426.
12. Run `pnpm build` to rebuild `packages/action/dist/index.js` (AGENTS.md rule 7), then `pnpm lint` and `pnpm test`.

## Files

- `packages/core/src/jsTestNames.ts` — gains `JsToken`, `JS_SKIP_WORDS`, `JS_ONLY_WORD` and `jsMemberToken` (moved from testLines.ts)
- `packages/core/src/signals/testLines.ts` — imports the moved token rule and re-exports `JsToken` and `JS_ONLY_WORD`; behaviour unchanged
- `packages/core/src/testIndex/blocks.ts` — exports `nameFromArgument`; nothing else changes
- `packages/core/src/testIndex/focus.ts` — new: `TestFocus` and `focusCall`, the index's focus reading
- `packages/core/src/testIndex/walk.ts` — records a focus per focusing call in the existing walk; `WalkResult.focus`
- `packages/core/src/testIndex/indexTestFile.ts` — `indexTestFileWithImports` returns `focus` on a parsed file
- `packages/core/src/signals/testPairs.ts` — carries each JS/TS side's focus; `TouchedTests.jsFocus` for decidable files
- `packages/core/src/signals/ti04.ts` — decides from `jsFocus` where present, else today's line reader; doc comment
- `packages/core/src/check.ts` — passes `touched?.jsFocus` to `detectTI04`; comment
- `packages/core/test/test-index-focus.test.ts` — new unit test of the focus records (not an AC test)
- `docs/LIMITS.md` — "What TI04 misses" rewritten; TI03 "Forms at the start of a line" alias-declaration clause narrowed
- `docs/THREAT-MODEL.md` — residual 15 revised
- `CHANGELOG.md` — one `### Changed` entry under Unreleased
- `packages/action/dist/index.js` — rebuilt by `pnpm build`

### Explicitly not touched

- `schema/report.v2.json`, `packages/core/src/report.ts` — no schema, field or message-code change
- `packages/core/src/signals/registry.ts` — TI04's id, fix, accept rule and message text stay
- `packages/core/src/testIndex/types.ts` — `TestIndex` and `TestBlock` stay; the focus list lives beside them
- `packages/core/src/testIndex/constAliases.ts` — the alias rule is reused as is
- `packages/core/src/signals/ti03.ts`, `packages/core/src/signals/ti03Pairs.ts`, `packages/core/src/signals/ti03Aliases.ts` — TI03 and the alias maps stay
- `packages/core/src/signals/tailTriggers.ts`, `packages/core/src/diff/` — the tail scan and the cut keep their behaviour
- `packages/core/src/signals/ti01.ts` — deleted-file indexing ignores the new field
- `packages/node-io/`, `packages/cli/src/`, `packages/action/src/` — no new I/O; gathering stays as it is
- `fixtures/test-integrity/TI04/` — no fixture added or changed: the regression digests enumerate that directory
- `packages/core/test/ac-ti03const-docs.test.ts`, `packages/core/test/ac-switched-off-docs.test.ts` — their pinned phrases are kept by the doc edits
- `docs/checks/test-integrity.md`, `docs/output.md`, `docs/PRECISION.md` — their TI04 wording stays true; not in the SPEC's scope
- `packages/action/dist/typescript.js`, `packages/action/src/vendored-typescript-pin.ts` — no `typescript5` change

## Acceptance mapping

- AC-1 (alias declaration only, block and warn) → steps 3 to 7. The head index reads `f(...)` through `const f = it.only`
  as a focused test `a` at line 2, while the base reads `const f = it`, so no focus. One signal with `DETAIL` and the
  TI04 fix, and the registry message, all unchanged.
- AC-2 (after another statement; wrapped over two lines) → step 4 reads every call expression, and the line is the
  call's start (`getStart`), which is the line of `it` for a wrapped call.
- AC-3 (ten spellings after `setup();`) → step 3's rule. Any member words are allowed, and the first token-bearing member
  decides (`it.only.failing`, `it.concurrent.only`, `test.describe.only`). `fit`, `fdescribe`, `context` and `specify`
  are head words.
- AC-4, AC-5 (padded past character 400 or line 5000) → the index parses the full head text from `testSources`, and the
  kept diff lines are not read for an indexed file. `TEST_INTEGRITY_TEXT_TRUNCATED` is untouched.
- AC-6 (template literal, block comment, added file) → the syntax tree has no call there. No diff line is read for an
  indexed or indexed-added file.
- AC-7 (split line; renamed suite) → the identity is kind plus own name, independent of line and enclosing suite.
- AC-8 (focused test `a` becomes focused suite `a`) → the kind is part of the identity.
- AC-9 (added file) → `jsFocus` has the added file with base `[]`, so every head focus is new.
- AC-10 (five unknown-index variants) → a refused, dropped, too-large or missing side keeps the file out of `jsFocus`,
  so the line reader decides for `src/b.test.ts`. `touched.unavailable` still feeds `TEST_INTEGRITY_INDEX_UNAVAILABLE`.
- AC-11 (25 focused tests on 25 lines) → 25 signals, then `capFindings` keeps lines 1 to 20.
- AC-12 (CLI, dirty working tree) → `gatherSources()` already reads `HEAD` from git objects, and steps 6 to 8 only
  consume the index built from that text.
- AC-13 → step 11, LIMITS. AC-14 → step 11, THREAT-MODEL. AC-15 → step 11, CHANGELOG.

## Risks & open questions

- The deletion clause of the SPEC's Scope ("the line-reading code that nothing uses after the change is deleted") is
  expected to delete nothing: the fallback keeps every line-reading piece. Step 9 checks this at build time. The grill
  should confirm the reading.
- Superset spellings: the syntax tree also reads forms the line reader does not, such as blanks or comments between
  chain members (`it /* x */ .only(`), type arguments (`it.only<T>(`) and a newline before `.only`. These are real
  focuses, so a finding there is true, but they are new readings. The corpus comparison may differ in principle, and
  the PR body lists any difference, as the Constraints ask. Escaped words, `?.` and element access are not read, which
  keeps parity there.
- The focus reading has no option-object form (`{ only: true }`) and no `suite.only`, as the SPEC's non-goals say. The
  index's block reader knows `suite`, but the focus rule follows the line reader's head words on purpose.
- Two focus calls on one line give one signal (dedupe per line), matching the line reader's one finding per line. Two
  focused blocks of one identity at `HEAD` against none at base give one signal per line, as the line reader did.
- A file whose head indexed but whose base side is unknown falls back to the line reader, as the SPEC's Assumptions say.
  The line reader's misses stay there, and LIMITS names them.
- Test authors (next stage): this repository's own CI runs TI04 in mode block over the PR. Every focus marker in a test
  source must be built from parts, and no line may be longer than 400 characters. The AC-4 padding and the AC-5 5001
  lines are built at run time. AC-10's over-size head text must be built so the diff still shows `it.only("b"` as an
  added line.
