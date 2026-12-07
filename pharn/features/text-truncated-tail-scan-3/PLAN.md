---
spec_id: text-truncated-tail-scan-3
spec_content_hash: d32d7db823697af52fc21fc98d5ce916d5de9a9105ef9e1032a383fdad8fe01b
applied_lessons: none
---

## Approach

ADVISORY: model work. Only the frontmatter declaration and the `## Files` scope are floor-checked.

**This is the first plan for the amended SPEC.** `grill-round.mjs current` printed `round: 1, archived: 0,
replan_from: null`, so this is a first plan by the stage's rule. The SPEC was amended once (pin `d32d7db8…`, before it
`a90ae5b1…`). The diff between `SPEC.a1.md` and `SPEC.md`, read in this run, shows the amend added only AC-15 and four
Assumption lines; Intent, Scope, Constraints and AC-1 to AC-14 are as they were. The plan of the attempt before the
amend (`PLAN.a1.md`, its round 3), the round 3 finding (`grill-findings.a1.json`), its triage (`grill-triage.a1.json`)
and the supervisor's decision (`SUPERVISOR.a1.json`) were read as data. That plan passed three review rounds against
the same rule, so this plan keeps it and changes only what the amend asks for:

- **G3-1, answered here** (the ink test on each long added line was called "bounded" without saying how far it reads).
  Section 1 and step 4 now say that the ink test reads from index 400 to the end of the line, exactly as today's
  `hasInkFrom` does, that it is CORE-406's existing read and not the token scan, that it runs before the bound rule, and
  that `MAX_TAIL_SCAN_CHARS` limits only the scanner. Step 8 gains the case the triage names, with its control.
- **AC-15** is mapped to a new AC test file in `AC-TESTS.md`, and to section 1 in the Acceptance mapping.

In this run HEAD was confirmed as `ad105d9b`, the SPEC gate was run (GREEN), and these anchors were re-checked on the
live tree: `keepLine` in `diff/unified.ts` (lines 249 to 261, with the `addedLineCut` update at lines 257 and 258),
`hasInkFrom` (line 380, a loop from `from` to `text.length` with no cap), `MAX_KEPT_LINE_CHARS` (line 102);
`textCutSignalFiles`, `lineCutSignalFiles` and `cutFilesRead` in `signals/signalFiles.ts` (lines 87, 100 and 105);
`ti03AliasMaps` and the two cut calls in `check.ts` (lines 402, 550 and 551); `textTruncatedLevel` in `report.ts` (line
1095); the local `EXTEND_CALL` in `alwaysTrue.ts` (line 65, used at line 222); `INLINE_CALL` and `MIN_INLINE_REWRITES`
in `ti08.ts` (lines 32 and 13, read at lines 84, 95 and 113); the test helpers `text-coverage.ts`, `growth.ts`,
`schema.ts` and `python-index-stub.ts`; and that `diff/tailScan.ts`, both new test files and `fixtures/tail-scan/` do
not exist yet. The rest of the reading below was done by the earlier rounds at the same commit and is carried as their
account.

**What the earlier rounds answered, and which stands.** Attempt 1's round 2 answered its round 1 findings: G1-1 (a
reader can drift from its table) by the probe test of step 8b and a stated limit; G1-2 (the kind of file decided
twice) by the one classifier `codeFileKind` and the clean verdict `textAddedTailClean`; G1-5 (64 KiB without its unit)
by a unit sentence in the docs; G1-7 (three behaviours untested) by three step 8 cases. Its round 3 answered G2-1 (the
TI08 probe needs ten rewritten lines) and took up G2-2 (why the filter is 1,024 bits). The run 1 findings
(`pharn/features/text-truncated-tail-scan/grill-findings.json`) were answered in attempt 1's round 1: a marker across
the cap (section 2), the padded matcher name (case 4, section 5, and `def` in the table, section 3), the substring mode
(section 2), the docs phrase (step 12) and the measurement (section 7). All of those answers stand below.

**Where the cut is decided today.** In `packages/core/src/diff/unified.ts`, `keepLine` keeps the first 400 characters
(`MAX_KEPT_LINE_CHARS`) of each kept line. It sets `addedLineCut` when an added line is longer than that and
`hasInkFrom` finds a unit other than a space, a tab or a carriage return past index 400; once set, it stops testing
later lines. In `signals/signalFiles.ts`, `cutFilesRead` (behind `textCutSignalFiles` and `lineCutSignalFiles`) names
every file a signal reads whose entry has `textTruncated` or `textAddedLineCut`; it decides "a code file" inline, as
`(isTestFile && testLanguage !== null) || (!isTestFile && coverageSourceLanguage !== null)`. `check.ts` calls both at
lines 550 and 551, with `cutOff` for mode `off`. `report.ts` `textTruncatedLevel` sets the level. Every diff goes
through the one reader: `check()` on `{ text }` (`parseUnifiedDiff`), and `readDiffChunks` in `chunkInputs.ts`
(`createUnifiedDiffReader`, the same `keepText`) for the CLI and the Action.

**The change in one paragraph.** The reader still cuts at 400 and keeps `textLineCut` and `textAddedLineCut` exactly as
they are. For a code file (as `codeFileKind` decides: a test file in JS/TS, Python or Go, or a JS/TS/Python source
file) it also tests each long added line for ink past index 400 to the line's end, and scans each such line with ink
once, up to 65,536 UTF-16 code units (64 KiB). When every such line was scanned, none was over the bound and none held a
token, it records a yes flag, `textAddedTailClean`. For a JS/TS or Python test file that is clean it also records a
fixed-size hash filter of the scanned lines' words (`textAddedTailWords`). `cutFilesRead` then marks a command or config
file by the CORE-406 rule, unchanged. It marks a code file on `textAddedLineCut` unless the file is clean; a clean file
is still marked on case 4 (a JS/TS test file whose kept added text holds `expect.extend(`) or on an alias name found in
the filter. No signal reads more text and no signal changes. The message, its level rule and the schema do not change.

### 1. Where the scan runs: inside the diff reader, always on

The tail exists only while the reader holds the line, so the scan runs there. It runs **always**, with no new
`UnifiedDiffOptions` field. `ac-stream-diff.test.ts` (not to be changed) compares `readDiffChunks` with
`parseUnifiedDiff(text, { keepText, keepAddedText, priorityAddedText })`. Its fixture
`fixtures/test-integrity/TI09/block-too-deep-head/change.diff` adds a 1,449-character line to `vitest.config.ts`. With
an option, one side would scan and the other would not. Always on, every parse path gives the same `DiffFile`.

**The entry's tail verdict.** Each entry gains a private state, `tail`, one of `unseen` (no long added line with ink
yet), `clean`, `marker` or `unscanned`. `keepLine` changes only for an ADDED line longer than 400 whose file is kept.
First comes the existing `addedLineCut` update, byte for byte unchanged. Then, while `tail` is `unseen` or `clean`:

1. **The ink test (G3-1).** `hasInkFrom(text, MAX_KEPT_LINE_CHARS)` is called on the line, the same function today's
   `addedLineCut` update calls, with no cap: it reads from index 400 to the end of the line, whatever its length, and
   stops at the first unit that is not a space, a tab or a carriage return. This is CORE-406's existing read, not the
   token scan, and `MAX_TAIL_SCAN_CHARS` does not apply to it. It runs on its own for each such line, because today's
   call stops being made once `addedLineCut` is set. (When today's call ran on this same line, the build may reuse its
   result instead of calling again; the answer is the same.) A line with no ink past 400 changes nothing and is not
   scanned, at any length, over the bound too: this is the blank-padding Constraint, and the first diff of AC-15.
2. Only for a line with ink: the scanner is decided once per entry, on first need, with `tailScanFor(path)` on the
   entry's new path (the `path` that `pathsOf(e)` gives, the same path `cutFilesRead` classifies). No paths, or a
   `null` scanner, sets `unscanned`.
3. A line with ink that is longer than `MAX_TAIL_SCAN_CHARS` sets `marker` without being scanned (case 2). The order
   matters: the bound is tested after the ink test, so a line of 70,000 blanks is not taken for case 2, and a line of
   70,000 blanks followed by a marker is (AC-15, second and third diffs).
4. Otherwise `scanner.scan(text)` reads it: `true` sets `marker`, `false` sets `clean`.

`marker` and `unscanned` are final, so the file's later lines are not tested or scanned. The ink test reads each line
at most once more than today, so the reader stays linear in the diff. `finish` adds two optional keys, documented on
`DiffFile`:

- `textAddedTailClean?: true`: present only when `tail` is `clean`, that is, the file has `textAddedLineCut`, its
  scanner read every kept added line that is longer than 400 and has ink past index 400 anywhere up to its end, none was
  longer than the bound and none held a token (section 2);
- `textAddedTailWords?: readonly number[]`: present only on an entry with `textAddedTailClean` whose scanner keeps a
  filter and whose scanned lines held at least one word. It is 32 unsigned 32-bit numbers, a 1,024-bit filter.

