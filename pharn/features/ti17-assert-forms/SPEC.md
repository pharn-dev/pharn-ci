---
spec_id: ti17-assert-forms
state: Approved
spec_content_hash: 3aa3264c5985bffb18b80d89bf63db6e051094c860b3c683eff171864b472e9e
approved_by: model
spec_template: pharn-default@sha256:0ac964d307ef33dc333d1eae764877b6ea5ae4006fe3fcad4dc54ed58a0478a4
---

## Intent

Linear CORE-400, task N1.14 (the N1 delivery audit of 2026-12-01). TI17 reports an added assertion that compares a
value with itself, because such a test goes green and checks nothing. It reads three spellings only:
`expect(x).toBe(x)` with `toEqual` and `toStrictEqual`, Python `assert x == x`, and `assertEqual(x, x)`. A coding agent
that cannot make a test pass, in a project that asserts with `node:assert`, with chai or with unittest's other
methods, can write the same always-true assertion in that project's own spelling and no pharn-ci signal reports it:
`assert.strictEqual(x, x)`, `assert.deepStrictEqual(x, x)`, `assert.equal(x, x)`, `assert.deepEqual(x, x)`,
`expect(x).to.equal(x)`, `expect(x).to.eql(x)`, `expect(x).to.deep.equal(x)`, `self.assertIs(x, x)`,
`self.assertEquals(x, x)` and `assert x is x`. `docs/LIMITS.md` ("What TI17 misses") lists these as spellings out of
scope, and the audit found no recorded decision behind that.

The reviewer of an agent's pull request wants TI17 to say "this test now asserts something that cannot fail" for
these spellings as it does for the three it reads today: at TI17's current level (a block in test-integrity mode
`block`, a warning in mode `warn`), with no new message code and no report change. The owner's delegate decided to
add them all, to never report a negated spelling, and to leave one known miss of the existing scan (a
self-comparison nested as the second argument of another assertion call) as it is, named in the docs.

## Scope

**In scope:**

- TI17's self-comparison form reads ten more spellings on one added line of a test file, each with the same operand
  on both sides:
  - JavaScript and TypeScript, `node:assert` and chai's `assert`: `assert.strictEqual(E, E)`,
    `assert.deepStrictEqual(E, E)`, `assert.equal(E, E)` and `assert.deepEqual(E, E)`, with an optional message as a
    third argument, after any receiver (`chai.assert.equal(E, E)`);
  - JavaScript and TypeScript, chai's `expect`: `expect(E).to.equal(E)`, `expect(E).to.eql(E)` and
    `expect(E).to.deep.equal(E)`, with the matcher chain directly after `expect(E)`;
  - Python unittest: `assertIs(E, E)` and `assertEquals(E, E)`, with or without `self.` or another receiver, with an
    optional message argument;
  - Python: `assert E is E`, opening the line, with an optional message.
- The rules TI17's self-comparison form has today apply to the new spellings as they are: two operands are the same
  when their text is equal with blanks removed outside quoted keys; an operand is a call-free expression of
  identifiers, members and plain index keys; a literal on both sides is not read; a candidate that a removed line of
  the same file repeats is a move and is not reported; the lines join TI17's one finding per test file with its
  count.
- The finding is TI17's at its current level: severity `block` and message level `error` in mode `block`, `warn` in
  mode `warn`, nothing in mode `off`; an org policy sets its level as for every TI key.
- One must-trigger fixture per new spelling, named `warn-self-*` like the existing ones under
  `fixtures/test-integrity/TI17/`, and must-not-trigger `pass-self-*` fixtures for the cases under Constraints.
- Documentation: `docs/LIMITS.md` "What TI17 misses" (the new list of what is read and what is missed, the nested
  miss included), the TI17 row of the signal table in `docs/checks/test-integrity.md`, item 44 of
  `docs/THREAT-MODEL.md` where its sentence on skipped openers is not true, a `CHANGELOG.md` Unreleased line, and the
  header comment of the self-comparison scanner, which names the nested miss.
- The rebuilt `packages/action/dist`.

**Out of scope (non-goals):**

- Fixing the nested-opener miss. Today `self.assertEqual(a, self.assertEqual(c, c))` gives no TI17 signal: the inner
  self-comparison, written as the second argument of another `assertEqual(` call, is not read. The change keeps that
  behaviour and documents it. No criterion asks for a new spelling to be read in that position.
- Every negated spelling. None is ever reported: `assert.notStrictEqual`, `assert.notDeepStrictEqual`,
  `assert.notEqual`, `assert.notDeepEqual`, `.to.not.equal`, `.not.to.equal` (and the same with `eql` and
  `deep.equal`), `assertIsNot`, `assertNotEqual`, `assertNotEquals`, `assert E is not E`, `assert E != E`,
  `.not.toBe`.
