---
spec_id: ti17-assert-forms
spec_content_hash: 3aa3264c5985bffb18b80d89bf63db6e051094c860b3c683eff171864b472e9e
applied_lessons: none
---

## Approach

ADVISORY: this is model work. Only the frontmatter declaration and the `## Files` scope are floor-checked.

TI17's self-comparison form lives in `packages/core/src/signals/selfComparison.ts`. Its findings feed the
one-signal-per-file count in `packages/core/src/signals/ti17.ts`, which already gives the mode's level, the fixed detail
and the policy precedence. The ten new spellings are new openers and matchers for the same scanner. They reuse its
operand grammar, its literal refusal, its equality key and the removed-line pairing as they are. So the finding, its
level, its detail, the message code, the fix hint and the report shape all stay the same, and nothing in `schema/` or
`report.ts` changes.

What the scanner does today (read this run):

- `isSelfComparison` runs `openerHit(text, "expect(", jsAttempt)` for JS/TS. For Python it runs `pythonAssertHit(text)`
  or `openerHit(text, "assertEqual(", assertEqualAttempt)`.
- `jsAttempt` reads `E1`, then `)`, then one of `JS_MATCHERS` directly after it (`.toBe(`, `.toEqual(`,
  `.toStrictEqual(`), then `E2`, then `)`.
- `assertEqualAttempt` reads `E1`, then `,`, then `E2`, then requires `)` or `,`. It returns `end: k + 1`, which is one
  past the character after `E2`.
- `openerHit` resumes at `max(i + 1, end - (length - 1))`.
- `pythonAssertHit` reads `assert` opening the line, then `E1 == E2`, then the end of the line, a `,` or a `#`.

The change in each form:

1. **chai `expect` (JS/TS).** Append `.to.equal(`, `.to.eql(` and `.to.deep.equal(` to `JS_MATCHERS`. `jsAttempt`
   already requires the matcher to start at the character after `expect(E1)`'s `)`. So `.to.not.equal(`,
   `.not.to.equal(`, `.to.be.equal(`, `.to.equals(` (no `(` after `equal`), `.to.eq(` and `.resolves.`/`.rejects.`
   chains stay unread with no extra code.
2. **`node:assert` and chai `assert` (JS/TS).** Add four openers, built from parts: `assert` + `.` + one of
   `strictEqual`, `deepStrictEqual`, `equal`, `deepEqual` + `(`. Each is read by a generalised two-argument attempt
   (below) with language `jsts`, so `?.` members, `$` and the JS literals apply. An opener counts after any non-word
   character, as today, so `chai.assert.equal(` is read and `myassert.equal(` is not. No negated opener contains a new
   opener as a substring (`assert.notStrictEqual(`, `assert.notDeepStrictEqual(`, `assert.notEqual(`,
   `assert.notDeepEqual(`), and neither does `assert.strict.equal(`. So none of them is read.
3. **unittest (Python).** Add the openers `assertIs(` and `assertEquals(`, built from parts, read by the same
   two-argument attempt with language `python`. `assertIsNot(`, `assertIsNone(`, `assertIsInstance(`,
   `assertNotEquals(` and `assertNotEqual(` do not contain them. `assertEqual(` does not match `assertEquals(`, and the
   reverse holds too. Any receiver or none is read, as for `assertEqual` today.
4. **`assert E is E` (Python).** Extend `pythonAssertHit`. After `E1` it accepts either `==` (not `===`, as today) or
   the whole word `is` followed by a blank. After `is` it refuses when the next word is exactly `not`, so
   `assert x is not x` keeps its `pass-self-python-is-not` result. Then it reads `E2` and requires the end of the line,
   a `,` or a `#`, as the `==` form does.

**The two-argument attempt.** Rename `assertEqualAttempt` to one function parameterised by language (for example
`pairAttempt(language)` returning the attempt closure). Its body stays byte-for-byte equivalent for Python, including
`end: k + 1`. So `assertEqual` behaves exactly as today, and `warn-self-assertequal*` and the nested miss keep their
results. The new two-argument openers (`assert.*`, `assertIs`, `assertEquals`) go through the same attempt. They
therefore share the same, documented miss: a self-comparison that opens the **second argument** of another call with
the **same** opener is not read (`self.assertEqual(a, self.assertEqual(c, c))`, `assert.equal(a, assert.equal(c, c))`,
`self.assertIs(a, self.assertIs(c, c))`). Each opener is scanned separately, so a different inner opener is read
(`self.assertEqual(a, self.assertIs(c, c))` warns). The build probes these lines on the built scanner, and the docs
state only what the probe shows.

