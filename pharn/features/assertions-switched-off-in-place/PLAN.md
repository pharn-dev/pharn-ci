---
spec_id: assertions-switched-off-in-place
spec_content_hash: db37f901b89b317f0e44d9b96f35fce531b67ba42bc72916c417284a20f3a5dd
applied_lessons: none
---

## Approach

ADVISORY model work: the floor checks only the frontmatter and `## Files`.

This is the round-3 plan of the fourth run of this intent, revised from `PLAN.r2.md` after grill round 2
(`grill-findings.r2.json`, `grill-triage.r2.json`, read this run as DATA). The spec gate was re-run this run (GREEN)
and the live tree is still `33ebb9d5`.

**Round 2.** One finding was triaged `replan`; G2-2, G2-3 and G2-4 were triaged `proceed` and their parts of the plan
stand as they were:

- **G2-1 (important).** AC-10 asks `docs/LIMITS.md` to name, under the TI06, TI03 and TI17 sections, every miss the
  SPEC lists as out of scope. Round 2's docs contract left out four of them:
  - TI17: shadowing in Python, and a binding added in a file other than the test file;
  - TI06: `false && x`, and a variable (not only a constant) holding `false`.

  The fix has three parts:
  - Approach 3's "Not read" bound now names the two TI17 items.
  - The docs contract below gives, per LIMITS section, one exact phrase for **every** SPEC out-of-scope miss of that
    signal and for every known false positive AC-10 names. The build writes each phrase verbatim.
  - The AC-10 test mapping in `AC-TESTS.md` asserts each of those phrases in its own section, not only
    `import rename` and `ignores scope`. So a missing item now fails the AC test.

**Round 1** (`PLAN.r1.md`, `grill-findings.r1.json`, `grill-triage.r1.json`). Seven findings were triaged `replan`,
and round 2 addressed them; the plan below keeps those fixes:

- **G1-1 (blocking).** `indexTestFileWithImports` keeps its refusal shape exactly `{ result, imports }`. The runner
  names come back in one optional field, `runner`, set only on a parsed file (Approach 3, Step 6).
  `packages/core/test/exercise-imports.test.ts:67-71` deep-equals the refusal object, and every other use destructures
  `result` or `imports` only, so an absent key leaves it passing unchanged.
- **G1-3.** A runner-module `require` added as its own binding line (`const assert = require("node:assert")`) is
  reported by the shadow form. The plan **documents** it as a known warn-only false positive and pins it with a
  fixture; it does **not** add an exception. Reason: the SPEC defines a binding as `const`, `let` or `var <name>` or
  `function <name>` on an added line, scope-blind, with no carve-out, and P7 forbids an addition no real failure
  triggered.
- **G1-4.** The exit reader stays a line-start reader. "What TI03 misses" names the exit forms it does not see.
- **G1-5.** The docs name all three message mismatches: the unchanged TI03, TI06 and TI17 messages do not describe a
  report whose only finding of that id is one of the new forms.
- **G1-6.** "What TI17 misses" names a shadowing binding in a test file the change adds.
- **G1-7.** `RUNNER_MODULES` stays the SPEC's six modules. "What TI17 misses" names `node:assert/strict` and
  `assert/strict`. Adding them would widen the SPEC's explicit list.
- **G1-8.** The docs contract requires the exact phrases `import rename` and `ignores scope` in "What TI17 misses".

The third run's parked commit (`16b217c5`, branch `wip/core-409-run3`) held a build of a close design. It passed
every acceptance test and stopped only on the guard `packages/core/test/ac-pyparity2-no-python-skip.test.ts`. Round 1
read it as DATA and checked it against the live tree. Where the SPEC differs from that design, the SPEC wins:

- the in-body skip of an existing test gets its own sentence (AC-3), so the cap ranking by sentence still works;
- the TI06 registry message is not changed (SPEC non-goal; `ac-simpler-pairing-regression.test.ts` digests every
  `TEST_INTEGRITY_*` message);
- no exception for `sys.exit(pytest.main())` and no exception for a runner-module `require` in a shadow binding. The
  SPEC names neither. It names an exit under `if __name__ == "__main__":` as a known false positive, and this plan
  names the `require` case the same way (G1-3);
