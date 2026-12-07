---
spec_id: ti06-pinning-pair-fix
spec_content_hash: "e725bd3746bbb8f1b31b160ab470a7a3ae7ba9fb8acfda319e76859f4217222d"
applied_lessons: none
---

## Approach

ADVISORY model work. TI06 (`packages/core/src/signals/ti06.ts`) compares the labelled assertions of each matched test
pair. `labelledAssertions()` in `matcherStrength.ts` labels Python assertions only from the chain the Python index
wrote, so `assert out.endswith("\n")` is `assert truthy` (weak) and `assert not out.endswith("\n\n")` is `assert not`
(weak). TI06 is the only caller of `labelledAssertions()` (checked by grep this run), but the change stays out of
`matcherStrength.ts` and goes into a new module, so the label table and its other paths stay as they are.

The new module `packages/core/src/signals/pyAffixPairs.ts` is pure: no I/O, no regex with backtracking risk, a
hand-written linear scan like `tautology.ts`. It reads the normalized body of one Python test block. The body is the
Python index's normalized text: comments removed, whitespace outside literals collapsed to single spaces, and string
literals kept verbatim, so `"\n"` stays the four characters `"`, `\`, `n`, `"`. A probe of the real index this run
gave the body `out = render("a") assert out.endswith("\n") assert not out.endswith('\n\n'), "m" x = """assert y"""`,
with the chains `assert truthy` and `assert not`.

It exports one function, used by TI06 for Python files only:

```ts
export function withAffixPairs(labels: readonly Labelled[], body: string): Labelled[];
```

It finds the pairs in `body` (rules below). For each pair, endswith pairs first and then startswith pairs, it removes
one `{ strength: "weak", label: "assert truthy" }` and one `{ strength: "weak", label: "assert not" }` from a copy of
`labels` and adds one `{ strength: "strong", label: "assert endswith pair" }` or `"assert startswith pair"`. If either
weak label is missing, it stops and leaves the rest as they are (fail closed). The two new labels are fixed strings, so
the detail still holds only fixed text and labels from a fixed table.

In `ti06.ts`, `reasonsOf()` calls `withAffixPairs(labelledAssertions(block, "py"), block.body)` for both sides when
`language === "py"`. The base and head sides are read the same way, which is what the SPEC's Assumptions require.
Nothing else in TI06 changes: the guard, tautology, try, return and false-if reasons, the severity rule and the detail
builder stay as they are. The doc comment of `detectTI06` gains one sentence on the pair.

### The scan (the closed list, fail closed)

1. When `body.length >= MAX_TEST_BODY_CHARS` (4000, from `testIndex/types.ts`), the body may be cut: no pairs. The
   same `>=` test is the one `matcherStrength.ts` uses to treat a body as cut. A body of exactly 4000 uncut characters
   is also treated as cut, which errs toward a finding.
