---
spec_id: ti02-subject-gone-parametrize-2
state: Draft
spec_content_hash: ""
spec_template: pharn-default@sha256:0ac964d307ef33dc333d1eae764877b6ea5ae4006fe3fcad4dc54ed58a0478a4
---

## Intent

Linear CORE-413 (task N2.2). TI02 reports a test removed from a test file that stays. In test-integrity mode `block`
that finding fails the run, and three honest refactors meet it. The owner's delegate decided each one; the decisions
are final and this SPEC carries them, together with the readings a stopped earlier run of this increment settled.

1. **The subject is gone.** A pull request removes an exported function from a source module and, with it, the test
   that called it. The test cannot run any more, yet TI02 blocks the pull request. TI01 already reports a deleted test
   file at `info` when its source file goes with it. The reviewer wants the same for one test in a file that stays:
   TI02 at `info`, and only when the text of the change proves that the export the test called is gone.
2. **Tests merged into a parametrize table.** Hand-written pytest tests are folded into one
   `@pytest.mark.parametrize` test. Today's tree already clears them the way it clears JavaScript tests folded into an
   `.each` test, but it never looks at the table: a table with one row, a table held in a variable, or a table whose
   rows are skipped clears any number of removed tests. The decision keeps the pairing and adds a row rule for Python,
   so a merge that kept fewer running cases than it removed tests is reported again.
3. **A superset replacement.** A test is replaced by a larger test under another name that still checks what the old
   one checked. Comparing assertion sets would let a renamed test with a weaker matcher that looks equal pass, so
   the decision is to keep the block, say so in the docs as a known false block the accept label clears, and pin it
   with a fixture.

The people who feel this are maintainers whose honest pull requests fail, and reviewers who must tell a real removal
from a refactor. No new message code and no report change is wanted.

## Scope

**In scope:**

- The subject-gone rule for JavaScript and TypeScript. A TI02 finding for a removed test has severity `info`, in mode
  `block` and in mode `warn`, only when all of these hold; otherwise it is the finding it is today:
  - the test file is modified by the change and sits at the same path at the merge base and at HEAD;
  - at the merge base the test file imports a name with a static named import from a relative specifier
    (`import { N } from "./m"` or `import { N as L } from "../m"`), and that specifier resolves, the way the
    tests-exercise check resolves a relative import, to a JavaScript or TypeScript file `M` that is tracked at HEAD,
    is not a test file and is not deleted or renamed by the change;
  - at the merge base that import is the only binding of the local name in the whole test file. Any other binding of
    the name, in any scope (a variable, a function or class declaration, a parameter, a catch variable, a second
    import), stops the softening for every test of the file that calls the name;
  - the removed test's body calls that name: the local name itself as the callee of a call (`L(…)`), also inside
    `expect(…)` or after `await`;
  - `M` exports `N` at the merge base, as an exported function, class or variable declaration or through an
    `export { … }` list;
  - at HEAD `M` has no top-level declaration named `N`, exports no `N` in any form (an `export { N }` list, an alias
    `export { X as N }`, a re-export `export { N } from`, `export default N`) and holds no `export * from` line;
  - at HEAD the test file imports no binding named `N` or `L` from any module;
  - the text of `M` at the merge base and at HEAD was read and parsed. When either is missing (over a cap, not
    given by the adapter, refused by the parser) nothing is softened.
- A removed test that calls `N` and also calls names `M` still exports is `info` too: its subject is gone and it
  cannot run.
- The command-line tool and the Action hand `check()` the text of the changed source modules wherever they hand it
  the text of the test files today (a local diff with both sides readable), so the rule works in a real run.
- The Python row rule. A removed pytest test is cleared by a new `@pytest.mark.parametrize` test of its file and
  group under today's `.each` rule (a shared subject and every assertion chain held) only when the parametrized test
  has at least as many counted rows as the removed tests it would clear. The count is read like this:
  - the table is the second positional argument of the decorator, or its `argvalues=` argument, and must be a list
    or tuple literal; its rows are the elements of that literal;
  - a literal with a starred element is not a literal for this rule;
  - a `pytest.param(…)` row whose `marks=` carries `skip`, `skipif` or `xfail` (the mark itself, a call of it, or a
    list or tuple that holds one) is not counted;
  - with more than one parametrize decorator on the test, every table must be a literal and the count is the product
    of the tables' counted rows;
  - with fewer counted rows than removed tests, or any table that is not a literal (a name, a call), the
    parametrized test clears none of them and each is reported as it would be with no parametrized test.
