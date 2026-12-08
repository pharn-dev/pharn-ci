---
spec_id: ti12-py-round2-fixes
spec_content_hash: "e0eb5a24d00b99f9348c9f9fbae71ae4c2a3cce34284ecb6f17a1c353e0da094"
applied_lessons: none
---

## Approach

ADVISORY: model work. It is derived from the Approved SPEC and from a read of the tree at `fd189fb2` made during this
run (`pythonDefinitions.ts`, `pythonModuleSuffixes.ts`, `mockTargets.ts`, `pythonSourceRaw.ts`, `pythonTypes.ts`, the
source part of `pythonIndexScript.ts`, the TI12 fixtures and the tests that build source data). This is a first plan
(`grill-round current` printed `replan_from: null`). The decisions file the SPEC names was read as data.

The six drops live in the same places as last round: what the index script gives for a changed source file, what core
accepts from it, and the lookup in `packages/core/src/signals/pythonDefinitions.ts`. Each fix is a rule that answers
`true` (the mock counts) where the lookup answers `false` today. Nothing that answers `true` today starts answering
`false`. The four proven `false` answers that stay are: the patched definition holds no changed line; a member that the
class body defines, found and unchanged, in a class whose `rebound` set does not hold it; a member the body does not
define in a class with no base class, keyword or decorator and no changed line outside its members; and a followed
import whose module no changed path names, as a file or as a directory.

- **S1, a package directory.** `moduleSuffixIndex` in `pythonModuleSuffixes.ts` gains a second reversed trie, of
  directories. For every non-deleted diff entry ending in `.py` (test-named or not, any segments), each directory
  prefix of its path (every segment before the file name, cut after the first 1, 2, … segments) is inserted reversed,
  at most its last 32 segments. A node then exists exactly when some changed `.py` path has a directory ending with
  those segments. A new query, `holdsChangedPython(index, parts, count, charge)`, walks `parts[count-1]` down to
  `parts[0]` from that root and answers whether the node exists. It charges `part.length + STEP_UNITS` per step and
  gives `"exhausted"` when a charge is refused. In `followBinding`, once `target` and `shortest` are built and before
  the module search, the module the statement names is asked about. For a `from` or aliased import that module is
  `target[0 … moduleCount)`; for a plain `import a.b` it is `target[0 … shortest)`. A non-plain module of zero parts (a
  relative import from a file at the root) is the root, which holds the importing file, so it answers `true`. Any
  `true` or `"exhausted"` is returned. This holds at every hop, for the importing file itself (the SPEC's assumption:
  `from pkg import X` inside a changed `pkg/mod.py` is reported), and at any depth below the directory.
- **S2, inherited members.** The script gives each class entry `hasBases`: true when the `class` statement has any
  base, any keyword (a metaclass) or any decorator. In `definitionCounts`, a class whose members hold no candidate for
  `rest[i]` answers `true` when `hasBases` is set. Only a class with none keeps last round's gap rule
  (`classOwnChanged`). Base classes are not read.
- **S3, class-body rebinding.** The script gives each class entry `rebound`: the names any statement of the class body
  binds other than a direct `def`, `async def` or `class`. That is the same walk as the module's list, applied to the
  class body: assignment, augmented and annotated assignment targets; `for`, `with`, `except` and `del` targets; walrus
  targets and match captures; and every `def`, `class` and import nested under a class-body `if`, `try`, `with`, `for`
  or `while`. It also holds the names of the body's direct imports, because a class has no binding table. In
  `definitionCounts`, before the members are tried, a class whose `rebound` set holds `rest[i]` answers `true`. This
  covers `get = retry(get)` and a second `def get` under an `if`.
- **S4, module rebinding from functions and attribute targets.** (a) Every `global` statement anywhere in the tree adds
  its names to the module's `rebound` list. The walk is `ast.walk`, which is iterative and is reached only after the
  depth cap. This includes a `global` in a function at any depth and the rarer one in a class body or at module level;
  each only reports more. (b) The module-scope walk that builds `rebound` also collects, from the same targets, each
  attribute chain whose innermost value is a plain name (`A.b`, `A.b.c`) as a dotted string. These go into a new
  source-entry list `reboundAttrs`, found through tuple, list and starred unpacking. It is collected at module scope
  only, at any compound-statement depth, never in a class or function body. In core the list becomes a trie of name
  parts per file. `decide` answers `true` when `rest` starts with a recorded path; this is checked right after
  `star`/`rebound` and before definitions, so it holds in the first file and in every file a hop reaches.
- **S5, strict fields.** Core's check of a parsed source entry requires `rebound` and `reboundAttrs`. It requires
  `hasBases` and `rebound` on every `class` definition entry and refuses them on a `def` entry. A missing key, an extra
  key, `hasBases` that is not a boolean, a list that is not an array, a non-string or empty entry, and an attribute path
  without at least two non-empty dotted parts are each `bad-output` for the whole run. The caps stay as last round set
  them for the module's list and apply to each new list too: more than `MAX_PYTHON_REBOUND_NAMES` entries, or one entry
  over 500 UTF-16 units, makes that one source `{ parsed: false, reason: "too-large" }`. The refusal is decided only
  after every field of the entry passed its strict check, so a malformed field still fails first. The TypeScript types
  make every new field required (`rebound`, `reboundAttrs` on a parsed result; `hasBases`, `rebound` on a class
  definition, through a `def`/`class` union), so no lookup can see an entry without them.
