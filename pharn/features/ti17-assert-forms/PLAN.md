---
spec_id: ti17-assert-forms
spec_content_hash: 3aa3264c5985bffb18b80d89bf63db6e051094c860b3c683eff171864b472e9e
applied_lessons: none
---

## Approach

ADVISORY: this is model work. Only the frontmatter declaration and the `## Files` scope are floor-checked.

**Re-plan, round 3.** This revises `PLAN.r2.md` for the two round-2 findings triaged `replan` in
`grill-triage.r2.json`. Everything else in `PLAN.r2.md` stands as it was, including the round-2 changes for G1-4 and
G1-5. Both new changes edit the same sentence of `docs/LIMITS.md`, "What TI17 misses": the "wrong rather than missed"
part of the **A value compared with itself.** bullet (line 1399 to 1401 today, read this run).

- **G2-1**: the sentence now names `assertEquals` on Python 3.12 and later. unittest removed that alias in 3.12. This
  run's `python3` 3.13.2 gives `hasattr(unittest.TestCase, "assertEquals") == False` and `assertIs` `True`. So on
  those versions a reported `self.assertEquals(E, E)` line fails with `AttributeError` instead of always passing. It is
  still reported at TI17's level. Reading `assertEquals` stays: the SPEC keeps it (the delegate's decision, AC-4 and
  AC-12). The CHANGELOG line does not repeat this, because the SPEC puts the list of what is read and missed in
  LIMITS.
- **G2-2**: the sentence's `NaN` case now covers the chai spellings that fail on `NaN`, not only Python `==`. This run
  probed chai 6.3.0 from the workspace with `NaN` on both sides. `assert.equal`, `assert.strictEqual` and
  `expect(…).to.equal` fail. `assert.deepEqual`, `assert.deepStrictEqual`, `.to.eql` and `.to.deep.equal` pass. All
  four `node:assert` methods pass on Node 24.13.1. `NaN` is not in `JS_LITERALS` (`selfComparison.ts` line 43, which
  holds `true`, `false`, `null` and `undefined`), so such a line is read and reported. So is a line whose operand is
  any variable holding `NaN`. The sentence names only the three failing chai spellings.

`## Files` does not change. `AC-TESTS.md` does not change.

TI17's self-comparison form lives in `packages/core/src/signals/selfComparison.ts`. Its findings feed the
one-signal-per-file count in `packages/core/src/signals/ti17.ts`. That file already sets the mode's level, the fixed
detail and the policy precedence. The ten new spellings are new openers and matchers for the same scanner, and they
reuse four of its parts as they are: the operand grammar, the literal refusal, the equality key and the removed-line
pairing. So the finding, its level, its detail, the message code, the fix hint and the report shape all stay the same.
Nothing in `schema/` or `report.ts` changes.

What the scanner does today (read in rounds 1 and 2; the tree is unchanged at `9eaf9cf9`):

- `isSelfComparison` runs `openerHit(text, "expect(", jsAttempt)` for JS/TS. For Python it runs `pythonAssertHit(text)`
  or `openerHit(text, "assertEqual(", assertEqualAttempt)`.
- `jsAttempt` reads `E1` and then requires `)`. Next must come one of `JS_MATCHERS` (`.toBe(`, `.toEqual(`,
  `.toStrictEqual(`), with nothing between. Then it reads `E2` and requires `)` directly after it. So no message
  argument is read, either inside `expect(` or inside the matcher.
- `assertEqualAttempt` reads `E1`, then `,`, then `E2`, then requires `)` or `,`. It returns `end: k + 1`, which is one
  past the character after `E2`.
- `openerHit` counts an opener after any character that is not a word character, including a blank, `/`, `#` or a
  quote. So it reads an opener inside a comment or a string literal. It resumes at `max(i + 1, end - (length - 1))`.
- `pythonAssertHit` reads `assert` opening the line (after blanks only), then `E1 == E2`, then requires the end of the
  line, a `,` or a `#`. So `# assert x == x` is not read.

The change in each form:

