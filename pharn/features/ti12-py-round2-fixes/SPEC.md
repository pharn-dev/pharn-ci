---
spec_id: ti12-py-round2-fixes
state: Approved
spec_content_hash: "e0eb5a24d00b99f9348c9f9fbae71ae4c2a3cce34284ecb6f17a1c353e0da094"
approved_by: model
spec_kind: quick
spec_template: pharn-default@sha256:0ac964d307ef33dc333d1eae764877b6ea5ae4006fe3fcad4dc54ed58a0478a4
---

## Intent

Linear CORE-643, round 2, on top of pull request 333 (merged as `fd189fb2`). TI12 ("a module under test mocked")
warns when a test gains a mock of a source file the same change edits. For Python it reads one step further: a
dotted patch target counts only when the definition it patches is itself changed, which pharn-ci learns from the
changed Python source files, parsed at HEAD and never run.

The ticket's governing rule is unchanged: whatever TI12 cannot decide is reported. Only a proven "the patched
definition is unchanged, or lives outside the changed code" may drop a finding. An independent review of pull
request 333 found six places that still drop a finding without that proof:

- S1. A name imported from a package whose `__init__.py` the change leaves untouched is read as "outside the changed
  code", although the package directory holds a changed file that the untouched `__init__.py` may re-export from.
- S2. A member a class does not define in its own body is reported only when a line of that class changed, although
  the class may inherit the member from a base class, a metaclass or a class decorator that the change edits.
- S3. A class member is read through the first `def` or `class` of that name in the class body alone, although
  another statement of the class body (an assignment, a second definition under `if`) may bind the name again.
- S4. A module-level name is read through its top-level definition alone, although a function that declares the name
  `global` may bind it again, and a module-level assignment to an attribute chain (`Client.get = …`) may replace a
  class member.
- S5. Core accepts an index entry that does not carry the list of names bound again and reads it as "no such name",
  so an index that loses the list silently drops findings.
- S6. A name a package's own `__init__.py` imports as a submodule is read as "already tried and unchanged" before the
  lookup asks whether a changed file the module search does not index (a test-named module) is that submodule.

A reviewer of an agent's pull request reads a missing TI12 warning as "no new mock replaces code this change
edits". Each of the six places makes that reading wrong for a change an agent can write, so they are fixed before
the narrower Python rule is released.

## Scope

**In scope:**

- S1. A followed import whose module is a package directory that holds any changed, non-deleted `.py` path is
  reported, under any source root (the directory is matched by the end of its path, as files already are), even
  when the package's `__init__.py` is unchanged.
- S2. The Python index records, per class, whether the class has any base class, keyword argument (a metaclass) or
  class decorator, as a strict boolean (`hasBases`). A patched member that the class's own body does not define, in a
  class that has one, is reported. The rule "only other methods changed, so no report" applies only to a class
  with none.
- S3. The Python index records, per class, the names bound by any other statement of the class body (`rebound`):
  the targets of an assignment, an augmented assignment and an annotated assignment, `for` and `with` targets, and
  every `def`, `class` and import nested under a class-body `if`, `try`, `with`, `for` or `while`. A patched member
  in that set is reported.
- S4. Names declared `global` in any function, at any depth, join the module's `rebound` set. A module-level
  assignment whose target is an attribute chain (`A.b`, `A.b.c`) adds the dotted path to a module-level set
  (`reboundAttrs`), and a lookup that starts with such a path is reported.
- S5. The module's `rebound` list and every new field (`hasBases`, the per-class `rebound`, `reboundAttrs`) are
  required when core checks the index's output: a missing or malformed one makes the whole output `bad-output`, as
  the other required fields do.
- S6. The question "does a changed Python path end with this module's path" is asked before the "same file, already
  tried" answer is given, so a changed module the module search does not index is found.
- A must-trigger fixture case for each pin of S1 to S4 and S6 under `fixtures/test-integrity/TI12/`, under new case
  names, with Python files stored as `.txt`.
- Existing tests whose expected values must change under the six fixes are corrected to the new rule, and the pull
  request's description says which and why.
- `docs/LIMITS.md`, section "What TI12 misses": the entries on what is now reported (inherited members, class-body
  rebinding including `run = deco(run)`, a re-export through an unchanged package) no longer say it is missed; the
  section keeps as a miss only names made at run time and anything still truly unseen.