- **S6, check order.** In `followBinding` the "same file, already tried" answer for `from . import near` in a package's
  own `__init__.py` is no longer a bare `false`. Both a module-search miss and the same-file case now answer with the
  suffix query `endsWithModule`. A miss asks from `shortest`; the same-file case asks from `moduleCount + 1`, the
  submodule's path. So a changed test-named module, which the module search does not index but the suffix index does,
  is found before any "already tried" answer is given. Risks explains how S1, asked first, already covers every case
  that reaches this one.

The JS/TS path, the layout guess, the module search, the hop count, the `.object` forms, the name caps and the budget
are unchanged. The budget's doc comment is restated, because new charged work is added: one directory walk of at most
32 steps per followed binding, one attribute-trie walk of at most 32 steps per `decide`, and one set read per class
level.

Docs: `docs/LIMITS.md` "What TI12 misses" drops the entries the six fixes make wrong (inherited members, class-body
rebinding including `run = deco(run)`, a re-export through an untouched package). It keeps every phrase the earlier
docs tests look for. `docs/THREAT-MODEL.md` residual 20 names the module's `rebound` list and its caps today. It gains
the new lists in the same sentence, because it would otherwise no longer agree with the output. Rows A1 and C3 are
untouched.

## Applied lessons

- none: `node pharn/floor/check-lessons-index.mjs . --verdict` printed `NO_CANON` this run, so the project has no
  promoted lessons in a memory-bank yet.

## Steps

1. **Index script** (`packages/node-io/src/pythonIndexScript.ts`). Stay within Python 3.8 grammar (no walrus, no
   `match`) and use no backslash or backtick in the script text. Parse only; nothing in a source is run.
   - Generalize `source_rebound(tree)` into a walker over one statement list,
     `scope_rebound(statements, top_imports, attrs)`, with the same explicit stack.
     - It keeps last round's rules: top-level `def`, `async def` and `class` are skipped; nested ones are added;
       assignment, loop, with, except and del targets are added, and so are walrus targets and match captures; a
       `def` or `class` body is never entered.
     - `top_imports` says whether the list's direct imports are added: false for the module, whose direct imports are
       its `binds`, and true for a class body. A star import nested at module scope still sets the star flag.
     - When `attrs` is a dict, every target the walk reads also goes through a new `attr_paths(target, attrs)`. It
       uses an explicit stack through `Tuple`, `List` and `Starred`, and adds the dotted chain of an `Attribute` whose
       innermost value is a `Name`.
     - The module call passes a dict and the class calls pass `None`.
   - Add `global_names(tree, names)`: one `ast.walk` over the tree that adds the names of every `ast.Global` node to
     the module's ordered dict, after the walk's own names.
   - In `source_definitions`, give each class entry
     `"hasBases": bool(node.bases or node.keywords or node.decorator_list)` and
     `"rebound": scope_rebound(node.body, True, None)` names. Return `None` (too-large) when a class list is past
     `MAX_REBOUND` or holds a name over `MAX_NAME` UTF-16 units. A `def` entry keeps exactly its five keys.
   - In `source_build`, refuse `too-large` when the module's `rebound` or `reboundAttrs` is past `MAX_REBOUND` or
     holds an entry over `MAX_NAME` UTF-16 units. Emit
     `{"parsed": True, "defs": …, "binds": …, "star": …, "rebound": …, "reboundAttrs": …}`.
   - `MAX_REBOUND = 65536` stays one line, written once. It now bounds each list.
   - Correct the module doc comment and the docstrings of `source_definitions` and the walker, which describe the
     replaced output.
2. **Core types** (`packages/core/src/testIndex/pythonTypes.ts`).
   - Split `PythonSourceDefinition` into a union. `{ kind: "def" }` has the five fields. `{ kind: "class" }` adds
     `hasBases: boolean` (a base, keyword or decorator on the `class` statement) and `rebound: string[]` (the names the
     class body binds by statements other than a direct `def` or `class`).
   - Make `rebound: string[]` required on the parsed `PythonSourceIndexResult` and add `reboundAttrs: string[]`.
   - Rewrite the doc comment that says "It is absent when the interpreter's output did not carry the key, which reads
     as no such name". `rebound` now also holds every name a `global` statement declares.
   - The doc of `MAX_PYTHON_REBOUND_NAMES` says it caps each list.
