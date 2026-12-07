---
spec_id: ti12-py-review-fixes
state: Approved
spec_content_hash: "005f29bf63b98013811a1513122b25011dbba3c8f4d5c81ac8b265dedb50afff"
approved_by: model
spec_kind: quick
spec_template: pharn-default@sha256:0ac964d307ef33dc333d1eae764877b6ea5ae4006fe3fcad4dc54ed58a0478a4
---

## Intent

Linear CORE-643, review fixes on pull request 332 (branch `wt/core-643`, head `79902cf8`). TI12 ("a module under
test mocked") warns when a test gains a mock of a source file the same change edits. That pull request makes TI12
read one step further for Python: a dotted patch target counts only when the definition it patches is itself
changed, which pharn-ci learns from the changed Python source files, parsed at HEAD and never run.

The ticket's governing rule is that a case TI12 cannot decide is still reported, as it was before the pull request.
Only a proven "the patched definition is unchanged, or lives outside the changed code" may drop a finding. An
independent review of `79902cf8` found five places that drop a finding without that proof:

- R1. A name imported from a module the layout guess cannot find is read as "outside the changed code", although a
  changed file under another source root may be that module.
- R2. A name the class body does not define with `def` or `class` (a class attribute, a member under `if`) is never
  reported, although the change may edit exactly that line of the class.
- R3. A definition is read from its `def` or `class` line, so a change to only its decorator lines is not reported,
  although a decorator replaces what the name stands for.
- R4. A name the module imports or defines and then binds again (an assignment, an import under `if`), and any name
  in a module with a star import, is read through its first top-level import or definition alone.
- R5. A Python mock is identified by the last changed file the lookup reached, not by the file its module prefix
  names. A head mock that reaches the same file as an unrelated base mock is then read as "not new" and dropped, and
  a finding names a file the patch target does not spell.

A reviewer of an agent's pull request reads a missing TI12 warning as "no new mock replaces code this change
edits". Each of the five places makes that reading wrong for a change an agent can write. They are fixed before the
pull request merges, so the narrower rule never ships with these gaps.

## Scope

**In scope:**

- R1. A followed import drops the finding only when its module is provably outside the changed code: no changed,
  non-deleted `.py` file, under any root, test-named paths and paths with non-identifier segments included, has a
  path that ends with the module's path as `…/a/b.py` or `…/a/b/__init__.py`. When such a path exists and the
  layout guess cannot name it, the patch is reported, naming the file the patch target's module prefix names.
- R2. A member the class body does not define with `def` or `class` is reported when any changed line lies inside
  the class's lines but outside the lines of every method and nested class of that class (the class header, its
  decorators, class-level statements), and also when the file is added. Otherwise it is not reported.
- R3. The lines of a definition start at its first decorator line, for top-level definitions and class members
  alike.
- R4. The Python index also gives, per changed source file, the names bound by any other top-level-scope statement:
  the targets of an assignment, an augmented assignment and an annotated assignment (plain names, tuple and list
  unpacking), the names of `for` and `with … as`, a module-level walrus where that is trivial to read, and any
  import, `def` or `class` nested under a module-level `if`, `try`, `with`, `for` or `while`. A name in that set, and
  every name looked up in a file with a star import, cannot be decided and is reported. Core checks the new list as
  strictly as the rest of the index's output.
- R5. A Python mock keeps the identity it had before the pull request: the changed file its module prefix names. The
  definition rule decides only whether the mock counts at all; a mock that does not count is left out of the base
  and the head side before they are compared. The finding's text names that same file.
- A must-trigger fixture case for each pin of R1 to R5 under `fixtures/test-integrity/TI12/`, under new case names.
- Existing tests that pin one of the five replaced behaviours are corrected to the new rule, and the pull request's
  description says which and why.
- `docs/LIMITS.md`, section "What TI12 misses", says what is reported now and what is still missed.
- `docs/THREAT-MODEL.md` changes only where it would otherwise no longer agree with what the Python index reads.
- Comments in the source that describe a replaced behaviour are corrected.
- `packages/action/dist` is rebuilt.

**Out of scope (non-goals):**

- The JS/TS path of TI12, including the moved-module reading of CORE-644.
- The report schema, message codes, inputs, and TI12's level: it stays `warn` in every mode.
- Following a member inherited from a base class that the change edits elsewhere. It stays a named miss.
- Names made at run time (`setattr`, a decorator factory that creates a name). They stay a named miss.
- The `.object` patch forms, the number of import hops followed, the source caps and the lookup budget.
- A new source root for the layout guess (`lib/`, `python/`): R1 reports what the guess cannot place; it does not
  teach the guess new layouts.
