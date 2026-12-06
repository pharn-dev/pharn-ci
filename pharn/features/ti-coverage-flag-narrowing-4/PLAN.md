---
spec_id: ti-coverage-flag-narrowing-4
spec_content_hash: d297b453b2bc222d72b8c1368f4da1414c812fa252b0c8e1e8a776c6158f48dc
applied_lessons: none
---

## Approach

ADVISORY model work. This is a first plan for run 4 of N1.11 (Linear CORE-400). It is written against today's tree
(HEAD `6062fe4d`) and does not reuse the plans of the three earlier runs. Their grill findings were read as data, and
the rules below already answer the ones that still apply: the three digest tests, the in-place rewrite of the LIMITS
"Report flags added" bullet, the 16-reading bound on the TI10 fallback, and the `removedFlags` definition. The build
reads this PLAN and not the SPEC, so every flag name, value rule and sentence the build needs is restated here.

Read in this run:

- `packages/core/src/signals/ti10.ts`.
  - `scriptsObjectFindings` compares one base value with one head value per `test…` key.
  - `diffLineFindings` keeps one `Set<Kind>` per removed `test…` key, then reads each added line.
  - `DETAILS` holds one fixed sentence per `Kind`, and `capFindings` keeps 20 per file.
- `packages/core/src/signals/ti11.ts`.
  - `REPORT_FLAGS` and `REPORT_VALUE_NAMES` list the coverage switch words, and `isReportFlag` checks for a `--cov=` prefix.
  - The other pieces read here: `splitFlags`, `carriesFlags`, `keptBy`, `MAX_FLAG_CANDIDATES` = 16, `SENTENCES`, and
    the per-file loop (`lostCommand` and then the named-files warn only when `lostCommand` is undefined).
- `packages/core/src/signals/ti11Keys.ts`: `testKeysOf` and `keyOf`. `keyOf` drops the launcher and drops the one `--`
  right after a package-manager script name.
- `packages/core/src/signals/scriptPositionals.ts`: `commandsOf`, a private word splitter that groups quotes. Its `--cov`
  branch takes the next word unless that word names a test file.
- `packages/core/src/signals/packageManagerFlags.ts`.
- The existing tests that pin the current behaviour: `ac-core71-ti11-flags.test.ts` (every NARROWING and LOST case
  starts from a command with no coverage switch, or ends in one with no `--cov`), `ac-n1f3-ti11-keys-once.test.ts`
  (counts `testKeysOf` calls), `ac-n1f2-shared-pm-flags.test.ts` and `ac-ti10pos-pm-flags.test.ts` (no workspace-flag
  literal in `ti11.ts`, `ti11Keys.ts` or `scriptPositionals.ts`).
- Every TI10 and TI11 fixture that holds a coverage flag. Each one starts from a command with no coverage switch, so
  none of them reaches the new rules.

The design has three parts:

1. **One module of names.** A new `coverageFlags.ts` holds the coverage switch and scope flag names, written once. It
   also classifies a word and holds the plain-value rule. `ti11.ts` builds `REPORT_FLAGS` from it, and
   `scriptPositionals.ts` takes `--cov` from it.
2. **One scope record and its comparison.** A new `coverageScope.ts` defines the record, its builder, and the narrowing,
   switched-off and same-families tests. Both signals read it.
3. **Two readers, one per signal.**
   - `ti10Coverage.ts` reads a script value in the words of the positional reader (`commandsOf`, now exported).
   - `ti11Coverage.ts` reads a TI11 test key with the certainty rules and returns its stripped key.
   - `ti10.ts` and `ti11.ts` call them. TI11 calls them only for a removed key that today's `keptBy` does not keep, so
     every edit that today's rule keeps is unchanged.

**One narrowing of the SPEC's certainty, as the Constraints allow** ("the PLAN may read fewer commands with certainty
than Scope names, never more"). In TI11 a removed command and an added command count as "of that kind" only when they
switch on the **same set** of families, not just one shared family. Without this rule, `vitest run --coverage` changed
to `vitest run --coverage --cov=pkg --cov-config=a.ini` would be kept. That edit is a removed step today and is not a
kept form, because the pytest-cov family is adopted with a config flag. No criterion needs two commands with different
family sets to be kept: the one such case, AC-13's `vitest run --coverage` to `vitest run --coverage --cov=pkg`, is
already kept by today's `keptBy`.

## Applied lessons

- none. The project has no promoted lessons yet: `check-lessons-index.mjs --verdict` printed `NO_CANON` in this run.

## Steps

### 1. `packages/core/src/signals/coverageFlags.ts` (new): the names, written once

- `export type CoverageFamily = "js" | "py"`. `js` is the vitest and jest family, `py` the pytest-cov family.
- The names, each exported once:
  - `JS_COVERAGE_SWITCHES`: `--coverage`, `--coverage=true`, `--coverage.enabled`, `--coverage.enabled=true`, each
    matched as the whole word.
  - `JS_INCLUDE_FLAGS`: `--coverage.include`, `--collectCoverageFrom`.
  - `JS_EXCLUDE_FLAGS`: `--coverage.exclude`, `--coveragePathIgnorePatterns`.
  - `JS_ALL_OFF_WORDS`: `--coverage.all=false`, `--no-coverage.all`, each matched as the whole word.
  - `COV_FLAG = "--cov"`: the pytest-cov switch and include flag at once.
  - `COV_CONFIG_FLAG = "--cov-config"`.

  Use plain string arrays or sets. Write no workspace-flag literal (`"--filter"`, `"--prefix"`, ...).
