---
spec_id: ti12-py-review-fixes
spec_content_hash: 005f29bf63b98013811a1513122b25011dbba3c8f4d5c81ac8b265dedb50afff
applied_lessons: none
---

## Approach

ADVISORY: model work. It is derived from the Approved SPEC and from a read of the tree at `79902cf8` made during this run.

The five gaps all live in one lookup, `packages/core/src/signals/pythonDefinitions.ts`, and in what the Python index gives
it. The plan changes the lookup's internal answer from "a file id" to "counts / does not count". With that one change
in place, each of R1 to R5 becomes a small local rule:

- **R5, identity.** Today `lookupIn`, `decide` and `followBinding` return the id of the last changed file they reached,
  and that id becomes the mock's target. After the change they return `true` (the mock counts), `false` (proven
  unchanged or outside the changed code) or `"exhausted"`. The memo stores booleans. `resolveMockTarget` returns
  `hit.id`, the file the patch target's module prefix names (the first `resolvePythonModule` hit, which is what the module
  search alone gave before the pull request), when the answer is `true`. It returns `null` when the answer is `false`.
  `detectTI12` is unchanged in code: a mock that does not count is already left out of both sides by `targetsOf`, and
  the detail already names `files.paths[target]`. The capped-rest path (`capScan` gives `"capped"`) already returns
  `hit.id`.
- **R1, another source root.** A new pure module, `packages/core/src/signals/pythonModuleSuffixes.ts`, builds, in one
  pass over the diff, a reversed trie of the module paths of every non-deleted diff entry whose path ends in `.py`.
  Every such entry counts, whether or not it is test-named and whether or not its segments are identifiers (only its
  path and status are read). The module path is the path without `.py`; a trailing `__init__` segment is dropped, so
  the module is the directory. At most the last `MAX_LOOKUP_PARTS` (32) segments go in, last segment first. A query
  asks whether some prefix of a target, of length `shortest` to `target.length`, is a suffix of a recorded module path:
  for each length L it walks the parts L-1 down to 0 from the root. It charges `part.length + STEP_UNITS` per step
  through the lookup's `charge` and returns `"exhausted"` when a charge is refused. In `followBinding`, a
  `resolvePythonModule` miss (`hit === null`) is no longer `false`. It is `true` when the query finds such a path and
  `false` only when none exists. The query uses the same `target` and `shortest` the module search just used, so every
  module the layout guess tried is tested under every root. It holds for every binding shape (plain, aliased, `from`,
  relative); see Risks.
- **R2, a member the class body does not define.** In `definitionCounts`, a class whose members hold no candidate for
  `rest[i]` no longer returns `false`. It returns whether a changed line lies inside the class's lines but outside the
  lines of every direct member (`def`, `async def` or nested `class`, decorators included per R3). The gaps are the
  class start to the first member's start minus 1, then between members, then the last member's end plus 1 to the
  class end. `holdsChangedLine` is asked once per gap, so `"all"` (an added file, or a bare rename) is `true` at once.
  The answer is memoized per class definition in the file's tables. Each gap scanned is charged `STEP_UNITS`, and a
  cached answer is charged `STEP_UNITS`.