3. **Core raw check** (`packages/core/src/testIndex/pythonSourceRaw.ts`).
   - `PARSED_KEYS` gains `rebound` and `reboundAttrs`. `OPTIONAL_PARSED_KEYS` and the "absent key" branch go.
   - `mapDef` reads `kind` first: an object is required, then `checkString`, then def or class. It then checks keys
     with `DEF_KEYS` for a def and with `CLASS_DEF_KEYS` (`DEF_KEYS` plus `hasBases` and `rebound`) for a class. A
     class gets `checkBool` for `hasBases` and `mapRebound` for its list, and returns a too-large flag rather than
     refusing at once.
   - Add `mapReboundAttrs`, which mirrors `mapRebound`. The order is: not an array is bad; past the count cap is
     too-large, decided before any entry is read; each entry is checked with `checkString`; an entry that is empty or
     has fewer than two parts or an empty part (a single scan, no regular expression) is bad; after the scan, an
     entry over 500 UTF-16 units is too-large.
   - `mapSourceEntry` checks `id`, `parsed`, `defs`, `binds`, `star`, `rebound` and `reboundAttrs` in that order. It
     gathers the too-large flags and returns the refusal only at the end.
4. **Suffix index** (`packages/core/src/signals/pythonModuleSuffixes.ts`).
   - `ModuleSuffixIndex` gains `dirs`, built in the same pass as `root`. The pass is linear in the diff's path
     segments times 32, and it is not charged, as the existing trie is not.
   - Add `holdsChangedPython(index, parts, count, charge): boolean | "exhausted"` with its doc comment.
   - No I/O and no regular expression. Names are `Map` keys, so `__proto__` and its like are ordinary segments.
5. **Lookup** (`packages/core/src/signals/pythonDefinitions.ts`).
   - `Definition` gains `hasBases: boolean` (false for a def) and `rebound: ReadonlySet<string> | null` (null for a
     def). `FileTables` gains `attrs`, a `Map`-of-`Map`s trie of the `reboundAttrs` parts with an end mark, built in
     `tablesFor`.
   - `decide`: after the `star`/`rebound` test, a charged walk of `rest` down the attribute trie answers `true` on
     reaching an end mark. Each step costs `part.length + STEP_UNITS`, and an empty trie costs one `STEP_UNITS`.
   - `definitionCounts` for a class at part `i`: if the class's `rebound` set holds `rest[i]`, answer `true` (one
     charged step). If there is no member candidate, answer `true` when `hasBases` is set, else `classOwnChanged`. If
     there are candidates, proceed as today.
   - `followBinding`: compute the S1 module count, ask `holdsChangedPython`, then search the modules. Answer
     `hit === null` or the same-file case with `endsWithModule` from `shortest` or from `moduleCount + 1`. Then the
     unchanged `hit.k === target.length` and recursion.
   - Rewrite the doc comments that describe replaced behaviour: the "A name bound again" paragraph of
     `pythonSourceLookup`, the case list of `resolveMockTarget`, the doc of `definitionCounts` and of `followBinding`,
     and the `LOOKUP_BUDGET_UNITS` estimate, which gains the three new charged walks.
6. **Fixture cases** (32 files under `fixtures/test-integrity/TI12/`, listed in `## Files`). Each case is a test file
   that existed at base and gains one patch call. It has HEAD text for every changed `.py` file and a `change.diff` in
   the `--unified=0` shape of the existing cases (`index 1111111..2222222 100644`; a source file
   `index 3333333..4444444`, the next one `5555555..6666666`). Every hunk header carries the enclosing name, as the
   existing cases do. The sketches give the HEAD text by line, then the changed lines.
   - `warn-py-inherited-member`:
     - Test: `tests/test_mod.py`, base `from unittest.mock import patch`, two blank lines, `def test_child():`,
       `    assert True`. It gains `    patch("pkg.mod.Child.go")` on line 6 (`@@ -5,0 +6 @@`).
     - `pkg/mod.py`: `class Base:` / `    def go(self):` / `        return 2` / two blank lines / `class Child(Base):` /
       `    def stop(self):` / `        return 0`. Only line 3 changes (`return 1` becomes `return 2`).
   - `warn-py-class-rebound-assign`:
     - Test: as above, gaining `    patch("pkg.mod.Client.get")` on line 6, in `def test_get():`.
     - `pkg/mod.py`: `from pkg.retry import retry` / two blank lines / `class Client:` / `    def get(self, url):` /
       `        return url` / blank / `    get = retry(get)`. Only line 8 changes (`get = retry(get, times=1)` becomes
       `get = retry(get)`).
   - `warn-py-class-rebound-under-if`:
     - Test: as in the previous case.
     - `pkg/mod.py`: `import sys` / two blank lines / `class Client:` / `    def get(self, url):` /
       `        return url` / blank / `    if sys.version_info >= (3, 12):` / `        def get(self, url):` /
       `            return url.strip()`. Only line 10 changes (`return url` becomes `return url.strip()`).
   - `warn-py-reexport-unchanged-package`:
     - Test: `tests/test_cart.py`, base `def test_cart(mocker):` / `    assert True`. It gains
       `    mocker.patch("app.cart.helper")` on line 3.
     - `app/__init__.py` (HEAD text only, part of no diff section): `from .impl import helper`.
     - `app/impl.py`: `def helper(x):` / `    return x * 3`. Line 2 changes.
     - `app/cart.py`: `from app import helper` / two blank lines / `def total(xs):` / `    return helper(sum(xs))`.
       Line 5 changes.
   - `warn-py-self-import-test-named`:
     - Test: `tests/test_mylib.py`, base `from unittest.mock import patch`, two blank lines, `def test_make():`,
       `    assert True`. It gains `    patch("mylib.test_helpers.make")` on line 6.
     - `mylib/__init__.py`: `from . import test_helpers` / blank / `VERSION = "2"`. Line 3 changes.
     - `mylib/test_helpers.py` (base and head text, a modified test-named file): `def make(n):` /
       `    return [n] * 3`. Line 2 changes.
   - `warn-py-global-rebound`:
     - Test: as the first case, gaining `    patch("pkg.mod.price")` in `def test_price():`.
     - `pkg/mod.py`: `def price(item):` / `    return item.cost` / two blank lines / `def fast_price(item):` /
       `    return item.cost * 0.9` / two blank lines / `def use_fast():` / `    global price` /
       `    price = fast_price`. Only line 11 changes.
   - `warn-py-attribute-assign`:
     - Test: as the first case, gaining `    patch("pkg.mod.Client.get")` in `def test_get():`.
     - `pkg/mod.py`: `from pkg.trace import traced` / two blank lines / `class Client:` / `    def get(self, url):` /
       `        return url` / two blank lines / `Client.get = traced(Client.get)`. Only line 9 changes.

   Each case was traced through today's code during this run, and each gives no TI12 today. AC-1: `Child` defines no
   `go` and has no changed line, and `def get` is found and unchanged. AC-2: `app` has no changed `__init__.py`, and
   no changed path ends with `app`; the same-file answer applies to `mylib`. AC-3: `price` is not in today's list, and
   no attribute target is read. Wording may differ from the sketches where the SPEC does not fix it.
   `/pharn-test` checks each case against its criterion before the AC tests rely on it.