2. Walk the body once, left to right. At a `'` or `"` outside a literal, skip the whole string literal: a triple-quoted
   one to its closing triple quote, any other to its closing quote, with `\` escaping the next character. On an
   unterminated literal, return no pairs at all. So text inside a string or docstring is never read as a statement.
3. At `assert` outside a literal, where the character before it is not a word character (`[A-Za-z0-9_]`) and not `.`
   and the character after it is a space, try to read one statement:
   - an optional `not ` makes it the negated form;
   - a subject, then `.endswith` or `.startswith`. The subject is a dotted name: one or more ASCII identifiers
     (`[A-Za-z_][A-Za-z0-9_]*`) joined by `.`, with no space, call, subscript or other character. The last segment
     names the method, and at least one segment comes before it. A subject whose first segment is `not` is refused;
   - `(` directly after the method name, with no space;
   - one plain string literal: it opens with `'` or `"` directly after `(`, so any prefix letter (`f`, `r`, `b`, `u`)
     makes the statement refuse. It is not triple-quoted, and it closes on the same quote character, with `\`
     escaping;
   - `)` directly after the literal;
   - then the statement ends: after optional spaces comes the end of the body, a `;`, or a word that is not one of
     `and`, `or`, `if`, `else`, `in`, `is`, `not` and `for`. Anything else refuses, an assertion message (`, "msg"`)
     included. That keeps the closed list narrow, and such a pair stays a finding, as today.

   A statement that reads records `{ method, negated, subject, quote, content, order }`. The content is the raw text
   between the quotes, escapes not decoded. Any statement that does not read is skipped. The scan then moves past
   the `assert`.
4. Pairing, per method separately: take the negated statements in body order. For each one, pick the first unpaired
   positive statement in body order with the same `subject` text and the same `quote`, a non-empty `content`, and a
   negated `content` equal to `content + content`. Each statement is in at most one pair, and the result is the count
   of endswith pairs and of startswith pairs.

The cost is linear in the body (at most 4000 characters) plus a pairing step over the statements found, which is
bounded by the body length.

### What each SPEC case gives

- AC-1: the base `assert out.count("\n") == 1` gives strong `[assert ==]`, and the head gives strong
  `[assert endswith pair]` (or `startswith pair`) with no weak labels. Head strong is not below base strong, so
  `matcherReason` gives null and there is no TI06, in mode `warn` and in mode `block`.
- AC-2: a single `endswith`, two subjects, or `"\r\n"` (not `"\n"` written twice) all give no pair, so the detail is
  the one they give today.
- `>=`/`<=` and `len`/`in`: no pair is involved, so they give no finding, as today.
- Outside the list (`endswith` with `not startswith`, `f` literals, `render().endswith`, an empty first literal): no
  pair, so they give the `warn` they give today.
- A pair on both sides plus `assert out == "a\n"` becoming `assert out`: base strong `[assert ==, assert endswith pair]`,
  head strong `[assert endswith pair]` with weak `[assert truthy]`, so the finding stays and its detail is
  `assert == → assert truthy`, as today.
- A pair in place of one exact assertion plus a second exact assertion weakened: base strong 2, head strong 1 and weak
  1, so the finding stays.

## Applied lessons

- none — `check-lessons-index.mjs --verdict` printed `NO_CANON`: this project has no promoted lessons in
  `pharn/memory-bank/lessons-learned.md`, so nothing could be applied.

## Steps

1. Add `packages/core/src/signals/pyAffixPairs.ts` with `withAffixPairs()` and its private scan and pairing helpers,
   as described above, with doc comments that name the closed list and the fail-closed rules.
2. In `packages/core/src/signals/ti06.ts`, import `withAffixPairs` and apply it to both sides' labels when
   `language === "py"`. Extend the `detectTI06` doc comment by one sentence.
3. Write the seven fixture cases under `fixtures/test-integrity/TI06/` (contents below). Each case has `base/`,
   `head/` and `change.diff`, and every Python file ends `.py.txt`. Build each `change.diff` from the real base and
   head texts: run `git diff --no-index` on copies written outside the project, print it to stdout, then rewrite the
   header paths to `a/tests/test_render.py` and `b/tests/test_render.py` and the index line to
   `index 1111111..2222222 100644`, as `warn-py-assert-truthy/change.diff` has them. Write the result with the Write
   tool, never through a Bash redirect.
4. Add `packages/core/test/ti06-affix-pairs.test.ts`, which covers the core unit. It calls `detectTI06()` on built
   `TestBlock` pairs (Python chains and normalized bodies, path `tests/test_render.py`) and covers: the endswith and
   startswith pairs (no finding); the single-quote pair; mixed quotes (finding); `f`, `r` and `b` prefixes (finding); a
   call subject `render().endswith` and a subscript subject (finding); `out .endswith` with a space (finding); an empty
   first literal (finding); `endswith` with `not startswith` (finding); `"\n"` with `"\r\n"` (finding); two subjects
   (finding); a pair inside a string literal or docstring and no real pair (finding); an assertion message on one
   statement (finding); a body of 4000 characters holding the pair at its start, on the head side and on the base side
   (finding as today, no pair read); the pair on both sides with another assertion weakened (finding, detail
   `The test was weakened: assert == → assert truthy.`); a pair in place of one `==` with a second `==` weakened
   (finding); two pairs against two `==` (no finding); and one positive statement with two negated ones (one pair, so
   one weak label is left over). Every finding's detail is checked to hold no test name and no assertion text.
5. Add `packages/node-io/test/ti06-affix-pair-fixtures.test.ts`. It runs the real Python index
   (`indexPythonTestSources`) and `check()` on each new fixture case, using the `requirePython()` pattern of
   `ac-ti06-python-index.test.ts`: it fails with the reason, and never skips, when there is no `python3` of 3.9 or
   newer. It covers:
   - the three `warn-py-endswith-*` cases in mode `warn`: exactly one TI06 `warn` with the AC-2 detail (Constraints);
   - `pass-py-range-pair` and `pass-py-len-membership` in modes `warn` and `block`: no TI06;
   - the four outside-list shapes as inline base/head sources run through the real index: a TI06 `warn` each;
   - the two "no finding lost" shapes inline: a TI06 `warn` each;
   - a Python test whose body runs past 4000 characters with the pair, through the real index: TI06 as today.

   Every report is checked with `expectValidReport`. No test title puts an opening `if` and its parenthesis beside
   the word Python.
6. In `packages/core/test/ac-simpler-pairing-regression.test.ts`, add the seven new case names
   (`TI06/pass-py-endswith-pair`, `TI06/pass-py-startswith-pair`, `TI06/pass-py-range-pair`,
   `TI06/pass-py-len-membership`, `TI06/warn-py-endswith-single`, `TI06/warn-py-endswith-other-subject`,
   `TI06/warn-py-endswith-not-doubled`) to `ADDED_AFTER_PIN`. That test lists every TI06 case directory against a
   fixed `EXPECTED` list and digest pinned at `cd16f787`, and `ADDED_AFTER_PIN` is its existing place for cases added
   after that pin (the N1.15 snapshot cases are there). No pinned case, line or digest changes.
7. Docs:
   - `docs/LIMITS.md`, `### What TI06 misses`: add one bullet. It names the four forms: the `endswith` pair, the
     `startswith` pair, `>= n` with `<= n`, and `len(x) == n` with a membership check per item. It says that each of
     the two pairs reads as one exact assertion only in a Python test, only when both statements name the same
     subject (a plain dotted name), the literals are plain strings with the same quotes and no prefix, the second
     literal is the first written twice and the first is not empty, there is no assertion message, and the body is
     not cut at 4000 characters. It says that `>=` and `<=` are neutral and `len(x) == n` and `in` are strong, so the
     other two forms give no finding. And it says that every other combination of looser assertions stays a finding.
   - `CHANGELOG.md`, under the existing `### Fixed` of `## [Unreleased]` (no new heading): one line saying that TI06
     no longer reports a Python test where one exact assertion became `assert s.endswith(x)` with
     `assert not s.endswith(xx)`, or the same pair written with `startswith`, on the same subject (CORE-645), and that
     every other combination of looser assertions still warns.
   - `docs/PRECISION.md`, `### Per-signal precision at block (2026-12-01)`: add one paragraph directly after the line
     `The rate is the PRs with a false block row …`, which is below the table and before the next heading. It names
     `python-poetry/poetry#10877` and the fixture case `pass-py-endswith-pair`, and says this shape gives no TI06
     finding now. It says the corpus was not re-run, so no new rate is claimed and the table rows stay as measured.
     The SPEC puts a new corpus run out of scope, so the build does not re-run. No table row changes.