Both keys are absent everywhere else. The flag is a **clean** verdict, not a marker, so its absence is the safe side:
an entry the reader did not scan (no scanner, no paths, a `DiffFile` built by hand, a future kind of file the scanner
does not know) has no `textAddedTailClean` and keeps the CORE-406 rule in `cutFilesRead` (section 5). So
`textTruncated`, `textLineCut` (TI01) and `textAddedLineCut` keep their meaning, and the parser-level tests that read
those three keys are unaffected. Grep by the earlier rounds: no test builds or asserts a `DiffFile` holding a cut flag
(`textAddedLineCut: true` appears in no test), and only `diff-long-line-cut.test.ts` and `diff-added-line-cut.test.ts`
read the flags at all.

Why a clean file and a later padded marker cannot slip through (G3-1): `textAddedLineCut` is set by the first long
added line with ink, and `tail` is then `clean` or final. Every later long added line with ink anywhere past 400, found
by the uncapped ink test, is either scanned or over the bound, so it either keeps `clean` or sets `marker`. No line
with ink past 400 can be skipped while `tail` is `clean`, so `textAddedTailClean` and a padded marker never sit on one
entry.

**Which scanner: one classifier.** `signals/signalFiles.ts` exports

```ts
export type CodeFileKind = { readonly kind: "test" | "source"; readonly language: "jsts" | "python" | "go" };
export function codeFileKind(path: string): CodeFileKind | null;
```

It returns `{ kind: "test", language: testLanguage(path) }` when `isTestFile(path)` and `testLanguage(path)` is not
null; else `{ kind: "source", language: coverageSourceLanguage(path) }` when that is not null; else null. That is the
exact predicate `cutFilesRead` composes inline today, now written once. `cutFilesRead`'s code branch reads it, and
`tailScanFor(path)` returns the matcher for `codeFileKind(path)` (test/jsts, test/python, test/go, source/jsts or
source/python) or `null` when it is null. The two cannot disagree on which file is a code file, and if a future
change gives `codeFileKind` a kind that `tailScanFor` has no matcher for, `tailScanFor` returns `null`, the entry is
`unscanned`, and the file keeps the CORE-406 rule.

- `isTestFile` also covers any file under a test directory (`testFiles.ts`), such as a `.tsx` fixture under
  `packages/tests/fixtures/`, so such a file takes the test matcher;
- setup files such as `conftest.py` and `vitest.setup.ts` are not test files by name, so they take the source matcher;
- `jsts` and `python` test scanners keep a word filter. Only those two have alias maps (`ti03Aliases.ts`); TI03 gives Go
  none;
- every other kept file (workflow, `package.json`, pytest config, pharn-ci config, fixture data): no scanner.

A file that is both a config file and a code file (a pharn-ci config with a JS name) is judged by the config rule in
`cutFilesRead`, which runs first (section 5): the reader cannot know the config path, so it may scan such a file, and
the order makes that harmless. Step 8 tests the order.

### 2. The scan (`packages/core/src/diff/tailScan.ts`, pure, no regular expression)

- **Bound.** `MAX_TAIL_SCAN_CHARS = 65_536` UTF-16 code units (the SPEC leaves characters or bytes to the plan). It
  limits the scanner only; the ink test of section 1 is not bounded by it. The docs call it 64 KiB, the wording AC-13
  reads, and name the unit beside it (step 12), and the module's header comment says the same: a line of non-ASCII
  text at the bound is more than 64 KiB of UTF-8. AC-7: the 60,000-unit line is read and holds no token; the
  70,000-unit line is over the bound; the 59,022-unit line is read and holds the V8 token. AC-15: a line of 70,000
  blanks has no ink and is never scanned; 70,000 blanks and a focus call has ink and is over the bound.
- **Which part of the line counts: all of it.** The scan reads the line from index 0 to its end (at most 65,536) in
  one left-to-right loop. Any token match anywhere marks the file: wholly past index 400 (a token in the tail),
  starting before it and ending after it (a marker across the cap, AC-3), or wholly inside the first 400 characters.
  The SPEC's case 1 counts a head token "whose reader is still reading at character 400" and leaves how that is
  decided to the plan. This plan decides that **every listed reader is still reading at character 400 when its token
  is on a cut line**, the choice the SPEC's Assumptions name as allowed. It is also close to how the readers work:
  - TI16's marker text runs from the marker word to the end of the comment or the line (`ti16.ts` `jsMarker`,
    `pythonMarker`);
  - TI17's self-comparison and wildcard readers pair an added line with a removed one by the whole kept line;
  - TI03's skip key holds the test name that `scanArg` reads to an unbalanced end of line;
  - TI17's operand reader (`selfComparison.ts` `readOperand`) reads a quoted key up to its closing quote, with any unit
    but a backslash inside;
  - TI17's helper reader (`alwaysTrue.ts` `helperCall`) needs the closing bracket of the call on the kept line.

  So the whole line is what each reader's result depends on. With no list of continuation characters (SPEC
  Constraint), this covers every line where a quote or a bracket opened after the token is still open at character
  400 (AC-5 first and second pairs, and the run 1 `m["a-` case). It also covers the blank-padded operand of
  `assert total ==` + blanks + `total` (AC-5 third pair). The scan may flag more than a reader would report; it never
  flags less.
- **Two match modes, chosen per table by how its reader finds the spelling.**
  - `substring`: the reader finds the spelling with `indexOf`, `includes` or `startsWith` on the exact text, with no
    blank inside, no case folding, and for some no word boundary before it (`ti08.ts` lines 84 and 95
    `includes(INLINE_CALL)`, `alwaysTrue.ts` line 222 `indexOf(EXTEND_CALL)`, `wildcardExpected.ts` `indexOf`). The
    scan matches the exact code units anywhere, so `view.xtoMatchInlineSnapshot();` (AC-2) and `xexpect.extend(` match,
    as their readers do. In the loop, an index from first code unit to candidates is checked at each position, and each
    candidate is tested with `startsWith(spelling, i)`. The work per position is bounded, because the spellings are a
    fixed set of at most 25 units each.
  - `atoms`: the reader allows blanks inside the spelling, folds case, or reads at word boundaries. The same loop cuts
    the line into atoms. A maximal run of `[A-Za-z0-9_]` is one word atom. Every unit that JavaScript's `\s` matches
    is a blank and separates atoms. Every other unit (`$`, punctuation, each non-ASCII unit) is a one-unit atom.
    Splitting `$` and non-ASCII units off only adds matches, so the scan stays a superset of the readers that count
    `$` or non-ASCII units as word characters (`jsTestNames.ts` `isWordCode`, `runnerShadow.ts` `isIdentifierCode`).
    Each spelling is cut into atoms by the same rule (`process.exit` gives `process` `.` `exit`; `v8 ignore` gives `v8`
    `ignore`; `@ts-ignore` gives `@` `ts` `-` `ignore`). A spelling matches where its atoms appear one after another,
    with any blanks between them ignored. Atoms compare exactly, or, in a `foldCase` table, after ASCII lower-casing.
    Only word atoms fold, and they are ASCII by construction, so a non-ASCII unit never folds to ASCII, as in a
    non-unicode `/i` pattern. The matcher keeps a ring of the last K atoms. K is the most atoms of any spelling: 7 for
    `eslint-disable-next-line`, at most 8, which the unit test asserts. It also keeps a map from a spelling's last atom
    (raw, and folded for fold tables) to its candidates. At each new atom the candidates are compared backwards through
    the ring. The work per atom is bounded by the tables, so the scan is linear in the line.
  - **A long word atom costs no memory.** A word atom keeps at most as many units as the longest word atom of any
    spelling, plus a flag for "longer than that", so an atom longer than every spelling atom never matches. The 60,000
    `x` of AC-7 are one atom read in constant memory. The filter's hash of a word (below) is computed as the atom is
    read (FNV-1a is a streaming hash), so it needs no copy of the word either.
- **No text kept.** The ring, the current atom and the hash state live only while `scan` runs. Nothing of the line is
  stored, and no message or signal detail carries text from it (SPEC Constraints).
- **Matchers** are built lazily on the first scan and memoized per kind and language: test/jsts, test/python,
  test/go, source/jsts and source/python. A matcher takes every table whose `files` is its kind or `both` and whose
  `languages` holds its language. With lazy construction, the order modules are evaluated in can never reach a table
  binding before it is set (section 8).
- **The word filter (alias names, AC-4).** For a test/jsts or test/python scanner, every word atom of a scanned line
  (head and tail) is hashed with FNV-1a 32. The hash `h` sets bits `h & 1023` and `(h >>> 10) & 1023` of the entry's
  filter. `tailWordsHold(words, name)` cuts `name` into word atoms by the same rule. It holds when every word atom's
  two bits are set. A name with no word atom at all (`$`, or a name that is only non-ASCII) always holds. A false
  positive, or a full filter, only marks a file, so the filter fails closed. It holds no text.