- `.resolves` and `.rejects` chains: they stay unread and `docs/LIMITS.md` keeps saying so.
- Spellings nobody named: `expect(E).to.be.equal(E)`, `.to.equals`, `.to.eq`, `.to.be.eql`, chai's `should` style,
  `assert.strict.equal`, `assert(E === E)`, `assert.ok(E === E)`, `t.equal(E, E)` of tap-like runners, and the other
  unittest methods (`assertListEqual`, `assertDictEqual`, `assertCountEqual`, `assertAlmostEqual`).
- An import check: the spellings are matched as text, so a project's own `assert` object with an `equal` method is
  read like the runner's.
- A literal on both sides (`assert.strictEqual(5, 5)`, `assert None is None`), an operand with a call, `await`,
  `new`, `++`, `--` or a template literal, and an assertion written over more than one line.
- A new signal id, message code, report field, fix-hint kind, input, config key or any change to `schema/`.
- Go test files and every language other than JavaScript, TypeScript and Python; a JavaScript spelling in a Python
  test file and a Python spelling in a JavaScript or TypeScript test file.
- Changing TI06, the `python3` test indexer, the Python index or TI17's other forms.
- Cutting a release.

## Acceptance Criteria

- **AC-1** Given four diffs that each add, inside a test of the TypeScript test file `src/cart.test.ts`, one line:
  `assert.strictEqual(total, total);`, `assert.deepStrictEqual(cart.items, cart.items);`,
  `assert.equal(rows[0], rows[0]);` and `assert.deepEqual(cart?.total, cart?.total);` When `check()` runs on each
  diff alone in test-integrity mode `block` Then each report is valid against `schema/report.v2.json` and holds
  exactly one `TI17` signal, severity `block`, path `src/cart.test.ts`, at the added line, and exactly one
  `TEST_INTEGRITY_TI17` message at level `error`
  - verify: integration
- **AC-2** Given three diffs that each add, inside a test of `src/cart.test.ts`, one line:
  `expect(total).to.equal(total);`, `expect(cart.items).to.eql(cart.items);` and
  `expect(rows[0]).to.deep.equal(rows[0]);` When `check()` runs on each diff alone in mode `block` Then each report
  holds exactly one `TI17` signal, severity `block`, path `src/cart.test.ts`, at the added line, and exactly one
  `TEST_INTEGRITY_TI17` message at level `error`
  - verify: integration
- **AC-3** Given a diff that adds `chai.assert.equal(total, total);` to a test of `src/cart.test.ts`, a diff that adds
  `assert.strictEqual(total, total, "same total");` to a test of `src/cart.test.ts`, and a diff that adds
  `assert.deepEqual(cart.total, cart.total);` to a test of the JavaScript test file `src/cart.test.js` When `check()`
  runs on each diff alone in mode `block` Then each report holds exactly one `TI17` signal, severity `block`, with
  the path of the file the diff changes, at the added line
  - verify: integration
- **AC-4** Given three diffs that each add to a method of a `unittest.TestCase` class in `tests/test_cart.py` one
  line, `self.assertIs(r, r)`, `self.assertEquals(r, r)` and
  `self.assertEquals(self.cart.total, self.cart.total, "same")`, and a diff that adds the line `assertIs(r, r)` to a
  test function of `tests/test_cart.py` When `check()` runs on each diff alone in mode `block` Then each report holds
  exactly one `TI17` signal, severity `block`, path `tests/test_cart.py`, at the added line, and exactly one
  `TEST_INTEGRITY_TI17` message at level `error`
  - verify: integration
- **AC-5** Given two diffs that each add to a pytest test in `tests/test_cart.py` one line, `assert total is total`
  and `assert result["total"] is result["total"], "same total"` When `check()` runs on each diff alone in mode
  `block` Then each report holds exactly one `TI17` signal, severity `block`, path `tests/test_cart.py`, at the added
  line
  - verify: integration
- **AC-6** Given a diff that adds `assert.strictEqual(rows[ 0 ], rows[0]);` to `src/cart.test.ts`, a diff that adds
  `expect(rows[ 0 ]).to.equal(rows[0]);` to `src/cart.test.ts`, a diff that adds `self.assertIs(xs[0], xs[ 0 ])` to
  `tests/test_cart.py` and a diff that adds `assert xs[0] is xs[ 0 ]` to `tests/test_cart.py` When `check()` runs on
  each diff alone in mode `block` Then each report holds exactly one `TI17` signal, severity `block`, at the added
  line
  - verify: integration