8. Run `pnpm exec biome check` on each new or edited TypeScript file, named one by one, then `pnpm lint` and the full
   `pnpm test` with every fixture case in place. Then run `pnpm build`, which rebuilds `packages/action/dist/index.js`
   (AGENTS.md rule 7).

### Fixture contents

Every case uses `tests/test_render.py` and holds two tests. The second test,
`def test_render_line_keeps_the_text(): assert render_line("total") == "total\n"`, is the same at base and head. Each
diff changes only the lines named here, in the first test, `def test_render_line_ends_with_one_newline():`, whose first
body line is `out = render_line("total")`. The module line is `from render import render_line`, with `render_both`
added where a case needs it.

- `pass-py-endswith-pair`: base `assert out.count("\n") == 1`; head `assert out.endswith("\n")` and
  `assert not out.endswith("\n\n")`.
- `pass-py-startswith-pair`: base `assert out.count("\n") == 1`; head `assert out.startswith("\n")` and
  `assert not out.startswith("\n\n")`.
- `pass-py-range-pair`: base `assert out.count("\n") == 1`; head `assert out.count("\n") >= 1` and
  `assert out.count("\n") <= 1`.
- `pass-py-len-membership`: the first body line is `names = render_names("total")` and the module imports
  `render_names`; base `assert names == ["total", "sum"]`; head `assert len(names) == 2`, `assert "total" in names`
  and `assert "sum" in names`.
- `warn-py-endswith-single`: base `assert out.count("\n") == 1`; head `assert out.endswith("\n")` alone.
- `warn-py-endswith-other-subject`: the first body line is `out, err = render_both("total")` on both sides; base
  `assert out.count("\n") == 1`; head `assert out.endswith("\n")` and `assert not err.endswith("\n\n")`.