- **R3, decorator lines.** The index script gives a definition's `line` as the line of its first decorator's `@` (the
  lowest decorator expression line, moved up while the line above ends with a backslash, for the rare `@\`
  continuation). It does this for top-level definitions and for class members alike. A definition with no decorator
  keeps its `def` or `class` line. Core needs no code change for R3, only the corrected doc comment of
  `PythonSourceDefinition.line`. The R2 gaps get it for free.
- **R4, names bound again.** The script gives, per parsed source entry, a new list `rebound`. It holds, once each in
  source order, every name bound at module scope by a statement other than a top-level `import`, `from … import`,
  `def`, `async def` or `class`:
  - the targets of `Assign`, `AugAssign` and `AnnAssign`, as plain names, through tuple, list and starred unpacking;
  - `for` / `async for` targets, `with … as` targets, `except … as` names and `del` targets;
  - the names of every `import`, `from … import`, `def`, `async def` and `class` nested under a module-level `if`,
    `try` (and `try*` where `ast.TryStar` exists), `with`, `for` and `while`, with their `else` / `finally` blocks;
  - `match` case bodies and capture names where `ast.Match` exists, read through `getattr` so the script stays 3.8
    grammar;
  - module-level walrus targets, found by `ast.walk` over the non-body expression fields of each module-scope
    statement (an over-collection inside a lambda only reports more, which the governing rule allows).
  The walk uses an explicit stack (never recursion), descends into compound-statement bodies at module scope, and
  never descends into a `def` or `class` body. A star import anywhere at module scope, nested ones included, sets
  `star`. If the list holds more than `MAX_REBOUND` (65,536) names, or any name longer than `MAX_NAME` (500 UTF-16
  units), the script refuses the source as `too-large`, never cuts it. Core reads `rebound` as an optional key of a
  parsed entry. A non-array value, a non-string entry or an empty string is `bad-output`, as every other field is. A
  list longer than `MAX_PYTHON_REBOUND_NAMES` (65,536, checked before any entry is read), or an entry longer than
  `MAX_TEST_NAME_CHARS` (500 UTF-16 units), makes that one entry `{ parsed: false, reason: "too-large" }`: a source not
  read, while the rest of the output is still used (AC-2). The key is optional so that today's raw entries, and the
  existing tests that build them, stay valid; the script always writes it. In `decide`, before defs and bindings are
  tried, a file with `star` set, or whose rebound set holds the name looked up, answers `true`. This applies in the
  first file and in every file a hop reaches.

Everything the lookup cannot decide keeps answering `true`, as today. The only paths that answer `false` are the four
proven ones the SPEC names: the patched definition holds no changed line (with decorators); a member found and
unchanged; a class with no changed line outside its members, for a non-member; and a followed module that no changed
path ends with (R1). The layout guess itself, the hop count, the `.object` forms, the caps and the budget are
unchanged. So is the JS/TS path: `resolveMockTarget` hands a non-Python mock to `resolveMock` exactly as today.

Docs: `docs/LIMITS.md` "What TI12 misses" is rewritten for R1 to R5 (AC-3), keeping every phrase the earlier docs test
looks for. In `docs/THREAT-MODEL.md`, residual 20 (wrapped prose) gains a sentence on the `rebound` list. Rows A1 and C3
are single lines of several thousand characters, so editing them would break the SPEC's 400-character rule; they stay
as they are. Their words ("definitions and imports", parsed only) remain true.

## Applied lessons

- none: `node pharn/floor/check-lessons-index.mjs . --verdict` gave `NO_CANON` this run, so this project has no promoted
  lessons in a memory-bank yet.

## Steps

1. **Index script, R3 and R4** (`packages/node-io/src/pythonIndexScript.ts`).
   - Add `MAX_REBOUND = 65536` as a line of its own next to `MAX_SOURCE_ENTRIES`, with a comment saying it matches core's
     `MAX_PYTHON_REBOUND_NAMES`.
   - Add `definition_start(node, lines)`: the minimum decorator `lineno`, moved up while the previous physical line ends
     with a backslash, or `node.lineno` when there is no decorator.
   - In `source_definitions`, write `"line": definition_start(node, lines)`. Pass the normalized text's lines in from
     `source_build`, which already normalizes CRLF and CR to LF.
   - Add `source_rebound(tree)`. It returns `(names, star)` or `(None, star)` past a cap, using the walk described in
     the Approach: an explicit stack of `(statement, nested)` pairs, and an explicit stack for target unpacking.
   - In `source_build`, combine the star flags (`star = star or nested_star`), refuse `too-large` when
     `source_rebound` gives `None`, and emit `{"parsed": True, "defs": …, "binds": …, "star": …, "rebound": …}`.
   - Keep the script free of backslashes and backticks (`chr(92)` for a backslash, as the file already does for line
     feeds). Use nothing newer than Python 3.8 grammar: no walrus, no `match` statement, and `getattr(ast, "Match", None)`,
     `getattr(ast, "TryStar", None)` and `getattr(ast, "MatchAs", None)` for the newer node types.
   - Update the module doc comment and the `source_bindings` docstring: the script now gives `rebound`, `star` covers
     nested star imports, and `line` is the first decorator line.
2. **Core types and the raw check** (`packages/core/src/testIndex/pythonTypes.ts`,
   `packages/core/src/testIndex/pythonSourceRaw.ts`).
   - Export `MAX_PYTHON_REBOUND_NAMES = 65_536`.
   - Add `rebound?: string[]` to the parsed `PythonSourceIndexResult`, with a doc comment: the names bound at module
     scope by other statements; absent when the output did not carry the key.
   - Correct the doc comments of `PythonSourceDefinition.line` (the first decorator line, else the `def` or `class`
     line) and of `starImport` (TI12 reads it now; a nested star import sets it).
   - In `mapSourceEntry`, pass `["rebound"]` as `checkKeys`'s `optional`. When the key is present, apply this order:
     not an array is `bad`; longer than the cap returns the `too-large` refusal without reading entries; then each
     entry is checked with `checkString`, where an empty string is `bad`; after the scan, any entry over 500 UTF-16 units
     returns the `too-large` refusal. Otherwise attach `rebound` to the parsed result.
   - The refusal is built only after `defs`, `binds` and `star` passed their strict checks, so a malformed entry is
     still `bad-output`.
3. **Suffix index** (new `packages/core/src/signals/pythonModuleSuffixes.ts`).
   - `moduleSuffixIndex(diff: readonly DiffFile[]): ModuleSuffixIndex` is the reversed trie of `Map`s described in the
     Approach. Each path is split once and at most 32 segments are inserted, so the build is linear in the diff's
     paths and is not charged.
   - `endsWithModule(index, parts, shortest, charge): boolean | "exhausted"` is the query.
   - No I/O, no regular expression. Names are `Map` keys, so `__proto__` and the like are ordinary.
4. **Lookup** (`packages/core/src/signals/pythonDefinitions.ts`).
   - `FileTables` gains `star: boolean`, `rebound: Set<string>`, `children: Map<number, Definition[]>` (the direct
     members of each class, ordered by start line once at build) and `ownChanged: Map<number, boolean>` (the R2 memo).
   - `PythonSourceLookup` gains `suffixes: ModuleSuffixIndex`, built in `pythonSourceLookup` from `diff`. Building costs
     no charge, so `spent` stays 0 for a call with no mock.
   - `lookupIn`, `decide` and `followBinding` return `boolean | "exhausted"`, and the memo is `Map<string, boolean>`.
   - `decide` answers `true` for star, for a rebound name, and for a name not found.
   - `definitionCounts` applies the R2 gap rule (`classOwnChanged`) when no member candidate exists.
   - `followBinding` answers `true` past `MAX_HOPS` or a cap. On `hit === null` it answers with `endsWithModule(…)`. The
     same-file `from . import near` case and the climb above the root stay `false`. It answers `true` when
     `hit.k === target.length`, and otherwise recurses.
   - `resolveMockTarget` maps the answer to `hit.id`, `null` or `"exhausted"`.
   - Rewrite the doc comments that describe the replaced behaviours: the header paragraph "A name bound again", the
     `MAX_LOOKUP_*` note "naming the file reached", the `resolveMockTarget` doc "with the last changed file the lookup
     reached", and the `LOOKUP_BUDGET_UNITS` estimate. The estimate gains one suffix query per followed binding with no
     module hit, at most 528 steps, and one gap scan per class per call.
5. **TI12 doc** (`packages/core/src/signals/ti12.ts`). Only the `detectTI12` doc comment changes. A Python finding names
   the changed file the patch target's module prefix names, and whether the mock counts is decided by the definition
   rule. No code change is expected; if the build finds one is needed, it stays inside this file.
6. **Fixture cases** (34 files under `fixtures/test-integrity/TI12/`, listed in `## Files`). Each case is a modified
   test file that existed at base and gains one patch call, plus HEAD text for every changed `.py` file and a
   `change.diff` in the `--unified=0` shape of the existing cases. A file the diff adds uses `new file mode 100644` and
   `--- /dev/null`. Each sketch below gives the source text at HEAD and the changed lines.
   - `warn-py-import-other-root`:
     - Test: `tests/test_cart.py` gains `    mocker.patch("app.cart.compute")` on line 3.
     - `app/cart.py`: `from pricing.core import compute`, two blank lines, then `def total(xs):` /
       `    return compute(sum(xs))`. Line 5 changed.
     - `libs/pricing/pricing/core.py`: `def compute(value):` / `    return round(value, 2)`. Line 2 changed.
   - `warn-py-class-attribute`:
     - Test: `tests/test_mod.py` gains `    mocker.patch("pkg.mod.Client.timeout", 1)` on line 3.
     - `pkg/mod.py`: `class Client:` / `    timeout = 30` / blank / `    def get(self, url):` / `        return url`.
       Line 2 changed (`timeout = 10` becomes `timeout = 30`).
   - `warn-py-class-attribute-added`:
     - Test: `tests/test_new.py`, whose base is `from unittest.mock import patch`, two blank lines, `def test_box():`,
       `    assert True`. It gains `    patch("pkg.new.Box.limit")` on line 6.
     - `pkg/new.py` is added (`@@ -0,0 +1,5 @@`): `class Box:` / `    limit = 3` / blank / `    def size(self):` /
       `        return self.limit`.
   - `warn-py-decorator-line`:
     - Test: `tests/test_cart.py`, with the same base shape as above (`test_price`), gains `    patch("app.cart.price")`
       on line 6.
     - `app/cart.py`, 12 lines: `from functools import lru_cache`, blank, `from app.retry import retry`, two blanks,
       `def total(items):` / `    return sum(price(item) for item in items)`, two blanks, line 10 `@retry(times=0)`,
       line 11 `def price(item):`, line 12 `    return item.cost`. The only hunk is `@@ -10 +10 @@`
       (`-@lru_cache(maxsize=128)` / `+@retry(times=0)`).
   - `warn-py-star-import`:
     - Test: `tests/test_mod.py` gains `    mocker.patch("pkg.mod.dumps")` on line 3.
     - `pkg/mod.py`: `from json import dumps` / `from pkg.impl import *` / two blanks / `def save(data):` /
       `    return dumps(data, sort_keys=True)`. Line 6 changed.
   - `warn-py-rebound-assign`:
     - Test: as above, patching `pkg.mod.get`.
     - `pkg/mod.py`: `from requests import get`, blank, `from pkg.retry import wrap`, blank, `get = wrap(get)`, two
       blanks, `def fetch(url):` / `    return get(url, timeout=5)`. Line 9 changed.
   - `warn-py-rebound-under-if`:
     - Test: as above, patching `pkg.mod.dumps`.
     - `pkg/mod.py`: `from json import dumps`, blank, `FAST = True`, blank, `if FAST:` / `    from pkg.fast import dumps`,
       two blanks, `def save(data):` / `    return dumps(data, sort_keys=True)`. Line 10 changed.
   - `warn-py-mock-other-module`:
     - Test: `tests/test_mod.py`, whose base is `from unittest.mock import patch`, two blanks, `def test_helper():`,
       `    with patch("pkg.impl.other"):`, `        assert True`. At HEAD it keeps those lines and gains
       `    patch("pkg.mod.helper")` on line 7.
     - `pkg/mod.py`: `from pkg.impl import helper`, two blanks, `def run(x):` / `    return helper(x) + 1`. Line 5
       changed.
     - `pkg/impl.py`: `def helper(x):` / `    return x * 2`, two blanks, `def other(x):` / `    return x * 3`. Two hunks:
       lines 2 and 6.

   In the three R4 cases, no source file other than `pkg/mod.py` is part of the change. Before writing the AC tests,
   `/pharn-test` checks that each case holds what AC-1 describes. The build writes the cases to the sketches above;
   wording may differ where AC-1 does not fix it.
7. **Correct the existing tests that pin a replaced behaviour.** The PR description names each one and the reason.
   Nothing is skipped or deleted.
   - `packages/core/test/ti12-python-definitions.test.ts`:
     - R4: the row "a name defined beside a star import is decided by its lines" now expects `[MOD]`.
     - R5: these rows now name `pkg/a.py`, `pkg/mod.py` or the module-prefix file instead of the last file reached:
       the three-hop and four-hop chain, the changed `pkg/other.py`, the sibling `from . import near`, and the four
       plain-import rows (`a/b.py`, `a/__init__.py`, `a/b/__init__.py`).
     - The title "does not count an inherited method, a class attribute or an attribute of a function" is reworded:
       the changed line lies inside a method. Its rows are kept unchanged. One row is added: a class attribute
       reported when the changed line lies outside the methods.
   - `packages/node-io/test/ti12-python-fixtures.test.ts`: `warn-py-import-hop` now names `pkg/__init__.py` (R5).
   - `packages/node-io/test/ac-core643-pydef3-fixtures.test.ts`, AC-4: the case keeps its warning and now names
     `pkg/__init__.py` and not `pkg/core.py`. The title is reworded to match (R5).
   - `packages/node-io/test/ac-core643-pydef3-import-hops.test.ts`, AC-10 and AC-11: the findings name the
     module-prefix file (`pkg/mod.py`, `pkg/__init__.py`, `pkg/a.py`) and not the file reached (R5). The titles are
     reworded.
   - `packages/node-io/test/ac-core643-pydef3-repeated-names.test.ts`, AC-16: each of the three rebound variants now
     gives one TI12 naming `pkg/dup.py`. The far-then-helper run gives one finding at the first call's line, naming
     `pkg.dup.far` (R4). The title is reworded.
   - `packages/node-io/test/py-index-sources-script.test.ts`: the decorated `total` now has `line: 3` (R3). The title
     "decorators outside" is reworded.
8. **New unit tests** (build-written, beside the AC tests):
   - `packages/core/test/python-module-suffixes.test.ts`: the suffix index over test-named paths, non-identifier
     segments, `__init__.py`, deleted and renamed entries, the 32-segment cut, budget exhaustion, and `__proto__` as a
     segment.
   - `packages/core/test/ti12-python-review-fixes.test.ts`: hand-built sources for each of R1, R2, R4 and R5, including:
     - R1: a relative and a plain import; no suffix match keeps `[]`.
     - R2: a nested class; an added file; a member under `if` in a class body; the changed line inside a method keeps
       `[]`.
     - R4: star and rebound in a file reached by a hop.
     - R5: base and head reaching the same file through different prefixes.
     - The marker `"exhausted"` from a suffix walk.
   - `packages/core/test/ti12-python-review-fixes-growth.test.ts`: `measureGrowth` over many non-member patches of one
     class with many members (the R2 memo), and over many unresolvable bindings against many long changed paths (R1).
   - `packages/core/test/py-index-source-rebound-raw.test.ts`: the `rebound` key absent, present, wrong type,
     non-string entry, empty entry, over the count cap and over the length cap.
   - `packages/node-io/test/py-index-sources-rebound.test.ts`: the real script on every statement form of R4, a nested
     star, decorator start lines (top-level, member, class, `@` with a backslash continuation), the cap refusal
     (through a script whose `MAX_REBOUND` line is replaced by a small value, the `patched()` technique of
     `py-index-sources-budgets.test.ts`), and the line `MAX_REBOUND = 65536` present once and equal to core's constant.
   - Test titles never place an opening `if` and its parenthesis beside the word Python.
9. **Docs.**
   - `docs/LIMITS.md`, "What TI12 misses": rewrite the intro sentence on findings (a finding names the changed file the
     patch target's module prefix names; drop "can name another file, the one that holds the patched definition").
     Rewrite these bullets:
     - "A name bound by a top-level assignment, or behind a star import": reported, with the words `top-level
       assignment` and `star import` kept.
     - "Class attributes and inherited methods": a class attribute or another member the class body does not define is
       reported when a changed line lies in the class outside its methods and nested classes, or when the file is
       added; an inherited member stays a miss.
     - "Decorator lines": a definition's lines start at its first decorator line, so such an edit is reported.
     - "A name bound again": reported, with the words `bound again` kept.
     - "Python layout guesses" (or the re-export bullet): a patch of an imported name is reported when a changed Python
       file's path ends with the imported module's path and the layout guess does not name that file.
     Keep "Names made at run time". Keep every phrase `ac-core643-pydef3-docs.test.ts` AC-22 looks for: `patched
     definition`, `top-level assignment`, `star import`, `could not be read`, `three import hops`, `re-exported`, `class
     attribute`, `decorator lines`, `at run time`, `bound again`, `best effort`.
   - `docs/THREAT-MODEL.md`, residual 20: add one or two wrapped sentences. The script also gives, per changed source
     file, the other names bound at module scope. Core caps that list at 65,536 names of at most 500 UTF-16 units and
     reads a source whose list is over a cap as not read. Do not edit the A1 or C3 rows.
10. **Gates.**
    - Run `pnpm build` (rebuilds `packages/action/dist/index.js`), `pnpm lint`, `pnpm test`, and `pnpm exec biome
      check` on the changed and new test files, named one by one.
    - Check that every added or changed line of the diff is shorter than 400 characters, the dist included, with a
      read-only one-liner over `git diff -U0`.

## Files

- `packages/node-io/src/pythonIndexScript.ts` — R3 first-decorator `line`; R4 `rebound` list, nested star into `star`, `MAX_REBOUND` and its too-large refusal; doc comments
- `packages/core/src/testIndex/pythonTypes.ts` — `MAX_PYTHON_REBOUND_NAMES`, optional `rebound` on a parsed source result, corrected docs of `line` and `starImport`
- `packages/core/src/testIndex/pythonSourceRaw.ts` — the optional `rebound` key checked strictly; an over-cap list or name makes that source a `too-large` refusal (unread)
- `packages/core/src/signals/pythonModuleSuffixes.ts` — new: the reversed trie of changed `.py` module paths from the diff and the charged suffix query (R1)
- `packages/core/src/signals/pythonDefinitions.ts` — boolean lookup answers mapped to the module-prefix id (R5); R1 suffix check on a followed miss; R2 class-own-lines rule; R4 star and rebound; doc comments
- `packages/core/src/signals/ti12.ts` — doc comment of `detectTI12`: a Python finding names the module-prefix file
- `docs/LIMITS.md` — "What TI12 misses" rewritten for R1 to R5 (AC-3)
- `docs/THREAT-MODEL.md` — residual 20 gains the `rebound` list and its caps; rows A1 and C3 untouched
- `packages/action/dist/index.js` — rebuilt with `pnpm build`
- `packages/core/test/ti12-python-definitions.test.ts` — corrected rows (R4 star, R5 names), reworded title, one added class-attribute row
- `packages/node-io/test/ti12-python-fixtures.test.ts` — `warn-py-import-hop` names `pkg/__init__.py` (R5)
- `packages/node-io/test/ac-core643-pydef3-fixtures.test.ts` — AC-4 names `pkg/__init__.py`, not `pkg/core.py` (R5)
- `packages/node-io/test/ac-core643-pydef3-import-hops.test.ts` — AC-10 and AC-11 name the module-prefix file (R5)
- `packages/node-io/test/ac-core643-pydef3-repeated-names.test.ts` — AC-16 rebound variants now warn (R4)
- `packages/node-io/test/py-index-sources-script.test.ts` — the decorated `total` starts on line 3 (R3)
- `packages/core/test/python-module-suffixes.test.ts` — new unit tests of the suffix index
- `packages/core/test/ti12-python-review-fixes.test.ts` — new hand-built lookup tests for R1, R2, R4, R5
- `packages/core/test/ti12-python-review-fixes-growth.test.ts` — new `measureGrowth` tests for the R2 memo and the R1 query
- `packages/core/test/py-index-source-rebound-raw.test.ts` — new raw-output tests of the `rebound` key
- `packages/node-io/test/py-index-sources-rebound.test.ts` — new real-script tests of `rebound`, nested star, decorator lines and the pinned cap line
- `fixtures/test-integrity/TI12/warn-py-import-other-root/change.diff` — R1 case diff
- `fixtures/test-integrity/TI12/warn-py-import-other-root/base/tests/test_cart.py.txt` — base test
- `fixtures/test-integrity/TI12/warn-py-import-other-root/head/tests/test_cart.py.txt` — head test, adds the patch call
- `fixtures/test-integrity/TI12/warn-py-import-other-root/head/app/cart.py.txt` — `from pricing.core import compute`
- `fixtures/test-integrity/TI12/warn-py-import-other-root/head/libs/pricing/pricing/core.py.txt` — changed `compute`
- `fixtures/test-integrity/TI12/warn-py-class-attribute/change.diff` — R2 case diff
- `fixtures/test-integrity/TI12/warn-py-class-attribute/base/tests/test_mod.py.txt` — base test
- `fixtures/test-integrity/TI12/warn-py-class-attribute/head/tests/test_mod.py.txt` — head test, adds the patch call
- `fixtures/test-integrity/TI12/warn-py-class-attribute/head/pkg/mod.py.txt` — `class Client` with the changed `timeout = 30`
- `fixtures/test-integrity/TI12/warn-py-class-attribute-added/change.diff` — R2 added-file case diff
- `fixtures/test-integrity/TI12/warn-py-class-attribute-added/base/tests/test_new.py.txt` — base test
- `fixtures/test-integrity/TI12/warn-py-class-attribute-added/head/tests/test_new.py.txt` — head test, adds the patch call
- `fixtures/test-integrity/TI12/warn-py-class-attribute-added/head/pkg/new.py.txt` — added `class Box` with `limit`
- `fixtures/test-integrity/TI12/warn-py-decorator-line/change.diff` — R3 case diff, only line 10 changed
- `fixtures/test-integrity/TI12/warn-py-decorator-line/base/tests/test_cart.py.txt` — base test
- `fixtures/test-integrity/TI12/warn-py-decorator-line/head/tests/test_cart.py.txt` — head test, adds the patch call
- `fixtures/test-integrity/TI12/warn-py-decorator-line/head/app/cart.py.txt` — `@retry(times=0)` on line 10 above `def price`
- `fixtures/test-integrity/TI12/warn-py-star-import/change.diff` — R4 star case diff
- `fixtures/test-integrity/TI12/warn-py-star-import/base/tests/test_mod.py.txt` — base test
- `fixtures/test-integrity/TI12/warn-py-star-import/head/tests/test_mod.py.txt` — head test, adds the patch call
- `fixtures/test-integrity/TI12/warn-py-star-import/head/pkg/mod.py.txt` — `from json import dumps` then `from pkg.impl import *`
- `fixtures/test-integrity/TI12/warn-py-rebound-assign/change.diff` — R4 assignment case diff
- `fixtures/test-integrity/TI12/warn-py-rebound-assign/base/tests/test_mod.py.txt` — base test
- `fixtures/test-integrity/TI12/warn-py-rebound-assign/head/tests/test_mod.py.txt` — head test, adds the patch call
- `fixtures/test-integrity/TI12/warn-py-rebound-assign/head/pkg/mod.py.txt` — `from requests import get` then `get = wrap(get)`
- `fixtures/test-integrity/TI12/warn-py-rebound-under-if/change.diff` — R4 under-if case diff
- `fixtures/test-integrity/TI12/warn-py-rebound-under-if/base/tests/test_mod.py.txt` — base test
- `fixtures/test-integrity/TI12/warn-py-rebound-under-if/head/tests/test_mod.py.txt` — head test, adds the patch call
- `fixtures/test-integrity/TI12/warn-py-rebound-under-if/head/pkg/mod.py.txt` — `from json import dumps` then `if FAST:` with `from pkg.fast import dumps`
- `fixtures/test-integrity/TI12/warn-py-mock-other-module/change.diff` — R5 case diff
- `fixtures/test-integrity/TI12/warn-py-mock-other-module/base/tests/test_mod.py.txt` — base test patching `pkg.impl.other`
- `fixtures/test-integrity/TI12/warn-py-mock-other-module/head/tests/test_mod.py.txt` — head test, keeps it and adds `patch("pkg.mod.helper")`
- `fixtures/test-integrity/TI12/warn-py-mock-other-module/head/pkg/mod.py.txt` — `from pkg.impl import helper`
- `fixtures/test-integrity/TI12/warn-py-mock-other-module/head/pkg/impl.py.txt` — changed `helper` and `other`

### Explicitly not touched

- `schema/report.v2.json` — no field, code or setup kind changes (AGENTS.md rule 2)
- `CHANGELOG.md` — the Unreleased CORE-643 line stays true and gains no heading
- `docs/checks/test-integrity.md` — its TI12 row and sentence stay true
- `docs/PRECISION.md` — the TI12 corpus re-run (D7) comes after the code is settled
- `packages/core/src/signals/mockTargets.ts` — the layout guess, the module search and the JS/TS resolution are unchanged
- `packages/core/src/check.ts` — the wiring of sources and ranges is unchanged
- `packages/node-io/src/pythonIndex.ts` — source results pass through unchanged
- `packages/node-io/src/gatherSources.ts` — which files are read is unchanged
- `packages/core/test/ac-core643-pydef3-docs.test.ts` — expected to pass unchanged
- `packages/node-io/test/ac-core643-pydef3-first-mock.test.ts` — expected to pass unchanged
- `packages/node-io/test/ac-core643-pydef3-no-finding.test.ts` — expected to pass unchanged
- `packages/node-io/test/ac-core643-pydef3-growth.test.ts` — expected to pass unchanged
- `packages/core/test/py-index-source-raw.test.ts` — the `rebound` key is optional, so its entries stay valid
- `pharn/features/ti12-py-changed-definition-3/AC-TESTS.lock.json` — the earlier run's record, never edited

## Acceptance mapping

- **AC-1** (eight fixture cases, one warn TI12 each, in modes `warn` and `block`, naming the module-prefix file):
  - `warn-py-import-other-root` warns through the R1 suffix query: `pricing/core` is a suffix of
    `libs/pricing/pricing/core.py`.
  - `warn-py-class-attribute` warns through the R2 gap rule (line 2 lies outside `get`), and
    `warn-py-class-attribute-added` warns through the same rule on an added file (`"all"`).
  - `warn-py-decorator-line` warns through R3 (`price` starts on line 10).
  - `warn-py-star-import`, `warn-py-rebound-assign` and `warn-py-rebound-under-if` warn through R4 (`star`; `get` and
    `dumps` in `rebound`).
  - `warn-py-mock-other-module` warns through R5. The head mock's target is `pkg/mod.py`, which the base target
    `pkg/impl.py` does not excuse, and the detail names `pkg/mod.py` only.
  - TI12 stays `warn` in every mode, and `TEST_INTEGRITY_TI12` comes from the existing message path. The cases are read
    by the real interpreter through node-io's `indexPythonSources`.
- **AC-2** (an over-cap `rebound` list or name makes that source unread, and the rest is still used): Step 2's
  per-entry refusal. `pkg/mod.py` becomes `{ parsed: false, reason: "too-large" }`, so `decide` answers `true` and the
  finding names `pkg/mod.py`. `pkg/other.py` stays parsed, and its unchanged `helper` gives no signal.
- **AC-3** (the LIMITS section): Step 9's rewrite, with the presence and absence of each phrase the criterion lists. The
  inherited-member and run-time-name entries are kept.
- **Constraints:**
  - The proven no-finding cases stay. In `pass-py-imported-class` no changed path ends with `httpx`. In
    `pass-py-other-method` the member is found and unchanged. `pass-py-stdlib-spy` and `pass-py-third-party` have no
    suffix match or no module hit.
  - Every existing `warn-` case still warns; `warn-py-import-hop` now names `pkg/__init__.py`.
  - JS/TS, schema, codes and inputs are untouched.
  - Core stays pure, with no new dependency.
  - The script stays Python 3.8 grammar, parse-only.
  - The new list is checked strictly with a count cap and a UTF-16 length cap.
  - The lookup stays under the fixed budget, and growth is measured with `measureGrowth`.
  - No test is weakened. The corrected tests are listed in Step 7 for the PR description.
  - The AC files use the prefix `ac-core643-fix-`.
  - Lines stay under 400 characters (Step 10).
  - `packages/action/dist` is rebuilt.

## Risks & open questions

- **R1 is wider than the binding's own module (advisory choice).**
  - The suffix query tests every prefix the module search tried, from the module the statement names up to the whole
    followed name. It applies to relative imports too, although their path is exact. Both choices only report more,
    which the governing rule allows. For example, `from .core import X` in `pkg/__init__.py` is reported when some
    unrelated `vendor/pkg/core.py` changed.
  - The precision cost is expected to be small. The D7 corpus re-run will show it.
- **A class member that is defined with `def` and also bound again in the class body** (`run = deco(run)` at class level)
  is still read through its `def` alone. The changed line lies outside every method, but the member is found, so R2
  does not apply.
  - The SPEC scopes R4 to the module's top level and R2 to members the class body does not define, so this plan does
    not cover the case.
  - It is a drop without proof of the same kind as R4, so it is flagged for the human. Covering it means one more SPEC
    line.
- **Decorator with a `@\` continuation.** The start line is moved up across lines that end with a backslash. A comment
  or string between `@` and the expression cannot occur in valid syntax, so no other spelling is expected.
- **Memory of the suffix index.** At most 32 nodes per changed `.py` path, built in one pass. The diff has no input size
  cap (the existing THREAT-MODEL residual), so a huge diff costs memory linearly, as today's changed-file index does.
- **Budget estimate.** The `LOOKUP_BUDGET_UNITS` doc comment's numbers are estimates and will be restated. A worst-case
  suffix query at the caps charges about 32,000 units, so about 1,000 such queries fit before the all-or-nothing
  fallback to the module search, which only reports more.
- **The `rebound` key is optional in core.** An output without it reads as "no names bound again". The shipped script
  always writes it, and the key is optional only so that today's raw entries (and the existing tests that build them)
  stay valid. A hostile interpreter can already write any output (residual 20).
- **AC-1 needs `python3` 3.9 or newer**, and fails without it, never skips, as the existing interpreter tests do.
- **Tests that read every test file or case directory** (AC-18 of `ac-ti06-ti12-docs.test.ts`, title and size rules):
  run the full `pnpm test` and `biome check` before the AC tests are locked, as the SPEC requires.