1. **chai `expect` (JS/TS).** Append `.to.equal(`, `.to.eql(` and `.to.deep.equal(` to `JS_MATCHERS`. `jsAttempt`
   already requires the matcher to start at the character right after the `)` of `expect(E1)`. So these stay unread
   with no extra code: `.to.not.equal(`, `.not.to.equal(`, `.to.be.equal(`, `.to.equals(` (no `(` after `equal`),
   `.to.eq(`, and the `.resolves.`/`.rejects.` chains. `jsAttempt` also requires `)` directly after each operand, so
   both chai message forms stay unread too: `expect(E).to.equal(E, "m")` and `expect(E, "m").to.equal(E)`.
2. **`node:assert` and chai `assert` (JS/TS).** Add four openers, built from parts: `assert`, then `.`, then one of
   `strictEqual`, `deepStrictEqual`, `equal` or `deepEqual`, then `(`. A generalised two-argument attempt (below) reads
   each one with language `jsts`, so `?.` members, `$` and the JS literals apply. An opener counts after any non-word
   character, as today. So `chai.assert.equal(` is read and `myassert.equal(` is not. None of these contains a new
   opener as a substring, so none is read: `assert.notStrictEqual(`, `assert.notDeepStrictEqual(`, `assert.notEqual(`,
   `assert.notDeepEqual(` and `assert.strict.equal(`.
3. **unittest (Python).** Add the openers `assertIs(` and `assertEquals(`, built from parts. The same two-argument
   attempt reads them with language `python`. None of these contains them: `assertIsNot(`, `assertIsNone(`,
   `assertIsInstance(`, `assertNotEquals(` and `assertNotEqual(`. `assertEqual(` does not match `assertEquals(`, and the
   reverse holds too. Any receiver or none is read, as for `assertEqual` today.
4. **`assert E is E` (Python).** Extend `pythonAssertHit`. After `E1` it accepts either `==` (not `===`, as today) or
   the whole word `is` followed by a blank. After `is` it refuses when the next word is exactly `not`, so
   `assert x is not x` keeps its `pass-self-python-is-not` result. Then it reads `E2` and requires the end of the line,
   a `,` or a `#`, as the `==` form does. `assert` must still open the line, so `# assert x is x` is not read.

**The two-argument attempt.** Rename `assertEqualAttempt` to one function parameterised by language. For example,
`pairAttempt(language)` returns the attempt closure. For Python its body stays byte-for-byte equivalent, including
`end: k + 1`. So `assertEqual` behaves exactly as today, and `warn-self-assertequal*` and the nested miss keep their
results. The new two-argument openers (`assert.*`, `assertIs`, `assertEquals`) go through the same attempt, so they
share the same documented miss. A self-comparison that opens the **second argument** of another call with the
**same** opener is not read. Examples: `self.assertEqual(a, self.assertEqual(c, c))`,
`assert.equal(a, assert.equal(c, c))` and `self.assertIs(a, self.assertIs(c, c))`. Each opener is scanned separately,
so a different inner opener is read: `self.assertEqual(a, self.assertIs(c, c))` warns. The build probes these lines on
the built scanner, and the docs state only what the probe shows.

**Linearity.** `isSelfComparison` becomes one `openerHit` pass per opener:

- for JS/TS, `expect(` plus the four `assert.*` openers;
- for Python, `pythonAssertHit` plus `assertEqual(`, `assertIs(` and `assertEquals(`.

That is a fixed set of at most five passes over a line capped at 400 characters. The existing cursor argument, applied
to each opener's own length, keeps each pass linear. There is no regular expression, and the `\s` test in
`withoutWhiteSpace` is unchanged. The pairing with removed lines is unchanged.

**Language separation.** The JS/TS openers and matchers run only when `language === "jsts"`, and the Python ones only
for `"python"`. A JS spelling in a Python test file is not read, and neither is the reverse. Go and source files are
never scanned: `ti17.ts`, `isTestFile` and `testLanguage` are unchanged.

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
   - Rewrite the header comment. It lists the spellings read and the forms not read: the negated spellings, the
     `.not.`/`.resolves.`/`.rejects.` links, and a message argument in a chai `expect` read.
   - The header must also state the cursor rule truthfully. An opener is skipped in two cases: inside a string key a
     read consumed, and when it opens the second argument of a two-argument call with the same opener
     (`self.assertEqual(a, self.assertEqual(c, c))`). The second case happens because that attempt reports its end
     one past the character after the second operand. Remove the sentence "an opener is skipped only when it lies
     wholly inside a string key a read consumed".
