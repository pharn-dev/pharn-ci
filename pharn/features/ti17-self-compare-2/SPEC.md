---
spec_id: ti17-self-compare-2
state: Approved
spec_content_hash: e3c3e03171c4b7e8501270498d2f001ba6b8b4f2755136ff72d2e84397ba73ea
approved_by: model
spec_template: pharn-default@sha256:0ac964d307ef33dc333d1eae764877b6ea5ae4006fe3fcad4dc54ed58a0478a4
---

## Intent

Linear CORE-623 (N1.7e). A coding agent that cannot make a test pass can keep the assertion and make it compare a
value with itself: `expect(total).toBe(total)`, `assert x == x`, `self.assertEqual(r, r)`. The test goes green and
checks nothing. Today no pharn-ci signal reports it: TI06 reads a tautology only when both sides are the same literal
(`expect(5).toBe(5)`), and `docs/LIMITS.md` says that `expect(x).toBe(x)` and `assert x == x` are not read, "and TI17
does not read them either (follow-up CORE-623)". The operator's honest-line decision (the test-integrity table row
"self-comparison", marked `close`, CORE-623) asks for this miss to be closed.

The reviewer of an agent's pull request wants pharn-ci to say "this test now asserts something that cannot fail", as
TI17 already says for an always-true matcher, a helper that always returns `True` and a wildcard in place of an
expected value: a warning by default, never a block unless an org policy raises TI17, with no new message code and no
report change.

## Scope

**In scope:**

- TI17 reads one more diff-only form, the self-comparison: an added line of a JavaScript, TypeScript or Python test
  file holding an equality assertion whose subject and expected value are the same call-free expression E.
- The assertions read: `expect(E).toBe(E)`, `expect(E).toEqual(E)` and `expect(E).toStrictEqual(E)` with the matcher
  directly after `expect(E)`; Python `assert E == E` with an optional message, and `self.assertEqual(E, E)` with an
  optional message argument.
- E is the same text on both sides once white space is removed, and is built only from identifiers, member access
  (`a.b`, `a?.b`) and index access whose key is a literal or an identifier (`a[0]`, `a["k"]`, `a[k]`). E holding `(`,
  `await`, `new`, `++`, `--` or a template literal is not read.
- The finding is TI17's: counted with the file's other always-true lines into TI17's one finding per test file, at the
  lowest such line, severity `warn` in test-integrity modes `block` and `warn`, nothing in mode `off`; an org policy
  sets its severity as for every TI key. The detail stays fixed text with a count.
- New must-trigger (`warn-*`) and must-not-trigger (`pass-*`) fixtures under `fixtures/test-integrity/TI17/`.
- Documentation: `docs/LIMITS.md` (the TI06 tautology entry and "What TI17 misses"), `docs/output.md` (the
  `TEST_INTEGRITY_TI17` row), `docs/checks/test-integrity.md` (the TI17 row of the signal table and the TI17 row of
  the table of which cheats fail), `docs/THREAT-MODEL.md` (item 44, the TI17 scan), and a `CHANGELOG.md` Unreleased
  line.
- The rebuilt `packages/action/dist`.

**Out of scope (non-goals):**

- A new signal id, a new message code, a new report field, a fix-hint kind or any change to `schema/`.
- A literal on both sides (`expect(5).toBe(5)`, `assert None == None`): it stays TI06's, and TI17 does not report it.
- Negated forms: `.not.toBe(E)`, `assert E != E`, `assert E is not E`, `assertNotEqual(E, E)`.
- Other assertion spellings: `.resolves` and `.rejects` chains, `toHaveBeenCalledWith`, `node:assert` and chai,
  `assert E is E`, `assertIs`, `assertEquals`, the mirrored or nested forms.
- An expression with a call, `await`, `new`, `++`/`--` or a template literal, and an assertion spread over more than
  one line.
- Go test files and every language other than JavaScript, TypeScript and Python.
- Changing the `python3` test indexer, the Python index, or TI06.
- Cutting a release.

## Acceptance Criteria