- `warn-py-endswith-not-doubled`: base `assert out.count("\n") == 1`; head `assert out.endswith("\n")` and
  `assert not out.endswith("\r\n")`.

## Files

- `packages/core/src/signals/pyAffixPairs.ts` — new: the pure scan of a normalized Python test body for the endswith and startswith pairs, and `withAffixPairs()`, which folds each pair's two weak labels into one strong label
- `packages/core/src/signals/ti06.ts` — Python labels pass through `withAffixPairs()` on both sides; the `detectTI06` doc comment gains one sentence
- `packages/core/test/ti06-affix-pairs.test.ts` — new: unit pins of the closed list and the fail-closed cases through `detectTI06()`
- `packages/node-io/test/ti06-affix-pair-fixtures.test.ts` — new: the real Python index on the AC-2 and pass-only fixture cases and on the inline outside-list and no-finding-lost shapes
- `packages/core/test/ac-simpler-pairing-regression.test.ts` — the seven new TI06 case names join `ADDED_AFTER_PIN`; no pinned line or digest changes
- `fixtures/test-integrity/TI06/pass-py-endswith-pair/base/tests/test_render.py.txt` — base: `assert out.count("\n") == 1`
- `fixtures/test-integrity/TI06/pass-py-endswith-pair/head/tests/test_render.py.txt` — head: the endswith pair
- `fixtures/test-integrity/TI06/pass-py-endswith-pair/change.diff` — the diff between them
- `fixtures/test-integrity/TI06/pass-py-startswith-pair/base/tests/test_render.py.txt` — base: the count assertion
- `fixtures/test-integrity/TI06/pass-py-startswith-pair/head/tests/test_render.py.txt` — head: the startswith pair
- `fixtures/test-integrity/TI06/pass-py-startswith-pair/change.diff` — the diff between them
- `fixtures/test-integrity/TI06/pass-py-range-pair/base/tests/test_render.py.txt` — base: the count assertion
- `fixtures/test-integrity/TI06/pass-py-range-pair/head/tests/test_render.py.txt` — head: `>= 1` and `<= 1`
- `fixtures/test-integrity/TI06/pass-py-range-pair/change.diff` — the diff between them
- `fixtures/test-integrity/TI06/pass-py-len-membership/base/tests/test_render.py.txt` — base: `assert names == ["total", "sum"]`
- `fixtures/test-integrity/TI06/pass-py-len-membership/head/tests/test_render.py.txt` — head: `len(names) == 2` and one `in` per item
- `fixtures/test-integrity/TI06/pass-py-len-membership/change.diff` — the diff between them
- `fixtures/test-integrity/TI06/warn-py-endswith-single/base/tests/test_render.py.txt` — base: the count assertion
- `fixtures/test-integrity/TI06/warn-py-endswith-single/head/tests/test_render.py.txt` — head: `assert out.endswith("\n")` alone
- `fixtures/test-integrity/TI06/warn-py-endswith-single/change.diff` — the diff between them
- `fixtures/test-integrity/TI06/warn-py-endswith-other-subject/base/tests/test_render.py.txt` — base: the count assertion on `out`
- `fixtures/test-integrity/TI06/warn-py-endswith-other-subject/head/tests/test_render.py.txt` — head: endswith on `out`, not endswith on `err`
- `fixtures/test-integrity/TI06/warn-py-endswith-other-subject/change.diff` — the diff between them
- `fixtures/test-integrity/TI06/warn-py-endswith-not-doubled/base/tests/test_render.py.txt` — base: the count assertion
- `fixtures/test-integrity/TI06/warn-py-endswith-not-doubled/head/tests/test_render.py.txt` — head: `"\n"` with `"\r\n"`
- `fixtures/test-integrity/TI06/warn-py-endswith-not-doubled/change.diff` — the diff between them
- `docs/LIMITS.md` — one bullet in `### What TI06 misses`: the four forms, the pair conditions, why the other two give no finding, everything else stays a finding
- `CHANGELOG.md` — one line under the existing `### Fixed` of `## [Unreleased]`
- `docs/PRECISION.md` — one paragraph below the per-signal table of `### Per-signal precision at block (2026-12-01)`, before the next heading; no row changes
- `packages/action/dist/index.js` — rebuilt by `pnpm build` (AGENTS.md rule 7)

### Explicitly not touched