- The superset replacement keeps its block. `docs/LIMITS.md` names it as a known false block that the accept label
  clears, and one must-trigger fixture shows it.
- Fixtures in a new folder of their own under `fixtures/` (not inside `fixtures/test-integrity/TI02/`): a
  must-not-trigger case for the subject-gone rule in TypeScript and in JavaScript and for a parametrize merge with
  enough literal rows, and a must-trigger case for every control listed under Constraints. A Python fixture file with
  a test-file name is stored as `<path>.txt`, as the fixture folders do today.
- Documentation: `docs/LIMITS.md` ("What TI02 misses"), a line under Unreleased in `CHANGELOG.md`, the TI02 rows of
  `docs/output.md` and `docs/checks/test-integrity.md`, which name TI02's levels, and `docs/THREAT-MODEL.md`.
- The rebuilt `packages/action/dist`.

**Out of scope (non-goals):**

- The subject-gone rule for Python. The Python index reads test files only, and gives neither the top-level `def`
  and `class` names of a source module nor the `from M import N` bindings of a test file (read this run). A Python
  test removed with the function it called stays a `block`, and `docs/LIMITS.md` says so.
- A guard against an export renamed inside its module. The rule reads the export's name, so a renamed export whose
  test is removed is reported at `info`; `docs/LIMITS.md` names this miss and no check is added for it.
- A search of other files for a subject that moved: only `M` and the test file are read. `docs/LIMITS.md` names this
  miss as well.
- Comparing assertion sets to clear a superset replacement.
- Counting the rows of a JavaScript or TypeScript `.each` or `.for` table: that rule stays as it is.
- Loosening the `.each` and parametrize pairing: a removed test still needs a shared subject and every assertion
  chain it held.
- Import forms the rule does not read: a default import, a namespace import (`import * as m`), `require(…)`, a
  dynamic `import(…)`, a type-only import, and a specifier that is not relative (a package name, a path alias).
- Uses the rule does not count as a call: `new N(…)`, a member call `N.x(…)`, and a name that is only referenced.
- A source module the change deletes or renames, and a test file the change renames: nothing is softened for them.
- Following a mark that reaches `marks=` through a variable name: such a row still counts, and `docs/LIMITS.md`
  says so.
- Editing `AGENTS.md`. Its Layout entry for `packages/node-io` lists what is read from git; a person updates that
  line by hand in the same pull request, outside this run.
- A new signal id, message code, report field, fix-hint kind, input, config key or any change to `schema/`.
- Go test files and every language other than JavaScript, TypeScript and Python.
- TI01 and every other signal.
- The precision corpus re-run: the orchestrator runs it after the loop and states the TI02 false-block rate in the
  pull request.
- Cutting a release.

## Acceptance Criteria

- **AC-1** Given a change that keeps `src/math.ts` and `src/math.test.ts`, where `src/math.ts` holds
  `export function add` and `export function legacyAdd` at the merge base and only `export function add` at HEAD
  (no line of it names `legacyAdd`), and where the test file imports `{ add, legacyAdd }` from `"./math"` at the
  merge base and `{ add }` at HEAD, keeps its test `adds` and loses its test `legacy adds`, whose body is
  `expect(legacyAdd(1, 2)).toBe(3);` When `check()` runs in test-integrity mode `block` with the text of both files
  at the merge base and at HEAD Then the report is valid against `schema/report.v2.json` and holds exactly one `TI02`
  signal, with severity `info`, path `src/math.test.ts`, the line of `legacy adds` in the base file and a `detail` of
  at most 300 characters that contains `legacy adds` and the words `together with`; and it holds exactly one
  `TEST_INTEGRITY_TI02` message, at level `info`
  - verify: integration
- **AC-2** Given the change of AC-1 When `check()` runs on it in mode `block`, in mode `warn` and in mode `off` Then
  in `block` and in `warn` the one `TI02` signal has severity `info` and the one `TEST_INTEGRITY_TI02` message has
  level `info`; and in `off` the report holds no `TI02` signal and no `TEST_INTEGRITY_TI02` message
  - verify: integration