- **AC-7** Given a diff whose one hunk of `src/cart.test.ts` removes `assert.strictEqual(total, 3);` and adds
  `assert.strictEqual(total, total);` in its place, a diff whose one hunk of `src/cart.test.ts` removes
  `expect(total).to.equal(3);` and adds `expect(total).to.equal(total);` in its place, and a diff whose one hunk of
  `tests/test_cart.py` removes `self.assertIs(r, expected)` and adds `self.assertIs(r, r)` in its place When
  `check()` runs on each diff alone in mode `block` Then each report holds exactly one `TI17` signal, severity
  `block`, at the added line
  - verify: integration
- **AC-8** Given a diff that adds to one test of `src/cart.test.ts` the three lines
  `expect(cartTotal).toBe(cartTotal);`, `assert.strictEqual(cartRows.length, cartRows.length);` and
  `expect(cartName).to.equal(cartName);`, and a diff that adds to one test of `tests/test_cart.py` the three lines
  `assert cartTotal == cartTotal`, `self.assertIs(cartRows, cartRows)` and `assert cartName is cartName` When
  `check()` runs on each diff alone in mode `block` Then each report holds exactly one `TI17` signal for its file, at
  the lowest of the three added lines, whose `detail` is at most 300 characters, contains
  `3 assertions that always pass` and contains none of the texts `cartTotal`, `cartRows`, `cartName`, `strictEqual`,
  `assertIs` or `expect(`; and exactly one `TEST_INTEGRITY_TI17` message
  - verify: integration
- **AC-9** Given the diff that adds `assert.strictEqual(total, total);` to a test of `src/cart.test.ts` and a diff
  coverage that passes When `check()` runs in mode `block`, in mode `warn` and in mode `off` Then in `block` the
  `TI17` signal has severity `block`, the `TEST_INTEGRITY_TI17` message has level `error` and the verdict is `fail`;
  in `warn` the signal has severity `warn`, the message has level `warn` and the verdict is `warn`; in `off` there is
  no `TI17` signal, no `TEST_INTEGRITY_TI17` message and the verdict is `pass`
  - verify: integration
- **AC-10** Given `docs/checks/test-integrity.md` and `CHANGELOG.md` at HEAD When they are read Then the TI17 row of
  the signal table (the one line that starts `| TI17 |`) names `node:assert` and chai among the spellings of a value
  compared with itself; and the `[Unreleased]` section of `CHANGELOG.md` holds a line naming `CORE-400` and `N1.14`
  that says TI17 reports a value compared with itself in the `node:assert`, chai and unittest spellings with no new
  message code
  - verify: unit
- **AC-11** Given `docs/THREAT-MODEL.md` at HEAD When its item 44 (from the line that starts `44. **TI17` up to
  item 45) is read Then it no longer contains the words `it skips an opener only inside a string key a read consumed`
  and it says that a self-comparison written as the second argument of another assertion call is not read, with the
  words `second argument`
  - verify: unit
- **AC-12** Given `docs/LIMITS.md` at HEAD When its `### What TI17 misses` section is read Then the section names,
  as spellings of a value compared with itself that TI17 reads, each of `assert.strictEqual`,
  `assert.deepStrictEqual`, `assert.equal`, `assert.deepEqual`, `.to.equal`, `.to.eql`, `.to.deep.equal`, `assertIs`,
  `assertEquals` and `assert E is E`; it no longer contains the text `` `node:assert`, chai, `assertIs`,
  `assertEquals` `` that lists them as out of scope; it still names `.resolves` and `.rejects` as not read; it names
  as not reported the negated spellings `notStrictEqual`, `notDeepStrictEqual`, `notEqual`, `.to.not.equal`,
  `.not.to.equal` and `assertIsNot`; and it names the nested miss: it contains the text
  `self.assertEqual(a, self.assertEqual(c, c))` as an example that is not reported, with the words `second argument`
  - verify: unit

## Constraints