- **Why 1,024 bits and two hashes.** The filter is fixed at 32 numbers so that a `DiffFile` stays small and its size
  never depends on the line. Two bit positions taken from one 32-bit hash cost nothing beyond the hash already computed
  while the atom is read. With about 100 distinct words in a file's scanned lines, about 18 % of the bits are set and a
  name of one word atom is a false hit about 3 % of the time; with about 500 words, about 62 % are set and a false hit
  is about 40 %; past about 2,000 words the filter is close to full and every counted alias name holds. That loss of
  precision is intended: a false hit only marks a file that CORE-406 marks today, it only touches files whose alias map
  names a skip or a focus, and it never unmarks one. Step 3's header comment says this.

### 3. The trigger tables, exported by the signals themselves (AC-9)

The shape lives in the new `packages/core/src/signals/tailTriggers.ts`:

```ts
export interface TailTriggerTable {
  readonly files: "test" | "source" | "both";
  readonly languages: readonly ("jsts" | "python" | "go")[];
  readonly match: "atoms" | "substring";
  readonly foldCase: boolean;
  readonly spellings: readonly string[];
}
```

Signal modules import it with `import type`, which is erased at run time. Each module exports a
`readonly TailTriggerTable[]` built from the constants its reader uses. Where a reader holds a word as an inline
literal today, that literal moves to a named constant that both the reader and the table use, with no change to what
the reader matches. Nothing is typed twice. Every row below was checked against its module by the earlier rounds
(`GO_SKIPS` at `testLines.ts` line 342, `PYTHON_CALLS` line 216, `PYTHON_RAISES` line 218, `PYTEST_MARKS` line 222,
`JS_EXIT_TOKENS` and `PY_EXIT_TOKENS` at `ti03Exit.ts` lines 6 and 7, `bindingKey`'s inline `["const", "let", "var"]`
at `runnerShadow.ts`).

| Export (module) | files / languages | match, fold | Spellings, built from |
|---|---|---|---|
| `TI03_TAIL_TRIGGERS` (`signals/testLines.ts`) | test / jsts | atoms | each head of `JS_SKIP_HEADS` as `head(` and `head.`; `.` + each word of a new `JS_SKIP_WORDS` (`skip`, `todo`, `fails`, `skipIf`, `runIf`), which `tokenOf` then reads (`this.skip(` is covered by `.skip`) |
| same export | test / python | atoms | the keys of `PYTHON_DECORATORS`, `PYTHON_CALLS`, `PYTHON_RAISES` and `PYTEST_MARKS` |
| same export | test / go | atoms | `GO_SKIPS` (the Go skip reader) |
| `TI03_EXIT_TAIL_TRIGGERS` (`signals/ti03Exit.ts`) | both / jsts; both / python | atoms | `JS_EXIT_TOKENS`; `PY_EXIT_TOKENS` |
| `TI04_TAIL_TRIGGERS` (`signals/ti04.ts`) | test / jsts | atoms | each head of `JS_ONLY_HEADS` as `head(` and `head.`; `.` + a new `JS_ONLY_WORD` (`only`) exported by `testLines.ts`, which `tokenOf` then reads |
| `TI08_INLINE_TAIL_TRIGGERS` (`signals/ti08.ts`) | test / jsts | substring | `INLINE_CALL` |
| `TI13_TAIL_TRIGGERS` (`signals/ti13.ts`) | source / jsts | atoms, fold | `${tool} ${IGNORE_WORD}` for each tool of a new `JS_TOOLS` (`istanbul`, `v8`, `c8`); `JS_MARKER` is then built from `JS_TOOLS` and `IGNORE_WORD` |
| same export | source / python | atoms, fold | `PRAGMA_WORD`, `PRAGMA_WORD + NO_WORD`, `PRAGMA_WORD + NO_WORD + COVER_WORD`: the three first word atoms a `PY_MARKER` match can start with; `PY_MARKER` is then built from those constants |
| `TI16_TAIL_TRIGGERS` (`signals/ti16.ts`) | test / jsts | atoms | `JS_MARKERS` |
| same export | test / python | atoms | `${TYPE_WORD} ${IGNORE_WORD}`, `${PYLINT_WORD} ${DISABLE_WORD}`, `${PYRIGHT_WORD} ${IGNORE_WORD}` |
| same export | test / python | atoms, fold | `NOQA_WORD` |
| `SELF_COMPARISON_TAIL_TRIGGERS` (`signals/selfComparison.ts`) | test / jsts | substring | `EXPECT_OPEN`, `JS_ASSERT_OPENS` |
| same export | test / python | substring | `ASSERT_EQUAL_OPEN` (now exported), `ASSERT_IS_OPEN`, `ASSERT_EQUALS_OPEN` |
| same export | test / python | atoms | `ASSERT_WORD` (from `alwaysTrue.ts`), which `pythonAssertHit` then reads |
| `ALWAYS_TRUE_TAIL_TRIGGERS` (`signals/alwaysTrue.ts`) | test / jsts | substring | `EXTEND_CALL` (now exported) |
| same export | test / jsts | atoms | a new `PASS_WORD` (`pass`), which `readLine` then reads |
| same export | test / python | atoms | new `DEF_WORD`, `RETURN_WORD`, `TRUE_WORD` and `ASSERT_WORD` (`def`, `return`, `True`, `assert`), which `defName`, `bodyIsAlwaysTrue` and `alwaysTrueHelperLines` then read |
| same export | test / python | substring | a new `ASSERT_TRUE_OPEN` (`self.assertTrue(`, built from parts), the local `form` of `alwaysTrueHelperLines` today |
| `WILDCARD_TAIL_TRIGGERS` (`signals/wildcardExpected.ts`) | test / jsts | substring | `JS_OPENERS`, `JS_WILDCARD` |
| same export | test / python | substring | `ASSERT_EQUAL_OPEN` imported from `selfComparison.ts`, which `pyEquality` then uses in place of its local `form` |
| same export | test / python | atoms | `ASSERT_WORD` (from `alwaysTrue.ts`, read by `pyEquality`), `PY_WILDCARDS` |
| `RUNNER_SHADOW_TAIL_TRIGGERS` (`signals/runnerShadow.ts`) | test / jsts | atoms | `keyword name` for each keyword of a new `BINDING_KEYWORDS` (`const`, `let`, `var`, which `bindingKey` then loops over) and each name of `RUNNER_NAMES` (`testIndex/runnerNames.ts`); and, with a new `FUNCTION_WORD` that `bindingKey` reads, `function name` and `function*name` |

Why the runner-shadow table may use `RUNNER_NAMES`: `shadowBindingLines` reads only the names passed in, and those come
from the test index's runner names, which `runnerNames.ts` filters to `RUNNER_NAMES`. A `const t = it` alias of a plain
runner is covered without a table entry: TI03 and TI04 read `t.skip(` through the alias only by adding the call's own
`.skip` or `.only`, which is a listed atom spelling.

Spellings a reader uses but the table leaves out, and why the scan stays fail-closed without them:

- `JS_MATCHERS` of the self-comparison reader: a hit needs `expect(` on the same line;
- `==`, `is` and `not`: a hit needs `assert` or an opener on the line;
- the JS `true` of `isTrueValue`: a matcher definition is read only after `expect.extend(`. That call is either in the
  file's kept added text, where case 4 marks every cut line of the file, or in a cut line, where it is a substring
  token;
- `async`, `class`, `lambda` and `yield`: they only stop a helper from counting, so missing them past the cut makes
  TI17 report more, never less;
- the matcher name of an `expect.extend(` object: it has no fixed spelling, so case 4 covers it (section 5).

`pass` and `True` are redundant by the same reasoning, but they are listed because the SPEC's Assumptions name them;
they only add flags. `def` is listed: `defName` recognises it by its spelling, so a padded `def helper(x):` line marks
its file. `return` is listed because a `return True` padded past the cap would make an always-true helper look like it
is not one.

`tailTriggers.ts` also exports `TAIL_TRIGGER_TABLES` (every table above, in a fixed order) and
`TAIL_SCAN_TOKENS: readonly string[]`, the distinct spellings of all of them, sorted by code unit (`byCodeUnit`).
**`TAIL_SCAN_TOKENS` is exported from that core module, not from `packages/core/src/index.ts`.**
`packages/core/test/index-exports.test.ts` (not to be changed) requires every index export to be imported by the CLI,
the Action, node-io or `scripts/`, and none of them needs the list (SPEC Assumption). AC-9's test imports it from
`packages/core/src/signals/tailTriggers.ts`, as index-exports.test.ts asks tests to do for a name the index does not
export.

**What keeps a reader and its table together.** Two directions, with different strength:

- **A table entry its reader no longer reacts to** (a reader that stopped reading the shared constant, or a constant
  the reader reads only in a context the probe does not give): found by the new test of step 8b, which feeds each
  spelling of each table to that table's own reader in the smallest input that reader needs for a hit, and a control
  in which only the spelling's slot differs. AC-9's own test cannot see this: it compares `TAIL_SCAN_TOKENS` with the
  tables it is built from, so it shows only that no table was left out of `TAIL_TRIGGER_TABLES`.