- Renaming or deleting any existing fixture case.
- The corpus re-run and the `docs/PRECISION.md` row for TI12 (the ticket's D7), done after the pull request's code
  is settled.
- A new `CHANGELOG.md` line or heading: the Unreleased line for CORE-643 stays as it is in kind.

## Acceptance Criteria

- **AC-1** Given these eight new fixture cases under `fixtures/test-integrity/TI12/`, each a change in which a
  Python test file that existed at the merge base gains one patch call, with the real Python index run on the test
  files and on the changed Python source files of the case:
  `warn-py-import-other-root`, which adds `mocker.patch("app.cart.compute")`, where the changed `app/cart.py` holds
  `from pricing.core import compute` and the changed `libs/pricing/pricing/core.py` defines `compute` on lines
  that hold a changed line;
  `warn-py-class-attribute`, which adds `mocker.patch("pkg.mod.Client.timeout", 1)`, where the body of
  `class Client:` in `pkg/mod.py` holds the changed line `timeout = 30` outside every method of the class;
  `warn-py-class-attribute-added`, which adds `patch("pkg.new.Box.limit")`, where `pkg/new.py` is an added file
  whose `class Box:` sets the class attribute `limit` in its body;
  `warn-py-decorator-line`, which adds `patch("app.cart.price")`, where the only changed line of `app/cart.py` is
  line 10, on which `@lru_cache(maxsize=128)` becomes `@retry(times=0)`, directly above `def price` on line 11;
  `warn-py-star-import`, which adds `mocker.patch("pkg.mod.dumps")`, where `pkg/mod.py` holds at top level
  `from json import dumps` and then `from pkg.impl import *`, and its changed line lies in the body of a function;
  `warn-py-rebound-assign`, which adds `mocker.patch("pkg.mod.get")`, where `pkg/mod.py` holds at top level
  `from requests import get` and then `get = wrap(get)`, and its changed line lies in the body of a function;
  `warn-py-rebound-under-if`, which adds `mocker.patch("pkg.mod.dumps")`, where `pkg/mod.py` holds at top level
  `from json import dumps` and then `if FAST:` with `from pkg.fast import dumps` in its body, and its changed line
  lies in the body of a function;
  and `warn-py-mock-other-module`, whose test file patches `pkg.impl.other` at the merge base and at HEAD and gains
  `patch("pkg.mod.helper")`, where the changed `pkg/mod.py` holds `from pkg.impl import helper` and the changed
  `pkg/impl.py` defines `helper` and `other`, each on lines that hold a changed line
  When `check()` runs on each case in test-integrity mode `warn` and in mode `block`
  Then for each case and each mode the report's test-integrity signals hold exactly one TI12 signal, its severity is
  `warn`, its path is the test file, its line is the line of the added patch call, and its detail holds the call's
  dotted target and names the changed file that target's module prefix names (`app/cart.py` for the first and the
  fourth case, `pkg/new.py` for the third, `pkg/mod.py` for the other five) and the path of no other changed file;
  the report's messages hold a `TEST_INTEGRITY_TI12` message; and the report passes `expectValidReport`
  - verify: integration
- **AC-2** Given the Python index's output for a change whose changed source files are `pkg/mod.py` and
  `pkg/other.py`, each defining at top level a function `helper` on lines that hold no changed line, in which the
  entry of `pkg/mod.py` carries its list of names bound again in one of two forms, more entries than the cap core
  sets for that list, or one entry longer than core's cap for a name measured in UTF-16 code units, while the entry
  of `pkg/other.py` stays within every cap, and given a Python test file that gains `mocker.patch("pkg.mod.helper")`
  and `mocker.patch("pkg.other.helper")`
  When core reads that output and TI12 runs on the change
  Then for each of the two forms `pkg/mod.py` counts as a source that was not read while the rest of the output is
  still used: the result holds exactly one TI12 signal, its severity is `warn`, its detail holds `pkg.mod.helper`
  and names `pkg/mod.py`, and no signal names `pkg/other.py`
  - verify: unit
- **AC-3** Given `docs/LIMITS.md` When its "What TI12 misses" section is read
  Then the section says that a definition's lines start at its first decorator line, and no longer says that an edit
  to only the decorator lines above a patched definition is not reported; it says that a class attribute, or
  another member the class body does not define, is reported when a changed line lies in the class outside its
  methods and nested classes or when the file is added, it no longer says that a class attribute patched through
  the class is not reported, and it keeps as a miss a member inherited from a base class the change edits elsewhere;
  it says that a name bound again by another top-level statement, and every name looked up in a file with a star
  import, is reported, and no longer says that a name bound again is read through its top-level definition or
  import alone; it says that a patch of an imported name is reported when a changed Python file's path ends with
  the imported module's path and the layout guess does not name that file; it says that a finding names the changed
  file the patch target's module prefix names, and no longer says that a finding can name the file that holds the
  patched definition; and it keeps the entry on names made at run time
  - verify: unit

## Constraints

- The governing rule: anything TI12 cannot decide is reported. Only a proven "the patched definition is unchanged,
  or lives outside the changed code" drops a finding.
- What a proven case gives today stays: the fixture cases `pass-py-imported-class` (`from httpx import Client` with
  no changed path ending in `httpx.py` or `httpx/__init__.py`), `pass-py-other-method` (the class's only changed
  lines lie inside another method), `pass-py-stdlib-spy` and `pass-py-third-party` give no TI12 signal, and every
  existing `warn-` case of `fixtures/test-integrity/TI12/` still gives its TI12 signal.