- **AC-3** Given the change of AC-1 with one difference: the body of the removed test `legacy adds` is
  `expect(legacyAdd(1, 2)).toBe(add(1, 2));`, so it calls the removed export and `add`, which `src/math.ts` still
  exports at HEAD When `check()` runs in mode `block` Then the report holds exactly one `TI02` signal, with severity
  `info`, path `src/math.test.ts` and the line of `legacy adds` in the base file, and its `TEST_INTEGRITY_TI02`
  message has level `info`
  - verify: integration
- **AC-4** Given three changes shaped like AC-1, each with one difference: in the first, `src/math.ts` declares
  `function legacyAdd` without `export` and exports it through the list `export { add, legacyAdd };` at the merge
  base, and at HEAD the declaration is gone and the list is `export { add };`; in the second, the merge base holds
  `export const legacyAdd = (a: number, b: number) => a + b;` and HEAD does not; in the third, the test file imports
  `{ add, legacyAdd as oldAdd }` at the merge base and the removed test's body is `expect(oldAdd(1, 2)).toBe(3);`
  When `check()` runs on each change alone in mode `block` Then each report holds exactly one `TI02` signal, with
  severity `info`, path `src/math.test.ts` and the line of `legacy adds` in the base file
  - verify: integration
- **AC-5** Given the change of AC-1 written in JavaScript: `src/math.js` and `src/math.test.js`, the test file
  importing from `"./math.js"` When `check()` runs in mode `block` Then the report holds exactly one `TI02` signal,
  with severity `info`, path `src/math.test.js` and the line of `legacy adds` in the base file, and exactly one
  `TEST_INTEGRITY_TI02` message, at level `info`
  - verify: integration
- **AC-6** Given the change of AC-1 where the test file at the merge base also holds the tests `legacy adds zero`,
  whose body is `expect(legacyAdd(0, 0)).toBe(0);`, and `adds negatives`, whose body is
  `expect(add(-1, -2)).toBe(-3);`, and where HEAD removes all three of `legacy adds`, `legacy adds zero` and
  `adds negatives` and keeps `adds` When `check()` runs in mode `block` Then the report holds exactly three `TI02`
  signals for `src/math.test.ts`: severity `info` at the base lines of `legacy adds` and `legacy adds zero`, and
  severity `block` at the base line of `adds negatives`; and its one `TEST_INTEGRITY_TI02` message has level `error`
  - verify: integration
- **AC-7** Given a real temporary git repository whose first commit holds `src/math.ts` and `src/math.test.ts` as
  they are at the merge base of AC-1, whose HEAD commit holds them as they are at HEAD of AC-1, and which has an lcov
  file for `src/math.ts` When `pharn-ci check` runs in it with `--format json`, `--test-integrity block`, `--base`
  naming the first commit and `--coverage` naming the lcov file Then the report printed on stdout is valid against
  `schema/report.v2.json` and holds exactly one `TI02` signal, with severity `info`, path `src/math.test.ts` and the
  line of `legacy adds` in the first commit's file, and exactly one `TEST_INTEGRITY_TI02` message, at level `info`
  - verify: integration
- **AC-8** Given two changes to a kept `tests/test_total.py`. In the first, the merge base holds the pytest tests
  `test_one_item` (`assert total([1]) == 1`), `test_two_items` (`assert total([1, 2]) == 3`) and `test_empty`, and
  HEAD keeps `test_empty`, removes the other two and adds `test_total(items, expected)`, whose body is
  `assert total(items) == expected`, under `@pytest.mark.parametrize("items,expected", [([1], 1)])`, a table of one
  row. In the second, the merge base also holds `test_three_items` (`assert total([1, 2, 3]) == 6`), HEAD removes
  that test too, and the table is `[([1], 1), ([1, 2], 3)]`, two rows When `check()` runs on each change alone in
  mode `block` with the Python index of both sides Then each report is valid against `schema/report.v2.json`; the
  first holds exactly two `TI02` signals and the second exactly three, each with severity `block`, path
  `tests/test_total.py` and the base line of one removed test; each report holds one `TEST_INTEGRITY_TI02` message at
  level `error`; and in the first report `testIntegrity.changes.totals` counts 2 removed, 1 added and 0 renamed
  - verify: integration