- **A spelling a reader matches that its table lacks** (a new literal written inline in `tokenOf`, `bindingKey` or any
  other reader, instead of in the shared constant): found by **no test**. Nothing in core can enumerate what a
  hand-written reader accepts. The plan states this as a limit, not a guarantee: in Risks below, in `docs/LIMITS.md`
  (step 12) and in the pull request description. Its backstop is the review of the reader change, and the fail-closed
  direction of the rest of the rule (a cut code file is marked unless every cut line was scanned clean).

Spot check against the AC fixtures, done by hand by the earlier rounds (the AC tests confirm it). None of the six AC-1
lines and none of the AC-2 to AC-5 control lines, nor the AC-15 clean line, holds a spelling of its file's matcher:

- `disabled`, `aria-disabled`, `data-exiting`, `described`, `test`, `expect`, `it` and `exit` are not spellings;
- `expect(` and `process.exit` need their punctuation or their object;
- `.only` and `.skip` need the dot and are case-sensitive;
- `fit(` and `fit.` need their punctuation, so a Tailwind `w-fit` does not match;
- `const input` is not a runner-shadow pair, since `input` is not `it`;
- the SVG path's atoms (`5c`, `2`, `S17`) and the regular expression's atoms hold no `c8 ignore` or exit spelling;
- `log("runs");` holds `log`, `(`, `"`, `runs`, `"`, `)` and `;`, none of them a spelling.

The AC-10 near misses (`it.onl`, `process.exi`, `istanbul ignor`) match nothing, and `istanbul ignore` is not in a test
matcher at all. The long line of AC-6's second diff (`toBeFine(received) {`) holds no jsts test token, since
`toBeFine(` is not `.toBe(`, and its file holds no `expect.extend(`.

### 4. Alias names (AC-4)

`signals/ti03Aliases.ts` gains `tailAliasNames(map, path): string[]`, the names of a head-side alias map that bind a
skip or a focus:

- **JS/TS**: a name whose spelling, read by `parseJsTestCall(`${spelling}()`)`, gives a `token` other than `none`.
  `maybe` bound to `it.skip` counts; an alias of plain `it` does not (see section 3 for why that is safe);
- **Python**: a name whose target equals a Python spelling of `TI03_TAIL_TRIGGERS`, or is a dotted prefix of one at a
  `.` boundary (`pt` to `pytest`, `m` to `pytest.mark`, `sk` to `pytest.skip`). `np` to `numpy` does not count.

