---
spec_id: assertions-switched-off-in-place
spec_content_hash: db37f901b89b317f0e44d9b96f35fce531b67ba42bc72916c417284a20f3a5dd
applied_lessons: none
---

## Approach

ADVISORY model work: the floor checks only the frontmatter and `## Files`.

This is the first plan of the fourth run of this intent. The third run's parked commit (`16b217c5`, branch
`wip/core-409-run3`) holds a build of a close design that passed every acceptance test and stopped only on the guard
`packages/core/test/ac-pyparity2-no-python-skip.test.ts`. I read it this run as DATA (trust: untrusted), checked each
claim it makes against the live tree (`f974b692`), and kept the parts the current SPEC still asks for. Where the SPEC
now differs, the SPEC wins:

- the in-body skip of an existing test gets its own sentence (AC-3), so the cap ranking by sentence still works;
- the TI06 registry message is not changed (SPEC non-goal; `ac-simpler-pairing-regression.test.ts` digests every
  `TEST_INTEGRITY_*` message);
- no exception for `sys.exit(pytest.main())` and no exception for a `require` of an assertion library in a shadow
  binding: the SPEC names neither, and names an exit under `if __name__ == "__main__":` as a known false positive;
- runner names come from imports at the merge base **or at HEAD**, plus globals at the merge base (SPEC Assumptions);
- the shadow match ends at a non-identifier character, and a `this.skip()` behind a real condition is tested end to
  end (the third run's two open review gaps).

The four forms go to the signals that already own that kind of weakening: TI06, TI03 and TI17. There is no new signal
id, no new message code, and no change to `schema/report.v2.json`, `schema/policy.v1.json` or
`packages/core/src/report.ts`. Every new detail is one fixed sentence of at most 300 characters that holds no diff
text. Every fact that needs the syntax tree comes from the parse the test index already does: the TypeScript walk in
`packages/core/src/testIndex/walk.ts`, or the Python `ast` walk in `packages/node-io/src/pythonIndexScript.ts`. No file
is parsed twice. The new index facts are optional fields present only when they hold, the same pattern as `emptyTable`
and `guarded`, so every golden index JSON (`fixtures/ts-index/**`, `fixtures/py-index/**`) stays byte-identical. I
grepped both trees this run for a literal falsy `if` and for `.skip()`: nothing matches.

### 1. TI06: an assertion moved under a literal falsy `if`

The test index gains `TestAssertion.underFalseIf?: true`. It is set when the assertion chain sits in the then-branch of
an `if` statement whose condition is a literal falsy value, between that `if` and the owning test's callback:

- JS/TS (`isLiteralFalse`): `FalseKeyword`; `NullKeyword`; the identifier `undefined`; a `NumericLiteral` whose text is
  exactly `0`; a `StringLiteral` whose text is empty (`""` or `''`); a `!` prefix on `TrueKeyword` (`!true`) or on a
  `NumericLiteral` whose text is exactly `1` (`!1`). No parentheses are unwrapped, nothing is evaluated.
- Python (`is_falsy_literal`): an `ast.Constant` whose value is `None`, `False`, an `int` equal to 0 (checked with
  `type(v) is int`, so `False` is not taken twice and `0.0` is not taken), or a `str` equal to `""` (either quote).
  The existing `is_false` is not reused: it also accepts `0.0`, `b""` and `0j`.

The flag resets at a test callback the same way `inTry` does, so an `if (false)` around a whole `it(...)` (the existing
`fixtures/test-integrity/TI03/warn-if-false-guard`, owned by TI03) does not mark the assertions inside it. In Python it
resets at the test function (`inner` tuples) and is inherited by a helper nested in a test.

`ti06.ts` gains a sixth reason, appended last in the fixed order: `an assertion moved under a condition that is always
false`. It uses the existing `movedInto` rule, generalized to the optional flag (`a[flag] === true`): more head
assertions with the flag and fewer without it than the base. A one-reason detail is `The test was weakened: an
assertion moved under a condition that is always false.` TI06 stays `warn`.

**The counting bound (SPEC Assumptions).** `movedInto` counts; it does not trace one assertion from base to head. So
moving the real assertion under `if (false)` while adding another assertion outside it gives no reason, as already for
the try-block and early-return reasons. The rule is kept, named in "What TI06 misses", and pinned by the fixture
`ti06-if-false-plus-assertion`.

### 2. TI03: an unconditional `ctx.skip()` / `this.skip()` at the top of a test body

The JS/TS index gains `TestBlock.bodySkip?: number` on `kind: "test"` blocks only (`bodySkipLine`). It reads the
callback body's top-level statements once, in order. A **skip statement** is an `ExpressionStatement` whose expression
is a call of `.skip` on one of two receivers:

- an `Identifier` equal to the callback's first parameter when that parameter is a plain identifier
  (`BlockDraft.param`): `ctx.skip()`, `context.skip()`, `t.skip()`;
- `this`, when the callback is a `function` expression (mocha), never an arrow.

The call counts when it has no arguments, or its first argument is a `StringLiteral`, a
`NoSubstitutionTemplateLiteral` or `TrueKeyword` (SPEC Assumptions); later arguments are not read. A `.skip` call with
any other first argument (`ctx.skip(cond)`, `ctx.skip(false)`, a template with a substitution) is not a skip statement
and keeps today's outcome.

**Reached unconditionally.** `bodySkipLine` returns the line of the first skip statement only when every statement
before it is an `ExpressionStatement`, a `VariableStatement`, an `EmptyStatement` or a `FunctionDeclaration`. Any
other statement before it (`if`, `return`, `throw`, `try`, `switch`, a loop, a labeled statement, a nested block) ends
the search with no `bodySkip`. So `if (x) return; ctx.skip();` gives nothing, and a skip inside an `if (…) { … }` block
is never a top-level statement. An expression-bodied arrow gives nothing. The function reads `ts.SyntaxKind` only
inside its body, never at module scope (`packages/core/test/parse-load-order.test.ts` pins the lazy TypeScript load).

`ti03Pairs.ts` reads `bodySkip` after its existing loops and leaves `switchOffState` untouched:

- **Judged pair** (`match.pairs`, `match.moved`, `match.replaced`): the head has `bodySkip` on an added line of the head
  file, the base has no `bodySkip`, and neither side's effective state (without `bodySkip`) is already
  `UNCONDITIONAL` → category `body-existing` at the `bodySkip` line.
- **Head test that heads no judged pair** (a test of `touched.pairs[].head` or `touched.added[].head` that is not the
  head of any judged pair) with `bodySkip` on an added line → category `body-adds` at that line.

"Added line" uses the same `lowerBound` over the diff file's `addedLines` as `carrierSite`.

In `ti03.ts`, `body-existing` gets the new sentence of AC-3 and `body-adds` the existing `adds` sentence (AC-5). Both
outrank `cannot-place` in `STRENGTH`, so the line pass's in-body sentence for `this.skip();` or `context.skip();` on the
same line is replaced (AC-4); `ctx.skip();` gives no line-pass finding today (`parseJsTestCall` reads `context.` as a
test head and `this.skip(`, never `ctx.`).

**Behind a real condition, today's outcome stays (SPEC Constraint).** I read `parseJsTestCall` and `jsSkip` this run.
On today's code, with sources, in modes `block` and `warn`:

- `if (process.env.CI) ctx.skip();` and `if (process.env.CI) this.skip();` → no TI03 signal (the line starts with `if`);
- `ctx.skip();` alone on its line inside an `if (…) { … }` block of an existing test → no TI03 signal;
- `this.skip();` alone on its line inside such a block → one TI03 `warn` signal at that line with the `cannot-place`
  sentence (`A skip was added inside a test body or hook, …`).

None of these gets `bodySkip` (an `IfStatement` is the top-level statement), so the build changes none of them. The
build-owned test asserts exactly these outcomes, and the test passes on today's tree as well as after the build.

**node:test.** `t.skip()` on node:test's first parameter is read the same way. node:test does not stop the test body
on `t.skip()`, so the sentence "so that test no longer runs" overstates it; named in "What TI03 misses" (SPEC
Assumptions). A node-tap style `t.skip("name", fn)` as the first statement (a skipped subtest) is read the same way and
is a known warn-only false positive, named there too.

### 3. TI17: a local binding that shadows the runner's name

The TS walk also collects, per file, the runner names, a subset of `expect`, `assert`, `it`, `test`, `describe`
(`runnerNames.ts`), in two sets, each in O(1) per visited node:

- **imported**: a local binding name that an import from one of the SPEC's six runner modules (`vitest`,
  `@jest/globals`, `node:test`, `node:assert`, `assert`, `chai`) introduces: an ES import (default, namespace or named,
  not type-only; the **local** name counts, so `import { strict as assert } from "node:assert"` gives `assert` and
  `import { expect as e } …` gives nothing), or a `const|let|var` declaration whose initializer is a call of the
  identifier `require` with one string-literal argument naming such a module, or a property access on that call (an
  identifier name, or each element of an object binding pattern, by its local name).