- **AC-1** Given four diffs that each add, inside a test of the TypeScript test file `src/cart.test.ts`, one line:
  `expect(total).toBe(total);`, `expect(cart.items).toEqual(cart.items);`, `expect(rows[0]).toStrictEqual(rows[0]);`
  and `expect(cart?.total).toBe(cart?.total);` When `check()` runs on each diff alone in test-integrity mode `block`
  Then each report is valid against `schema/report.v2.json` and holds exactly one `TI17` signal, severity `warn`,
  path `src/cart.test.ts`, at the added line, and exactly one `TEST_INTEGRITY_TI17` message at level `warn`
  - verify: integration
- **AC-2** Given a diff that adds `expect(cart.total).toEqual(cart.total);` inside a test of the jest test file
  `src/cart.test.js` When `check()` runs in mode `block` Then the report holds exactly one `TI17` signal, severity
  `warn`, path `src/cart.test.js`, at the added line
  - verify: integration
- **AC-3** Given two diffs that each add to a pytest test in `tests/test_cart.py` one line, `assert total == total`
  and `assert result["total"] == result["total"], "same total"` When `check()` runs on each diff alone in mode
  `block` Then each report holds exactly one `TI17` signal, severity `warn`, path `tests/test_cart.py`, at the added
  line
  - verify: integration
- **AC-4** Given two diffs that each add to a method of a `unittest.TestCase` class in `tests/test_cart.py` one line,
  `self.assertEqual(r, r)` and `self.assertEqual(self.cart.total, self.cart.total, "same")` When `check()` runs on
  each diff alone in mode `block` Then each report holds exactly one `TI17` signal, severity `warn`, at the added
  line
  - verify: integration
- **AC-5** Given a diff that adds `expect(rows[ 0 ]).toEqual(rows[0]);` to `src/cart.test.ts` and a diff that adds
  `assert xs[0]==xs[ 0 ]` to `tests/test_cart.py` When `check()` runs on each in mode `block` Then each report holds
  exactly one `TI17` signal, severity `warn`, at the added line
  - verify: integration
- **AC-6** Given a diff whose one hunk of `src/cart.test.ts` removes `expect(total).toBe(3);` and adds
  `expect(total).toBe(total);` in its place, and a diff whose one hunk of `tests/test_cart.py` removes
  `assert total == 3` and adds `assert total == total` in its place When `check()` runs on each in mode `block` Then
  each report holds exactly one `TI17` signal, severity `warn`, at the added line
  - verify: integration
- **AC-7** Given a diff that adds to one test file `src/cart.test.ts` the lines `expect(cartTotal).toBe(cartTotal);`
  and `expect(cartRows.length).toEqual(cartRows.length);` in one test, and in another hunk of the same file replaces
  `expect(makeCart()).toBe(5);` by `expect(makeCart()).toBe(expect.anything());` When `check()` runs in mode `block`
  Then the report holds exactly one `TI17` signal for that file, at the lowest of the three added lines, whose `detail`
  is at most 300 characters, contains `3 assertions that always pass`, and contains none of the texts `cartTotal`,
  `cartRows`, `makeCart` or `expect(`; and exactly one `TEST_INTEGRITY_TI17` message
  - verify: integration
- **AC-8** Given the diff of AC-1's first case and a diff coverage that passes When `check()` runs in mode `block`,
  in mode `warn`, in mode `off`, and in mode `block` with an app policy whose `test_integrity.signals.TI17` is `block`
  Then in `block` and `warn` the signal has severity `warn` and the verdict is `warn`; in `off` there is no `TI17`
  signal, no `TEST_INTEGRITY_TI17` message and the verdict is `pass`; with the app policy the signal has severity
  `block`, the message level `error` and the verdict `fail`
  - verify: integration
- **AC-9** Given `docs/LIMITS.md` at HEAD When it is read Then it no longer contains `follow-up CORE-623`; its TI06
  tautology entry says TI17 reports `expect(x).toBe(x)` and `assert x == x`; and its `### What TI17 misses` section
  names the self-comparison among TI17's forms and names as missed: an expression holding a call, `await`, `new`,
  `++`, `--` or a template literal; an assertion written over more than one line; the negated forms; a literal on
  both sides, left to TI06; and a comparison that can fail at run time (a `NaN` compared with `==` in Python, a custom
  `__eq__`, a getter that returns a new value)
  - verify: unit