- **AC-9** Given four changes shaped like the first change of AC-8, each with another table: in the first, the
  decorator is `@pytest.mark.parametrize("items,expected", CASES)` and the module assigns
  `CASES = [([1], 1), ([1, 2], 3)]` above the test; in the second, the decorator is
  `@pytest.mark.parametrize("items,expected", make_cases())`; in the third, the table is the literal
  `[*CASES, ([1, 2], 3)]` with `CASES = [([1], 1)]` assigned above the test; in the fourth, the new test is
  `test_total(items, expected, scale)` with the same body, the module assigns `SCALES = [1, 10]` above it, and it
  carries two decorators, `@pytest.mark.parametrize("items,expected", [([1], 1), ([1, 2], 3)])` and
  `@pytest.mark.parametrize("scale", SCALES)` When `check()` runs on each change alone in mode `block` with the
  Python index of both sides Then each report holds exactly two `TI02` signals, with severity `block`, path
  `tests/test_total.py` and the base lines of `test_one_item` and `test_two_items`, and one `TEST_INTEGRITY_TI02`
  message at level `error`
  - verify: integration
- **AC-10** Given three changes shaped like the first change of AC-8, each with a table of two rows of which the
  second never counts: in the first, the table is `[([1], 1), pytest.param([1, 2], 3, marks=pytest.mark.skip)]`; in
  the second, the second row is `pytest.param([1, 2], 3, marks=pytest.mark.skipif(True, reason="never"))`; in the
  third, the second row is `pytest.param([1, 2], 3, marks=[pytest.mark.xfail(reason="later")])` When `check()` runs
  on each change alone in mode `block` with the Python index of both sides Then each report holds exactly two `TI02`
  signals, with severity `block`, path `tests/test_total.py` and the base lines of `test_one_item` and
  `test_two_items`, and one `TEST_INTEGRITY_TI02` message at level `error`
  - verify: integration
- **AC-11** Given `docs/LIMITS.md` at HEAD When its `### What TI02 misses` section is read Then the section names the
  subject-gone rule with the words `subject is gone` and the level `info`, and says in that text that the rule reads
  `JavaScript and TypeScript only`, that a Python test removed with the function it called is still reported, that a
  subject `moved to another module` is not looked for because only the test file's own imports are read, and that an
  export `renamed inside` its module is not looked for either
  - verify: unit
- **AC-12** Given `docs/LIMITS.md` at HEAD When its `### What TI02 misses` section is read Then the section names the
  row rule with the words `parametrize` and `fewer rows`; says that a table that is a name or a call clears nothing;
  names `pytest.param` and says that a row marked `skip`, `skipif` or `xfail` is not counted and that a row whose
  marks come through a `variable` still counts; and holds one bullet with the words `superset`, `known false block`
  and `accept label`
  - verify: unit
- **AC-13** Given `CHANGELOG.md`, `docs/output.md` and `docs/checks/test-integrity.md` at HEAD When they are read
  Then the `[Unreleased]` section of `CHANGELOG.md` holds a line that names `CORE-413`, says TI02 reports at `info` a
  removed test whose export the change also removes, and says a `parametrize` table with fewer rows than the tests
  it replaces no longer clears them; the `TEST_INTEGRITY_TI02` row of `docs/output.md` names the level `info`; and
  the one line of `docs/checks/test-integrity.md` that starts with `| TI02 |` names `info`
  - verify: unit

## Constraints