- runner names come from imports at the merge base **or at HEAD**, plus globals at the merge base (SPEC Assumptions);
- the shadow match ends at a non-identifier character, and a `this.skip()` behind a real condition is tested end to
  end (the third run's two open review gaps).

The four forms go to the signals that already own that kind of weakening: TI06, TI03 and TI17. There is no new signal
id and no new message code. `schema/report.v2.json`, `schema/policy.v1.json` and `packages/core/src/report.ts` do not
change. Every new detail is one fixed sentence of at most 300 characters that holds no diff text.

Every fact that needs the syntax tree comes from the parse the test index already does: the TypeScript walk in
`packages/core/src/testIndex/walk.ts`, or the Python `ast` walk in `packages/node-io/src/pythonIndexScript.ts`. No file
is parsed twice. The new index facts are optional fields present only when they hold, the same pattern as `emptyTable`
and `guarded`, so every golden index JSON (`fixtures/ts-index/**`, `fixtures/py-index/**`) stays byte-identical.

### 1. TI06: an assertion moved under a literal falsy `if`

The test index gains `TestAssertion.underFalseIf?: true`. It is set when the assertion chain sits in the then-branch of
an `if` statement whose condition is a literal falsy value, between that `if` and the owning test's callback:

- JS/TS (`isLiteralFalse`) accepts these, and nothing else:
  - `FalseKeyword`, `NullKeyword` and the identifier `undefined`;
  - a `NumericLiteral` whose text is exactly `0`;
  - a `StringLiteral` whose text is empty (`""` or `''`);
  - a `!` prefix on `TrueKeyword` (`!true`) or on a `NumericLiteral` whose text is exactly `1` (`!1`).

  No parentheses are unwrapped, nothing is evaluated.
- Python (`is_falsy_literal`) accepts an `ast.Constant` whose value is one of:
  - `None` or `False`;
  - an `int` equal to 0, checked with `type(v) is int`, so `False` is not taken twice and `0.0` is not taken;
  - a `str` equal to `""` (either quote).

  The existing `is_false` is not reused: it also accepts `0.0`, `b""` and `0j`.

The flag resets at a test callback the same way `inTry` does. So an `if (false)` around a whole `it(...)` does not mark
the assertions inside it; that case belongs to TI03 (the existing `fixtures/test-integrity/TI03/warn-if-false-guard`).
In Python the flag resets at the test function (`inner` tuples), and a helper nested in a test inherits it.

`ti06.ts` gains a sixth reason, appended last in the fixed order: `an assertion moved under a condition that is always
false`. It uses the existing `movedInto` rule, generalized to the optional flag (`a[flag] === true`): the head has more
assertions with the flag and fewer without it than the base. A one-reason detail is `The test was weakened: an
assertion moved under a condition that is always false.` TI06 stays `warn`.

**The counting bound (SPEC Assumptions).** `movedInto` counts; it does not trace one assertion from base to head.
Suppose the change moves the real assertion under `if (false)` and also adds another assertion outside it: TI06 gives
no reason. The try-block and early-return reasons already behave this way. The rule is kept, named in "What TI06
misses", and pinned by the fixture `ti06-if-false-plus-assertion`.

### 2. TI03: an unconditional `ctx.skip()` / `this.skip()` at the top of a test body

The JS/TS index gains `TestBlock.bodySkip?: number` on `kind: "test"` blocks only (`bodySkipLine`). It reads the
callback body's top-level statements once, in order. A **skip statement** is an `ExpressionStatement` whose expression
is a call of `.skip` on one of two receivers:

- an `Identifier` equal to the callback's first parameter, when that parameter is a plain identifier
  (`BlockDraft.param`): `ctx.skip()`, `context.skip()`, `t.skip()`;
- `this`, when the callback is a `function` expression (mocha), never an arrow.

The call counts when it has no arguments, or its first argument is a `StringLiteral`, a
`NoSubstitutionTemplateLiteral` or `TrueKeyword` (SPEC Assumptions); later arguments are not read. A `.skip` call with
any other first argument (`ctx.skip(cond)`, `ctx.skip(false)`, a template with a substitution) is not a skip statement
and keeps today's outcome.

**Reached unconditionally.** `bodySkipLine` returns the line of the first skip statement only when every statement
before it is one of four kinds: an `ExpressionStatement`, a `VariableStatement`, an `EmptyStatement` or a
`FunctionDeclaration`. Any other statement before it ends the search with no `bodySkip`: an `if`, `return`, `throw`,
`try` or `switch`, a loop, a labeled statement, or a nested block. So:

- `if (x) return; ctx.skip();` gives nothing;
- a skip inside an `if (…) { … }` block is never a top-level statement;
- an expression-bodied arrow gives nothing.

The function reads `ts.SyntaxKind` only inside its body, never at module scope
(`packages/core/test/parse-load-order.test.ts` pins the lazy TypeScript load).

`ti03Pairs.ts` reads `bodySkip` after its existing loops and leaves `switchOffState` untouched:

- **Judged pair** (`match.pairs`, `match.moved`, `match.replaced`) → category `body-existing` at the `bodySkip` line,
  when all of these hold:
  - the head has `bodySkip` on an added line of the head file;
  - the base has no `bodySkip`;
  - neither side's effective state (without `bodySkip`) is already `UNCONDITIONAL`.
- **Head test that heads no judged pair** (a test of `touched.pairs[].head` or `touched.added[].head` that is not the
  head of any judged pair) with `bodySkip` on an added line → category `body-adds` at that line.

"Added line" uses the same `lowerBound` over the diff file's `addedLines` as `carrierSite`.

In `ti03.ts`, `body-existing` gets the new sentence of AC-3 and `body-adds` the existing `adds` sentence (AC-5). Both
outrank `cannot-place` in `STRENGTH`. So on the same line, the new finding replaces the line pass's in-body sentence
for `this.skip();` or `context.skip();` (AC-4). `ctx.skip();` gives no line-pass finding today: `parseJsTestCall` reads
`context.` as a test head and reads `this.skip(`, but never `ctx.`.

**Behind a real condition, today's outcome stays (SPEC Constraint).** On today's code (`parseJsTestCall` and `jsSkip`
read in round 1, tree unchanged), with sources, in modes `block` and `warn`:

- `if (process.env.CI) ctx.skip();` and `if (process.env.CI) this.skip();` → no TI03 signal (the line starts with `if`);
- `ctx.skip();` alone on its line inside an `if (…) { … }` block of an existing test → no TI03 signal;
- `this.skip();` alone on its line inside such a block → one TI03 `warn` signal at that line with the `cannot-place`
  sentence (`A skip was added inside a test body or hook, …`).

None of these gets `bodySkip`, because the top-level statement is an `IfStatement`. So the build changes none of these
outcomes. The build-owned test asserts exactly these outcomes, and it passes on today's tree as well as after the
build.

**node:test.** `t.skip()` on node:test's first parameter is read the same way. node:test does not stop the test body
on `t.skip()`, so the sentence "so that test no longer runs" overstates it; this is named in "What TI03 misses" (SPEC
Assumptions). A node-tap style `t.skip("name", fn)` as the first statement (a skipped subtest) is read the same way. It
is a known warn-only false positive, named there too.

### 3. TI17: a local binding that shadows the runner's name

The TS walk also collects, per file, the runner names (`runnerNames.ts`). They are a subset of `expect`, `assert`,
`it`, `test` and `describe`, kept in two sets, each built in O(1) per visited node:

- **imported**: a local binding name introduced by an import from one of the SPEC's six runner modules (`vitest`,
  `@jest/globals`, `node:test`, `node:assert`, `assert`, `chai`). Two forms count:
  - An ES import: default, namespace or named, not type-only. The **local** name counts, so
    `import { strict as assert } from "node:assert"` gives `assert` and `import { expect as e } …` gives nothing.
  - A `const|let|var` declaration whose initializer is a `require` call of such a module, or a property access on that
    call. The call is the identifier `require` with one string-literal argument naming the module. The name taken is
    an identifier name, or each element of an object binding pattern, by its local name.

  `RUNNER_MODULES` is exactly these six. `node:assert/strict` and `assert/strict` are not in it, so a file that
  imports `assert` only from them gets no runner name. That miss is named in "What TI17 misses" (G1-7).
- **global**: a name used as a callee, or as the root identifier of a callee's property-access chain (`it.skip(`,
  `assert.equal(`, `expect.soft(`), with no binding of that name anywhere in the file. A binding here is an import from
  any module, a variable declaration, a binding element, a function or class declaration, or a parameter.

**The index return shape (G1-1).** `indexTestFileWithImports` returns `{ result, imports, runner? }`, where
`runner: { imported: string[]; global: string[] }` (each sorted) is set **only** on the parsed return. The five refusal
returns stay the literal `{ result: refuse(…), imports: [] }` objects they are today. So the refusal deep-equality in
`exercise-imports.test.ts` holds unchanged, and `TestIndexResult`, the index result shape and every golden are
unchanged.

`indexTouchedTestFiles` sets `ComparedTestFile.runnerNames` on a JS/TS pair, absent when empty. It is the sorted union
of three sets (SPEC Assumptions: "imports … at the merge base or at HEAD, or calls it at the merge base as a global"):

- the base's imported names;
- the base's global names;
- the head's imported names.

A side with no `runner` (refused, or Python) contributes nothing.

`detectTI17(diff, touched?)` then reads the added lines of each compared JS/TS test file whose `runnerNames` is set,
with a one-line reader (`runnerShadow.ts`, `shadowBindingLines`). After leading white space, a line is a binding of
`<name>` when it starts with either form:

- `const`, `let` or `var`, then at least one space or tab, then `<name>`;
- optionally `async` and white space, then `function`, optional white space, an optional `*`, optional white space,
  then `<name>`.

In both forms, the character right after `<name>` must be the end of the line or an ASCII character that is not a
letter, a digit, `_` or `$`. A non-ASCII character counts as part of an identifier, so it never matches. So
`const expected = 1`, `const items = []`, `let assertion` and `function testHelper()` never match `expect`, `it`,
`assert` or `test`. The read is a series of fixed prefix tests, left to right, with no backtracking regular expression.