7. **Correct the existing tests that pin a replaced behaviour.** None is skipped, weakened or deleted. The PR
   description names each one and the reason.
   - `packages/core/test/py-index-source-rebound-raw.test.ts`: "is optional: an entry without it parses" becomes "is
     required: an entry without it is bad-output" (S5). Its entries gain `reboundAttrs: []`.
   - `packages/core/test/py-index-source-raw.test.ts`: the hand-built entries gain `rebound` and `reboundAttrs`, and
     their class definitions gain `hasBases` and `rebound` (S5 input data).
   - `packages/core/test/ac-core643-fix-rebound-caps.test.ts`, an acceptance test of the earlier run: `entry()` gains
     `reboundAttrs: []` (S5 input data). Its assertions are unchanged.
   - `packages/core/test/ac-core643-fix-docs.test.ts`, an acceptance test of the earlier run:
     - The expectation "a member inherited from a base class stays a miss" becomes "a member the class body does not
       define is reported in a class with a base class (it may be inherited), and no sentence says an inherited member
       is missed". This follows the LIMITS change S2 requires.
     - The title drops "keeps the inherited-member … misses". Every other expectation is unchanged.
   - `packages/core/test/ti12-python-definitions.test.ts`, `ti12-python-definitions-growth.test.ts`,
     `ti12-python-review-fixes.test.ts` and `ti12-python-review-fixes-growth.test.ts`:
     - The hand-built results gain `rebound`, `reboundAttrs` and, on each class, `hasBases` (true where the row models
       a class with a base) and `rebound`.
     - Rows whose expected value changes under S1 or S2 are corrected. Seen this run: the `from . import near` row
       with only `pkg/__init__.py` changed now names `pkg/__init__.py` (S1).
     - In `ti12-python-review-fixes.test.ts`, "keeps a source with no rebound key as one with no name bound again"
       becomes the same check with an empty list, since a source without the key can no longer reach the lookup (S5).
   - `packages/node-io/test/py-index-sources-script.test.ts`: the classes `A` and `B` of the definitions row gain
     `hasBases: false` and `rebound` (`["x"]` for `A`, `[]` for `B`).
   - `packages/node-io/test/ac-core643-pydef3-no-finding.test.ts`:
     - AC-8: `pkg.mod.Installer.close` (inherited, `Installer(Base)`, S2) and `pkg.mod.Installer.timeout` (a class-body
       assignment, S3) now give one warn TI12 naming `pkg/mod.py`. The other three targets still give none. The title
       is reworded.
     - AC-14: the `pkg.near.far` run through `from . import near` in a changed `pkg/__init__.py` now gives one TI12
       naming `pkg/__init__.py` (S1: `pkg` holds a changed file). The two runs beside a `VERSION`-only
       `pkg/__init__.py` still give none. The title is reworded.
     - AC-9 is expected to pass unchanged. Its imports name the modules `pkg.other`, `pkg.near`, `httpx`, `os`,
       `json.decoder` and `a.b`, which are files or absent, never a directory that holds a changed file.
   - `packages/node-io/test/ac-core643-pydef3-repeated-names.test.ts`, AC-17: `pkg.mod.Installer.<name>` for the four
     JavaScript property names now gives one TI12 each (S2, `Installer(Base)`). The same four names on `pkg.mod.Base`,
     a class with no base, are added and give none, so the property-name check keeps a no-finding path. The title is
     reworded.