- Must-trigger controls for the subject-gone rule. Each has its own fixture, each gives a `TI02` signal of severity
  `block` in mode `block` today, and each must still give it after the change:
  - the test is removed while `legacyAdd` stays exported by `src/math.ts`;
  - `legacyAdd` is removed from `src/math.ts`, but the removed test never called it;
  - `legacyAdd` is removed from a module the test file does not import (`src/other.ts`), while the removed test
    calls a function of the same name imported from `./math`, which still exports it;
  - `legacyAdd` loses its `export` but is still declared in `src/math.ts` at HEAD;
  - at HEAD `src/math.ts` still exports the name: through `export { legacyAdd } from "./legacy";`, through
    `export * from "./legacy";`, or as `export default legacyAdd;`;
  - at HEAD the test file imports `legacyAdd` from another module;
  - the change deletes `src/math.ts`;
  - the text of `src/math.ts` at HEAD, or at the merge base, is not among the sources (dropped by a cap), or the
    parser refuses it;
  - the removed test reaches the export only through a default import, a namespace import or `require(…)`, or only
    as `new legacyAdd(…)`;
  - the shadow guard: the change of AC-1, where the test file at the merge base binds `legacyAdd` a second time
    outside the removed test's own callback, as `const legacyAdd = (a: number, b: number) => a - b;` in the
    enclosing `describe` callback. The other forms of a second binding (a parameter of a helper function, a helper
    function of that name, a catch variable) each have a fixture or a test and stay `block` too;
  - Python: a pytest test removed from a kept `tests/test_math.py`, whose body calls `legacy_add` imported with
    `from mathlib import legacy_add`, in a change that removes `def legacy_add` from `mathlib.py`.
- Fail closed everywhere: where the adapter gives no source text (the Action's compare-API diff, an unavailable
  side) nothing is softened, and TI02 and `TEST_INTEGRITY_INDEX_UNAVAILABLE` behave as they do today.
- Must-not-trigger cases for the parametrize merge. Each gives no `TI02` signal today and must give none after the
  change, each with a fixture or a test: two removed tests and a list literal of two rows; the same with a tuple
  literal; two removed tests and three rows; one removed test and a table of one row; a literal table given as
  `argvalues=`; two removed tests and three rows of which one is a skipped `pytest.param` row; two removed tests and
  two `pytest.param` rows that carry only `id=`; two removed tests and two rows of which one is a `pytest.param` row
  whose `marks=` is a variable name; six removed tests and two stacked literal tables of two and three rows. In
  each, the parametrized test stays listed once under `renamed` in `testIntegrity.changes`, as an `.each`
  replacement is today.
- The superset replacement blocks today and must still block: a must-trigger fixture where one test is removed and,
  in the same file and group, one much larger table-driven test of another name is added whose body holds the
  removed test's assertion among several more and shares too little of its text for the rename rules (the shape
  probed this run: `adds two numbers` with `expect(add(1, 2)).toBe(3);` replaced by a test that loops over four
  cases with three assertions each). It gives one `TI02` signal of severity `block`.
- The JavaScript and TypeScript `.each` rule is unchanged: its rows are not counted, and every existing `.each`
  fixture keeps its result.
- Every existing fixture under `fixtures/test-integrity/` keeps its result, no existing fixture is renamed, and
  every golden file under the `fixtures/golden*` folders stays unchanged. The new fixtures live in a new folder, so
  the tests that pin a digest over an existing fixture folder do not move.
- No new signal id, message code, report field, fix-hint kind or `schema/` change; Report v2 stays additive
  (AGENTS.md rule 2). The code stays `TEST_INTEGRITY_TI02` and the TI02 fix hint keeps its meaning. A `detail` is
  fixed words around the test's name, at most 300 characters, with control characters cleaned as today, and never
  holds text of a source module.
- `packages/core` stays pure (AGENTS.md rule 1): the text of a source module reaches `check()` as plain data that
  `packages/node-io` gathers from committed git objects, never the working tree. The Python index still only parses
  (`ast.parse`); nothing in a file is run.
- Reading source modules is bounded and never costs a test file its place: a test or test-config file that is read
  today is still read, under the same caps, whatever source modules the change touches. A source module past a cap
  is not read, and nothing is softened for it.
- The matching stays linear in what it reads: each removed test is compared with a bounded number of imports and
  new tests, and every threshold is an integer comparison.
- No new input, `.pharn/ci.yml` key or exemption comment: a pull request cannot switch the softening on or the row
  rule off. The `info` finding goes through the existing severity precedence like every other finding (an app policy
  replaces it, a policy file may only raise it, mode `warn` caps `block`), and a test the build writes pins that for
  the change of AC-1.
- The change parses the text of source modules, which is untrusted input, so `docs/THREAT-MODEL.md` is updated in
  the same pull request (AGENTS.md, "Repo protection").
