---
spec_id: ti14-parsed-config-3
spec_content_hash: "2176b9bc608d62fd176abcb8d89e8537ba51a41e1d93bd0314e00d43801b1e8a"
applied_lessons: none
---

## Approach

ADVISORY model work, planned from the Approved SPEC and from the live tree read this run.

TI14 today (`packages/core/src/signals/ti14.ts`, `detectTI14`) reads only the added and removed diff lines of the config
in use, plus (CORE-406) a comparison of the merge-base `coverage.exclude` list with the working tree's list
(`baseConfigExclude` / `headConfigExclude`, built by `loadConfigInUse` in `packages/node-io/src/configFile.ts`). The
diff itself is committed state (`gitDiffArgs` is `base...HEAD`); only the head-side exclusion list comes from the
working tree.

The change has three layers, and core stays pure (AGENTS.md rule 1):

1. **node-io reads the committed head copy.** `readConfigFileAt` gets one optional option, `at: "merge-base" | "head"`
   (default `"merge-base"`, so every existing caller and test is unchanged). With `"head"` it uses `resolved.head` from
   the same shared `RunRevisions.resolve()` answer instead of `resolved.mergeBase`. Every other step stays as it is: the
   same `cat-file --batch-check` / `cat-file --batch` calls, the tree-entry mode check (no symbolic link followed), the
   1 MiB cap, UTF-8 decoding, the unsafe-path and unusable-revision refusals, and the never-throw `unreadable` result.
   There is no new `rev-parse` and no new git subcommand, so `ac-revisions-once` still holds.
   `loadConfigInUse` then adds one optional field to `ConfigInUse`:
   `committedConfigCopies?: { base: string | null; head: string | null }`, where `null` means the revision has no file
   at the path. It is set only in these cases:
   - `copy.source === "absent"` (the change adds the config) with revisions, when the head read gives `text`: base
     `null`, head is that text.
   - `copy.source === "merge-base"`, when the head read gives `text`: base `copy.text`, head is that text. When the head
     read gives `absent` and `configDiffState(...)` is `"deleted"`: base `copy.text`, head `null`.
   - In every other case (no revisions, an `unreadable` base, a head read that is `unreadable`, an `absent` head while
     the diff does not say deleted, a working-tree run) the field is absent. An unknown copy is never sent as `null`.
   No other part of `loadConfigInUse` changes. The config the check runs with, `configSource`, `headConfigExclude`,
   `baseConfigExclude` and `configCopies` (CORE-415, the working tree's text) keep today's values, so diff coverage,
   every gate and `CONFIG_CHANGED_IN_DIFF` read nothing new (CORE-95, CORE-415 out of scope).
2. **The CLI and the Action pass it through.** `packages/cli/src/main.ts` and `packages/action/src/run.ts` already
   destructure `loadConfigInUse`'s result and pass it to `check()`. Each adds `committedConfigCopies` to that
   destructuring and to the `check()` input. Nothing else changes there.
3. **core decides from the copies.** `CheckInput` (`packages/core/src/check.ts`) gets the optional field
   `committedConfigCopies?: { base: string | null; head: string | null } | undefined`, documented as TI14-only: it never
   reaches diff coverage, a gate, another signal or a report field. `check()` passes it to `detectTI14` as the new
   `TI14Options.committed`. In `detectTI14`, for each diff entry at the config, after the binary branch (unchanged:
   "A config that git shows as binary keeps today's finding") and after the `hunks === undefined` skip (unchanged):
   - **Today's findings are computed first, exactly as now.** That covers the threshold rules (`before`, `after`,
     `lastAdded`, `addedThresholdLine`), `fresh` (from `addedExclusions` with `known`), and the CORE-406 comparison of
     the working tree's list.
   - **The copies decide** only when all of these hold: `options.committed` is given, no diff entry touching the
     config is a rename (`status === "renamed"`, onto or off the config path), and both texts parse.
     `parseConfig` is imported from `../config.js` beside the existing `parseExcludePattern` import, and `null` means a
     known empty copy. A parse failure on either side, or any other missing condition, keeps today's findings
     unchanged (the fallback). Nothing in the fallback path changes, so no fallback ever reads "nothing changed".
   - **Threshold, when the copies decide.** Let `b` be the base copy's `coverage.threshold` and `h` the head copy's
     (each `undefined` when absent).
     - If `b` and `h` are both defined and `h < b`, the threshold was lowered. When today's rule gave a lowered
       finding with `Number(before.value) === b` and `Number(after.value) === h`, emit today's signal unchanged.
       Otherwise build the detail `Coverage threshold lowered from ${B} to ${H}.`, where `B` is `before.value` when the
       line reader read it and `Number(before.value) === b`, else `String(b)`. `H` is built the same way from
       `after.value` and `h`. The line is `after.line` when that number was read, else `lastAdded.line` (the head copy's
       `threshold:` line as the diff shows it, even when cut at the cap), else `null`.
     - Else, if `b` is defined and `h` is undefined, the threshold was removed. Emit today's removed signal unchanged
       when it gave one with `Number(before.value) === b`. Otherwise the detail is
       `Coverage threshold removed (it was ${B}).`, built as above, and the line is `before.line` when read. Failing
       that, the line is the last removed diff line whose key is `threshold` (a helper beside `thresholdOf` that
       returns the line of any `threshold:` key line, read or cut), else `null`.
     - Otherwise there is no threshold finding. This removes the "cannot compare" finding for a padded head that went
       up (AC-3) and any line-reader threshold finding the copies contradict.
   - **Exclusion, when the copies decide.** `newPatterns` is the set of normalized head `coverage.exclude` patterns
     (`normalizedPattern`) that are absent from the normalized base list (`[]` for a `null` copy or no list).
     - If it is empty, there is no exclusion finding, whatever `fresh` or the working-tree comparison say. This covers
       AC-4, AC-5 and AC-8.
     - Otherwise there is one finding with `EXCLUSION_ADDED_DETAIL` at the first line that exists of these three:
       `fresh.line` when `normalizedPattern(fresh.value)` is in `newPatterns`; else the first candidate of
       `addedExclusions(file.hunks, newPatterns)` whose normalized value is in `newPatterns` and is not in the removed
       values (AC-7, line 4); else `firstExcludeLine(file.hunks)` (today's CORE-406 line rule, which may be `null`).
   - Severity is `options.mode` throughout. The id, code, levels and detail sentences are word for word as today. There
     is at most one threshold finding and one exclusion finding per config. Nothing from the copies' text reaches the
     report except the two threshold numbers.

**No line-reading code becomes unused.** The fallback keeps every input it has today (SPEC Assumptions): the line
reader, `known` with the working tree's list, and the CORE-406 `copies` comparison. The build confirms that by
reading the finished file. If anything does turn out unused it is deleted, and the PR states the net source lines
either way.

**Why the diff gives the lines.** The diff is `base...HEAD`, the same commits the copies come from, so its added
lines are the head copy's lines and its removed lines are the base copy's. A line cut at the 400-character cap still
keeps its key (`thresholdOf` returns `""` for it today), so a padded `threshold:` line can be found by line number. No
second YAML locator over the copy text is added.

## Applied lessons

- none. `check-lessons-index.mjs . --verdict` printed `NO_CANON` this run: the project has no promoted lessons in
  `pharn/memory-bank/lessons-learned.md`, so there is nothing to apply.

## Steps

1. **node-io reader.** In `packages/node-io/src/configFile.ts`:
   - Add `at?: "merge-base" | "head"` to `readConfigFileAt`'s options, choosing `resolved.mergeBase` or `resolved.head`,
     and update its doc comment.
   - Add `committedConfigCopies` to `ConfigInUse` with a doc comment saying TI14 alone reads it.
   - Compute that field in `loadConfigInUse` as in Approach 1. Use `configDiffState` (already imported from core
     through `configCopyInUse`'s module) for the deleted test, and call the head read only on the `absent` and
     `merge-base` branches.
   - Keep the `ConfigError` for a merge-base copy that does not parse exactly as it is.
2. **node-io tests (build-written, AGENTS.md rule 3).** Two new files, both over a real temporary git repository.
   - `packages/node-io/test/config-file-at-head.test.ts`: `readConfigFileAt(..., { at: "head" })` gives the committed
     HEAD text even when the working tree differs. It gives `absent` for a path HEAD lacks, and `unreadable` for each
     of these: a symbolic link at HEAD, a blob over `CONFIG_FILE_MAX_BYTES` (built at run time), non-UTF-8 bytes, and
     a merge base that cannot be found. The default (`at` omitted) still reads the merge base.
   - `packages/node-io/test/config-committed-copies.test.ts`: `loadConfigInUse` gives
     `committedConfigCopies = { base, head }` for a modified config, `{ base, head: null }` for a deleted one and
     `{ base: null, head }` for an added one. It gives no field for an unreadable base (no merge base), a head that
     cannot be read, a run with no revisions, and an untouched config. The other fields equal what they are today.
3. **core.**
   - In `packages/core/src/check.ts`: add the `CheckInput.committedConfigCopies` field with its doc comment, and pass
     `committed: input.committedConfigCopies` into the `detectTI14` options next to the existing `copies` wiring.
   - In `packages/core/src/signals/ti14.ts`:
     - Add `TI14Options.committed`.
     - Add a small `parsedCopy(text: string | null)` helper that returns `{ threshold?: number; exclude: string[] }`
       or `null` when the text does not parse, and catches `ConfigError` from `parseConfig`.
     - Add the "any `threshold:` key line" helper.
     - Add the decision of Approach 3. Rewrite the `detectTI14` doc comment so it says the committed copies decide
       when known and the line reader is the fallback.
4. **core tests (build-written).**
   - Create `packages/core/test/ti14-committed-copies.test.ts`, which drives `check()` with `diff: { text }`,
     `configPath`, `testIntegrityMode` and `committedConfigCopies`, using the inputs in `fixtures/ti14-committed-copies/`.
   - It covers these cases:
     - Identity: `decimals.diff` with copies gives today's signal byte for byte (`from 90.50 to 080`).
     - Lowered: `lowered.diff` with `base.yml` and `lowered.yml` gives `lowered from 90 to 50`.
     - Fallback: each of these gives exactly the signals the same `check()` call gives without the field (asserted as
       equal, and against the literal finding): the field absent, a head copy that does not parse (`unparseable.yml`),
       a base copy that does not parse, and a rename (`renamed-lowered.diff`, with copies that would say "unchanged").
       So does a binary config entry with copies.
   - Validate every report with `expectValidReport`.
5. **CLI and Action pass-through.** Add `committedConfigCopies` to the destructuring and to the `check()` input in
   `packages/cli/src/main.ts` and in `packages/action/src/run.ts`.
6. **Real-git integration tests for the constraints (build-written).**
   - `packages/cli/test/ti14-committed-constraints.test.ts` covers two constraints through the CLI's `main()` with
     `--base` and the Action's `run()`, over real temporary repositories:
     - AC-10: a plain 90 lowered to 50 at HEAD, then 90 again in the working tree. It gives one TI14 at line 2,
       `Coverage threshold lowered from 90 to 50.`, and the report's `diffCoverage.threshold` stays 90, so the head
       copy reaches no gate.
     - AC-11: `base.yml` committed at `config/pharn.yml`, then renamed with `git mv` onto `.pharn/ci.yml` with
       `lowered.yml` or `removed.yml` written over it. It gives the lowered and removed findings through the
       fallback, and the test checks that git reports a rename in the diff.
   - `packages/cli/test/ti14-committed-fallback.test.ts` shows today's finding for each unknown-copy case, through the
     CLI and the Action (only the CLI for the no-`--base` case):
     - a depth-1 `file://` clone (the merge base and HEAD copy cannot be read);
     - a head copy over 1 MiB (short comment lines built at run time, with the threshold lowered on line 2);
     - a head copy that does not parse (`unparseable.yml`);
     - a CLI run without `--base`.
     Each asserts the literal TI14 signal the line reader gives (lowered `from 90 to 50` on line 2), plus
     `CONFIG_BASE_UNREADABLE` where it fires today.
   - Every padded or large input is built at run time with `repeat()`, so no source line is over 400 characters, and
     signal markers are built from parts as `ac-long-line-cut-cli.test.ts` does.
7. **Fixtures.** Create `fixtures/ti14-committed-copies/` with the files named in `## Files`, and a `README.txt`
   saying what each one is.
   - `base.yml`: `coverage:` with `file`, `format: lcov`, `threshold: 90` and an `exclude:` block of two items. It has
     enough lines for git's rename detection.
   - `lowered.yml`: the same with `threshold: 50`.
   - `removed.yml`: the same without the threshold line.
   - `unparseable.yml`: `threshold: 50`, plus a `coverage.exclude` written as a plain string, which the config refuses.
   - `lowered.diff`: `base.yml` to `lowered.yml` at `.pharn/ci.yml`, `--unified=0`.
   - `renamed-lowered.diff`: a rename from `config/pharn.yml` to `.pharn/ci.yml` with the threshold line changed.
   - `decimals-base.yml` (`threshold: 90.50`), `decimals-head.yml` (`threshold: 080`) and `decimals.diff`.
   - Nothing is added under `fixtures/test-integrity/`. `ac-accept-signoff-regression.test.ts` pins that tree by
     count and digest, so a new file there would change an existing test.
8. **The recorded table-test exception (SPEC Constraints, decision on `ti14-parsed-config-2`).**
   - Extend `packages/cli/test/config-git-fake.ts` with an optional `headFiles` tree. It answers `<HEAD_OID>:<path>`
     lookups from that tree the same way it answers `<MERGE_BASE_OID>:` ones.
   - Make `packages/cli/test/ac-config-at-merge-base-table.test.ts` pass each scenario's head copy (`s.head`, absent
     when `null`) as `headFiles`, with every expectation unchanged.
   - The PR explains this change under AGENTS.md rule 4.
9. **Docs.**
   - `docs/LIMITS.md`, `### What TI14 misses`: rewrite the lead so TI14 compares the config's committed copies at the
     merge base and at HEAD. Name the fallback cases, and move the line-reading misses under a lead that limits them to
     those cases (the pinned phrases below). Keep the CORE-406 bullet's two existing phrases, which
     `ac-long-line-cut-docs.test.ts` asserts:
     - "compares the `coverage.exclude` lists of the config's copy at the merge base and the copy the change leaves"
     - "whatever the length of the line"

     Say there that this working-tree comparison applies only in the fallback.
   - `docs/THREAT-MODEL.md` row C10: widen the first cell to "at the merge base and at HEAD". Add that the copy at HEAD
     is read for TI14 alone by the same reader with the same bounds: committed objects only, never from the working
     tree, a regular file of at most 1 MiB of UTF-8 text, no symbolic link followed, the git calls already on row C1's
     allowlist, no network, and a failed read falls back to the diff lines. Add that it never reaches a gate.
   - `docs/config.md`: correct the sentence at "TI14 still reports a lowered threshold or an added exclusion" so it
     says TI14 compares the committed copies at the merge base and at HEAD, and that an edit only in the working tree
     does not change it.
   - `CHANGELOG.md`: add one line under `## [Unreleased]` → `### Fixed` that names TI14 and CORE-426.
10. **Build and gates.**
    - Run `pnpm build`, so `packages/action/dist/index.js` is rebuilt (AGENTS.md rule 7).
    - Run `pnpm lint` and `pnpm test`.
    - Run the formatter only on the changed files, named one by one.
    - Record the precision-corpus comparison (TypeScript and Python) for the PR description, or list every difference.

### Pinned doc phrases (for AC-9; the AC test and the build both use these, matched after folding whitespace)

- `docs/LIMITS.md`, inside `### What TI14 misses` (up to the next heading):
  - "compares the config's committed copies at the merge base and at HEAD"
  - "a copy at HEAD that cannot be read or does not parse"
  - "an unreadable copy at the merge base"
  - "a diff given to `check()` without the copies"
  - "a config renamed onto or off the config path"
  - "Only when it falls back to the diff lines"
  - "a padded threshold line"
  - "a list item that cannot be tied to its key"
  - "an item of `coverage.file` read as an exclusion"
- `docs/THREAT-MODEL.md`, the table row that starts with `| C10 |`:
  - "at the merge base and at HEAD"
  - "never from the working tree"
  - "the same bounds as the copy at the merge base"
- `CHANGELOG.md`, between `## [Unreleased]` and the next `## [` heading: a list line (`- `) under one of the section's
  existing `### ` headings that contains both `TI14` and `CORE-426`.

## Files

- `packages/core/src/signals/ti14.ts` — the committed copies decide the threshold and exclusion findings when both are known and parse, with the diff lines as the fallback and the line source; the doc comment updated
- `packages/core/src/check.ts` — new optional `CheckInput.committedConfigCopies` (TI14 only), passed to `detectTI14`
- `packages/node-io/src/configFile.ts` — `readConfigFileAt` option `at: "merge-base" | "head"`; `ConfigInUse.committedConfigCopies` computed by `loadConfigInUse`
- `packages/cli/src/main.ts` — pass `committedConfigCopies` from `loadConfigInUse` to `check()`
- `packages/action/src/run.ts` — pass `committedConfigCopies` from `loadConfigInUse` to `check()`
- `packages/action/dist/index.js` — rebuilt by `pnpm build` (AGENTS.md rule 7)
- `packages/node-io/test/config-file-at-head.test.ts` — new: the head read over a real repository, its bounds and its `unreadable` cases
- `packages/node-io/test/config-committed-copies.test.ts` — new: `loadConfigInUse` sets `committedConfigCopies` only when both copies are known
- `packages/core/test/ti14-committed-copies.test.ts` — new: `check()` with the copies; identity with today's finding; each fallback gives today's signals
- `packages/cli/test/ti14-committed-constraints.test.ts` — new: AC-10 and AC-11 (SPEC Constraints) over real repositories through the CLI and the Action
- `packages/cli/test/ti14-committed-fallback.test.ts` — new: shallow clone, head copy over 1 MiB, head copy that does not parse, CLI without `--base`, each giving today's finding
- `packages/cli/test/config-git-fake.ts` — the recorded exception: optional committed HEAD tree (`headFiles`)
- `packages/cli/test/ac-config-at-merge-base-table.test.ts` — the recorded exception: pass each scenario's head copy to the fake; expectations unchanged
- `fixtures/ti14-committed-copies/README.txt` — new: what each fixture is
- `fixtures/ti14-committed-copies/base.yml` — new: the base config (threshold 90, two exclusions)
- `fixtures/ti14-committed-copies/lowered.yml` — new: the base with threshold 50
- `fixtures/ti14-committed-copies/removed.yml` — new: the base without its threshold line
- `fixtures/ti14-committed-copies/unparseable.yml` — new: threshold 50 and a `coverage.exclude` the config refuses
- `fixtures/ti14-committed-copies/lowered.diff` — new: `base.yml` to `lowered.yml` at `.pharn/ci.yml`
- `fixtures/ti14-committed-copies/renamed-lowered.diff` — new: a rename onto `.pharn/ci.yml` that lowers the threshold
- `fixtures/ti14-committed-copies/decimals-base.yml` — new: threshold `90.50`
- `fixtures/ti14-committed-copies/decimals-head.yml` — new: threshold `080`
- `fixtures/ti14-committed-copies/decimals.diff` — new: `decimals-base.yml` to `decimals-head.yml`
- `docs/LIMITS.md` — `### What TI14 misses`: the committed copies decide; the fallback cases; the line-reading misses only in the fallback
- `docs/THREAT-MODEL.md` — row C10: the read of the config's copy at HEAD from git objects, with the merge-base read's bounds
- `docs/config.md` — the TI14 sentence states the committed copies at the merge base and at HEAD
- `CHANGELOG.md` — one Unreleased line under `### Fixed` naming TI14 and CORE-426

### Explicitly not touched

- `schema/report.v2.json` — unchanged; no new field, code or setup kind
- `packages/core/src/report.ts` — no report type changes
- `packages/core/src/signals/registry.ts` — TI14's entry, hint, message and accept level unchanged
- `packages/core/src/gateInputs.ts` — `configDiffState` and `configRepoPath` reused as they are
- `packages/node-io/src/gatherSources.ts` — its `.gitattributes` read keeps the default merge-base read
- `packages/node-io/src/revisions.ts` — the one shared resolution is reused; no new `rev-parse`
- `fixtures/test-integrity/TI14/` — every must-trigger and must-not-trigger fixture unchanged; nothing added under `fixtures/test-integrity/`
- `packages/action/test/ac-accept-signoff-regression.test.ts` — unchanged (it pins the `fixtures/test-integrity/` tree)
- `packages/core/test/ac-long-line-cut-docs.test.ts` — unchanged; its two LIMITS phrases are kept
- `docs/checks/test-integrity.md` — read this run; it has no sentence about how TI14 reads the config that the change makes false
- `docs/output.md` — `TEST_INTEGRITY_TI14`, `TEST_INTEGRITY_TEXT_TRUNCATED`, `CONFIG_BASE_UNREADABLE` and `CONFIG_CHANGED_IN_DIFF` rows unchanged
- `SECURITY.md` — its data-handling row already names `git cat-file` reads of committed text at the merge base and `HEAD`

## Acceptance mapping

- AC-1 (padded base threshold 90 lowered to 50, block and warn, CLI and Action): the base copy parses with 90 and the
  head copy with 50, so the copies say lowered. `after` was read (50, line 2) and `before` was not, so `B = String(90)`
  and the line is 2. The detail is `Coverage threshold lowered from 90 to 50.` at the mode's severity, and the
  registry gives one `TEST_INTEGRITY_TI14` message.
- AC-2 (padded base threshold removed, or the config deleted): the head copy parses with no threshold, or is `null`
  because the diff says deleted and HEAD has no entry, so the copies say removed. `before` was not read, so the line is
  the last removed `threshold:` key line (2) and the detail is `Coverage threshold removed (it was 90).`.
- AC-3 (base 80, padded head 50 or 90): 80 → 50 is lowered, with `B = before.value` ("80"), `H = String(50)` and line
  `lastAdded.line` (2). 80 → 90 is not lowered or removed, so there is no threshold signal and no "cannot compare"
  signal.
- AC-4 (`src/gen/**` appended to `coverage.file`; an exclusion that is equal or given by `--exclude` / `exclude`):
  `newPatterns` is empty, so there is no exclusion finding even though `fresh` matched through `known`.
- AC-5 (`./dist/**` beside `dist/**`): `parseConfig` normalizes both to `dist/**`, so `newPatterns` is empty and there
  is no finding.
- AC-6 (committed lowering, working tree back to 90): the head copy is read from HEAD's objects, never from the working
  tree, so the copies say 90 → 50 and the finding is the AC-1 one.
- AC-7 (committed `src/legacy/**` dropped in the working tree): HEAD's list has the new pattern. `fresh` is absent
  because `known` lacks it, so `addedExclusions(hunks, newPatterns)` finds line 4 and the detail is the exclusion
  sentence.
- AC-8 (comment-only commit, `src/**` only in the working tree): the committed copies have equal lists and an equal
  threshold, so there is no finding. The working-tree comparison does not run when the copies decide.
- AC-9 (docs): Step 9 writes the pinned phrases into `docs/LIMITS.md`, `docs/THREAT-MODEL.md` row C10 and the
  `CHANGELOG.md` Unreleased `### Fixed` list. The AC test asserts them (see AC-TESTS.md).
- Constraints AC-10 and AC-11 and the fallback cases: Steps 4 and 6 (`ti14-committed-constraints`,
  `ti14-committed-fallback`, `ti14-committed-copies`, the two node-io tests).

## Risks & open questions

- **Exclusion line choice when `fresh` is not a new pattern.** If a head commit appends both a `coverage.file` item
  that equals a known pattern and a real new exclusion, the plan puts the finding on the new exclusion's line, not on
  `fresh`'s line. The SPEC's "identical where today already gives the finding" is read as "the same finding",
  meaning the same rule fired for the same reason. No existing test exercises this. Flagged for `/pharn-grill`.
- **Real-git tests that change the config.** Several existing real-git tests now reach the head read
  (`ac-long-line-cut-cli` AC-6, `config-base-exclude`, `config-copies`, `ac-config-at-merge-base-fixtures`,
  `ac-revisions-once`). By the rules above their assertions should hold: AC-6 there asserts no line, the head read
  adds no `rev-parse`, and the other fields are unchanged. The build must still run the full suite, because "every
  existing test passes unchanged" is a constraint.
- **The table-test fake.** Without `headFiles`, the fake answers `<HEAD_OID>:` lookups as missing, so the head read is
  `unreadable` and the table stays on the fallback. With `headFiles`, the `edited`, `added` and `deleted` cells go
  through the copies, and by the rules above they give the same TI14 presence and severity. Only the recorded files
  may change.
- **Precision corpus.** `scripts/corpus-run.mjs` needs network clones of the frozen corpus. If the build or verify
  environment cannot run it, the PR says so and lists the expected kinds of difference (only TI14 rows on configs
  with padded or working-tree-only edits). This is a PR-description item, not a file.
- **`TEST_INTEGRITY_TEXT_TRUNCATED`** keeps firing for padded added config lines when the copies decide (SPEC
  Assumptions). In mode `block` that alone fails the check, so AC tests assert TI14 signals and messages, not the
  verdict.
- **A threshold line past the 5000 kept lines** (a huge config) is found by the copies with `line: null`. TI14 already
  emits `line: null` for a binary config, and the schema allows it.