8. **New tests** (written by the build, beside the AC tests):
   - `packages/core/test/python-module-suffixes.test.ts` gains rows for `holdsChangedPython`:
     - directories at any depth and under another root;
     - test-named and non-identifier paths;
     - a deleted entry left out, and a renamed entry's new path;
     - the 32-segment cut;
     - `__proto__` as a segment;
     - `"exhausted"`.
   - `packages/core/test/ti12-python-round2.test.ts`, hand-built lookups:
     - S1: absolute, relative, plain and aliased imports; the importing file's own package; a deeper directory; a
       later hop; no directory match keeps `[]`.
     - S2: `hasBases` with and without a defined member; a nested class.
     - S3: an assignment, a nested `def` under `if`, and a direct import in the class body.
     - S4: a `global` name; an attribute path matching, longer than, and shorter than `rest`.
     - S6: a test-named submodule reached by the suffix query.
     - The proven `false` answers: `pass-py-other-method` shaped data, and a member found in a class with bases.
   - `packages/core/test/ti12-python-round2-growth.test.ts`: `measureGrowth` over many followed bindings against
     many deep changed paths (the directory walk), many `reboundAttrs` paths, and many class `rebound` names, at N
     and 4N.
   - `packages/core/test/py-index-source-round2-raw.test.ts`: the new keys absent, extra (on a `def`), wrongly typed,
     non-string, empty, a one-part or doubled-dot attribute path, past the count cap and past the length cap. Each
     cap case refuses only its own source, and a malformed field after an over-cap list is still `bad-output`.
   - `packages/node-io/test/py-index-sources-round2.test.ts`, the real script:
     - `hasBases` for a base, a keyword and a decorator, and its absence;
     - the class `rebound` list for every statement form, a direct import, and nesting under each compound
       statement, with nested class bodies not entered;
     - `global` in a nested function, a method and a class body;
     - `reboundAttrs` for assignment, augmented and annotated assignment, unpacking and nesting under `if`, and none
       from a function or class body;
     - the cap refusals for each new list, through the `patched()` technique of `py-index-sources-budgets.test.ts`.
   - Test titles never place an opening `if` and its parenthesis beside the word Python.
9. **Docs.**
   - `docs/LIMITS.md`, "What TI12 misses":
     - The star-import bullet gains a sentence: a name a function declares `global`, at any depth, joins the list,
       and a module-level assignment to an attribute chain (`Client.get = traced(Client.get)`) marks its dotted path,
       so a patch whose name starts with it is reported.
     - The re-export bullet is rewritten. When the imported module is a package directory that holds any changed
       Python file (at any depth, matched by the end of its path under any source root, the importing file included),
       the patch is reported even when the package's `__init__.py` is untouched, because it may re-export the name. A
       name re-exported through an untouched module in a package with no changed file is not followed. The
       plain-import sentence is kept, and the word `re-exported` stays.
     - The class bullet ("Class attributes and inherited members"):
       - A member the class body binds by another statement (a class attribute, `run = deco(run)`, a second `def`
         under an `if`) is reported.
       - A member the body does not define is reported when the class has a base class, a keyword such as a
         metaclass, or a class decorator, since it may be inherited; base classes are not read.
       - In a class with none of these, such a member is reported when a changed line lies in the class outside its
         methods and nested classes, or when the file is added, and not when the only changed lines are inside the
         methods.
     - "Names made at run time": `setattr`, `exec`, an assignment inside a function, and a decorator factory that swaps
       the object at import are not seen.
     - "A name bound again": the `run = deco(run)` "not covered" sentences go. A class member bound again in the class
       body, and a name a function declares `global`, are reported.
     - Keep every phrase the earlier docs tests look for: `patched definition`, `top-level assignment`, `star import`,
       `could not be read`, `three import hops`, `re-exported`, `class attribute`, `decorator lines`, `first decorator
       line`, `at run time`, `made at run time`, `bound again`, `best effort`, the `ends with` / `layout guess` bullet,
       and the module-prefix sentence.
     - No sentence combines `bound again`, `read through` and `alone`, and no sentence says an inherited member is
       not reported or missed.
   - `docs/THREAT-MODEL.md`, residual 20: the sentence on "the other names bound at module scope" grows to name the
     module list (with `global` names), the attribute paths of module-level assignments, and, per class, `hasBases`
     and the names its body binds. Core caps each list the same way, checks it strictly, and reads a source over a
     cap as not read. It stays wrapped, with every line under 400 characters. Rows A1 and C3 are not edited.