- `export type CoverageWord`: one of the following.
  - `{ role: "switch" }`
  - `{ role: "all-off"; word: string }`
  - `{ role: "include" | "exclude" | "config" | "cov"; name: string; value: string | null }`, where `value` is `null`
    when the flag is written alone and is the text after the first `=` otherwise (possibly `""`).
- `export function coverageWordOf(word: string): CoverageWord | null`.
  - A whole-word switch gives `switch`, and a whole-word all-off word gives `all-off`.
  - `word === "--cov"` gives `cov` with value `null`, and `word.startsWith("--cov=")` gives `cov` with the rest.
  - For each include, exclude and config name: `word === name` gives that role with value `null`, and
    `word.startsWith(name + "=")` gives that role with the rest.
  - Anything else gives `null`, for example `--coverage.all`, `--coverage.all=true`, `--coverage=false`, `--no-cov`,
    `--cov-report=…` and `--cov-fail-under=…`.
  - The family is implied by the role: `cov` and `config` are `py`, and the rest are `js`.
- `export function isPlainValue(value: string, ownWord: boolean): boolean`.
  - `value !== ""` and `/^[A-Za-z0-9_.,:=/@+*-]+$/.test(value)` (ASCII letters and digits, `_ . , : = / @ + -` and
    `*`).
  - It also needs `ownWord || !value.includes("*")`: a `*` is plain only inside the flag's own `--flag=value` word.
  - Any other character makes the value not plain: a quote, `!`, `?`, `[`, `{`, `$`, a space or a shell operator.
  - ASCII-only letters is the conservative reading: a non-ASCII letter makes a TI10 value unknown, which is the
    reporting side, and makes a TI11 command fall back to today's rule.

### 2. `packages/core/src/signals/coverageScope.ts` (new): the record and its comparison

- `export interface CoverageScope`:
  - `jsOn`, `pyOn` (the families the words switch on).
  - `jsCarried` (switch, all-off word, or a js scope flag with a non-empty value). There is no separate `pyCarried`,
    because only `--cov` carries py and `--cov` also switches it on, so py is carried exactly when `pyOn`.
  - `include: Map<string, Set<string>>` (js include flag name → value texts).
  - `notPlain: Set<string>` (`name + "\0" + value` of every include value that is not plain, js include flags and
    `--cov`).
  - `covBare: boolean`, `cov: Set<string>`.
  - `exclude: Set<string>` (`name + "\0" + value`), `allOff: Set<string>` (the words as written).
  - `config: string[]` (`--cov-config` values in the order written).
