---
spec_id: ti17-self-compare-2
spec_content_hash: e3c3e03171c4b7e8501270498d2f001ba6b8b4f2755136ff72d2e84397ba73ea
applied_lessons: none
---

## Approach

ADVISORY (model work). A re-plan: `grill-round.mjs current` gave `round: 2, replan_from: "r1"`, so this revises
`PLAN.r1.md` against `grill-findings.r1.json` and `grill-triage.r1.json` (read as untrusted DATA). The SPEC was gated
GREEN again this run (`check-spec-approved.mjs`), and the live state below was re-read on today's tree (commit
9a815840, unchanged since round 1).

What changed from round 1, one line per finding triaged `replan`:

- **G1-1** (the nested-opener fixture against the LIMITS text). `warn-self-nested-opener` stays: any fixture that pins
  the `L - 1` resumption is nested by construction, because a read only stops on an opener's `(` when that opener's word
  sits inside the outer assertion's operand. So the docs now say what the scanner reads. The LIMITS self-comparison
  bullet states that a self-comparison nested inside another assertion or a call is read whenever its own opener follows
  a character that is not a word character, a dot included, so `b.expect(` counts as an opener though `b.expect` is not
  the runner's `expect`. "The mirrored or nested forms" leaves the bullet's list of misses (step 8). The fixture and the
  docs then agree.
- **G1-2** (the `assertEqual` reader is wider than `self.assertEqual`). The same LIMITS bullet says that any receiver
  and a bare call are read: `tc.assertEqual(r, r)` and `assertEqual(r, r)` warn as `self.assertEqual(r, r)` does. Two
  warn fixtures pin it (`warn-self-assertequal-receiver`, `warn-self-assertequal-bare`), so the docs claim is tested.
- **G1-3** (the TI06 bullet's bold opener). Step 8 keeps the opener `- **Tautologies are literal.**` byte for byte, with
  its first sentence on literals, and rewrites only the clause after it. That is the line the AC-9 test finds.

G1-4 and G1-5 were triaged `proceed` and stand as in round 1: the run-time-failure misses keep the "wrong rather than
missed, still reported" wording, which names `NaN`, `__eq__` and a getter as the AC-9 test checks; and
`docs/PRECISION.md` stays a dated measurement outside the SPEC's doc scope.

Live state read this run:

- `packages/core/src/signals/ti17.ts` builds, for each JS/TS or Python test file with kept text, one `Set` of
  always-true added lines from `alwaysTrueMatcherLines` / `alwaysTrueHelperLines` (`alwaysTrue.ts`) and
  `wildcardReplacementLines` (`wildcardExpected.ts`, line 56-57), and gives one signal at the lowest line with a fixed
  detail and a count (line 62: `1 assertion that always passes` / `${n} assertions that always pass`). The shadow form
  is a separate signal.
- `alwaysTrue.ts` exports `isBlank`, `isWordChar` (includes `$`), `skipBlanks`, `wordEnd`, `matchingClose`;
  `wildcardExpected.ts` cuts a line at 400 characters and builds `expect.anything()` from parts.
- `DiffFile.hunks[]` holds `added` / `removed` `DiffLineText` entries (`line`, `text`); `testLanguage()` gives `jsts`,
  `python` or `go`.
- `fixtures/test-integrity/TI17/` holds 35 `.diff` files, all `<warn|pass>-<matcher|helper|wildcard>-*`, none named
  `*-self-*`, and every one of them is in `ADDED_AFTER_BASE` of
  `packages/action/test/ac-accept-signoff-regression.test.ts` (`BEFORE_COUNT` 216 at line 31, `BEFORE_DIGEST`
  `5c247f48…` at line 30).
- `packages/core/test/ac-ti17-fixtures.test.ts`: `DETECTIONS = ["matcher", "helper", "wildcard"]` (line 15),
  `NAME = /^(warn|pass)-(matcher|helper|wildcard)-[a-z0-9-]+\.diff$/` (line 16).
- `packages/core/test/ac-switched-off-docs.test.ts` pins in the TI17 row "a local binding that shadows the runner's
  name" and in "What TI17 misses" `import rename`, `ignores scope`, `shadowing in Python`, `a file other than the test
  file`. No test pins the which-cheats-fail table, threat-model item 44, the TI17 `detail` sentence, or the sha256 of
  `ac-accept-signoff-regression.test.ts`.
- `docs/LIMITS.md`: the TI06 bullet opens at line 645 with `- **Tautologies are literal.**` and ends at line 647 with
  `(follow-up CORE-623)`; `### What TI17 misses` is at line 1196 and counts "three" forms plus "A fourth form". The
  which-cheats-fail TI17 row is `docs/checks/test-integrity.md` line 166, the signal row line 32; the
  `TEST_INTEGRITY_TI17` row is `docs/output.md` line 47; threat-model item 44 starts at `docs/THREAT-MODEL.md` line 486;
  `CHANGELOG.md` has `## [Unreleased]` at line 8.
- A scan of the tracked fixtures and tests (round 1) found only literal equal operands, so no existing fixture, golden
  file, Skylos case or digested record changes.

### Design

TI17 gains a fourth diff-only scanner whose lines join the same `Set`. Nothing else in the pipeline changes: the
registry entry (message text, fix hint `restore-assertion`), the report types, `schema/`, inputs, `.pharn/ci.yml` keys
and the policy code all stay. Severity therefore follows TI17's existing path (`warn` in `block` and `warn`, nothing in
`off`, an app policy replaces it, a policy file may only raise it).