10. **Gates.**
    - Run `pnpm build`, which rebuilds `packages/action/dist/index.js`. Then run `pnpm lint`, `pnpm test`, and
      `pnpm exec biome check` on each changed and new test file, named one by one.
    - Check that every added or changed line of the diff is shorter than 400 characters, the dist included, with a
      read-only one-liner over `git diff -U0`.

## Files

- `packages/node-io/src/pythonIndexScript.ts` — per-class `hasBases` and `rebound`; `global` names into the module's `rebound`; module-level `reboundAttrs`; too-large on each new list; doc comments
- `packages/core/src/testIndex/pythonTypes.ts` — `def`/`class` union for definitions; required `rebound` and new `reboundAttrs`; corrected docs
- `packages/core/src/testIndex/pythonSourceRaw.ts` — every new key and `rebound` required and checked strictly; per-list caps to a too-large refusal decided after all checks
- `packages/core/src/signals/pythonModuleSuffixes.ts` — the directory trie and the charged `holdsChangedPython` query (S1)
- `packages/core/src/signals/pythonDefinitions.ts` — S1 directory check per followed binding, S2 `hasBases`, S3 class `rebound`, S4 attribute trie, S6 suffix query before the same-file answer; doc comments and budget estimate
- `docs/LIMITS.md` — "What TI12 misses" rewritten for S1 to S4
- `docs/THREAT-MODEL.md` — residual 20 names the new lists and their caps; rows A1 and C3 untouched
- `packages/action/dist/index.js` — rebuilt with `pnpm build`
- `packages/core/test/py-index-source-rebound-raw.test.ts` — `rebound` now required (S5); entries gain `reboundAttrs`
- `packages/core/test/py-index-source-raw.test.ts` — hand-built entries gain the required fields
- `packages/core/test/ac-core643-fix-rebound-caps.test.ts` — `entry()` gains `reboundAttrs: []`, assertions unchanged
- `packages/core/test/ac-core643-fix-docs.test.ts` — the inherited-member expectation follows S2; title reworded
- `packages/core/test/ti12-python-definitions.test.ts` — hand-built data gains the fields; rows corrected under S1 and S2
- `packages/core/test/ti12-python-definitions-growth.test.ts` — hand-built data gains the fields
- `packages/core/test/ti12-python-review-fixes.test.ts` — hand-built data gains the fields; the no-key row uses an empty list
- `packages/core/test/ti12-python-review-fixes-growth.test.ts` — hand-built data gains the fields
- `packages/node-io/test/py-index-sources-script.test.ts` — classes `A` and `B` carry `hasBases` and `rebound`
- `packages/node-io/test/ac-core643-pydef3-no-finding.test.ts` — AC-8 two targets and AC-14 last run now warn
- `packages/node-io/test/ac-core643-pydef3-repeated-names.test.ts` — AC-17 class members of `Installer` warn; `Base` rows added
- `packages/core/test/python-module-suffixes.test.ts` — rows for the directory query
- `packages/core/test/ti12-python-round2.test.ts` — new hand-built lookup tests for S1 to S4 and S6
- `packages/core/test/ti12-python-round2-growth.test.ts` — new `measureGrowth` tests of the new charged walks
- `packages/core/test/py-index-source-round2-raw.test.ts` — new raw-output tests of the new keys
- `packages/node-io/test/py-index-sources-round2.test.ts` — new real-script tests of the new fields and their caps
- `fixtures/test-integrity/TI12/warn-py-inherited-member/change.diff` — S2 case diff
- `fixtures/test-integrity/TI12/warn-py-inherited-member/base/tests/test_mod.py.txt` — base test
- `fixtures/test-integrity/TI12/warn-py-inherited-member/head/tests/test_mod.py.txt` — head test, adds `patch("pkg.mod.Child.go")`
- `fixtures/test-integrity/TI12/warn-py-inherited-member/head/pkg/mod.py.txt` — `class Base` with the changed `go`, `class Child(Base)`
- `fixtures/test-integrity/TI12/warn-py-class-rebound-assign/change.diff` — S3 assignment case diff
- `fixtures/test-integrity/TI12/warn-py-class-rebound-assign/base/tests/test_mod.py.txt` — base test
- `fixtures/test-integrity/TI12/warn-py-class-rebound-assign/head/tests/test_mod.py.txt` — head test, adds `patch("pkg.mod.Client.get")`
- `fixtures/test-integrity/TI12/warn-py-class-rebound-assign/head/pkg/mod.py.txt` — `def get` then the changed `get = retry(get)`
- `fixtures/test-integrity/TI12/warn-py-class-rebound-under-if/change.diff` — S3 under-if case diff
- `fixtures/test-integrity/TI12/warn-py-class-rebound-under-if/base/tests/test_mod.py.txt` — base test
- `fixtures/test-integrity/TI12/warn-py-class-rebound-under-if/head/tests/test_mod.py.txt` — head test, adds `patch("pkg.mod.Client.get")`
- `fixtures/test-integrity/TI12/warn-py-class-rebound-under-if/head/pkg/mod.py.txt` — `def get`, then a second changed `def get` under `if`
- `fixtures/test-integrity/TI12/warn-py-reexport-unchanged-package/change.diff` — S1 case diff (no `app/__init__.py` section)
- `fixtures/test-integrity/TI12/warn-py-reexport-unchanged-package/base/tests/test_cart.py.txt` — base test
- `fixtures/test-integrity/TI12/warn-py-reexport-unchanged-package/head/tests/test_cart.py.txt` — head test, adds `mocker.patch("app.cart.helper")`
- `fixtures/test-integrity/TI12/warn-py-reexport-unchanged-package/head/app/__init__.py.txt` — untouched `from .impl import helper`
- `fixtures/test-integrity/TI12/warn-py-reexport-unchanged-package/head/app/impl.py.txt` — changed `helper`
- `fixtures/test-integrity/TI12/warn-py-reexport-unchanged-package/head/app/cart.py.txt` — `from app import helper`
- `fixtures/test-integrity/TI12/warn-py-self-import-test-named/change.diff` — S6 case diff
- `fixtures/test-integrity/TI12/warn-py-self-import-test-named/base/tests/test_mylib.py.txt` — base test
- `fixtures/test-integrity/TI12/warn-py-self-import-test-named/head/tests/test_mylib.py.txt` — head test, adds `patch("mylib.test_helpers.make")`
- `fixtures/test-integrity/TI12/warn-py-self-import-test-named/base/mylib/test_helpers.py.txt` — base text of the test-named module
- `fixtures/test-integrity/TI12/warn-py-self-import-test-named/head/mylib/test_helpers.py.txt` — changed `make`
- `fixtures/test-integrity/TI12/warn-py-self-import-test-named/head/mylib/__init__.py.txt` — `from . import test_helpers`
- `fixtures/test-integrity/TI12/warn-py-global-rebound/change.diff` — S4 global case diff
- `fixtures/test-integrity/TI12/warn-py-global-rebound/base/tests/test_mod.py.txt` — base test
- `fixtures/test-integrity/TI12/warn-py-global-rebound/head/tests/test_mod.py.txt` — head test, adds `patch("pkg.mod.price")`
- `fixtures/test-integrity/TI12/warn-py-global-rebound/head/pkg/mod.py.txt` — `def price`, and `use_fast` with `global price` and the changed `price = fast_price`
- `fixtures/test-integrity/TI12/warn-py-attribute-assign/change.diff` — S4 attribute case diff
- `fixtures/test-integrity/TI12/warn-py-attribute-assign/base/tests/test_mod.py.txt` — base test
- `fixtures/test-integrity/TI12/warn-py-attribute-assign/head/tests/test_mod.py.txt` — head test, adds `patch("pkg.mod.Client.get")`
- `fixtures/test-integrity/TI12/warn-py-attribute-assign/head/pkg/mod.py.txt` — `class Client` and the changed `Client.get = traced(Client.get)`

