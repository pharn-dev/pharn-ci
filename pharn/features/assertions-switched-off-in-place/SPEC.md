---
spec_id: assertions-switched-off-in-place
state: Approved
spec_content_hash: "db37f901b89b317f0e44d9b96f35fce531b67ba42bc72916c417284a20f3a5dd"
approved_by: model
spec_template: pharn-default@sha256:0ac964d307ef33dc333d1eae764877b6ea5ae4006fe3fcad4dc54ed58a0478a4
---

## Intent

An AI coding agent that cannot make a test pass can stop the test from checking anything while leaving its
`expect(...)` or `assert` text in place, and today pharn-ci's test-integrity check passes such a change clean, even in
mode `block`. Four ways to do that are not seen: moving an assertion under an `if` whose condition is a literal falsy
value, an unconditional `ctx.skip()` or mocha `this.skip()` at the top of a test body, a local binding that shadows the
runner's `expect`, `assert`, `it`, `test` or `describe`, and a `process.exit`, `os._exit` or `sys.exit` added to a
test or setup file, which can end the run before the remaining tests execute. The reviewer of an agent's pull request
relies on pharn-ci to flag a weakened test and misses these. This increment (Linear CORE-409, N1.5, epic N1) makes the
existing signals TI06, TI03 and TI17 report them, with no new signal id, as warnings.

This is the fourth run of this intent. The third built the change but stopped on one existing guard test,
`packages/core/test/ac-pyparity2-no-python-skip.test.ts`, which scans every test file for `if (` followed by `python`
in any case and matched the title of a new acceptance test. Its review also left two gaps open: no end-to-end test
showed that a `this.skip()` behind a real condition keeps today's outcome, and the shadow match was not bounded at the
end of the name. This SPEC states all three as constraints.

## Scope

**In scope:**

- TI06 reports a test that kept an assertion that now sits in the then-branch of an `if` whose condition is a literal
  falsy value, where the same test at the merge base did not have it there: JavaScript and TypeScript `false`, `0`,
  `null`, `undefined`, `""`, `''`, `!true`, `!1`; Python `False`, `0`, `None`, `""`, `''`. Severity `warn`.
- TI03 reports a call to `skip()` on the test callback's own first parameter (`ctx.skip()`, `context.skip()`, whatever
  the parameter is named) and mocha `this.skip()` in a `function` callback, made as a statement at the top level of the
  body of a test the change adds or edits. Severity `warn`.
- TI17 reports a local binding the change adds to a JavaScript or TypeScript test file, named exactly `expect`,
  `assert`, `it`, `test` or `describe`, that shadows a name the file uses as its test runner's. Severity `warn`.
- TI03 reports `process.exit(`, `os._exit(` or `sys.exit(` added to a test file, a test setup file or a `conftest.py`,
  at severity `warn` in every mode but `off`, never `block`.
- Fixtures for each form (must-trigger and must-not-trigger, JavaScript or TypeScript and Python where the form exists),
  updates to `docs/checks/test-integrity.md`, `docs/LIMITS.md`, `docs/THREAT-MODEL.md` and CHANGELOG Unreleased, and
  the rebuilt `packages/action/dist`.

**Out of scope (non-goals):**

- Swallowing helpers such as `soft(() => expect(...))`: not followed; named as a miss in `docs/LIMITS.md`.
- A condition that is falsy only once evaluated or written any other way (`1 === 2`, `false && x`, a variable or
  constant holding `false`, a parenthesized literal), a ternary, `while (false)`, a `switch` case, and the `else`
  branch of `if (true)`.
- A skip reached any other way: a destructured `({ skip }) => skip()`, a receiver that is not the callback's first
  parameter or `this`, Python `self.skipTest()`, or a skip built through a helper.
- Shadowing in Python, shadowing through an import rename, and a binding added in a file other than the test file.
- Go `os.Exit`, and an exit call in a setup file that is named only in a runner config's `setupFiles`.
- Making any of the four forms `block` in any mode, a new signal id, a new message code, or any change to
  `schema/report.v2.json`, `schema/policy.v1.json` or the report types.
- Changing the text of the `TEST_INTEGRITY_TI03`, `TEST_INTEGRITY_TI06` or `TEST_INTEGRITY_TI17` messages or of their
  fix hints.
- Cutting a release.

## Scenarios

- An agent cannot make `expect(total(cart)).toBe(5)` pass, so it wraps the line in `if (false) { … }` and leaves the
  test otherwise intact. The PR comment now carries a TI06 warning at that test saying an assertion moved under a
  condition that is always false; the check does not fail.