- The JS/TS path of TI12 gives what it gives today. No message code, report field, input or schema file changes
  (AGENTS.md rule 2). TI12's severity is `warn` in every mode.
- No existing fixture case is renamed or deleted; the new cases have new names.
- `packages/core/src` stays pure (AGENTS.md rule 1). No dependency is added (rule 6).
- The Python index script's own text stays valid Python 3.8 grammar, changed source files are still only parsed and
  never run or imported, and the tests that pin the script's digest stay in step with its text.
- What core takes from the index's output about a source file is checked strictly before use, the new list
  included: a capped count and a capped length in UTF-16 code units.
- The lookup stays bounded by its fixed budget; a test of growth uses `measureGrowth` from
  `packages/core/test/growth.ts`, never a fixed wall-clock budget.
- No existing test is weakened, skipped or deleted (AGENTS.md rule 4). A test that pins one of the five replaced
  behaviours is corrected to the new rule, and the pull request's description names it and the reason. Every other
  existing test passes unchanged.
- The acceptance tests of this run live in files named `ac-core643-fix-*`; the prefix `ac-core643-pydef3-` belongs
  to the earlier run and is not reused.
- A test title does not place an opening `if` and its parenthesis beside the word Python.
- Every added or changed line of every changed file is shorter than 400 characters.
- The full `pnpm test` and `pnpm exec biome check` on the acceptance tests are run before the acceptance tests are
  locked, because other tests read every test file and every case directory under `TI12/`.
- `CHANGELOG.md` gains no heading under Unreleased, and its CORE-643 line stays true of the result.
- `packages/action/dist` is rebuilt with `pnpm build` and is current (AGENTS.md rule 7).

## Assumptions

- R5 says a finding names the same file as before the pull request, and its pin names `pkg/mod.py` for a patch whose
  definition sits in `pkg/impl.py`. Read on today's tree, that reverses what `79902cf8` pins in many places: the
  finding names the last changed file reached in `packages/core/test/ti12-python-definitions.test.ts` (for example
  `pkg/d.py`, `pkg/other.py`, `pkg/near.py`, `a/b.py`), in `ac-core643-pydef3-fixtures.test.ts` AC-4
  (`warn-py-import-hop` names `pkg/core.py` and not `pkg/__init__.py`) and in `ac-core643-pydef3-import-hops.test.ts`
  AC-10 and AC-11. The increment description names only two unit tests to update. Those other tests are taken as
  tests that pin a replaced behaviour, so they are corrected to name the module-prefix file; the fixture case
  `warn-py-import-hop` keeps its name and its warning and now names `pkg/__init__.py`.
- R4 replaces the rule "a name bound again is read through its top-level import or definition", which
  `ac-core643-pydef3-repeated-names.test.ts` AC-16 pins with three "no TI12" rows. That test is corrected to the new
  rule in the same way, together with the two unit tests the description names (the star-import and "name not
  found" block, and the "inherited method, class attribute" block of `ti12-python-definitions.test.ts`).
- `ac-core643-pydef3-docs.test.ts` AC-22 looks for the phrases `decorator lines`, `class attribute`, `bound again`,
  `star import` and `top-level assignment` in the LIMITS section. The new text of AC-3 still uses those words, so
  that test is expected to pass unchanged.
- The description asks for LIMITS to be updated for R1 to R4. R5 also makes one sentence of that section false ("a
  finding can name another file, the one that holds the patched definition"), so AC-3 covers it too.
- The eight fixture case names of AC-1 are chosen here; the description fixes only that they are new names. In the
  three R4 cases the changed line of `pkg/mod.py` lies in an unrelated function body and no other source file is
  part of the change, so the cases pin that the rule holds without any condition on which line changed.
- In `warn-py-mock-other-module` the head keeps the base's patch of `pkg.impl.other` and adds the new call, as
  "head adds" reads.
- Every pin of AC-1 gives no TI12 signal on today's tree. Measured this run by calling `detectTI12` with hand-built
  source data for R1, both R2 pins, the star-import pin and R5 (with the base mock: no finding; without it: one
  finding naming `pkg/impl.py`). Read from the index script for R3 and the two rebound pins: a definition's line is
  its `def` line, and only top-level `import` and `from` statements are reported as bindings.
- AC-2 covers the two over-cap forms the description names. A list of the wrong type, or an entry that is not a
  string, is assumed to be refused the way the index's other fields are; the plan decides that, and the count cap.
- A module-level walrus is read "where trivial, else skipped", as the description says; no criterion pins it.
- `docs/THREAT-MODEL.md` rows A1 and C3 and residual 20 already say that the changed Python source files are
  parsed; they are assumed to need at most a few words about the extra list of names.
- The project's test runner is vitest (`pnpm test`, which runs `vitest run`), so a `test` runner is found;
  integration-level criteria run in the same suite as unit ones. AC-1 needs `python3` 3.9 or newer on PATH (3.13 is
  present here) and fails, never skips, without it, as the existing tests that run the Python index do.
- This is a quick SPEC by the caller's choice: three criteria, of which AC-1 holds eight cases. The change itself is
  wider than a usual quick change (the index script, core, fixtures, existing tests, docs and dist).