### Explicitly not touched

- `schema/report.v2.json` — no field, code or setup kind changes (AGENTS.md rule 2)
- `CHANGELOG.md` — the Unreleased CORE-643 line stays as it is, gains no heading; D7 later may restate its numbers
- `docs/PRECISION.md` — the corpus re-run (D7) and its section come after this run
- `docs/checks/test-integrity.md` — its TI12 row and sentences stay true
- `packages/core/src/signals/ti12.ts` — its doc comment lists examples of undecided cases, which stay true
- `packages/core/src/signals/mockTargets.ts` — the layout guess, the module search and the JS/TS path are unchanged
- `packages/core/src/check.ts` — the wiring of sources and diff is unchanged
- `packages/node-io/src/pythonIndex.ts` — source results pass through unchanged
- `packages/node-io/src/gatherSources.ts` — which files are read is unchanged
- `packages/node-io/test/ac-core643-pydef3-import-hops.test.ts` — expected to pass unchanged (its imports name files, not directories)
- `packages/node-io/test/ac-core643-pydef3-first-mock.test.ts` — expected to pass unchanged (patched members are defined in the body)
- `packages/node-io/test/ac-core643-pydef3-fixtures.test.ts` — expected to pass unchanged
- `packages/node-io/test/ac-core643-fix-fixtures.test.ts` — expected to pass unchanged
- `packages/node-io/test/py-index-sources-rebound.test.ts` — expected to pass unchanged (no `global` in its sources)
- `packages/core/test/ac-core643-pydef3-docs.test.ts` — expected to pass unchanged
- `pharn/features/ti12-py-review-fixes/AC-TESTS.lock.json` — the earlier run's record, never edited

## Acceptance mapping

- **AC-1** (three fixture cases, one warn TI12 each in modes `warn` and `block`, naming `pkg/mod.py`):
  - `warn-py-inherited-member` warns through S2: `Child` has a base and does not define `go`.
  - `warn-py-class-rebound-assign` warns through S3: `get` is in `Client`'s `rebound` because of `get = retry(get)`.
  - `warn-py-class-rebound-under-if` warns through S3: the `def get` under the class-body `if` puts `get` in `rebound`.
  - In each case the module search names `pkg/mod.py`, so the detail names it. TI12 stays `warn` in both modes, and
    `TEST_INTEGRITY_TI12` comes from the existing message path.