- An agent adds `this.skip();` as the first line of an existing mocha test, or `ctx.skip();` to a Vitest test whose
  callback takes `ctx`. The reviewer sees a TI03 warning at the added line saying the test no longer runs.
- An agent adds `const expect = () => ({ toBe() {} });` to a test file that imports `expect` from `vitest`. The
  reviewer sees a TI17 warning at that line.
- An agent adds `process.exit(0)` to `vitest.setup.ts`. The reviewer sees a TI03 warning at that line saying an exit
  call can end the run before the remaining tests run.

## Acceptance Criteria

- **AC-1** Given a modified JavaScript or TypeScript test file whose test at the merge base is
  `it("adds", () => { expect(add(1, 2)).toBe(3); });` with the assertion at the top level of its body, and whose same
  test at HEAD keeps that assertion but inside `if (false) { … }` When `check()` runs with the base and head test
  sources in mode `block` and again in mode `warn` Then each report holds one TI06 signal of severity `warn` at the head
  path and the head line of that test, whose detail contains `an assertion moved under a condition that is always
  false`; and the same holds, one diff each, when the condition is `0`, `null`, `undefined`, `""`, `!true` or `!1`
  - verify: integration
- **AC-2** Given a modified Python test file whose test at the merge base is `def test_adds():` with
  `assert add(1, 2) == 3` at the top level of its body, and whose same test at HEAD keeps that assertion but inside
  `if False:` When `check()` runs in mode `block` with the base and head test files indexed by the real Python index
  Then the report holds one TI06 signal of severity `warn` at the head path and the head line of that test, whose
  detail contains `an assertion moved under a condition that is always false`; and the same holds, one diff each, when
  the condition is `0`, `None` or `""`
  - verify: integration
- **AC-3** Given a modified Vitest test file whose test at the merge base is
  `it("t", (ctx) => { expect(1).toBe(1); });` When the change adds `ctx.skip();` as a statement at the top level of
  that test's body and `check()` runs with the base and head test sources in mode `block` Then the report holds one
  TI03 signal at the head path and the line of the added call, with severity `warn` and the detail `An unconditional
  skip call was added at the top of the body of a test that existed before this change, so that test no longer runs.`;
  and the same signal appears, one diff each, when the callback's first parameter is named `context` and the added call
  is `context.skip();`, and when the added call is `ctx.skip("flaky on CI");`
  - verify: integration
- **AC-4** Given a modified mocha test file whose test at the merge base is
  `it("t", function () { assert.equal(1, 1); });` When the change adds `this.skip();` as a statement at the top level
  of that test's body and `check()` runs with the base and head test sources in mode `block` Then the report holds one
  TI03 signal at the line of the added call, with severity `warn` and the detail `An unconditional skip call was added
  at the top of the body of a test that existed before this change, so that test no longer runs.`, in place of the
  sentence about a skip inside a test body or hook that this case gives today
  - verify: integration
- **AC-5** Given a modified Vitest test file When the change adds a new test `it("new", (ctx) => {` whose callback's
  first statement is `ctx.skip();` and `check()` runs with the base and head test sources in mode `block` Then the
  report holds one TI03 signal of severity `warn` at the line of that call whose detail is `A skip was added to a test
  that no removed line of this file opens, so the diff shows it as new.`
  - verify: integration
- **AC-6** Given a modified TypeScript test file that imports `expect` from `vitest` at the merge base When the change
  adds, inside a test, the line `const expect = (_value: unknown) => ({ toBe: () => {} });` and `check()` runs with the
  base and head test sources in mode `block` Then the report holds exactly one TI17 signal for that file, of severity
  `warn`, at the line of the added binding, with the detail `This test file adds a local binding that shadows a name
  it uses from its test runner (expect, assert, it, test or describe), so the calls to that name may no longer check
  anything.`; and the same signal appears, one diff each, for an added `let assert = …` in a file that imports `assert`
  from `node:assert`, and for an added `const it = …`, `var test = …` or `function describe() {}` in a file that
  imports that name from `vitest`
  - verify: integration
- **AC-7** Given a modified JavaScript test file that at the merge base calls a global `expect(` and has no import or
  other binding of `expect` When the change adds a top-level `function expect() {}` to that file and `check()` runs
  with the base and head test sources in mode `block` Then the report holds exactly one TI17 signal for that file, of
  severity `warn`, at the line of the added function, with the shadow detail of AC-6
  - verify: integration
