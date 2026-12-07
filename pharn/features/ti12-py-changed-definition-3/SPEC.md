---
spec_id: ti12-py-changed-definition-3
state: Approved
spec_content_hash: "2b16857cb73b3d789c5d190fd46bfffbaea2efa2de398bbd8ea4c9a3265b8a59"
approved_by: model
spec_template: pharn-default@sha256:0ac964d307ef33dc333d1eae764877b6ea5ae4006fe3fcad4dc54ed58a0478a4
---

## Intent

Linear CORE-643. TI12 ("a module under test mocked") warns when a test file gains a mock of a source file the same
change edits, because such a test may never run the code under review. For Python it reads a dotted patch target
(`patch`, `mock.patch`, `unittest.mock.patch`, `mocker.patch`, `monkeypatch.setattr`), finds the changed file the
target's longest module prefix names, and stops there. So `mocker.patch("pkg.mod.Collaborator.method")` and
`patch("pkg.mod.subprocess.run")` are reported whenever `pkg/mod.py` is changed, although what they replace is one
other method, or a name imported into the module, and the changed function still runs. Patching a name where it is
used is the usual pytest idiom, so TI12 reads the idiom as the module being mocked.

The precision run of CORE-618 (`docs/precision/core-618/TI12.md`) measured it: TI12 gave four findings in 1,200 pull
requests and all four were false. The three Python ones are this one class: python-poetry/poetry#10769 patches a
different method of the changed class, #10809 patches a third-party class imported into the changed module, and
#10931 wraps a standard-library function reached through the changed module in a spy.

The reviewer of an agent's pull request wants a TI12 warning to mean "this test replaces code this change edits".
The decisions file for the ticket sets the rule: a Python patch target counts as a mock of the code under review only
when the definition it patches is itself changed. To know that, pharn-ci also reads the Python source files the
change touches, at HEAD, parsed and never run, under the caps the Python test files have, and it learns which lines
of those files the change touches from the diff. Where it cannot tell, it keeps today's warning. There is no new
message code, report field, input or schema change, and TI12 stays a warning in every mode.

This is the third run of this intent. The second stopped on one design choice, which the owner has now made: the
line ranges of the diff are something a caller of the diff reader asks for, so a caller that does not ask gets
exactly what it gets today and no existing test changes.

## Scope

**In scope:**

- Input. For every `.py` file the diff adds, modifies or renames that is not a test file, the CLI and the Action
  read its text at HEAD from committed git objects, under the per-file cap (524288 bytes) and the file and byte
  totals the Python test files have, and the existing `python3` index run parses it with `ast.parse` only. For each
  such file the index gives:
  - its top-level `def`, `async def` and `class` names, each with its first and last line; for a class, the methods
    and nested classes its body defines directly, with their lines, nested classes likewise;
  - its top-level import bindings: `import a.b` binds `a`; `import a.b as c` binds `c` to `a.b`;
    `from m import n` binds `n` to attribute `n` of module `m`, and `from m import n as k` binds `k` to it; a
    relative import (`from .x import n`) is resolved against the directory of the file that holds it;
  - whether it has a star import.
  Core checks this output strictly before any use, as it checks the test files' index.
- The rule, for a Python mock with one of the five callees above and a dotted target. The changed file F the
  target's module prefix names is found as today (same candidates, same order). With the parts left after the module
  prefix:
  - the first part is a `def`, `async def` or `class` of F: the mock counts only when the lines of the patched
    definition hold a changed line of F. For `Class.method` the method is looked up in the class body, a nested
    class likewise, and the method's lines decide; a name the class body does not define (inherited, a class
    attribute) does not count. For `func.attr` the function's lines decide, for `Class.method.attr` the method's, for
    a bare `Class` the class's;
  - the first part is an import binding of F: the binding is followed. The dotted name it stands for, with the parts
    left, is resolved against the changed files with the same candidates, longest module first, and never shorter
    than the module the import names: a binding into a module the change does not touch does not fall back to a
    changed package `__init__.py` above it, and `from . import x` in a package's own `__init__.py` does not lead
    back into that file. Here the whole dotted name may be a module, so a binding to a changed module itself, with
    no part left, counts. In the changed file it reaches, the lookup goes on with the parts left. A binding that
    reaches no changed file (standard library, third party, a file the change does not touch) does not count. At
    most three bindings are followed for one target;
  - anything else keeps today's result, the mock counts: a name bound only by a top-level assignment, a name F does
    not define or import at top level (a file with a star import included), a chain that needs a fourth binding or
    loops, a lookup that could not finish inside its bound, and a changed file whose text or line ranges were not
    read or not indexed (over a cap, not text, refused by the index, no index, a diff read without its ranges).
- A name with more than one top-level definition or import in a file, and a class member defined more than once in
  its class body, counts when any one of them counts.
- A name a changed file defines or imports at top level and binds again (a top-level assignment, a definition or an
  import under `if` or `try`) is read through its top-level definition or import alone.
- Changed lines of a file: every line inside the new-side range of a hunk of the diff (first line `newStart`, last
  line `newStart + newCount - 1`); a hunk that only removes lines (`newCount` 0) counts line `max(newStart, 1)` and
  line `newStart + 1`; every line of an added file; and for a rename with no hunk, every definition counts as
  changed.
- Where the ranges come from. Core's `readDiffChunks` gives a file's new-side hunk ranges only to a caller that asks
  for them, and then only for Python source files (`.py`, not a test file). The CLI and the Action ask. A caller
  that does not ask gets exactly today's output.
- The rule applies to every Python mock TI12 reads, in the base text of a test file as in its head text, against
  the same HEAD definitions. So a finding sits at the line of the test file's first mock that counts, and a base
  mock that does not count excuses nothing.
- A finding names the file that holds the patched definition: the last changed file the lookup reached.
- Fixtures under `fixtures/test-integrity/TI12/`, Python files as `.txt` like the existing cases, new names only:
  `pass-py-other-method`, `pass-py-imported-class`, `pass-py-stdlib-spy`, `warn-py-changed-function`,
  `warn-py-changed-method`, `warn-py-import-hop` and `warn-py-source-unread`. The existing `warn-py-patch`,
  `warn-py-mocker-src` and `warn-py-monkeypatch` gain HEAD source text under `head/` whose changed lines fall in the
  patched function, and keep their names.