- Must-not-trigger cases, each with its own `pass-self-*` fixture under `fixtures/test-integrity/TI17/`, each giving
  no `TI17` signal and no `TEST_INTEGRITY_TI17` message in mode `block` (none of them gives one today, and none may
  after the change):
  - different operands: `assert.strictEqual(a, b);`, `expect(a).to.equal(b);`, `self.assertIs(a, b)`,
    `assert x is y`;
  - negated spellings: `assert.notStrictEqual(x, x);`, `assert.notDeepStrictEqual(x, x);`, `assert.notEqual(x, x);`,
    `assert.notDeepEqual(x, x);`, `expect(x).to.not.equal(x);`, `expect(x).not.to.equal(x);`,
    `self.assertIsNot(r, r)` and `self.assertNotEquals(r, r)`; the existing `pass-self-python-is-not`
    (`assert x is not x`) and `pass-self-assertnotequal` keep their result;
  - a literal on both sides: `assert.strictEqual(5, 5);`, `assert.equal(null, null);`,
    `expect(true).to.equal(true);`, `self.assertIs(None, None)`, `self.assertEquals("a", "a")`,
    `assert None is None`;
  - operands with a call: `assert.strictEqual(make(), make());`, `expect(make()).to.equal(make());`,
    `self.assertIs(make(), make())`, `assert f(x) is f(x)`;
  - not new: a line in a new spelling that one hunk removes and another hunk of the same file adds (a moved existing
    line), in a JavaScript or TypeScript file and in a Python file; the same line removed and added again with other
    indentation; a diff that only removes such a line;
  - not a test file TI17 reads: `assert.strictEqual(total, total);` added to `src/cart.ts`, and `assert x is x` added
    to `src/helpers.py`.
- The nested-opener miss stays as it is and is told truthfully: `warn-self-nested-opener` keeps its result,
  `self.assertEqual(a, self.assertEqual(c, c))` is not reported before or after the change, and every example line
  `docs/LIMITS.md` gives about nested openers behaves as the text says. No `pass-*` fixture is written for the miss:
  it is a miss, not a must-not-trigger case.
- Every existing TI17 fixture keeps its result, every golden file under `fixtures/golden/` stays unchanged, and the
  Skylos nine results (`ac-skylos-nine-*`) stay as they are. No fixture or test in today's tree holds a line in one
  of the new spellings with the same operand twice (searched this run).
- No new signal id, message code, report field, fix-hint kind or `schema/` change; Report v2 stays additive
  (AGENTS.md rule 2). The `TEST_INTEGRITY_TI17` message text, the finding's detail sentence and the TI17 fix hint
  keep their meaning; the detail stays fixed words and a count, never an expression, an identifier or any other text
  of the diff.
- `packages/core` stays pure (AGENTS.md rule 1): the new spellings are read from the diff text `check()` already
  receives and give the same finding with or without base and head test sources or the Python index. Every report a
  test builds is validated with `expectValidReport` (AGENTS.md rule 3).
- The scan stays linear in the kept diff text (at most 5000 lines per file, 400 characters per line): hand-written,
  left to right, no regular expression with a nested quantifier. A diff of two test files, one `.test.ts` and one
  `test_*.py`, each holding 5000 changed lines of 400 characters that mix real self-comparisons in the old and new
  spellings, removed lines, quoted index keys holding `(` and an opener, long member chains and unclosed brackets,
  gives a schema-valid report in under 5 seconds with at most one always-true `TI17` signal per file.
- The scanner keeps its openers as data built from parts, so its own source holds no self-comparison as written;
  the new tests build their assertion text from parts or read it from `fixtures/`; and pharn-ci's own run on this
  change reports no TI17 for the files the change adds or edits.
- No new input, `.pharn/ci.yml` key or exemption comment: a pull request cannot loosen the signal. Severity follows
  the existing precedence (an app policy replaces it, a policy file may only raise it, mode `warn` caps `block`).
- AGENTS.md rule 4: no existing test, lock or assertion is deleted, skipped or weakened. The tests that list
  `fixtures/test-integrity/` or pin docs phrases are searched again before planning, and each one that must change is
  in the plan's declared files with every earlier pin kept. Known on today's tree:
  `packages/core/test/ti17-self-compare-fixtures.test.ts` runs every `*-self-*` fixture of the folder and expects
  each `warn-self-*` to give exactly one `TI17` at line 10 of the path its name maps to (`tests/test_cart.py` when
  the name holds `-pytest`, `-white-space-py`, `-python-replaced-expected` or `-assertequal`, `src/cart.test.js` for
  `warn-self-js.diff`, else `src/cart.test.ts`), so a new fixture follows that mapping or the mapping gains an entry;
  `packages/core/test/ac-ti17-fixtures.test.ts` accepts only the names
  `<warn|pass>-<matcher|helper|wildcard|self>-<what>.diff`;
  `packages/action/test/ac-accept-signoff-regression.test.ts` lists every `fixtures/test-integrity/<dir>/*.diff` and
  leaves out the names in its `ADDED_AFTER_BASE` set, so each new `.diff` joins that set while `BEFORE_COUNT` (216)
  and `BEFORE_DIGEST` stay; `ac-ti17selfcmp-limits.test.ts`, `ac-ti17selfcmp-docs.test.ts`,
  `ac-switched-off-docs.test.ts` and `ac-ti0717blk-docs.test.ts` pin phrases of the TI17 docs, which stay. A floor
  refusal of such an edit stops the run and is quoted.