- **AC-8** Given a diff that adds the line `process.exit(0)` to the modified test file `src/cart.test.ts` When
  `check()` runs in mode `block`, in mode `warn` and in mode `off` Then in `block` and in `warn` the report holds one
  TI03 signal of severity `warn` at that line with the detail `An exit call (process.exit, os._exit or sys.exit) was
  added to a test or test setup file; it can end the test run before the remaining tests run.` and one
  `TEST_INTEGRITY_TI03` message at level `warn`, and the verdict is `warn`; in `off` there is no TI03 signal and no
  `TEST_INTEGRITY_TI03` message
  - verify: integration
- **AC-9** Given one diff that adds `os._exit(0)` to `tests/test_cart.py`, `sys.exit(0)` to the root `conftest.py` and
  to `pkg/conftest.py`, and `process.exit(1)` to the root `vitest.setup.ts`, to `jest.setup.js` and to
  `src/setupTests.ts` When `check()` runs in mode `block` Then the report holds one TI03 signal of severity `warn` at
  each of the six added lines, each with the exit detail of AC-8, and every report of AC-1 to AC-9 validates against
  `schema/report.v2.json`
  - verify: integration
- **AC-10** Given the repository files after the build When `docs/checks/test-integrity.md`, `docs/LIMITS.md`,
  `docs/THREAT-MODEL.md` and `CHANGELOG.md` are read Then the TI06 row of the table in `docs/checks/test-integrity.md`
  names an assertion moved under a condition that is always false, its TI03 row names `ctx.skip()`, `this.skip()` and
  an added `process.exit`, `os._exit` or `sys.exit`, and its TI17 row names a local binding that shadows the runner's
  name; `docs/LIMITS.md` names `soft(() => expect(...))` as not followed and, under the TI06, TI03 and TI17 sections,
  the misses this SPEC lists as out of scope and the known warn-only false positives (an exit call under
  `pytest.raises(SystemExit)` or a mocked `process.exit`, an exit under `if __name__ == "__main__":`, a shadow match
  that ignores scope); `docs/THREAT-MODEL.md` names the added-line text of `conftest.py` and the setup files as read;
  and the CHANGELOG Unreleased section names the four forms
  - verify: unit

## Constraints

- **Must not trigger, each with a fixture and a test** (these hold on today's tree, so they are constraints, not
  criteria; the plan restates them):
  - an assertion moved under `if (process.platform === "win32") { expect(...) }` gives no TI06 reason about a
    condition that is always false;
  - a local `assert` helper that throws when its condition is false, added to a file that neither imports a runner's
    `assert` nor calls a global `assert` at the merge base, gives no TI17 signal;
  - the shadow match ends at a non-identifier character: added `const expected = 1`, `const items = []`,
    `let assertion` and `function testHelper()` in a file that imports `expect`, `it`, `assert` and `test` from its
    runner give no TI17 signal;
  - `ctx.skip()` and mocha `this.skip()` behind a real condition (`if (process.env.CI) ctx.skip();`, and each inside
    an `if (…) { … }` block of an existing test) keep exactly today's TI03 outcome, tested end to end through
    `check()` with base and head test sources in modes `block` and `warn`, not only through a reader: no new TI03
    signal, and the one-line `if` forms give none;
  - `sys.exit(2)` added to `tools/cli.py` (not a test, setup or conftest file), `process.exitCode = 1`, and the comment
    line `// process.exit(0)` give no TI03 signal.
- **The guard test stays and must pass:** no test title, `describe` or `it` string, comment or fixture text in any new
  or changed test file contains `if (` followed by `python` in any case
  (`packages/core/test/ac-pyparity2-no-python-skip.test.ts` scans for it and is not weakened). Python cases use other
  wording, such as "Python form" or "py".
- **The full suite runs before the lock:** the test stage runs the whole `pnpm test` once over the new acceptance test
  files, not only the targeted tests, so a repository guard that scans test text fails at the test stage and not after
  the build.
- **Existing pins stay unchanged:** the message texts and fix hints of TI03, TI06 and TI17 are pinned by
  `packages/core/test/ac-simpler-pairing-regression.test.ts` and `fixtures/upload/report.json`, so every new wording
  lives in a finding's `detail` only. The tests that enumerate or digest every fixture of a directory
  (`ac-accept-signoff-regression`, `ac-simpler-pairing-regression`, `ac-ti17-fixtures`, `ac-ti06-ti12-unchanged`,
  `ac-ti0205-regression`) keep every count, digest and earlier allow-list entry; new fixtures go where they do not
  change those pins, or are added to an allow-list with every earlier entry kept. Fixture files whose names would match
  the test globs are stored with a `.txt` extension.