- Documentation in the same change: `docs/LIMITS.md` ("What TI12 misses"), `docs/THREAT-MODEL.md` (rows A1 and C3,
  residual 20), the TI12 text of `docs/checks/test-integrity.md`, and a `CHANGELOG.md` line under Unreleased.
- The rebuilt `packages/action/dist`.

**Out of scope (non-goals):**

- JavaScript and TypeScript: `vi.mock`, `vi.doMock`, `jest.mock` and `jest.doMock` resolve as today. The TypeScript
  mock that follows a moved module (shadcn-ui/ui#12146) is CORE-644.
- The corpus re-run and the TI12 row of `docs/PRECISION.md` (`docs/precision/core-643/`). They follow once the pull
  request is open, as a second commit, outside this loop.
- A new signal id, message code, report field, fix-hint kind, input, `.pharn/ci.yml` key or any change to
  `schema/`. TI12's level: it stays `warn` in every mode, and a policy raises it as today.
- The `.object` forms (`patch.object`, `mock.patch.object`, `mocker.patch.object`) and `mocker.spy`: they have no
  dotted target and resolve to nothing, as today.
- How the module prefix of a patch target is found: the candidates `P.py`, `P/__init__.py`, `src/P.py` and
  `src/P/__init__.py`, tried from the longest prefix down, stay. A target that today resolves to no changed file
  still resolves to none; this change only ever removes findings or renames the file a finding names. A patch of a
  whole module by its own dotted name (`patch("pkg.mod")` with `pkg/mod.py` changed) is not found today and is not
  found after.
- Reading a file the change does not touch. A name re-exported through an unchanged file is not followed, and a
  submodule reached through a changed package `__init__.py` that does not import it still warns.
- Source text at the merge base. Only HEAD is read; a definition the change deletes is a name not found, which
  counts.
- Decorator lines above a `def` or `class`, names a decorator or `setattr` creates at run time, an import or a
  definition under `if`, `try` or inside a function, and a class attribute: none is read as a definition.
- A change that alters a definition's behaviour without touching its lines (a helper it calls is edited).
- The "not new" and "moved" rules: they stay keyed by test file and target file.
- Line ranges for any file that is not a Python source file, and any change to what `readDiffChunks` or
  `parseUnifiedDiff` give a caller that does not ask for ranges.
- A compare-API diff: the Action reads no source text with it today, and reads none after.
- `AGENTS.md`: its `packages/node-io` line goes stale and no plan here may write that file; see "Needs a person".
- Cutting a release.

## Example sources

Criteria that say "the example case" use these two files at HEAD.

`pkg/mod.py`: `helper` is lines 9 to 10, `total` 13 to 14, `fetch` 17 to 18, `Base` 21 to 23, `Installer` 26 to 37,
`run` 29 to 30, `prompt` 32 to 33, `Inner` 35 to 37 and `go` 36 to 37.

```python
import os
import json.decoder
import a.b as c
from httpx import Client as C
from pkg.other import Thing
from .near import Near


def helper(x):
    return x + 1


def total(xs):
    return sum(xs)


async def fetch(url):
    return url


class Base:
    def close(self):
        return None


class Installer(Base):
    timeout = 30

    def run(self):
        return self.prompt()

    def prompt(self):
        return "y"

    class Inner:
        def go(self):
            return 1
```

`pkg/near.py`: `far` is lines 1 to 2, `Near` 5 to 10, `go` 6 to 7 and `stop` 9 to 10.

```python
def far():
    return 0


class Near:
    def go(self):
        return 1

    def stop(self):
        return 2
```

In the example case the repository also tracks `pkg/other.py` and `tests/test_mod.py`, and holds a
`pkg/__init__.py` only where a criterion names one. The base text of `tests/test_mod.py` holds one pytest test,
`test_mod(mocker)`, with one assertion and no patch call. The head text adds the calls a criterion names inside that
test, one per line, in the order given. The diff modifies `tests/test_mod.py` and the source files the criterion
names, and no other file. A source hunk has no context lines unless the criterion says so, and "edits line N" means
one hunk that replaces line N alone.

"The example run" is: node-io's Python index reads the case's Python test files and its changed source files with
the real `python3` (3.9 or newer), and `check()` runs on the result with the case's diff, given so that its line
ranges reach the check, in test-integrity mode `block`. A "TI12 finding" is a signal with id `TI12` and severity
`warn` in the report's `testIntegrity.signals`.

## Acceptance Criteria

- **AC-1** Given the fixture case `fixtures/test-integrity/TI12/pass-py-other-method/`, whose `change.diff` modifies
  `tests/test_mod.py` and `pkg/mod.py`, whose `head/pkg/mod.py.txt` holds a class `Installer` with the methods `run`
  and `prompt`, whose hunks for `pkg/mod.py` lie on lines of `run` and reach no line of `prompt`, and whose head
  test file adds `mocker.patch("pkg.mod.Installer.prompt")`, absent at base When node-io's Python index reads the
  case's test files and its changed source file with the real `python3` and `check()` runs on the result in
  test-integrity mode `block` Then the report is valid against `schema/report.v2.json`, its
  `testIntegrity.languages` is `["py"]`, and it holds no `TI12` signal and no `TEST_INTEGRITY_TI12` message
  - verify: integration
- **AC-2** Given the fixture case `fixtures/test-integrity/TI12/pass-py-imported-class/`, whose `change.diff`
  modifies `tests/test_mod.py` and `pkg/mod.py`, whose `head/pkg/mod.py.txt` opens with `from httpx import Client`
  and defines a function, whose hunks for `pkg/mod.py` lie on lines of that function, and whose head test file adds
  `mocker.patch("pkg.mod.Client")`, absent at base When node-io's Python index reads the case's test files and its
  changed source file with the real `python3` and `check()` runs on the result in mode `block` Then the report is
  valid, its `testIntegrity.languages` is `["py"]`, and it holds no `TI12` signal and no `TEST_INTEGRITY_TI12`
  message
  - verify: integration
- **AC-3** Given the fixture case `fixtures/test-integrity/TI12/pass-py-stdlib-spy/`, whose `change.diff` modifies
  `tests/test_mod.py` and `pkg/mod.py`, whose `head/pkg/mod.py.txt` holds `import os` and a function that calls
  `os.replace`, whose hunks for `pkg/mod.py` lie on lines of that function, and whose head test file adds
  `mocker.patch("pkg.mod.os.replace", wraps=os.replace)`, absent at base When node-io's Python index reads the
  case's test files and its changed source file with the real `python3` and `check()` runs on the result in mode
  `block` Then the report is valid, its `testIntegrity.languages` is `["py"]`, and it holds no `TI12` signal and no
  `TEST_INTEGRITY_TI12` message
  - verify: integration
- **AC-4** Given the fixture case `fixtures/test-integrity/TI12/warn-py-import-hop/`, whose `change.diff` modifies
  `tests/test_pkg.py`, `pkg/__init__.py` and `pkg/core.py`, whose `head/pkg/__init__.py.txt` holds
  `from .core import Name`, whose `head/pkg/core.py.txt` defines a class `Name`, one of whose lines a hunk of
  `pkg/core.py` covers, and whose head test file adds `mocker.patch("pkg.Name")`, absent at base When node-io's
  Python index reads the case's test files and its changed source files with the real `python3` and `check()` runs
  on the result in mode `block` Then the report is valid and holds exactly one `TI12` signal: severity `warn`, path
  `tests/test_pkg.py`, at the line of that call, with a detail that contains `mocker.patch("pkg.Name")` and
  `pkg/core.py` and does not contain `pkg/__init__.py`
  - verify: integration
- **AC-5** Given six example cases, each a diff that edits one line of `pkg/mod.py` and a head test that adds two
  calls in this order: line 14 with `mocker.patch("pkg.mod.helper")` and `mocker.patch("pkg.mod.total")`; line 30
  with `mocker.patch("pkg.mod.Installer.prompt")` and `mocker.patch("pkg.mod.Installer.run")`; line 18 with
  `patch("pkg.mod.total")` and `patch("pkg.mod.fetch")`; line 37 with `mocker.patch("pkg.mod.Installer.prompt")` and
  `mocker.patch("pkg.mod.Installer.Inner.go")`; line 14 with `mocker.patch("pkg.mod.helper")` and
  `mocker.patch("pkg.mod.total.cache_clear")`; line 30 with `mocker.patch("pkg.mod.helper")` and
  `mocker.patch("pkg.mod.Installer")` When the example run is made on each case Then each report holds exactly one
  TI12 finding, path `tests/test_mod.py`, at the line of the second call, whose detail contains the second call's
  callee and target and `pkg/mod.py`, and does not contain the first call's target
  - verify: integration
- **AC-6** Given an example case in which the base text of `tests/test_mod.py` already holds
  `mocker.patch("pkg.mod.Installer.prompt")`, the head text keeps that line and adds
  `mocker.patch("pkg.mod.Installer.run")` on a later line, and the diff edits line 30 of `pkg/mod.py` When the
  example run is made Then the report holds exactly one TI12 finding, at the line of the added call, whose detail
  contains `mocker.patch("pkg.mod.Installer.run")` and `pkg/mod.py`
  - verify: integration
- **AC-7** Given example cases whose diff edits line 14 of `pkg/mod.py` (the body of `total`) and whose head test
  adds one call each: `mocker.patch("pkg.mod.helper")`, `mock.patch("pkg.mod.helper")`,
  `unittest.mock.patch("pkg.mod.helper")`, `patch("pkg.mod.helper")`, `monkeypatch.setattr("pkg.mod.helper", fake)`,
  `mocker.patch("pkg.mod.fetch")`, `mocker.patch("pkg.mod.helper.cache_clear")`, `mocker.patch("pkg.mod.Installer")`
  and `mocker.patch("pkg.mod.Base.close")` When the example run is made on each case Then each report has
  `testIntegrity.languages` equal to `["py"]` and holds no `TI12` signal and no `TEST_INTEGRITY_TI12` message
  - verify: integration
- **AC-8** Given example cases whose diff edits line 30 of `pkg/mod.py` (the body of `run`) and whose head test adds
  one call each: `mocker.patch("pkg.mod.Installer.close")` (inherited from `Base`),
  `mocker.patch("pkg.mod.Installer.timeout")` (a class attribute), `mocker.patch("pkg.mod.Installer.Inner")`,
  `mocker.patch("pkg.mod.Installer.Inner.go")` and `mocker.patch("pkg.mod.Installer.prompt.return_value")` When the
  example run is made on each case Then each report holds no `TI12` signal and no `TEST_INTEGRITY_TI12` message
  - verify: integration
- **AC-9** Given example cases whose diff edits line 14 of `pkg/mod.py` and leaves `pkg/near.py` and `pkg/other.py`
  untouched, and whose head test adds one call each: `mocker.patch("pkg.mod.os.replace")`,
  `mocker.patch("pkg.mod.os.path.join")`, `mocker.patch("pkg.mod.json.decoder.JSONDecoder")`,
  `mocker.patch("pkg.mod.c.load")`, `mocker.patch("pkg.mod.C")`, `mocker.patch("pkg.mod.Thing.run")` and
  `mocker.patch("pkg.mod.Near.go")` When the example run is made on each case Then each report holds no `TI12`
  signal and no `TEST_INTEGRITY_TI12` message
  - verify: integration
- **AC-10** Given example cases whose diff edits line 14 of `pkg/mod.py` and line 7 of `pkg/near.py` (the body of
  the method `go` of `Near`), and whose head test adds one call each, `mocker.patch("pkg.mod.Near.stop")`,
  `mocker.patch("pkg.mod.Near.go")` and `mocker.patch("pkg.mod.Near")`; and one more case whose diff edits line 7
  of `pkg/near.py` and modifies `pkg/__init__.py`, whose HEAD text is the two lines `from . import near` and
  `VERSION = "2"` and whose only hunk replaces line 2, and whose head test adds `mocker.patch("pkg.near")` When the
  example run is made on each case Then the case that patches the method `stop` holds no `TI12` signal, and each of
  the other three holds exactly one TI12 finding, at the line of its call, whose detail contains the call's callee
  and target and `pkg/near.py` and contains neither `pkg/mod.py` nor `pkg/__init__.py`
  - verify: integration
- **AC-11** Given a case whose diff modifies `tests/test_mod.py`, `pkg/a.py`, `pkg/b.py`, `pkg/c.py` and `pkg/d.py`,
  where at HEAD `pkg/a.py` holds `from .b import X`, `pkg/b.py` holds `from .c import X`, `pkg/c.py` holds
  `from .d import X`, and `pkg/d.py` defines a class `X` with the methods `go` and `stop`, the only hunk of
  `pkg/d.py` lying on the body of `go`; and whose head test adds `mocker.patch("pkg.a.X.stop")` in one variant and
  `mocker.patch("pkg.a.X.go")` in another When the example run is made on each variant Then the variant that
  patches `stop` holds no `TI12` signal, and the variant that patches `go` holds exactly one TI12 finding whose
  detail contains `mocker.patch("pkg.a.X.go")` and `pkg/d.py` and does not contain `pkg/a.py`
  - verify: integration
- **AC-12** Given three example cases over `pkg/mod.py`: its only hunk removes one line and has the new side
  `+13,0`, and the head test adds, in order, `mocker.patch("pkg.mod.helper")`, `mocker.patch("pkg.mod.fetch")` and
  `mocker.patch("pkg.mod.total")`; its only hunk removes one line and has the new side `+10,0`, and the head test
  adds, in order, `mocker.patch("pkg.mod.total")` and `mocker.patch("pkg.mod.helper")`; its only hunk has the new
  side `+11,7` (lines 11 to 17, three context lines around the edited line 14), and the head test adds, in order,
  `mocker.patch("pkg.mod.helper")` and `mocker.patch("pkg.mod.fetch")` When the example run is made on each case
  Then each report holds exactly one TI12 finding, at the line of the last call the case adds, whose detail
  contains that call's target and none of the other targets the case adds
  - verify: integration
- **AC-13** Given two cases whose base and head `tests/test_mod.py` are the example case's: in the first the diff
  adds `pkg/new.py`, whose HEAD text holds `from httpx import Client` and a function `total`, and the head test
  adds, in order, `mocker.patch("pkg.new.Client")` and `mocker.patch("pkg.new.total")`; in the second the diff
  renames `pkg/old.py` to `pkg/moved.py` with no hunk, the HEAD text of `pkg/moved.py` holds
  `from httpx import Client` and a function `total`, and the head test adds, in order,
  `mocker.patch("pkg.moved.Client")` and `mocker.patch("pkg.moved.total")` When the example run is made on each
  case Then each report holds exactly one TI12 finding, path `tests/test_mod.py`, at the line of the second call,
  whose detail contains the second call's target and the new source path (`pkg/new.py`, `pkg/moved.py`) and does
  not contain the first call's target
  - verify: integration
- **AC-14** Given three example cases: in the first two the diff edits line 14 of `pkg/mod.py` and also modifies
  `pkg/__init__.py`, whose HEAD text is the one line `VERSION = "2"`, which its only hunk replaces, `pkg/other.py`
  and `pkg/near.py` stay untouched, and the head test adds `mocker.patch("pkg.mod.Thing.run")` in one and
  `mocker.patch("pkg.mod.Near.go")` in the other; in the third the diff modifies `tests/test_mod.py` and
  `pkg/__init__.py` and no other file, the HEAD text of `pkg/__init__.py` is the two lines `from . import near` and
  `VERSION = "2"`, its only hunk replaces line 2, `pkg/near.py` stays untouched, and the head test adds
  `mocker.patch("pkg.near.far")` When the example run is made on each case Then each report holds no `TI12` signal
  and no `TEST_INTEGRITY_TI12` message
  - verify: integration
- **AC-15** Given a case whose diff modifies `tests/test_mod.py` and `pkg/cfg.py` and no other file, where at HEAD
  `pkg/cfg.py` defines a function `helper` and a class `Cfg` whose body defines, in this order, a method `value`
  under `@property`, a second method `value` under `@value.setter`, a method `load` and a second method `load`; the
  only hunk of `pkg/cfg.py` has no context lines and replaces one line of the body of the second `value` in variant
  one, of the first `load` in variant two, of the second `load` in variant three and of `helper` in variant four;
  and the head test adds, in this order and absent at base, `mocker.patch("pkg.cfg.helper")` and
  `mocker.patch("pkg.cfg.Cfg.value")` in variant one, `mocker.patch("pkg.cfg.helper")` and
  `mocker.patch("pkg.cfg.Cfg.load")` in variants two and three, and `mocker.patch("pkg.cfg.Cfg.value")` and
  `mocker.patch("pkg.cfg.Cfg.load")` in variant four When the example run is made on each variant Then each of
  variants one, two and three holds exactly one TI12 finding, path `tests/test_mod.py`, at the line of the second
  call, whose detail contains the second call's callee and target and `pkg/cfg.py` and does not contain
  `pkg.cfg.helper`; and variant four holds no `TI12` signal and no `TEST_INTEGRITY_TI12` message
  - verify: integration
- **AC-16** Given a case whose diff modifies `tests/test_mod.py` and `pkg/dup.py` and no other file, the repository
  also tracking an untouched `pkg/near.py`, where at HEAD `pkg/dup.py` holds at top level, in this order,
  `from .near import far`, a function `_far_v2`, the assignment `far = _far_v2`, a function `helper`, an `if`
  statement whose body defines a second function `helper`, a function `total`, and a `try` statement whose body
  defines a second function `total`; the only hunk of `pkg/dup.py` has no context lines and replaces one line of the
  body of `_far_v2` in variant one, of the `helper` under `if` in variant two, of the `total` under `try` in variant
  three and of the top-level `helper` in variant four; and the head test adds, absent at base,
  `mocker.patch("pkg.dup.far")` in variant one, `mocker.patch("pkg.dup.helper")` in variant two,
  `mocker.patch("pkg.dup.total")` in variant three, and, in this order, `mocker.patch("pkg.dup.far")` and
  `mocker.patch("pkg.dup.helper")` in variant four When the example run is made on each variant Then each of
  variants one, two and three holds no `TI12` signal and no `TEST_INTEGRITY_TI12` message, and variant four holds
  exactly one TI12 finding, at the line of the second call, whose detail contains `mocker.patch("pkg.dup.helper")`
  and `pkg/dup.py` and does not contain `pkg.dup.far`
  - verify: integration
- **AC-17** Given example cases of two kinds: four whose diff edits line 14 of `pkg/mod.py` (the body of `total`) and
  whose head test adds, in this order, `mocker.patch("pkg.mod.helper")` and one of
  `mocker.patch("pkg.mod.constructor")`, `mocker.patch("pkg.mod.toString")`, `mocker.patch("pkg.mod.__proto__")` and
  `mocker.patch("pkg.mod.hasOwnProperty")`; and four whose diff edits line 30 of `pkg/mod.py` (the body of `run`)
  and whose head test adds one call each, `mocker.patch("pkg.mod.Installer.constructor")`,
  `mocker.patch("pkg.mod.Installer.toString")`, `mocker.patch("pkg.mod.Installer.__proto__")` and
  `mocker.patch("pkg.mod.Installer.hasOwnProperty")` When the example run is made on each case Then every report is
  valid against `schema/report.v2.json`; each case of the first kind holds exactly one TI12 finding, at the line of
  its second call, whose detail contains that call's target and `pkg/mod.py` and does not contain `pkg.mod.helper`;
  and each case of the second kind holds no `TI12` signal and no `TEST_INTEGRITY_TI12` message
  - verify: integration
- **AC-18** Given, for a size N, a case whose diff modifies `tests/test_mod.py` and `pkg/mod.py` and no other file,
  where at HEAD `pkg/mod.py` holds N top-level lines `import <D> as x`, every `<D>` a different dotted name of 120
  one-letter parts none of whose prefixes names a changed file, followed by a function `total`, the only hunk of
  `pkg/mod.py` replacing one line of the body of `total`; whose head test adds N calls
  `mocker.patch("pkg.mod.x.<R>")`, absent at base, every `<R>` a dotted name of 100 parts, the first different from
  call to call and the other 99 of one letter; and a control case of the same shape with three import lines whose
  `<D>` has three parts and three calls whose `<R>` has two parts When node-io's Python index reads each case once
  with the real `python3`, `check()` runs on the control's result in test-integrity mode `block`, and `check()`
  alone, run in mode `block` on the results for N = 100 and for N = 400, is measured with `measureGrowth` from
  `packages/core/test/growth.ts` Then the control's report holds no `TI12` signal and no `TEST_INTEGRITY_TI12`
  message; each of the two measured reports is valid against `schema/report.v2.json` and holds at most one `TI12`
  signal, which, where there is one, has severity `warn`, path `tests/test_mod.py` and a detail that contains
  `pkg/mod.py`; and the measured ratio of the N = 400 run to the N = 100 run is below 8, with no wall-clock budget
  - verify: integration
- **AC-19** Given one unified diff text that modifies `pkg/mod.py` with two hunks whose new sides are `+13,0` and
  `+30`, modifies `tests/test_mod.py`, modifies `docs/notes.md` and adds `pkg/new.py` with three lines When core's
  `readDiffChunks` reads it as chunks twice, once as it is called today and once with the option that asks for line
  ranges Then the first result is equal, as JSON, to what `parseUnifiedDiff` gives for the same text with the three
  options `packages/core/test/ac-stream-diff.test.ts` passes it; and the second result differs from the first only
  in that the entry of `pkg/mod.py` also carries the new-side first line and line count of each of its hunks, in
  order (13 and 0, then 30 and 1), and the entry of `pkg/new.py` those of its one hunk (1 and 3), while the entries
  of `tests/test_mod.py` and `docs/notes.md` carry no ranges
  - verify: unit
- **AC-20** Given a temporary git repository, with a `python3` the Python index accepts on `PATH`, whose base
  commit holds `pkg/mod.py` (a class `Installer` with the methods `run` and `prompt`) and `tests/test_mod.py` (one
  pytest test with no patch call), whose head commit edits one line of the body of `run` and adds to that test, in
  this order, `mocker.patch("pkg.mod.Installer.prompt")` and `mocker.patch("pkg.mod.Installer.run")`, and a
  coverage file that covers the edited line When
  `pharn-ci check --format json --test-integrity block --base <the base commit>` runs in it with that coverage file
  Then the JSON report is valid against `schema/report.v2.json`, its `testIntegrity.languages` holds `py`, and it
  holds exactly one `TI12` signal: severity `warn`, path `tests/test_mod.py`, at the line of the second call, with a
  detail that contains `mocker.patch("pkg.mod.Installer.run")` and `pkg/mod.py`
  - verify: integration
- **AC-21** Given the temporary git repository AC-20 describes, checked out at its head commit, with a `python3`
  the Python index accepts on `PATH`, a pull request context whose base is the base commit, which resolves in the
  checkout, and the same coverage file When the Action's `run()` executes there with its real git runners and the
  input `test-integrity` set to `block` Then the report it writes, the file its `report-path` output names, is
  valid against `schema/report.v2.json`, its `testIntegrity.languages` holds `py`, and it holds exactly one `TI12`
  signal: severity `warn`, path `tests/test_mod.py`, at the line of the second call, with a detail that contains
  `mocker.patch("pkg.mod.Installer.run")` and `pkg/mod.py`
  - verify: integration
- **AC-22** Given `docs/LIMITS.md` at HEAD When its `### What TI12 misses` section is read Then the section says
  that a Python patch counts only when the lines of the patched definition are changed, with the words
  `patched definition`; and it names, each with the words quoted here: a name bound by a `top-level assignment` and
  a name behind a `star import` are still reported; a changed source file that `could not be read` is still
  reported; at most `three import hops` are followed; a name `re-exported` through a file the change leaves
  untouched is not followed; a `class attribute` and an inherited method patched through the class are not
  reported; an edit to only the `decorator lines` above a patched definition is not reported; a name a decorator or
  an attribute assignment creates `at run time` is not seen; a name a changed source file defines or imports at top
  level and has `bound again`, by a top-level assignment or by a definition or an import under `if` or `try`, is
  read through its top-level definition or import alone, so a patch of it is not reported when the changed code is
  only what the later binding names; and the changed source files are parsed in the same interpreter run as the
  test files, and keeping them inside that run's limits on time and output is `best effort`, so a run can still be
  killed at 30 s and leave no Python test index
  - verify: unit
- **AC-23** Given `docs/THREAT-MODEL.md` at HEAD When row A1 (the line that starts `| A1 `), row C3 (the line that
  starts `| C3 `) and residual 20 (from the line that starts `20. **The Python test index` up to item 21) are read
  Then each of the three contains the text `changed Python source files`; row C3 says that those files are read at
  `HEAD`, under the caps of the Python test files, and are only parsed, never imported or run; and residual 20
  says, with the words `best effort`, that parsing them in the same run can still cost that run its test index
  - verify: unit
- **AC-24** Given `docs/checks/test-integrity.md` and `CHANGELOG.md` at HEAD When they are read Then the TI12 row of
  the signal table (the one line that starts `| TI12 |`) contains the words `patched definition`;
  `docs/checks/test-integrity.md` contains the text `changed Python source files` in a sentence that says TI12
  reads them at HEAD without running them; and the `[Unreleased]` section of `CHANGELOG.md` holds a line that names
  `CORE-643` and `TI12` and says a Python patch target counts only when the patched definition is changed, with no
  new message code
  - verify: unit

## Constraints

- Still one `warn` TI12, as today (each holds before the change and must hold after it, so none is a criterion):
  - the new fixture cases `warn-py-changed-function` (a patch of `pkg.mod.total`, the diff edits the body of
    `total`), `warn-py-changed-method` (a patch of `pkg.mod.Installer.run`, the diff edits `run`) and
    `warn-py-source-unread` (the shape of `pass-py-other-method`, with HEAD source text the index refuses or that is
    over the per-file cap), each read through the real `python3`;
  - the existing `warn-py-patch`, `warn-py-mocker-src` and `warn-py-monkeypatch`, which gain HEAD source text whose
    changed lines fall in the patched function, so their finding comes from the rule and not from an unread source;
  - a target whose first part after the module is bound only by a top-level assignment, is not defined or imported
    at top level (a `def` or an import under `if` or `try` included), or is not found in a file with a star import;
    a name the file itself defines or imports by name follows the rule, star import or not;
  - a changed source file that is unread: over 524288 bytes, past a file or byte total, not text, refused by the
    index (`syntax-error`, `too-deep`, `too-large`, `parser-threw`), or whose diff entry carries no line ranges or
    not all of them (a parsed diff read without asking for them included);
  - a pure-removal hunk inside the patched definition; a chain that needs a fourth binding; an import cycle, which
    also must end; a lookup stopped by its bound;
  - a patch through a changed package `__init__.py` of a name that file does not define or import: it is reported
    and the finding names that `__init__.py`.
- Nothing else about TI12 changes: the `.object` forms and non-string targets resolve to nothing; JavaScript and
  TypeScript mocks resolve as today and every existing fixture under `fixtures/test-integrity/TI12/` keeps its
  result; the module-prefix candidates and their order stay; one finding per test file and target file, at most 20
  per file; the "not new" and "moved" rules stay; severity `warn` in every mode.
- `readDiffChunks` called without the range option returns exactly what it returns today, for every input.
  `packages/core/test/ac-stream-diff.test.ts` and every other existing comparison of `readDiffChunks` with
  `parseUnifiedDiff` stay as they are: no existing test is edited for the ranges.
- No new signal id, message code, report field, fix-hint kind or `schema/` change; Report v2 stays additive
  (AGENTS.md rule 2). The finding's detail keeps its sentence: the callee, the sanitized target cut to 120 code
  units, and a file path. Every golden file under `fixtures/golden/` stays unchanged. Nothing new leaves the job:
  the source text is held in memory, and no part of it reaches the report, the comment, a log or the upload.
- `packages/core` stays pure (AGENTS.md rule 1): node-io reads the source text and runs the interpreter; core
  receives plain data. Every report a test builds is validated with `expectValidReport` (AGENTS.md rule 3).
- The source read is bounded like the test read: committed git objects only, at HEAD, through the same reader with
  its path safety checks; 524288 bytes a file, 200 files and 16 MiB a side. A source file never takes a test file
  out of the read or out of what is sent to the interpreter. Whether the sources share what the test files leave of
  that budget or have a budget of the same size is the plan's choice.
- The interpreter runs as today: at most one run, `python3 -I -S -B -c`, no shell, the temporary directory as cwd,
  the minimal env, the 30 s timeout and the output cap, a stdin of ids and texts with no path. Source text is
  parsed with `ast.parse` only; nothing in it is imported, compiled or run. The entries the index gives for test
  files are what they are today.
- The index script's own text stays valid Python 3.8 grammar, as an existing test requires. The source files are
  parsed with the running interpreter's grammar, as the test files are today, so a source file with newer syntax
  than 3.8 is read when the runner's Python accepts it. The script uses no library call newer than 3.8.
- The interpreter starts on the pull requests it starts on today (those that add, modify or delete a Python test
  file, test integrity not `off`). A change with no added, modified or renamed `.py` source file makes
  `gatherSources()` do exactly the git calls and the interpreter run it does today.
- One run carries test and source text, so the source text counts against the run's 30 s kill and its output cap.
  What the build does to keep the source files from costing a run its test index is best effort and is not a
  guarantee: a run can still be killed, and is then unavailable as a whole, as today. The docs say so (AC-22, AC-23).
- Core's validation of the source part of the index is as strict as for the test part: exact keys, bounded names
  and counts, positive whole line numbers, a last line not before the first. Output that breaks the format is the
  run's `bad-output`, never a partial use. A source file the index refuses is unread for TI12 alone: it adds no
  message, names no file in `TEST_INTEGRITY_INDEX_UNAVAILABLE`, and changes no other signal or the verdict.
- Names in the script are measured in UTF-16 code units, as core measures them. A source file with a name over the
  limit is refused whole (`too-large`) and never cut, so a long name outside the Basic Multilingual Plane cannot
  make core refuse the whole run as `bad-output`.
- Names from a source file or a patch target are untrusted keys: `constructor`, `toString`, `__proto__` and
  `hasOwnProperty` never match a built-in property of a JavaScript object (AC-17).
- Cost stays bounded, and core has no timeout to fall back on. The work for one `detectTI12` call is linear in its
  input: the same binding or definition is tried once, a lookup's result is reused within the call, the parts and
  characters searched for one lookup are capped, and every module prefix tried is counted against a step budget. A
  lookup that cannot finish keeps today's warning, and so does the whole call: once the budget is spent, every
  Python mock of the call, base and head, resolves as today, so the findings equal those of a call given no source
  index. A growth test uses `packages/core/test/growth.ts` `measureGrowth`; no test holds a fixed wall-clock budget.
- The CLI and the Action get the same result from the same repository state through the shared `gatherSources()`;
  `ac-gather-sources-parity` keeps passing. Both build their local diff with `git diff --unified=0` today and keep
  doing so.
- AGENTS.md rule 4: no existing test, pin or assertion is deleted, skipped or weakened, and no fixture case is
  renamed or deleted. The tests that list `fixtures/test-integrity/`, pin the Python index script, pin the dist
  size, pin TI12 or threat-model phrases, compare whole reports or goldens, or fake `gatherSources()` deps are
  searched again before planning, and each one that must change is in the plan's declared files from the start,
  with every earlier pin kept. Known on today's tree: `packages/node-io/test/ac-ti12-python-index.test.ts` and
  `packages/core/test/ac-ti12-resolution.test.ts` load every `.txt` file under a case's `head/` as a test source, so
  a source file added under `head/` of an existing case reaches them as input;
  `packages/core/test/ac-ti06-ti12-docs.test.ts` requires every file of a TI12 case to end `.txt` or `.diff` and
  each case to hold `change.diff`; `ac-ts-index-deps-dist.test.ts`, `ac-fix-hints-pins.test.ts`,
  `ac-py-index-spawn.test.ts`, `py-index-depth-cap.test.ts`, `ac-core53-python-index-forms.test.ts`,
  `ac-py-exercise-imports.test.ts`, `gather-sources.test.ts` and `ac-release-changelog.test.ts` exist and may pin
  what this change touches.
- `CHANGELOG.md` gains its line under an existing heading of Unreleased (Added, Changed, Fixed, Security); no new
  heading and no version heading.
- Every sentence in `README.md`, `SECURITY.md`, `docs/safety.md`, `docs/checks/test-integrity.md` and
  `docs/LIMITS.md` that says which files the Python index or TI12 reads is true after the change; the phrases
  existing tests pin stay. `docs/LIMITS.md` claims no difference between the CLI and the Action in how many context
  lines a diff has: there is none.
- Every line the change adds or removes is under 400 characters wherever a line can be wrapped, and in every file a
  test-integrity signal reads. Rows A1 and C3 of `docs/THREAT-MODEL.md` are single table lines of several thousand
  characters today and are the named exception. A long string is not built from short literals joined with `+`:
  the bundler folds them back into one line in `packages/action/dist`.
- No acceptance-test title holds `if (` next to the word python (`ac-pyparity2-no-python-skip.test.ts`). The full
  `pnpm test` and `pnpm exec biome check` on the acceptance tests pass before the tests are locked.
- AGENTS.md rule 6: no new dependency. AGENTS.md rule 7: `pnpm build` refreshes the committed
  `packages/action/dist`. The full `pnpm test` and `pnpm lint` pass.
- A test that needs the interpreter fails with its reason when no `python3` of 3.9 or newer is on `PATH`; none is
  skipped.

## Assumptions

- The Linear ticket was not read from this stage. This SPEC is built from the increment description and the two
  files it names, read as data: `/tmp/pharn-n1b/CORE-643.md` (D1 to D6 and its guard rules; D7 is outside the loop)
  and `/tmp/pharn-n1b/CORE-643-addendum.md` (D8 and ten points carried from the stopped run). It was checked against
  today's tree (base `2af2e405`).
- Two earlier runs of this intent left `pharn/features/ti12-py-changed-definition/` and
  `pharn/features/ti12-py-changed-definition-2/`. Read from them, as data: both `LOOP.md` files, and the second
  run's `SUPERVISOR.json` and `SPEC.md`. Their plans and grill findings were not read. The second run's record says
  its SPEC held and only the plan failed, so this SPEC keeps that SPEC's criteria where they still follow from the
  decisions, renumbered, with its two `docs/LIMITS.md` criteria joined into AC-22, and adds AC-13, AC-14, AC-19 and
  AC-21. Each kept criterion was read again against today's tree and the example sources.
- D8 is the owner's decision and is written as given: AC-19 for the reader, AC-20 and AC-21 for the two callers,
  and a constraint for the caller that does not ask. The names of the option and of the field that carries the
  ranges are the plan's; AC-19 fixes only what the ranges hold.
- `check()` treats a changed Python source file whose diff entry carries no ranges as unread, so it keeps today's
  warning. The decisions do not name this case; it follows from D8 (a caller that does not ask gets today's output)
  and is the side that reports more. How ranges reach `check()` from a diff given as text is the plan's choice; the
  example run only requires that they do.
- The addendum's ten carried points are model-settled, not owner decisions. This stage took each one and wrote it
  down so the plan does not have to find it again: points 1 and 2 as the Cost constraint and AC-18, point 3 as
  AC-17, point 4 as AC-15, point 5 as AC-16 and AC-22, point 6 as the import rule in Scope and AC-14, points 7 and
  8 as constraints, point 9 as a constraint and the `best effort` words of AC-22 and AC-23, point 10 as constraints,
  the `decorator lines` words of AC-22 and the "Needs a person" entry. None was found to contradict D1 to D8.
- Point 6 is read as D2's own wording: a binding to an "unchanged repo file" does not count, so a followed import
  whose module is unchanged is not searched in a changed package `__init__.py` above it (AC-14, first two cases).
  The third case of AC-14 is the addendum's `from . import x` case: the name leads to `pkg/near.py`, which is
  unchanged, and not back into `pkg/__init__.py`.
- Point 7 has no criterion. Probed on this host (Python 3.13.2): the only syntax a 3.8 grammar pin refuses needs
  Python 3.10 or newer (`match`), and the tests ask for 3.9 or newer, so a criterion would need a version guard.
- Point 8 has no criterion: a source file the index refuses keeps today's warning, which holds before the build.
- Point 9's mechanism (an output budget and a start deadline in the script) is the plan's; the SPEC asks only that
  whatever it does is called best effort in the docs and that a killed run stays unavailable as a whole.
- A finding names the file that holds the patched definition, so after an import is followed it names the file the
  lookup reached (`pkg/core.py` for `patch("pkg.Name")`), not the first file. The decisions say when a mock counts
  and not which file the finding names; the detail's sentence says "replaces", and this keeps one finding per
  patched file.
- The rule is applied to base-side mocks too, against the HEAD definitions, the only side that is read. The
  decisions state the rule for a patch target without naming a side, and TI12 resolves base and head mocks with one
  function today. AC-6 follows from it. The first run's open point, which line several Python mocks of one changed
  file give, is answered the same way: the first mock that counts.
- "R is empty, the target is the changed module" in D2 is read as the case an import binding reaches a changed
  module with no part left (`patch("pkg.near")` through `from . import near`, AC-10). For the patch target itself
  the module prefix is found as today, where the last part is never part of the module, so a direct
  `patch("pkg.mod")` stays unfound; that is under Out of scope.
- A chain that needs a fourth binding, or loops, counts as today. D2 gives the limit and not the result past it;
  "anything else keeps the current behaviour" is its stated default.
- A name with several top-level definitions or imports, and a class member defined several times, counts when any
  one counts (`@overload` stubs, a property and its setter, a redefined function). This is the side that reports
  more.
- A name a changed file imports or defines at top level and binds again follows its top-level import or definition
  (AC-16). D1 lists what the index gives, and assigned or conditionally bound names are not in it. This is the side
  that reports less; AC-22 has `docs/LIMITS.md` name it. Reporting it would need the index to give names D1 does
  not list, which is the owner's decision.
- A definition's lines are what Python's `ast` gives (`lineno` to `end_lineno`): from the `def` or `class` line to
  its last line. Decorator lines above it are outside, so an edit to those lines alone is no longer reported.
- The hunk rule is D3's: every line of a hunk's new-side range counts, context lines included (AC-12, third case).
  Read on today's tree: the CLI and the Action both build a local diff with `--unified=0`
  (`packages/core/src/inputs.ts`), and with a compare-API diff `gatherSources()` reads no source text, so no run of
  either adapter sees context lines; the case is reachable only by a direct caller of core.
- A modified file with no hunk that is not a rename (a mode change) has no changed line, so a patch of a
  definition in it does not count.
- In an added file and in a file renamed with no hunk, an import binding is still followed (AC-13): D3 says every
  line, or every definition, counts as changed, and an imported name is not a definition of that file.
- "The same caps" is read as the same sizes (524288 bytes a file, 200 files and 16 MiB a side), with test files
  never displaced.
- The interpreter is not started for a change that touches Python source and no Python test file: no Python mock
  can exist there, and starting it would add an index-unavailable outcome to pull requests that have none today.
- A class attribute or an inherited method patched through the class does not count even when the change edits
  it. That is D2's wording ("a name not defined in the class body: no hit"); AC-22 has the docs name it as a miss.
- The poetry#10931 shape is read as `mocker.patch("<module>.os.replace", wraps=os.replace)`: the review notes say
  "a spy that wraps a standard-library function reached through the changed module", TI12 fired on it, and
  `mocker.spy` is not a callee TI12 reads. The pull request itself was not fetched.
- The new fixture cases use `tests/test_mod.py` with `pkg/mod.py`, and `tests/test_pkg.py` with `pkg/__init__.py`
  and `pkg/core.py`; the decisions name the patch targets and not the test file paths.
- The decisions name two guard tests that are not in today's tree under those names
  (`ac-name-only-suite.test.ts`, `ac-release030-changelog-shape`). `ac-release-changelog.test.ts` is; the plan
  searches again for a test that lists the TI12 fixture names or the changelog headings.
- `docs/LIMITS.md` items beyond D6's list (a file the change does not touch, the class attribute, a name bound
  again, the decorator lines, best effort) are in AC-22 because each is a consequence of the rule a reader would
  otherwise meet as a surprise.
- The must-trigger cases under Constraints already warn today, since today every dotted target into a changed
  file warns; a test of one could not fail before the build, so they are constraints with fixtures and not
  criteria. AC-5, AC-6, AC-12 and AC-13 show the must-trigger side in a form that fails today: the finding moves to
  the first mock that counts, or appears where a base mock used to excuse it.
- The first half of AC-19's outcome (the call without the option equals today's output) holds today; the criterion
  as a whole fails before the build on its second half.