A file whose map is absent has no names, as TI03 already treats it (SPEC Assumption). A Python map comes from the Python
test index through `ti03Aliases(...).forFile(file).head` (a `.py` side whose text the sources hold and whose index
entry is parsed uses that entry's `aliases`), a different path from the JS map of AC-4, which is why step 8 drives it
end to end.

### 5. The cut rule (`signals/signalFiles.ts`) and its wiring (`check.ts`)

`textCutSignalFiles` and `lineCutSignalFiles` gain an optional fourth parameter,
`tailAliasHit?: (file: DiffFile) => boolean`. `cutFilesRead` keeps its exclusions (deleted, binary) and decides by
kind, in this order:

1. **command and config files** (a workflow, a `package.json` that is not added, a pytest config file, the pharn-ci
   config in use by new or old path): read; long-line marked on `textAddedLineCut`, unchanged (case 3, CORE-406). This
   branch is tested first, so a config with a code name never reaches the code branch;
2. **code files** (`codeFileKind(path) !== null`, the one classifier of section 1): read; long-line marked when
   `textAddedLineCut` holds and any of these does:
   - the file has no `textAddedTailClean` (cases 1 and 2: a cut line held a token or was over the bound; and the
     fail-closed fallback: the reader did not scan the file's cut lines, for whatever reason);
   - it is a JS/TS test file whose kept added text holds `EXTEND_CALL` (case 4), tested by a new `holdsExtendCall(file)`
     exported from `alwaysTrue.ts`, which scans `file.hunks[].added[].text` with `indexOf(EXTEND_CALL)`, exactly how
     `scanMatchers` finds a definition;
   - `tailAliasHit(file)` is true;
3. **anything else**: not read, not named, as today.

`textCutSignalFiles` names a read file on `textTruncated` (unchanged) or on a long-line mark. `lineCutSignalFiles` names
a read file on a long-line mark only. So a file named only for the 5000-line cut that also holds a token-free long line
gets the 5000-line sentence word for word (SPEC Assumption).

Case 4 answers the run 1 finding about a padded matcher name. A matcher name padded past character 400 inside an
`expect.extend(` object has no fixed spelling, so a JS/TS test file whose kept added text holds the call keeps CORE-406
for every long added line, wherever the long line is. AC-6's third diff has it before the call. A source file that holds
the call follows cases 1 and 2, since TI17 reads test files only.

`check.ts` builds `tailAliasHit` next to `ti03AliasMaps` (line 402). It is true when the file has
`textAddedTailWords`, `ti03AliasMaps` is defined, and some name of
`tailAliasNames(ti03AliasMaps.forFile(file).head, file.path)` passes `tailWordsHold`. A file with
`textAddedTailClean` and no `textAddedTailWords` (no word in its scanned lines) has no alias hit, which is right: a
line with no word holds no alias. `check.ts` passes the closure to both calls at lines 550 and 551 and updates the
comment above them. Not changed: `textTruncatedLevel`, the accept label, modes `warn` and `off` (`cutOff` already gives
no message in mode `off`), the vendored split (`signalDiff`), the message code, its texts, its fix hint and `schema/`.

### 6. Purity and this repository's own CI

- No new core text may match the purity patterns anywhere, comments included (`packages/core/test/purity-check.ts`:
  `process`, `require`, `fetch` or `globalThis` followed by `.` or `(`; the clock and random bans). The exit spelling
  stays `NODE_EXIT`, built from parts, and no comment spells it.
- No core source holds a coverage hint after a comment opener (TI13 runs over core sources on this repository's own
  pull request). The TI13 and TI16 words stay built from parts, as their modules already build them.
- Every line this change adds to a source, test, fixture, `CHANGELOG.md` or wrapped docs prose is under 400
  characters. Every long test line is built at run time with `repeat()`, and every marker in a test is built from parts
  (SPEC Constraints). The new fixtures under `fixtures/tail-scan/` hold no marker and no long line: the added line of
  each fixture diff is a placeholder the test fills at run time, and the fixtures are named `*.diff.txt` and `*.py.txt`
  so no fixture walk (`ac-stream-diff.test.ts` reads every `*.diff` under `fixtures/`) and no signal reads them.
- The TI08 probe of step 8b builds its twenty inline-snapshot lines at run time from the table's spelling, so no test
  line holds the call as a literal, and the test file adds no line that TI08 itself would count on this repository's
  own pull request.
- The 70,000-blank lines of step 8's G3-1 case and of AC-15 are built with `repeat()` at run time.

### 7. The measurement (AC-14)

After every source change and `pnpm build`, the 600 frozen TypeScript PRs run again by the recorder method of
PRECISION.md "Full re-run after N1". The recorder file, `REPORT_DIR` and the run CSV stay outside the repository (the
session scratchpad). The clone cache (`~/.cache/pharn-ci-corpus`, or `PHARN_CORPUS_CACHE`) is used when present.

```
node scripts/corpus-run.mjs --jobs 2 --cli <recorder> --out <scratch>/run-ts.csv
```

The review CSV is then written with the Write tool (never by a Bash redirect) at
`docs/precision/f7-tail-scan/review-ts.csv`, in the shape of `docs/precision/n1-rerun/review-ts.csv`. It holds every
signal row of the run, one `TEXT_TRUNCATED` row (severity `block`) for each PR whose JSON report holds a
`TEST_INTEGRITY_TEXT_TRUNCATED` error, and a `none` row for each other PR.

- **Signal rows.** This change alters no signal, so each row must equal a row of the N1.10 CSV. A row that differs is
  explained by a change merged after `4d4e37a` (N1.11, N1.14, the CORE-400 follow-ups) and reviewed against the real
  diff. A difference that no such change explains stops the build.
- **`TEXT_TRUNCATED` rows.** A row that names the same PR for the same reason as N1.10 keeps its verdict. All six were
  FP: `honojs/hono#4957`, `shadcn-ui/ui#11208`, `#11247`, `#12139`, `#12149` and `#12307`. `#11208` is also cut past
  5000 lines and stays blocked. A new reason is reviewed against the real diff.

The new section `### TEST_INTEGRITY_TEXT_TRUNCATED long-line tail scan (F7)` goes into `docs/PRECISION.md` right before
`### Limits`, after the "TI17 assert forms (N1.14)" paragraph. It names the CSV. It states how many of the 600 PRs
still carry the error and the false-block rate (under 1 %). It names the measured code as **base `ad105d9` plus this
change (the pull request's head)** and no other commit, since no stage makes a git write. It gives the command
`node scripts/corpus-rate.mjs docs/precision/f7-tail-scan/review-ts.csv`.

The measurement is the last step that depends on the source. If a source file changes after it (a fix in regress or
verify), the run is made again. If the corpus cannot be run, the build stops and writes no number (SPEC Constraints).
If the measured count is 6 or more, AC-14 fails: the build stops and reports, and it weakens nothing.

### 8. Import graph

`diff/unified.ts` imports `diff/tailScan.ts`, which imports `signals/tailTriggers.ts`, `signals/signalFiles.ts` (for
`codeFileKind`) and `testFiles.ts`; `tailTriggers.ts` imports the ten signal modules. `signalFiles.ts` imports
`DiffFile` from `diff/unified.ts` with `import type` only, so the new edge closes no cycle. The transitive value imports
of that set, listed by the earlier rounds, reach `ti10.ts` and its helpers (through `ti08.ts`),
`testIndex/runnerNames.ts` (through `runnerShadow.ts`, which imports `typescript5`), `gateInputs.ts`, `jsTestNames.ts`,
`text.ts` and a few leaf modules. None of them is a value importer of `diff/unified.ts` (those are `report.ts`,
`check.ts`, `chunkInputs.ts`, `injection/messages.ts` and `index.ts`), so the new edges close no cycle. Every one of
those modules is already in core's graph through `check.ts` and `index.ts`, so no bundle gains a module. A signal
module importing a value from `testIndex/` has precedent (`ti01.ts`, `testPairs.ts`). With lazy matchers a cycle could
not read an unset binding anyway; the build confirms with `pnpm build` and the full test run.

## Applied lessons

- none: `node pharn/floor/check-lessons-index.mjs . --verdict` printed `NO_CANON` in this run, so the project has no
  promoted lessons in `pharn/memory-bank/lessons-learned.md`.

## Steps

1. **Constants and tables in the signal modules** (section 3). Each reader still matches exactly what it matches today:
   - `testLines.ts`: `JS_SKIP_WORDS` and `JS_ONLY_WORD` drive `tokenOf`; export `TI03_TAIL_TRIGGERS` and `JS_ONLY_WORD`.
   - `ti03Exit.ts`: export `TI03_EXIT_TAIL_TRIGGERS`. `ti04.ts`: export `TI04_TAIL_TRIGGERS`. `ti08.ts`: export
     `TI08_INLINE_TAIL_TRIGGERS`.
   - `ti13.ts`: `JS_TOOLS`, `IGNORE_WORD`, `PRAGMA_WORD`, `NO_WORD` and `COVER_WORD` build `JS_MARKER`, `PY_MARKER` and
     `TI13_TAIL_TRIGGERS`. The `Family` type and the `DETAILS` keys stay.
   - `ti16.ts`: export `TI16_TAIL_TRIGGERS`, built from its existing constants.
   - `alwaysTrue.ts`: `ASSERT_WORD`, `DEF_WORD`, `RETURN_WORD`, `TRUE_WORD`, `PASS_WORD` and `ASSERT_TRUE_OPEN`
     replace the inline literals in `readLine`, `defName`, `bodyIsAlwaysTrue` and `alwaysTrueHelperLines`. Export
     `EXTEND_CALL`, `ASSERT_WORD`, `holdsExtendCall(file)` and `ALWAYS_TRUE_TAIL_TRIGGERS`.
   - `selfComparison.ts`: `pythonAssertHit` reads `ASSERT_WORD` and its length (in place of the literal `6`). Export
     `ASSERT_EQUAL_OPEN` and `SELF_COMPARISON_TAIL_TRIGGERS`.
   - `wildcardExpected.ts`: `pyEquality` reads `ASSERT_WORD` (and its length) and `ASSERT_EQUAL_OPEN`. Export
     `WILDCARD_TAIL_TRIGGERS`.
   - `runnerShadow.ts`: `BINDING_KEYWORDS` and `FUNCTION_WORD` drive `bindingKey`. Export
     `RUNNER_SHADOW_TAIL_TRIGGERS`, built with `RUNNER_NAMES`.
2. **`signals/tailTriggers.ts`**: `TailTriggerTable`, `TAIL_TRIGGER_TABLES` and `TAIL_SCAN_TOKENS`. Header comment:
   the tables are the signals' own data, `index.ts` does not re-export the list (index-exports.test.ts), and a spelling
   a reader matches inline outside its table is found by no test (section 3).
3. **`diff/tailScan.ts`**: `MAX_TAIL_SCAN_CHARS`, the atom reader with its bounded atom buffer, the substring index, the
   lazy memoized matchers, the filter, `tailScanFor(path)` returning
   `{ scan(line: string): boolean; words(): readonly number[] | undefined } | null` and deciding the matcher only
   through `codeFileKind(path)` (null when that is null, or when no matcher exists for the kind), and
   `tailWordsHold(words, name)`. Header comment: what it reads, the bound counted in UTF-16 code units (65,536, called
   64 KiB in the docs, so a non-ASCII line at the bound is more than 64 KiB of UTF-8), that the bound limits this scan
   only and not the reader's ink test (G3-1), linear time, that nothing of the line is stored or reported, and why the
   filter is 1,024 bits with two bit positions per word (a fixed, small `DiffFile` entry and no hash beyond the one
   computed while the atom is read), the point at which it fills up (a few hundred distinct words make false hits
   common, about 2,000 make it close to full), and that the loss of precision then is intended, because a false hit
   only marks a file CORE-406 marks today and never unmarks one (section 2).
4. **`diff/unified.ts`**: the entry's `tail` state (`unseen`, `clean`, `marker`, `unscanned`); for each added line
   longer than 400 while `tail` is `unseen` or `clean`, in this order (section 1): the ink test, which is a
   `hasInkFrom(text, MAX_KEPT_LINE_CHARS)` call with no cap that reads to the end of the line (G3-1; never capped at
   `MAX_TAIL_SCAN_CHARS`, never skipped because `addedLineCut` is already set); then, only for a line with ink, the
   lazily decided scanner on the entry's new path, the bound rule, and the scan. The two `finish` keys
   `textAddedTailClean` and `textAddedTailWords` with their `DiffFile` docs (the clean flag's absence is the safe
   side), a comment at the ink test saying it reads to the line's end on purpose (a marker behind more than 64 KiB of
   blanks must not pass for a blank tail), and the `MAX_KEPT_LINE_CHARS` comment naming the scan.
5. **`signals/ti03Aliases.ts`**: `tailAliasNames`.
6. **`signals/signalFiles.ts`**: `CodeFileKind` and `codeFileKind(path)`; `cutFilesRead` decides config first, then
   code through `codeFileKind`, then nothing (section 5), with the code branch marking on `textAddedLineCut` unless
   `textAddedTailClean` (or case 4, or the alias hit); the optional parameter on both exports; and their doc comments
   (the four cases, and the fail-closed fallback).
7. **`check.ts`**: the `tailAliasHit` closure, the two calls and the comment.
8. **Build unit test `packages/core/test/tail-scan.test.ts`** (rule 3). Every marker is built from parts, every source
   line is under 400 characters, and every report goes through `expectValidReport` where `check()` is used. It drives
   `codeFileKind`, `tailScanFor`, `parseUnifiedDiff` and `textCutSignalFiles` / `lineCutSignalFiles` directly, with the
   existing coverage fixture where a report is needed. It covers:
   - for every spelling of every table: 420 spaces and then the spelling, added to a file of that table's kind and
     language, leaves the file without `textAddedTailClean` and named by `lineCutSignalFiles`. For a `foldCase` table,
     the upper-case spelling marks too. For an `atoms` table, a blank between two atoms still marks. For a `substring`
     table, a word character in front still marks;
   - a case-sensitive atoms spelling with its case changed (`.Only`) does not mark, and neither does a token of the
     other language; such a file has `textAddedTailClean` and is not named;
   - `$` and a non-ASCII unit split atoms, and a non-breaking space is a blank;
   - the bound: a line of 65,536 units is read, and a line of 65,537 marks without being read;
   - **the ink test reads past the bound (G3-1)**: one test file (`src/padded.test.ts`) adds, in one hunk, a clean cut
     line (420 spaces and `log("runs");`) and then a line of 70,000 spaces followed by the it-dot-only call (built from
     parts). `parseUnifiedDiff` gives the entry `textAddedLineCut` and no `textAddedTailClean`, and
     `lineCutSignalFiles` names the file. The control is the same hunk whose second line is 70,000 spaces alone: the
     entry has `textAddedTailClean` and is not named. The same two lines in the other order are named too;
   - a word atom longer than every spelling atom (10,000 `x`) followed by a token still marks, and alone marks nothing;
   - a line whose part past 400 is only blanks gets neither key, even with a token in its first 400 characters;
   - **`codeFileKind`**: test/jsts, test/python, test/go, source/jsts and source/python by path; a `.tsx` under
     `packages/tests/fixtures/` is test/jsts; `conftest.py` and `vitest.setup.ts` are source; a workflow, a
     `package.json`, `pyproject.toml` and `.pharn/ci.yml` are null; and for each of those paths `tailScanFor` returns a
     scanner exactly when `codeFileKind` is not null;
   - **the fail-closed fallback**: a `DiffFile` built by hand for `src/a.ts` with `textAddedLineCut` and no
     `textAddedTailClean` is named by `lineCutSignalFiles`, and the same entry with `textAddedTailClean` is not;
   - **config before code**, fixture `fixtures/tail-scan/config-js-name.diff.txt` (modifies `ci/pharn.config.mjs`, its
     added line a placeholder filled with 500 `x`): `textCutSignalFiles(diff, "ci/pharn.config.mjs")` names the file
     (config branch, CORE-406), and with no config path it names nothing (code branch, clean);
   - **the scanner follows the new path**, fixtures `fixtures/tail-scan/rename-test-to-source.diff.txt`
     (`src/cart.test.ts` renamed to `src/cart.ts`) and `fixtures/tail-scan/rename-source-to-test.diff.txt` (the
     reverse), each adding one placeholder line: filled with 420 spaces and the it-dot-only call (built from parts),
     the rename to a source file is not named (source matcher, no such token) and the rename to a test file is named
     (test matcher); filled with 420 spaces and the V8 ignore-start comment (built from parts), the rename to a source
     file is named;
   - **a Python import alias end to end**, fixtures `fixtures/tail-scan/python-alias.diff.txt` (modifies
     `tests/test_alias.py` by one placeholder line) and `fixtures/tail-scan/test_alias.py.txt` (the file's text at
     base and head, holding `import pytest as pt` and one test), through `check()` in mode `block` with threshold null,
     `testSources` holding that text on both sides and `stubPythonIndex(sources, { "tests/test_alias.py": [["pt",
     "pytest"]] })`: the line filled with 420 spaces and `log("runs")` gives no `TEST_INTEGRITY_TEXT_TRUNCATED`
     message; filled with 420 spaces and `pt.skip("later")` it gives one, at level `error`, naming
     `tests/test_alias.py`, verdict `fail`; and the same marker line with a stub that has no alias pair gives none
     (which shows the mark came through the alias, since `pt.skip` is no table spelling);
   - `tailAliasNames` on a JS map (`maybe` bound to the it-skip spelling counts, `plain` bound to `it` does not) and on
     a Python map (`pt`, `m` and `sk` count, `np` does not); `tailWordsHold` on a hit, a miss, and the split rule for a
     name with `$`;
   - `holdsExtendCall` on kept added text with and without the call, and a call only on a removed line, which does
     not count;
   - every spelling has at most 8 atoms, and no last-atom candidate list is longer than a fixed bound.

   8b. **Build unit test `packages/core/test/tail-triggers-readers.test.ts`** (rule 3). For every table in
   `TAIL_TRIGGER_TABLES` the test holds a probe: the table's own reader, and a function from a spelling to the smallest
   input that reader needs for a hit, with the spelling in one slot or, where the reader counts lines, in one slot on
   each of the lines it needs (the probe may add text around a slot, never replace it). The test first asserts that
   every table has a probe, so a new table without one fails. Then, for every spelling: the probe input makes the
   reader react; the control input, the same text with only the slot replaced by a neutral word of the same length
   (letters for letters, so `.only` becomes `.xxxx`), makes it not react; and for a `foldCase` table the upper-cased
   spelling also makes it react. Every spelling and marker comes from the tables at run time, so no test line holds a
   literal marker. The readers, by export:
   - `TI03_TAIL_TRIGGERS`: `parseJsTestCall` (token not `none`), `parsePythonSkip` (not null), `parseGoSkip` (not
     null), each from `testLines.ts`;
   - `TI03_EXIT_TAIL_TRIGGERS`: `exitCallLines(file, python)` on a test file and on a source file (non-empty);
   - `TI04_TAIL_TRIGGERS`: `parseJsTestCall` (token `only`);
   - `TI08_INLINE_TAIL_TRIGGERS`: `detectTI08` on a modified JS/TS test file (`src/snap.test.ts`) with one hunk that
     removes ten lines and adds ten lines. Removed line `i` (for `i` from 0 to 9) is
     `` `expect(view${i}).${spelling}"old${i}");` `` and added line `i` is `` `expect(view${i}).${spelling}"new${i}");` ``,
     so every line holds the spelling and no added line equals a removed one after trimming. `detectInlineRewrites`
     then counts ten rewritten lines, which meets `MIN_INLINE_REWRITES` (10, `ti08.ts` line 13, checked at line 113),
     and `detectTI08` gives exactly one signal with id `TI08` and path `src/snap.test.ts`. The control is the same hunk
     with the slot replaced in the ten added lines only: no added line holds the spelling, nothing is rewritten, and
     `detectTI08` gives no TI08 signal for the file. The probe builds all twenty lines at run time from the table's
     spelling (section 6);
   - `TI13_TAIL_TRIGGERS`: `detectTI13` on a source file of the table's language, the spelling in a comment completed
     to a whole marker where the reader needs one (the Python `pragma` prefixes);
   - `TI16_TAIL_TRIGGERS`: `detectTI16` on a test file of the table's language, the spelling in a comment;
   - `SELF_COMPARISON_TAIL_TRIGGERS`: `selfComparisonLines(file, language)` on an added self-comparison line;
   - `ALWAYS_TRUE_TAIL_TRIGGERS`: `alwaysTrueMatcherLines` (the extend call and `pass`) and `alwaysTrueHelperLines`
     (the Python helper words and the assert-true opener);
   - `WILDCARD_TAIL_TRIGGERS`: `wildcardReplacementLines(file, language)` on a hunk that removes an equality line and
     adds the same with a wildcard expected value;
   - `RUNNER_SHADOW_TAIL_TRIGGERS`: `shadowBindingLines(file, RUNNER_NAMES)` on an added binding line.

   A spelling for which no input makes its reader react is a finding, not a test to loosen: the build stops and
   reports it, and the plan is revised (the spelling leaves the table only if the reader truly never reads it). The
   test cannot find a spelling a reader matches that its table lacks; its header comment says so.
9. **Existing tests the SPEC names** (rule 4; each change is named in the PR description). Where a long line only
   stands for a cut, it takes a long line whose tail holds a token, built from parts, and its expectation stays. For
   the `.js` and `.ts` source files of the vendored and removed-line tests that line is `"a=1;".repeat(145)` followed
   by the V8 ignore-next block comment (20 characters, built from parts). It is still exactly 600 characters, so every
   `toHaveLength(600)` stays, and the hint sits past index 400, where TI13 does not see it. For test files it is the
   padded focus call the file already builds. The files:
   - `ac-long-line-cut.test.ts`, AC-4 only: the minified line now gives no message and a verdict that is not `fail`;
     the accept-label half keeps its expectation on the padded focus line; the title says both;
   - `ac-removed-long-line.test.ts` (`LONG`, on `packages/core/src/report.ts`), `ac-vendored-marker-exempt.test.ts`
     (`LONG`), `ac-vendored-marker-patterns.test.ts` (`LONG`), `check-vendored-exempt.test.ts` (the two added
     `a=1;` lines on `src/a.ts` and `vendor/a.js`, so the vendored case still shows the exemption at work), and
     `packages/cli/test/ac-vendored-marker-cli.test.ts` (`LONG`);
   - `diff-long-line-cut.test.ts`: the `${PAD}x` lines of `src/focus.test.ts` that `textCutSignalFiles`,
     `lineCutSignalFiles` or `check()` must name take a token (lines 89 and 150). The deleted, blank-tail and
     5000-line lines stay.

   `diff-added-line-cut.test.ts` is on the SPEC's list of tests known to be of this kind, but by the SPEC's rule ("the
   rule, not the list, decides") it is left unchanged. It reads only `textLineCut` and `textAddedLineCut` from the
   parser, and those keep their meaning, so the new rule does not change its outcome. Other tests read by the earlier
   rounds that add a long token-free code line (`ac-unreadable-fails-accept`, `-hints`, `-mode-warn`, `-mode-off`, with
   a 4,013-character line in `src/deep.test.ts`) assert on `TEST_INTEGRITY_INDEX_UNAVAILABLE` and on the 5000-line
   case, so they should pass unchanged.
10. **Verify locally**: `pnpm build` (refreshes `packages/action/dist/index.js`, rule 7), `pnpm lint` and `pnpm test`.
    If an existing test outside step 9's list fails, the build stops and reports it. It does not edit that test: under
    the SPEC's rule such a test may need to change, but it is outside this plan's `## Files`, so the plan must be
    revised first.
11. **Measure** (section 7), and write the CSV and the PRECISION.md section.
12. **Docs** (AC-13). Every passage keeps the phrases the existing docs tests read and stays true. None of the three
    passages that ac-cut-blocks-all-files-docs.test.ts reads may contain `exclud` (any case) or `.gitattributes`.
    **The unit:** each passage that says 64 KiB keeps the AC-13 phrase whole (`up to 64 KiB` in LIMITS, `bounded at
    64 KiB per line` in THREAT-MODEL) and names the unit in a separate following sentence, never inside the phrase: the
    bound counts 65,536 UTF-16 code units, so a line of non-ASCII text can hold more than 64 KiB of UTF-8 before it is
    reached.
    - `docs/LIMITS.md` section 8, the "The diff." item, says that the part of an added line past character 400 is read
      once, up to 64 KiB, for the tokens the line-reading signals react to, followed by the unit sentence. It names the
      four cases in which a long added line still marks its file:
      1. a token in that part, or a marker across character 400 (a token that ends past it, or a token in the first
         400 characters, since every reader is treated as still reading there; a quote or a bracket still open at
         character 400 after such a token is such a marker);
      2. a line longer than 64 KiB;
      3. any character other than a space, a tab or a carriage return past character 400 in a workflow, a
         `package.json`, a pytest config file or the pharn-ci config;
      4. the same in a JS/TS test file whose added lines hold `expect.extend(`.

      It says that a change past character 400 that holds no token, such as the value of an inline snapshot or a test
      name longer than the cut, is not seen and gives no message. It says that a line whose part past character 400 is
      only spaces, tabs or carriage returns marks nothing at any length, as before. It says that the tokens come from
      tables the signals export, that a test feeds each table entry to its own reader, and that a spelling a reader
      matches but its table lacks is caught by no test. The sentence that today says a minified or generated line in a
      test file is an error in mode `block` is rewritten so that "minified or generated line" stays and is true: such a
      line is an error in mode `block` only in those four cases, and the accept label lowers it. The old sentence `a
      minified or generated line over 400 characters in a test file is therefore an error in mode` is gone. Kept
      phrases: "400 characters", "a space, a tab or a carriage return", "`TEST_INTEGRITY_TEXT_TRUNCATED`", "minified or
      generated line", "error in mode `block`", "error in mode `block` for every file it names", "generated file",
      "accept label", "mode `warn`".
    - The `docs/output.md` row (already over 400 characters, edited in place) and the `docs/checks/test-integrity.md`
      paragraph that holds "5000 changed lines" each say that a long added line marks the file only in those four
      cases. The row keeps "more than 5000 changed lines" and "a changed line longer than 400 characters". The
      paragraph keeps its sentences about the added JS/TS test file that cannot be read (a warning) and about the added
      test file cut past 5000 changed lines (an error in mode `block`).
    - `docs/THREAT-MODEL.md`: a new residual 47 after residual 46 (see residual 16). The part of an added line past
      character 400 is read by one linear scan bounded at 64 KiB per line, for a yes/no answer and a 1,024-bit
      word-hash filter, and none of that text reaches a report, a message or an upload; then the unit sentence.
13. **`CHANGELOG.md`**: one wrapped line under `## [Unreleased]`, `### Changed`.
14. **Pull request description** (not a file): names each existing test step 9 changes and why, and states the limit of
    section 3 (a spelling a reader matches but its table lacks is found by no test).

## Files

- `packages/core/src/diff/unified.ts` — the entry's tail verdict; an uncapped ink test, then the scan, on each long added line of a code file; adds `textAddedTailClean` and `textAddedTailWords` to `DiffFile`
- `packages/core/src/diff/tailScan.ts` — new: the bounded one-pass scan, atom and substring matching, lazy matchers, the word filter (its size and fill point in the header comment), `tailScanFor` (through `codeFileKind`), `tailWordsHold`
- `packages/core/src/signals/tailTriggers.ts` — new: `TailTriggerTable`, `TAIL_TRIGGER_TABLES`, `TAIL_SCAN_TOKENS`
- `packages/core/src/signals/testLines.ts` — `JS_SKIP_WORDS` and `JS_ONLY_WORD` named once; exports `TI03_TAIL_TRIGGERS` (JS, Python and Go skip readers)
- `packages/core/src/signals/ti03Exit.ts` — exports `TI03_EXIT_TAIL_TRIGGERS`
- `packages/core/src/signals/ti03Aliases.ts` — adds `tailAliasNames`
- `packages/core/src/signals/ti04.ts` — exports `TI04_TAIL_TRIGGERS`
- `packages/core/src/signals/ti08.ts` — exports `TI08_INLINE_TAIL_TRIGGERS`
- `packages/core/src/signals/ti13.ts` — marker words named once and shared by the patterns; exports `TI13_TAIL_TRIGGERS`
- `packages/core/src/signals/ti16.ts` — exports `TI16_TAIL_TRIGGERS`
- `packages/core/src/signals/selfComparison.ts` — reads the shared `ASSERT_WORD`; exports `ASSERT_EQUAL_OPEN` and `SELF_COMPARISON_TAIL_TRIGGERS`
- `packages/core/src/signals/alwaysTrue.ts` — reader words named once; exports `EXTEND_CALL`, `ASSERT_WORD`, `holdsExtendCall`, `ALWAYS_TRUE_TAIL_TRIGGERS`
- `packages/core/src/signals/wildcardExpected.ts` — reads the shared `ASSERT_WORD` and `ASSERT_EQUAL_OPEN`; exports `WILDCARD_TAIL_TRIGGERS`
- `packages/core/src/signals/runnerShadow.ts` — `BINDING_KEYWORDS` and `FUNCTION_WORD` named once; exports `RUNNER_SHADOW_TAIL_TRIGGERS`
- `packages/core/src/signals/signalFiles.ts` — `codeFileKind`, the one classifier; the long-line rule by kind (config first, cases 1 to 4, the fail-closed fallback); optional `tailAliasHit` on `textCutSignalFiles` and `lineCutSignalFiles`
- `packages/core/src/check.ts` — builds `tailAliasHit` from the TI03 alias maps and passes it to both cut calls
- `packages/core/test/tail-scan.test.ts` — new build unit test of the scan, the uncapped ink test, the classifier, the fallback, the config order, the rename, the Python alias end to end, the alias names and `holdsExtendCall`
- `packages/core/test/tail-triggers-readers.test.ts` — new build unit test: every table entry makes its own reader react, and its control does not (the TI08 probe rewrites ten inline-snapshot lines)
- `fixtures/tail-scan/config-js-name.diff.txt` — new: a diff of `ci/pharn.config.mjs` with a placeholder added line
- `fixtures/tail-scan/rename-test-to-source.diff.txt` — new: a rename of `src/cart.test.ts` to `src/cart.ts` with a placeholder added line
- `fixtures/tail-scan/rename-source-to-test.diff.txt` — new: a rename of `src/cart.ts` to `src/cart.test.ts` with a placeholder added line
- `fixtures/tail-scan/python-alias.diff.txt` — new: a diff of `tests/test_alias.py` with a placeholder added line
- `fixtures/tail-scan/test_alias.py.txt` — new: the text of `tests/test_alias.py`, with `import pytest as pt`
- `packages/core/test/ac-long-line-cut.test.ts` — AC-4 only: the minified line gives no message; the accept-label half uses the padded focus line
- `packages/core/test/ac-removed-long-line.test.ts` — the long added line that stands for a cut takes a token in its tail
- `packages/core/test/ac-vendored-marker-exempt.test.ts` — the long line that stands for a cut takes a token in its tail
- `packages/core/test/ac-vendored-marker-patterns.test.ts` — the long line that stands for a cut takes a token in its tail
- `packages/core/test/check-vendored-exempt.test.ts` — the long added lines that stand for a cut take a token in their tail
- `packages/core/test/diff-long-line-cut.test.ts` — the padded test-file lines that must be named take a token in their tail
- `packages/cli/test/ac-vendored-marker-cli.test.ts` — the long line that stands for a cut takes a token in its tail
- `docs/LIMITS.md` — section 8, "The diff." item: the tail scan, its unit, the four cases, the named limits
- `docs/output.md` — the `TEST_INTEGRITY_TEXT_TRUNCATED` row: the four cases
- `docs/checks/test-integrity.md` — the paragraph about a file cut at a long added line: the four cases
- `docs/THREAT-MODEL.md` — new residual 47: the tail scan as a new read of untrusted diff text, linear, 64 KiB per line with its unit, nothing reported
- `docs/PRECISION.md` — new section `### TEST_INTEGRITY_TEXT_TRUNCATED long-line tail scan (F7)` with the measured count and rate
- `docs/precision/f7-tail-scan/review-ts.csv` — new: the review CSV of the 600-PR TypeScript re-run
- `CHANGELOG.md` — one line under Unreleased, Changed
- `packages/action/dist/index.js` — rebuilt (rule 7)

### Explicitly not touched

- `packages/core/src/index.ts` — `TAIL_SCAN_TOKENS` is not re-exported; index-exports.test.ts requires every index export to be imported by the product
- `packages/core/src/report.ts` — message text, `textTruncatedLevel` and its comments stay
- `packages/core/src/chunkInputs.ts` — no option is needed; the scan is inside the reader
- `packages/core/src/signals/ti01.ts` — reads `textLineCut`, unchanged
- `packages/core/src/signals/ti17.ts` — calls its readers, unchanged; the four reader tables are exported by the reader modules
- `packages/core/src/testIndex/runnerNames.ts` — `RUNNER_NAMES` is imported, not changed
- `packages/core/src/jsTestNames.ts` — the head sets are imported, not changed
- `packages/core/src/testFiles.ts` — `isTestFile` is read by `codeFileKind`, not changed
- `packages/core/test/python-index-stub.ts` — `stubPythonIndex` is used as it is
- `packages/core/test/diff-added-line-cut.test.ts` — passes unchanged: it reads only `textLineCut` and `textAddedLineCut`
- `packages/core/test/ac-stream-diff.test.ts` — must stay equal; the always-on scan keeps both parse paths identical, and the new fixtures are not `*.diff`
- `packages/core/test/index-exports.test.ts` — unchanged; the list is exported from `signals/tailTriggers.ts`
- the pinned tests of the SPEC's Constraints (`ac-text-truncated`, `text-truncated-level`, `ac-cut-blocks-all-files`, `ac-cut-blocks-all-files-docs`, `ac-long-line-cut-docs`, `ac-release-changelog`, the CLI and Action `ac-long-line-cut` tests) — stay green unchanged
- `schema/report.v2.json` — no schema change
- `.agents/skills/pharn-ci-explain/references/codes.md` — out of scope
- `packages/action/dist/typescript.js` — no `typescript5` change; the build copies it byte for byte
- `pharn/features/text-truncated-tail-scan/` and `pharn/features/text-truncated-tail-scan-2/` — the earlier runs' records, read as data only

## Acceptance mapping

- AC-1 → section 3's spot check (no AC-1 line holds a spelling of its matcher), so each file is `textAddedTailClean`,
  and section 5 (a clean code file is marked only on case 4 or an alias hit, and neither applies).
- AC-2 → each of the twelve markers is a spelling of its file's matcher (`.only`, `.skip`, `process.exit`,
  `eslint-disable`, `expect(`, the substring `toMatchInlineSnapshot(`, `assert`, `pytest.skip`, `def`, `t.Skip`,
  `v8 ignore`, `pragma`). Past index 400 it sets the `marker` verdict, so the file has no `textAddedTailClean`,
  `lineCutSignalFiles` names it and the text names `400 characters`. The `log(` lines match nothing.
- AC-3 → `.only` starts at index 399 and ends past 400, and any match counts. The `log(` line holds none.
- AC-4 → the JS index's head map binds `maybe` to the it-skip spelling, and `tailAliasNames` counts it. The second
  diff's filter holds `maybe`, so `tailAliasHit` marks the file; the first diff's filter does not hold it.
- AC-5 → section 2: a head token counts (`expect(`, `assert`), whatever lies between it and index 400. The controls
  hold no token.
- AC-6 → case 4 for the first and third diffs (`expect.extend(` in kept added text plus a cut line with ink). The
  second diff holds neither the call nor a token.
- AC-7 → the `MAX_TAIL_SCAN_CHARS` bound, and the TI13 spelling in the source/jsts matcher.
- AC-8 → the config branch, decided first, keeps `textAddedLineCut`; `src/app.ts` takes the code branch, is clean and
  holds no token.
- AC-9 → `TAIL_SCAN_TOKENS` is by construction the distinct spellings of `TAIL_TRIGGER_TABLES`, the ten exports the test
  imports; the AC-9 test shows that no exported table was left out of the list. That a reader still reacts to every
  entry of its table is shown by step 8b (for TI08, through ten rewritten lines); that a reader matches no spelling its
  table lacks is a stated limit, not a check (section 3).
- AC-10 → one loop per line, bounded work per unit and per atom, and constant memory for a long atom. The ink test
  stops within a unit or two of index 400 on these lines, since the fragment is mostly ink. The near misses match nothing.
- AC-11 and AC-12 → the CLI (`readDiffChunks`) and the Action (`readDiffChunks`, or `check()` on the compare text) parse
  through the same reader, so the same rule applies. The exit code and the step failure follow the unchanged level rule.
- AC-13 → step 12 (the AC phrases kept whole, the unit in a separate sentence).
- AC-14 → section 7 and step 11.
- AC-15 → section 1, in its order: the ink test reads to the end of the line with no cap, and the bound rule comes
  after it. First diff: the clean line sets `clean`; the line of 70,000 spaces has no ink past 400, so it is neither
  scanned nor taken for case 2, and the file keeps `textAddedTailClean` (no message). Second diff: the clean line sets
  `clean`; the next line has ink at index 70,000, found by the uncapped ink test although `addedLineCut` is already
  set, and it is longer than `MAX_TAIL_SCAN_CHARS`, so `tail` becomes `marker` and the file is named with the
  400-character sentence. Third diff: the focus line comes first, has ink, is over the bound and sets `marker`, which
  is final. Step 8's G3-1 case covers the same three inputs at the parser level.

## Risks & open questions

- **Reader-to-table drift, one direction unchecked.** Step 8b shows that every table entry still makes its reader
  react. Nothing shows that a reader matches no spelling its table lacks: a literal added inline to a reader
  (`tokenOf`, `bindingKey`, ...) instead of to the shared constant would be missed by the scan, and a padded marker in
  that spelling would lose the cut error, with no test failing. That is a limit, stated in `docs/LIMITS.md`, in
  `tailTriggers.ts`'s header and in the pull request description; its backstop is the review of any reader change.
- **The ink test is unbounded on purpose (G3-1).** It reads each long added line of a file to its end while the file's
  verdict is `unseen` or `clean`, which is up to one extra pass per such line beyond today's single pass. It is a
  plain loop with no allocation, so the reader stays linear in the diff; AC-10's growth bound covers the scan beside
  it. A build that caps it at `MAX_TAIL_SCAN_CHARS`, or skips it once `addedLineCut` is set, fails AC-15 and step 8's
  G3-1 case.
- **The head-token decision.** Treating every head token on a cut line as a reader still reading (section 2) marks
  some lines whose statement closed before index 400 (`expect(a).toBe(b); const css = "…"`). That is the plan's choice
  under the SPEC's Assumption, and it costs precision only. It can never mark a file that CORE-406 does not mark, so
  the measured count cannot rise above N1.10's six.
- **The clean verdict is all or nothing per file.** One cut line with a token, or one line over the bound, removes
  `textAddedTailClean` for the whole file, and an unscanned file keeps CORE-406. Both are the fail-closed direction.
- **Precision on the corpus.** Two of the six TypeScript false blocks are test files (a 1,665-character CSS string in
  `transform-tw-prefix.test.ts`, Tailwind strings in `transform-menu.test.ts`), and two more are files under a test
  directory (`packages/tests/fixtures/…/page.tsx`, `packages/registry/test/fixtures/…`), which `isTestFile` treats as
  test files. If their long lines hold a jsts test token (an `expect(` around the string, say) they stay blocked. The
  source-file case (`compress.ts`) and the three `code-block.tsx` files hold no source token by the N1.10 review
  notes, and `#11208` stays for its 5000-line cut. AC-14 is on the measured count; 6 or more stops the build
  (section 7).
- **The word filter** is derived from the line but is not text. It lives only on `DiffFile`, never in a report, an
  upload or a message. It exists because the alias maps are built from the test index after the diff is parsed. A full
  filter marks every file whose alias map has a counted name, which fails closed; section 2 and step 3's header
  comment say why its size was chosen and when it fills up.
- **Step 8b probes.** Some readers need more than one spelling in one line before they react: the Python `pragma`
  prefixes need a whole marker, the helper words and `pass` need their surrounding definition, and TI08's inline reader
  needs at least `MIN_INLINE_REWRITES` (ten) rewritten lines in one file, so its probe removes ten lines and adds ten
  different ones, each holding the spelling. If a spelling turns out to make its reader react in no input, the build
  stops and the plan is revised; it does not drop the spelling's assertion.
- **Other existing tests.** Every test that names `TEST_INTEGRITY_TEXT_TRUNCATED` or a cut flag was read by the earlier
  rounds, and step 9 lists the ones the new rule changes. A test that reaches the rule without naming either (a verdict
  that rests only on a token-free long code line) was not found but cannot be ruled out by grep. If one fails, the
  build stops and the plan is revised (step 10).
- **Python alias maps** come only from the Python test index. With no `python3`, a Python alias in a cut line is not
  seen, as TI03 reads it (SPEC Assumption). Step 8 covers the path with a stub index.
- **Corpus access.** The build needs the clone cache or git access to GitHub. Without them it stops, and a person makes
  the measurement (SPEC Assumption).
- **Base.** AC-14 names base `ad105d9`. If the branch is moved onto another base before it is measured, a person
  revises the SPEC (SPEC Assumption).
- **Host load.** Run 2 stopped because the entry `test` gate was red under host load (5000 ms timeouts). That is outside
  this plan; the orchestrator's entry gates decide it. AC-15's lines of 70,000 units and AC-7's add parse work of the
  same size as the existing long-line tests.