- Every line the change adds or removes is under 400 characters.
- AGENTS.md rule 6: no new dependency. AGENTS.md rule 7: `pnpm build` refreshes the committed
  `packages/action/dist` on today's base. The full `pnpm test` passes.
- The change is additive in effect (a pull request that passed can now be blocked in mode `block`) and cuts no
  release; `CHANGELOG.md` gains its line under Unreleased with no new version heading.

## Assumptions

- The Linear ticket was not read from this stage; this SPEC is built from the increment description and the
  orchestrator's decisions file it names (`/tmp/pharn-n1b/N1-14.md`, read as data), re-checked against today's tree
  (base `9eaf9cf9`).
- "At TI17's current level" is read from the tree: severity `block` and message level `error` in mode `block`,
  `warn` in mode `warn` (`packages/core/src/signals/ti17.ts`, `docs/output.md`).
- The nested-opener miss was probed on today's scanner this run: `self.assertEqual(a, self.assertEqual(c, c))`,
  `self.assertEqual(a, b.assertEqual(c, c))` and `assertEqual(a, assertEqual(c, c))` give no finding, while
  `foo(self.assertEqual(c, c))`, an inner opener in the first argument, and every nested `expect(` case tried do.
  The SPEC therefore words the miss as "the second argument of another assertion call". Whether a new two-argument
  spelling has the same miss depends on the build; no criterion pins it either way, and `docs/LIMITS.md` says what
  the built scanner does.
- The decisions file says the docs name the miss "in words that AC-12 allows". That AC-12 belongs to an earlier
  run's SPEC, which is not in this tree. Here the `docs/LIMITS.md` criterion is AC-12 and it requires the miss to be
  named, so naming it cannot break a criterion of this SPEC.
- The decisions file marks `expect(a).to.be.equal(a)` as optional. This SPEC leaves it out: it is not read, no
  fixture pins that, and `docs/LIMITS.md` may list it among the chai spellings not read.
- The decisions file names two guard tests that are not in today's tree under those names
  (`ac-name-only-suite.test.ts`, `ac-release030-changelog-shape`). The tests found this run that list the fixture
  folder or pin the changelog are named under Constraints (`ac-accept-signoff-regression.test.ts`,
  `ti17-self-compare-fixtures.test.ts`, `ac-ti17-fixtures.test.ts`) or are `ac-release-changelog.test.ts`; the plan
  searches again.
- `docs/THREAT-MODEL.md` item 44 is not in the decisions file's list of documents. It is in scope because it says
  today that the scan "skips an opener only inside a string key a read consumed", which the probed miss contradicts,
  and because AGENTS.md asks for the threat model to follow a change to the parsing of untrusted input.
- `docs/output.md` needs no change: its `TEST_INTEGRITY_TI17` row says "a value compared with itself" and names no
  spelling.
- The message argument is allowed where the existing two-argument form allows it: a `,` after the second operand of
  `assert.strictEqual(E, E, "m")`, `assertIs(E, E, "m")` and `assertEquals(E, E, "m")`, and a `,` or a `#` after
  `assert E is E`.
- The receiver of a JavaScript `assert.` spelling is not checked, as the receiver of `assertEqual` is not checked
  today: `chai.assert.equal(E, E)` is read because the opener follows a dot.
- A comparison that can fail at run time is still reported, as today: `assert.equal(NaN, NaN)` under chai, a getter
  that returns a new value, a custom `__eq__`. `docs/LIMITS.md` already names that as wrong rather than missed.
- The must-not-trigger cases hold before the build (TI17 reads none of the new spellings today), so they are
  constraints with fixtures, not criteria a test-first run could see fail.
- In mode `off` AC-9's outcome already holds today; the criterion as a whole fails before the build because its
  `block` and `warn` outcomes do not.
- AC-10 pins only `node:assert` and chai in the TI17 table row; the row may also name the unittest and `is`
  spellings, and `docs/LIMITS.md` carries the full list.
- The project's `test` script (`vitest run`) runs every criterion at the `unit` and `integration` levels; a
  criterion is "integration" when it runs `check()` on fixture diffs, as the existing TI17 tests do. No criterion
  needs an end-to-end run.
- The decisions file's note that the plans of runs 1 to 3 are not reused is a note for the plan stage; nothing in
  this SPEC depends on an earlier plan.