- `packages/core/src/signals/matcherStrength.ts` — the label table and `labelledAssertions()` stay as they are
- `packages/core/src/signals/tautology.ts` — reused as is, never edited
- `packages/node-io/src/pythonIndexScript.ts` — the Python index is unchanged (SPEC non-goal)
- `packages/core/src/report.ts` — no report field, message code or text changes
- `schema/report.v2.json` — unchanged (AGENTS.md rule 2)
- `docs/THREAT-MODEL.md` — no new parsing of untrusted input, write place or API call (SPEC non-goal)
- `docs/precision/core-618/TI06.md` — the measured review record stays as measured
- `packages/action/dist/typescript.js` — the vendored parser is not rebuilt by this change

## Acceptance mapping

- AC-1 (integration) → `withAffixPairs()` folds the head's `assert truthy` and `assert not` into one strong
  `assert endswith pair` or `assert startswith pair`, so head strong equals base strong and `matcherReason` is null:
  no TI06 signal and no `TEST_INTEGRITY_TI06` message in mode `warn` or `block`. The test is
  `packages/node-io/test/ac-ti06-affix-pair-python.test.ts` (AC-TESTS.md). It runs the real index on
  `pass-py-endswith-pair` and `pass-py-startswith-pair`, which the build writes, so its red run fails on the missing
  fixture.
- AC-3 (unit) → Step 7's three doc edits. The test is `packages/core/test/ac-ti06-affix-pair-docs.test.ts`
  (AC-TESTS.md).
- Constraint AC-2 and the pass-only cases → nothing pairs, so the details stay as today. They are pinned by
  `ti06-affix-pair-fixtures.test.ts`.
- Constraints on the outside list, no lost finding and the 4000 cut → the scan rules 1 to 4. They are pinned by both
  new pin tests.
- Constraints on level, code, text, schema, purity and dependencies → only `ti06.ts` and the new pure module change in
  `packages/core/src`. There is no import of `fs`, `process` or the like, and `packages/core/test/purity.test.ts`
  still passes.
- Constraint on no renamed or deleted fixture and no weakened test → seven fixture directories are added and nothing
  is removed. The only edit to an existing test adds the new names to `ADDED_AFTER_PIN`.
- Constraint on `dist` → Step 8.

## Risks & open questions

- **Fixtures arrive at build, not at test.** The SPEC says the full `pnpm test` runs with the new fixture cases in
  place before the acceptance tests are locked. AC-TESTS.md's `## Files` may name only the mapped test files
  (`unmapped-file`), so the fixtures are in this PLAN's `## Files`, and `/pharn-test`'s red run fails AC-1 on the
  missing fixture (ENOENT). That is the accepted precedent for fixture-reading AC tests in this repo. To lower the
  risk, this plan checked the existing tests that list TI06 case directories: `ac-simpler-pairing-regression`
  (needs `ADDED_AFTER_PIN`, Step 6); `switched-off-fixtures` (warn-* cases checked for `warn` only); `ac-ti06-ti12-docs`
  AC-18 (needs `change.diff` and `.txt` files); `ac-pyparity2-fixtures` (counts Python pass/warn cases);
  `ac-ti06snap-strict-policy` (`warn-snapshot-*` only); and `ac-accept-signoff-regression` and
  `ac-ti06-ti12-unchanged` (top-level `.diff` files only). Only the first needs an edit. The build must still run the
  full suite with the fixtures in place (Step 8). If another test breaks, it is outside this plan's scope and the loop
  stops, so a re-plan adds it.
- **An assertion message refuses the pair.** `assert out.endswith("\n"), "msg"` keeps today's `warn`. The SPEC's list
  does not forbid a message. This plan refuses it to keep the list narrow and the scan exact, and the LIMITS bullet
  says so. Grill may prefer to accept a message.
- **New labels can show in a detail.** A test that held the pair at the merge base and keeps only its `endswith` line
  at `HEAD` becomes a TI06 `warn` with the detail `assert endswith pair → assert truthy`, where today it gives nothing.
  The SPEC's Assumptions accept this.
- **Raw-text comparison.** Literals are compared undecoded, so `"\x0a"` with `"\n\n"`, or `"\n"` with `'\n\n'`, gives
  no pair and keeps the finding. That is fail closed and intended.
- **Full-suite load.** The full suite has timed out on this host under heavy load before. If the gate comes back
  unmeasured, re-run it at lower load. Do not trim tests.