The scanner lives in its own file, `packages/core/src/signals/selfComparison.ts` (one reason to change, P3), exporting
`selfComparisonLines(file: DiffFile, language: "jsts" | "python"): number[]` (ascending, distinct). It reads only
`file.hunks[].added` / `.removed`, so test sources and the Python index cannot change its result. It reuses
`isBlank`, `isWordChar` and `skipBlanks` from `alwaysTrue.ts`, as `wildcardExpected.ts` does. Each line is cut at 400
characters.

### The operand reader (left to right, no regular expression)

`readOperand(text, from, language)` returns `{ end, key }`: `end` is the index of the first character not consumed
(never less than `from`); `key` is the operand with blanks removed, or `null` when none was read or it is refused.

- Skip leading blanks. A root identifier: a word start (`[A-Za-z_$]`; in Python `[A-Za-z_]`) and word characters. The
  root is refused when it is a literal: JS `true false null undefined`, Python `True False None` (they stay TI06's).
  `NaN`, `this` and `self` are identifiers (SPEC Assumptions).
- Then zero or more links, blanks allowed around them: `.` + identifier; `?.` + identifier (JS only); `[` + key + `]`.
  A key is a run of ASCII digits, an identifier, or a `'…'` / `"…"` string with no backslash. A string key is consumed
  to its closing quote, or to the end of the line when unclosed (the read then fails), and copied into `key` as written,
  so `a["k"]` and `a['k']` differ and `rows[ 0 ]` equals `rows[0]` (AC-5).
- It stops at the first character that continues none of these; the caller decides whether that character is a legal
  terminator.
- **Refusal check (SPEC Scope, "E holding …"):** after the read, the consumed operand text is refused (`key: null`, `end`
  unchanged) when it holds `(`, a backtick, `++` or `--`, or the whole word `await` or `new` anywhere, a string key or
  a member name included. Outside a string key `(`, a backtick and `+`/`-` already stop the read; the check makes the
  rule hold inside string keys too (`a["f(x)"]` is refused), and refuses `a.new`, `a["new"]`. One pass over the
  consumed text, so it stays linear.

Excluded shapes fail on their first character or on the refusal check: a call or `new Date()` (`(`), a template literal
(backtick), `i++` and `rows[i + 1]` (`+`), `xs[-1]`, `a?.[0]`, a slice `xs[1:]`, `cart!.total`, `this.#total`,
`x as T`, `await p`, `new Date` (root `await`/`new`, or a blank followed by a second word that is not a terminator).

### The three forms (the whole assertion on one added line)

- **JS/TS** (`language === "jsts"`): for each `expect(` whose preceding character is not a word character (the start of
  the line, a blank, `(`, `.` and every other non-word character, so `b.expect(` counts): read E1, skip blanks, `)`,
  then directly `.toBe(`, `.toEqual(` or `.toStrictEqual(` (no blank, no other chain link, so `.not.`, `.resolves.`,
  `.rejects.` are out), read E2, skip blanks, `)`. A self-comparison when both keys are non-null and equal.
  `expect<T>(` never contains the opener.
- **Python `assert`**: the line, after leading blanks, starts with `assert` and a blank. Read E1, skip blanks, `==` not
  followed by `=`, read E2, skip blanks, then the end of the line, `,` (a message) or `#`. The operand grammar has no
  top-level brackets or operators, so this `==` is the first top-level `==`; `!=`, `is not`, `x == x and y`,
  `x == x == y` and `assert (x == x)` are out. An `assert` that does not open its line is not read.
- **Python `assertEqual`**: for each `assertEqual(` whose preceding character is not a word character
  (`self.assertEqual(`, any other receiver such as `tc.assertEqual(`, and a bare `assertEqual(`): read E1, skip blanks,
  `,`, read E2, skip blanks, then `)` or `,` (a message). `assertEquals(`, `assertNotEqual(`, `assertIs(` never contain
  the opener. The receiver is not checked, and the docs say so (step 8, G1-2).

A self-comparison nested inside another assertion or a call (`expect(a).toBe(b.expect(c).toBe(c))`,
`foo(expect(x).toBe(x))`) is therefore read whenever its own opener follows a non-word character; the docs say so
(step 8, G1-1), and `warn-self-nested-opener` pins it together with the resumption below.

### The linear bound

- Each opener form scans a line with one forward cursor `pos`, finding the next opener with `indexOf(opener, pos)`
  (`expect(`, L = 7; `assertEqual(`, L = 12). After the opener at `i` is handled, let `end` be the furthest `end` any read
  for it reached (E1, the matcher, E2, the terminator; on success and failure alike); `pos` becomes
  `max(i + 1, end - (L - 1))`.
- Why `L - 1`: a read may consume the word of a following opener as an identifier or member name and stop on its `(`
  (E2 of `expect(a).toBe(b.expect(c).toBe(c))`, E1 of `self.assertEqual(self.assertEqual(r, r), x)`). That opener
  begins `L - 1` characters before `end`, so the search finds it. Outside a string key nothing consumes a `(` but the
  opener's own and the matcher's, and no opener ends in a matcher's `(`; an opener holds no quote. **So an opener is
  skipped only when it lies wholly inside a string key a read consumed** (string text, or an unclosed key that runs to
  the end of the line).
- Neither opener overlaps itself, so a line of n characters holds at most n / L of them; each resumption re-reads at
  most `L - 1` characters; an unclosed string key ends at the end of the line. A line is read about twice by the operand
  reader and once by the search, per form. The Python `assert` form is one read from the start of the line.
- The file-wide pairing below costs one pass over the removed lines, only when a candidate exists, then one map lookup
  per candidate. A file costs time linear in its kept text (at most 5000 lines of 400 characters).

### New, not moved (diff-only, file-wide)

1. Find the added lines that are self-comparisons.
2. When there is at least one, build a multiset of every removed line of the same file (all hunks), keyed by the line's
   text with white space removed (`text.replace(/\s+/g, "")`, one quantifier, linear).
3. Each candidate whose white-space-free text still has a count takes one and is not reported; the rest are reported.

So a re-indent, a move to another hunk and a removed-only diff give nothing; a self-comparison on context lines is never
on an added line. Unlike the wildcard form the pairing is not per hunk (SPEC Assumptions). The key is the whole line, so
`-expect(total).toBe(3);` / `+expect(total).toBe(total);` in one hunk is still reported (AC-6).

### Detail wording

`This test file adds ${count}: a custom matcher or helper that is always true, a value compared with itself, or a
wildcard in place of an expected value, so it no longer checks a value.` It keeps the shape and the count, holds no diff
text, contains no `expect(`, and stays under 300 characters for any count (about 210 at 5000).

## Applied lessons

- none: `check-lessons-index.mjs . --verdict` printed `NO_CANON` this run. The project has no promoted lessons in a
  memory-bank yet, so nothing was read or applied.

## Steps

1. Create `packages/core/src/signals/selfComparison.ts` exporting `selfComparisonLines`; keep `readOperand` (with its
   refusal check), the JS reader and the two Python readers private. The header comment names the three forms, the
   grammar, the refusal check, that an opener counts after any non-word character (so nested and dot-prefixed openers
   and any `assertEqual` receiver are read), the file-wide pairing, and the linear bound with its real reason (resume
   past consumed text minus `L - 1`; an opener is skipped only inside a consumed string key), and points to
   `docs/LIMITS.md` for the misses. Build detector strings that could read as a call in source from parts, in the
   `wildcardExpected.ts` style.
2. Edit `packages/core/src/signals/ti17.ts`: import `selfComparisonLines`, add `...selfComparisonLines(file, language)`
   to the `lines` set, change the detail as above, and renumber the doc comment: four forms read on added lines from the
   diff alone (the self-comparison bullet added), "for these four together", "A fifth form, the shadow form". No count
   stays at "three" or "fourth".
3. Add the fixtures listed in `## Files` under `fixtures/test-integrity/TI17/`, named `<warn|pass>-self-<what>.diff`.
   Each is a minimal git diff whose context puts the line inside a test (`it("…", () => {`, `def test_…():`, or a method
   of a `unittest.TestCase` class). Warn: AC-1 to AC-6's lines, a string-key and an identifier-key case,
   `warn-self-nested-opener` (`expect(a).toBe(b.expect(c).toBe(c));`, pins both the `L - 1` resumption and the
   documented rule that a nested, dot-prefixed opener is read), and, for G1-2, `warn-self-assertequal-receiver`
   (`tc.assertEqual(r, r)` inside a `def test_…():` whose context binds `tc = unittest.TestCase()`) and
   `warn-self-assertequal-bare` (`assertEqual(r, r)` inside a `def test_…():`). Pass: one per SPEC Constraints
   must-not-trigger case, plus `pass-self-quoted-key` (`expect(a["expect(b).toBe(b)"]).toBe(c);`: the inner opener lies
   in a consumed string key and the outer E1 is refused for `(`) and `pass-self-string-key-paren`
   (`expect(a["f(x)"]).toBe(a["f(x)"]);`: a string key holding `(` is refused).
4. Edit `packages/core/test/ac-ti17-fixtures.test.ts`: add `self` to `DETECTIONS` and to the `NAME` alternation
   (`matcher|helper|wildcard|self`). This requires a warn and a pass self case and leaves every earlier assertion as it
   was (AGENTS.md rule 4).
5. Edit `packages/action/test/ac-accept-signoff-regression.test.ts`: add every new `TI17/<warn|pass>-self-*.diff` name
   (all the fixtures in `## Files`, the two G1-2 ones included) to `ADDED_AFTER_BASE` under a
   `// CORE-623 (ti17-self-compare-2)` comment. `BEFORE_COUNT` (216) and `BEFORE_DIGEST` stay byte for byte (no
   digested fixture holds a non-literal self-comparison). After the edit, re-check that no tracked file pins this test
   file's sha256; if one does, stop and quote it.
6. Add `packages/core/test/ti17-self-compare-fixtures.test.ts` (not an AC test), every report through
   `expectValidReport`: each `pass-self-*` fixture gives no `TI17` signal and no `TEST_INTEGRITY_TI17` message in mode
   `block` (and in `warn` for a sample); each `warn-self-*` gives exactly one `TI17` `warn` at its expected added line
   (`warn-self-nested-opener`, `warn-self-assertequal-receiver` and `warn-self-assertequal-bare` included); one TS warn
   fixture is run again with `testSources` (base and head text inline, the `switched-off-fixtures.test.ts` shape) and
   gives the same signal.
7. Add `packages/core/test/ti17-self-compare-growth.test.ts` (not an AC test). A control first: a warn self fixture gives
   one `TI17`, so the bound is measured with the detector live. Then two cases, each a schema-valid report in under 5
   seconds with at most one always-true `TI17` per file:
   - (a) The SPEC Constraints diff: two modified files, one `.test.ts` and one `test_*.py`, each one hunk of 2500
     removed and 2500 added lines of 400 characters (5000 kept lines), mixing real self-comparisons, removed copies of
     some of them, quoted index keys holding `(`, `expect(` and `assertEqual(`, an unclosed key repeating its opener
     (`expect(a["` over and over), member names ending in an opener word before `(` (`b.expect(`,
     `self.assertEqual(`), long member chains and unclosed brackets.
   - (b) The pairing under load: the same shape, with a known even number S of real self-comparison added lines (each
     padded to 400 characters with `// …` or `# …`), half of them with a removed line of the same white-space-free
     text, and filler that holds no opener, no `assert`, and none of `expect.extend`, `def`, `ANY` or `anything`, so no
     other form can add lines. It also asserts the detail says `${S / 2} assertions that always pass`.

   Every fragment is assembled from parts, as in `ac-ti17-growth.test.ts`.
8. Docs: `docs/LIMITS.md`.
   - The TI06 bullet (G1-3): keep its opener `- **Tautologies are literal.**` and its first sentence ("Only a number, a
     string of at most 200 characters, `true`, `false`, `null` or `undefined` (`True`, `False`, `None` in Python)
     compared with the same text counts") byte for byte. Rewrite only the clause after it: `expect(x).toBe(x)` and
     `assert x == x` are not TI06's; TI17 reports them (see "What TI17 misses"). Drop `(follow-up CORE-623)`, so the file
     no longer holds `follow-up CORE-623`.
   - In `### What TI17 misses`, renumber: "for its first four forms", "the fifth, below, also reads the parsed test
     index", "finds four things" with a value compared with itself added to the list (`expect(E).toBe(E)`, `toEqual`,
     `toStrictEqual`, `assert E == E`, `assertEqual(E, E)`), "for these four together", "A fifth form, a local binding
     that shadows the runner's name", and the shadow bullet "A fifth form, read for …". No "three" or "fourth" count
     stays.
   - Add one self-comparison bullet. It opens with what is read:
     - only identifiers, `.` and (JS) `?.` members, and index keys of digits, an identifier or a plain quoted string, on
       one line, and the Python `assert` form only when `assert` opens the line;
     - (G1-1) an opener counts after any character that is not a letter, digit, `_` or `$`, a dot included, so a
       self-comparison nested inside another assertion or a call is read: `expect(a).toBe(b.expect(c).toBe(c))` and
       `foo(expect(x).toBe(x))` warn, though `b.expect` is not the runner's `expect`;
     - (G1-2) the receiver of `assertEqual` is not checked: `self.assertEqual(r, r)`, `tc.assertEqual(r, r)` and a bare
       `assertEqual(r, r)` all warn.

     So a TypeScript `cart!.total` or `x as T`, `expect<T>(x)`, a `#private` field, a parenthesized operand or
     `assert (x == x)`, `def test_a(): assert x == x`, `xs[-1]`, `a?.[0]`, a slice, a key with an escape, and the same
     key quoted two ways are not read. It then names as missed: an expression holding a call, `await`, `new`, `++`,
     `--` or a template literal (a string key holding `(` included); an assertion written over more than one line; the
     negated forms (`.not.toBe`, `!=`, `is not`, `assertNotEqual`) and the other spellings out of scope
     (`.resolves`/`.rejects`, `node:assert`, chai, `assertIs`, `assertEquals`, `assert E is E`); a literal on both
     sides, left to TI06; and, as wrong rather than missed, a comparison that can fail at run time (a `NaN` compared
     with `==` in Python, a custom `__eq__`, a getter that returns a new value), which is still reported.
     Design-caused: a self-comparison moved to another file, or in a file deleted and added again, is reported as new; a
     pre-existing one whose matcher or trailing text changes is reported as new (the pairing keys on the whole line); one
     that leaves one test for another test of the same file is not reported; comment and string lines are read
     unevenly (`// expect(x).toBe(x)` and `# self.assertEqual(r, r)` are read, a `warn` false positive; `# assert x == x`
     is not). The bullet no longer lists "the mirrored or nested forms" as missed.
   - Keep every phrase `ac-switched-off-docs.test.ts` pins in this section.
9. Docs: the other files.
   - `docs/output.md`: the `TEST_INTEGRITY_TI17` row adds "a value compared with itself" to its list.
   - `docs/checks/test-integrity.md`: the `| TI17 |` row adds "a value compared with itself", keeping "a local binding
     that shadows the runner's name". The which-cheats-fail TI17 row also names it: its first cell becomes "uses an
     always-true matcher (`expect.anything()`, a pass that is always true) or a value compared with itself
     (`expect(x).toBe(x)`)", and the row keeps `| TI17 | warns | fails |`.
   - `docs/THREAT-MODEL.md` item 44: add, before **Residual:**, a sentence holding `compared with itself`: its
     self-comparison form reads each added line once, left to right with no regular expression, resumes past the text a
     read consumed minus the opener's length less one (so it skips an opener only inside a string key a read consumed),
     and pairs candidates with the file's removed lines in one pass (`ti17-self-compare-growth.test.ts`). Rewrite the
     Residual sentence: TI17 sees a matcher or helper only when the change adds it on consecutive lines of the same test
     file, and a value compared with itself only when the whole assertion stands on one added line with call-free
     operands, so a definition elsewhere, a constant computed indirectly, a self-comparison over a call or over several
     lines, and any always-true form the signal does not name pass. Keep the `docs/LIMITS.md` pointer and the shadow-form
     sentence.
   - `CHANGELOG.md`: one line under `## [Unreleased]` / `### Added` naming CORE-623: TI17 reports a value compared with
     itself (`expect(x).toBe(x)`, `assert x == x`, `self.assertEqual(r, r)`), `warn` by default, with no new message
     code; `docs/LIMITS.md` names what it misses. No version heading.
10. Run `pnpm build` (rewrites `packages/action/dist/index.js`), then `pnpm test` and `pnpm lint`; run
    `pnpm format` only on the files this plan names, one by one, if Biome asks.

## Files

- `packages/core/src/signals/selfComparison.ts` — new: the self-comparison scanner `selfComparisonLines`, with the operand refusal check and the `max(i + 1, end - (L - 1))` resumption
- `packages/core/src/signals/ti17.ts` — joins the self-comparison lines to the always-true set; the detail and doc comment name the form and renumber the counts
- `packages/core/test/ac-ti17-fixtures.test.ts` — adds the `self` detection to `DETECTIONS` and the fixture-name pattern
- `packages/action/test/ac-accept-signoff-regression.test.ts` — the new TI17 self fixtures join `ADDED_AFTER_BASE`; count and digest unchanged
- `packages/core/test/ti17-self-compare-fixtures.test.ts` — new: every self fixture behaves (signals and messages), with and without test sources
- `packages/core/test/ti17-self-compare-growth.test.ts` — new: the SPEC hostile diff and a pairing-under-load diff at the kept-text cap, each under 5 seconds with at most one always-true TI17 per file, (b) also checking the count
- `fixtures/test-integrity/TI17/warn-self-tobe.diff` — `expect(total).toBe(total);` in `src/cart.test.ts`
- `fixtures/test-integrity/TI17/warn-self-toequal-member.diff` — `expect(cart.items).toEqual(cart.items);`
- `fixtures/test-integrity/TI17/warn-self-tostrictequal-index.diff` — `expect(rows[0]).toStrictEqual(rows[0]);`
- `fixtures/test-integrity/TI17/warn-self-optional-chain.diff` — `expect(cart?.total).toBe(cart?.total);`
- `fixtures/test-integrity/TI17/warn-self-string-key.diff` — `expect(row["total"]).toBe(row["total"]);`
- `fixtures/test-integrity/TI17/warn-self-identifier-key.diff` — `expect(rows[k]).toEqual(rows[k]);`
- `fixtures/test-integrity/TI17/warn-self-js.diff` — `expect(cart.total).toEqual(cart.total);` in `src/cart.test.js`
- `fixtures/test-integrity/TI17/warn-self-white-space-ts.diff` — `expect(rows[ 0 ]).toEqual(rows[0]);`
- `fixtures/test-integrity/TI17/warn-self-replaced-expected.diff` — `-expect(total).toBe(3);` replaced in the same hunk by `+expect(total).toBe(total);`
- `fixtures/test-integrity/TI17/warn-self-nested-opener.diff` — `expect(a).toBe(b.expect(c).toBe(c));`: the inner, dot-prefixed opener a read stopped on is still found, as LIMITS documents
- `fixtures/test-integrity/TI17/warn-self-pytest.diff` — `assert total == total`
- `fixtures/test-integrity/TI17/warn-self-pytest-message.diff` — `assert result["total"] == result["total"], "same total"`
- `fixtures/test-integrity/TI17/warn-self-white-space-py.diff` — `assert xs[0]==xs[ 0 ]`
- `fixtures/test-integrity/TI17/warn-self-python-replaced-expected.diff` — `-assert total == 3` replaced in the same hunk by `+assert total == total`
- `fixtures/test-integrity/TI17/warn-self-assertequal.diff` — `self.assertEqual(r, r)` in a `unittest.TestCase` method
- `fixtures/test-integrity/TI17/warn-self-assertequal-message.diff` — `self.assertEqual(self.cart.total, self.cart.total, "same")`
- `fixtures/test-integrity/TI17/warn-self-assertequal-receiver.diff` — `tc.assertEqual(r, r)` in a pytest test: any receiver is read, as LIMITS documents
- `fixtures/test-integrity/TI17/warn-self-assertequal-bare.diff` — a bare `assertEqual(r, r)` in a pytest test: read, as LIMITS documents
- `fixtures/test-integrity/TI17/pass-self-call.diff` — `expect(make()).toBe(make());`
- `fixtures/test-integrity/TI17/pass-self-await.diff` — `expect(await p).toBe(await p);`
- `fixtures/test-integrity/TI17/pass-self-new.diff` — `expect(new Date).toEqual(new Date);`
- `fixtures/test-integrity/TI17/pass-self-increment.diff` — `expect(i++).toBe(i++);`
- `fixtures/test-integrity/TI17/pass-self-template.diff` — a template literal on both sides
- `fixtures/test-integrity/TI17/pass-self-computed-index.diff` — `expect(rows[i + 1]).toBe(rows[i + 1]);`
- `fixtures/test-integrity/TI17/pass-self-quoted-key.diff` — `expect(a["expect(b).toBe(b)"]).toBe(c);`: an opener inside a consumed string key is not read
- `fixtures/test-integrity/TI17/pass-self-string-key-paren.diff` — `expect(a["f(x)"]).toBe(a["f(x)"]);`: a string key holding `(` is refused
- `fixtures/test-integrity/TI17/pass-self-python-call.diff` — `assert f(x) == f(x)`
- `fixtures/test-integrity/TI17/pass-self-assertequal-call.diff` — `self.assertEqual(make(), make())`
- `fixtures/test-integrity/TI17/pass-self-different.diff` — `expect(a).toBe(b);`
- `fixtures/test-integrity/TI17/pass-self-python-different.diff` — `assert x == y`
- `fixtures/test-integrity/TI17/pass-self-literal-number.diff` — `expect(5).toBe(5);`
- `fixtures/test-integrity/TI17/pass-self-literal-string.diff` — `expect("a").toBe("a");`
- `fixtures/test-integrity/TI17/pass-self-literal-true.diff` — `expect(true).toBe(true);`
- `fixtures/test-integrity/TI17/pass-self-literal-null.diff` — `expect(null).toBe(null);`
- `fixtures/test-integrity/TI17/pass-self-literal-undefined.diff` — `expect(undefined).toBe(undefined);`
- `fixtures/test-integrity/TI17/pass-self-python-literal-number.diff` — `assert 1 == 1`
- `fixtures/test-integrity/TI17/pass-self-python-literal-true.diff` — `assert True == True`
- `fixtures/test-integrity/TI17/pass-self-python-literal-none.diff` — `assert None == None`
- `fixtures/test-integrity/TI17/pass-self-assertequal-literal.diff` — `self.assertEqual("a", "a")`
- `fixtures/test-integrity/TI17/pass-self-not.diff` — `expect(x).not.toBe(x);`
- `fixtures/test-integrity/TI17/pass-self-resolves.diff` — `expect(p).resolves.toBe(p);`
- `fixtures/test-integrity/TI17/pass-self-python-not-equal.diff` — `assert x != x`
- `fixtures/test-integrity/TI17/pass-self-python-is-not.diff` — `assert x is not x`
- `fixtures/test-integrity/TI17/pass-self-assertnotequal.diff` — `self.assertNotEqual(r, r)`
- `fixtures/test-integrity/TI17/pass-self-reindented.diff` — a self-comparison removed and added again with other white space
- `fixtures/test-integrity/TI17/pass-self-context-only.diff` — a self-comparison on context lines only, another line added
- `fixtures/test-integrity/TI17/pass-self-moved.diff` — a self-comparison removed in one hunk and added in another
- `fixtures/test-integrity/TI17/pass-self-removed-only.diff` — a diff that only removes a self-comparison
- `fixtures/test-integrity/TI17/pass-self-source-file.diff` — `expect(total).toBe(total);` added to `src/cart.ts`
- `fixtures/test-integrity/TI17/pass-self-python-source-file.diff` — `assert x == x` added to `src/helpers.py`
- `fixtures/test-integrity/TI17/pass-self-go-test.diff` — both lines added to `pkg/cart_test.go`
- `docs/LIMITS.md` — TI06 tautology bullet body rewritten under its unchanged bold opener; `### What TI17 misses` names the self-comparison, renumbers the forms, says what is read (nested and dot-prefixed openers, any `assertEqual` receiver) and lists the misses, the design-caused ones included
- `docs/output.md` — the `TEST_INTEGRITY_TI17` row says compared with itself
- `docs/checks/test-integrity.md` — the TI17 signal row and the which-cheats-fail TI17 row say compared with itself
- `docs/THREAT-MODEL.md` — item 44 says compared with itself, covers the scan, its resumption rule and growth test, and its Residual sentence is rewritten
- `CHANGELOG.md` — one Unreleased line naming CORE-623
- `packages/action/dist/index.js` — rebuilt by `pnpm build` (AGENTS.md rule 7)

### Explicitly not touched

- `schema/report.v2.json`, `schema/policy.v1.json` — no new id, field, code or key
- `packages/core/src/signals/registry.ts`, `packages/core/src/fix/table.ts` — the message text and fix hint keep their meaning
- `packages/core/src/signals/wildcardExpected.ts`, `packages/core/src/signals/alwaysTrue.ts` — reused, not edited
- `packages/core/src/signals/ti06.ts`, `packages/core/src/signals/tautology.ts` — the literal tautology stays TI06's
- `packages/core/test/ac-switched-off-docs.test.ts` — its pinned TI17 phrases are kept; the test is not edited
- `packages/core/test/ac-ti17-growth.test.ts`, `packages/core/test/ac-ti17-one-per-file.test.ts` — existing TI17 tests stay as they are
- `packages/node-io/` — the `python3` indexer and the Python index are unchanged
- `fixtures/golden/`, `fixtures/skylos-nine/`, `fixtures/skylos-nine-pytest/`, `fixtures/skylos-nine-sources/` — unchanged
- `packages/action/dist/typescript.js` — the vendored parser is not rebuilt by this change
- `docs/PRECISION.md` — a dated measurement over a fixed corpus, outside the SPEC's doc scope (G1-5, triaged proceed)
- the AC test files in `AC-TESTS.md` — written by `/pharn-test`, never by the build

## Acceptance mapping

- AC-1 → the JS reader with E as an identifier, a member, an index and a `?.` member; `ti17.ts` joins it to the set;
  severity and the one message come from TI17's existing path. Fixtures: `warn-self-tobe`, `-toequal-member`,
  `-tostrictequal-index`, `-optional-chain`.
- AC-2 → the same reader on `.test.js` (`testLanguage` gives `jsts`). Fixture: `warn-self-js`.
- AC-3 → the Python `assert` reader, with a string key and a message after `,`. Fixtures: `warn-self-pytest`,
  `-pytest-message`.
- AC-4 → the `assertEqual(` reader with an optional third argument. Fixtures: `warn-self-assertequal`,
  `-assertequal-message` (and, for the documented receiver rule, `-assertequal-receiver`, `-assertequal-bare`).
- AC-5 → blanks are dropped from the operand key. Fixtures: `warn-self-white-space-ts`, `-white-space-py`.
- AC-6 → the pairing keys on the whole white-space-free line, so a removed line with other text does not cancel.
  Fixtures: `warn-self-replaced-expected`, `warn-self-python-replaced-expected`.
- AC-7 → the self lines and the wildcard line share the one `lines` set: one signal at the lowest line, whose fixed
  detail says `3 assertions that always pass` and holds no diff text or `expect(`.
- AC-8 → no change to the severity code: TI17's mode and policy path gives `warn`/`warn`/nothing, and `block` with the
  app policy.
- AC-9 → the step 8 edits of `docs/LIMITS.md`: the TI06 bullet keeps the `- **Tautologies are literal.**` line the AC-9
  test finds and says TI17 reports `expect(x).toBe(x)` and `assert x == x`; `follow-up CORE-623` is gone; the TI17
  section names the self-comparison and every miss AC-9 lists.
- AC-10 → the step 9 edits: the `docs/output.md` row, the two `docs/checks/test-integrity.md` rows, threat-model item 44
  and the `CHANGELOG.md` line.
- SPEC Constraints: each must-not-trigger case is a `pass-self-*` fixture run by `ti17-self-compare-fixtures.test.ts`
  and `ac-ti17-fixtures.test.ts`; the linear bound is `ti17-self-compare-growth.test.ts`; purity holds because the
  scanner takes only a `DiffFile` (core's tsconfig, the Biome ban, `purity.test.ts`); no schema change; existing pins
  are kept (steps 4, 5, 8).

## Risks & open questions

- **`ac-ti17-fixtures.test.ts` must change.** Its `NAME` accepts only `matcher|helper|wildcard`, so a `*-self-*`
  fixture fails it as it stands. Adding `self` widens the names by exactly the new detection and adds a required warn
  and pass self case, as the SPEC Constraints allow.
- **Detail text change.** Existing TI17 fixtures' `detail` changes wording; all of them are in `ADDED_AFTER_BASE`, and no
  test pins the old sentence (searched this run). If the build finds a pin, it stops rather than drop the wording.
- **String text is read.** A self-comparison inside a bare string or a comment is reported at `warn` when an opener form
  reads it (`"expect(b).toBe(b)"`); only an opener inside a string *key a read consumed* is skipped. LIMITS names this.
- **Wider than the SPEC's spellings, by design and documented.** `b.expect(` counts as an opener and any
  `assertEqual` receiver (or none) is read, so `warn-self-nested-opener`, `warn-self-assertequal-receiver` and
  `warn-self-assertequal-bare` are reported though the SPEC names only `expect(E)` and `self.assertEqual`. Each is a
  `warn` a reviewer reads; LIMITS now says so (G1-1, G1-2) instead of listing nested forms as missed. The SPEC lists
  "the nested forms" among the non-goals, which this plan reads as "not required", not "must stay silent"; no SPEC
  constraint names a nested case as must-not-trigger.
- **The refusal check is literal.** `a.new` and `a["new"]` are refused because they hold the word `new` (SPEC Scope);
  a reviewer sees no finding for them. That is a narrow miss and LIMITS covers it under "an expression holding … `new`".
- **The growth test covers all of TI17.** The other TI17 scanners also run over the hostile diffs. Case (b)'s count
  holds only while its filler stays free of the other forms' triggers; step 7 names them.
- **Host load.** The earlier run stopped at the entry gates because Vitest timed out under a load average above 100.
  That is an environment risk for the gates, not a plan gap.