- `export function emptyScope(): CoverageScope`.
- `export function addCoverageWord(scope, word: CoverageWord, value: string | null, plain: boolean): void`. The caller
  has already resolved the value and never passes an empty one.
  - `switch`: `jsOn = jsCarried = true`.
  - `all-off`: `allOff.add(word.word)`, `jsCarried = true`.
  - `cov`: with `value === null`, `covBare = true` and `pyOn = true`. With a value, `cov.add(value)`, `pyOn = true`,
    and `notPlain.add` when not plain.
  - `include`: add to `include[name]`, `jsCarried = true`, and `notPlain.add` when not plain.
  - `exclude`: `exclude.add(name\0value)`, `jsCarried = true`.
  - `config`: `config.push(value)`. This does not carry the family (owner's decision 1).
- `export const carriesCoverage = (s) => s.jsCarried || s.pyOn`.
- `export const switchesOff = (base, head) => (base.jsOn && !head.jsOn) || (base.pyOn && !head.pyOn)`.
- `export const sameFamilies = (a, b) => a.jsOn === b.jsOn && a.pyOn === b.pyOn`.
- `export function narrowsScope(base, head): boolean`. It judges only a family the base carries, so a family the base
  does not carry is adopted and never narrowed.
  - When `base.jsCarried`, it is true if any of these holds:
    - **include**: for some js include flag the head has a non-empty value set, and the base had no value for that flag
      or had a value the head lacks;
    - **unknown include**: a `notPlain` entry of the head for a js include flag whose value text is not in the base's
      `include` set for that flag;
    - **exclude**: a head `exclude` entry that the base lacks;
    - **all-off**: a head `allOff` word that the base lacks, compared as text, so one spelling replaced by the other
      counts.
  - When `base.pyOn`, it is true if either of these holds:
    - **`--cov`**: the head is not `covBare` and has `cov` values, and either `base.covBare` is set, or a base `cov`
      value is not in the head, or a head `notPlain` `--cov` value is not in `base.cov`. A head that holds a bare
      `--cov` never narrows by `--cov`.
    - **config**: the head `config` list is not the base list, element by element in order (one added, changed,
      removed or moved).
  - Otherwise it is false.
- Everything is sets and arrays, so a comparison is linear in the two scopes.

### 3. `packages/core/src/signals/scriptPositionals.ts`: export the splitter, take `--cov` from the module

- `export` the existing `commandsOf` with no other change, and add one sentence to its docblock saying that
  `ti10Coverage.ts` reads it too.
- Replace the literal `"--cov"` in `narrowsByPositionals` with `COV_FLAG` from `./coverageFlags.js`.
- The positional reading does not change, and neither does anything else here.

### 4. `packages/core/src/signals/ti10Coverage.ts` (new): TI10's reading of a script value

- `export function scriptCoverage(value: string): CoverageScope`. For each command of `commandsOf(value)`, walk its
  words with an index `i`:
  - `cw = coverageWordOf(word)`. When it is `null`, skip the word.
  - `switch` / `all-off`: `addCoverageWord(scope, cw, null, true)`.
  - A flag written with `=` (`cw.value !== null`):
    - `v = unquote(cw.value)`, where `unquote` removes one pair of matching `'` or `"` around the value.
    - When `v === ""`, the word is ignored: it is neither a switch nor a scope flag (`--cov=`, `--coverage.include=`).
    - Otherwise call `add(cw, v, isPlainValue(v, true))`.
  - `cov` written alone: look at `next = words[i + 1]`.
    - When `next` exists, does not start with `-`, and `!namesTestFile(next)` (imported from `scriptPositionals.ts`):
      `v = unquote(next)` and `i += 1`. When `v === ""` the flag is ignored; otherwise `add(cw, v, isPlainValue(v,
      false))`.
    - Otherwise call `add(cw, null, true)` (bare: the whole project).
  - Another scope flag written alone: when `next` exists and does not start with `-`, take `v = unquote(next)` and
    `i += 1` (ignored when empty), then `add(cw, v, isPlainValue(v, false))`. Otherwise the flag has no value word and
    is ignored, read like any flag TI10 does not know.
  - The test for "starts with `-`" is on the raw word.
- `export function scriptCoverageNarrowed(base: CoverageScope, head: CoverageScope): boolean` is
  `carriesCoverage(base) && (switchesOff(base, head) || narrowsScope(base, head))`.
- The reader is one pass over the words of `commandsOf`, so it is linear in the value.

### 5. `packages/core/src/signals/ti10.ts`: the new kind

- Add `"coverage-narrowed"` to `Kind`, with the fixed sentence in `DETAILS`: `"A test script now narrows what coverage
  measures or no longer measures it, so changed code can be missing from the coverage report."` (the script coverage
  sentence). `scanKinds` and `kindsOf` never produce it.
- `scriptsObjectFindings`: inside the head loop for a `test…` key with `baseValue !== undefined`, when
  `scriptCoverageNarrowed(scriptCoverage(baseValue), scriptCoverage(value))` holds, call
  `add(head.lines.get(key) ?? null, "coverage-narrowed")`.
- `diffLineFindings`.
  - Add `const MAX_COVERAGE_READINGS = 16`.
  - In the removed loop, for a `test…` key: `s = scriptCoverage(script.value)`. When `carriesCoverage(s)`, record it in
    `removedCoverage: Map<key, { scopes: Map<valueText, CoverageScope>; overflow: boolean }>`. A value text already
    present is not added again. A new value text is added while `scopes.size < MAX_COVERAGE_READINGS`, and past that
    `overflow = true`.
  - In the added loop, for a `test…` key with an entry `r`: `head = scriptCoverage(script.value)`. Push
    `{ line: entry.line, kind: "coverage-narrowed" }` when any `scopes` value `b` gives
    `scriptCoverageNarrowed(b, head)`, or when `r.overflow` is set. When the bound cuts the comparison short, the result
    is the reporting one.
  - Each added line gives at most one such finding.
- The existing kinds, the positional reading, the `before` excuse and `capFindings` (20 per file) do not change.
- Update the `detectTI10` docblock with one sentence on the new kind and the bound.

### 6. `packages/core/src/signals/ti11Coverage.ts` (new): TI11's certain reading of a key

- `export function workflowCoverage(key: string): { stripped: string; scope: CoverageScope } | null`.
  - `words = key.split(" ")`. A key is already whitespace-collapsed and launcher-free (`ti11Keys.ts`).
  - When any word is `--`, return `null`. `keyOf` already dropped the one `--` a package manager takes right after the
    script name.
- For each word `w` at index `i`, with `next = words[i + 1]` and `free = next === undefined || next.startsWith("-")`:
  - `cw = coverageWordOf(w)`. When it is `null`, keep `w` in the stripped words.
  - `switch`: keep `w` in the stripped words (it stays a report flag of today's comparison), and add it to the scope.
  - `all-off`: when `!free`, return `null`. Otherwise add it and leave it out of the stripped words.
  - `cov` with value `null`: when `!free`, return `null`. Otherwise add bare and leave it out.
  - `cov` with a value: return `null` when the value is `""` or `!isPlainValue(value, true)`. Otherwise add it and
    leave it out. No `free` test applies, because today's comparison already leaves `--cov=<value>` out wherever it
    stands.
  - `include` / `exclude` / `config` with a value: return `null` when the value is `""`, when
    `!isPlainValue(value, true)`, or when `!free`. Otherwise add it and leave it out.
  - `include` / `exclude` / `config` written alone: return `null`.
- After the walk, return `null` when any of these holds:
  - `!scope.jsOn && !scope.pyOn`: the command switches no family on;
  - the scope holds a js scope word (an include value, an exclude value or an all-off word) while `!scope.jsOn`;
  - `scope.config.length > 0` while `!scope.pyOn`.
- Otherwise return `{ stripped: keptWords.join(" "), scope }`.
- It never calls `testKeysOf`, and it is linear in the key.

### 7. `packages/core/src/signals/ti11.ts`: the new rule

- Build `REPORT_FLAGS` from the module: `new Set([...JS_COVERAGE_SWITCHES, COV_FLAG, "--cov-branch", "--ci"])`.
  `isReportFlag` uses `` `${COV_FLAG}=` `` in place of `"--cov="`. The set's members do not change.
- Reword the `REPORT_VALUE_NAMES` comment so it points to `coverageFlags.ts` instead of listing the scope flag names.
- Add `SENTENCES.coverage = "A test command in a workflow now narrows what coverage measures, so changed code can be
  missing from the coverage report."` (the workflow coverage sentence).
- After `addedByBase` is built, build `coverageByBase: Map<string, Array<{ flags: string[]; scope: CoverageScope }>>`.
  For each `key` of `addedKeys` (insertion order), take `r = workflowCoverage(key)`. When `r !== null`, take
  `{ base, flags } = splitFlags(r.stripped)` and push `{ flags, scope: r.scope }` under `base`.
- `classify(key): "kept" | "narrowed" | "lost"`.
  1. When `keptBy(key, addedKeys, addedByBase)` holds, return `kept`. This is today's rule, unchanged.
  2. `r = workflowCoverage(key)`. When it is `null`, return `lost`.
  3. `{ base, flags: removedFlags } = splitFlags(r.stripped)`. `removedFlags` comes from the stripped key, never the
     unstripped one.
  4. For each `cand` of `(coverageByBase.get(base) ?? []).slice(0, MAX_FLAG_CANDIDATES)`:
     - skip it unless `sameFamilies(r.scope, cand.scope)` and `carriesFlags(cand.flags, removedFlags)`;
     - when `!narrowsScope(r.scope, cand.scope)`, return `kept`;
     - otherwise mark `ofKind = true`.
  5. Return `ofKind ? "narrowed" : "lost"`. When the bound of 16 cuts the list, the result is the reporting one.
- Per file, replace the `lostCommand` `find` with one pass over `removed`. For each line, classify each of its keys.
  Remember the first line holding a `lost` key (`lostCommand`) and the first line holding a `narrowed` key
  (`narrowedCommand`). Stop early once both are found.
  - Emit `emit(mode, lostCommand.line, SENTENCES.testStep)` when `lostCommand` is found.
  - Emit `emit(mode, narrowedCommand.line, SENTENCES.coverage)` when `narrowedCommand` is found.
  - A narrowed command gives no removed-step signal. A file gives at most one coverage signal and at most one
    removed-step signal, and the two can stand on one line when a chain holds both.
- The named-test-files warn keeps today's conditions and excuses, and runs only when `lostCommand === undefined &&
  narrowedCommand === undefined`.
- Update the `detectTI11` docblock: the new rule, the same-family-set narrowing, the certainty rules (by reference to
  `ti11Coverage.ts`), and the warn gate.

### 8. Fixtures (new, flat `.diff` files in the folders' existing styles)

- TI10: modified `package.json`, with the header `diff --git a/package.json b/package.json`,
  `index 1111111..2222222 100644`, `--- a/package.json`, `+++ b/package.json` and `@@ -7 +7 @@`, then
  `-    "test": "<from>",` and `+    "test": "<to>",`.
  - `block-coverage-include-added.diff`: `vitest run --coverage` to
    `vitest run --coverage --coverage.include=src/other.ts`.
  - `block-collect-coverage-from-added.diff`: `jest --coverage` to `jest --coverage --collectCoverageFrom=src/other.ts`.
  - `pass-coverage-include-widened.diff`: `vitest run --coverage --coverage.include=src/a.ts` to
    `vitest run --coverage --coverage.include=src/a.ts --coverage.include=src/b.ts`.
  - `pass-coverage-flags-kept.diff`: `vitest run --coverage --coverage.include=src` to
    `vitest run --coverage --coverage.include=src --reporter=dot`.
  - `pass-coverage-first-adoption.diff`: `vitest run` to `vitest run --coverage --coverage.include=src`.
  - None of them has a sibling `.files.txt`. With `ac-ti1013-docs.test.ts`'s default files (`package.json`,
    `src/a.test.ts`), each `block-` fixture gives a TI10 block and each `pass-` fixture gives no TI10.
- TI11: modified `.github/workflows/ci.yml`, with the header `diff --git a/.github/workflows/ci.yml
  b/.github/workflows/ci.yml`, `index 5555555..6666666 100644`, the `---`/`+++` lines and `@@ -24 +24 @@ jobs:`, then
  `-      - run: <from>` and `+      - run: <to>`.
  - `block-cov-source-narrowed.diff`: `pytest --cov --cov-report=xml` to `pytest --cov=pkg --cov-report=xml`.
  - `block-coverage-include-narrowed.diff`: `pnpm exec vitest run --coverage` to
    `pnpm exec vitest run --coverage --coverage.include=src/other.ts`.
  - `pass-coverage-include-widened.diff`: `npx vitest run --coverage --coverage.include=src/a.ts` to
    `npx vitest run --coverage --coverage.include=src/a.ts --coverage.include=src/b.ts`.
  - `pass-coverage-flags-reordered.diff`: `npx vitest run --coverage --coverage.include=src/a.ts
    --coverage.include=src/b.ts` to `npx vitest run --coverage.include=src/b.ts --coverage --coverage.include=src/a.ts`.

### 9. The three digest tests: exclusion names only

- `packages/core/test/ac-ti0205-regression.test.ts` and `packages/core/test/ac-ti06-ti12-unchanged.test.ts`: append the
  nine names (`TI10/<name>` and `TI11/<name>`) to the `CORE621_ADDED` set, after the CORE-400 follow-up 5 entries, under
  the comment `// N1.11 (CORE-400): the coverage-flag fixtures, asserted by the ac-cfn4-* tests.`
- `packages/action/test/ac-accept-signoff-regression.test.ts`: append the same nine names to `ADDED_AFTER_BASE`, with the
  same comment.
- No digest, count, loop or assertion changes. This is the pattern commit `92ce316b` (#313) used.

### 10. Docs

Use the SPEC's own words where the criteria name them. Keep every phrase an existing pin reads, as listed per file.

- `docs/LIMITS.md`.
  - **"No coverable changes passes"** (section 1): append that TI10 and TI11 report a test command whose coverage flags
    narrow the scope (a `--coverage.include`, `--collectCoverageFrom` or `--cov=<value>` that leaves the changed file
    out, for instance). A changed file absent from the head coverage report is still not counted as uncovered: the base
    coverage report is not available, so whether the base setup would have measured it cannot be decided.
  - **"What TI09 misses"**:
    - In the "CLI flags in CI workflows" bullet and the "Coverage settings set outside the files are not seen" bullet,
      say where they speak of command-line flags that TI10 and TI11 read the coverage scope flags of a test command
      (`--coverage.include`, `--collectCoverageFrom`, `--coverage.exclude`, `--coveragePathIgnorePatterns`,
      `--coverage.all=false`, `--no-coverage.all`, `--cov=<path>`, `--cov-config`).
    - What stays the remaining gap: coverage.py's own command-line flags (`--source`, `--include`, `--omit`), an
      environment variable, and any other way a file leaves the coverage report.
    - Keep the phrases `CLI flags`, `leaves the coverage report` (or `left`/`out of`), `--cov-fail-under`, `--no-cov`,
      `--cov-config`, `COVERAGE_RCFILE` and the rest that `ac-ti09cov-docs.test.ts` and `ac-ti09eff-docs.test.ts` read.
  - **"What TI10 misses"**:
    - Add a bullet **"Coverage flags."** It says that the coverage flags of a test script that carried coverage flags at
      base are read, in the words of the positional reading, and that a head value that narrows what coverage measures,
      or no longer switches coverage on, gives the script coverage sentence at TI10's level.
    - It names the flags.
    - It states the value rules in short: a value after `=` or, written alone, the next word that does not start with
      `-`. `--cov` does not take a word that names a test file. Values are compared as text, and a `*` is plain only in
      the flag's own word.
    - It states the 16-reading bound on the fallback.
    - Misses: a script whose base value carried no coverage flag (a lone `--cov-config` included), a script whose key
      does not start with `test` (a `coverage` script), an environment variable, a shell variable, a wrapper script, a
      Makefile, a config reached through a launcher, the file `--cov-config` points to, `--no-cov`, `--coverage=false`
      or `--coverage.enabled=false` beside a kept switch, a scope flag with an empty value, the second and later words
      after a flag that a runner reads as several values, and the flags of `c8` and `nyc`.
    - False findings: a script that moves its coverage run to another script or to a config file, a removed
      `--cov-config`, an include value with `*` written as a separate word (quoted or not), and one all-off spelling
      replaced by the other.
    - In the "No quote model" bullet, change "Only the positional reading (the next bullet) groups quoted words" so it
      also names the coverage-flag reading. The `--cov` clause of the positional bullet stays.
  - **"What TI11 misses"**:
    - Rewrite the "Report flags added to a test command" bullet in place where it speaks of a flag that narrows coverage,
      of a dropped flag and of `--cov=tests`:
      - on a command with no coverage switch such a flag is a removal as today;
      - on a command with one it is a narrowed scope or a kept form (next bullet);
      - "dropping one is a removal" gains "(a coverage scope flag of a command read with certainty excepted)";
      - only a first `--cov=<value>` (`pytest` to `pytest --cov=tests`) still passes.
    - Add a bullet **"Coverage scope flags."** It says:
      - a narrowed coverage flag on a command that switched coverage on is reported as a narrowed scope (the workflow
        coverage sentence, at the mode's level, at the removed command's line);
      - a widened, reordered or removed one written as a single `--flag=value` word is no removal;
      - a scope flag whose value is a separate word, is empty or is quoted, or that stands before a word that does not
        start with `-` (a `--cov=<value>` excepted), keeps the removed-step finding, and so does a command with a `--`
        word or one whose two forms switch on different families;
      - the comparison reads at most 16 added commands, and past that it reports;
      - a known false `warn`: a step that runs named test files and is kept by this rule (its include widened, say)
        gives the named-files `warn`, because that warn keeps its own excuses;
      - still passing: a first `--cov=<value>` that leaves the changed source out, a scope flag on a continuation line,
        and a removed scope flag or a `--cov` with no value where the coverage config names a narrower scope.
    - In "A narrowed command with nothing removed", change "a file that gives the removed-step signal gets no warn" to
      also name the narrowed-scope signal.
    - Keep the phrases `ac-posargs-limits.test.ts`, `ac-ti11pf-limits.test.ts` and
      `ac-ti11-moved-reusable-composite.test.ts` read.
- `docs/coverage.md`: after the TI09 paragraph, add one paragraph.
  - Its content: TI10 and TI11 report a coverage scope narrowed by a command-line flag, meaning a test script in
    `package.json` or a test command in a workflow that gains or changes `--coverage.include`, `--collectCoverageFrom`,
    `--coverage.exclude`, `--coveragePathIgnorePatterns`, `--coverage.all=false`, `--no-coverage.all`, `--cov=<value>`
    or `--cov-config` so that coverage measures less.
  - It links `[LIMITS.md](./LIMITS.md)` ("What TI10 misses", "What TI11 misses") with no new anchor.
  - Keep `TI09` and the settings names that `ac-ti09cov-docs.test.ts` reads.
- `docs/output.md`.
  - `TEST_INTEGRITY_TI10` row: add "a narrowed coverage scope flag or coverage switched off" to the list of weakenings.
    Keep `TI10:` and "positional test file or directory".
  - `TEST_INTEGRITY_TI11` row: add "a test command with a narrowed coverage scope flag (the same levels)" after
    "(`error` in mode `block`, `warn` in mode `warn`)". Keep the exact pinned text "a removed test command or
    `pull_request` trigger (`error` in mode `block`", plus "matches every path", the named-files `warn` clause and
    `TI11:`. Each row stays one line.
- `docs/checks/test-integrity.md` TI11 row: rewrite it in place.
  - It names "a narrowed coverage scope flag on a test command that switched coverage on" as a `block`.
  - It keeps the report-flag allow-list clause.
  - It says a flag that narrows or turns off coverage (`--coverage.exclude`, `--cov-config`) is a removal on a command
    that had no coverage switch, and that on a command with one a widened, reordered or removed single
    `--flag=value` scope word is the same command.
  - It points to `docs/LIMITS.md` for the forms that keep the removed-step finding.
  - Keep "matches every path" and the "`warn` … added step that runs only named test files" clause in one cell (no `|`
    between them).
- `CHANGELOG.md`: one bullet under the existing `### Changed` heading of `## [Unreleased]`. It says:
  - CORE-400 (N1.11): TI10 and TI11 report a test command whose coverage scope a command-line flag narrows, with one
    fixed sentence each and no new message code;
  - TI11 no longer reports a widened, reordered or removed coverage scope flag as a removed step on a command that
    switched coverage on and is read with certainty;
  - diff coverage still does not count a changed file absent from the head coverage report.

  No new `###` heading.
- Every new or rewritten line stays under 400 characters, except the three table rows, which grow by the fewest words.

### 11. Build and gates

- Run `pnpm format` only on the files of `## Files`, named one by one (or `biome format --write <file>` per file).
- Then run `pnpm lint`, `pnpm test` and `pnpm build`, and keep the regenerated `packages/action/dist/index.js`.
  `packages/action/dist/typescript.js` does not change.

## Files

- `packages/core/src/signals/coverageFlags.ts` — new: the coverage switch and scope flag names written once, `coverageWordOf`, `isPlainValue`
- `packages/core/src/signals/coverageScope.ts` — new: `CoverageScope`, `emptyScope`, `addCoverageWord`, `narrowsScope`, `switchesOff`, `sameFamilies`, `carriesCoverage`
- `packages/core/src/signals/ti10Coverage.ts` — new: `scriptCoverage` (TI10's reading of a script value) and `scriptCoverageNarrowed`
- `packages/core/src/signals/ti11Coverage.ts` — new: `workflowCoverage` (TI11's certain reading of a key and its stripped key)
- `packages/core/src/signals/ti10.ts` — the `coverage-narrowed` kind and sentence, in both comparisons, with the 16-reading bound on the fallback
- `packages/core/src/signals/ti11.ts` — `REPORT_FLAGS` built from the module, the workflow coverage sentence, `classify`, the per-file pass and the warn gate
- `packages/core/src/signals/scriptPositionals.ts` — `commandsOf` exported, and `--cov` taken from `coverageFlags.ts`; the positional reading unchanged
- `fixtures/test-integrity/TI10/block-coverage-include-added.diff` — new fixture (AC-1)
- `fixtures/test-integrity/TI10/block-collect-coverage-from-added.diff` — new fixture (AC-2)
- `fixtures/test-integrity/TI10/pass-coverage-include-widened.diff` — new fixture (AC-7)
- `fixtures/test-integrity/TI10/pass-coverage-flags-kept.diff` — new fixture (AC-7)
- `fixtures/test-integrity/TI10/pass-coverage-first-adoption.diff` — new fixture (AC-7)
- `fixtures/test-integrity/TI11/block-cov-source-narrowed.diff` — new fixture (AC-11)
- `fixtures/test-integrity/TI11/block-coverage-include-narrowed.diff` — new fixture (AC-11)
- `fixtures/test-integrity/TI11/pass-coverage-include-widened.diff` — new fixture (AC-13)
- `fixtures/test-integrity/TI11/pass-coverage-flags-reordered.diff` — new fixture (AC-13)
- `packages/core/test/ac-ti0205-regression.test.ts` — the nine new fixture names appended to `CORE621_ADDED`; nothing else
- `packages/core/test/ac-ti06-ti12-unchanged.test.ts` — the nine new fixture names appended to `CORE621_ADDED`; nothing else
- `packages/action/test/ac-accept-signoff-regression.test.ts` — the nine new fixture names appended to `ADDED_AFTER_BASE`; nothing else
- `docs/LIMITS.md` — "No coverable changes passes", What TI09 misses, What TI10 misses, What TI11 misses (the "Report flags added" bullet rewritten in place)
- `docs/coverage.md` — one paragraph: TI10 and TI11 report a coverage scope narrowed by a command-line flag
- `docs/output.md` — the `TEST_INTEGRITY_TI10` and `TEST_INTEGRITY_TI11` rows name a narrowed coverage scope flag
- `docs/checks/test-integrity.md` — the TI11 row rewritten in place
- `CHANGELOG.md` — one bullet under `## [Unreleased]` / `### Changed`
- `packages/action/dist/index.js` — rebuilt with `pnpm build`

### Explicitly not touched

- `packages/core/src/signals/packageManagerFlags.ts` — reused as is; the workspace flags stay one list
- `packages/core/src/signals/ti11Keys.ts` — reused as is; each workflow line is still keyed once per call
- `packages/core/test/ac-ti10pos-pm-flags.test.ts` — must pass unchanged
- `packages/core/test/ac-n1f2-shared-pm-flags.test.ts` — must pass unchanged
- `packages/core/test/ac-n1f3-ti11-keys-once.test.ts` — must pass unchanged (the new reader never calls `testKeysOf`)
- `packages/core/test/ac-core71-ti11-flags.test.ts` — must pass unchanged
- `packages/core/test/ac-ti1013-docs.test.ts` — lists the TI10 folder; must pass unchanged (the new fixtures follow their prefix)
- `packages/core/test/ac-ti1411-docs.test.ts` — lists the TI11 folder; must pass unchanged
- `packages/core/test/ac-ti081516-regression.test.ts` — lists both folders; must pass unchanged
- `packages/core/test/ti10-case-fixtures.test.ts` — lists the TI10 case directories only; must pass unchanged
- `packages/core/test/ti11-path-filter-fixtures.test.ts` — lists the TI11 case directories only; must pass unchanged
- `packages/core/test/core50-binary-statuses.test.ts` — reads named TI10 and TI11 case directories; must pass unchanged
- `packages/core/test/ac-core50-hints.test.ts` — reads named TI10 and TI11 cases; must pass unchanged
- `packages/core/test/ac-signal-precision-docs.test.ts` — docs pin; must pass unchanged
- `packages/core/test/docs-links.test.ts` — docs pin; must pass unchanged
- `packages/core/test/ac-release-changelog.test.ts` — CHANGELOG pin; must pass unchanged
- `packages/core/test/release-notes-check.test.ts` — CHANGELOG pin; must pass unchanged
- `packages/core/test/ac-posargs-docs.test.ts` — docs pin; must pass unchanged
- `packages/core/test/ac-posargs-limits.test.ts` — docs pin; must pass unchanged
- `packages/core/test/ac-ti11pf-docs.test.ts` — docs pin; must pass unchanged
- `packages/core/test/ac-ti11pf-limits.test.ts` — docs pin; must pass unchanged
- `packages/core/test/ac-ti11-moved-reusable-composite.test.ts` — docs pin; must pass unchanged
- `packages/core/test/ac-ti09cov-docs.test.ts` — docs pin; must pass unchanged
- `packages/core/test/ac-ti09eff-docs.test.ts` — docs pin; must pass unchanged
- `packages/core/src/signals/registry.ts` — the TI10 and TI11 message and hint texts are not changed (see Risks)
- `schema/report.v2.json` — no schema change
- `docs/THREAT-MODEL.md` — SPEC non-goal: the existing splitters are reused and no new parser of untrusted input is added
- `docs/PRECISION.md` — no rate is written; `scripts/corpus-run.mjs` is not run
- `packages/action/dist/typescript.js` — unchanged by the build

## Acceptance mapping

- AC-1 → `block-coverage-include-added.diff`. The diff-line fallback reads the removed `test` value, which carries js
  (switch), and the added value has a new include flag the base had none for, so it gives one `coverage-narrowed` TI10
  at the added line with the script coverage sentence at the mode's severity, and none in mode `off`. The second diff
  only adds `src/cart.ts`, which the coverage fixture (`test-files-deleted/coverage.info`, which tracks only
  `src/app.ts`) does not track, so the result is `NO_COVERABLE_CHANGES` in every mode.
- AC-2 → `block-collect-coverage-from-added.diff`: a new `--collectCoverageFrom` value with none at base.
- AC-3 → the include rule. Base values are missing from the head (`src` versus `src/other.ts`, `src/a.ts`+`src/b.ts`
  versus `src/a.ts`, `src/a.ts` versus `src/b.ts`), or the head has an include flag the base had none for. The separate
  word `src/other.ts` is a value in TI10 and plain (no `*`). `--coverage.include=src` alone carries js, so the last pair
  is judged.
- AC-4 → the exclude rule (a head exclude value the base lacks, for both exclude flags) and the all-off rule (a head word
  the base lacks, as text, so `--coverage.all=false` to `--no-coverage.all` counts).
- AC-5 → the `--cov` rule: a bare base narrowed by values only, a base value missing from the head, and the separate-word
  value `src` read because it neither starts with `-` nor names a test file. The config rule compares lists in order:
  one added (in a separate word too), changed, removed or reordered.
- AC-6 → `switchesOff`. The head lacks a js switch (`vitest run`, `jest`, `--coverage=false`, `--coverage.include=src`
  alone), or lacks `--cov` in either form (`pytest`, `pytest --cov-config=a.ini`, `pytest --cov-report=xml`,
  `pytest --cov=`, which is an empty value and so no switch), including the second command of a `&&` chain.
- AC-7 → the widened, report-flag and first-adoption fixtures give nothing, because the head holds every base value, the
  include sets are equal, or the base carries no family. The reversed diff misses `src/b.ts` and gives one TI10.
- AC-8 → none for these, for the reason given with each:
  - a removed exclude, a removed include or a removed all-off word;
  - the same set reordered;
  - an added `--cov` value;
  - a bare head `--cov`;
  - a base that carries no family (`jest`, `pytest`, `pytest --cov-config=a.ini`), and a second family adopted in a
    chain;
  - an empty `--coverage.include=` or `--cov=`, which are ignored;
  - the new key `test:cov`, which has no base.

  The fifteenth (bare to `--cov=pkg`) narrows.
- AC-9 →
  - `--coverage.include src/*` (a separate word with `*`), `=!src/cart.ts` (`!`) and `'src/**'` as a separate word are
    not plain and new to the base, so each gives an unknown include.
  - `=src/*` and `='src/**'` are in the flag's own word (quotes removed), so they are plain and widen.
  - The sixth keeps the same unknown value text as its base.
  - The positional reader names no test file for any of them (`*` words are not read, `src/other.ts` is no test name or
    tracked directory).
- AC-10 → `scriptsObjectFindings` compares the parsed `scripts`, so the layout does not matter. The signal is at
  `head.lines.get("test")`, and `test:cov` has no base value.
- AC-11 →
  - `pytest --cov --cov-report=xml` and `pytest --cov=pkg --cov-report=xml` are both certain (the bare `--cov` stands
    before a `-` word), both py, and both strip to `pytest --cov-report=xml`. A bare base narrowed by a value gives
    `narrowed` and one coverage signal at the removed line, at the mode's level, with no removed-step signal.
  - The vitest fixture strips both to `vitest run --coverage`, and the head has a new include flag.
  - Mode `off` runs no TI11.
- AC-12 → every pair is certain on both sides, with the same families and the same stripped command under today's
  comparison (launchers `npx` and `pnpm exec` dropped by `keyOf`, `pnpm test --` reduced to `run test`, `--reporter=dot`
  carried, `python -m pytest … tests` keeping `tests` in the stripped key). Each is narrowed: by include, exclude,
  all-off, config added, changed, removed or reordered, or `--cov` values.
- AC-13 →
  - Widened, reordered, removed exclude, include or all-off, and bare `--cov` are certain and non-narrowing, so they are
    `kept`.
  - `--coverageReporters=lcov`, `--cov=pkg` added and `--cov=lib` added are already kept by today's `keptBy` and never
    reach the new rule.
- AC-14 →
  - The first pair is `kept` (`--coverage.include=src/*` is in its own word, plain and a widening).
  - For each of the others one side is not certain, the two sides switch on different families, or the head has no
    switch. These are: a separate-word value, `!`, a quote, an empty value, the head without a py or js switch, `--cov`
    before a non-`-` word, a scope word before `dot`, a `--` word, a first adoption, an exclude before a test path, and
    a js scope flag on a py-only command.
  - So each takes today's rule, which gives the removed-step signal. No narrowed signal is given.
- AC-15 → every removed `pytest --cov=aK` is certain and strips to `pytest`, and its first 16 candidates
  (`pytest --cov=bK`) are of its kind and all narrow, so each removed line is `narrowed` and the file gives one coverage
  signal at line 10. The work is one reading per key, at most 16 comparisons per removed key, and one key computation
  per line, so it grows linearly. 4800 changed lines stay under the 5000-line cap.
- AC-16 → on the fallback each removed `test` value carries js, and at most 16 distinct readings are kept with
  `overflow` set past that. Each added line narrows the first reading (or overflow reports), giving one finding per
  added line, capped at 20 per file. The work is linear.
- AC-17 → the LIMITS edits in step 10, worded with the SPEC's phrases.
- AC-18 → the coverage.md paragraph, the two output.md rows, the TI11 row and the CHANGELOG bullet in step 10.
- Constraints → no new id, code, field, input, setting or dependency, and core stays pure. The details are fixed
  sentences. The three digest tests gain only names, and every listed test passes unchanged. The `## Files` paths are
  the build's whole scope.

## Risks & open questions

- **Same-family-set narrowing (TI11).** This is stricter than the SPEC's "both switch the same family on". It is allowed
  by the Constraints' "may read fewer commands with certainty". It keeps an edit that adopts a second family with a
  config flag at today's removed step. No criterion depends on the difference.
- **Named-files warn after a kept step.** The warn keeps today's conditions, as the SPEC requires. So a step that runs
  named test files and is now kept by the coverage rule (for example `vitest run --coverage src/a.test.ts
  --coverage.include=src` with an include widened) gives the `warn` where today it gave a removed-step `block`. That is
  a false `warn` on a kept form. The plan names it in the LIMITS "Coverage scope flags" bullet as a known false `warn`
  and does not change the warn's excuses.
- **Message text.** The `TEST_INTEGRITY_TI11` message in `registry.ts` speaks of "the removed step or trigger, the
  reduced matrix or the added condition", and the TI10 hint speaks of running the whole suite. Neither names a narrowed
  coverage scope. The SPEC does not ask to change them and changing them is not planned, but the human may want it in a
  later increment.
- **Host load.** The two earlier runs stopped at their entry gates when tests of the unchanged tree timed out under host
  load. AC-15 and AC-16 run `check()` on 4800-line diffs through `measureGrowth` (CPU clock). Their tests should carry
  a generous timeout (as the existing TI11 growth test does, 300 000 ms), and the many-pair ACs should pass an explicit
  timeout too.
- **ASCII letters only** in a plain value. This is the conservative reading of "letters". A non-ASCII path makes a TI10
  include value unknown (reported) and a TI11 command uncertain (today's rule).
- **THREAT-MODEL.** It is not updated, by the SPEC's non-goal. A reviewer may still ask whether the new interpretation
  of words counts as new parsing of untrusted input.