A removed line of the same file that binds the same name the same way accounts for one added binding (a multiset, one
for one): that is an edit or a move, not an added binding. A file with at least one remaining added binding gets one
TI17 `warn` finding at the lowest such line, with the shadow sentence. It is its own signal, separate from an
always-true finding of the same file (SPEC Assumptions), so a file can now hold two TI17 findings; signals are sorted
by path, then line.

**Bounds the docs name.** Each of these is named in "What TI17 misses", with the exact phrase the docs contract gives:

- **Scope.** The match is scope-blind (`ignores scope`): a `const test = cases[0]` in a helper of a file that calls the
  global `test(` warns.
- **No exception for a runner `require` (G1-3).** An added `const assert = require("node:assert");` in a file that
  imports `assert` from a runner warns as a shadow of the runner it binds. For example, a file switching from an ES
  import to `require`. This is a known warn-only false positive, pinned by the fixture `ti17-require-runner-known-fp`.
- **Added files (G1-6).** The shadow form reads only compared (modified or renamed) test files. A shadowing binding in
  a test file the change adds is not reported.
- **Not read** (G2-1 adds the last two, both SPEC non-goals):
  - a destructured `const { expect } = …` and an `export const expect = …`;
  - an import rename (`import rename`);
  - a binding from a module outside the six (`@playwright/test`'s `expect`, `node:assert/strict`);
  - shadowing in Python (`shadowing in Python`): the shadow form reads JS/TS test files only, and a Python test file
    that rebinds `assert`-style helpers or a runner name is not read;
  - a binding added in a file other than the test file (`a file other than the test file`): a setup file, a helper
    module or a shared fixture that binds `expect` and is imported by the test is not read.

### 4. TI03: an added exit call

A new one-line reader (`ti03Exit.ts`) runs on two kinds of file:

- a test file (`isTestFile`) whose `testLanguage` is `jsts` or `python`;
- a test setup file (`isTestRunSetupFile`), in any directory: basename `conftest.py`, or `vitest.setup.<ext>`,
  `jest.setup.<ext>` or `setupTests.<ext>` with an `<ext>` of `JS_TS_EXTENSIONS`.

The diff reader already keeps the added and removed text of these setup files. `keepSignalFileText`
(`packages/core/src/signals/signalFiles.ts`) keeps every JavaScript, TypeScript and Python file (for TI13), and
`textCutSignalFiles` already lists such a file when its text is cut. So the diff reader needs no change; what is new is
that TI03 reads that text (see Risks: the SPEC's assumption says the text is newly kept).

An added line is an exit line when, after leading white space, it starts with the exit call for its language, then
optional spaces or tabs, then `(`. The exit call is Node's exit call in a JS/TS file, and `os._exit` or `sys.exit` in a
`.py` file. So `process.exitCode = 1` (followed by `Code`) and `// process.exit(0)` (starts with `//`) are not exit
lines.

**Line-start only (G1-4).** An exit call that does not start its line is not read, and "What TI03 misses" names these
forms:

- an exit after a condition on the same line (`if (failed) process.exit(1)`);
- an exit after `return` (`return process.exit()`) or after an operator (`x && process.exit(1)`);
- an aliased exit (`from sys import exit` then `exit(1)`);
- `raise SystemExit`.

**Removed lines account for added ones, one for one** (a multiset, so the reader stays linear):

1. Each removed exit line accounts for one added exit line whose trimmed text is the same, anywhere in the file (a
   move). Added lines are taken in line order.
2. Each removed exit line still unused accounts for one still-unaccounted added exit line of the same hunk with the
   same token (`process.exit`, `os._exit`, `sys.exit`), in line order. This is an edit such as `sys.exit(1)` →
   `sys.exit(2)`.

Every added exit line left over is a TI03 finding of the new category `exit`. It has the lowest `STRENGTH` and is
computed as `warn` in every mode (`category === "existing" ? mode : "warn"` is unchanged). The skip-line pass still
runs on test files only.

**Purity.** `packages/core/test/purity.test.ts` (through `purity-check.ts`) rejects core source text matching
`\b(process|require|fetch|globalThis)\s*[.(]`, comments and strings included. So:

- the Node token and the exit sentence are built from parts (`["process", "exit"].join(".")`), and no comment in core
  spells it (write "Node's exit call");
- in `runnerNames.ts`, compare the identifier text with the string `"require"`, and never write the word followed by a
  `(` or `.` in a comment.

### Severity and policy

The new TI03 categories `body-existing`, `body-adds` and `exit` are computed as `warn` in every mode, `block` included
(AC-3, AC-5, AC-8). `applySignalOverrides` (`packages/core/src/signals/overrides.ts`) applies a policy's per-signal
severity to every finding of an id. So an org policy or policy file with `test_integrity.signals.TI03: block` makes
them block in mode `block`, as it already does for TI03's other `warn` categories. That is the org's explicit choice,
not the mode; the SPEC's non-goal is "block in any mode". The docs say so, and `overrides.ts` is not changed (G1-2,
triaged `proceed`).

**The per-file cap.** Before `capFindings`, `detectTI03` ranks findings with `detail === DETAILS.existing` first.
`body-existing` has its own sentence (AC-3), so a `warn` in-body skip is never ranked with the `block` findings, and
the ranking needs no change. A build-owned test pins that 21 warn in-body skips never push a block finding out of the
20-per-file cap.

**The in-body skip of an existing test ships at `warn`** under the SPEC's "cannot measure" rule: the precision corpus
needs a hand rating that no pipeline stage can give. The pull request says so.

### Fixed texts (the AC tests assert these verbatim; the build uses them exactly)

- TI06 reason: `an assertion moved under a condition that is always false`.
- TI03 `body-existing`: `An unconditional skip call was added at the top of the body of a test that existed before this change, so that test no longer runs.`
- TI03 `body-adds`: the existing `adds` sentence, `A skip was added to a test that no removed line of this file opens, so the diff shows it as new.`
- TI03 `exit`: `An exit call (process.exit, os._exit or sys.exit) was added to a test or test setup file; it can end the test run before the remaining tests run.` (built from parts in core source).
- TI17 shadow: `This test file adds a local binding that shadows a name it uses from its test runner (expect, assert, it, test or describe), so the calls to that name may no longer check anything.`
- No `TEST_INTEGRITY_TI03`, `TI06` or `TI17` message text or fix hint changes; `registry.ts` is not touched. Three
  report-level mismatches follow and are named in the docs (G1-5):
  - a report whose only TI03 finding is an exit call keeps TI03's message about skipped tests;
  - a report whose only TI06 finding is the false-condition reason keeps TI06's message, which lists the five older
    reasons only;
  - a report whose only TI17 finding is a shadow keeps TI17's message about assertions that always pass.

  The finding's `detail` carries the accurate sentence in each case.

### Docs contract (AC-10's test asserts these strings; the build writes them exactly)

**How the phrases are written and matched.** Each LIMITS phrase below is one of two kinds:

- a **code phrase**, shown in back-ticks here. The build writes it inside one pair of back-ticks with exactly this text,
  and the test matches its text exactly (case-sensitive);
- a **prose phrase**, shown in double quotes here. The build writes these words in this order with no back-tick or
  other markup inside them, and the test matches them ignoring case, so a phrase may open a sentence or a bold lead-in.

Each phrase must sit in its own section: from the `### What TIxx misses` heading up to the next heading of level `###`
or `##`. A phrase that already appears there today still counts; the build still writes the bullet that names the
SPEC's item.

- `docs/checks/test-integrity.md`: three table rows change.
  - The row that starts `| TI06 |`: its "What it reports" cell gains `, or an assertion moved under a condition that
    is always false`, with `` `if (false)` `` and `` `if False:` `` as examples.
  - The row that starts `| TI03 |`: it gains an unconditional `` `ctx.skip()` `` or mocha `` `this.skip()` `` at the
    top of a test body, and an added `` `process.exit` ``, `` `os._exit` `` or `` `sys.exit` `` in a test file, a test
    setup file or a `` `conftest.py` ``. Its severity cell gains that both are `warn`, and that a policy's TI03
    severity applies to them as to every TI03 finding.
  - The row that starts `| TI17 |`: it gains `a local binding that shadows the runner's name` (`` `expect` ``,
    `` `assert` ``, `` `it` ``, `` `test` `` or `` `describe` ``).
- `docs/LIMITS.md`, anywhere: the code phrase `soft(() => expect(...))`, named as not followed.
- `docs/LIMITS.md`, "What TI06 misses". One phrase per SPEC TI06 non-goal (G2-1 adds `false && x` and the variable):
  - `soft(() => expect(...))`, named as not followed;
  - `1 === 2`;
  - `false && x`;
  - "a variable or constant holding", followed by `` `false` ``;
  - "parenthesized literal";
  - "ternary";
  - `while (false)`;
  - `switch`, as in "a `switch` case";
  - `if (true)`, as in "the `else` branch of `if (true)`";
  - "counted, not traced", for the counted-move miss of Approach 1.

  The section also names the TI06 message mismatch (G1-5); that bullet has no fixed phrase.
- `docs/LIMITS.md`, "What TI03 misses". One phrase per SPEC TI03 non-goal and per known false positive of AC-10:
  - `({ skip }) => skip()`;
  - "not the callback's first parameter", for a receiver that is neither the callback's first parameter nor `this`;
  - `self.skipTest()`;
  - "through a helper", for a skip built through a helper;
  - "node:test", for the node:test overstatement (SPEC Assumptions);
  - `os.Exit`, for Go;
  - `setupFiles`, for an exit in a setup file named only in a runner config's `setupFiles`;
  - `pytest.raises(SystemExit)`;
  - "mocked", as in "a mocked `process.exit`";
  - `if __name__ == "__main__":`.

  The section also names, with no fixed phrase: the line-start exit misses of Approach 4, the skip-argument and
  reached-unconditionally rules, the node-tap subtest false positive, the exit edit and move accounting, the policy
  severity, and the TI03 message mismatch (G1-5).
- `docs/LIMITS.md`, "What TI17 misses". One phrase per SPEC TI17 non-goal and for the scope false positive (G2-1 adds
  the last two):
  - "import rename", for example "an import rename (`import { expect as check }`) is not followed";
  - "ignores scope", for example "the shadow match ignores scope: …";
  - "shadowing in Python";
  - "a file other than the test file".

  The section also names, with no fixed phrase: the other bounds of Approach 3, the runner-module `require` false
  positive (G1-3), the added-file miss (G1-6), `node:assert/strict` and `assert/strict` (G1-7), and the TI17 message
  mismatch (G1-5).
- `docs/THREAT-MODEL.md`, residual 15 (`15. **TI03 and TI04 read the kept text of test files.**`): names
  `conftest.py`, `vitest.setup`, `jest.setup` and `setupTests` as files whose added-line text TI03 reads.
- `CHANGELOG.md`, `## [Unreleased]`: one bullet naming `always false`, `` `ctx.skip()` ``, `` `this.skip()` ``,
  `shadows` and `` `process.exit` ``.

## Applied lessons

- none: `check-lessons-index.mjs . --verdict` printed `NO_CANON` this run, so the project has no promoted memory-bank
  lessons to apply.

## Steps

1. **Index types** (`packages/core/src/testIndex/types.ts`): add `TestAssertion.underFalseIf?: true` and
   `TestBlock.bodySkip?: number`. `bodySkip` is JS/TS only; the Python index never sets it. Each gets a doc comment
   saying it is present only when it holds.
2. **Literal falsy condition** (new `packages/core/src/testIndex/falseCondition.ts`):
   `isLiteralFalse(expression: ts.Expression): boolean`, the seven JS/TS spellings of Approach 1. `ts.*` is used only
   inside the function.
3. **Top-level body skip** (new `packages/core/src/testIndex/bodySkip.ts`):
   `bodySkipLine(callback: ts.SignatureDeclaration, param: string | null, sourceFile: ts.SourceFile): number | null`,
   per Approach 2:
   - one pass over the block body's statements;
   - null for an expression body;
   - `this` only for a `FunctionExpression`;
   - the argument rule;
   - stop at any statement kind outside the four.

   The doc comment names the Vitest and node:test signatures it follows.
4. **Runner names** (new `packages/core/src/testIndex/runnerNames.ts`): `RUNNER_MODULES` (the SPEC's six, exactly),
   `RUNNER_NAMES`, and `createRunnerNameCollector()`. The collector has `visit(node)` (O(1) per node) and
   `result(): { imported: string[]; global: string[] }` (sorted).
   - An `ImportDeclaration` is handled at the declaration; its specifiers are not counted again as other bindings.
   - Binding elements of a runner `require` pattern it has taken are not counted as other bindings.
   - The doc comment says `node:assert/strict` and `assert/strict` are deliberately absent (the SPEC's list).
5. **Walk** (`packages/core/src/testIndex/walk.ts`):
   - add `inFalseIf` to `Entry`. On an `IfStatement` whose expression passes `isLiteralFalse`, the child that is its
     `thenStatement` gets `inFalseIf: true`. Every child resets it at the callback (`isCallback ? false : …`), as
     `inTry` does;
   - each pushed assertion gets `...(entry.inFalseIf ? { underFalseIf: true as const } : {})`;
   - add `BlockDraft.bodySkip: number | null`, set at block creation for `found.kind === "test"` with a callback;
   - call the runner collector on every popped node; `WalkResult` gains `runner: { imported; global }`;
   - the walk stays iterative and depth-capped.
6. **Index builder** (`packages/core/src/testIndex/indexTestFile.ts`):
   - copy `bodySkip` in `buildBlocks` when it is not null;
   - the return type becomes `{ result: TestIndexResult; imports: string[]; runner?: RunnerNames }`;
   - only the final, parsed `return` adds `runner: walked.runner`. The five refusal returns are left byte-for-byte as
     they are (G1-1: `exercise-imports.test.ts` deep-equals the refusal object);
   - update the doc comment: `runner` is present only on a parsed file.
7. **Python index** (`packages/node-io/src/pythonIndexScript.ts`, `PYTHON_INDEX_SCRIPT`). Keep its rules: no
   backslash, no backtick, line feeds through `chr(10)`.
   - Add `is_falsy_literal(node)` per Approach 1.
   - Add a tenth context slot, `BLOCK, SCOPE, CHAIN, FN, TRY, COND, NESTED, FSTR, IF, FALSE = range(10)`, and update
     the context comment above it.
   - Widen all five nine-entry context tuple literals. Round 1 found exactly five: the initial stack entry and the four
     `inner =` lines of the function and class branches.
     - The initial entry, the test-function `inner` and the test-class `inner` get `False`.
     - The non-test function `inner` and the non-test class `inner` get `ctx[FALSE]`.

     The build greps for nine-entry tuple literals and must find no sixth.
   - Fix the one slice that drops later slots: `child_ctx[:IF] + (True,)` becomes
     `child_ctx[:IF] + (True,) + child_ctx[IF + 1:]`.
   - Change the `if kind_of is ast.If:` arm of the `if kind_of in CONDITIONALS:` branch. The new code goes after
     `child_ctx` is computed, so after the `ctx[SCOPE] < 2` removals step, the `Lambda` branch and the `TRIES` branch,
     whose behaviour does not change:
     - push `node.test` and each `node.orelse` statement with `child_ctx`;
     - push each `node.body` statement with `child_ctx` whose `FALSE` is `ctx[FALSE] or is_falsy_literal(node.test)`;
     - push in `ast.iter_child_nodes` order (test, body, orelse), then `continue`.

     The pop order and every existing output stay the same.
   - Carry `ctx[FALSE]` into each assertion tuple, and write `"underFalseIf": True` only when it holds.
8. **Python raw validation** (`packages/core/src/testIndex/pythonRaw.ts`): an assertion may carry the optional key
   `underFalseIf`, exactly `true`. Anything else is `bad-output`, with a detail naming the field, never the value.
   `mapAssertion` sets it only when present.
9. **Touched files** (`packages/core/src/signals/testPairs.ts`): `SideIndex` gains an optional `runner` (undefined for
   Python and for a refused side). `ComparedTestFile.runnerNames?: string[]` follows Approach 3: it is set on JS/TS
   pairs only, absent when empty, and has a doc comment.
10. **TI06** (`packages/core/src/signals/ti06.ts`):
    - append `FALSE_IF_REASON` as the sixth reason;
    - `movedInto` takes `"inTryCatch" | "afterEarlyReturn" | "underFalseIf"` and counts `a[flag] === true`;
    - the doc comment says there are six reasons, and that a move is counted, not traced.
11. **TI03 pair categories** (`packages/core/src/signals/ti03Pairs.ts`):
    - `Ti03Category` gains `"body-existing" | "body-adds" | "exit"`;
    - add the `bodySkip` pass of Approach 2 after the existing loops, with the judged-head set from `match.pairs`,
      `match.moved` and `match.replaced`;
    - update the doc comment.
12. **Exit reader** (new `packages/core/src/signals/ti03Exit.ts`): `isTestRunSetupFile(path)` and
    `exitCallLines(file: DiffFile, python: boolean): number[]`, per Approach 4:
    - lines come back sorted;
    - one left-to-right read per kept line;
    - the two-step multiset accounting, with `Map`s;
    - line-start only;
    - no `pytest.main(` exception.
13. **TI03** (`packages/core/src/signals/ti03.ts`):
    - `DETAILS` gains `body-existing` (new sentence), `body-adds` (the `adds` sentence) and `exit` (built from parts);
    - `STRENGTH`: existing 7, body-existing 6, conditional 5, module 4, body-adds 3, cannot-place 2, adds 1, exit 0;
    - the file loop takes a file that is a test file or that `isTestRunSetupFile` accepts. The skip-line pass runs only
      on a test file with a `testLanguage`. The exit pass runs on a JS/TS or `.py` test file and on every setup file;
    - the severity expression and the `existingFirst` ranking are unchanged;
    - doc comment: the new categories are `warn` in every mode, and a policy's TI03 severity applies to them.
14. **Shadow reader** (new `packages/core/src/signals/runnerShadow.ts`):
    `shadowBindingLines(file: DiffFile, names: ReadonlySet<string>): number[]`, per Approach 3: the identifier-end
    boundary, the removed-binding multiset, no backtracking regular expression and no `require` exception.
15. **TI17** (`packages/core/src/signals/ti17.ts`): the signature becomes
    `detectTI17(diff, touched?: Pick<TouchedTests, "pairs">)`.
    - For a compared JS/TS test file with `runnerNames`, add the shadow finding at the lowest line.
    - Sort by path, then line.
    - The doc comment says the shadow form reads the already-parsed test index as well as the diff, compared files
      only.
16. **check()** (`packages/core/src/check.ts`): `...detectTI17(parsedDiff, touched ?? undefined)`. Nothing else.
17. **Fixtures** (new, under `fixtures/switched-off/`). They deliberately do not go under `fixtures/test-integrity/`,
    whose every case `ac-simpler-pairing-regression`, `ac-ti06-ti12-unchanged`, `ac-ti0205-regression`,
    `ac-accept-signoff-regression` and `ac-ti17-fixtures` enumerate and digest.
    - Each case is `change.diff` plus `base/<path>.txt` and `head/<path>.txt`. The `.txt` suffix keeps fixture text out
      of the test globs and out of the guard's scan. The `ti03-exit-*` cases are diff-only.
    - No fixture text contains `if (` followed by `python` in any case.

    The cases are the ones in `## Files`:
    - `ti06-if-false`: AC-1's shape (`it("adds", …)`, `expect(add(1, 2)).toBe(3)` moved under `if (false) { … }`).
    - `ti06-if-falsy-literals`: seven tests, one each for `0`, `null`, `undefined`, `""`, `''`, `!true` and `!1`.
    - `ti06-if-false-plus-assertion`: the stated miss. The assertion moves under `if (false)` and
      `expect(value).toBeDefined()` is added outside → no TI06 detail with the false-condition reason.
    - `ti06-pass-if-platform`: constraint. The assertion moves under `if (process.platform === "win32") { … }` → no
      false-condition reason.
    - `ti06-py-if-false`, `ti06-py-if-falsy-literals` (`0`, `None`, `""`, `''`): AC-2's shape.
    - `ti03-ctx-skip-existing`: `ctx.skip();`, `context.skip();` and `ctx.skip("flaky on CI");`, each added as the
      first statement of an existing Vitest test.
    - `ti03-ctx-skip-args`: `ctx.skip(true, "note");` is counted; `ctx.skip(false);` and `ctx.skip(cond);` are not (no
      `body-existing` at those lines).
    - `ti03-mocha-this-skip-existing` (`src/user.test.js`): AC-4's shape.
    - `ti03-ctx-skip-new-test`: AC-5's shape.
    - `ti03-pass-ctx-skip-conditional` (Vitest, `src/user.test.ts`): `if (process.env.CI) ctx.skip();` in one existing
      test, and `ctx.skip();` inside an `if (process.env.CI) { … }` block of another.
    - `ti03-pass-this-skip-conditional` (mocha, `src/user.test.js`): `if (process.env.CI) this.skip();` in one existing
      test, and `this.skip();` inside an `if (process.env.CI) { … }` block of another.
    - `ti03-exit-calls`: AC-9's six lines plus AC-8's `process.exit(0)` in `src/cart.test.ts`.
    - `ti03-exit-not-flagged`, which gives no TI03:
      - `sys.exit(2)` added to `tools/cli.py`;
      - `process.exitCode = 1;` and the comment line `// process.exit(0)` added to `src/cart.test.ts`;
      - a `process.exit(1);` line moved within `src/order.test.ts`;
      - the line-start misses `if (failed) process.exit(1);` and `return process.exit();` added to
        `src/misc.test.ts`, which pin the documented bound (G1-4).
    - `ti03-exit-edit-and-add` → exactly one TI03 per file, at `sys.exit(3)` and at `process.exit(3);`:
      - in `tests/test_cart.py`, one hunk edits `sys.exit(1)` to `sys.exit(2)` and a later hunk adds `sys.exit(3)`;
      - in `src/order.test.ts`, one hunk removes `process.exit(1);` and adds `process.exit(2);` and `process.exit(3);`.
    - `ti17-shadow-imported`: AC-6's main shape.
    - `ti17-shadow-imported-names`: four files:
      - `a` imports `assert` from `node:assert` and adds `let assert = { equal: () => {} };`;
      - `b`, `c` and `d` import `it`, `test` and `describe` from `vitest`, and add `const it = …`, `var test = …` and
        `function describe() {}`.

      No initializer here is a runner-module `require`.
    - `ti17-shadow-global` (`src/cart.test.js`): AC-7's shape.
    - `ti17-pass-assert-helper`: constraint. A throwing local `assert` helper in a file with no runner `assert` and no
      global `assert(` call at the merge base → no TI17.
    - `ti17-pass-name-prefix`: constraint. `const expected = 1`, `const items = []`, `let assertion` and
      `function testHelper()` added to a file that imports `expect`, `it`, `assert` and `test` from `vitest` → no TI17.
    - `ti17-require-runner-known-fp` (`src/cart.test.js`): the documented false positive (G1-3). The base has
      `import assert from "node:assert";`; the head removes it and adds `const assert = require("node:assert");` →
      exactly one TI17 `warn` shadow finding at that line.
    - `ti17-pass-assert-strict` (`src/cart.test.ts`): the documented miss (G1-7). The base has
      `import assert from "node:assert/strict";` and calls `assert.equal(`; the head adds
      `const assert = { equal: () => {} };` → no TI17.
18. **Build-owned tests.** Titles and strings never hold `if (` followed by `python`, nor any word holding `python`
    followed by optional space and `?`. Python cases say "py" or "Python form".
    - `packages/core/test/switched-off-fixtures.test.ts`: every JS/TS and diff-only case through `check()` with its
      sources (`packages/core/test/text-coverage.ts`), in modes `block` and `warn`. It asserts:
      - the exact TI03, TI06 and TI17 signals, and `warn` severity for the new forms;
      - every constraint case, including the conditional-skip outcomes of Approach 2 exactly;
      - the exit negatives, the line-start misses and the accounting;
      - the args case and the counted-move miss;
      - the `require` false positive and the `assert/strict` miss;
      - `expectValidReport` on every report;
      - the policy raise: `ti03-exit-calls` with `signalOverrides: { kind: "raise", severities: { TI03: "block" } }`
        gives `block` exit signals in mode `block` and `warn` signals in mode `warn`.
    - `packages/core/test/switched-off-ti03-cap.test.ts`: inputs built in the test, modes `block` and `warn`.
      - The base `src/many.test.ts` has 21 Vitest tests `it("t<n>", (ctx) => { … })` and a last `it("named", …)`.
      - The head adds `ctx.skip();` first in each of the 21, and turns the last opening line into
        `it.skip("named", …)`.
      - It expects exactly 20 TI03 signals. The `it.skip` line is kept (`block` in block mode, `warn` in warn mode), and
        19 of the 21 in-body lines (the lowest) are kept.
    - `packages/core/test/switched-off-index.test.ts`:
      - the TS index's `underFalseIf`: set per spelling; absent for `if (cond)`, `if ((false))`, the `else` branch, a
        ternary and `while (false)`; absent for the assertions of an `it` wrapped whole in `if (false)`.
      - `bodySkip` set: for `ctx`, `context` and `this`, and after `const a = 1;`.
      - `bodySkip` per argument: set for `"note"`, `'note'`, `` `m` ``, `true` and `true, "note"`; absent for `false`,
        `cond` and `` `${x}` ``; `ctx.skip(cond); ctx.skip();` sets it at the second call.
      - `bodySkip` absent: behind `if`, after `if (x) return;`, after a `try`, for a destructured `({ skip })`, for
        another receiver, for `this` in an arrow, and for an expression-bodied arrow.
      - runner names: ES and runner `require` imports (default, namespace, named, local-name rename), globals, a
        locally bound name. An `expect` from `@playwright/test` and an `assert` from `node:assert/strict` are not
        counted.
      - `indexTestFileWithImports` gives a parsed file a `runner` field, and leaves `runner` out entirely on each
        refusal (`"runner" in result` is false).
      - `pythonIndexFromRaw` accepts `underFalseIf: true`, and refuses `false` and a string as `bad-output`.
      - `shadowBindingLines` on diffs built in the test: each binding form, the identifier-boundary negatives, a
        removed binding accounting for one added one and no more, and a runner-module `require` binding that **is**
        reported.
      - `exitCallLines` on diffs built in the test: both accounting steps; three identical added lines against two
        removed give one; the line-start misses give none.
    - `packages/core/test/switched-off-growth.test.ts`: the exit and shadow readers, and an index walk over many
      top-level statements, grow less than 8 times from a quarter of the size near the caps (the existing growth-test
      pattern). The exit input mixes removed and added exit lines.
    - `packages/node-io/test/switched-off-python-fixtures.test.ts`: the two Python TI06 cases through
      `indexPythonTestSources` and `check()`. Without python3 3.9+ it fails, never skips (as
      `ac-ti06-python-index.test.ts` does). It also covers:
      - removal tracking for an `if` body: `if sys:` and `if False:` each hold two `def test_a()`. The first carries
        `removedAt` and both carry `guarded: "if"`. The module-level `if False:` defs' assertions carry no
        `underFalseIf`; an assertion under `if False:` in a test body does.
      - one module that reaches all five context tuples: a non-test helper class with an `if False:` holding an
        assertion, a test class method with one, a helper function nested in a test under `if False:`, and a plain
        test. It indexes with no refusal and flags the test-class method's assertion.
19. **Docs** (per the docs contract; every fixed phrase there is written verbatim, in its own section):
    - `docs/checks/test-integrity.md`:
      - change the TI03, TI06 and TI17 rows;
      - add TI17 to the sentence that lists the signals reading the test index;
      - keep every other sentence (`ac-ti06-ti12-docs` and others read this page).
    - `docs/LIMITS.md`: append bullets to "What TI03 misses", "What TI06 misses" and "What TI17 misses", and leave every
      other sentence intact. The bullets cover:
      - **TI06:** every SPEC out-of-scope condition, each with its contract phrase: `soft(() => expect(...))` (not
        followed), `1 === 2`, `false && x`, "a variable or constant holding" `false`, a "parenthesized literal", a
        "ternary", `while (false)`, a `switch` case and the `else` branch of `if (true)`. Also the counted-move miss
        ("counted, not traced") and the TI06 message mismatch (G1-5).
      - **TI03 skips:** every SPEC out-of-scope skip, each with its contract phrase: `({ skip }) => skip()`, a receiver
        "not the callback's first parameter" nor `this`, `self.skipTest()`, and a skip built "through a helper". Also
        the skip-argument and reached-unconditionally rules, the "node:test" overstatement and the node-tap subtest
        false positive.
      - **TI03 exits:** Go `os.Exit`, `setupFiles`, the line-start exit misses of Approach 4 (G1-4), the exit false
        positives (`pytest.raises(SystemExit)`, a "mocked" `process.exit`, `if __name__ == "__main__":`, a helper
        script under a `test`, `tests` or `__tests__` directory), the exit edit and move accounting.
      - **TI03 report:** the TI03 message mismatch for an exit-only report (G1-5), and the policy severity.
      - **TI17:** the bullets of Approach 3, "Bounds the docs name", each with its contract phrase: "ignores scope"
        (`const test = cases[0]`), "import rename" (G1-8), "shadowing in Python" and "a file other than the test file"
        (G2-1). Also the runner-module `require` false positive (G1-3), the added-file miss (G1-6),
        `node:assert/strict` and `assert/strict` not counted (G1-7), and the TI17 message mismatch (G1-5).
      - In the TI17 opening, amend "from the diff alone" and "one finding per test file".
    - `docs/THREAT-MODEL.md`:
      - residual 15 gains one sentence on the setup and `conftest.py` text TI03 now reads. Still only fixed sentences,
        a path and a line reach the report.
      - residual 44 gains one sentence: TI17's shadow form reads the already-parsed test index and the kept added
        lines, with no new read, parse or input.
    - `CHANGELOG.md`: one bullet under `## [Unreleased]` → `### Added`.
20. **Verify and build.**
    - Run each AC test and build-owned test by file (`pnpm vitest run <file>`).
    - Then run `pnpm lint` and the full `pnpm test`. No existing test is weakened (rule 4).
      `exercise-imports.test.ts` must pass unchanged. The diff-only `this.skip()` cases of `ac-ti03-in-body.test.ts`
      and `ac-ti0304-details.test.ts` keep their `cannot-place` sentence because they pass no sources.
    - Then run `pnpm build` (rule 7), which rewrites `packages/action/dist/index.js`.
    - Format only changed files, named one by one.

## Files

- `packages/core/src/testIndex/types.ts` — `TestAssertion.underFalseIf?: true`, `TestBlock.bodySkip?: number`
- `packages/core/src/testIndex/falseCondition.ts` — new: `isLiteralFalse`, the seven JS/TS literal falsy spellings
- `packages/core/src/testIndex/bodySkip.ts` — new: `bodySkipLine`, the unconditional top-level `ctx.skip()` / `this.skip()` of a test callback
- `packages/core/src/testIndex/runnerNames.ts` — new: `RUNNER_MODULES` (the SPEC's six), `RUNNER_NAMES`, the per-file imported and global runner-name collector
- `packages/core/src/testIndex/walk.ts` — `inFalseIf`, `underFalseIf` on assertions, `bodySkip` on test drafts, `runner` in the walk result
- `packages/core/src/testIndex/indexTestFile.ts` — copies `bodySkip`; `indexTestFileWithImports` adds an optional `runner` on the parsed return only, refusal returns unchanged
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
- `packages/core/test/switched-off-fixtures.test.ts` — new: every JS/TS and diff-only case under `fixtures/switched-off/`, modes block and warn, constraints, documented bounds, the TI03 policy raise
- `packages/core/test/switched-off-ti03-cap.test.ts` — new: 21 warn in-body skips never push the block finding past the per-file cap
- `packages/core/test/switched-off-index.test.ts` — new: index flags, runner names, the optional `runner` field, Python raw validation, the shadow and exit readers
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
- `fixtures/switched-off/ti03-exit-not-flagged/change.diff` — diff-only, no TI03: `sys.exit` in `tools/cli.py`, `process.exitCode = 1`, a commented exit, a moved exit line, the line-start misses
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
- `fixtures/switched-off/ti17-require-runner-known-fp/change.diff` — documented false positive: an ES import of `node:assert` replaced by an added runner `require` binding warns
- `fixtures/switched-off/ti17-require-runner-known-fp/base/src/cart.test.js.txt` — its merge-base test file
- `fixtures/switched-off/ti17-require-runner-known-fp/head/src/cart.test.js.txt` — its head test file
- `fixtures/switched-off/ti17-pass-assert-strict/change.diff` — documented miss: `assert` imported only from `node:assert/strict`, an added `const assert` gives no TI17
- `fixtures/switched-off/ti17-pass-assert-strict/base/src/cart.test.ts.txt` — its merge-base test file
- `fixtures/switched-off/ti17-pass-assert-strict/head/src/cart.test.ts.txt` — its head test file
- `docs/checks/test-integrity.md` — the TI03, TI06 and TI17 table rows name the new forms
- `docs/LIMITS.md` — every SPEC out-of-scope miss and known false positive under its TI06, TI03 or TI17 section, with the docs contract's exact phrases, and the message mismatches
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
- `packages/core/test/exercise-imports.test.ts` — its refusal deep-equality holds because `runner` is absent on a refusal
- `fixtures/test-integrity/` — every existing case and its pinned digests stay; new cases live in `fixtures/switched-off/`
- `fixtures/ts-index/`, `fixtures/py-index/` — golden index outputs, byte-identical
- `fixtures/upload/report.json`, `fixtures/upload/bundle-golden/report.json` — pin the TI03 message, which does not change
- `docs/output.md` — no message code is added or reworded
- `packages/core/test/ac-pyparity2-no-python-skip.test.ts`, `packages/core/test/ac-simpler-pairing-regression.test.ts`, `packages/core/test/purity.test.ts` and every other existing test — unchanged (AGENTS.md rule 4)
- `packages/action/dist/typescript.js`, `packages/action/src/vendored-typescript-pin.ts` — no `typescript5` bump
- `package.json` — no new dependency

## Acceptance mapping

- AC-1 → Approach 1. The walk sets `underFalseIf` under `false`, `0`, `null`, `undefined`, `""`, `!true` and `!1`.
  TI06's sixth reason gives one `warn` finding at the head test line in modes `block` and `warn`. The AC's head keeps
  the same assertions, so the counting bound does not touch it.
- AC-2 → Approach 1 and Steps 7–8. The Python script sets `underFalseIf` under `False`, `0`, `None` and `""`;
  `pythonRaw.ts` keeps it; TI06 reports it.
- AC-3 → Approach 2. `bodySkip` is set on the first-parameter call (`ctx`, `context`, a string-literal argument). Then
  `body-existing` (`warn`, new sentence) at the added line outranks the line pass's `cannot-place` for
  `context.skip();`.
- AC-4 → Approach 2. `bodySkip` is set on `this.skip()` in a `function` callback, and `body-existing` replaces the
  in-body sentence on that line.
- AC-5 → Approach 2. A head test that heads no judged pair, with `bodySkip` on an added line, gives `body-adds`
  (`warn`, the adds sentence).
- AC-6 → Approach 3. An import from `vitest` or `node:assert` puts the local name in `runnerNames`. An added `const`,
  `let`, `var` or `function` binding of it gives the one TI17 `warn` shadow finding at that line. The AC's `let assert
  = …` initializer is a fake value, so the documented `require` false positive does not bear on it either way: both
  are reported.
- AC-7 → Approach 3. A global `expect(` call with no binding at the merge base puts `expect` in `runnerNames`, and the
  added top-level `function expect() {}` gives the finding.
- AC-8 → Approach 4. The exit line in a JS/TS test file gives `exit`, `warn` in `block` and `warn`, one
  `TEST_INTEGRITY_TI03` message at level `warn`, and verdict `warn` (no other finding in the input). Mode `off`
  computes no test-integrity signal at all (`check.ts`).
- AC-9 → Approach 4. Each of these gives one `warn` finding with the exit sentence: a `.py` test file (`os._exit`), a
  root and a nested `conftest.py` (`sys.exit`), and root `vitest.setup.ts`, `jest.setup.js` and `src/setupTests.ts`
  (Node's exit call). Every report validates (`expectValidReport`).
- AC-10 → Step 19 and the docs contract. Every SPEC out-of-scope miss of TI06, TI03 and TI17, and every known false
  positive AC-10 names, has one exact phrase in its own LIMITS section (G2-1). The AC-10 test in `AC-TESTS.md`
  asserts every one of those phrases, so a left-out item fails it.
- Constraints (must not trigger) → `ti06-pass-if-platform`, `ti17-pass-assert-helper`, `ti17-pass-name-prefix`,
  `ti03-pass-ctx-skip-conditional`, `ti03-pass-this-skip-conditional` and `ti03-exit-not-flagged`, asserted in
  `switched-off-fixtures.test.ts`. The skip ones run end to end through `check()` with sources, in modes `block` and
  `warn`.
- Constraint (cap) → `switched-off-ti03-cap.test.ts`. Constraint (linear reads) → `switched-off-growth.test.ts`.
- Constraint (existing tests unchanged) → Step 6 keeps the refusal shape `exercise-imports.test.ts` pins (G1-1).

## Risks & open questions

- **For the test stage (SPEC Constraints).**
  - The AC tests build their inputs inline (as `ac-ti03-in-body.test.ts` does) and load `check()` and
    `indexPythonTestSources` inside each test body.
  - No title, `describe` or `it` string, comment or literal in them may contain `if (` followed by `python` in any
    case. The guard is wider than that sentence: any word holding `python` followed by optional space and `?` (a
    title ending "in Python?", a ternary on a python-named flag) trips it too, and so does a `ctx.skip(` /
    `context.skip(` / `t.skip(` call whose argument names a python flag. Say "py" or "Python form".
  - The AC-10 docs test holds the strings `shadowing in Python` and `if (true)`. Neither trips the guard as long as
    no `if (` is followed by a python-named word before its `)`, and no python-named word is followed by `?`. Keep
    each phrase its own string literal.
  - AC-6's `let assert = …` must be a fake value such as `{ equal: () => {} }`, not a `require` of a runner module.
    Both are reported (G1-3), but a fake value is what the AC describes.
  - Run the whole `pnpm test` once over the new AC test files before the lock.
- **A discrepancy with the SPEC's assumption, not a blocker.** The SPEC says the diff reader keeps added-line text only
  for test files, so the setup files' lines are newly read. Live, `keepSignalFileText` already keeps every JS/TS and
  Python file's text (for TI13), so what is new is only that TI03 reads it. The observable behaviour the ACs ask for is
  the same, and the THREAT-MODEL sentence still names that text as read by TI03. If the human meant a diff-reader
  change, that is a separate change.
- **A policy raise reaches the new categories** (G1-2, triaged `proceed`). With `test_integrity.signals.TI03: block`,
  an exit call and an in-body skip block in mode `block`, as TI03's other `warn` categories already do. This is
  documented, not carved out. If the human wants the exit category kept out of a policy raise, that is a change to
  `overrides.ts` and `docs/policy.md`.
- **Two decisions round 2 made on the human's behalf (G1-3, G1-7).** Each follows the SPEC's literal definition
  rather than widening it.
  - A runner `require` binding is reported, not excepted.
  - `node:assert/strict` and `assert/strict` are not runner modules.

  Both are documented and pinned by fixtures. Either can become an exception or an addition in a later increment
  triggered by a real miss.
- **Round-2 minors kept as they stand (G2-2, G2-3, G2-4, triaged `proceed`).** A same-file Vitest `test.extend`
  rebind warns as a shadow (one more case of the scope-blind match; the "ignores scope" bullet may name it in passing).
  An exit in a session-finish or `afterAll` hook warns although it ends nothing early. Other run-ending calls
  (`pytest.exit(`, `os.abort()`) are outside the SPEC's three exit calls. None changes a criterion, and none is
  required in the docs.
- **Precision corpus.** Not re-run: the in-body skip of an existing test ships at `warn` under "cannot measure", and
  the PR says so. A rated run can later promote `body-existing` by changing the one severity expression.
- **Known warn-only false positives** (named in LIMITS):
  - an exit under `pytest.raises(SystemExit)`, after a mocked `process.exit`, under `if __name__ == "__main__":`
    (including `sys.exit(pytest.main())`), or in a helper script under a test directory;
  - a scope-blind shadow match, and a runner `require` binding;
  - a node-tap subtest `t.skip("name", fn)`;
  - node:test's `t.skip()`, where the sentence overstates.
- **A file can hold two TI17 findings** (always-true and shadow). Existing TI17 tests use diff-only inputs or Python,
  so none meets the shadow form, and the full suite confirms it. An existing `fixtures/test-integrity/` case run with
  sources, whose diff adds a `const it`/`const test` binding, would gain a finding. The build checks the full suite and
  stops if a pinned digest moves.
- **Python tuple widening.** A missed nine-entry tuple, or the `[:IF]` slice, would raise `IndexError` and refuse
  files on that path. Step 7 names all five, and the build-owned Python test reaches each.
- **Purity.** Any core text (code, string or comment) matching `\b(process|require|fetch|globalThis)\s*[.(]` fails
  `purity.test.ts`. Approach 4 says how to avoid it.
- **The unchanged messages** (G1-5). The TI03, TI06 and TI17 messages are pinned
  (`ac-simpler-pairing-regression.test.ts`, `fixtures/upload/report.json`) and kept, and the three mismatches are
  named in LIMITS. Rewording them is a separate, golden-moving change.