**Linearity.** `isSelfComparison` becomes one `openerHit` pass per opener: for JS/TS `expect(` plus the four `assert.*`
openers, for Python `pythonAssertHit` plus `assertEqual(`, `assertIs(` and `assertEquals(`. That is a fixed set of at
most five passes over a line capped at 400 characters, each linear by the existing cursor argument applied to its own
opener's length. There is no regular expression, and the `\s` test in `withoutWhiteSpace` is unchanged. The pairing
with removed lines is unchanged.

**Language separation.** The JS/TS openers and matchers run only when `language === "jsts"`, the Python ones only for
`"python"`. A JS spelling in a Python test file, or the reverse, is not read. Go and source files are never scanned:
`ti17.ts`, `isTestFile` and `testLanguage` are unchanged.

**Self-run safety.** Every opener in the scanner is built from parts (`["assert", ".", m, "("].join("")`,
`["assertIs", "("].join("")`). The new tests build assertion text from parts or read it from `fixtures/`. The `.diff`
fixtures are not test files to pharn-ci's own run, as with the existing `warn-self-*` fixtures.

## Applied lessons

- none: `pharn/floor/check-lessons-index.mjs . --verdict` printed `NO_CANON` this run, because the project has no
  promoted lessons in `pharn/memory-bank/lessons-learned.md`. There is nothing to apply.

## Steps

1. **Scanner** (`packages/core/src/signals/selfComparison.ts`):
   - Add the three chai matchers to `JS_MATCHERS`.
   - Add the four JS `assert.*` openers and the two Python openers as data built from parts.
   - Generalise `assertEqualAttempt` into the language-parameterised two-argument attempt (Python behaviour unchanged).
   - Extend `pythonAssertHit` with the `is` operator (whole word, blank after, `not` refused).
   - Make `isSelfComparison` try each opener of its language.
   - Rewrite the header comment so it lists the spellings read and the forms not read (negated spellings, the
     `.not.`/`.resolves.`/`.rejects.` links). It must also state the cursor rule truthfully: an opener is skipped
     inside a string key a read consumed, and when it opens the second argument of a two-argument call with the same
     opener (`self.assertEqual(a, self.assertEqual(c, c))`), because that attempt reports its end one past the
     character after the second operand. Remove the sentence "an opener is skipped only when it lies wholly inside a
     string key a read consumed".
2. **TI17 doc comment** (`packages/core/src/signals/ti17.ts`): in the header bullet for the self-comparison form, name
   the new spellings (`node:assert`/chai `assert.*`, chai `expect(…).to.equal`, `assertIs`, `assertEquals`,
   `assert x is x`). There is no code change in this file.