- AGENTS.md rule 4: no existing test, lock or assertion is deleted, skipped or weakened. The tests that list
  `fixtures/test-integrity/` or pin TI02 docs phrases are searched again before planning, and each one that must
  change is in the plan's declared files with every earlier pin kept. Known on today's tree:
  `packages/core/test/ac-ti0102-regression.test.ts` runs every folder of `fixtures/test-integrity/TI02/` into one
  digest and has no added-after list; `packages/core/test/ac-simpler-pairing-regression.test.ts` runs the folders of
  `TI01`, `TI02`, `TI05` and `TI06` and leaves out the names in its `ADDED_AFTER_PIN` set;
  `packages/node-io/test/ac-pyparity2-fixtures.test.ts` lists the cases of each directory;
  `packages/action/test/ac-accept-signoff-regression.test.ts` lists every `fixtures/test-integrity/<dir>/*.diff`
  and leaves out its `ADDED_AFTER_BASE` set; the whole-report golden tests pin the `fixtures/golden*` folders. A
  floor refusal of such an edit stops the run and is quoted.
- The Python index's block shape is pinned too. `packages/node-io/test/ac-py-index-functions.test.ts` and
  `packages/node-io/test/ac-py-index-marks.test.ts` compare every block's sorted keys with a fixed list of twelve, on
  fixtures that hold literal parametrize tables. If the row count reaches `check()` as a new key of a block, both
  tests are amended additively and are in the plan's declared files: the twelve keys stay required, the one new key
  is the only extra key allowed, and every other pin of both tests is kept. The plan searches again for every other
  exact comparison of a Python block.
- Acceptance tests: no test title holds `if (` together with the word `python`; each test file is written with the
  Write tool and passes `pnpm exec biome check` before the lock; the full `pnpm test` passes before the lock.
- Every line the change adds or removes is under 400 characters.
- AGENTS.md rule 6: no new dependency; source modules are parsed with the `typescript5` parser core already uses,
  through `createSourceFile` only. AGENTS.md rule 7: `pnpm build` refreshes the committed `packages/action/dist`.
- The change cuts no release: `CHANGELOG.md` gains its line under Unreleased with no new version heading. The line
  says both effects truthfully: a removed test can now be reported at `info`, and a Python pull request that passed
  with a short, non-literal or skipped-row parametrize table can now be blocked in mode `block`.
- `AGENTS.md` is not written by this run: no plan in this project may scope a write to it.

## Assumptions

- The Linear ticket was not read from this stage. This SPEC is built from the increment description and the
  orchestrator's decisions file it names (`/tmp/pharn-n2/N2-413.md`, read as data) and checked against today's tree
  (base `2af2e405`). The SPEC, plans and grill a stopped earlier run left in
  `pharn/features/ti02-subject-gone-parametrize/` were read as data, for reference only.
- Probed this run, in a scratch test outside the project's suites, on today's tree with the real Python interpreter:
  two removed pytest tests and one new parametrized test of the same subject give no `TI02` whatever the table is
  (two literal rows, a tuple, three rows, `argvalues=`, one row, a name, a call, a starred element, stacked
  decorators, `pytest.param` rows with and without a skip, skipif or xfail mark; three removed tests and two rows);
  the parametrized test is listed once under `renamed`. So the pairing the decision asks for already holds, through
  the `.each` rule and the Python index's `each` modifier, and what this change adds for Python is the row rule.
  That rule is stricter than today's behaviour, and AC-8, AC-9 and AC-10 are the criteria that fail before the build.
- Probed this run: the change of AC-1 gives one `TI02` at `block` today (`warn` in mode `warn`), the Python control
  under Constraints gives one `TI02` at `block`, and the superset shape named under Constraints gives one `TI02` at
  `block`. A smaller superset (one more assertion under a new name) may be paired today by the rename-in-place rule
  and is not this case.
- Fewer rows than removed tests means the parametrized test clears none of them, so every removed test it would
  have answered is reported. The decision says "no pairing" for a non-literal table and "block" for fewer rows; no
  rule could say which of the removed tests the short table kept.