- `docs/THREAT-MODEL.md` changes only where it names the fields of the index's output and would otherwise no longer
  agree with them.
- Comments in the source that describe a replaced behaviour are corrected.
- `packages/action/dist` is rebuilt.

**Out of scope (non-goals):**

- The JS/TS path of TI12.
- The report schema, message codes, inputs, and TI12's level: it stays `warn` in every mode.
- Names made at run time (`setattr`, `exec`, a decorator factory that swaps the object at import). They stay a named
  miss.
- Reading a base class, a metaclass or a class decorator to prove an inherited member unchanged: S2 reports what it
  cannot decide; it does not follow the inheritance.
- The `.object` patch forms, the number of import hops followed, the source caps and the lookup budget.
- A new source root for the layout guess.
- Renaming or deleting any existing fixture case.
- The corpus re-run (the ticket's D7), `docs/precision/core-643/` and the `docs/PRECISION.md` section: they are done
  once after this run's code is settled, on the same pull request.
- A new `CHANGELOG.md` line or heading: the Unreleased line for CORE-643 stays as it is in kind.

## Acceptance Criteria

- **AC-1** Given these three new fixture cases under `fixtures/test-integrity/TI12/`, each a change in which a
  Python test file that existed at the merge base gains one patch call, with the real Python index run on the test
  files and on the changed Python source files of the case:
  `warn-py-inherited-member`, which adds `patch("pkg.mod.Child.go")`, where `pkg/mod.py` holds `class Base:` whose
  method `go` holds the only changed line of the file, and `class Child(Base):` whose body does not define `go` and
  holds no changed line;
  `warn-py-class-rebound-assign`, which adds `patch("pkg.mod.Client.get")`, where the body of `class Client:` in
  `pkg/mod.py` holds `def get` on lines that hold no changed line and, after it, the statement `get = retry(get)`,
  which is the only changed line of the file;
  and `warn-py-class-rebound-under-if`, which adds `patch("pkg.mod.Client.get")`, where the body of `class Client:`
  in `pkg/mod.py` holds `def get` on lines that hold no changed line and, after it, an `if` statement whose body
  holds a second `def get`, inside which the only changed line of the file lies
  When `check()` runs on each case in test-integrity mode `warn` and in mode `block`
  Then for each case and each mode the report's test-integrity signals hold exactly one TI12 signal, its severity is
  `warn`, its path is the test file, its line is the line of the added patch call, and its detail holds the call's
  dotted target and names `pkg/mod.py`; the report's messages hold a `TEST_INTEGRITY_TI12` message; and the report
  passes `expectValidReport`
  - verify: integration
- **AC-2** Given these two new fixture cases under `fixtures/test-integrity/TI12/`, each a change in which a Python
  test file that existed at the merge base gains one patch call, with the real Python index run on the test files
  and on the changed Python source files of the case:
  `warn-py-reexport-unchanged-package`, which adds `mocker.patch("app.cart.helper")`, where the change leaves
  `app/__init__.py` untouched (it holds `from .impl import helper`), the changed `app/impl.py` defines `helper` on
  lines that hold a changed line, and the changed `app/cart.py` holds `from app import helper` at top level;
  and `warn-py-self-import-test-named`, which adds `patch("mylib.test_helpers.make")`, where the changed
  `mylib/__init__.py` holds `from . import test_helpers` at top level and the changed `mylib/test_helpers.py`
  defines `make` on lines that hold a changed line
  When `check()` runs on each case in test-integrity mode `warn` and in mode `block`
  Then for each case and each mode the report's test-integrity signals hold exactly one TI12 signal, its severity is
  `warn`, its path is the test file that gained the patch call, its line is the line of the added patch call, and
  its detail holds the call's dotted target and names the changed file that target's module prefix names
  (`app/cart.py` for the first case, `mylib/__init__.py` for the second) and the path of no other changed file; the
  report's messages hold a `TEST_INTEGRITY_TI12` message; and the report passes `expectValidReport`
  - verify: integration
- **AC-3** Given these two new fixture cases under `fixtures/test-integrity/TI12/`, each a change in which a Python
  test file that existed at the merge base gains one patch call, with the real Python index run on the test files
  and on the changed Python source files of the case:
  `warn-py-global-rebound`, which adds `patch("pkg.mod.price")`, where `pkg/mod.py` defines `price` at top level
  with `def` on lines that hold no changed line, and a top-level function `use_fast` whose body holds `global price`
  and then `price = fast_price`, which is the only changed line of the file;
  and `warn-py-attribute-assign`, which adds `patch("pkg.mod.Client.get")`, where `pkg/mod.py` holds `class Client:`
  whose body defines `get` with `def`, on lines that hold no changed line, and after the class the top-level
  statement `Client.get = traced(Client.get)`, which is the only changed line of the file;
  and given the Python index's output for one changed source file that holds one class, in six forms: complete, with
  every field the index gives for a parsed source; and the complete form with exactly one thing wrong, which is in
  turn the module's `rebound` list left out, the module's `reboundAttrs` list left out, the class's `hasBases`
  flag left out, the class's own `rebound` list left out, and the class's `hasBases` flag given as the number 1
  When `check()` runs on each fixture case in test-integrity mode `warn` and in mode `block`, and core reads each of
  the six forms of the output
  Then for each fixture case and each mode the report's test-integrity signals hold exactly one TI12 signal, its
  severity is `warn`, its path is the test file, its line is the line of the added patch call, and its detail holds
  the call's dotted target and names `pkg/mod.py`; the report's messages hold a `TEST_INTEGRITY_TI12` message; the
  report passes `expectValidReport`; and core reads the complete form as an available run whose source entry is
  parsed, and each of the five other forms as a run that is not available, with the reason `bad-output`
  - verify: integration

## Constraints

- The governing rule: anything TI12 cannot decide is reported. Only a proven "the patched definition is unchanged,
  or lives outside the changed code" drops a finding.
- What a proven case gives today stays: the fixture cases `pass-py-other-method` (poetry#10769: a class with no
  bases whose body defines the patched member, the only changed line inside another method),
  `pass-py-imported-class` and `pass-py-stdlib-spy` (no changed path under a directory named `httpx` or `os`) give
  no TI12 signal, and every existing `warn-` case of `fixtures/test-integrity/TI12/` still gives its TI12 signal.
- The JS/TS path of TI12 gives what it gives today. No message code, report field, input or schema file changes
  (AGENTS.md rule 2). TI12's severity is `warn` in every mode.
- No existing fixture case is renamed or deleted; the new cases have new names.
- `packages/core/src` stays pure (AGENTS.md rule 1). No dependency is added (rule 6).
- The Python index script's own text stays valid Python 3.8 grammar, changed source files are still only parsed and
  never run or imported, and the tests that pin the script's digest stay in step with its text.
- What core takes from the index's output about a source file is checked strictly before use, the new fields
  included; the caps the earlier round set for the module's `rebound` list stay.
- The lookup stays bounded by its fixed budget; a test of growth uses `measureGrowth` from
  `packages/core/test/growth.ts`, never a fixed wall-clock budget.
- No existing test is weakened, skipped or deleted (AGENTS.md rule 4). A test whose expected value must change under
  the six fixes is corrected to the new rule, and the pull request's description names it and the reason. Every
  other existing test passes unchanged.
- `docs/LIMITS.md`, "What TI12 misses", holds no sentence that combines "bound again", "read through" and "alone"
  (`packages/core/test/ac-core643-fix-docs.test.ts` forbids it).
- The acceptance tests of this run live in files named `ac-core643-r2-*`; the prefixes `ac-core643-pydef3-` and
  `ac-core643-fix-` belong to the earlier runs and are not reused.
- A test title does not place an opening `if` and its parenthesis beside the word Python.
- Every added or changed line of every changed file is shorter than 400 characters.
- The full `pnpm test` and `pnpm exec biome check` on the acceptance tests are run before the acceptance tests are
  locked, because other tests read every test file and every case directory under `TI12/`.
- `CHANGELOG.md` gains no heading under Unreleased, and its CORE-643 line stays as it is in kind and true of the
  result.
- `packages/action/dist` is rebuilt with `pnpm build` and is current (AGENTS.md rule 7).

## Assumptions

- The decisions file the description names, `/tmp/pharn-n1b/CORE-643-fixes2.md` (S1 to S6), was read this run and
  is taken as part of the intent; where it and the description differ in wording, the description's grouping into
  three criteria is followed.
- Every pin of AC-1, AC-2 and AC-3 gives no TI12 signal on today's tree, and today's core reads a parsed source
  entry without `rebound` as an available run. Measured this run by calling `detectTI12` and `pythonIndexFromRaw`
  from core's built output with hand-built source data shaped as today's index gives it (a class's members are its
  direct `def` and `class` statements only; `rebound` holds module-scope names only, and neither a `global`
  declaration nor an attribute target adds to it, as read from the index script).
- The seven fixture case names are chosen here; the description fixes only that they are new names.
- In `warn-py-global-rebound` the description does not say how `price` is first bound. It is taken as a top-level
  `def` the change leaves alone: with a top-level assignment instead, the name is already in `rebound` and already
  reported, so the pin would show nothing new.
- In `warn-py-class-rebound-under-if` the changed line is taken to lie in the second `def get`; the rule itself does
  not depend on which line of the file changed.
- In the two cases of AC-2 the description does not say where the changed line of `app/cart.py` and of
  `mylib/__init__.py` lies; the plan picks it, and the rule does not depend on it. `app/__init__.py` is no part of
  the diff of its case.
- `mylib/test_helpers.py` is a test-named file (`test_*.py`), so the module search does not index it as a changed
  source and the index is not asked to read it; the finding names `mylib/__init__.py`, the file the patch target's
  module prefix names. Read this run from `changedSources` in `packages/core/src/signals/mockTargets.ts`.
- S1's "a package directory that holds any changed `.py` path" is read with no exception for the importing file
  itself and at any depth below the directory, the side that reports more: `from pkg import X` in a changed
  `pkg/mod.py` is then reported even when no other file of `pkg/` changed. Existing tests that pin "no TI12" for
  such an import (candidates seen this run: AC-9 and AC-14 of
  `packages/node-io/test/ac-core643-pydef3-no-finding.test.ts`) count as tests whose expected value must change.
- Other existing tests expected to need a corrected value or corrected input data: the test "is optional: an entry
  without it parses" of `packages/core/test/py-index-source-rebound-raw.test.ts` (S5 reverses it); hand-built
  source data in the TI12 unit tests, which gains the new required fields; and the expectation "a member inherited
  from a base class stays a miss" of `packages/core/test/ac-core643-fix-docs.test.ts`, which the LIMITS change of
  this run makes false. That last file is an acceptance test of the earlier run; the plan decides how its
  correction is scoped.
- The description places the documentation change beside the three criteria, not inside one, so no criterion of
  this SPEC tests the new LIMITS text; the existing docs tests and the constraint above bound it.
- AC-3 holds two fixture pins and the strict-validation pin, as the description groups S4 with S5. The validation
  part could be observed at unit level; the criterion carries one level, the higher one.
- The five malformed forms of AC-3 are chosen here from "missing or malformed"; the description names only the
  entry without `rebound`. A wrong type for a list, or an entry that is not a string, is assumed to be refused the
  way the module's `rebound` list is today. The spelling of the new fields in the index's raw output and where they
  sit (on each class definition, on the source entry) is the plan's to fix; the names used here are the
  description's.
- A list of the new fields over a cap is assumed to be handled as the module's `rebound` list is today (that one
  source is read as not read, so its patches are reported); no criterion pins it.
- `docs/THREAT-MODEL.md` does not name the fields of the index's output today: read this run, row C3 says the
  script "gives their definitions and imports", and the word `rebound` does not occur in the file. It is expected to
  stay unchanged, or to gain at most a few words.
- The corpus re-run (D7) is taken as outside this run: the decisions file says it runs once after this round at the
  pull request's head, and the description does not list it.
- The project's test runner is vitest (`pnpm test`, which runs `vitest run`), so a `test` runner is found;
  integration-level criteria run in the same suite as unit ones. The fixture criteria need `python3` on PATH and
  fail, never skip, without it, as the existing tests that run the Python index do.
- This is a quick SPEC by the caller's choice: three criteria holding seven fixture cases and one validation pin.
  The change itself is wider than a usual quick change (the index script, core, fixtures, existing tests, docs and
  dist).