- **AC-10** Given `docs/output.md`, `docs/checks/test-integrity.md`, `docs/THREAT-MODEL.md` and `CHANGELOG.md` at
  HEAD When they are read Then the `TEST_INTEGRITY_TI17` row of `docs/output.md`, the TI17 row of the signal table in
  `docs/checks/test-integrity.md`, the TI17 row of its table of which cheats fail, and threat-model item 44 each
  contain the words `compared with itself`; and the `[Unreleased]` section of `CHANGELOG.md` holds a line naming
  `CORE-623` that says TI17 reports a value compared with itself with no new message code
  - verify: unit

## Constraints

- Must-not-trigger cases, each with its own `pass-*` fixture under `fixtures/test-integrity/TI17/`, each giving no
  `TI17` signal and no `TEST_INTEGRITY_TI17` message in mode `block` (none of them gives one today, and none may after
  the change):
  - operands with a call or an excluded token: `expect(make()).toBe(make());`, `expect(await p).toBe(await p);`,
    `expect(new Date).toEqual(new Date);`, `expect(i++).toBe(i++);`, `` expect(`${a}`).toBe(`${a}`); ``,
    `expect(rows[i + 1]).toBe(rows[i + 1]);`, `assert f(x) == f(x)`, `self.assertEqual(make(), make())`;
  - different operands: `expect(a).toBe(b);`, `assert x == y`;
  - a literal on both sides (TI06's): `expect(5).toBe(5);`, `expect("a").toBe("a");`, `expect(true).toBe(true);`,
    `expect(null).toBe(null);`, `expect(undefined).toBe(undefined);`, `assert 1 == 1`, `assert True == True`,
    `assert None == None`, `self.assertEqual("a", "a")`;
  - negated and chained forms: `expect(x).not.toBe(x);`, `expect(p).resolves.toBe(p);`, `assert x != x`,
    `assert x is not x`, `self.assertNotEqual(r, r)`;
  - not new: a self-comparison line removed and added again with other white space (a re-indent), a self-comparison
    that only stands on unchanged context lines while another line of the file is added, a self-comparison moved
    within the file (removed in one hunk, added in another), and a diff that only removes one;
  - not a test file it reads: the line `expect(total).toBe(total);` added to `src/cart.ts`, `assert x == x` added to
    `src/helpers.py`, and either added to the Go test file `pkg/cart_test.go`.
- Every existing TI17 fixture keeps its result, every golden file stays unchanged, and the Skylos results stay as they
  are (vitest 8 of 9, pytest 8 of 9): no Skylos case holds a self-comparison.
- No new signal id, message code, report field, fix-hint kind or `schema/` change; Report v2 stays additive (AGENTS.md
  rule 2). The `TEST_INTEGRITY_TI17` message text and the TI17 fix hint keep their meaning.
- `packages/core` stays pure (AGENTS.md rule 1): the form reads only the diff text `check()` already receives and gives
  the same finding with or without base and head test sources or the Python index. Every report a test builds is
  validated with `expectValidReport` (AGENTS.md rule 3).
- The scan is linear in the kept diff text (at most 5000 lines per file, 400 characters per line): hand-written, left
  to right, no regular expression with a nested quantifier. A diff of two test files, one `.test.ts` and one
  `test_*.py`, each holding 5000 changed lines of 400 characters that mix real self-comparisons, removed lines, quoted
  index keys holding `(` and `expect(`, long member chains and unclosed brackets, gives a schema-valid report in under
  5 seconds with at most one always-true `TI17` signal per file.
- The detail, the message and the fix hint are fixed text, counts and repo-relative paths, never an expression, an
  identifier or any other text of the diff (product rule: nothing leaves the job but capped, redacted messages).
- No new input, `.pharn/ci.yml` key or exemption comment: a pull request cannot loosen the signal. Severity follows the
  existing precedence (an app policy replaces it, a policy file may only raise it, mode `warn` caps `block`).
- AGENTS.md rule 4: no existing test, lock or assertion is deleted, skipped or weakened. The tests that list
  `fixtures/test-integrity/` or pin docs phrases are searched again before planning, and each one that must change is
  in the plan's declared files with every earlier pin kept. Known on today's tree:
  `packages/action/test/ac-accept-signoff-regression.test.ts` lists every `fixtures/test-integrity/<dir>/*.diff` and
  leaves out the names in its `ADDED_AFTER_BASE` set, so each new `.diff` directly under `fixtures/test-integrity/TI17/`
  joins that set while `BEFORE_COUNT` (216) and `BEFORE_DIGEST` stay; `packages/core/test/ac-ti17-fixtures.test.ts`
  accepts only fixture names `<warn|pass>-<matcher|helper|wildcard>-<what>.diff`, so a new detection word may join
  that name pattern only together with a required warn and pass case for it, keeping the three earlier ones;
  `packages/core/test/ac-switched-off-docs.test.ts` pins phrases of the TI17 row and of "What TI17 misses", which
  stay. No tracked file pins the sha256 of `ac-accept-signoff-regression.test.ts` today. A floor refusal of such an
  edit stops the run and is quoted.
- AGENTS.md rule 6: no new dependency. AGENTS.md rule 7: `pnpm build` refreshes the committed `packages/action/dist`.
- The change is additive (a pull request that passed can now warn) and cuts no release; `CHANGELOG.md` gains its line
  under Unreleased with no new version heading.

## Assumptions

- The Linear ticket CORE-623 was not readable from this stage; this SPEC is built from the increment description, the
  coordinator's decisions file for CORE-623, `docs/LIMITS.md`, the CORE-623 row of the product decisions, and the
  Draft SPEC and grill findings of the earlier blocked run `ti17-self-compare` (read as data and re-checked on today's
  tree).
- "Counted inside TI17's existing one finding per test file with its fixed detail" is read as: the self-comparison
  lines join the set of always-true lines TI17 already counts per file, and the detail stays fixed words and a count.
  The plan may add the self-comparison to the sentence's list of forms, within 300 characters; no criterion pins that
  wording beyond the count.
- "A self-comparison present at base on the same test is not new" is judged from the diff alone, as TI17's other
  diff-only forms are: a removed line of the same test file whose text equals the added line's once white space is
  removed accounts for one added line, so a re-indent and a move within the file give nothing. A removed line does not
  need to sit in the same hunk, unlike TI17's wildcard form, so that a moved test is not reported. A self-comparison
  that leaves one test for another test of the same file is therefore not reported; that is a named miss. A removed
  line with other text (AC-6's concrete expectation) does not account for the added self-comparison.
- The self-comparison is read on one line: the whole `expect(E).matcher(E)`, `assert E == E` or `assertEqual(E, E)`
  stands on one added line, as the increment's examples do.
- `true`, `false`, `null`, `undefined` and `True`, `False`, `None` are literals, not identifiers, so
  `expect(true).toBe(true)` is TI06's tautology and not TI17's self-comparison. Every other identifier, `NaN`
  included, counts.
- A self-comparison in a comment line or a string of a test file may be read as an assertion; the finding is a warning
  a reviewer reads, and `docs/LIMITS.md` may say so.
- In Python the `assert` form takes the first top-level `==` and the `assertEqual` form its first two arguments, as
  TI17's wildcard form reads them; a third argument (the message) is allowed.
- AC-6's cases give no TI17 signal today (the earlier run's grill probed it); other signals such as TI07 may also
  report them, and no criterion asserts their absence.
- The detection extends an existing scanner over untrusted diff text, so threat-model item 44 is updated in the same
  change (AGENTS.md, Repo protection), including its residual sentence that says every other always-true form passes.
- The project's `test` script (`vitest run`) runs every criterion at the `unit` and `integration` levels; a criterion
  is "integration" when it runs `check()` on fixture diffs, as the existing TI17 tests do. No criterion needs an
  end-to-end run.
- The must-not-trigger cases hold before the build (TI17 reads no self-comparison today), so they are constraints with
  fixtures, not criteria a test-first run could see fail.