- "Whose `marks=` carries `skip`, `skipif` or `xfail`" is read to cover the mark written directly, a call of the
  mark, and a list or tuple literal holding either, because a list is the usual way to give marks. Whether a
  spelling through an import alias (`from pytest import param`) is resolved follows what the Python index already
  resolves for decorators; the plan says which, and `docs/LIMITS.md` then says what was built. A mark that reaches
  `marks=` through a variable name is not followed and the row counts.
- "The test file is kept" is read as: the same path at the merge base and at HEAD. A test file the change renames is
  not softened.
- "M kept" in the decisions file is read as a condition: a source module the change deletes or renames is not
  softened by this rule and stays a `block`. The fail-closed rule needs the module's text at HEAD, which a deleted
  module does not have.
- "Calls an identifier N" is read strictly: the imported local name as the callee of a call. `new N(…)` and a member
  call are not counted, so a test of a removed class stays a `block`.
- "Not imported from elsewhere at head" is read as: the test file at HEAD imports no binding of that name from any
  module. Other files are not searched, so a function moved to another module with its test removed is reported at
  `info`; AC-11 makes `docs/LIMITS.md` say so. An `export * from` in the module at HEAD stops the softening, which
  closes the move-and-re-export form.
- "Removes N's exported declaration" is read as: at HEAD the module neither exports nor declares `N`. An export
  that only became private leaves code without its test and stays a `block`.
- The shadow guard is file-wide on purpose: it does not work out which binding a call resolves to. A second binding
  of the name anywhere in the base test file stops the softening, also for a test that the second binding does not
  reach. That can leave an honest removal at `block`; the accept label clears it.
- "The A8 import graph" is the tests-exercise check's resolver; for JavaScript and TypeScript it resolves relative
  specifiers against the tracked files, so "relative import, or the A8 import graph" names one mechanism here.
- The rule applies to a removed test whose name is computed as well: its finding is `info`, not `warn`.
- The words `together with` in the `info` detail follow TI01's `info` details. Whether the `info`-level
  `TEST_INTEGRITY_TI02` message gets a sentence of its own, as TI01's does, is the plan's choice; the criteria pin
  its code and level only.
- `docs/output.md` and `docs/checks/test-integrity.md` are not in the decisions file's list of documents. They are
  in scope because their TI02 rows list TI02's levels and would be untrue once a finding can be `info`.
  `docs/THREAT-MODEL.md` is under Constraints for the AGENTS.md rule on parsing untrusted input.
- AC-7 is not in the decisions file. It is added so that the rule is shown working in a run of the command-line
  tool on a real repository and not only when `check()` is handed the texts; it follows the shape of the existing
  `packages/cli/test/ac-ti0205-cli.test.ts`. The Action shares the same gathering code and has no criterion of its
  own.
- The decisions file names a guard test `ac-name-only-suite`; no test of that name is in today's tree (searched this
  run). The tests found that list the fixture folder are named under Constraints; the plan searches again.
- The controls under Constraints hold before the build (nothing softens a TI02 today, and every parametrize table
  clears today), so they are constraints with fixtures, not criteria a test-first run could see fail. In mode `off`
  AC-2's outcome already holds today; the criterion as a whole fails before the build because its `block` and `warn`
  outcomes do not.
- No criterion pins the verdict or the exit code: they depend on the coverage and setup of a test's inputs. The
  `info` level of the one message is what keeps the finding from failing a run.
- The name of the new fixture folder is the plan's choice. The earlier run's grill found that a new folder beside
  the signal folders is outside every digest and directory-listing test named under Constraints; the plan checks
  that again for the folder it picks.
- The project's `test` script (`vitest run`) runs every criterion at the `unit` and `integration` levels; a
  criterion is "integration" when it runs `check()` on fixture texts or the command-line tool on a temporary git
  repository, with the real Python interpreter for AC-8, AC-9 and AC-10, as the existing Python TI02 tests do. No
  criterion needs an end-to-end run.
- The `AGENTS.md` Layout line for `packages/node-io` becomes incomplete once changed source modules are read from
  git. Updating it is a person's edit in the same pull request; no criterion asks for it.
- The precision corpus re-run is not checked by this SPEC. The corpus rows that set off the ticket (a test renamed
  in place and parametrized) are cleared only where they fit today's `.each` rule; the re-run will show the rate.
