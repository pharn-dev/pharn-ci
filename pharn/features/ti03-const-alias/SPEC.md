---
spec_id: ti03-const-alias
state: Approved
spec_content_hash: 10e55c2fa2499d2637041ac1be0a81e228452408d49109fefb30b5b4ab2ccf00
approved_by: model
spec_template: pharn-default@sha256:0ac964d307ef33dc333d1eae764877b6ea5ae4006fe3fcad4dc54ed58a0478a4
---

## Intent

Linear CORE-620 (N1.7b, a child of CORE-400). TI03 (test skipped) and TI04 (run narrowed) read a skip or focus only
where its literal spelling starts a line, so a JS/TS test file can skip or focus a test through a local name: `const d =
describe.skip;` then `d("all", () => { ... })` gives no signal today. The decision of 2026-11-30 (CORE-411) marks this
row "close": pharn-ci must read a same-file top-level `const` alias of a skip or focus spelling, so the call through the
alias gets the same signal, severity and detail as the literal spelling would. The coordinator's decision of 2026-12-01
narrows the rule so that no scope tracking is needed: the alias is read only when its name is bound exactly once in the
whole file, by that one top-level `const`. Any other binding of the name means the alias is not read, and
`docs/LIMITS.md` names that miss. An alias of the plain runner (`const d = describe`) must also be read, so the tests
inside `d("all", ...)` keep their names and are not reported as removed or renamed.

## Scope

**In scope:**

- JS/TS test files only. An alias is a top-level `const` declaration of one plain identifier whose initializer is an
  identifier, or a chain of `.name` members with no call, element access, optional chaining, parentheses or cast,
  whose first name is one of the head words the line reader opens a test with (`it`, `test`, `describe`, `context`,
  `specify`, the `x`-prefixed ones, `fit`, `fdescribe`).
- The alias is read only when its name is bound exactly once in the file, by that declaration. A binding is any
  declaration of the name (a `const`, `let` or `var` at any depth, a parameter, a destructured name, a function or
  class name, a catch variable, an import) or an assignment to it.
- The alias name follows the line reader's own name grammar, imported from the line reader and never copied, so the
  test index and the line readers read the same alias names.
- A call whose head is the alias name reads as the initializer's spelling written in place of the name, with any
  members after the name kept (`d.only(` under `const d = describe` reads as `describe.only(`): TI03's line pass, TI03's
  pair pass through the test index, and TI04 all read it so.
- Removed lines are read with the base side's aliases of the file's old path, added lines with the head side's aliases
  of its path; each side's aliases come from that side's parsed source text.
- The tests inside a call through an alias of the plain runner are indexed under that call's name, as they would be
  under the literal spelling, so TI02 and `report.testIntegrity.changes` see the same tests.
- Must-trigger and must-not-trigger fixtures under `fixtures/test-integrity/TI03/` and `fixtures/test-integrity/TI04/`;
  `docs/LIMITS.md` and `CHANGELOG.md` updated; the action dist rebuilt.

**Out of scope (non-goals):**

- Python files: the Python alias reading stays as it is, and a Python base side borrowing the head's alias map is a
  separate follow-up.
- Scope tracking: a name bound more than once is never read, whichever binding a call would actually see.
- `let`, `var`, destructuring, an alias of an alias, an alias imported from another file, an alias inside a function or
  block, a conditional alias (`cond ? describe : describe.skip`) and an initializer that is a call (`it.skipIf(x)`).
- A new message code, report field, schema change, input, setting or dependency.

## Acceptance Criteria

- **AC-1** Given a modified test file `src/user.test.ts` whose base text is `describe("all", () => {`,
  `  it("a", () => {});`, `});` and whose head text is `const d = describe.skip;`, `d("all", () => {`,
  `  it("a", () => {});`, `});`, with the diff between them and both texts in `testSources` When the check runs in mode
  `block` and again in mode `warn` Then `report.testIntegrity.signals` holds a TI03 signal for `src/user.test.ts` at
  line 2 with the "unconditional skip on an existing test" detail, of severity `block` in mode `block` and `warn` in
  mode `warn`
  - verify: integration
- **AC-2** Given a modified test file `src/user.test.ts` whose base text is `it("a", () => {});` and whose head text is
  `const f = it.only;`, `f("a", () => {});`, with the diff and both texts in `testSources` When the check runs in mode
  `block` Then `report.testIntegrity.signals` holds one TI04 signal for `src/user.test.ts` at line 2 with severity
  `block`
  - verify: integration
- **AC-3** Given, for each spelling `it.skip`, `test.skip`, `describe.skip`, `xit`, `xdescribe`, `it.todo`, `it.only`,
  `describe.only`, `fit` and `fdescribe`, one modified test file whose head declares `const a = <spelling>;` on its
  first line and replaces a removed `it("n", () => {});` with `a("n", () => {});`, and the same file with
  `<spelling>("n", () => {});` written literally in place of the removed line, with both texts in `testSources` When the
  check runs in mode `block` on each Then the aliased file gives the same TI03 and TI04 signals as the literal file
  (same ids, severities and details), and every aliased file gives at least one signal
  - verify: integration