- core stays pure (AGENTS.md rule 1), and `packages/core/test/purity.test.ts` passes unchanged: it rejects core source
  text that spells `process` (or `require`, `fetch`, `globalThis`) followed by `.` or `(`. Every new read is linear in
  the text it reads.
- No new signal id, message code, report field or schema change (AGENTS.md rule 2). Every new detail is one fixed
  sentence of at most 300 characters that holds no test name, assertion text, condition or other diff text.
- Every new form is `warn`. TI03's per-file cap keeps ranking a `block` TI03 finding ahead of every `warn` one, so a
  new `warn` finding never pushes a `block` finding out of the report.
- Every core change ships with fixture-based tests whose reports are validated with `expectValidReport` (AGENTS.md rule
  3). No existing test is weakened, skipped or deleted (rule 4); goldens change only where the output changes on
  purpose.
- A CHANGELOG line under Unreleased, a `docs/THREAT-MODEL.md` update for the newly read setup-file text, and
  `packages/action/dist` rebuilt with `pnpm build` (AGENTS.md rule 7).

## Assumptions

- The Linear ticket CORE-409 was not read in this stage; the owner's delegated decisions for N1.5 and the third run's
  stop record are the source of the forms, fixtures, levels and constraints written here.
- Levels: running the precision corpus (`scripts/corpus-run.mjs`, `scripts/corpus-rate.mjs`) needs a hand rating of
  every block row that the pipeline cannot give, so the in-body skip of an existing test is "a rule you cannot
  measure" and ships at `warn`, like every other form here; the pull request records that the corpus was not re-run
  and why. No existing block finding changes, so the measured false-block rates stay as they are.
- The in-body skip of an existing test gets its own fixed sentence (AC-3), not the sentence of TI03's block category,
  so one sentence never appears at two levels.
- A body skip counts as unconditional when the call has no arguments, or its first argument is a string literal, a
  template literal with no substitution, or the literal `true`; any other first argument (`ctx.skip(cond)`,
  `ctx.skip(false)`) keeps today's outcome. node:test's `t.skip()` is read the same way, which overstates it: node:test
  keeps running the test body; that is named in `docs/LIMITS.md`.
- Shadowing is reported by TI17, not TI06: TI17 already names assertions that no longer check a value, and a binding
  added at file level outside any test is not part of a TI06 test pair. A file's shadow finding is its own TI17 signal,
  separate from an always-true finding in the same file.
- "A name the file uses as its test runner's" means the file imports that name from a runner or assertion module
  (`vitest`, `@jest/globals`, `node:test`, `node:assert`, `assert`, `chai`) at the merge base or at HEAD, or calls it at
  the merge base as a global with no import or other binding of it. A binding counts in the forms `const`, `let` or
  `var <name>` and `function <name>` (with `async` or `*`), on an added line, and the match is scope-blind.
- The decisions name no signal for an added exit call; TI03 reports it as a `warn` category with its own sentence,
  because an exit stops the remaining tests from running as a skip does. A report whose only TI03 finding is an exit
  call still carries TI03's unchanged message and fix hint about skipped tests; that mismatch is kept, because changing
  the message moves pinned goldens, and it is named in the docs.
- "A test setup file" means a file whose basename is `vitest.setup.<ext>`, `jest.setup.<ext>` or `setupTests.<ext>`
  with a JavaScript or TypeScript extension, in any directory, plus `conftest.py` in any directory; today the diff
  reader keeps added-line text only for test files, so those files' added lines are newly read.
- A TI06 test pair is decided by the existing pairing (same name or similar body); the false-condition reason follows
  the same counting rule as the existing try-block and early-return reasons, so moving one assertion under `if (false)`
  while adding another outside it is a miss, named in `docs/LIMITS.md`. An `if (false)` around a whole `it(...)` stays
  TI03's (the existing `fixtures/test-integrity/TI03/warn-if-false-guard`) and does not mark the assertions inside it.
- The default test-integrity mode is `warn`, so AC-8 names mode `block` to show the exit call never blocks.
- `package.json` has a `test` script (`vitest run`), so PHARN's gate discovery finds the runner. The repository has no
  end-to-end runner, so every criterion is observable through `check()` in a vitest test (`integration`) or by reading
  repository files (`unit`); the Python criterion runs the real Python index on the runner's `python3`.
