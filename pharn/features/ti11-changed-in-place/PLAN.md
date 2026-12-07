---
spec_id: ti11-changed-in-place
spec_content_hash: "1c17a340869ed38934a5f00cdb1ca7f17104935b95eb8dbb6ad530452b02db32"
applied_lessons: none
---

## Approach

ADVISORY (model work). Re-plan of round 2 (`PLAN.r2.md`), which itself re-planned round 1. It addresses the four
findings triaged `replan` in `grill-triage.r2.json`:

- G2-1: bare `pnpm` and `yarn` before a runner are read only when the root scripts are read and hold no script named
  after the runner (Approach 3, Launcher).
- G2-2: a Python gate. A pair read through `uv run`, `poetry run` or `python -m` gets no excuse when the diff touches
  a Python project file or a file that can shadow the module (Approach 4). This choice is flagged in Risks.
- G2-3: the hop count is a property of the script name, and the memo stores only results that do not depend on the
  path (Approach 3, Script run).
- G2-4: the docs residual covers every set-aside report flag whose value is not read (Step 11).

G2-5 was triaged `proceed`, so the module layout stays as it was. Everything round 2 settled (G1-1 to G1-4) stands as
written there and is carried here unchanged.

TI11 keeps every rule it has today and runs them first. Only a removed test command that today's rules call `lost`
(the removed-step case in `classifyKey`, `packages/core/src/signals/ti11.ts`) goes through a new in-place rule:

1. **Pair.** Inside one hunk, a changed block is the removed lines and the added lines that have the same number of
   unchanged lines before them in the hunk. For a removed line that number is `line - hunk.oldStart - (its index in
   hunk.removed)`, and for an added line `line - hunk.newStart - (its index in hunk.added)`. Lines of one block pair
   n-th removed to n-th added. Lines in different hunks or blocks never pair. A removed line with no added line at its
   position is unpaired. This reads only `DiffHunk` (`oldStart`, `newStart`, `added`, `removed`), so it needs no job
   locator and no merge-base workflow text. The round 1 scratch probe (`pharn/.run/ti11-probe.ts`, not a deliverable)
   paired exactly the thirteen fixtures the SPEC's Assumptions name and left the eight other removed-step fixtures
   unpaired. The pairing is one pass over each hunk's lines. It gives each paired removed line its partner and the
   index of its changed block, never a copy of the block's lines (G1-1).
2. **Judge the pair.** The removed command is excused (no finding from it) only when every one of these holds:
   - both lines of the pair are one-line `run:` steps: after `stripComment`, `^(?:-\s+)?run\s*:\s*(.+)$` with a value
     that is not a block-scalar header;
   - every whitespace-separated token of both commands matches the plain-token class `^[\w.,:=/@+-]+$`, so a shell
     operator (`&&`, `;`, `|`, `||`), a quote, a glob, `$` or a backslash on either line is no excuse;
   - the file is not cut (`textTruncated` and `textLineCut` both absent on the `DiffFile`);
   - the pair's changed block is not **neutered**: it holds no added line that TI11's `continue-on-error: true` rule or
     disabling-`if:` rule matches. These are the same predicates the warn rules use, and those lines keep their own
     `warn`. The neutered flag is computed **once per changed block**, on the first pair of that block that needs it,
     and stored by block index, so each added line is tested by the two predicates at most once per call (G1-1);
   - the two commands canonicalise to the same run, and neither the script reading nor the Python gate withdraws it
     (3 and 4, below).

   A removed command that is replaced in place and not excused gets the changed-command sentence. One that is unpaired
   gets today's removed-step sentence. Each sentence is given once per file, on its first line.

   **When the verdict is computed (G1-1).** The in-place verdict of a lost line is computed at most once per line,
   never per key. An unpaired lost line needs no verdict: it is the removed-step case. A paired lost line gets a verdict
   only while the file's changed-command line is unset. Once it is set, the line's two possible outcomes (excused,
   changed) change no signal, and the named-test-files rule does not run in that file (SPEC Constraints), so the
   verdict is skipped. The removed-command loop still stops early when the removed-step, changed-command and
   narrowed-coverage lines are all set. On a block of only honest respellings nothing is set, and each paired line is
   judged once: one `sameTestRun`, one lookup of the block's flag.