- **AC-4** Given a modified test file whose base text is `const d = describe;`, `d("all", () => {`,
  `  it("a", () => {});`, `});` and whose head text changes only the first line to `const d = describe.skip;`, with the
  diff and both texts in `testSources` When the check runs in mode `block` Then `report.testIntegrity.signals` holds a
  TI03 signal of severity `block` for that file
  - verify: integration
- **AC-5** Given a modified test file whose base text is `describe("all", () => {`, `  it("a", () => {`,
  `    expect(1).toBe(1);`, `  });`, `});` and whose head text adds the first line `const d = describe;` and calls
  `d("all", () => {` in place of `describe("all", () => {`, the rest unchanged, with the diff and both texts in
  `testSources` When the check runs in mode `block` Then the report holds no TI02, TI03 or TI04 signal for that file,
  and `report.testIntegrity.changes` lists no test of that file as removed or renamed
  - verify: integration
- **AC-6** Given AC-1's base and head as `src/once.test.ts`, and five more files with AC-1's base and a head that is
  AC-1's head plus one other binding of `d`: `function helper() { const d = 1; return d; }`, `function helper(d) {
  return d; }`, `import { d } from "./helpers";`, the assignment `d = describe;` at the top level, and a second
  top-level declaration `let d;`, each with its diff and both texts in `testSources` When the check runs in mode `block`
  Then `src/once.test.ts` has a TI03 signal at line 2, and none of the five other files has a TI03 or TI04 signal
  - verify: integration
- **AC-7** Given AC-1's base as two files, one whose head is AC-1's head with the alias named `s`, and one whose head
  names the alias with the non-ASCII letter written in the test source as the escape `é` (the head reads
  `const é = describe.skip;` and `é("all", () => {`), with diffs and both texts in `testSources` When the
  check runs in mode `block` Then the `s` file has a TI03 signal at line 2 and the `é` file has no TI03 or TI04
  signal
  - verify: integration
- **AC-8** Given one modified test file whose head adds only the line `const d = describe.skip;` at the top and calls
  `d` nowhere, and a second whose head adds `const e = describe.skip;` and replaces `describe("all", () => {` with
  `e("all", () => {`, with diffs and both texts in `testSources` When the check runs in mode `block` Then the first file
  has no TI03 or TI04 signal, neither file has a signal at the line of its `const`, and the second file has a TI03
  signal at the line of `e("all"`
  - verify: integration
- **AC-9** Given a modified test file whose base text is `const d = describe.skip;`, `d("all", () => {`,
  `  it("a", () => {});`, `});` and whose head text is `describe.skip("all", () => {`, `  it("a", () => {});`, `});`,
  with the diff and both texts in `testSources` When the check runs in mode `block` Then the report holds no TI03
  signal for that file, because the removed `d("all"` line, read through the base side's alias, is the same skip
  - verify: integration
- **AC-10** Given `docs/LIMITS.md` When it is read Then the "Forms at the start of a line" entry no longer calls the
  `const` alias a follow-up of CORE-620, says that an alias is read only when its name is bound exactly once in the
  file, by one top-level `const`, and that the index and the line readers read the alias name the same way, and names
  as misses: any other binding of the name, `let` and `var`, destructuring, an alias of an alias or from another file,
  an initializer that is not a bare spelling, the conditional alias, a side whose text is unavailable or that the test
  index refused, and a focus that only a changed alias declaration adds (TI04 reads call lines only)
  - verify: unit

## Constraints

- An alias can only add a skip or focus reading, never remove one the literal spelling gives: every existing TI03 and
  TI04 test and fixture passes unchanged, and the Skylos benchmark results are unchanged.
- Python files are read exactly as before: every existing Python TI03 alias test passes unchanged.
- No schema change, no new message code or report field, no new input, setting or dependency; Report v2 stays additive.
- The core package stays pure: no file, process, network, clock or random access in `packages/core/src`.
- No test text reaches a signal or message: a finding holds a path, a line number and the existing fixed sentence.
- Reading the aliases adds no second parse of a test file and stays linear in the file's length.
- Non-ASCII names appear in plan, tests and fixtures only as `\u` escapes in JS strings, never raw.
- `CHANGELOG.md` gains a line under Unreleased; `packages/action/dist` is rebuilt.

## Assumptions

- Without `testSources`, or for a side whose text the test index refused, no alias is read on that side and only the
  literal spellings count; `docs/LIMITS.md` names the miss (AC-10).
- An alias declared but called nowhere gives nothing; only a call through it can give a signal.
- A focus added only by changing an alias declaration's initializer is missed, because TI04 has no pair pass and reads
  call lines only; a skip added the same way is caught by TI03's pair pass (AC-4).
- `export const` at the top level counts as a top-level `const`; each declarator of a top-level `const` statement is
  its own alias candidate.
- The ticket text (Linear CORE-620) was not readable in this run; the scope comes from the increment description and
  the coordinator's decisions file, which supersede that file's earlier "last binding wins" line.
- PHARN's gate discovery finds the `test` script (`vitest run`), so the criteria run at verify.