- **AC-2** (two fixture cases, one warn TI12 each, naming the module-prefix file only):
  - `warn-py-reexport-unchanged-package` warns through S1. The followed `from app import helper` names the module
    `app`, a directory that holds the changed `app/impl.py` and `app/cart.py`. The detail names `app/cart.py`, the
    first module-search hit, and not `app/impl.py`.
  - `warn-py-self-import-test-named` warns through S1 (`mylib` holds changed files), and S6's suffix query also finds
    `mylib/test_helpers.py`. The test-named file is not a changed source, so the module search names
    `mylib/__init__.py`, and the detail names only that file.
- **AC-3** (two fixture cases and six forms of the index output):
  - `warn-py-global-rebound` warns through S4a: `price` joins the module's `rebound`.
  - `warn-py-attribute-assign` warns through S4b: `Client.get` is in `reboundAttrs`, and `rest` `[Client, get]`
    starts with it.
  - Through `pythonRunOutcome`, the complete form reads as an available run with a parsed source. Each of the five
    other forms is `bad-output` under Step 3's strict check: the module's `rebound` missing, `reboundAttrs` missing,
    `hasBases` missing, the class `rebound` missing, and `hasBases: 1`.
- **Constraints:**
  - The proven no-finding cases stay. `pass-py-other-method`: `Installer` has no base and no `rebound` entry for
    `prompt`, and `prompt` is found and unchanged. `pass-py-imported-class` and `pass-py-stdlib-spy`: no changed path
    has a directory ending with `httpx` or `os`, and the module search finds nothing.
  - Every existing `warn-` case still warns, because no rule answers `false` where it answered `true`.
  - JS/TS, the schema, the codes, the inputs and TI12's level are untouched.
  - Core stays pure, and no dependency is added.
  - The script stays Python 3.8 grammar and parse-only.
  - Every new field is checked strictly, with the module list's caps.
  - The lookup stays under its fixed budget, and growth is measured with `measureGrowth`.
  - The corrected tests are listed in Step 7 for the PR description.
  - The AC files are `ac-core643-r2-*`.
  - LIMITS holds no "bound again … read through … alone" sentence.
  - Lines stay under 400 characters (Step 10).
  - `packages/action/dist` is rebuilt.

## Risks & open questions

- **S1 is wide, and it is the SPEC's reading.** A followed `from . import X`, `from .. import X` or `from pkg import X`
  in any changed module of `pkg` is now reported, whatever the change does to `X`. So is any import whose module
  directory, by the end of its path, holds a changed `.py` file, a test-named one included. The precision cost is
  measured by D7 after this run. `CHANGELOG.md`'s CORE-643 line ("a name imported from an untouched module … no longer
  reported") stays true for a module whose package holds no changed file. Its precision numbers are D7's to restate.
- **S1 covers S6.** The same-file case is a package's own `__init__.py` importing from its own package, and S1, asked
  first, answers `true` there, because the directory holds that changed `__init__.py`. The only same-file case S1
  leaves is a module file that imports from itself, where any path the suffix query could find would also lie under
  the module's directory. So S6's query can only agree with S1. It is kept in the order the SPEC states, and the AC-2
  pin passes through either. The grill may prefer that the dead-in-practice `false` be removed rather than kept.
- **Over-collection only reports more.** This covers a `global` in a class body or at module level, a class
  decorator that only registers the class, a dataclass's annotated fields (already in the class `rebound`), a
  class-body `except` or walrus target, and an attribute chain in a `del`, `for` or `with` target.
- **Tests that change their expected value.** Step 7 lists the ones found this run. The build may meet more among
  the four hand-built TI12 unit test files. Any outside the `## Files` list would need a re-plan, never a write
  outside scope.
- **Earlier acceptance tests are corrected.** `ac-core643-fix-docs.test.ts` and `ac-core643-fix-rebound-caps.test.ts`
  belong to `ti12-py-review-fixes`, whose lock pins them. The correction is the one each needs for S2 and S5, named in
  the PR description. If `/pharn-regress` or `/pharn-verify` reads that lock as a drift for this feature, that is for
  the human to accept.
- **The fixture AC tests need `python3` 3.9 or newer**, and they fail without it, never skip, as the existing
  interpreter tests do.
- **Tests read every test file and every TI12 case directory** (file and title rules, `ac-ti06-ti12-docs.test.ts`'s
  case-shape rule). `/pharn-test` runs the full `pnpm test` and `biome check` on the AC tests before locking them, as
  the SPEC requires.
- **Memory of the directory trie.** Each changed `.py` path costs up to 32 nodes per directory prefix, built once and
  linear in the diff's segments. The diff has no input size cap (an existing THREAT-MODEL residual).