- AC-18 accepts both results on the large inputs: no finding, or the one finding today's rule gives when a lookup
  is stopped before it decides. Its control, small enough to be decided under any bound, is what fails before the
  build. Its sizes (N = 100 and 400, 120 and 100 parts) keep each line under 400 characters, each dotted name under
  500 and the source text under 524288 bytes; they were not timed.
- AC-17 uses `constructor`, `toString`, `__proto__` and `hasOwnProperty`: valid Python identifiers that a plain
  JavaScript object inherits.
- AC-21 runs the Action's `run()` on a temporary git repository with the test harness the Action's tests have
  (`packages/action/test/harness.ts`), as `ac-long-line-cut-action.test.ts` does today.
- The project's `test` script (`vitest run`) runs every criterion at the `unit` and `integration` levels. A
  criterion is "integration" when it runs the Python index and `check()`, or the CLI or the Action in a temporary
  repository, as the existing TI12 tests do. No criterion needs an end-to-end run.
- The long-line rule's exception for the threat-model table rows is this SPEC's reading: a Markdown table row
  cannot be wrapped, and `TEST_INTEGRITY_TEXT_TRUNCATED` is about files a test-integrity signal reads.
- The "Needs a person" entry was never among the criteria. It is written there directly, in the shape that section
  has, because the addendum says the `AGENTS.md` sentence is left for a person.
- not checked: criteria that need a write no plan may scope (UNUSABLE too-many-tokens)
- That check stops at 64 path-like tokens and the 24 criteria hold 92. Run by this stage on copies of this SPEC
  that each held six of the criteria (AC-1 to AC-6, AC-7 to AC-12, AC-13 to AC-18, AC-19 to AC-24), it listed no
  criterion in any of the four.

## Needs a person

- AC-25 — Given `AGENTS.md` at HEAD When its Layout line for `packages/node-io` is read Then it says that the
  `python3` subprocess also parses the changed Python source files, and that `gatherSources()` also reads those
  files at `HEAD`. No plan in this project may scope a write to `AGENTS.md`, so a person edits that line after the
  change lands.

## Success Metrics

- After the pull request is open, the Python corpus re-run with TI12 forced to `block` (the CORE-618 policy) shows
  no TI12 finding on python-poetry/poetry#10769, #10809 and #10931, and every TI12 row it does give is reviewed
  into `docs/precision/core-643/` and a `docs/PRECISION.md` section. This is outside the loop.