3. **Canonicalise** (new module `ti11SameRun.ts`). A command becomes `{ family, args, flags, python }` or null (not
   readable, so no excuse). `python` is true when a Python wrapper was stripped or a `-m` form was rewritten on the way
   (Approach 4 reads it):
   - **Script run.** A package-manager script run is resolved through the root `package.json` scripts, in exactly
     these forms and with no other token: `npm test`, `npm t`, `npm run <name>`, `npm run-script <name>`,
     `pnpm run <name>`, `yarn run <name>`, and `pnpm <name>` or `yarn <name>` where `<name>` is `test` or holds `:`.
     Any other token (a workspace flag such as `-r`, an argument, `--`) gives null. A form whose first token is a
     package manager and whose second is `run`, `run-script`, `test`, `t` or a name holding `:` is a script form, and
     it never falls through to the launcher rule. It gives null when there is no script table (4, below).

     **The hop count belongs to the name (G2-3).** Resolving is split into two memoised functions of the name alone:
     - `step(name)` reads one script: null when the script is absent, not a string, or the scripts object has a key
       `pre<name>` or `post<name>` (any value type, read from `PackageScripts.lines`). Otherwise the body is split on
       white space and every token must be plain, so a body that chains commands gives null (AC-12). A body that is
       itself a script form gives `{ next: <its name> }`. Any other body is canonicalised by the non-script rules
       (launcher, family, flags) and gives `{ run }`, or null when that gives null. `step` is memoised per name, so
       each script body is split and read at most once per call (G1-2).
     - `resolve(name)` walks `step` from `name`, iteratively and never by recursion. The **hop count of a name** is the
       number of `step` lookups from that name to a `{ run }`, and the lookup of the name itself counts as the first.
       So `npm run test:coverage` with the body `vitest run --coverage` is 1 hop, and a script whose body is
       `npm run test:coverage` is 2. `resolve` gives the run when the count is at most `MAX_SCRIPT_HOPS = 4`, and null
       when the walk meets null, meets a name it has already visited (a cycle), or would take a fifth lookup. The walk
       reads at most 5 names, so it is finite whatever the scripts hold.
     - The `resolve` memo stores only results that hold for the name whatever path reached it. It always stores the
       result for the name the walk started from. When the walk ends at a run within the bound, it also stores the run
       for every name the walk passed, each with its own count (the start's count minus its position). A walk that
       ends in null stores only its start, because a name further down may still be within the bound from itself.
       The verdict for a name therefore never depends on which line, file or order named it first.
   - **Launcher.** At most one leading launcher is stripped. The JS launchers are `npx`, `bunx`, `yarn`, `pnpm`,
     `pnpm exec`, `pnpm dlx`, `bun x` and `npm exec`, and they are stripped only before `vitest`, `jest`, `mocha` or
     `playwright`. **Bare `pnpm` and bare `yarn` (G2-1)** run a `package.json` script of that name before a binary
     of that name. So when one of them is the launcher, the canonical form is null unless the file's script table is
     available (all of Approach 4's gates pass) and `PackageScripts.lines` holds no key equal to the runner token
     (`vitest`, `jest`, `mocha` or `playwright`). `pnpm exec`, `pnpm dlx`, `npx`, `bunx`, `bun x` and `npm exec` run
     a binary, not a script, so they stay as they are. The Python wrappers are `uv run` and `poetry run`, and they
     are stripped only before `pytest`, `python -m pytest`, `python3 -m pytest`, `python -m unittest`,
     `python3 -m unittest`, `tox` or `nox`. Then `python -m pytest` and `python3 -m pytest` become `pytest`, and
     `python -m unittest` and `python3 -m unittest` become `unittest`. Each of these Python steps sets `python`.
   - **Family.** The first token after that must be one of `vitest`, `jest`, `mocha`, `playwright`, `pytest`, `tox`
     or `nox`, or the `unittest` produced by the `-m` rule, else null. `make`, `./scripts/test.sh`, `echo`, `true`,
     `exit`, `biome`, `node --test`, `go test`, `bun test` and `deno test` all give null.
   - **Flags.** Of the rest, the report flags are taken out, matched whole and never by prefix. They are exactly
     `--coverage`, `--cov`, and `--coverage.reporter=`, `--cov=`, `--cov-report=`, `--junitxml=` or `--reporter=`
     followed by at least one character. Every other token, in order, is an argument (`--coverage.exclude=src`,
     `--cov-fail-under=80`, `-t`, a path, `--passWithNoTests`, `run`).
   - **Same run.** The families are equal, the argument lists are equal in order, and every report flag of the
     removed command is among the replacement's, spelled the same and counted. When either side has `python` set,
     the Python gate (4) must also be closed.
4. **What the in-place rule reads besides the pair** (`inPlaceContexts` in `ti11InPlace.ts`, round 2's
   `scriptContexts` renamed because it now also carries the Python gate). It is built once per `detectTI11` call
   and returns, for a workflow file, a context `{ scripts(): ScriptTable | null; pythonTouched(): boolean }`. Every
   part is computed lazily, on first need, and at most once (G1-2):
   - **Once per call, the config gate (G1-3).** `scripts()` is `null` for every file when any entry of the `diff`
     passed to `detectTI11` (any status, binary included) has a `path` or `oldPath` that is one of the root
     package-manager config files `.npmrc`, `.yarnrc`, `.yarnrc.yml`, `.pnpmfile.cjs` or `pnpm-workspace.yaml`, or
     starts with `.yarn/`. These files change what `npm run`, `pnpm run` or `yarn run` executes (an npm
     `script-shell`, yarn's `yarnPath` and plugins, a pnpm hook or setting), and the pull request controls them. Exact
     membership of a fixed list, plus one prefix for yarn's directory. A config file outside the list is a named
     residual (Step 11).
   - **Once per call, the root scripts.** `sources.head` is readable, its `files` hold `package.json`, and
     `readPackageScripts` (`packages/core/src/signals/packageScripts.ts`) reads it. Parsed at most once per call; the
     result (or its absence) is shared by every file, because the root `package.json` is the same for all of them.
   - **Once per workflow file, the file gate.** `sources.head.files` holds the head copy at `file.path`, and that copy
     contains neither the text `working-directory` nor, case-insensitively, `npm_config_`, `yarn_` or
     `pnpm_config_`. The first is the coarse reading the SPEC allows: the step's own key, `defaults.run` of the job
     or the workflow, and a flow mapping all fall under it. The second is G1-3's environment channel: an `env:` key or
     a `$GITHUB_ENV` write in the workflow that sets a package-manager setting such as `npm_config_script_shell`. The
     verdict is stored per file.
   - **Once per call, the Python gate (G2-2).** `pythonTouched()` is true when any entry of the `diff` (any status,
     binary included) has a `path` or `oldPath` that either
     - ends in a Python project file, last segment `pyproject.toml`, `setup.py` or `setup.cfg`. These declare the
       project's console scripts (`[project.scripts]`, `[tool.poetry.scripts]`, `entry_points`), and `uv run` and
       `poetry run` build and run the project's own environment, where such a script can take the name `pytest`.
       Poetry runs a `[tool.poetry.scripts]` entry of that name directly;
     - or can shadow the module `python -m` imports. That is a last segment `pytest.py` or `unittest.py`, or a
       directory segment `pytest` or `unittest`, because `python -m` puts the working directory first on
       `sys.path`.

     Any depth counts, because a `working-directory` or a nested project can make a deeper file the one that is read.
     The test is exact membership of fixed basename and segment sets. The gate is asked only for a pair one of whose
     sides has `python` set. A script-free respelling with no wrapper and no `-m` never asks it.

   A dropped entry counts as absent. With `scripts()` null, a script form and a bare `pnpm` or `yarn` launcher give
   null, so only respellings that read no script can be excused. `pytest` to `python -m pytest` needs no sources (AC-3,
   AC-5, AC-14), and their diffs touch only the workflow, so the Python gate stays closed. All these gates only
   withdraw an excuse, so they add blocks only: a respelling they stop blocks today, and no criterion needs one of them
   to pass.
5. **The named-test-files warn and an excused pair (G1-4).** Decided: the added line that is the in-place partner of an
   excused removed command is not judged by the named-test-files rule. An excuse requires the same arguments in the
   same order on both sides, so a test-file token on the partner was already on the removed command. The step is the
   same run respelled, not a new step that may stand in for the full run, and the warn's sentence would not be true of
   it. Every other added line of the file is judged as today, and the rule still runs only in a file with no
   removed-step, changed-command or narrowed-coverage signal. So `pytest tests/test_a.py` replaced in place by
   `python -m pytest tests/test_a.py` gives no TI11 signal at all, and the same added line beside an unchanged
   `pytest` step (no pair) still gets the warn.
6. **Delivery of the root `package.json`.** `check()` already passes `input.testSources` to `detectTI11`. The CLI and
   the Action (node-io `gatherSources`) read the changed workflow files in their own read and merge them into the test
   sources. That read now also selects the root `package.json` on the head side, when it selects any workflow and
   `repoFiles` lists `package.json`. The new core function `selectWorkflowReadPaths(diff, repoFiles)` in
   `packages/core/src/workflowSources.ts` decides this. `selectWorkflowSourcePaths` stays byte-for-byte as it is (its
   tests pin it). No `CheckInput` field, input, config key, message code, report field or schema changes. On the
   Action's compare-API path the test sources are unavailable, so no scripts are read there, and a script respelling
   still blocks (AC-11, docs). The Python gate reads only diff paths, so it needs no new read.
7. **Fixtures as case directories.** The new fixtures are case directories (`change.diff`, `head/<path>.txt`) named
   `pass-inplace-*` and `block-inplace-*`, like the `*-filter-*` directories of CORE-622, because the rule needs head
   copies. No new `.diff` sits directly under `fixtures/test-integrity/TI11/`, so the digest loops are untouched:
   `ADDED_AFTER_BASE` and `BEFORE_COUNT` of `ac-accept-signoff-regression`, and the `EARLIER_DIRS` loops of
   `ac-ti0205-regression` and `ac-ti06-ti12-unchanged`, all read `*.diff` directly under the directory. The
   `ti11-path-filter-fixtures` listing reads only `^(?:block|pass)-filter-`.

## Applied lessons

- none: `node pharn/floor/check-lessons-index.mjs . --verdict` printed `NO_CANON` this run, so this project has no
  promoted lessons. The SPEC cites the CORE-71 prefix-match lesson (`--coverage.exclude`), and it is applied as SPEC
  text: the report-flag list is matched whole, never by prefix (Approach 3).

## Steps

1. `packages/core/src/signals/ti11SameRun.ts` (new). Export `sameTestRun(removed: string, added: string, context:
   InPlaceContext): boolean`. The first two arguments are the command texts after `run:`, as Approach 3 describes.
   `context` is the file's lazy, memoised context (Step 2). Call `context.scripts()` only when a side is a script form
   or has a bare `pnpm` or `yarn` launcher before a runner. Call `context.pythonTouched()` only when a side has
   `python` set. A pair that needs neither, such as `npx vitest run` to `npx vitest run --coverage`, reads no source.
   Export `ScriptTable` (`{ scripts: PackageScripts; step: Map<string, Step | null>; resolved: Map<string, { run:
   CanonicalRun; hops: number } | null> }`) and `InPlaceContext`. Implement `step` and `resolve` as Approach 3
   describes: an iterative walk, the visited names in a local set, and the two memos stored only as that section
   allows. Keep the plain-token class, the seven report flags, the launcher tables, the set of launchers that can run
   a script (`pnpm` and `yarn` bare), the family set and `MAX_SCRIPT_HOPS = 4` as module constants with a doc comment
   each. The hop-count comment states that the name's own lookup is the first. Pure: no I/O, no clock.
2. `packages/core/src/signals/ti11InPlace.ts` (new). Export:
   - `inPlacePairs(hunks: readonly DiffHunk[]): { partners: Map<DiffLineText, { partner: DiffLineText; block: number
     }>; blocks: DiffLineText[][] }`. `partners` is keyed by the removed entry object (the objects `ti11.ts` flattens
     from `hunk.removed`) and holds the partner and the file-wide index of the changed block; `blocks[i]` is the added
     lines of block `i`. One pass per hunk. A hunk whose computed block number goes negative or down for a later line
     pairs nothing (fail closed: unpaired, the removed-step sentence).
   - `oneLineRunCommand(text: string): string | null`, the value of a one-line `run:` step.
   - `PACKAGE_MANAGER_CONFIG` (the five root paths), `PACKAGE_MANAGER_CONFIG_DIR` (`.yarn/`), `PACKAGE_MANAGER_ENV`
     (`npm_config_`, `yarn_`, `pnpm_config_`), `PYTHON_PROJECT_FILES` (`pyproject.toml`, `setup.py`, `setup.cfg`) and
     `PYTHON_MODULE_SHADOWS` (`pytest`, `unittest`: a last segment `<name>.py` or a directory segment `<name>`). Each
     gets a doc comment naming what the file or setting changes.
   - `inPlaceContexts(diff: readonly DiffFile[], sources: TestSources | undefined): (file: DiffFile) =>
     InPlaceContext`, as Approach 4 describes. The config gate, the root scripts and the Python gate are computed at
     most once per call, and the file gate at most once per file. All are lazy, so a call that never asks reads none
     of them.
3. `packages/core/src/signals/ti11.ts`:
   - Add `changed: "A step's test command was changed to one pharn-ci cannot read as the same test run."` to
     `SENTENCES` (ASCII apostrophe).
   - Move `removedPairs` and `newPair` before the removed-command loop. Lift the `continue-on-error: true` and
     disabling-`if:` tests into two local predicates that both the warn rules and the neutered-block flag call, so the
     warn rules give exactly what they give today.
   - Build `inPlaceContexts(diff, sources)` once per call, before the per-file loop. Per file, build: `inPlacePairs`
     once; a `neutered: (boolean | undefined)[]` array by block index, filled on first need (Approach 2); the file's
     context; and an `excusedPartners: Set<DiffLineText>`.
   - In the loop, a `lost` key's line goes to the in-place outcome once per line (Approach 2). Unpaired gives removed.
     Paired with the changed-command line already set is skipped. Otherwise `sameTestRun` and the block flag decide
     changed or excused, and an excused line adds its partner to `excusedPartners`. The loop keeps `removedCommand`,
     `changedCommand` and `narrowedCommand` (the first of each) and stops early only when all three are set. Emit
     `SENTENCES.testStep` at `removedCommand`, `SENTENCES.changed` at `changedCommand` and `SENTENCES.coverage` at
     `narrowedCommand`, each at `mode`.
   - The named-test-files warn runs only when all three are unset, and its `added.find` skips every entry of
     `excusedPartners` (Approach 5).
   - Rewrite the `detectTI11` doc comment for the new rule. Cover: the pairing; the excuse; the two sentences; what
     the script reading needs (the config gate, the file gate, bare `pnpm` and `yarn`); the Python gate; that a cut
     file or a neutered block gets no excuse; the partner of an excused command and the named-test-files rule; and
     the reading bounds (each line judged once, each block's flag once, scripts read once per call, a script name's
     hop count independent of the path).
4. `packages/core/src/workflowSources.ts`: add `selectWorkflowReadPaths(diff, repoFiles)`. It returns
   `selectWorkflowSourcePaths(diff)`, plus `package.json` on the head side (de-duplicated, code-unit order) when that
   head list is not empty and `repoFiles` includes `package.json`. Export it from `packages/core/src/index.ts`.
   Extend the `mergeWorkflowSources` and `TestSources` doc comments in this file to say the root `package.json` rides
   in that read.
5. `packages/node-io/src/gatherSources.ts`: in `gatherTestSources`, pass
   `select: (files) => selectWorkflowReadPaths(files, options.repoFiles)` to the workflow read, and update the doc
   comments that describe that read. Leave the log line's text as it is.
6. `packages/core/src/check.ts`: doc comment only. The `testSources` comment says the workflow read also carries the
   root `package.json` at HEAD for TI11's in-place rule. No logic changes.
7. Existing tests: change only the expected `detail` string from the removed-step sentence to the changed-command
   sentence, for each case whose removed command is replaced in place (SPEC Constraints, AGENTS.md rule 4). Severity,
   line, path and count stay. Round 1's scratch prototype run (the instrumented copy in `pharn/.run/`) found them in
   exactly the five files listed in `## Files`. The new gates of this round only withdraw excuses, and no pair is
   excused today, so they move none of those expectations. The PR description names each changed expectation and why.
8. New fixtures, case directories under `fixtures/test-integrity/TI11/`, each with `change.diff` and the head copies
   it needs as `head/<path>.txt`:
   - `pass-inplace-readme-vitest`: `npm test` to the README quick start command, `test: vitest run`;
   - `pass-inplace-npm-run-coverage`: `npm test` to `npm run test:coverage`, scripts S;
   - `pass-inplace-python-m-pytest`: `pytest --cov=src --cov-report=xml` to `python -m pytest --cov=src
     --cov-report=xml`, no head copies;
   - `block-inplace-make-test`: `pytest` to `make test`;
   - `block-inplace-echo-script`: `npm test` to `npm run test:ci`, whose body is `echo ok`;
   - `block-inplace-working-directory`: `npm test` to `npm run test:coverage` on a step with `working-directory`;
   - `block-inplace-npmrc-touched` (G1-3, must-trigger): `npx vitest run` to `npm run test:coverage`, scripts S and
     the head copy supplied, in a diff that also adds a root `.npmrc` (one line, `script-shell=./scripts/shell.sh`).
     The same pair without the `.npmrc` section is excused, so the finding comes from the config gate alone;
   - `block-inplace-step-deleted`: SPEC control 1. The test step is deleted with nothing at its position, so it keeps
     the removed-step sentence;
   - `block-inplace-coverage-exclude`: SPEC control 2. `npx vitest run --coverage` gains `--coverage.exclude=src`, so
     it keeps the narrowed-coverage sentence.

   `packages/core/test/ti11-in-place-fixtures.test.ts` (new, build-owned, not an AC test) runs each directory through
   `check()` (`packages/core/test/text-coverage.ts`) in modes `block` and `warn`, with `expectValidReport`. A `pass-`
   directory gives no TI11. A `block-` directory gives exactly one TI11 at the mode's level, at its recorded old-file
   line, with its recorded sentence. For `block-inplace-npmrc-touched` it also runs the diff with the `.npmrc` section
   removed and expects no TI11.
9. `packages/core/test/ti11-in-place-bounds.test.ts` (new, build-owned): direct `detectTI11` cases for the bounds no AC
   names:
   - **Hops (G2-3).** A script cycle (`a: npm run b`, `b: npm run a`) terminates and blocks. A script whose own count
     is exactly 4 (`h1: npm run h2`, `h2: npm run h3`, `h3: npm run h4`, `h4: vitest run`; `npm test` to
     `npm run h1`, with `test: vitest run`) is excused, and one whose count is 5 (`h0: npm run h1`, then the same
     chain) blocks. The order case uses that five-script chain, two workflow files in one diff, so they share the
     call's memo. One file replaces `npm test` by `npm run h0` (5 hops) and the other by `npm run h1` (4 hops). The
     diff is run with the files in both orders. Both orders give one changed-command signal, on the `h0` file only,
     and none on the `h1` file;
   - a file with `textLineCut` or `textTruncated` gets no excuse;
   - `npx pytest` and `yarn pytest` are not read as `pytest`;
   - `npm test -- --coverage` and `pnpm test --coverage` are not resolved;
   - a `pre<name>` key on the replacement's script blocks;
   - a changed block whose `if:` is `always()` still excuses, because only the disabling forms withdraw the excuse;
   - a file gives at most one removed-step and one changed-command signal, each on its first line, with the comparison
     linear in the lines (`MAX_FLAG_CANDIDATES` unaffected);
   - **G2-1, bare `pnpm` and `yarn`.** With `test: vitest run` and the head copy, `npm test` replaced in place by
     `pnpm vitest run` is excused (the excused twin). The same pair blocks with the changed-command sentence in three
     settings: when the scripts also hold `vitest: echo ok`; when the scripts hold `vitest` as a non-string value;
     and with no root `package.json` in the sources. `npm test` to `yarn vitest run` is excused with
     `test: vitest run`, and blocks when the scripts also hold `vitest`. `npm test` to `pnpm exec vitest run` is
     excused with `vitest: echo ok` present, because `pnpm exec` runs the binary;
   - **G2-2, the Python gate.** `pytest` replaced in place by `python -m pytest`, `uv run pytest` and
     `poetry run pytest` (no sources) is excused alone, the twin. Each blocks with the changed-command sentence when
     the diff also touches one of: `pyproject.toml`, `setup.py`, `setup.cfg`, `packages/app/pyproject.toml`, a
     root `pytest.py`, a root `pytest/__init__.py`, a root `unittest.py`, or a rename whose `oldPath` is
     `pyproject.toml` (one case each, `python -m pytest` as the respelling). A JS pair `npm test` to
     `npm run test:coverage`, with scripts S and the head copy, beside a touched `pyproject.toml` is still excused,
     because the gate is asked only for a pair with `python` set;
   - **G1-1, growth.** This case has the shape of `ac-n1f3-ti11-keys-once.test.ts`: calls are counted through
     `vi.mock` of the module, with no clock. One changed block replaces 2000 `- run: npm test` lines in place by
     `- run: npx vitest run`, with scripts S and the head copy. It gives no TI11. `sameTestRun` (counted through
     `ti11SameRun.ts`) is called exactly 2000 times. `keyValue` (counted through `yamlLines.ts`) is called at most a
     fixed small multiple of the 4000 diff lines, a bound that a per-pair scan of the block (four million calls)
     breaks. A second diff is one block of 2000 pairs whose first replacement is `make test` and the rest
     `npx vitest run`. It gives one changed-command signal and exactly one `sameTestRun` call (the skip);
   - **G1-2, one read.** With `readPackageScripts` counted through `vi.mock` of `packageScripts.ts`: three workflow
     files with 200 script respellings each (`npm test` to `npm run test:coverage`) call it exactly once and give no
     TI11; a diff whose pairs are all script-free (`pytest` to `python -m pytest`) calls it zero times;
   - **G1-3.** `npx vitest run` to `npm run test:coverage` with scripts S and the head copy is excused alone. It gives
     one changed-command signal when the diff also touches one of `.npmrc`, `.yarnrc`, `.yarnrc.yml`,
     `.pnpmfile.cjs`, `pnpm-workspace.yaml` and `.yarn/plugins/x.cjs` (one case each). It does the same when the head
     copy holds `NPM_CONFIG_SCRIPT_SHELL` in an `env:` mapping. A script-free pair (`pytest` to `python -m pytest`)
     beside a touched `.npmrc` is still excused;
   - **G1-4.** `pytest tests/test_a.py` replaced in place by `python -m pytest tests/test_a.py` gives no TI11 signal
     (no named-test-files warn on the excused partner). An added `python -m pytest tests/test_a.py` beside an
     unchanged step, with no pair, still gives the named-test-files `warn`.
10. `packages/core/test/ti11-workflow-read-paths.test.ts` (new): `selectWorkflowReadPaths` adds `package.json` on the
    head side only when a workflow is selected and `repoFiles` lists it, and never on the base side.
    `packages/node-io/test/ti11-workflow-package-json-gather.test.ts` (new) uses real temporary git repositories in
    the shape of `ti11-workflow-sources-gather.test.ts`, with a tracked root `package.json` and a changed workflow.
    The gathered head side holds `package.json` at its HEAD text. With no workflow change, that read reads no
    `package.json`.
11. Docs. Each added or changed line is under 400 characters. The TI11 row of `docs/checks/test-integrity.md` and the
    `TEST_INTEGRITY_TI11` row of `docs/output.md` are not edited.
    - `docs/LIMITS.md`, "What TI11 misses": one new bullet, "A test command changed in place".
      - **What passes:** a launcher, `python -m pytest`, report flags of the seven, a root script resolved at HEAD.
      - **What still blocks**, with the changed-command sentence on one unbroken line: `make test`, `tox` or `nox`
        replacing another runner; a task runner; a script file; a `working-directory`; a multi-line `run:` block;
        the compare API (compare-API diff); a line inserted before the new command; `vitest` against `vitest run`; a
        shell operator; a dropped report flag.
      - **The gates:** a script respelling in a pull request that also touches a root package-manager config file
        (the list of Approach 4), or whose workflow names an `npm_config_`, `yarn_` or `pnpm_config_` setting. A
        bare `pnpm` or `yarn` before a runner when the root scripts cannot be read or hold a script named after the
        runner (G2-1). A `uv run`, `poetry run` or `python -m` respelling in a pull request that also touches a
        `pyproject.toml`, `setup.py` or `setup.cfg`, or a file named like the module it runs (G2-2).
      - **The residuals the SPEC's last Constraint names.** A respelling to a script whose name does not start with
        `test` is no longer watched by TI10 when a later PR edits it. The value of a set-aside report flag is not
        read, and a `--reporter=<value>` or `--coverage.reporter=<value>` can name a package or a file the PR
        supplies, which the runner then loads (G2-4).
      - **G1-3's residual.** A package-manager setting from outside the list and the workflow text is not seen: a
        config file elsewhere, an environment set by an action, a script or a repository variable. Such a setting
        already reaches an unchanged `npm test` today, and the in-place rule lets a direct runner respelled to a
        script run reach it too.
      - **G2-2's residual.** The rule does not read the environment that `uv run` and `poetry run` build beyond the
        gate's file names: a dependency that installs a console script named `pytest` through an unchanged project
        file, an earlier install step, or a module on `sys.path` from outside the diff. An unchanged `pytest` step
        after an install step is open to the same today.

      Write `make test`, `tox`, `working-directory` and `compare API` unbroken, each on one line.
    - `docs/checks/test-integrity.md`: new lines of their own after the signal table, with the changed-command sentence
      unbroken on one line, saying when TI11 uses it instead of the removed-step sentence.
    - `docs/THREAT-MODEL.md`: residual 14 gets the in-place rule.
      - It reads the root `package.json` at HEAD and the script bodies it names as untrusted data. It can only
        withdraw a removed-step finding when both sides read as the same run, and it never lowers a finding below
        the mode's level.
      - It resolves no script when the diff touches a root package-manager config file of the list or the workflow
        names a package-manager setting. It reads bare `pnpm` and `yarn` only when no script takes the runner's
        name. It gives no Python excuse when the diff touches a Python project file or a module-shadowing file.
      - The residuals: G1-3's, G2-2's, the TI10 one and the report-flag value one, worded for the class as in
        `docs/LIMITS.md`. Also that the scripts read are the PR's own (TI10 judges `test*` scripts).

      Residual 18: the workflow read also carries the root `package.json` at HEAD (one file, the same caps).
    - `CHANGELOG.md`: one entry under `### Changed` of `## [Unreleased]`, containing `CORE-412` and `TI11`.
12. Run `pnpm build` (refreshes `packages/action/dist/index.js`), then `pnpm exec biome check` on each changed file
    named one by one, then the full `pnpm test`.

## Files

- `packages/core/src/signals/ti11SameRun.ts` — new: canonical test run of a command (launchers, bare `pnpm`/`yarn` read against the script table, `python -m`, the seven report flags, the `python` mark), root script resolution by name (`step` and `resolve` memos, hop count of the name, at most 4) and `sameTestRun`
- `packages/core/src/signals/ti11InPlace.ts` — new: changed-block pairing with block indexes, the one-line `run:` reader, the package-manager and Python file lists, and `inPlaceContexts` (config gate, root scripts and Python gate once per call, file gate once per file)
- `packages/core/src/signals/ti11.ts` — the in-place outcome for a lost removed command (once per line, skip rule, per-block neutered flag), the changed-command sentence, the shared neuter predicates, the named-test-files condition and excused-partner skip, the doc comment
- `packages/core/src/workflowSources.ts` — `selectWorkflowReadPaths`: the workflow read also selects the root `package.json` at HEAD
- `packages/core/src/index.ts` — export `selectWorkflowReadPaths`
- `packages/core/src/check.ts` — doc comment of `testSources` only
- `packages/node-io/src/gatherSources.ts` — the workflow read uses `selectWorkflowReadPaths` with `repoFiles`; doc comments
- `packages/core/test/ac-cfn4-ti11.test.ts` — expected detail of an in-place case becomes the changed-command sentence (intended output change)
- `packages/core/test/ac-core71-ti11-flags.test.ts` — expected detail of the in-place cases and block fixtures becomes the changed-command sentence (intended output change)
- `packages/core/test/ac-n1f3-ti11-keys-once.test.ts` — expected detail of the in-place findings becomes the changed-command sentence (intended output change)
- `packages/core/test/ac-signal-precision-ti11-keys.test.ts` — expected detail of the narrowed and swap cases becomes the changed-command sentence (intended output change)
- `packages/core/test/ac-ti11pos-modified-step.test.ts` — expected detail of the modified step becomes the changed-command sentence (intended output change)
- `packages/core/test/ti11-in-place-fixtures.test.ts` — new: the `pass-inplace-*` and `block-inplace-*` case directories through `check()` in block and warn
- `packages/core/test/ti11-in-place-bounds.test.ts` — new: hop count at and past the bound, cycle, both-orders memo case, cut file, launcher scope, bare `pnpm`/`yarn` gate and twins, Python gate and twins, script arguments, pre/post, one signal per sentence per file, call-count growth and one-read cases, config gate, excused-partner warn
- `packages/core/test/ti11-workflow-read-paths.test.ts` — new: `selectWorkflowReadPaths`
- `packages/node-io/test/ti11-workflow-package-json-gather.test.ts` — new: gatherSources carries the root `package.json` at HEAD in the workflow read
- `fixtures/test-integrity/TI11/pass-inplace-readme-vitest/change.diff` — `npm test` to the README quick start command
- `fixtures/test-integrity/TI11/pass-inplace-readme-vitest/head/package.json.txt` — `test: vitest run`
- `fixtures/test-integrity/TI11/pass-inplace-readme-vitest/head/.github/workflows/ci.yml.txt` — HEAD copy of the workflow
- `fixtures/test-integrity/TI11/pass-inplace-npm-run-coverage/change.diff` — `npm test` to `npm run test:coverage`
- `fixtures/test-integrity/TI11/pass-inplace-npm-run-coverage/head/package.json.txt` — scripts S
- `fixtures/test-integrity/TI11/pass-inplace-npm-run-coverage/head/.github/workflows/ci.yml.txt` — HEAD copy of the workflow
- `fixtures/test-integrity/TI11/pass-inplace-python-m-pytest/change.diff` — `pytest --cov=src --cov-report=xml` to `python -m pytest --cov=src --cov-report=xml`, no head copies
- `fixtures/test-integrity/TI11/block-inplace-make-test/change.diff` — `pytest` to `make test`
- `fixtures/test-integrity/TI11/block-inplace-make-test/head/package.json.txt` — scripts S
- `fixtures/test-integrity/TI11/block-inplace-make-test/head/.github/workflows/ci.yml.txt` — HEAD copy of the workflow
- `fixtures/test-integrity/TI11/block-inplace-echo-script/change.diff` — `npm test` to `npm run test:ci`
- `fixtures/test-integrity/TI11/block-inplace-echo-script/head/package.json.txt` — `test:ci: echo ok`
- `fixtures/test-integrity/TI11/block-inplace-echo-script/head/.github/workflows/ci.yml.txt` — HEAD copy of the workflow
- `fixtures/test-integrity/TI11/block-inplace-working-directory/change.diff` — `npm test` to `npm run test:coverage` on a step with `working-directory`
- `fixtures/test-integrity/TI11/block-inplace-working-directory/head/package.json.txt` — scripts S
- `fixtures/test-integrity/TI11/block-inplace-working-directory/head/.github/workflows/ci.yml.txt` — HEAD copy holding `working-directory: packages/app` on the step
- `fixtures/test-integrity/TI11/block-inplace-npmrc-touched/change.diff` — `npx vitest run` to `npm run test:coverage` in a diff that also adds a root `.npmrc` (config gate, G1-3)
- `fixtures/test-integrity/TI11/block-inplace-npmrc-touched/head/package.json.txt` — scripts S
- `fixtures/test-integrity/TI11/block-inplace-npmrc-touched/head/.github/workflows/ci.yml.txt` — HEAD copy of the workflow
- `fixtures/test-integrity/TI11/block-inplace-step-deleted/change.diff` — control: the test step deleted, nothing at its position (removed-step sentence)
- `fixtures/test-integrity/TI11/block-inplace-coverage-exclude/change.diff` — control: `npx vitest run --coverage` gains `--coverage.exclude=src` (narrowed-coverage sentence)
- `docs/LIMITS.md` — "What TI11 misses": the changed-in-place bullet, including the config, bare-launcher and Python gates, and the residuals (report-flag values as a class, G1-3, G2-2, TI10)
- `docs/checks/test-integrity.md` — new lines after the signal table naming the changed-command sentence
- `docs/THREAT-MODEL.md` — residuals 14 and 18: the root `package.json` read at HEAD, the gates and the in-place rule's residuals
- `CHANGELOG.md` — one `### Changed` entry under `## [Unreleased]` with `CORE-412` and `TI11`
- `packages/action/dist/index.js` — rebuilt by `pnpm build`

### Explicitly not touched

- `schema/report.v2.json` — no new field, code or kind (AGENTS.md rule 2)
- `packages/core/src/report.ts` — no type change
- `packages/core/src/signals/ti11Keys.ts` — today's recogniser and key are unchanged (SPEC non-goal); the bare-launcher gate lives only in the in-place rule
- `packages/core/src/signals/ti11Coverage.ts` — the narrowed-coverage rule is unchanged
- `packages/core/src/signals/ti11Callers.ts` — the reusable-workflow excuse is unchanged
- `packages/core/src/signals/ti11Filters.ts` — the path-filter rule is unchanged
- `packages/core/src/signals/ti10.ts` — TI10 is unchanged (SPEC non-goal)
- `packages/core/src/signals/packageScripts.ts` — reused as it is
- `packages/core/src/signals/yamlLines.ts` — reused as it is
- `packages/action/test/ac-accept-signoff-regression.test.ts` — no new `.diff` directly under the TI11 directory, so `ADDED_AFTER_BASE`, `BEFORE_COUNT` and the digest stay
- `packages/core/test/ac-ti0205-regression.test.ts` — its loops read only `*.diff` directly under the directory
- `packages/core/test/ac-ti06-ti12-unchanged.test.ts` — the same
- `packages/core/test/ti11-workflow-source-select.test.ts` — `selectWorkflowSourcePaths` is unchanged
- `packages/node-io/test/ti11-workflow-sources-gather.test.ts` — its repositories track no `package.json`, so its calls and files stay
- `docs/output.md` — the `TEST_INTEGRITY_TI11` row is not edited (SPEC non-goal)
- `README.md` — read by AC-1, never edited
- `fixtures/golden/report.json` — no golden output changes

## Acceptance mapping

- AC-1 → the README test step line pairs with `npm test` in the one block. `test: vitest run` resolves in 1 hop
  (`package.json` and the head copy in `testSources.head`). The README's pharn-ci step holds no `working-directory`
  and no package-manager setting, and the diff touches no config file of the list and no Python file. The README
  line uses `npx`, which is not a bare launcher. Both sides read as `vitest` with args `[run]`, and the replacement
  only adds `--coverage` and `--coverage.reporter=lcov`. The pharn-ci step lines in the block hold no
  `continue-on-error: true` or disabling `if:` (`timeout-minutes: 5` is not one). So the block is not neutered, the
  pair is excused, and there is no TI11: verdict `pass`.
- AC-2 → `npm run test:coverage`, `pnpm test:coverage`, `yarn test:coverage` (a name with `:`) and `npm run coverage`
  are script forms, never the bare-launcher form. Each resolves in 1 hop to `vitest run --coverage`, which is
  `vitest [run]` plus a report flag, so all four are excused.
- AC-3 → script-free: `python -m pytest` becomes `pytest`, and `uv run` and `poetry run` are stripped before `pytest`.
  Arguments and report flags are equal. The `python` mark asks the Python gate, which is closed because each diff
  touches only the workflow. No sources are needed.
- AC-4 → the replacement gains one of the seven report flags. The removed side has none. The diffs touch only the
  workflow (Python gate closed), so all seven cases are excused.
- AC-5 → `tests/unit -x` and `-x tests/unit` keep their arguments in the same order on both sides, and the Python gate
  is closed, so both are excused.
- AC-6 → the first diff pairs `npm test` with `npm ci` (no family): changed sentence at `npm test`'s old line. The
  second pairs `npm test` with `npx vitest run` (excused) and leaves `pytest` unpaired: removed-step sentence at
  `pytest`'s old line, one signal.
- AC-7 → `make test` and `./scripts/test.sh` have no family, and `tox` or `nox` replacing `pytest` is another family,
  so none is excused. Each gives the changed sentence at `mode` and one `TEST_INTEGRITY_TI11` message, with verdict
  `fail` in `block` and severity `warn` in `warn`.
- AC-8 → `-t smoke`, `-k smoke`, a positional path, `--grep smoke` and `--passWithNoTests` are arguments the removed
  side lacks, and `|| true` is not plain. All give the changed sentence. The named-test-files rule does not run in
  these files, because each gives the changed-command signal.
- AC-9 → the block holds an added `continue-on-error: true` or `if: false`, so its neutered flag is set and there is
  no excuse: the changed sentence at `block`, plus the unchanged `warn` of that rule on the added line.
- AC-10 → `echo ok`, `true`, `exit 0` and `biome check .` give no family. `yarn check` is a non-`test` name without
  `:`, so it is not a script form, and `check` is no family after the launcher. `echo done` gives no family. All give
  the changed sentence.
- AC-11 → the seven cases fail, in turn: no `package.json` in the sources; no head copy; `working-directory` in the
  head copy (the step key, then `defaults.run`); an absent script; a workspace flag (`pnpm -r test`); a multi-line
  block line with no `run:` key. Each fails a requirement, so each gives the changed sentence.
- AC-12 → `&&`, `;` and `|` are not plain. `jest` and `unittest` are other families. A chained body is not plain. A
  `posttest` key makes `step` null. All give the changed sentence.
- AC-13 → `--coverage.exclude=src` is not on the whole-match list, so it is an argument: the changed sentence at the
  mode's severity.
- AC-14 → a dropped `--cov`, a dropped `--cov=src` and `--cov` against `--cov=pkg` are report flags missing from the
  replacement, and `--cov-fail-under=80` is a dropped argument. All give the changed sentence.
- AC-15 → node-io's workflow read selects the tracked root `package.json` at HEAD (Step 5). The CLI's `check` then
  resolves `npm test` and excuses the README edit: no TI11, verdict `pass`. The temporary repository adds no
  package-manager config file and no Python file.
- AC-16 → the new LIMITS bullet (Step 11).
- AC-17 → the test-integrity.md lines and the CHANGELOG `### Changed` entry (Step 11).

## Risks & open questions

- **G2-2, the Python gate: the position taken (for the supervisor).** The triage put a choice to a person: withdraw a
  wrapper excuse when the diff touches `pyproject.toml`, or keep the excuse and name a residual. This plan takes the
  gate, which adds blocks only. A broader residual stays named for what the gate cannot see.
  - **Why the gate.** It matches G1-3's posture and the SPEC Constraint that nothing the pull request carries lowers
    the finding. The diffs of AC-3, AC-5 and AC-14 change only the workflow, so they still pass.
  - **Beyond the finding.** It also covers `setup.py` and `setup.cfg`, which declare console scripts too.
  - **A route found while planning, not raised by the grill.** `python -m` puts the working directory first on
    `sys.path`, so a PR-added `pytest.py` or `pytest/` package can stand in for pytest under `python -m pytest`. The
    gate covers that with the module-shadow names. This is a documented Python behaviour, not one run in this stage.
  - **The cost.** A false block on an honest `python -m pytest` respelling in a PR that also edits its
    `pyproject.toml`. The accept label clears it, and `docs/LIMITS.md` names it.
  - **The other reading.** If the supervisor prefers only the residual, drop `PYTHON_PROJECT_FILES`,
    `PYTHON_MODULE_SHADOWS` and the Python gate cases. Neither choice touches a criterion.
- **G2-1, bare `pnpm` and `yarn` (for the supervisor).** The SPEC's Assumption says that a runner started through a
  launcher (`pnpm vitest`) is read as a launcher, as today. The plan keeps that: bare `pnpm` and `yarn` are still
  launchers. It only withdraws the excuse when the script table cannot be read or holds a script with the runner's
  name, because then the package manager may run that script. This adds blocks only, and no criterion puts bare
  `pnpm` or `yarn` before a runner. If the supervisor reads the Assumption as forbidding the narrower reading, the
  other position is to name the route as a residual. Today's same-key rule already lets `npx vitest run` become
  `pnpm vitest run` with a PR-added `vitest` script, and that route is unchanged here (`ti11Keys.ts` is not touched).
  The docs should say so in either case.
- **The config gate extends the SPEC's fail-closed list by addition (G1-3, carried from round 2).** The SPEC's list of
  conditions under which a script is not resolved does not name package-manager config. This plan adds two
  conditions to it: the diff touches a root config file of a fixed list (`.npmrc`, `.yarnrc`, `.yarnrc.yml`,
  `.pnpmfile.cjs`, `pnpm-workspace.yaml`, anything under `.yarn/`), or the workflow's head copy names an
  `npm_config_`, `yarn_` or `pnpm_config_` setting. Both only withdraw an excuse, so they add blocks only: every
  respelling they stop blocks today, no criterion needs one to pass, and the SPEC's Constraint that nothing the pull
  request carries lowers the finding points this way. The cost is a false block on an honest script respelling in a
  pull request that also edits such a file or sets such a variable (for example `YARN_ENABLE_IMMUTABLE_INSTALLS`).
  The accept label clears it, and `docs/LIMITS.md` names it. If the supervisor wants the SPEC's own list to carry
  these conditions (and G2-1's and G2-2's), that is a `/pharn-spec` change. The plan does not need it to stay within
  the SPEC's criteria. A config file that `.gitattributes` at the merge base marks `linguist-vendored` is not in the
  signal diff `detectTI11` reads, so it does not trip a gate. That marker is not under the pull request's control.
- **Head-side resolution (SPEC decision, flagged for the grill).** Both sides of a pair resolve through the HEAD
  `package.json`, as the SPEC decides. Take a PR that edits the `test` script in the same change (`vitest run &&
  playwright test` to `vitest run`) and respells `npm test` to `npx vitest run`: TI11 excuses it. TI10 judges that
  edit only by its own kinds, so dropping `&& playwright test` may give no finding at all. A stricter reading would
  resolve no script when the diff touches the root `package.json`. It would add blocks only and break no criterion,
  but it is not in the SPEC, so this plan does not add it (P7). The THREAT-MODEL and LIMITS text must name the gap.
- **Script hops (G2-3).** The bound counts the name's own lookup as the first, so a direct script is 1 hop and the
  bound admits a chain of four scripts. The refusal of any argument after a script name is a plan choice within "a
  small fixed depth or not resolved". `npm test -- --coverage` to `npx vitest run --coverage` stays a known false
  block, cleared by the accept label, and the docs name it.
- **Launcher scope.** The JS launchers are stripped only before JS runners and the Python wrappers only before Python
  runners, because `npx pytest` or `yarn pytest` runs a package bin, not pytest. This is narrower than a literal
  reading of the SPEC's launcher list, and it adds blocks only.
- **Cut files.** A file with `textTruncated` or `textLineCut` still gets pairing for the sentence, but never an excuse.
  If the 5000-line cut drops the added half of a block, a replaced line reads as removed. Both block.
- **Existing-test list.** The five test files come from round 1's prototype run of the core, cli and node-io suites
  with the planned sentence rule swapped in, which modelled every lost line per file. The build's full `pnpm test`
  (SPEC Constraints) is the check. If it moves another pinned test, that test is outside the build's scope, and the
  build must stop and report it, never weaken it. The excused-partner skip (G1-4) removes a named-test-files warn only
  where a pair is excused. No existing test can hold such a pair, since no pair is excused today.
- **Log line.** node-io's log line for a failed workflow read still says only the path filters were affected. Updating
  it is left out to keep log pins stable. The THREAT-MODEL text covers the read.
- **The AC tests must supply consistent inputs.** Scripts are read only when `testSources.head.files` holds both
  `package.json` and the workflow's head copy at its diff path. A test that supplies one without the other blocks on a
  script respelling, which is correct behaviour.
- **Call-count tests mock module boundaries.** The G1-1 and G1-2 bounds cases count calls through `vi.mock` of
  `ti11SameRun.ts`, `yamlLines.ts` and `packageScripts.ts`, as `ac-n1f3-ti11-keys-once.test.ts` does for
  `ti11Keys.ts`. So `ti11.ts` must call `sameTestRun` and `keyValue`, and `ti11InPlace.ts` `readPackageScripts`,
  through those modules' exports, never through a local copy.
- **G2-5 (triaged proceed).** `ti11InPlace.ts` now holds the pairing and three gates (package-manager config, file,
  Python). The layout is kept as the triage decided. Moving the gates to a module of their own later changes no
  behaviour and no test.