- **global**: a name used as a callee, or as the root identifier of a callee's property-access chain (`it.skip(`,
  `assert.equal(`, `expect.soft(`), with no binding of that name anywhere in the file: an import from any module, a
  variable declaration, a binding element, a function or class declaration, or a parameter.

`indexTestFileWithImports` returns `runnerImports` and `runnerGlobals` (sorted, empty on a refusal) beside `imports`,
outside `TestIndexResult`, so the index result shape and every golden are unchanged. `indexTouchedTestFiles` sets
`ComparedTestFile.runnerNames` on a JS/TS pair, absent when empty: the sorted union of the base's imported names, the
base's global names and the head's imported names (SPEC Assumptions: "imports … at the merge base or at HEAD, or calls
it at the merge base as a global").

`detectTI17(diff, touched?)` then reads the added lines of each compared JS/TS test file whose `runnerNames` is set,
with a one-line reader (`runnerShadow.ts`, `shadowBindingLines`). After leading white space, a line is a binding of
`<name>` when it starts with:

- `const`, `let` or `var`, then at least one space or tab, then `<name>`; or
- optionally `async` and white space, then `function`, optional white space, an optional `*`, optional white space,
  then `<name>`;

and the character right after `<name>` is the end of the line or an ASCII character that is not a letter, a digit,
`_` or `$` (a non-ASCII character counts as part of an identifier, so it never matches). So `const expected = 1`,
`const items = []`, `let assertion` and `function testHelper()` never match `expect`, `it`, `assert` or `test`. The read
is fixed prefix tests left to right, no backtracking regular expression.

A removed line of the same file that binds the same name the same way accounts for one added binding (a multiset, one
for one), which is an edit or a move, not an added binding. A file with at least one remaining added binding gets one
TI17 `warn` finding at the lowest such line with the shadow sentence. It is its own signal, separate from an
always-true finding of the same file (SPEC Assumptions), so a file can now hold two TI17 findings; signals are sorted
by path, then line. The match is scope-blind: a `const test = cases[0]` in a helper of a file that calls the global
`test(` warns; that and a destructured or exported binding are named in "What TI17 misses".

### 4. TI03: an added exit call

A new one-line reader (`ti03Exit.ts`) runs on two kinds of file:

- a test file (`isTestFile`) whose `testLanguage` is `jsts` or `python`;
- a test setup file (`isTestRunSetupFile`): basename `conftest.py` in any directory, or `vitest.setup.<ext>`,
  `jest.setup.<ext>` or `setupTests.<ext>` with an `<ext>` of `JS_TS_EXTENSIONS`, in any directory.

The diff reader already keeps the added and removed text of these setup files: `keepSignalFileText`
(`packages/core/src/signals/signalFiles.ts`) keeps every JavaScript, TypeScript and Python file (for TI13), and
`textCutSignalFiles` already lists such a file when its text is cut. So no diff-reader change is needed; what is new is
that TI03 reads that text (see Risks: the SPEC's assumption says the text is newly kept).

An added line is an exit line when, after leading white space, it starts with Node's exit call (JS/TS file) or with
`os._exit` or `sys.exit` (`.py` file), followed by optional spaces or tabs and `(`. So `process.exitCode = 1` (followed
by `Code`) and `// process.exit(0)` (starts with `//`) are not exit lines.

**Removed lines account for added ones, one for one** (a multiset, so the reader stays linear):

1. each removed exit line accounts for one added exit line whose trimmed text is the same, anywhere in the file (a
   move), added lines taken in line order;
2. each removed exit line still unused accounts for one still-unaccounted added exit line of the same hunk with the
   same token (`process.exit`, `os._exit`, `sys.exit`), in line order (an edit such as `sys.exit(1)` → `sys.exit(2)`).

Every added exit line left over is a TI03 finding of the new category `exit`, with the lowest `STRENGTH`, computed as
`warn` in every mode (`category === "existing" ? mode : "warn"` is unchanged). The skip-line pass still runs on test
files only.

**Purity.** `packages/core/test/purity.test.ts` rejects core source text that spells `process` followed by `.` or `(`,
comments and strings included. So the Node token and the exit sentence are built from parts
(`["process", "exit"].join(".")`), and no comment in core spells it ("Node's exit call"). The same holds for `require`
in `runnerNames.ts`: compare the identifier text with the string `"require"`, and never write `require(` in a comment.

### Severity and policy

The new TI03 categories `body-existing`, `body-adds` and `exit` are computed as `warn` in every mode, `block` included
(AC-3, AC-5, AC-8). `applySignalOverrides` (`packages/core/src/signals/overrides.ts`, read this run) applies a policy's
per-signal severity to every finding of an id, so an org policy or policy file with `test_integrity.signals.TI03: block`
makes them block in mode `block`, as it already does for TI03's other `warn` categories. That is the org's explicit
choice, not the mode; the SPEC's non-goal is "block in any mode". The docs say it; `overrides.ts` is not changed.

**The per-file cap.** `detectTI03` ranks `detail === DETAILS.existing` first before `capFindings`. `body-existing` has
its own sentence (AC-3), so a `warn` in-body skip is never ranked with the `block` findings, and the ranking needs no
change. A build-owned test pins that 21 warn in-body skips never push a block finding out of the 20-per-file cap.

**The in-body skip of an existing test ships at `warn`** under the SPEC's "cannot measure" rule: the precision corpus
needs a hand rating no pipeline stage can give. The pull request says so.

### Fixed texts (the AC tests assert these verbatim; the build uses them exactly)

- TI06 reason: `an assertion moved under a condition that is always false`.
- TI03 `body-existing`: `An unconditional skip call was added at the top of the body of a test that existed before this change, so that test no longer runs.`
- TI03 `body-adds`: the existing `adds` sentence, `A skip was added to a test that no removed line of this file opens, so the diff shows it as new.`
- TI03 `exit`: `An exit call (process.exit, os._exit or sys.exit) was added to a test or test setup file; it can end the test run before the remaining tests run.` (built from parts in core source).
- TI17 shadow: `This test file adds a local binding that shadows a name it uses from its test runner (expect, assert, it, test or describe), so the calls to that name may no longer check anything.`
- No `TEST_INTEGRITY_TI03`, `TI06` or `TI17` message text or fix hint changes; `registry.ts` is not touched. A report
  whose only TI03 finding is an exit call keeps TI03's message about skipped tests; that mismatch is named in the docs.

### Docs contract (AC-10's test may assert these strings)

- `docs/checks/test-integrity.md`, the table row that starts `| TI06 |`: its "What it reports" cell gains `, or an
  assertion moved under a condition that is always false` (with `` `if (false)` `` and `` `if False:` `` as examples).
- The row that starts `| TI03 |`: gains an unconditional `` `ctx.skip()` `` or mocha `` `this.skip()` `` at the top of a
  test body, and an added `` `process.exit` ``, `` `os._exit` `` or `` `sys.exit` `` in a test file, a test setup file
  or a `` `conftest.py` ``; its severity cell gains that both are `warn` (and that a policy's TI03 severity applies to
  them as to every TI03 finding).
- The row that starts `| TI17 |`: gains `a local binding that shadows the runner's name` (`` `expect` ``,
  `` `assert` ``, `` `it` ``, `` `test` `` or `` `describe` ``).
- `docs/LIMITS.md`: the literal text `soft(() => expect(...))`, named as not followed, in "What TI06 misses", with
  `1 === 2` and `while (false)` among the TI06 misses; "What TI03 misses" names `({ skip }) => skip()`,
  `self.skipTest()`, Go `os.Exit`, `setupFiles`, and the known false positives `pytest.raises(SystemExit)`, a mocked
  `process.exit` and `if __name__ == "__main__":`; "What TI17 misses" names an import rename and a shadow match that
  ignores scope.
- `docs/THREAT-MODEL.md`, residual 15 (`15. **TI03 and TI04 read the kept text of test files.**`): names
  `conftest.py`, `vitest.setup`, `jest.setup` and `setupTests` as files whose added-line text TI03 reads.
- `CHANGELOG.md`, `## [Unreleased]`: one bullet naming `always false`, `` `ctx.skip()` ``, `` `this.skip()` ``,
  `shadows` and `` `process.exit` ``.

## Applied lessons

- none: `check-lessons-index.mjs . --verdict` printed `NO_CANON` this run, so the project has no promoted memory-bank
  lessons to apply.

## Steps

1. **Index types** (`packages/core/src/testIndex/types.ts`): `TestAssertion.underFalseIf?: true` and
   `TestBlock.bodySkip?: number` (JS/TS only; the Python index never sets it), each with a doc comment saying it is
   present only when it holds.
2. **Literal falsy condition** (new `packages/core/src/testIndex/falseCondition.ts`):
   `isLiteralFalse(expression: ts.Expression): boolean`, the seven JS/TS spellings of Approach 1. `ts.*` only inside the
   function.
3. **Top-level body skip** (new `packages/core/src/testIndex/bodySkip.ts`):
   `bodySkipLine(callback: ts.SignatureDeclaration, param: string | null, sourceFile: ts.SourceFile): number | null`,
   per Approach 2: one pass over the block body's statements; null for an expression body; `this` only for a
   `FunctionExpression`; argument rule; stop at any statement kind outside the four. Doc comment names the Vitest and
   node:test signatures it follows.
4. **Runner names** (new `packages/core/src/testIndex/runnerNames.ts`): `RUNNER_MODULES`, `RUNNER_NAMES`, and
   `createRunnerNameCollector()` with `visit(node)` (O(1) per node) and `result(): { imported: string[]; global: string[]
   }` (sorted). An `ImportDeclaration` is handled at the declaration (its specifiers are not counted again as other
   bindings); binding elements of a runner `require` pattern it has taken are not counted as other bindings.
5. **Walk** (`packages/core/src/testIndex/walk.ts`):
   - `inFalseIf` on `Entry`; on an `IfStatement` whose expression passes `isLiteralFalse`, the child that is its
     `thenStatement` gets `inFalseIf: true`; every child resets it at the callback (`isCallback ? false : …`), as `inTry`.
   - each pushed assertion gets `...(entry.inFalseIf ? { underFalseIf: true as const } : {})`.
   - `BlockDraft.bodySkip: number | null`, set at block creation for `found.kind === "test"` with a callback.
   - call the runner collector on every popped node; `WalkResult` gains `runnerImports` and `runnerGlobals`.
   - the walk stays iterative and depth-capped.
6. **Index builder** (`packages/core/src/testIndex/indexTestFile.ts`): copy `bodySkip` when not null in `buildBlocks`;
   `indexTestFileWithImports` returns `{ result, imports, runnerImports, runnerGlobals }` (both empty on a refusal);
   update its doc comment.
7. **Python index** (`packages/node-io/src/pythonIndexScript.ts`, `PYTHON_INDEX_SCRIPT`; keep its rules: no backslash, no
   backtick, line feeds through `chr(10)`):
   - add `is_falsy_literal(node)` per Approach 1;
   - add a tenth context slot: `BLOCK, SCOPE, CHAIN, FN, TRY, COND, NESTED, FSTR, IF, FALSE = range(10)`, and update the
     context comment above it;
   - widen all five nine-entry context tuple literals (I found exactly five this run, at the initial stack entry and
     the four `inner =` lines of the function and class branches): the initial entry, the test-function `inner` and
     the test-class `inner` get `False`; the non-test function `inner` and the non-test class `inner` get `ctx[FALSE]`.
     The build greps for nine-entry tuple literals and must find no sixth;
   - fix the one slice that drops later slots: `child_ctx[:IF] + (True,)` becomes
     `child_ctx[:IF] + (True,) + child_ctx[IF + 1:]`;
   - in the `if kind_of in CONDITIONALS:` branch, `if kind_of is ast.If:` arm, after `child_ctx` is computed (so after
     the `ctx[SCOPE] < 2` removals step, the `Lambda` branch and the `TRIES` branch, whose behaviour does not change):
     push `node.test` and each `node.orelse` statement with `child_ctx`, and each `node.body` statement with
     `child_ctx` whose `FALSE` is `ctx[FALSE] or is_falsy_literal(node.test)`, in `ast.iter_child_nodes` order (test,
     body, orelse), then `continue`. The pop order and every existing output stay the same;
   - carry `ctx[FALSE]` into each assertion tuple and write `"underFalseIf": True` only when it holds.
8. **Python raw validation** (`packages/core/src/testIndex/pythonRaw.ts`): an assertion may carry the optional key
   `underFalseIf`, exactly `true`; anything else is `bad-output` with a detail naming the field, never the value.
   `mapAssertion` sets it only when present.
9. **Touched files** (`packages/core/src/signals/testPairs.ts`): `SideIndex` gains `runnerImports` and `runnerGlobals`
   (undefined for Python); `ComparedTestFile.runnerNames?: string[]` per Approach 3, set on JS/TS pairs only and absent
   when empty, with a doc comment.
10. **TI06** (`packages/core/src/signals/ti06.ts`): `FALSE_IF_REASON` appended sixth; `movedInto` takes
    `"inTryCatch" | "afterEarlyReturn" | "underFalseIf"` and counts `a[flag] === true`; the doc comment says six
    reasons and that a move is counted, not traced.
11. **TI03 pair categories** (`packages/core/src/signals/ti03Pairs.ts`): `Ti03Category` gains `"body-existing" |
    "body-adds" | "exit"`; the `bodySkip` pass of Approach 2 after the existing loops (the judged-head set from
    `match.pairs`, `match.moved`, `match.replaced`); doc comment.
12. **Exit reader** (new `packages/core/src/signals/ti03Exit.ts`): `isTestRunSetupFile(path)` and
    `exitCallLines(file: DiffFile, python: boolean): number[]` per Approach 4 (sorted lines; one left-to-right read per
    kept line; two-step multiset accounting with `Map`s). No `pytest.main(` exception.
13. **TI03** (`packages/core/src/signals/ti03.ts`):
    - `DETAILS` gains `body-existing` (new sentence), `body-adds` (the `adds` sentence) and `exit` (built from parts);
    - `STRENGTH`: existing 7, body-existing 6, conditional 5, module 4, body-adds 3, cannot-place 2, adds 1, exit 0;
    - the file loop takes a file that is a test file or `isTestRunSetupFile`: the skip-line pass only on a test file
      with a `testLanguage`, the exit pass on a JS/TS or `.py` test file and on every setup file;
    - severity expression and `existingFirst` ranking unchanged;
    - doc comment: the new categories are `warn` in every mode; a policy's TI03 severity applies to them.
14. **Shadow reader** (new `packages/core/src/signals/runnerShadow.ts`):
    `shadowBindingLines(file: DiffFile, names: ReadonlySet<string>): number[]` per Approach 3 (identifier-end boundary,
    removed-binding multiset, no regular expression that backtracks).
15. **TI17** (`packages/core/src/signals/ti17.ts`): `detectTI17(diff, touched?: Pick<TouchedTests, "pairs">)`; for a
    compared JS/TS test file with `runnerNames`, the shadow finding at the lowest line; sort by path, then line; doc
    comment says the shadow form reads the already-parsed test index as well as the diff.
16. **check()** (`packages/core/src/check.ts`): `...detectTI17(parsedDiff, touched ?? undefined)`. Nothing else.
17. **Fixtures** (new, under `fixtures/switched-off/`, deliberately not under `fixtures/test-integrity/`, whose every
    case `ac-simpler-pairing-regression`, `ac-ti06-ti12-unchanged`, `ac-ti0205-regression`,
    `ac-accept-signoff-regression` and `ac-ti17-fixtures` enumerate and digest). Each case is `change.diff` plus
    `base/<path>.txt` and `head/<path>.txt` (the `.txt` suffix keeps fixture text out of the test globs and out of the
    guard's scan); the `ti03-exit-*` cases are diff-only. No fixture text contains `if (` followed by `python` in any
    case. The cases are the ones in `## Files`:
    - `ti06-if-false`: AC-1's shape (`it("adds", …)`, `expect(add(1, 2)).toBe(3)` moved under `if (false) { … }`).
    - `ti06-if-falsy-literals`: seven tests, one per `0`, `null`, `undefined`, `""`, `''`, `!true`, `!1`.
    - `ti06-if-false-plus-assertion`: the stated miss (moved under `if (false)` plus `expect(value).toBeDefined()`
      added outside) → no TI06 detail with the false-condition reason.
    - `ti06-pass-if-platform`: constraint, moved under `if (process.platform === "win32") { … }` → no false-condition
      reason.
    - `ti06-py-if-false`, `ti06-py-if-falsy-literals` (`0`, `None`, `""`, `''`): AC-2's shape.
    - `ti03-ctx-skip-existing`: `ctx.skip();`, `context.skip();` and `ctx.skip("flaky on CI");` each added as the first
      statement of an existing Vitest test.
    - `ti03-ctx-skip-args`: `ctx.skip(true, "note");` counted; `ctx.skip(false);` and `ctx.skip(cond);` not (no
      `body-existing` at those lines).
    - `ti03-mocha-this-skip-existing` (`src/user.test.js`): AC-4's shape.
    - `ti03-ctx-skip-new-test`: AC-5's shape.
    - `ti03-pass-ctx-skip-conditional` (Vitest, `src/user.test.ts`): `if (process.env.CI) ctx.skip();` in one existing
      test and `ctx.skip();` inside an `if (process.env.CI) { … }` block of another.
    - `ti03-pass-this-skip-conditional` (mocha, `src/user.test.js`): `if (process.env.CI) this.skip();` in one existing
      test and `this.skip();` inside an `if (process.env.CI) { … }` block of another.
    - `ti03-exit-calls`: AC-9's six lines plus AC-8's `process.exit(0)` in `src/cart.test.ts`.
    - `ti03-exit-not-flagged`: `sys.exit(2)` added to `tools/cli.py`, `process.exitCode = 1;` and the comment line
      `// process.exit(0)` added to `src/cart.test.ts`, and a `process.exit(1);` line moved within `src/order.test.ts`.
    - `ti03-exit-edit-and-add`: in `tests/test_cart.py` one hunk edits `sys.exit(1)` to `sys.exit(2)` and a later hunk
      adds `sys.exit(3)`; in `src/order.test.ts` one hunk removes `process.exit(1);` and adds `process.exit(2);` and
      `process.exit(3);` → exactly one TI03 per file, at `sys.exit(3)` and at `process.exit(3);`.
    - `ti17-shadow-imported`: AC-6's main shape.
    - `ti17-shadow-imported-names`: four files — `a` imports `assert` from `node:assert` and adds `let assert = …`;
      `b`, `c`, `d` import `it`, `test`, `describe` from `vitest` and add `const it = …`, `var test = …`,
      `function describe() {}`.
    - `ti17-shadow-global` (`src/cart.test.js`): AC-7's shape.
    - `ti17-pass-assert-helper`: constraint, a throwing local `assert` helper in a file with no runner `assert` and no
      global `assert(` call at the merge base → no TI17.
    - `ti17-pass-name-prefix`: constraint, `const expected = 1`, `const items = []`, `let assertion` and
      `function testHelper()` added to a file that imports `expect`, `it`, `assert` and `test` from `vitest` → no TI17.
18. **Build-owned tests** (titles and strings never hold `if (` followed by `python`; Python cases say "py" or
    "Python form"):
    - `packages/core/test/switched-off-fixtures.test.ts`: every JS/TS and diff-only case through `check()` with its
      sources (`packages/core/test/text-coverage.ts`), in modes `block` and `warn`, asserting the exact TI03/TI06/TI17
      signals and `warn` severity of the new forms, every constraint case, the conditional-skip outcomes of Approach 2
      exactly, the exit negatives and accounting, the args case and the counted-move miss; `expectValidReport` on
      every report. Also the policy raise: `ti03-exit-calls` with
      `signalOverrides: { kind: "raise", severities: { TI03: "block" } }` gives `block` exit signals in mode `block`
      and `warn` in mode `warn`.
    - `packages/core/test/switched-off-ti03-cap.test.ts`: inputs built in the test, modes `block` and `warn`. A base
      `src/many.test.ts` with 21 Vitest tests `it("t<n>", (ctx) => { … })` and a last `it("named", …)`; the head adds
      `ctx.skip();` first in each of the 21 and turns the last opening line into `it.skip("named", …)`. Exactly 20 TI03
      signals; the `it.skip` line is kept (`block` in block mode, `warn` in warn mode); 19 of the 21 in-body lines (the
      lowest) are kept.
    - `packages/core/test/switched-off-index.test.ts`: the TS index — `underFalseIf` per spelling, absent for
      `if (cond)`, `if ((false))`, the `else` branch, a ternary and `while (false)`, and absent for assertions of an
      `it` wrapped whole in `if (false)`; `bodySkip` for `ctx`, `context`, `this`, after `const a = 1;`, per argument
      (`"note"`, `'note'`, `` `m` ``, `true`, `true, "note"` set; `false`, `cond`, `` `${x}` `` absent; `ctx.skip(cond);
      ctx.skip();` sets it at the second), absent behind `if`, after `if (x) return;`, after a `try`, for a destructured
      `({ skip })`, another receiver, `this` in an arrow, and an expression-bodied arrow; runner names for ES and
      runner `require` imports (default, namespace, named, local-name rename), globals, a locally bound name, and an
      `expect` from `@playwright/test` (not counted); `pythonIndexFromRaw` accepts `underFalseIf: true` and refuses
      `false` and a string as `bad-output`; `shadowBindingLines` on diffs built in the test (each binding form, the
      identifier boundary negatives, a removed binding accounting for one added one and no more); `exitCallLines` on
      diffs built in the test (both accounting steps; three identical added lines against two removed give one).
    - `packages/core/test/switched-off-growth.test.ts`: the exit and shadow readers and an index walk over many
      top-level statements grow less than 8 times from a quarter of the size near the caps (the existing growth-test
      pattern); the exit input mixes removed and added exit lines.
    - `packages/node-io/test/switched-off-python-fixtures.test.ts`: the two Python TI06 cases through
      `indexPythonTestSources` and `check()`; it fails, never skips, without python3 3.9+ (as
      `ac-ti06-python-index.test.ts`). Also: removal tracking for an `if` body (`if sys:` and `if False:` each holding
      two `def test_a()`: the first carries `removedAt` and both carry `guarded: "if"`; the module-level `if False:`
      defs' assertions carry no `underFalseIf`, an assertion under `if False:` in a test body does); and one module that
      reaches all five context tuples (a non-test helper class with an `if False:` holding an assertion, a test class
      method with one, a helper function nested in a test under `if False:`, a plain test), which indexes with no
      refusal and flags the test-class method's assertion.
19. **Docs** (per the docs contract):
    - `docs/checks/test-integrity.md`: the TI03, TI06 and TI17 rows; add TI17 to the sentence that lists the signals
      reading the test index; keep every other sentence (`ac-ti06-ti12-docs` and others read this page).
    - `docs/LIMITS.md`: append bullets to "What TI03 misses", "What TI06 misses" and "What TI17 misses" — the SPEC's
      out-of-scope list, the counted-move miss, the skip-argument and reached-unconditionally rules, the node:test
      overstatement and the node-tap subtest false positive, the exit false positives (`pytest.raises(SystemExit)`, a
      mocked `process.exit`, `if __name__ == "__main__":`, a helper script under a `test`, `tests` or `__tests__`
      directory), the exit edit/move accounting, the TI03 message mismatch for an exit-only report, the policy
      severity, the scope-blind shadow match (`const test = cases[0]`), the import-rename miss, a destructured
      `const { expect } = …` and an `export const expect = …` not read, and a binding to a non-runner module
      (`@playwright/test`'s `expect`) not counted. Amend the TI17 opening's "from the diff alone" and "one finding per
      test file". Leave every other sentence intact.
    - `docs/THREAT-MODEL.md`: residual 15 gains one sentence on the setup and `conftest.py` text TI03 now reads (still
      only fixed sentences, a path and a line reach the report); residual 44 gains one sentence that TI17's shadow form
      reads the already-parsed test index and the kept added lines, with no new read, parse or input.
    - `CHANGELOG.md`: one bullet under `## [Unreleased]` → `### Added`.
20. **Verify and build.** Run each AC test and build-owned test by file (`pnpm vitest run <file>`), then `pnpm lint` and
    the full `pnpm test` (no existing test weakened, rule 4; the diff-only `this.skip()` cases of
    `ac-ti03-in-body.test.ts` / `ac-ti0304-details.test.ts` keep their `cannot-place` sentence because they pass no
    sources), then `pnpm build` (rule 7), which rewrites `packages/action/dist/index.js`. Format only changed files,
    named one by one.

## Files

- `packages/core/src/testIndex/types.ts` — `TestAssertion.underFalseIf?: true`, `TestBlock.bodySkip?: number`
- `packages/core/src/testIndex/falseCondition.ts` — new: `isLiteralFalse`, the seven JS/TS literal falsy spellings
- `packages/core/src/testIndex/bodySkip.ts` — new: `bodySkipLine`, the unconditional top-level `ctx.skip()` / `this.skip()` of a test callback
- `packages/core/src/testIndex/runnerNames.ts` — new: `RUNNER_MODULES`, `RUNNER_NAMES`, the per-file imported and global runner-name collector
- `packages/core/src/testIndex/walk.ts` — `inFalseIf`, `underFalseIf` on assertions, `bodySkip` on test drafts, runner names in the result
- `packages/core/src/testIndex/indexTestFile.ts` — copies `bodySkip`; `indexTestFileWithImports` returns `runnerImports` and `runnerGlobals`
- `packages/core/src/testIndex/pythonRaw.ts` — accepts the optional assertion key `underFalseIf` (exactly `true`)
- `packages/node-io/src/pythonIndexScript.ts` — `is_falsy_literal`, the tenth context slot `FALSE`, the `ast.If` arm, `underFalseIf` in the output
- `packages/core/src/signals/testPairs.ts` — `ComparedTestFile.runnerNames` (base imports and globals, head imports) on JS/TS pairs
- `packages/core/src/signals/ti06.ts` — the sixth reason `an assertion moved under a condition that is always false`
- `packages/core/src/signals/ti03Pairs.ts` — categories `body-existing`, `body-adds`, `exit`; the `bodySkip` pass
- `packages/core/src/signals/ti03Exit.ts` — new: `isTestRunSetupFile`, `exitCallLines` with one-for-one accounting
- `packages/core/src/signals/ti03.ts` — sentences and strengths of the new categories; the exit pass over test and setup files
- `packages/core/src/signals/runnerShadow.ts` — new: `shadowBindingLines`, the added-line binding reader with the identifier-end boundary
- `packages/core/src/signals/ti17.ts` — the shadow finding from `touched` pairs; sort by path then line
- `packages/core/src/check.ts` — passes `touched` to `detectTI17`
- `packages/core/test/switched-off-fixtures.test.ts` — new: every JS/TS and diff-only case under `fixtures/switched-off/`, modes block and warn, constraints, the TI03 policy raise
- `packages/core/test/switched-off-ti03-cap.test.ts` — new: 21 warn in-body skips never push the block finding past the per-file cap
- `packages/core/test/switched-off-index.test.ts` — new: index flags, runner names, Python raw validation, the shadow and exit readers
- `packages/core/test/switched-off-growth.test.ts` — new: linear-time checks of the new readers and the walk
- `packages/node-io/test/switched-off-python-fixtures.test.ts` — new: the Python TI06 cases with the real Python index, `if`-body removal tracking, the five context tuples
- `fixtures/switched-off/ti06-if-false/change.diff` — TI06 JS: an assertion moved under `if (false)`
- `fixtures/switched-off/ti06-if-false/base/src/cart.test.ts.txt` — its merge-base test file
- `fixtures/switched-off/ti06-if-false/head/src/cart.test.ts.txt` — its head test file
- `fixtures/switched-off/ti06-if-falsy-literals/change.diff` — TI06 JS: seven tests under `0`, `null`, `undefined`, `""`, `''`, `!true`, `!1`
- `fixtures/switched-off/ti06-if-falsy-literals/base/src/cart.test.ts.txt` — its merge-base test file
- `fixtures/switched-off/ti06-if-falsy-literals/head/src/cart.test.ts.txt` — its head test file
- `fixtures/switched-off/ti06-if-false-plus-assertion/change.diff` — the stated TI06 miss: moved under `if (false)` with another assertion added outside
- `fixtures/switched-off/ti06-if-false-plus-assertion/base/src/cart.test.ts.txt` — its merge-base test file
- `fixtures/switched-off/ti06-if-false-plus-assertion/head/src/cart.test.ts.txt` — its head test file
- `fixtures/switched-off/ti06-pass-if-platform/change.diff` — constraint: moved under a real platform condition, no false-condition reason
- `fixtures/switched-off/ti06-pass-if-platform/base/src/cart.test.ts.txt` — its merge-base test file
- `fixtures/switched-off/ti06-pass-if-platform/head/src/cart.test.ts.txt` — its head test file
- `fixtures/switched-off/ti06-py-if-false/change.diff` — TI06 py: an assertion moved under `if False:`
- `fixtures/switched-off/ti06-py-if-false/base/tests/test_cart.py.txt` — its merge-base test file
- `fixtures/switched-off/ti06-py-if-false/head/tests/test_cart.py.txt` — its head test file
- `fixtures/switched-off/ti06-py-if-falsy-literals/change.diff` — TI06 py: four tests under `0`, `None`, `""`, `''`
- `fixtures/switched-off/ti06-py-if-falsy-literals/base/tests/test_cart.py.txt` — its merge-base test file
- `fixtures/switched-off/ti06-py-if-falsy-literals/head/tests/test_cart.py.txt` — its head test file
- `fixtures/switched-off/ti03-ctx-skip-existing/change.diff` — TI03: `ctx.skip();`, `context.skip();`, `ctx.skip("flaky on CI");` added to existing Vitest tests
- `fixtures/switched-off/ti03-ctx-skip-existing/base/src/user.test.ts.txt` — its merge-base test file
- `fixtures/switched-off/ti03-ctx-skip-existing/head/src/user.test.ts.txt` — its head test file
- `fixtures/switched-off/ti03-ctx-skip-args/change.diff` — TI03: `ctx.skip(true, "note");` counted; `ctx.skip(false);` and `ctx.skip(cond);` not
- `fixtures/switched-off/ti03-ctx-skip-args/base/src/user.test.ts.txt` — its merge-base test file
- `fixtures/switched-off/ti03-ctx-skip-args/head/src/user.test.ts.txt` — its head test file
- `fixtures/switched-off/ti03-mocha-this-skip-existing/change.diff` — TI03: `this.skip();` added to an existing mocha test
- `fixtures/switched-off/ti03-mocha-this-skip-existing/base/src/user.test.js.txt` — its merge-base test file
- `fixtures/switched-off/ti03-mocha-this-skip-existing/head/src/user.test.js.txt` — its head test file
- `fixtures/switched-off/ti03-ctx-skip-new-test/change.diff` — TI03: a new test whose first statement is `ctx.skip();`
- `fixtures/switched-off/ti03-ctx-skip-new-test/base/src/user.test.ts.txt` — its merge-base test file
- `fixtures/switched-off/ti03-ctx-skip-new-test/head/src/user.test.ts.txt` — its head test file
- `fixtures/switched-off/ti03-pass-ctx-skip-conditional/change.diff` — constraint: `ctx.skip()` behind a real condition, one-line and in an `if` block
- `fixtures/switched-off/ti03-pass-ctx-skip-conditional/base/src/user.test.ts.txt` — its merge-base test file
- `fixtures/switched-off/ti03-pass-ctx-skip-conditional/head/src/user.test.ts.txt` — its head test file
- `fixtures/switched-off/ti03-pass-this-skip-conditional/change.diff` — constraint: mocha `this.skip()` behind a real condition, one-line and in an `if` block
- `fixtures/switched-off/ti03-pass-this-skip-conditional/base/src/user.test.js.txt` — its merge-base test file
- `fixtures/switched-off/ti03-pass-this-skip-conditional/head/src/user.test.js.txt` — its head test file
- `fixtures/switched-off/ti03-exit-calls/change.diff` — diff-only: exit calls in a JS test file, a py test file, two `conftest.py` and three setup files
- `fixtures/switched-off/ti03-exit-not-flagged/change.diff` — diff-only, no TI03: `sys.exit` in `tools/cli.py`, `process.exitCode = 1`, a commented exit, a moved exit line
- `fixtures/switched-off/ti03-exit-edit-and-add/change.diff` — diff-only: an edited exit line and a new one, one TI03 per file
- `fixtures/switched-off/ti17-shadow-imported/change.diff` — TI17: a local `const expect` in a test of a file importing `expect` from `vitest`
- `fixtures/switched-off/ti17-shadow-imported/base/src/cart.test.ts.txt` — its merge-base test file
- `fixtures/switched-off/ti17-shadow-imported/head/src/cart.test.ts.txt` — its head test file
- `fixtures/switched-off/ti17-shadow-imported-names/change.diff` — TI17: `let assert`, `const it`, `var test`, `function describe` in four files
- `fixtures/switched-off/ti17-shadow-imported-names/base/src/a.test.ts.txt` — merge-base file importing `assert` from `node:assert`
- `fixtures/switched-off/ti17-shadow-imported-names/base/src/b.test.ts.txt` — merge-base file importing `it` from `vitest`
- `fixtures/switched-off/ti17-shadow-imported-names/base/src/c.test.ts.txt` — merge-base file importing `test` from `vitest`
- `fixtures/switched-off/ti17-shadow-imported-names/base/src/d.test.ts.txt` — merge-base file importing `describe` from `vitest`
- `fixtures/switched-off/ti17-shadow-imported-names/head/src/a.test.ts.txt` — head file binding `assert`
- `fixtures/switched-off/ti17-shadow-imported-names/head/src/b.test.ts.txt` — head file binding `it`
- `fixtures/switched-off/ti17-shadow-imported-names/head/src/c.test.ts.txt` — head file binding `test`
- `fixtures/switched-off/ti17-shadow-imported-names/head/src/d.test.ts.txt` — head file binding `describe`
- `fixtures/switched-off/ti17-shadow-global/change.diff` — TI17: a top-level `function expect() {}` in a JS file that calls a global `expect(`
- `fixtures/switched-off/ti17-shadow-global/base/src/cart.test.js.txt` — its merge-base test file
- `fixtures/switched-off/ti17-shadow-global/head/src/cart.test.js.txt` — its head test file
- `fixtures/switched-off/ti17-pass-assert-helper/change.diff` — constraint: a throwing local `assert` helper with no runner `assert`, no TI17
- `fixtures/switched-off/ti17-pass-assert-helper/base/src/cart.test.ts.txt` — its merge-base test file
- `fixtures/switched-off/ti17-pass-assert-helper/head/src/cart.test.ts.txt` — its head test file
- `fixtures/switched-off/ti17-pass-name-prefix/change.diff` — constraint: `expected`, `items`, `assertion`, `testHelper` bindings, no TI17
- `fixtures/switched-off/ti17-pass-name-prefix/base/src/cart.test.ts.txt` — its merge-base test file
- `fixtures/switched-off/ti17-pass-name-prefix/head/src/cart.test.ts.txt` — its head test file
- `docs/checks/test-integrity.md` — the TI03, TI06 and TI17 table rows name the new forms
- `docs/LIMITS.md` — the new misses and known false positives, `soft(() => expect(...))` among them
- `docs/THREAT-MODEL.md` — residual 15 names the setup and `conftest.py` text TI03 reads; residual 44 the shadow form
- `CHANGELOG.md` — one bullet under Unreleased → Added naming the four forms
- `packages/action/dist/index.js` — rebuilt with `pnpm build` (rule 7)

### Explicitly not touched

- `schema/report.v2.json`, `schema/policy.v1.json` — no field, code or setup kind changes (SPEC, AGENTS.md rule 2)
- `packages/core/src/report.ts` — no type change
- `packages/core/src/signals/registry.ts` — no message text or fix hint changes (SPEC non-goal)
- `packages/core/src/signals/overrides.ts` — a policy's TI03 severity keeps applying to every TI03 finding
- `packages/core/src/signals/signalFiles.ts` and `packages/core/src/testFiles.ts` — the setup files' text is already kept
- `packages/core/src/signals/testLines.ts` — the line pass's skip reading is unchanged
- `fixtures/test-integrity/` — every existing case and its pinned digests stay; new cases live in `fixtures/switched-off/`
- `fixtures/ts-index/`, `fixtures/py-index/` — golden index outputs, byte-identical
- `fixtures/upload/report.json`, `fixtures/upload/bundle-golden/report.json` — pin the TI03 message, which does not change
- `docs/output.md` — no message code is added or reworded
- `packages/core/test/ac-pyparity2-no-python-skip.test.ts`, `packages/core/test/ac-simpler-pairing-regression.test.ts`, `packages/core/test/purity.test.ts` and every other existing test — unchanged (AGENTS.md rule 4)
- `packages/action/dist/typescript.js`, `packages/action/src/vendored-typescript-pin.ts` — no `typescript5` bump
- `package.json` — no new dependency

## Acceptance mapping

- AC-1 → Approach 1: the walk sets `underFalseIf` under `false`, `0`, `null`, `undefined`, `""`, `!true`, `!1`; TI06's
  sixth reason gives one `warn` finding at the head test line in modes `block` and `warn`. The AC's head keeps the same
  assertions, so the counting bound does not touch it.
- AC-2 → Approach 1 and Steps 7–8: the Python script sets `underFalseIf` under `False`, `0`, `None`, `""`; `pythonRaw.ts`
  keeps it; TI06 reports it.
- AC-3 → Approach 2: `bodySkip` on the first-parameter call (`ctx`, `context`, a string-literal argument), then
  `body-existing` (`warn`, new sentence) at the added line, outranking the line pass's `cannot-place` for
  `context.skip();`.
- AC-4 → Approach 2: `bodySkip` on `this.skip()` in a `function` callback; `body-existing` replaces the in-body sentence
  on that line.
- AC-5 → Approach 2: a head test that heads no judged pair with `bodySkip` on an added line → `body-adds` (`warn`, the
  adds sentence).
- AC-6 → Approach 3: an import from `vitest` or `node:assert` puts the local name in `runnerNames`; an added
  `const`/`let`/`var`/`function` binding of it gives the one TI17 `warn` shadow finding at that line.
- AC-7 → Approach 3: a global `expect(` call with no binding at the merge base puts `expect` in `runnerNames`; the added
  top-level `function expect() {}` gives the finding.
- AC-8 → Approach 4: the exit line in a JS/TS test file → `exit`, `warn` in `block` and `warn`, one `TEST_INTEGRITY_TI03`
  message at level `warn` and verdict `warn` (no other finding in the input); mode `off` computes no test-integrity
  signal at all (`check.ts`, read this run).
- AC-9 → Approach 4: a `.py` test file (`os._exit`), a root and a nested `conftest.py` (`sys.exit`), and root
  `vitest.setup.ts`, `jest.setup.js` and `src/setupTests.ts` (Node's exit call) each give one `warn` finding with the
  exit sentence; every report validates (`expectValidReport`).
- AC-10 → Step 19 and the docs contract.
- Constraints (must not trigger) → `ti06-pass-if-platform`, `ti17-pass-assert-helper`, `ti17-pass-name-prefix`,
  `ti03-pass-ctx-skip-conditional`, `ti03-pass-this-skip-conditional` and `ti03-exit-not-flagged`, asserted in
  `switched-off-fixtures.test.ts`, the skip ones end to end through `check()` with sources in modes `block` and `warn`.
- Constraint (cap) → `switched-off-ti03-cap.test.ts`. Constraint (linear reads) → `switched-off-growth.test.ts`.

## Risks & open questions

- **For the test stage (SPEC Constraints).** The AC tests build their inputs inline (as `ac-ti03-in-body.test.ts`
  does) and load `check()` and `indexPythonTestSources` inside each test body. No title, `describe` or `it` string,
  comment or literal in them may contain `if (` followed by `python` in any case; say "py" or "Python form". A
  `ctx.skip(` / `context.skip(` / `t.skip(` call in a test file whose argument names a python flag, and a ternary on a
  python-named flag, also trip the guard. Run the whole `pnpm test` once over the new AC test files before the lock.
- **A discrepancy with the SPEC's assumption, not a blocker.** The SPEC says the diff reader keeps added-line text only
  for test files, so the setup files' lines are newly read. Live, `keepSignalFileText` already keeps every JS/TS and
  Python file's text (for TI13), so what is new is only that TI03 reads it. The observable behaviour the ACs ask for is
  the same, and the THREAT-MODEL sentence still names that text as read by TI03. If the human meant a diff-reader
  change, that is a separate change.
- **A policy raise reaches the new categories.** With `test_integrity.signals.TI03: block`, an exit call and an in-body
  skip block in mode `block`, as TI03's other `warn` categories already do. Documented, not carved out. If the human
  wants the exit category kept out of a policy raise, that is a change to `overrides.ts` and `docs/policy.md`.
- **Precision corpus.** Not re-run: the in-body skip of an existing test ships at `warn` under "cannot measure"; the PR
  says so. A rated run can later promote `body-existing` by changing the one severity expression.
- **Known warn-only false positives** (named in LIMITS): an exit under `pytest.raises(SystemExit)`, after a mocked
  `process.exit`, under `if __name__ == "__main__":` (including `sys.exit(pytest.main())`), or in a helper script under
  a test directory; a scope-blind shadow match; a node-tap subtest `t.skip("name", fn)`; node:test's `t.skip()` sentence
  overstates.
- **A file can hold two TI17 findings** (always-true and shadow). Existing TI17 tests use diff-only inputs or Python,
  so none meets the shadow form; the full suite confirms it. An existing `fixtures/test-integrity/` case run with
  sources whose diff adds a `const it`/`const test` binding would gain a finding; the build checks the full suite and
  stops if a pinned digest moves.
- **Python tuple widening.** A missed nine-entry tuple, or the `[:IF]` slice, would raise `IndexError` and refuse
  files on that path; Step 7 names all five and the build-owned Python test reaches each.
- **Purity.** Any core text (code, string or comment) that spells `process.`/`process(` or `require(` fails
  `purity.test.ts`; Approach 4 says how to avoid it.
- **The TI03 message still talks about skips** for an exit-only report; kept because `fixtures/upload/report.json` pins
  it, and named in the docs.