3. **Must-trigger fixtures** under `fixtures/test-integrity/TI17/`, one per new spelling plus three variants. Each is a
   one-hunk diff shaped like `warn-self-tobe.diff` (`@@ -9,2 +9,3 @@`, the added line at new line 10) and uses the
   operands of the matching criterion. The TS ones are in `src/cart.test.ts`, the Python ones in `tests/test_cart.py`
   inside a test function or a `unittest.TestCase` method:
   - `warn-self-node-strictequal`, `warn-self-node-deepstrictequal`, `warn-self-node-equal` and
     `warn-self-node-deepequal` (AC-1's four lines);
   - `warn-self-chai-equal`, `warn-self-chai-eql` and `warn-self-chai-deep-equal` (AC-2's three);
   - `warn-self-assertis` (`self.assertIs(r, r)`), `warn-self-assertequals` (`self.assertEquals(r, r)`) and
     `warn-self-pytest-is` (`assert total is total`);
   - variants: `warn-self-chai-assert-receiver` (`chai.assert.equal(total, total);`),
     `warn-self-node-strictequal-message` (`assert.strictEqual(total, total, "same total");`) and
     `warn-self-pytest-is-message` (`assert result["total"] is result["total"], "same total"`).

   Each name follows `ti17-self-compare-fixtures.test.ts`'s path mapping:
   - `-pytest` maps to `tests/test_cart.py`;
   - `assertequals` holds `assertequal`, so it maps to `tests/test_cart.py`;
   - `assertis` is not in the mapping, so step 5 adds it;
   - every `-node-`/`-chai-` name maps to `src/cart.test.ts`. No JS/TS name holds `pytest`, `assertequal` or
     `assertis`.
4. **Must-not-trigger fixtures** under `fixtures/test-integrity/TI17/`, one per Constraints case. Each uses the same
   one-hunk shape unless the case needs more:
   - different operands: `pass-self-node-different` (`assert.strictEqual(a, b);`), `pass-self-chai-different`
     (`expect(a).to.equal(b);`), `pass-self-assertis-different` (`self.assertIs(a, b)`) and
     `pass-self-python-is-different` (`assert x is y`);
   - negated: `pass-self-node-notstrictequal`, `pass-self-node-notdeepstrictequal`, `pass-self-node-notequal`,
     `pass-self-node-notdeepequal`, `pass-self-chai-to-not-equal` (`expect(x).to.not.equal(x);`),
     `pass-self-chai-not-to-equal` (`expect(x).not.to.equal(x);`), `pass-self-assertisnot` (`self.assertIsNot(r, r)`)
     and `pass-self-assertnotequals` (`self.assertNotEquals(r, r)`);
   - literal on both sides: `pass-self-node-literal-number` (`assert.strictEqual(5, 5);`),
     `pass-self-node-literal-null` (`assert.equal(null, null);`), `pass-self-chai-literal-true`
     (`expect(true).to.equal(true);`), `pass-self-assertis-literal-none` (`self.assertIs(None, None)`),
     `pass-self-assertequals-literal-string` (`self.assertEquals("a", "a")`) and `pass-self-python-is-literal-none`
     (`assert None is None`);
   - operand with a call: `pass-self-node-call` (`assert.strictEqual(make(), make());`), `pass-self-chai-call`
     (`expect(make()).to.equal(make());`), `pass-self-assertis-call` (`self.assertIs(make(), make())`) and
     `pass-self-python-is-call` (`assert f(x) is f(x)`);
   - not new:
     - `pass-self-node-moved`: `src/cart.test.ts`, one hunk removes `assert.strictEqual(total, total);` and another hunk
       of the same file adds it;
     - `pass-self-assertis-moved`: the same with `self.assertIs(r, r)` in `tests/test_cart.py`;
     - `pass-self-chai-reindented`: `expect(total).to.equal(total);` removed and added again with other indentation;
     - `pass-self-node-removed-only`: a diff that only removes `assert.strictEqual(total, total);`;
   - not a test file TI17 reads: `pass-self-node-source-file` (`assert.strictEqual(total, total);` added to
     `src/cart.ts`) and `pass-self-python-is-source-file` (`assert x is x` added to `src/helpers.py`).

   No `pass-*` fixture is written for the nested miss. Every name matches
   `^(warn|pass)-(matcher|helper|wildcard|self)-[a-z0-9-]+\.diff$`. Before writing each fixture, confirm that the
   current (pre-change) scanner already gives it no TI17. Every `pass-*` case must hold today, and every `warn-*` case
   must give none today.
5. **Existing tests that list the fixture folder.** Edits only add entries, and every earlier pin stays:
   - `packages/core/test/ti17-self-compare-fixtures.test.ts`: add `assertis` to the Python path alternation in
     `pathOf`, so it becomes `-(pytest|white-space-py|python-replaced-expected|assertequal|assertis)`. Leave
     everything else, including the `>= 18` and `>= 30` counts, `WARN_PATH` and the test-sources case.
   - `packages/action/test/ac-accept-signoff-regression.test.ts`: add every new `TI17/*.diff` name from steps 3 and 4
     (41 names) to `ADDED_AFTER_BASE` under a comment line `// N1.14 (CORE-400): the node:assert, chai and unittest
     self-comparison fixtures, asserted by ac-ti17forms-* and ti17-self-compare-fixtures.`. `BEFORE_COUNT` (216),
     `BEFORE_DIGEST`, `GOLDEN_AT_BASE` and every other entry stay.
6. **Non-AC test for the constraints** (new, `packages/core/test/ti17-assert-forms-growth.test.ts`), modelled on
   `ti17-self-compare-growth.test.ts`. Every fragment in it is built from parts. It holds:
   - (a) a control: one new-spelling fixture gives one TI17;
   - (b) one `src/big.test.ts` and one `tests/test_big.py` diff, each with 5000 changed lines (2500 removed, 2500
     added) of 400 characters. The lines mix old and new spellings, removed lines, quoted index keys holding `(` and an
     opener, long member chains and unclosed brackets. The test asserts a schema-valid report (through `runDiff`) in
     under 5 seconds with at most one TI17 per file;
   - (c) the `docs/LIMITS.md` nested-opener example lines, run through `runDiff` and asserted to behave as the built
     docs say (the second-argument same-opener examples give no TI17; `foo(expect(x).toBe(x))`,
     `expect(a).toBe(b.expect(c).toBe(c))` and an inner opener in the first argument give one). The test is framed as
     "the docs examples behave as LIMITS says", not as a must-not-trigger case.
7. **Docs** (each phrase that today's docs tests pin is kept; see Risks):
   - `docs/LIMITS.md`, `### What TI17 misses`:
     - Update the intro list of the self-comparison form (around line 1357) to the full spelling set.
     - Rewrite the **A value compared with itself.** bullet so it names as read each of `assert.strictEqual`,
       `assert.deepStrictEqual`, `assert.equal`, `assert.deepEqual` (any receiver, optional message), `.to.equal`,
       `.to.eql` and `.to.deep.equal` (directly after `expect(E)`), `assertIs` and `assertEquals` (any receiver,
       optional message) and `assert E is E` (opening the line, optional message).
     - Name as never reported the negated spellings `notStrictEqual`, `notDeepStrictEqual`, `notEqual`, `notDeepEqual`,
       `.to.not.equal`, `.not.to.equal`, `assertIsNot`, `assertNotEqual`, `assertNotEquals`, `is not`, `!=` and
       `.not.toBe`.
     - Keep `.resolves` and `.rejects` as not read.
     - List the unnamed spellings as not read: `.to.be.equal`, `.to.equals`, `.to.eq`, `.to.be.eql`, `should`,
       `assert.strict.equal`, `assert(E === E)`, `assert.ok(E === E)`, `t.equal`, `assertListEqual`, `assertDictEqual`,
       `assertCountEqual` and `assertAlmostEqual`.
     - Say there is no import check, so a project's own `assert` object is read like the runner's.
     - Name the nested miss with the exact text `self.assertEqual(a, self.assertEqual(c, c))` and the words
       `second argument`, and add whatever else the step-6 probe shows about the new openers.
     - Remove the text `` `node:assert`, chai, `assertIs`, `assertEquals` ``. Every other sentence stays where it is
       still true.
   - `docs/checks/test-integrity.md`: the one `| TI17 |` row names `node:assert` and chai (and the unittest and `is`
     spellings) among the spellings of a value compared with itself. Keep "compared with itself" and "a local binding
     that shadows the runner's name" in the row, and keep `block` in its level column.
   - `docs/THREAT-MODEL.md` item 44:
     - Replace "(so it skips an opener only inside a string key a read consumed)" with a true parenthetical: an opener
       is skipped inside a string key a read consumed, and when it opens the second argument of a two-argument
       assertion call with the same opener (`self.assertEqual(a, self.assertEqual(c, c))` is not read).
     - Say the line is read once per opener, a fixed set.
     - Name the new growth test beside `ti17-self-compare-growth.test.ts`.
     - Keep "compared with itself".
   - `CHANGELOG.md`, `## [Unreleased]` → `### Added`: add one line naming `CORE-400` and `N1.14`. It says TI17 reports a
     value compared with itself in the `node:assert`, chai and unittest spellings (examples), at TI17's level, with no
     new message code, and that a pull request that passed can now be blocked in mode `block`. It must **not** name
     `CORE-623`, because `ac-ti17selfcmp-docs.test.ts` requires exactly one CORE-623 line saying "no new message code".
     No version heading.
8. **Verify locally**:
   - run `pnpm vitest run` on the TI17 tests and the docs tests named under Risks, then `pnpm build`, which refreshes
     `packages/action/dist/index.js`;
   - run the full `pnpm test` and `pnpm lint`. Format only the files this plan names, one by one;
   - confirm no added or removed line is 400 characters or longer;
   - confirm `git diff --stat fixtures/golden fixtures/skylos-nine*` is empty.

## Files

- `packages/core/src/signals/selfComparison.ts` — the chai matchers, the `node:assert`/chai `assert.*` openers, the `assertIs`/`assertEquals` openers, the language-parameterised two-argument attempt, `assert E is E`, and the header comment naming the spellings and the nested second-argument miss
- `packages/core/src/signals/ti17.ts` — doc comment only: the self-comparison bullet names the new spellings
- `fixtures/test-integrity/TI17/warn-self-node-strictequal.diff` — must-trigger `assert.strictEqual(total, total);`
- `fixtures/test-integrity/TI17/warn-self-node-deepstrictequal.diff` — must-trigger `assert.deepStrictEqual(cart.items, cart.items);`
- `fixtures/test-integrity/TI17/warn-self-node-equal.diff` — must-trigger `assert.equal(rows[0], rows[0]);`
- `fixtures/test-integrity/TI17/warn-self-node-deepequal.diff` — must-trigger `assert.deepEqual(cart?.total, cart?.total);`
- `fixtures/test-integrity/TI17/warn-self-chai-equal.diff` — must-trigger `expect(total).to.equal(total);`
- `fixtures/test-integrity/TI17/warn-self-chai-eql.diff` — must-trigger `expect(cart.items).to.eql(cart.items);`
- `fixtures/test-integrity/TI17/warn-self-chai-deep-equal.diff` — must-trigger `expect(rows[0]).to.deep.equal(rows[0]);`
- `fixtures/test-integrity/TI17/warn-self-assertis.diff` — must-trigger `self.assertIs(r, r)` in `tests/test_cart.py`
- `fixtures/test-integrity/TI17/warn-self-assertequals.diff` — must-trigger `self.assertEquals(r, r)` in `tests/test_cart.py`
- `fixtures/test-integrity/TI17/warn-self-pytest-is.diff` — must-trigger `assert total is total` in `tests/test_cart.py`
- `fixtures/test-integrity/TI17/warn-self-chai-assert-receiver.diff` — must-trigger `chai.assert.equal(total, total);`
- `fixtures/test-integrity/TI17/warn-self-node-strictequal-message.diff` — must-trigger with a message third argument
- `fixtures/test-integrity/TI17/warn-self-pytest-is-message.diff` — must-trigger `assert result["total"] is result["total"], "same total"`
- `fixtures/test-integrity/TI17/pass-self-node-different.diff` — must-not-trigger `assert.strictEqual(a, b);`
- `fixtures/test-integrity/TI17/pass-self-chai-different.diff` — must-not-trigger `expect(a).to.equal(b);`
- `fixtures/test-integrity/TI17/pass-self-assertis-different.diff` — must-not-trigger `self.assertIs(a, b)`
- `fixtures/test-integrity/TI17/pass-self-python-is-different.diff` — must-not-trigger `assert x is y`
- `fixtures/test-integrity/TI17/pass-self-node-notstrictequal.diff` — negated, never reported
- `fixtures/test-integrity/TI17/pass-self-node-notdeepstrictequal.diff` — negated, never reported
- `fixtures/test-integrity/TI17/pass-self-node-notequal.diff` — negated, never reported
- `fixtures/test-integrity/TI17/pass-self-node-notdeepequal.diff` — negated, never reported
- `fixtures/test-integrity/TI17/pass-self-chai-to-not-equal.diff` — negated `expect(x).to.not.equal(x);`
- `fixtures/test-integrity/TI17/pass-self-chai-not-to-equal.diff` — negated `expect(x).not.to.equal(x);`
- `fixtures/test-integrity/TI17/pass-self-assertisnot.diff` — negated `self.assertIsNot(r, r)`
- `fixtures/test-integrity/TI17/pass-self-assertnotequals.diff` — negated `self.assertNotEquals(r, r)`
- `fixtures/test-integrity/TI17/pass-self-node-literal-number.diff` — literal on both sides `assert.strictEqual(5, 5);`
- `fixtures/test-integrity/TI17/pass-self-node-literal-null.diff` — literal on both sides `assert.equal(null, null);`
- `fixtures/test-integrity/TI17/pass-self-chai-literal-true.diff` — literal on both sides `expect(true).to.equal(true);`
- `fixtures/test-integrity/TI17/pass-self-assertis-literal-none.diff` — literal on both sides `self.assertIs(None, None)`
- `fixtures/test-integrity/TI17/pass-self-assertequals-literal-string.diff` — literal on both sides `self.assertEquals("a", "a")`
- `fixtures/test-integrity/TI17/pass-self-python-is-literal-none.diff` — literal on both sides `assert None is None`
- `fixtures/test-integrity/TI17/pass-self-node-call.diff` — operand with a call `assert.strictEqual(make(), make());`
- `fixtures/test-integrity/TI17/pass-self-chai-call.diff` — operand with a call `expect(make()).to.equal(make());`
- `fixtures/test-integrity/TI17/pass-self-assertis-call.diff` — operand with a call `self.assertIs(make(), make())`
- `fixtures/test-integrity/TI17/pass-self-python-is-call.diff` — operand with a call `assert f(x) is f(x)`
- `fixtures/test-integrity/TI17/pass-self-node-moved.diff` — a JS/TS new-spelling line moved between two hunks of one file
- `fixtures/test-integrity/TI17/pass-self-assertis-moved.diff` — a Python new-spelling line moved between two hunks of one file
- `fixtures/test-integrity/TI17/pass-self-chai-reindented.diff` — the same line removed and added with other indentation
- `fixtures/test-integrity/TI17/pass-self-node-removed-only.diff` — a diff that only removes a new-spelling line
- `fixtures/test-integrity/TI17/pass-self-node-source-file.diff` — `assert.strictEqual(total, total);` added to `src/cart.ts`
- `fixtures/test-integrity/TI17/pass-self-python-is-source-file.diff` — `assert x is x` added to `src/helpers.py`
- `packages/core/test/ti17-self-compare-fixtures.test.ts` — `pathOf` maps names holding `assertis` to `tests/test_cart.py` (one alternation added; nothing removed)
- `packages/action/test/ac-accept-signoff-regression.test.ts` — the 41 new `TI17/*.diff` names join `ADDED_AFTER_BASE`; `BEFORE_COUNT` and `BEFORE_DIGEST` unchanged
- `packages/core/test/ti17-assert-forms-growth.test.ts` — new: the 5000-line hostile two-file bound with the new spellings, and the LIMITS nested-opener examples behaving as the docs say
- `docs/LIMITS.md` — "What TI17 misses": the spellings read, the negated spellings never reported, the spellings not read, `.resolves`/`.rejects`, the nested second-argument miss
- `docs/checks/test-integrity.md` — the `| TI17 |` row names `node:assert`, chai and the unittest and `is` spellings
- `docs/THREAT-MODEL.md` — item 44: the skipped-opener sentence made true (second argument), one pass per opener, the new growth test
- `CHANGELOG.md` — one Unreleased Added line naming CORE-400 and N1.14
- `packages/action/dist/index.js` — rebuilt by `pnpm build` (AGENTS.md rule 7)

### Explicitly not touched

- `schema/report.v2.json` — no field, code or kind changes (AGENTS.md rule 2)
- `packages/core/src/report.ts` — no type change
- `docs/output.md` — its `TEST_INTEGRITY_TI17` row names no spelling (SPEC Assumptions)
- `fixtures/golden/` — every golden file stays byte-identical
- `fixtures/skylos-nine/`, `fixtures/skylos-nine-pytest/`, `fixtures/skylos-nine-sources/` — the benchmark stays as it is
- `fixtures/test-integrity/TI17/warn-self-nested-opener.diff` — and every other existing TI17 fixture, unchanged
- `packages/core/test/ac-ti17-fixtures.test.ts` — its name rule already accepts the new names
- `packages/core/test/ti17-self-compare-growth.test.ts` — unchanged; the new bound is a new file
- `packages/core/test/ac-ti17selfcmp-limits.test.ts` — its pinned phrases stay in the docs
- `packages/core/test/ac-ti17selfcmp-docs.test.ts` — its pinned phrases stay in the docs
- `packages/core/test/ac-switched-off-docs.test.ts` — its pinned phrases stay in the docs
- `packages/core/test/ac-ti0717blk-docs.test.ts` — its pinned phrases stay in the docs
- `packages/core/src/signals/tautology.ts` — TI06 is out of scope
- `packages/core/src/signals/alwaysTrue.ts` — reused helpers only
- `packages/core/src/signals/wildcardExpected.ts` — TI17's other forms are out of scope
- `packages/core/src/signals/runnerShadow.ts` — TI17's other forms are out of scope

## Acceptance mapping

- AC-1 (four `node:assert` spellings, TS, mode `block`): this is step 1's four `assert.*` openers through the
  two-argument attempt with language `jsts`. `?.` is read by the existing operand grammar. The result is one TI17
  `block` at the added line and one `error` message, from `ti17.ts` as today.
- AC-2 (three chai `expect` spellings): this is step 1's `JS_MATCHERS` extension.
- AC-3 (receiver, message, `.js` file): an opener counts after `.`, so the receiver is read; the attempt accepts `,`
  after `E2`, so the message is read; `testLanguage` maps `.test.js` to `jsts`.
- AC-4 (`assertIs`, `assertEquals`, receiver and bare, message): these are step 1's Python openers through the
  unchanged-behaviour two-argument attempt.
- AC-5 (`assert E is E`, with message and a quoted key): this is step 1's `pythonAssertHit` extension; a `,` ends the
  operands.
- AC-6 (blanks inside index keys): the existing `readIndex` key text drops the blanks, so `rows[ 0 ]` and `rows[0]` give
  the same key.
- AC-7 (an expected value replaced by the same operand): the removed line differs from the added one, so the pairing
  does not cancel it.
- AC-8 (three forms in one file, mixed old and new): the line `Set` in `ti17.ts` gives one signal at the lowest line
  with "3 assertions that always pass". The detail is fixed words (under 300 characters) and never diff text.
- AC-9 (modes `block`/`warn`/`off` with passing coverage): this is TI17's existing mode handling, unchanged. Mode `off`
  never runs the detector.
- AC-10 (TI17 row names `node:assert` and chai; Unreleased line with CORE-400, N1.14, the three spelling families and
  "no new message code"): step 7, `docs/checks/test-integrity.md` and `CHANGELOG.md`.
- AC-11 (item 44 without the old skipped-opener phrase, with `second argument`): step 7, `docs/THREAT-MODEL.md`.
- AC-12 (LIMITS names the ten spellings read, drops the out-of-scope list, keeps `.resolves`/`.rejects`, names the
  negated spellings and the nested example with `second argument`): step 7, `docs/LIMITS.md`.
- Constraints:
  - the must-not-trigger fixtures (step 4) run through `ti17-self-compare-fixtures.test.ts` and
    `ac-ti17-fixtures.test.ts`;
  - the bound and the docs-example truth are covered by step 6;
  - the fixture-listing pins by step 5;
  - purity by the source change being core-only string scanning with no I/O;
  - the dist by step 8.

## Risks & open questions

- **The nested miss for the new openers is a build-observed fact.** By design the new two-argument openers share
  `assertEqual`'s second-argument miss for the same opener. The docs must state what the built scanner actually does,
  so step 6(c) pins the documented examples. If the build changes the attempt so that a new opener is read in that
  position, the docs and step 6(c) change with it. `assertEqual`'s own behaviour must not change, because the SPEC keeps
  that miss.
- **Docs-pin tests.** `ac-ti17selfcmp-limits`, `ac-ti17selfcmp-docs`, `ac-switched-off-docs` and `ac-ti0717blk-docs`
  pin phrases in the same LIMITS section, the TI17 row, item 44 and Unreleased:
  - "compared with itself", "a call", `` `await` ``, `` `new` ``, `` `++` ``, `` `--` ``, "template literal", "more
    than one line", "negated", "literal on both sides", `TI06`, `NaN`, `__eq__`, "getter";
  - "import rename", "ignores scope", "shadowing in Python", "a file other than the test file";
  - "a local binding that shadows the runner's name";
  - the blocks-in-block and warns-in-warn wording, with no never-blocks;
  - exactly one CORE-623 Unreleased line.

  The build re-runs these after the docs edit. `docs-contract.test.ts` and `stale-docs.test.ts` also read docs and
  CHANGELOG and are run too.
- **`ac-accept-signoff-regression.test.ts`** must gain every new `.diff` name. A missed name changes `BEFORE_COUNT`,
  and the build must add the name, never touch the count or the digest.
- **AC test files are not in this plan.** `/pharn-test` writes `packages/core/test/ac-ti17forms-*.test.ts`, mapped in
  `AC-TESTS.md`. They build their diffs inline from parts and do not depend on the step-3 fixtures.
- **Additive in effect.** A pull request that passed can now be blocked in mode `block`. The CHANGELOG line says so.
  No release is cut.
- **Search re-run this plan.** `git grep` over the tree (excluding `pharn/` and dist) found no line in a new spelling
  with the same operand twice. The only hit is a doc comment in `packages/core/src/signals/tautology.ts` (TI06's literal
  forms), which is not a test file. That matches the SPEC Constraint.