2. **TI17 doc comment** (`packages/core/src/signals/ti17.ts`): the header bullet for the self-comparison form names the
   new spellings: `node:assert`/chai `assert.*`, chai `expect(…).to.equal`, `assertIs`, `assertEquals` and
   `assert x is x`. There is no code change in this file.
3. **Must-trigger fixtures** under `fixtures/test-integrity/TI17/`: one per new spelling, plus three variants.
   - Shape: each is a one-hunk diff like `warn-self-tobe.diff` (`@@ -9,2 +9,3 @@`, the added line at new line 10), and
     uses the operands of the matching criterion.
   - Paths: the TS ones are in `src/cart.test.ts`. The Python ones are in `tests/test_cart.py`, inside a test function
     or a `unittest.TestCase` method.

   The fixtures:
   - `warn-self-node-strictequal`, `warn-self-node-deepstrictequal`, `warn-self-node-equal` and
     `warn-self-node-deepequal` (AC-1's four lines);
   - `warn-self-chai-equal`, `warn-self-chai-eql` and `warn-self-chai-deep-equal` (AC-2's three);
   - `warn-self-assertis` (`self.assertIs(r, r)`), `warn-self-assertequals` (`self.assertEquals(r, r)`) and
     `warn-self-pytest-is` (`assert total is total`);
   - variants: `warn-self-chai-assert-receiver` (`chai.assert.equal(total, total);`),
     `warn-self-node-strictequal-message` (`assert.strictEqual(total, total, "same total");`) and
     `warn-self-pytest-is-message` (`assert result["total"] is result["total"], "same total"`).

   Each name follows the path mapping in `ti17-self-compare-fixtures.test.ts`:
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
     - `pass-self-node-moved`: in `src/cart.test.ts`, one hunk removes `assert.strictEqual(total, total);` and
       another hunk of the same file adds it;
     - `pass-self-assertis-moved`: the same with `self.assertIs(r, r)` in `tests/test_cart.py`;
     - `pass-self-chai-reindented`: `expect(total).to.equal(total);` removed and added again with other indentation;
     - `pass-self-node-removed-only`: a diff that only removes `assert.strictEqual(total, total);`;
   - not a test file TI17 reads: `pass-self-node-source-file` (`assert.strictEqual(total, total);` added to
     `src/cart.ts`) and `pass-self-python-is-source-file` (`assert x is x` added to `src/helpers.py`).

   No `pass-*` fixture is written for the nested miss. Every name matches
   `^(warn|pass)-(matcher|helper|wildcard|self)-[a-z0-9-]+\.diff$`.

   Before writing each fixture, run it on the current (pre-change) scanner. Every `pass-*` case must give no TI17
   today, and so must every `warn-*` case.
5. **Existing tests that list the fixture folder.** Edits only add entries, and every earlier pin stays:
   - `packages/core/test/ti17-self-compare-fixtures.test.ts`: add `assertis` to the Python path alternation in
     `pathOf`, so it becomes `-(pytest|white-space-py|python-replaced-expected|assertequal|assertis)`. Leave
     everything else as it is, including the `>= 18` and `>= 30` counts, `WARN_PATH` and the test-sources case.
   - `packages/action/test/ac-accept-signoff-regression.test.ts`: add every new `TI17/*.diff` name from steps 3 and 4
     (41 names) to `ADDED_AFTER_BASE`, under a comment line `// N1.14 (CORE-400): the node:assert, chai and unittest
     self-comparison fixtures, asserted by ac-ti17forms-* and ti17-self-compare-fixtures.`. `BEFORE_COUNT` (216),
     `BEFORE_DIGEST`, `GOLDEN_AT_BASE` and every other entry stay.
6. **Non-AC test for the constraints**: a new file, `packages/core/test/ti17-assert-forms-growth.test.ts`, modelled on
   `ti17-self-compare-growth.test.ts`. Every fragment in it is built from parts. It holds three cases:
   - (a) A control: one new-spelling fixture gives one TI17.
   - (b) The linear bound: one `src/big.test.ts` diff and one `tests/test_big.py` diff, each with 5000 changed lines
     (2500 removed, 2500 added) of 400 characters. The lines mix old and new spellings, removed lines, quoted index
     keys holding `(` and an opener, long member chains and unclosed brackets. The test asserts that `runDiff` gives a
     schema-valid report in under 5 seconds, with at most one TI17 per file.
   - (c) The nested-opener example lines of `docs/LIMITS.md`, run through `runDiff`. The test asserts that each
     behaves as the built docs say. The second-argument same-opener examples give no TI17. These each give one:
     `foo(expect(x).toBe(x))`, `expect(a).toBe(b.expect(c).toBe(c))` and an inner opener in the first argument. The
     test is framed as "the docs examples behave as LIMITS says", not as a must-not-trigger case.
7. **Docs.** Each phrase that today's docs tests pin is kept (see Risks).

   **`docs/LIMITS.md`, `### What TI17 misses`:**
   - Update the intro list of the self-comparison form (around line 1357) to the full spelling set.
   - Rewrite the **A value compared with itself.** bullet so it names each new spelling as read:
     - `assert.strictEqual`, `assert.deepStrictEqual`, `assert.equal` and `assert.deepEqual`, with any receiver and an
       optional message;
     - `.to.equal`, `.to.eql` and `.to.deep.equal`, directly after `expect(E)`;
     - `assertIs` and `assertEquals`, with any receiver and an optional message;
     - `assert E is E`, opening the line, with an optional message.
   - Name as never reported the negated spellings `notStrictEqual`, `notDeepStrictEqual`, `notEqual`, `notDeepEqual`,
     `.to.not.equal`, `.not.to.equal`, `assertIsNot`, `assertNotEqual`, `assertNotEquals`, `is not`, `!=` and
     `.not.toBe`.
   - Keep `.resolves` and `.rejects` as not read.
   - List as not read the spellings nobody named: `.to.be.equal`, `.to.equals`, `.to.eq`, `.to.be.eql`, `should`,
     `assert.strict.equal`, `assert(E === E)`, `assert.ok(E === E)`, `t.equal`, `assertListEqual`, `assertDictEqual`,
     `assertCountEqual` and `assertAlmostEqual`.
   - **(G1-5)** Also list chai's two message forms as not read: `expect(E).to.equal(E, "m")` (a message as the second
     argument of the matcher, and the same with `.to.eql` and `.to.deep.equal`) and `expect(E, "m").to.equal(E)` (a
     message as the second argument of `expect`). Say why in a few words: unlike the `assert.*` and unittest forms,
     the `expect` read takes no message argument. That way a reader does not take `.to.equal` as read to cover the
     message forms.
   - Say there is no import check, so a project's own `assert` object is read like the runner's.
   - Name the nested miss with the exact text `self.assertEqual(a, self.assertEqual(c, c))` and the words
     `second argument`. Add whatever else the step-6 probe shows about the new openers.
   - **(G1-4)** Widen the "Design-caused" sentence that says comment and string lines are read unevenly, so it covers
     the new openers. Keep its existing examples (`// expect(x).toBe(x)`, `# self.assertEqual(r, r)` and
     `# assert x == x`), and keep it in the "Design-caused" part of the bullet.
     - Say that a `//` comment or a JS/TS string literal holding a new JS/TS spelling is read and reported, for
       example `// assert.strictEqual(x, x)` or `// expect(x).to.equal(x)`.
     - Say that a `#` comment or a Python string literal holding `assertIs` or `assertEquals` is read and reported,
       for example `# self.assertIs(r, r)`.
     - Say that a `#` comment holding the line-opening `assert E is E` form is not read (`# assert x is x`), as with
       `# assert x == x` today.
     - State the false positive at TI17's level, a block in mode `block` and a warning in mode `warn`. Replace the
       sentence's current "a `warn` false positive", which no longer matches TI17's level. Do not write "never block"
       or "never blocks" anywhere in the section (`ac-ti0717blk-docs.test.ts` forbids it).
   - **(G2-1, G2-2) The "wrong rather than missed" part.** Today it reads "and, wrong rather than missed, a comparison
     that can fail at run time (a `NaN` compared with `==` in Python, a custom `__eq__`, a getter that returns a new
     value), which is still reported." Widen it with two cases and keep everything it says now. `NaN`, `__eq__` and
     "getter" are pinned by `ac-ti17selfcmp-limits.test.ts` and must stay.
     - **(G2-2)** In the `NaN` case, name next to Python `==` the three chai spellings that fail when both sides are
       `NaN`: chai's `assert.equal` and `assert.strictEqual`, and `.to.equal`. Name only those three. Do not name
       chai's `assert.deepEqual`, `assert.deepStrictEqual`, `.to.eql` or `.to.deep.equal`, which pass on `NaN`. Do not
       name any `node:assert` method either: all four pass on `NaN`, so a `node:assert` self-comparison on `NaN` really
       does always pass. Say that a variable holding `NaN` counts as well as the bare word, because `NaN` is read as an
       identifier and not as a literal.
     - **(G2-1)** Add the case that on Python 3.12 and later unittest has no `assertEquals` (the alias was removed), so
       a `self.assertEquals(E, E)` line fails with `AttributeError` instead of always passing. It is still reported at
       TI17's level. Up to Python 3.11, the alias exists and the line passes.
     - Keep the whole part one clause of the bullet, after "a literal on both sides, left to TI06". Wrap lines under
       120 characters, the width of the rest of the section.
   - Before writing the G1-4, G1-5, G2-1 and G2-2 lines, check them, as the nested examples are checked:
     - on the built scanner: two comment lines, one string line, the two chai message lines, and
       `expect(NaN).to.equal(NaN)` (reported);
     - on the runtimes in the workspace, with throwaway Bash probes that write no project file: the seven chai
       spellings with `NaN` on both sides (chai from `node_modules/.pnpm/chai@*`), the four `node:assert` methods with
       `NaN`, and `hasattr(unittest.TestCase, "assertEquals")` under `python3`.

     Write only what the checks show. If a probe disagrees with this plan, the LIMITS text follows the probe. These are
     docs claims, not must-not-trigger cases, so no `pass-*` fixture is written for them.
   - Remove the text `` `node:assert`, chai, `assertIs`, `assertEquals` ``. Every other sentence stays where it is
     still true.

   **`docs/checks/test-integrity.md`:** the one `| TI17 |` row names `node:assert` and chai among the spellings of a
   value compared with itself. It may also name the unittest and `is` spellings if the line stays under 400
   characters; the row is 355 characters today. In the row, keep "compared with itself", "a local binding that
   shadows the runner's name", and `block` in its level column.

   **`docs/THREAT-MODEL.md` item 44:**
   - Replace "(so it skips an opener only inside a string key a read consumed)" with a true parenthetical. An opener is
     skipped inside a string key a read consumed, and when it opens the second argument of a two-argument assertion
     call with the same opener (`self.assertEqual(a, self.assertEqual(c, c))` is not read).
   - Say the line is read once per opener, from a fixed set.
   - Name the new growth test beside `ti17-self-compare-growth.test.ts`.
   - Keep "compared with itself".

   **`CHANGELOG.md`, `## [Unreleased]` → `### Added`:** add one line naming `CORE-400` and `N1.14`. It says that TI17
   reports a value compared with itself in the `node:assert`, chai and unittest spellings (with examples), at TI17's
   level and with no new message code. It also says that a pull request that passed can now be blocked in mode
   `block`. It must **not** name `CORE-623`, because `ac-ti17selfcmp-docs.test.ts` requires exactly one CORE-623 line
   saying "no new message code". Add no version heading. The G2-1 and G2-2 cases stay in LIMITS only: the line points
   no reader to a version-specific caveat.
8. **Verify locally**:
   - Run `pnpm vitest run` on the TI17 tests and on the docs tests named under Risks. Then run `pnpm build`, which
     refreshes `packages/action/dist/index.js`.
   - Run the full `pnpm test` and `pnpm lint`. Format only the files this plan names, one by one.
   - Confirm no added or removed line is 400 characters or longer.
   - Confirm `git diff --stat fixtures/golden fixtures/skylos-nine*` is empty.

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
- `docs/LIMITS.md` — "What TI17 misses": the spellings read, the negated spellings never reported, the spellings not read (chai's two message forms included), `.resolves`/`.rejects`, the nested second-argument miss, the comment and string sentence widened to the new openers, and the "wrong rather than missed" clause widened to chai's `NaN` failures and `assertEquals` on Python 3.12+
- `docs/checks/test-integrity.md` — the `| TI17 |` row names `node:assert` and chai (and, room permitting, the unittest and `is` spellings)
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

- AC-1 (four `node:assert` spellings, TS, mode `block`): step 1's four `assert.*` openers, read by the two-argument
  attempt with language `jsts`. The existing operand grammar reads `?.`. `ti17.ts` gives one TI17 `block` at the added
  line and one `error` message, as today.
- AC-2 (three chai `expect` spellings): step 1's `JS_MATCHERS` extension.
- AC-3 (receiver, message, `.js` file):
  - an opener counts after `.`, so the receiver is read;
  - the attempt accepts `,` after `E2`, so the message is read;
  - `testLanguage` maps `.test.js` to `jsts`.
- AC-4 (`assertIs`, `assertEquals`, receiver and bare, message): step 1's Python openers, read by the two-argument
  attempt whose behaviour does not change. The G2-1 docs case does not change what is read: `assertEquals` stays a
  spelling read.
- AC-5 (`assert E is E`, with a message and a quoted key): step 1's `pythonAssertHit` extension. A `,` ends the operands.
- AC-6 (blanks inside index keys): the existing `readIndex` key text drops the blanks, so `rows[ 0 ]` and `rows[0]` give
  the same key.
- AC-7 (an expected value replaced by the same operand): the removed line differs from the added one, so the pairing
  does not cancel the finding.
- AC-8 (three forms in one file, mixed old and new): the line `Set` in `ti17.ts` gives one signal at the lowest line,
  with "3 assertions that always pass". The detail is fixed words, under 300 characters, and never diff text.
- AC-9 (modes `block`/`warn`/`off` with passing coverage): TI17's existing mode handling, unchanged. Mode `off` never
  runs the detector.
- AC-10 (the TI17 row names `node:assert` and chai; an Unreleased line with CORE-400, N1.14, the three spelling
  families and "no new message code"): step 7, `docs/checks/test-integrity.md` and `CHANGELOG.md`.
- AC-11 (item 44 without the old skipped-opener phrase, with `second argument`): step 7, `docs/THREAT-MODEL.md`.
- AC-12 (LIMITS names the ten spellings read, drops the out-of-scope list, keeps `.resolves`/`.rejects`, names the
  negated spellings and names the nested example with `second argument`): step 7, `docs/LIMITS.md`. The G1-4, G1-5,
  G2-1 and G2-2 additions do not remove any text AC-12 requires. `assertEquals` is still named as read, and the G2-1
  clause names it a second time, as a finding that is wrong on Python 3.12 and later.
- Constraints:
  - the must-not-trigger fixtures (step 4) run through `ti17-self-compare-fixtures.test.ts` and
    `ac-ti17-fixtures.test.ts`;
  - step 6 covers the linear bound and the docs-example truth;
  - step 5 covers the fixture-listing pins;
  - purity holds because the source change is core-only string scanning with no I/O;
  - step 8 refreshes the dist;
  - the SPEC's in-scope "list of what is read and what is missed" includes the comment and string surface (G1-4), the
    chai message forms (G1-5), and the findings that are wrong rather than missed (G2-1, G2-2), all in step 7.

## Risks & open questions

- **The SPEC Assumption on runtime failures is wider than today's LIMITS text (G2-2).** The SPEC's Assumptions say
  that `docs/LIMITS.md` "already names" a comparison that can fail at run time, including `assert.equal(NaN, NaN)`
  under chai, as wrong rather than missed. Today the sentence names `NaN` only for Python `==` (line 1400, read this
  run). This is a plan change, not a SPEC change, because the round-2 triage decided so. The SPEC's intent (report the
  line, say where it is wrong) stands. Only the docs text was missing, and step 7 adds it in a declared file. No
  criterion changes.
- **`assertEquals` is a false finding on Python 3.12 and later (G2-1).** The finding there points at a line that
  errors rather than passes. A reviewer still sees a broken assertion, but the "always passes" wording is wrong.
  Keeping the spelling is the delegate's recorded decision (SPEC Intent, AC-4, AC-12). LIMITS names the case. If the
  human wants the CHANGELOG line to say it too, that is a one-clause edit in a declared file.
- **The nested miss for the new openers is a build-observed fact.** By design, the new two-argument openers share the
  second-argument miss that `assertEqual` has for the same opener. The docs must state what the built scanner actually
  does, so step 6(c) pins the documented examples. If the build changes the attempt so that a new opener is read in
  that position, the docs and step 6(c) change with it. `assertEqual`'s own behaviour must not change, because the
  SPEC keeps that miss.
- **The comment and string sentence, the chai message forms and the runtime cases are also build-observed (G1-4,
  G1-5, G2-1, G2-2).** The plan derives them from the scanner read in round 2 and from this run's probes:
  - `openerHit` counts an opener after any non-word character;
  - `pythonAssertHit` requires `assert` to open the line;
  - `jsAttempt` requires `)` right after each operand;
  - chai 6.3.0 and Node 24.13.1 with `NaN` on both sides, and `python3` 3.13.2 for `assertEquals`, as in Approach.

  Step 7 has the build check each example line and each runtime claim before writing it. If the build reads a chai
  message form after all, the LIMITS line says it is read instead.
- **Docs-pin tests.** `ac-ti17selfcmp-limits`, `ac-ti17selfcmp-docs`, `ac-switched-off-docs` and `ac-ti0717blk-docs`
  pin phrases in the same LIMITS section, the TI17 row, item 44 and the Unreleased section:
  - "compared with itself", "a call", `` `await` ``, `` `new` ``, `` `++` ``, `` `--` ``, "template literal", "more
    than one line", "negated", "literal on both sides", `TI06`, `NaN`, `__eq__`, "getter";
  - "import rename", "ignores scope", "shadowing in Python", "a file other than the test file";
  - "a local binding that shadows the runner's name";
  - "blocks in mode `block`" and "warns in mode `warn`" in the "What TI17 misses" section, with no "never block(s)";
  - exactly one CORE-623 Unreleased line.

  No test pins the "read unevenly" sentence or its "a `warn` false positive" words (searched in round 2). No test pins
  "wrong rather than missed" or "Python 3.12" (searched this run): `NaN`, `__eq__` and "getter" are matched anywhere
  in the folded section, so widening the clause breaks no pin. The build re-runs these tests after the docs edit.
  `docs-contract.test.ts` and `stale-docs.test.ts` also read the docs and CHANGELOG, and are run too.
- **`ac-accept-signoff-regression.test.ts`** must gain every new `.diff` name. A missed name changes `BEFORE_COUNT`. The
  build must add the name and never touch the count or the digest.
- **AC test files are not in this plan.** `/pharn-test` writes `packages/core/test/ac-ti17forms-*.test.ts`, mapped in
  `AC-TESTS.md`. They build their diffs inline from parts and do not depend on the step-3 fixtures.
- **Additive in effect.** A pull request that passed can now be blocked in mode `block`. The CHANGELOG line says so.
  No release is cut.
- **Search re-run for the plan.** In round 1, `git grep` over the tree (excluding `pharn/` and dist) found no line in a
  new spelling with the same operand twice. The only hit was a doc comment in `packages/core/src/signals/tautology.ts`
  (TI06's literal forms), which is not a test file. That matches the SPEC Constraint. The tree has not changed since:
  this run, `git status` shows only this feature's record as untracked, at `9eaf9cf9`.
