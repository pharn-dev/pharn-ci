---
spec_id: ti10-pipe-after-run-and-quotes-2
spec_content_hash: 0b000ee25941092bed0c97f6fd24aede827a2befe87033c66b86a5d22e8ba4d2
applied_lessons: none
---

<!-- ADVISORY: this plan is model work. Only its frontmatter declaration and its `## Files` shape are floor-checked. -->

## Approach

CORE-591 (N6.3 of the N6 epic, CORE-585), second run, re-plan round 2 (from `PLAN.r1.md` and the grill triage of round
1). TI10 blocks a pull request that weakens a `test*` script of a `package.json`. Today it also blocks two honest edits:
an upload piped after the run (`vitest run --coverage` to `vitest run --coverage && cat coverage/lcov.info | coveralls`)
and an operator inside quotes (`vitest run` to `vitest run && echo 'ok | done'`). The same missing quote model makes TI10
miss a flag in quotes (`vitest run '--test-path-pattern=x'` gives no TI10 today). This change teaches the value scan two
things and nothing else.

**What this round changes against round 1** (each finding the triage sent back, `replan`):

- **G1-1, the quoted command string.** Round 1's quote reading compared a whole quoted run as one word, so a named flag,
  an `|| true`, an `|| exit 0` or an `|| echo` written inside a quoted command string (`sh -c 'vitest run --exclude dist'`)
  was no longer found, and neither the plan nor the docs said so. This round takes the stricter option: the scan keeps
  the old reading's result for those kinds (the section "Kept from the old reading" below), so only operators, word
  breaks and the kinds AC-6 forbids keeping get looser. The kinds that cannot be kept without breaking AC-6 (a `-t`, and
  an `echo`, `true`, `:` or `exit 0` after `;` or a line feed inside quotes) are named in `docs/LIMITS.md` and in "What
  gets looser". The probe of this round shows AC-6 still holds (below).
- **G1-2, the corpus baseline.** Step 0 keeps a build of the parent commit `3019cf9f` before any edit, and step 9 runs it
  on the repositories of every changed TI10 row, so a row is credited to CORE-591 only when the parent does not give it.
  When that cannot run, the new `docs/PRECISION.md` section names the baseline gap instead.
- **G1-6, the emptied fixture directory.** Step 2 gives the `rmdir` an order (after `apply-plan-deletions.mjs`, before
  the Step 4 gate) and a fallback (stop and report; the two local failures come from that directory alone).
- **G1-7, every stricter spelling pinned.** Step 4's keeps test gains one value per stricter choice of this plan, each
  built so that it would be excused or silent but for the choice.
- Smaller, from findings the triage let proceed: the two honest shapes of G1-3 are named in the LIMITS sentence and
  pinned; the doc comment of `quoteModel` names the other two quote readers (G1-4); the escape check also reads the
  precision files and runs again after step 9 (G1-5); the delivery step quotes no address (G1-8).

**The rule above all others.** TI10 gets looser than today only for a pipe in the excused shape (Rule 1) and for an
operator, a word break or a `-t` inside balanced quotes (Rule 2). Every other value, and every base/head pair, is judged
as today or more strictly (a flag or a command word written in quotes now counts). Where a spelling could be read by a
shell differently from the reading below, it stays on the old reading: this plan may excuse fewer values than the SPEC
names, never more, as long as every criterion still holds, and it may count a switch of Rule 2 anywhere in the value
where the SPEC says outside quotes or outside a single-quoted run.

**A rule for every file of this change, this plan included: never write a backslash directly followed by the letter
`u`.** The first run lost those six-character JSON escapes on the way into its plan: they were decoded to the character
they spell. So this plan spells each one in words ("a backslash, then `u0027`" is the JSON escape of `'`; `u0022` is that
of `"`), and the build writes them the same way: in source code a backslash test followed by a separate test that the
next character is `u`; in tests a backslash made with `String.fromCharCode(92)` and joined, as its own array element, to
the plain text `u0027` or `u0022` in a `[...].join("")`; in docs the words "a backslash followed by `u`". The check of
step 8 reads only the lines this change adds (decision 10): `docs/LIMITS.md` already holds a backslash followed by `u` on
lines 155 and 520, outside the TI10 section, and those lines are not part of this change.

All the code is in `packages/core/src/signals/ti10.ts`: the value scan `scanKinds` (which already holds CORE-590's
dashed-flag reading through `flagName`), and the two places that compare a head value with its base:
`scriptsObjectFindings` (the base and head text of `package.json` are both in the test sources and parse as JSON) and
`diffLineFindings` (the fallback over added and removed diff lines). Both readings follow every rule below.

### Read on today's tree in this run (commit 3019cf9f)

- `ti10.ts` read in full: `scanKinds` has no quote model and adds `status-lost` for every single `|` at once (lines 216
  to 223); `endCommand` gives `echo` at a command position (operator `""`, `||` or `;`) when `next` is `""` or `||`,
  `exit-0` for `exit 0` at a command position and for a lone `true` or `:` at the start before the end or `||`, `or-true`
  for a lone `true` or `:` after `||` or `;`, `name-filter` for `-t` unless `RUNS_MOCHA` matches the raw value, and the
  `NAMED_FLAGS` kinds through `flagName` for every word; `readString` decodes only `\"`, `\\` and `\/`, keeping every
  other JSON escape as written (`\n`, `\t`, and a backslash followed by `u` and four hex digits).
- The spec stage's probe (`pharn/.run/spec-probe-2/today.probe.ts`, scratch, gitignored) was run again in this round
  through `check()` (mode `block`, tracked files `package.json`, `src/a.ts`, `src/a.test.ts`, the `test` key on line 7,
  on the diff alone and with both texts in the sources). Every value the SPEC lists under "These values keep today's
  result" gives today, on both readings, the result the SPEC states: exactly one block TI10 at line 7 with the pipe
  sentence for each pipe value (the two JSON-escape values included, built from `String.fromCharCode(92)`; `JSON.parse`
  reads them as `vitest run 'a' | tee log 'b'` and `vitest run "a" | tee log "b"`), the skip-files sentence for
  `c8 --exclude dist vitest run` (from `c8 vitest run`) and for `vitest run --exclude dist` (from
  `vitest run '--exclude' dist`), and no TI10 for `vitest run '--exclude`, for `vitest run '--exclude' lib` (from
  `vitest run '--exclude' dist`) and for `vitest run --reporter=dot | tee log` (from `vitest run | tee log`).
- Every criterion value fails today, as it must before the build (same probe): each AC-2 value and AC-1's value give one
  pipe block on both readings; AC-3's value gives two (ignored-status and pipe); every AC-4 pair gives no TI10 on either
  reading (the base pipe accounts for the head pipe today); AC-5's value and the AC-6 values give a TI10 (the pipe
  sentence, the ignored-status sentence for `'done ; true ; ok'`, the name-pattern sentence for
  `'tip: pass -t to filter'`, and, on the scripts object only, the forced-exit sentence for the line-feed value, which
  gives nothing on the diff line); AC-7's five pairs give no TI10, `vitest run -t 'adds | removes'` gives two
  (name-pattern and pipe), and `vitest run '--exclude=src/a.test.ts'` gives only the path-pattern sentence (from the
  positional reading).
- This round's probes (`pharn/.run/plan-probe-r2/today.probe.ts` and `kept.probe.ts`, scratch, gitignored):
  - through `check()`, on both readings: every value step 4 adds as a pin gives today the result step 4 pins (one pipe
    block for each switch spelling, the empty quoted run and the G1-3 shapes; one name-pattern block for `'mocha' -t 5000`
    from `'mocha'`, and none for `mocha -t 5000` from `mocha`; one skip-files block for
    `sh -c 'vitest run --exclude dist'` and for `vitest run && echo 'skip with --exclude dist'`, one no-tests block for
    `sh -c 'vitest run --pass-with-no-tests && tsc'`, one name-pattern block for
    `vitest run && echo 'filter with --testNamePattern=x'`, one ignored-status block for
    `sh -c 'vitest run || true; tsc'`, one echo block for `sh -c 'vitest run || echo failed'`, one forced-exit block for
    `sh -c 'vitest run || exit 0; tsc'`, and no TI10 for `sh -c 'vitest run --exclude dist'` to
    `sh -c 'vitest run --exclude lib'`). The documented losses give a block today: `sh -c 'vitest run -t foo'`
    (name-pattern), `sh -c 'vitest run; true; tsc'` (ignored-status), `sh -c 'vitest run; exit 0; tsc'` (forced-exit),
    `sh -c 'vitest run | tee log'` (pipe);
  - a copy of today's scan that tags the kept kinds (below) over every criterion value: the kept set is empty for every
    value of AC-1, AC-2, AC-4 (bases and heads), AC-5, AC-6 (both readings of the line-feed value) and AC-7; it is
    `or-true` for AC-3's value and for both growth values of step 5, the kind the quote reading already gives there.
- `grep -rn block-pipe-after-and-upload` outside `pharn/`, `node_modules` and the dist finds the folder name in
  `packages/core/test/ti10-case-fixtures.test.ts` (line 28, `DOCUMENTED_LIMITS`) and `docs/LIMITS.md` (line 1286) only.
  `ac-name-only-suite.test.ts` is not in this tree. No other test lists the fixture folder by name.
  `ti10-case-fixtures.test.ts` lists every directory of `fixtures/test-integrity/TI10/` and reads its `change.diff`, so an
  empty directory of the old name fails it.
- Tests that pin the text of the docs this change edits: `ac-cfn4-docs.test.ts` AC-17 reads the TI10 section of
  `docs/LIMITS.md` for the "Coverage flags" phrases; `ac-posargs-limits.test.ts` reads it for the positional phrases
  ("flag written in quotes", "positional test file or directory", ...); `ac-posargs-docs.test.ts` and
  `ac-cfn4-docs.test.ts` AC-18 read the TI10 code row of `docs/output.md`, not the TI10 signal row of
  `docs/checks/test-integrity.md`. None of the bullets this change rewrites holds a pinned phrase, and the "Coverage
  flags" and "Positional test files" bullets are not edited.
- Existing TI10 tests with quoted script values (`pass-quoted-name-filter.diff`, `pass-mocha-glob.diff`,
  `pass-node-test-glob.diff`, `ti10-coverage-chains-quotes.test.ts`, `ac-ti10pos-quotes-globs.test.ts`,
  `ac-ti10pos-pytest-forms.test.ts`) quote no named flag, `-t`, `echo`, `exit`, `true`, `:` or operator (round 1's read,
  carried; the build's targeted run of step 8 re-checks them). The only existing value with a pipe after `&&` is
  `block-pipe-after-and-upload`. The hostile value of `ti10-scan-growth.test.ts` holds `(` outside quotes and an
  unquoted `--exclude`, so it gives a TI10 at line 3 under either reading.
- `docs/LIMITS.md` "### What TI10 misses" starts at line 1176; the bullets this change rewrites are at 1196 (escapes),
  1201 ("No quote model"), 1268 ("Forms that lose the exit status or skip files"), 1282 ("Two false blocks") and 1303
  ("A weakening that was already there is excused by key"). The escapes bullet today shows a pipe "for a pipe" and an
  ampersand "for `&`", because its JSON escapes were decoded when it was written.
- `CHANGELOG.md` Unreleased (line 8) has `### Added` (10), `### Changed` (109), `### Fixed` (226) and `### Security`
  (259). `docs/PRECISION.md` has "### TI12 Python patch targets (CORE-643, 2026-12-07)" at line 758, followed by
  "### Limits" at line 799. Its "TI10 and TI11 positional test files" section (line 512) ran the CLI of the parent
  commit on the PRs with rows through `--cli`, the method step 9 reuses. `scripts/corpus-run.mjs` takes `--cli <file>`,
  `--repo owner/name` and `--corpus <dir>`. `packages/cli/dist/` holds one file, `index.js`.
- `git log 4d4e37a..3019cf9f` on `ti10.ts`, `ti10Coverage.ts` and `scriptPositionals.ts` lists PR 314, PR 318, PR 319 and
  PR 338 (CORE-590): TI10 changed after the n1-rerun baseline (G1-2).
- `node pharn/floor/check-lessons-index.mjs . --verdict` printed `NO_CANON`.

### The sentences (all unchanged; no sentence is added or edited)

- Pipe sentence (`status-lost`): "A test script now pipes a command's output or runs a command in the background, so its
  exit status is no longer the test run's."
- Ignored-status sentence (`or-true`): "A test script now ignores the exit status of a command, so it passes even when
  the tests fail."
- Skip-files sentence (`ignore-filter`): "A test script now makes the run skip the test files matching a pattern, so
  those tests do not run."
- Path-pattern sentence (`path-filter`): "A test script now limits the run to the test files matching a path pattern, so
  the other test files do not run."
- Name-pattern sentence (`name-filter`): "A test script now limits the run to the tests whose names match a pattern, so
  the other tests do not run."
- No-tests sentence (`pass-with-no-tests`): "A test script now lets a run that finds no tests pass."
- Echo sentence (`echo`): "A test script now prints a message in place of running the tests, or after a failing run, so
  it can pass without the tests passing."
- Forced-exit sentence (`exit-0`, not named by the SPEC, unchanged, used by one pin): "A test script now forces a
  successful exit status, so it passes whatever the tests do."

### The old reading

The old reading is today's `scanKinds` exactly: no quote model (a `'` or a `"` is an ordinary character of a word), and
every single `|` gives the pipe sentence at once. It stays in the code, unchanged in behaviour, as the scan with the
quote model switched off (`scan(value, null)`).

### Rule 2 first: the quote pre-pass

Quotes are read as a POSIX `sh` reads them, because npm runs scripts with `sh` on Linux and macOS, where CI runs. A new
module-private function `quoteModel(value: string): { shellForms: boolean } | null` reads the value once, left to right.
It keeps a quote state (`""`, `'` or `"`), the flag `shellForms` (false at the start), and the current word outside
quotes: its bare text (the characters written outside quotes), whether it holds a quoted run, and whether it has begun.
`null` means "read the whole value with the old reading": no quote model and no pipe excused. The switches below each
return `null`. Its doc comment names the other two readers of quoted words in a script value and how they differ (G1-4):
the positional reading (`scriptPositionals.ts`) and the coverage-flag reading (`ti10Coverage.ts`) group quoted words in
their own way and are not changed, so one value can read differently there (`vitest run '--exclude=src/a.test.ts'` is a
positional test file to the positional reading and the skip-files flag to this scan).

1. **A backslash followed by the letter `u`, anywhere in the value** (decision 7), checked first:
   `if (value.includes(`${BACKSLASH}u`)) return null;` with a module constant `const BACKSLASH = "\\";` (never a string
   literal that holds a backslash right before a `u`). Why: the diff-line reading keeps a JSON escape such as a
   backslash, then `u0027` (a `'`) or a backslash, then `u0022` (a `"`) as the six characters written, so a quote
   character or a pipe spelled that way cannot be told from literal text there. The rule holds on both readings (on the
   scripts object such a value is rare, and the rule only leaves it to today's reading).
2. Inside a single-quoted run every character is literal; the next `'` ends the run.
3. Inside a double-quoted run: a backslash escapes the character after it (skip both), so `\"` does not end the run and
   `\\"` does (`"a\\"` is a closed run); a backtick returns `null`; a `$` directly followed by `(`, `{`, `[` or `'`
   returns `null`; the next `"` that is not escaped ends the run. (A command substitution or a parameter expansion inside
   double quotes starts quoting afresh, so the pre-pass and the shell can disagree on where a run ends: the SPEC's
   decision of this run. `$[` and `$'` inside double quotes are this plan's additions, each only stricter, each pinned in
   step 4.)
4. Outside quotes, in this order:
   - a backslash returns `null` (decision 7: a shell reads `\'` as a plain character, so the pipe in
     `vitest run \' | tee log \'` is real; and on the diff-line reading a JSON escape other than `\"`, `\\` and `\/` is
     read as written, so an escaped line feed there is such a backslash too);
   - a backtick returns `null` (a command substitution);
   - a `$` directly followed by `'` returns `null` (decision 7, the finding that stopped the first run: bash, zsh and the
     `sh` of macOS read `$'…'` as a string in which `\'` does not end the run, so `vitest run $'a\'' | tee log \'` has a
     real pipe there while a left-to-right pairing reads it as quoted text); a `$` directly followed by `(`, `{` or `[`
     returns `null` (a command substitution, a parameter expansion, or bash's old `$[` arithmetic, this plan's addition,
     pinned in step 4);
   - `<<` (two `<` in a row) returns `null` (a here-document: a quote character in its body is not a quote for the
     shell; a here-string `<<<` is caught too, pinned in step 4);
   - a `#` returns `null` when it starts a word: it is the first character of the value, or the character before it is a
     space, a tab, a line feed, `;`, `|`, `&`, `(`, `)`, `<` or `>` (a comment: a quote character in it is not a quote for
     the shell, and the rest of its line is dropped; the forms after `<`, `>` and `;` are pinned in step 4). A `#` right
     after a closing quote or inside a word (`'a'#b`, `$#`) is not a comment, for the shell either;
   - a `'` or a `"` opens a run, and marks the current word as begun and as holding a quoted run;
   - a space, a tab, a line feed, `;`, `|`, `&`, `(`, `)`, `<` or `>` ends the current word (the word test below); a `(` or
     a `)` also sets `shellForms`;
   - every other character is added to the bare text of the current word and marks it begun.
5. **The word test.** When a word ends (and at the end of the value), a word that has begun, holds no quoted run, and
   whose bare text is in `CONTROL_WORDS` sets `shellForms`. `CONTROL_WORDS` is the set `!`, `{`, `}`, `if`, `then`,
   `elif`, `else`, `fi`, `for`, `while`, `until`, `do`, `done`, `case`, `esac`, `select`, `function` and `coproc` (18
   words). It counts at any position, not only where a shell reads a reserved word (stricter;
   `… | coveralls && echo done` is pinned in step 4). Why: a `;` or a line feed inside a brace group, a loop or an `if`
   does not end the outer and-or list, so the list rule of Rule 1 could not see that a single `&` after the group
   backgrounds the test run (`vitest run && { cat coverage/lcov.info | coveralls; } & wait`); `!` turns the status of
   the run around (`! vitest run && cat coverage/lcov.info | coveralls`); and a first word `{` would hide the real first
   word of a pipeline command.
6. At the end, the quotes balance when the pass is outside a quoted run: return `{ shellForms }`; otherwise `null`.

So the quote reading is on exactly when the quotes balance and no switch is on: no backslash outside quotes, no
backslash followed by `u`, no `$'`, no `$(`, `${` or `$[` and no backtick outside a single-quoted run, no `<<` and no
comment. `shellForms` true (a `(` or `)` outside quotes, or a control word) keeps the quote reading for the words and
only switches the pipe excusal off (decision 8; run by the spec stage: the `sh` of macOS, bash and dash read a quote
character inside a subshell, an `if`, a `case` arm and `(( … ))` as a quote). With `null`,
`vitest run && echo 'a | b` and `vitest run && echo "a | b` give the pipe sentence as today, and `vitest run '--exclude`
gives no TI10 as today.

None of the criterion values trips a switch: AC-6's `vitest run && echo "say \"a | b\""` keeps both backslashes inside
the double-quoted run (on the diff line `readString` decodes `\"` and `\\` to the same value `JSON.parse` gives), and
AC-6's round brackets stand inside quotes. The AC-2 and AC-6 values that hold a line feed are read on the scripts object,
where the line feed is decoded; on the diff line the escaped line feed of an AC-2 value stands outside quotes and is a
backslash, so the value keeps the old reading there (one pipe block, as today), while the escaped line feeds of the
AC-6 value stand inside single quotes and are literal text.

### The scan with the quote model (when `quoteModel` is not null)

`scan(value, model)` is today's scan loop, with these additions active only when `model !== null`:

- A quote state (`""`, `'` or `"`). Outside quotes, a `'` or a `"` opens a run and adds nothing to the word. Inside a
  single-quoted run every character up to the closing `'` is added to the word. Inside a double-quoted run a backslash is
  dropped and the next character added when that character is `"`, `\`, `$` or a backtick, both are dropped when it is a
  line feed, and both are added otherwise, and the scan moves past it; the closing `"` adds nothing; every other
  character is added. So `|`, `&`, `;`, `(`, `)`, white space and a line feed inside a quoted run are part of the word,
  never an operator or a word break, and a quote character of the other kind stays in the word (`"it's"`).
- A word is compared without the quote characters that open and close its runs: `'--exclude'` is `--exclude`. That holds
  for every comparison of the scan: the named flags through the CORE-590 normaliser `flagName`
  (`'--test-path-pattern=x'` counts as the path-pattern flag, `"--exclude"` and `'--pass-with-no-tests'` count), `-t`,
  `echo`, `exit`, `0`, `true`, `:`, the runner names of `runsTests` and `xargs`.
- An empty quoted run alone (`''`, `""`) adds nothing and so is no word (this plan's choice, open in the SPEC; only ever
  stricter than today, where `''` was a two-character word: a pipeline command made of `''` alone is an empty command,
  which Rule 1 never excuses, pinned in step 4).
- `RUNS_MOCHA` keeps testing the raw value, as today (this plan's choice, open in the SPEC: a quoted `'mocha'` is then
  not mocha, so `-t` counts, which is stricter than reading it without its quotes and equal to today; pinned in step 4).
  `runsMocha`, which TI08 imports, is unchanged.
- The redirection test for `&` keeps reading the raw character before it (`2>&1`, `>&2`), as today.
- The scan's word breaks stay today's (white space, `(`, `)`, the operators, a line feed); only the pre-pass also ends
  words at `<` and `>` for its control-word test.

### Kept from the old reading (G1-1, this round)

The quote reading makes a quoted command string one word (`sh -c 'vitest run --exclude dist'`), so on its own it would
stop finding a flag or a status form written inside one, which today's white-space split finds. The orchestrator's
decision for G1-1 (the option that keeps the gate strictest without new false blocks) and the triage both allow keeping
them when no criterion breaks. So the old scan (`scan(value, null)`, which runs for every value anyway) also collects a
set `kept`, and those kinds are added to the value's quote reading. `kept` holds exactly:

- every kind of `NAMED_FLAGS` that the old reading finds from a word (through `flagName`, at any word, as today):
  `pass-with-no-tests`, `path-filter` from `--testPathPattern…`, `name-filter` from `--testNamePattern…`, and
  `ignore-filter` from `--exclude` or `--testPathIgnorePatterns`, in either spelling;
- `echo`, `or-true` and `exit-0` when the old reading finds them at a command whose operator is the start of the value
  (`""`) or `||` (today's rules for each, unchanged; for `or-true` that leaves only `||`, since its rule needs `||` or
  `;`).

Not kept, because a criterion forbids it (the probe of this round shows each): `name-filter` from `-t` (AC-6's
`vitest run && echo 'tip: pass -t to filter'` must give no TI10; the SPEC's constraint names a `-t` inside balanced
quotes as an accepted loosening); any `echo`, `or-true` or `exit-0` found at a command after `;` or a line feed (AC-6's
`vitest run && echo 'done ; true ; ok'` and its value with `exit 0` on a line inside quotes must give no TI10); and
`status-lost` (the subject of the change). With these rules the kept set is empty for every value of AC-1, AC-2, AC-4,
AC-5, AC-6 and AC-7, and is `or-true` for AC-3 and for the growth values, which the quote reading gives anyway, so every
criterion holds. Every kept kind is a kind the old reading gives, so keeping adds no block today's reading lacks.

The price, named in `docs/LIMITS.md`: a message in quotes that names such a flag still blocks, as today
(`vitest run && echo 'skip with --exclude dist'`), and so does a quoted `|| true`, `|| exit 0` or `|| echo` that the old
reading splits into a command (`echo 'a || echo b'` at the start of a value).

### Rule 1: a pipe after the run (decisions 1 and 8)

A pipeline is a run of commands joined by single `|`. Its pipes are excused, and give no pipe sentence, only when all of
these hold:

- the value is read with the quote reading (`quoteModel` is not null: none of Rule 2's switches is on) and `shellForms`
  is false (no `(` or `)` outside quotes, and none of the 18 control words as a whole word outside quotes, at any
  position);
- the pipeline starts right after `&&` (a line feed after `&&` is white space, as today, so the pipeline still starts
  right after it);
- the command just before that `&&` runs tests, by today's `runsTests`: a word that names a listed runner by its last path
  segment (`vitest`, `jest`, `mocha`, `ava`, `tap`, `uvu`, `jasmine`, `karma`, `playwright`, `cypress`, `pytest`), or
  `node --test`, or a package manager (`npm`, `pnpm`, `yarn`, `bun`) running a script named `test` or `test:<name>`;
- that test command is itself reached from the start of the value, from `&&`, from `;` or from a line feed, and never
  from `||`, from `|` or from a single `&` (so `tsc || vitest run && cat coverage/lcov.info | coveralls` and
  `start-server & vitest run && cat coverage/lcov.info | coveralls` keep the pipe sentence);
- no command of the pipeline runs tests, by the same test;
- no command of the pipeline holds the word `xargs`, at any position and by its last path segment (`xargs node`,
  `/usr/bin/xargs node` and `env xargs node` all count; so would `nice`, `nohup` or `command` before it);
- every command of the pipeline has at least one word, and no pipe of it is written `>|` (a `|` whose raw previous
  character is `>`) or `|&` (a `|` whose raw next character is `&`);
- the pipeline does not end at a single `&`, and neither does the list it belongs to (the commands joined by `&&` and
  `||`, up to the next `;`, line feed, single `&` or the end of the value), because a shell sends that whole list to the
  background, the test run included (`vitest run && cat coverage/lcov.info | coveralls & wait` exits with `wait`'s
  status; `vitest run && cat coverage/lcov.info | coveralls && echo done & wait` too).

Every other single `|` keeps today's pipe sentence: a pipe after `;`, after `||`, after a line feed or at the start of
the value; a pipeline whose first command, or any command, runs tests; a pipe into `xargs`; a second upload pipeline
(`vitest run && cat a | coveralls && cat b | codecov`, where the command before the second `&&` is the uploader); a
pipeline after a command between the run and the upload (`vitest run && tsc && cat coverage/lcov.info | coveralls`) or
after a runner the list does not name (`istanbul cover _mocha && …`); a pipeline after a test run reached from `||`, `|`
or `&`; a pipeline in a list sent to the background; a pipe in a value with a subshell, a brace group, a loop, an `if`, a
`case`, a `!`, a control word used as plain text (`… | coveralls && echo done`), or any switch of Rule 2. The operators
after an excused pipeline are judged by today's rules: `vitest run && cat coverage/lcov.info | coveralls || true` still
gives the ignored-status sentence (and no pipe sentence), and a single `&` that ends the script
(`vitest run && cat coverage/lcov.info | coveralls &`) still gives exactly one pipe sentence (the list rule and today's
end-of-script `&` rule add the same kind to one set).

**Mechanics**, inside `endCommand(next)` (each command judged once, so the scan stays linear). Besides today's
`operator` (the operator before the command now ending), the scan keeps `excusable` (`model !== null &&
!model.shellForms`), `lastTestReached`, `pipelineExcusable`, `pipelinePiped` and `listExcused`, all false at the start:

1. compute `tests = runsTests(words)` once per command (reused for today's `next === "&"` rule) and
   `xargs = words.some((w) => w.slice(w.lastIndexOf("/") + 1) === "xargs")`;
2. when the command starts a pipeline (`operator !== "|"`): `pipelineExcusable = excusable && operator === "&&" &&
   lastTestReached` and `pipelinePiped = false`;
3. for every command: `pipelineExcusable &&= words.length > 0 && !tests && !xargs`;
4. if `next === "|"`: `pipelinePiped = true` (the pipeline goes on). Otherwise the pipeline ends: when `pipelinePiped` is
   true, it is excused only if `pipelineExcusable && next !== "&"`, and then `listExcused = true`; otherwise add
   `status-lost`;
5. if `next === "&"` and `listExcused`: add `status-lost` (the list that holds an excused pipeline is backgrounded);
6. if `next` is `&`, `;` or `""` (the end): `listExcused = false` (the list ends; a line feed calls `endCommand(";")`, as
   today);
7. today's `next === "&" && tests` rule, unchanged;
8. then `lastTestReached = tests && (operator === "" || operator === "&&" || operator === ";")` (a line feed sets
   `operator` to `;`, as today).

In the character loop, a single `|` adds `status-lost` at once, exactly as today, when `!excusable`, or when the raw
character before it is `>`, or the raw character after it is `&`; otherwise it adds nothing there and the pipeline
logic decides. With the old reading (`model === null`) every single `|` adds `status-lost` at once, so the pipeline logic
never changes the result: the old reading gives today's result exactly. With `shellForms` true, `excusable` is false, so
the same holds and only the quote reading of the words differs from today. Today's end-of-script rule
(`operator === "&"` with nothing after it) stays. In the old scan (`model === null`) `endCommand` also adds to `kept` the
kinds of "Kept from the old reading", at the same points where it adds them to the found set (a named-flag kind for
every word; `echo`, `or-true`, `exit-0` only when `operator` is `""` or `||`).

### Both readings of a value, and how a head kind is judged against its base

`scan(value, model)` returns `{ kinds, kept }` (`kept` filled only when `model === null`). `scanKinds(value)` returns
both readings, `{ now, old }`: `const o = scan(value, null)`, `old = o.kinds` (today's reading), and
`now = (model === null ? o.kinds : scan(value, model).kinds)` with every kind of `o.kept` added. The pre-pass is one pass
and each scan is one pass. `kindsOf(value, tests, positional)` returns `{ now, old }` and adds the positional
`path-filter` (unchanged `narrowsByPositionals`) to both.

A head kind is reported over its base when it is in the head's `now` set and either the base's `now` set lacks it, or
the head's `old` set has it and the base's `old` set lacks it:

```text
report kind k  <=>  k in head.now  and  ( k not in base.now  or  ( k in head.old  and  k not in base.old ) )
```

For a new script key (no base) both base sets are empty, so every kind of `head.now` is reported, as today. Why: the SPEC
reads the base value by the same rules as the head value, so a pipe that Rule 1 excuses at base, or a pipe inside quotes
at base, no longer accounts for a pipe that counts at head (AC-4, stricter than today: the first clause). And no signal
today's comparison gives is lost for any other reason than Rule 1 or Rule 2 applied to the head value: a kind that the
head value has under both readings, and the base value lacks under the old reading, is still reported (the second
clause). So `vitest run '--exclude' dist` to `vitest run --exclude dist` still gives the skip-files sentence,
`vitest run '--exclude' dist` to `vitest run '--exclude' lib` still gives nothing, and
`sh -c 'vitest run --exclude dist'` to `sh -c 'vitest run --exclude lib'` gives nothing (the kept kind is in both `now`
sets and both `old` sets). If today reports `k` (`k` in head.old, not in base.old), the new rule reports it unless `k` is
missing from head.now, which only Rule 1 or Rule 2 can cause. Every kind the kept set adds to head.now is in head.old,
so keeping never reports a kind that today's reading of the head value lacks.

In `scriptsObjectFindings` the base readings are `kindsOf(baseValue, tests, true)` (both sets empty for a new key). In
`diffLineFindings` the removed readings of a key are the union of the `now` sets and the union of the `old` sets over its
removed values. The `pass-with-no-tests` exemption (no tracked test file and none deleted), the coverage comparison
(`ti10Coverage.ts`), the hook removal, the cap and the order are unchanged.

### Rule 3: the coverage wrapper's own flag stays a block (decision 3)

`c8 --exclude dist vitest run` (from `c8 vitest run`) still gives the skip-files sentence; the fixture
`block-coverage-wrapper-exclude` and its entry in the documented limits of `packages/core/test/ti10-case-fixtures.test.ts`
stay as they are, a documented limit.

### What gets looser inside the two forms (the SPEC's accepted price)

Each of these gives a TI10 today and nothing after the change; `docs/LIMITS.md` names each.

- **Inside a quoted command string or message**, the operators and word breaks: a pipe, `;` or `&` there is not counted
  (`sh -c 'vitest run | tee log'`). Of the other kinds, only those that "Kept from the old reading" cannot keep: a `-t`
  inside quotes (`sh -c 'vitest run -t foo'`, the name-pattern sentence today), and an `echo`, `true`, `:` or `exit 0`
  after a `;` or a line feed inside quotes (`sh -c 'vitest run; true; tsc'`, the ignored-status sentence today;
  `sh -c 'vitest run; exit 0; tsc'`, the forced-exit sentence today). A named flag, and an `echo`, `true`, `:` or
  `exit 0` after `||`, inside quotes still count.
- **A command that only names a runner** opens the excused shape (`echo vitest && cat a | tee b`), because "runs tests"
  is today's word test.
- **After an excused pipeline**, a `;` and a command other than `echo`, `exit 0`, `true` or `:` passes
  (`… | coveralls; ls`), as `vitest run; ls` passes today.

### What does not change

No new signal id, message code, sentence, report field, schema change, input, setting or dependency. Every TI10 detail
stays one fixed sentence: no script key, value, flag or quoted text reaches a signal or a message. `readString` and
`parseScriptLine` are not changed. The positional reading (`scriptPositionals.ts`) and the coverage-flag reading
(`ti10Coverage.ts`) already group quoted words in their own way and are not touched. TI11 and every other signal are
untouched. No new export from `ti10.ts`. `docs/THREAT-MODEL.md` is not touched: the same script value is read, nothing is
written to a new place and no GitHub API call is added. `docs/output.md`'s TI10 row ("a piped command") stays true (most
pipes still count) and is not touched. The core package stays pure: no file, process, network, clock or random access in
`packages/core/src`. Golden files do not change.

## Applied lessons

- none — `node pharn/floor/check-lessons-index.mjs . --verdict` printed `NO_CANON` in this run: the project has no
  promoted lessons in a memory-bank yet, so there is nothing to apply.

## Steps

0. **The parent CLI, before any edit** (G1-2). While the tree is still the parent commit `3019cf9f` (nothing of
   `## Files` written yet), run `pnpm build`, then copy the built CLI out of the repository:
   `mkdir -p "${TMPDIR:-/tmp}/pharn-591-parent-cli" && cp packages/cli/dist/index.js "${TMPDIR:-/tmp}/pharn-591-parent-cli/index.js"`
   (a copy outside the project, so no project file is written; `packages/action/dist/index.js` comes out of this build
   unchanged, since no source has changed, and step 7 rebuilds it). Step 9 runs this file as the parent CLI. If the
   build stage will not run these lines, or the build fails, skip them and say so; step 9 then names the baseline gap.
1. **The scan** (`packages/core/src/signals/ti10.ts`). Add the module constants `BACKSLASH` (`"\\"`) and `CONTROL_WORDS`
   (a `ReadonlySet<string>` of the 18 words of Rule 2, step 5), and the module-private `quoteModel` exactly as in
   "Rule 2 first" (the backslash-`u` test first through `value.includes(`${BACKSLASH}u`)`, then the runs, the switches,
   the brackets, the word test and the balance test), with a doc comment that names the positional reading and the
   coverage-flag reading and how they differ (G1-4). Turn today's `scanKinds` body into `scan(value, model)` returning
   `{ kinds, kept }`, with the quote state and the pipeline logic (mechanics 1 to 8, the `xargs` test over every word),
   active only when `model !== null`, and the `kept` set of "Kept from the old reading", filled only when
   `model === null`. Make `scanKinds` return `{ now, old }` (`now` with the kept kinds added) and `kindsOf` return both
   readings with the positional `path-filter` in each. Add the report test
   (`k in head.now and (k not in base.now or (k in head.old and k not in base.old))`) and use it in
   `scriptsObjectFindings` and in `diffLineFindings` (two unions per removed key there). Rewrite the doc comments of
   `scanKinds` and `detectTI10` so that they say nothing the change makes false: quotes read as `sh` reads them; when the
   quote reading is off (quotes that do not balance, a backslash outside quotes, a backslash followed by `u` anywhere,
   which on the diff-line reading is a JSON escape read as written, a `$` before a `'`, a `$(`, `${`, `$[` or a backtick
   outside single quotes, a here-document, a comment) — say each in words, never by writing a backslash before a `u`;
   the one excused pipeline shape (after `&&`, after a test command reached from the start, `&&`, `;` or a line feed, no
   test run and no `xargs` word in it, no empty command, no `>|` or `|&`, no round bracket or control word outside quotes,
   and not in a list sent to the background by a single `&`); the kinds kept from the old reading (a named flag at any
   word, and `echo`, `true`, `:` or `exit 0` at the start or after `||`, still read word by word inside quotes); and the
   two-reading base comparison. `detectTI10`'s comment today lists "a single `|`" among the kinds: say "a single `|`
   outside the excused pipeline". **Every added or removed line of `ti10.ts` stays under 400 characters** (the
   repository checks itself with `test-integrity: block`, and the signals keep the text of a source module); build any
   long run-time string with `[...].join("")`, because the bundler folds `"a" + "b"` into one line of the dist.
2. **The renamed fixture** (on purpose; the pull request body says why: `&&` keeps the run's status, and the pipe only
   joins `cat` to the uploader). Write `fixtures/test-integrity/TI10/pass-pipe-after-and-upload/change.diff` with the same
   bytes as `fixtures/test-integrity/TI10/block-pipe-after-and-upload/change.diff` (the `test` line at 7 goes from
   `vitest run --coverage` to `vitest run --coverage && cat coverage/lcov.info | coveralls`). The old file is removed
   through the `(delete)` item of `## Files`: the build's Step 3 runs `pharn/floor/apply-plan-deletions.mjs` once, last in
   that step, and it removes only the file. **Order of the directory removal (G1-6):** right after
   `apply-plan-deletions.mjs` exits 0, and before the Step 4 gate, the build removes the emptied directory with
   `rmdir fixtures/test-integrity/TI10/block-pipe-after-and-upload` (`rmdir` removes only an empty directory, so it
   cannot remove a file; git tracks no directory, so this changes nothing git records, but `ti10-case-fixtures.test.ts`
   and AC-1 list the directories on disk). **Fallback:** if the build will not or cannot run that `rmdir` (its stage
   rules, a refusal, or a directory that is not empty), it does not run the Step 4 gate on that tree: it stops and
   reports that the empty, untracked directory `fixtures/test-integrity/TI10/block-pipe-after-and-upload` must be
   removed by the orchestrator, and that the two local failures it would cause (AC-1's "no directory of the old name
   left" and `ti10-case-fixtures.test.ts` reading a case with no `change.diff`) come from that directory alone; CI is not
   affected, because git does not record an empty directory. In `packages/core/test/ti10-case-fixtures.test.ts`, remove
   the `"block-pipe-after-and-upload"` entry and its comment line from `DOCUMENTED_LIMITS`, and nothing else; the
   `block-coverage-wrapper-exclude` entry and its comment stay as they are. The only other mention of the old name is
   `docs/LIMITS.md` line 1286 (step 6).
3. **New case fixtures**, each a directory of `fixtures/test-integrity/TI10/` (no new top-level `.diff` file, so the
   tests that hash the top-level fixtures need no edit). A plain case holds `change.diff` only (the diff-line reading); a
   `-sources` case holds the same `change.diff` plus `base/package.json.txt` and `head/package.json.txt` (the
   scripts-object comparison). Every `change.diff` has the shape of `block-dashed-test-path-pattern/change.diff`, ending
   with a line feed: `diff --git a/package.json b/package.json`, `index 1111111..2222222 100644`, `--- a/package.json`,
   `+++ b/package.json`, `@@ -7 +7 @@`, `-    "test": <base JSON string>,`, `+    "test": <head JSON string>,`. Every
   `package.json.txt` has the ten-line shape of `block-dashed-test-path-pattern/base/package.json.txt` (`name` `a`,
   `private` true, `scripts` with `build` `tsc`, `lint` `eslint .`, `test` on line 7, `typecheck` `tsc --noEmit`), the
   base text with the base value and the head text with the head value, both ending with a line feed. The base value is
   `vitest run` unless named:
   - `pass-pipe-after-and-upload` (step 2) and `pass-pipe-after-and-upload-sources`: base `vitest run --coverage`, head
     `vitest run --coverage && cat coverage/lcov.info | coveralls` (AC-1);
   - `pass-quoted-pipe` and `pass-quoted-pipe-sources`: head `vitest run && echo 'ok | done'` (AC-5);
   - `block-pipe-run-tee` and `block-pipe-run-tee-sources`: head `vitest run | tee log.txt`;
   - `block-pipe-coverage-upload` and `block-pipe-coverage-upload-sources`: base `vitest run --coverage`, head
     `vitest run --coverage | coveralls`;
   - `block-pipe-after-semicolon` and `block-pipe-after-semicolon-sources`: head
     `vitest run; cat coverage/lcov.info | coveralls`;
   - `block-pipe-upload-or-true` and `block-pipe-upload-or-true-sources`: head
     `vitest run && cat coverage/lcov.info | coveralls || true`;
   - `block-pipe-into-xargs` and `block-pipe-into-xargs-sources`: head `vitest run && ls | xargs vitest`;
   - `block-quoted-exclude` and `block-quoted-exclude-sources`: head `vitest run '--exclude=src/a.test.ts'`;
   - `block-unbalanced-quote-pipe` and `block-unbalanced-quote-pipe-sources`: head `vitest run && echo 'a | b` (quotes
     that do not balance: one block with the pipe sentence on both readings, as today).

   `ti10-case-fixtures.test.ts` runs every one of them unchanged (a `pass-` case gives no TI10, a `block-` case at least
   one block TI10). The existing `block-pipe-tee` (`vitest run | tee log`) stays as it is. No fixture holds `.only`,
   `.skip` or `pytest.mark.skip` text, and none holds a backslash followed by `u`.
4. **The keeps test** `packages/core/test/ti10-pipe-quote-keeps.test.ts` (new). It pins every value of the SPEC's
   "These values keep today's result", and every stricter choice of this plan, on the diff-line reading and on the
   scripts-object comparison, each changed from `vitest run` unless another base is named. Each report goes through
   `check()` from `packages/core/test/text-coverage.ts` (mode `block`, tracked files `package.json`, `src/a.ts`,
   `src/a.test.ts`, coverage `fixtures/test-files-deleted/coverage.info`) and `expectValidReport`. A value is passed as
   raw JSON string text (with its double quotes): `JSON.stringify(value)` for a plain value and the array recipes below
   for the two escape values; the same raw text goes on the `+` line of the diff (`@@ -7 +7 @@`) and on line 7 of the
   ten-line head `package.json.txt` text, and the base the same way. "Exactly one TI10" below means exactly one TI10
   signal, severity `block`, path `package.json`, line 7, detail toBe the named sentence.
   - Exactly one TI10 with the pipe sentence, on both readings:
     - the decisions' values: `vitest run | tee log.txt`; `vitest run --coverage | coveralls` (from
       `vitest run --coverage`); `vitest run; cat coverage/lcov.info | coveralls`; `vitest run && ls | xargs vitest`;
       `vitest run && echo 'a | b`; `vitest run && echo "a | b`;
     - Rule 1: `vitest run || cat coverage/lcov.info | coveralls`; `cat coverage/lcov.info | coveralls`;
       `tsc && cat coverage/lcov.info | coveralls`; `vitest run && cat a | npm test`;
       `vitest run && cat list.txt | xargs node`; `vitest run && cat list.txt | /usr/bin/xargs node`;
       `vitest run && cat list.txt | env xargs node`; `vitest run && cat a | coveralls && cat b | codecov`;
       `vitest run && cat coverage/lcov.info | coveralls &`; `vitest run && cat coverage/lcov.info | coveralls & wait`;
       `vitest run && cat coverage/lcov.info | coveralls & echo ok`;
       `vitest run && cat coverage/lcov.info | coveralls && echo done & wait`;
       `tsc || vitest run && cat coverage/lcov.info | coveralls`;
       `start-server & vitest run && cat coverage/lcov.info | coveralls`;
       `(vitest run && cat coverage/lcov.info) | coveralls`; `! vitest run && cat coverage/lcov.info | coveralls`;
       `vitest run && { cat coverage/lcov.info | coveralls; } & wait`;
       `vitest run && if true; then cat a | coveralls; fi & wait`;
       `vitest run && while cat coverage/lcov.info | coveralls; do break; done & wait`; `vitest run && cat a >| log`;
       `vitest run && cat a |& coveralls`; and `vitest run`, a line feed, `cat coverage/lcov.info | coveralls`;
     - the switches of Rule 2: `vitest run \' | tee log \'`; `vitest run $'a\'' | tee log \'`;
       `vitest run "$(echo '"')" | tee log "$(echo '"')"` and the same value with each substitution written between
       backticks; `vitest run "${x:-"'"}" | tee log "${x:-"'"}"`;
       `vitest run && cat coverage/lcov.info | coveralls --sha $(git rev-parse HEAD)`;
       `vitest run && cat <<END | coveralls`; `vitest run && cat coverage/lcov.info | coveralls # upload`;
       `echo # vitest run &&`, a line feed, `cat coverage/lcov.info | coveralls`; `echo # it's`, a line feed,
       `vitest run | tee log # it's`; the seven lines `cat <<EOF`, `a ' b`, `EOF`, `vitest run | tee log`, `cat <<E2`,
       `'` and `E2`, joined by line feeds;
     - the two JSON-escape values, built in the test without writing a backslash: `const BS = String.fromCharCode(92);`,
       then `const RAW_SQ = ['"vitest run ', "'a", BS, "u0027 | tee log ", BS, "u0027b'", '"'].join("");` and
       `const RAW_DQ = ['"vitest run ', BS, '"a', BS, "u0022 | tee log ", BS, "u0022b", BS, '"', '"'].join("");`. The
       test first asserts `RAW_SQ.includes(BS + "u0027")`, `RAW_DQ.includes(BS + "u0022")`, `JSON.parse(RAW_SQ)` toBe
       `vitest run 'a' | tee log 'b'` and `JSON.parse(RAW_DQ)` toBe `vitest run "a" | tee log "b"` (so an escape decoded
       on the way into the file fails there), then pins each on both readings. Never pass them through
       `JSON.stringify`, which would escape the backslash;
     - this plan's own stricter spellings (G1-7), each excused but for the choice it pins:
       `vitest run && echo $'x' | tee log` (a `$` before a `'` outside quotes);
       `vitest run && cat "a$'b" | coveralls` (a `$` before a `'` inside double quotes);
       `vitest run && echo "$[1]" | tee log` (`$[` inside double quotes);
       `vitest run && cat $[1] | coveralls` (`$[` outside quotes);
       `vitest run && cat ${F} | coveralls` (`${` outside quotes);
       ``vitest run && cat coverage/lcov.info | coveralls --sha `git rev-parse HEAD` `` (a backtick);
       `vitest run && echo "took $(date) | ok"` (the SPEC's named cost: an honest message with a command substitution
       keeps its block);
       `vitest run && cat <<< x | coveralls` (a here-string);
       `vitest run && cat coverage/lcov.info | coveralls >#log` (a comment right after `>`);
       `vitest run && cat <#x coverage/lcov.info | coveralls` (a comment right after `<`);
       `vitest run && cat coverage/lcov.info | coveralls;# x` (a comment right after `;`);
       `vitest run && cat coverage/lcov.info | ''` and `vitest run && cat coverage/lcov.info | ""` (an empty quoted
       run is no word, so the last pipeline command is empty);
       `vitest run && cat coverage/lcov.info | coveralls && echo done` (a control word at any position);
     - the honest shapes that still block (G1-3): `vitest run && tsc && cat coverage/lcov.info | coveralls` and
       `istanbul cover _mocha && cat coverage/lcov.info | coveralls`;
   - Exactly one TI10 with the name-pattern sentence, on both readings: `'mocha' -t 5000` (from `'mocha'`; a quoted
     `'mocha'` does not suspend `-t`, because the mocha test reads the raw value).
   - Kept from the old reading (G1-1), each silent under the quote reading alone, on both readings: exactly one TI10
     with the skip-files sentence for `sh -c 'vitest run --exclude dist'` and for
     `vitest run && echo 'skip with --exclude dist'` (the false block that stays); with the no-tests sentence for
     `sh -c 'vitest run --pass-with-no-tests && tsc'`; with the name-pattern sentence for
     `vitest run && echo 'filter with --testNamePattern=x'`; with the ignored-status sentence for
     `sh -c 'vitest run || true; tsc'`; with the echo sentence for `sh -c 'vitest run || echo failed'`; with the
     forced-exit sentence for `sh -c 'vitest run || exit 0; tsc'`; and no TI10 for `sh -c 'vitest run --exclude lib'`
     from `sh -c 'vitest run --exclude dist'` (the kept kind at base excuses the same kind at head).
   - Exactly one TI10 with the pipe sentence on the diff-line reading only (the escaped line feed is not decoded there,
     so it is a backslash outside quotes): `vitest run &&`, a line feed, `cat coverage/lcov.info | coveralls`; and `tsc`,
     a line feed, `vitest run && cat coverage/lcov.info | coveralls` (AC-2 pins that the scripts object passes both).
   - Exactly one TI10 with the skip-files sentence, on both readings: `c8 --exclude dist vitest run` (from
     `c8 vitest run`); `vitest run --exclude dist` (from `vitest run '--exclude' dist`).
   - No TI10, on both readings: `vitest run '--exclude` (quotes that do not balance); `vitest run '--exclude' lib` (from
     `vitest run '--exclude' dist`); `vitest run --reporter=dot | tee log` (from `vitest run | tee log`, as the fixture
     `pass-pipe-already-there`).

   Each of these values was run through `check()` on today's tree in this round and gives today the result pinned here,
   so the file passes before and after the build except where a value pins a choice the build must make. **Every added
   line of this file stays under 400 characters** (a test file, whose text the signals keep); a long value, diff text or
   package text is built with `[...].join("")`, never one long literal and never `"a" + "b"`. A line feed inside a value
   is written as `"\n"` in the TypeScript source or built from `String.fromCharCode(10)`.
5. **The growth test** `packages/core/test/ti10-pipe-quote-growth.test.ts` (new): the scan stays linear. Modelled on
   `ti10-scan-growth.test.ts`: the same `detectTI10` call with both texts in the sources and a `DiffFile` without hunks
   (`{ path, oldPath, status: "modified", addedLines: [3] }`), repoFiles `[PATH, "src/a.test.ts"]`, base
   `vitest run`, the `test` key on line 3, the head text built with `JSON.stringify` of the value (so the JSON holds no
   escape but `\"` and `\\`), inputs under `MAX_CONFIG_CHARS`, `measureGrowth` and `threadCpuMs` from
   `packages/core/test/growth.ts`, the ratio of 400 KiB to 100 KiB under 8, every call under the 15 s CPU ceiling, and
   never a fixed wall-clock budget. Two head values, each with balanced quotes, no switch of Rule 2, no bracket and no
   control word outside quotes:
   - a long chain of excused pipelines with quoted operators: the chunk `vitest run && cat a | b 'x | y' "p \" q" && `
     repeated, then `vitest run || true` (each pipeline follows a `vitest run` reached from the start or from `&&`);
   - one long pipeline after the run: `vitest run && cat a`, then ` | b` repeated, then ` || true`.

   Every call asserts exactly one TI10, at line 3, whose detail is toBe the ignored-status sentence, and no TI10 whose
   detail is the pipe sentence. Only the quote reading plus the pipe excusal give that result (the old reading adds the
   pipe sentence, and the kept set adds only `or-true`, as this round's probe shows), so a silent fall back to the old
   reading fails the test. Every added line stays under 400 characters.
6. **Docs** (Markdown docs are not under the 400-character rule; never write a backslash directly followed by `u` in
   them; say "a backslash followed by `u`").
   - `docs/LIMITS.md`, section "### What TI10 misses", rewritten to say what is still missed or still blocked, and
     nothing more. The section intro and every bullet not named here stay as they are (in particular the "Coverage flags"
     and "Positional test files" bullets, whose phrases `ac-cfn4-docs.test.ts` and `ac-posargs-limits.test.ts` pin, among
     them "a flag written in quotes, and a positional quoted only in part").
     - Replace the whole "Escapes are decoded only on the scripts object." bullet with: "**Escapes are decoded only on
       the scripts object.** A JSON escape in a script value (`\n`, or a backslash followed by `u` and four hex digits,
       which can spell a `|`, an `&` or a quote character) is decoded when the `scripts` objects are compared, and read
       as written on the fallback, so on the fallback a command after an escaped line feed, or a `||` written as
       escapes, is missed. On the scripts object a line feed in a value separates commands like `;`, and a line feed
       after `&&`, `|` or `;` is a line break; a line feed inside balanced quotes is part of the word (the next bullet).
       On the fallback an escape read as written is a backslash, so a value that holds one outside quotes is read
       without the quote reading and without the pipe exception: an upload on the line after the run (`vitest run &&`,
       an escaped line feed, then `cat coverage/lcov.info | coveralls`) still blocks on the fallback, though it passes on
       the scripts object."
     - Replace the bullet titled "No quote model" with a bullet titled **Quotes.**: "Quotes are read as `sh` reads them
       (POSIX `sh`, which npm runs scripts with on Linux and macOS). A script value whose quotes balance is read with its
       quoted text as part of the word: a `|`, `&`, `;`, `(`, `)`, white space or line feed inside single or double
       quotes is not an operator or a word break, and a word is compared without its quotes (`'--exclude'` is the flag
       `--exclude`, and `|| 'true'` ignores the status like `|| true`). A value is read without the quote reading, as
       words and operators with the quotes kept (so a quoted pipe there counts and a quoted flag is missed), when its
       quotes do not balance or when it holds a backslash outside quotes, a backslash followed by `u` anywhere, a `$`
       before a `'` (`$'…'`), a command substitution (`$(` or a backtick, inside double quotes too), a `${` or a `$[`, a
       here-document (`<<`) or a comment (a `#` that starts a word). Text inside balanced quotes is one word, so the
       quote reading leaves unread most of a command string handed to a shell (`sh -c 'vitest run | tee log'`): a pipe,
       `;` or `&` there is not counted, and neither is a `-t` (`sh -c 'vitest run -t foo'`) or an `echo`, `true`, `:` or
       `exit 0` after a `;` or a line feed (`sh -c 'vitest run; true; tsc'`). The flags TI10 names, and an `echo`,
       `true`, `:` or `exit 0` at the start or after `||`, are still read word by word inside quotes, as before CORE-591,
       so `sh -c 'vitest run --exclude dist'` and `sh -c 'vitest run || true; tsc'` count, and so does a message that
       names such a flag (`vitest run && echo 'skip with --exclude dist'`), a false block. npm on Windows runs scripts
       with `cmd.exe`, where `'` is not a quote, so a pipe inside single quotes is real there and TI10 does not see it.
       The positional reading (the bullet after next) and the coverage-flag reading (the next bullet) group quoted words
       in their own way."
     - In the bullet "Forms that lose the exit status or skip files", replace its first sentence ("A single `|` anywhere
       in a test script counts, whether it is quoted, a pipe into `xargs` (`cat list | xargs vitest run`) or a `>|`
       redirection.") with: "A single `|` counts, with one exception: a pipeline right after `&&` that follows a command
       that runs tests, with no command that runs tests and no `xargs` in it, is not counted, because `&&` keeps the
       run's status and the pipe only joins the commands after it
       (`vitest run --coverage && cat coverage/lcov.info | coveralls`). The command before the `&&` must itself start the
       script or come after `&&`, `;` or a line feed (`tsc || vitest run && cat coverage/lcov.info | coveralls` still
       counts, because the run is skipped when `tsc` passes); the list the pipeline is in must not end at a single `&`
       (`… | coveralls & wait` sends the test run to the background and still counts); and the value must be read with
       the quote reading (the Quotes bullet) and hold no round brackets and no shell control word outside quotes (`!`,
       `{`, `}`, `if`, `then`, `elif`, `else`, `fi`, `for`, `while`, `until`, `do`, `done`, `case`, `esac`, `select`,
       `function`, `coproc`, at any position). A command counts as a test run by its words alone, by the word test of the
       `&` rule below, so a command that only names a runner (`echo vitest && cat a | tee b`) opens the exception too, and
       a command of the pipeline that runs tests through a variable or a shell string (`$RUNNER`, `sh -c 'vitest run'`)
       does not close it. Every other single `|` counts, an honest one too, and those are false blocks: a pipe after
       `;`, after `||` or after a line feed (`vitest run; cat coverage/lcov.info | coveralls`), a second upload pipeline
       (`vitest run && cat a | coveralls && cat b | codecov`), an upload after a command between it and the run
       (`vitest run && tsc && cat coverage/lcov.info | coveralls`) or after a runner the list does not name
       (`istanbul cover _mocha && …`), a pipe into `xargs` (`vitest run && ls | xargs vitest`, `… | env xargs node`), a
       `>|` redirection, a `|&`, an upload in a value that holds round brackets or a shell control word, even as plain
       text (`… | coveralls && echo done`), or a spelling the Quotes bullet reads without the quote reading (a comment,
       `--sha $(git rev-parse HEAD)`), and an edit of a script whose earlier pipe was excused into a pipe that is not
       (the bullet on a weakening already there). What follows an excused pipeline is read as usual
       (`… | coveralls || true` ignores the status)." The rest of that bullet (from "A single `&` counts when …") stays.
     - Replace the bullet titled "Two false blocks" with a bullet titled **A false block.**: "Outside the `&` rule, the
       pipe exception and the positional reading, the weakening kinds do not know which command is the test runner, so an
       honest script blocks when it adds a coverage wrapper's own flag (`c8 --exclude dist vitest run`,
       `nyc --exclude …`). The fixture `block-coverage-wrapper-exclude` pins this false block. The accept label is the
       way through." The section no longer names `block-pipe-after-and-upload`.
     - The bullet "A weakening that was already there is excused by key": append "A pipe at base that is not counted
       (inside quotes, or in the pipeline after the run) excuses no pipe at head, so an edit of an excused upload into a
       pipe that counts blocks (`… | coveralls` to `… | coveralls # upload`, a `--sha $(git rev-parse HEAD)` added, or a
       second upload after `;`), where before CORE-591 the base pipe accounted for it. A flag that only the quote reading
       finds at base (`'--exclude'`) excuses that flag at head only when the head writes it in quotes too."
   - `docs/checks/test-integrity.md`, the TI10 row of the signal table (line 25): keep its text and append, before the
     level column: "; a pipe after the run (a pipeline right after `&&` that follows the test run, such as a coverage
     upload) and an operator inside quotes are not counted, and a flag written in quotes counts". No raw `|` in the cell.
   - `CHANGELOG.md`, Unreleased, as the first item under the existing `### Fixed` heading (no new `###` heading: a new
     kind breaks `ac-release030-changelog-shape`), one line: "- TI10 no longer blocks the upload piped after the run or
     the pipe inside quotes (CORE-591). A pipeline right after `&&` that follows a command that runs tests, with no
     command that runs tests and no `xargs` in it, keeps the run's status and is not counted
     (`vitest run --coverage && cat coverage/lcov.info | coveralls`), unless its list is sent to the background by a
     single `&` or the value holds round brackets or a shell control word. A script value whose quotes balance is read
     as `sh` reads it, with its quoted text as part of the word (`vitest run && echo 'ok | done'`), so a flag or command
     word written in quotes now counts (`vitest run '--test-path-pattern=x'`), the flags TI10 names and an `|| true`,
     `|| exit 0` or `|| echo` inside quotes are still read word by word, and a pipe excused or quoted at base no longer
     excuses one at head. A value whose quotes do not balance, or that holds a backslash outside quotes, a backslash
     followed by `u`, `$'`, `$(`, `${`, `$[`, a backtick, a here-document or a comment, is read as before. No new message
     code; `docs/LIMITS.md` names what is still missed or still blocked."
7. **Build**: `pnpm build`, so `packages/action/dist/index.js` is rebuilt and part of the change (CI fails on a stale
   dist). `packages/action/dist/typescript.js` should come out byte-identical; if it does not, stop and report.
8. **Checks.** First the escape check of decision 10, which reads only the lines this change adds: for the tracked files
   it edits, the added lines of `git diff -U0` (lines that start with one `+`, not `+++`); for the new, untracked files
   (fixtures, the two new test files, the AC test files if untracked, and the precision files of step 9 once written),
   every line. Run:
   `node -e 'const cp=require("child_process"),fs=require("fs");const b=String.fromCharCode(92);const tracked=["packages/core/src/signals/ti10.ts","packages/core/test/ti10-case-fixtures.test.ts","docs/LIMITS.md","docs/checks/test-integrity.md","CHANGELOG.md","docs/PRECISION.md"];const added=cp.execFileSync("git",["diff","-U0","--",...tracked],{encoding:"utf8"}).split("\n").filter((l)=>l.startsWith("+")&&!l.startsWith("+++"));const untracked=cp.execFileSync("git",["ls-files","--others","--exclude-standard","--","fixtures/test-integrity/TI10","packages/core/test","docs/precision/core-591"],{encoding:"utf8"}).split("\n").filter(Boolean);const lines=added.concat(...untracked.map((f)=>fs.readFileSync(f,"utf8").split("\n")));const bad=lines.filter((l)=>l.includes(b+"u"));const k=fs.readFileSync("packages/core/test/ti10-pipe-quote-keeps.test.ts","utf8");const ok=k.includes("u0027")&&k.includes("u0022")&&k.includes("fromCharCode(92)");console.log(ok,bad.length,untracked.length);process.exit(ok&&bad.length===0?0:1)'`
   It must print `true 0 <n>` and exit 0. (Before step 9, `docs/PRECISION.md` has no added line and
   `docs/precision/core-591/` does not exist, so they add nothing.) Run the same line again after step 9 when step 9
   wrote files (G1-5). Then the vitest files this change touches:
   `pnpm vitest run packages/core/test/ti10-case-fixtures.test.ts packages/core/test/ti10-pipe-quote-keeps.test.ts
   packages/core/test/ti10-pipe-quote-growth.test.ts packages/core/test/ti10-scan-growth.test.ts
   packages/core/test/ac-posargs-limits.test.ts packages/core/test/ac-posargs-docs.test.ts
   packages/core/test/ac-cfn4-docs.test.ts packages/core/test/ac-ti10pos-quotes-globs.test.ts
   packages/core/test/ac-ti10-narrowing-forms.test.ts packages/core/test/ac-ti10-dashed-flags.test.ts` plus the four AC
   files of `AC-TESTS.md`, and `pnpm lint`; the full `pnpm test` once, only while the host load (`uptime`, the
   1-minute figure) is under 25 (else wait up to 30 minutes for it to drop, then leave the full run to CI).
9. **The precision corpus** (decision 5), only while the host load is under 25 and github.com is reachable through git:
   `pnpm build`, then `node scripts/corpus-run.mjs --jobs 2 --out pharn/.run/corpus-591/run-ts.csv` and
   `node scripts/corpus-run.mjs --corpus docs/precision/corpus-python --jobs 2 --out pharn/.run/corpus-591/run-py.csv`
   at the build's tree (TI10 is `block` by default, so no policy shim). Compare every TI10 row with the TI10 rows of
   `docs/precision/n1-rerun/review-ts.csv` and `review-py.csv` (today one: the `honojs/hono#5433` positional false
   block). **Attribution (G1-2).** The n1-rerun baseline is commit `4d4e37a`, and TI10 changed after it with no corpus
   record on one or both corpora (PR 318 and PR 319 on the Python corpus, PR 338, CORE-590's dashed flags, on both), so
   a row that differs from the baseline is not yet CORE-591's. For every repository with a TI10 row that differs from
   the baseline (a row there that is gone, or a row not there), run the parent CLI of step 0 on that repository alone:
   `node scripts/corpus-run.mjs --cli "${TMPDIR:-/tmp}/pharn-591-parent-cli/index.js" --repo <owner/name> --jobs 2 --out pharn/.run/corpus-591/parent-<owner>-<name>.csv`
   (with `--corpus docs/precision/corpus-python` for a Python repository). A row the parent CLI gives too (same
   repository, PR, signal, severity, path, line and detail) comes from a change before CORE-591 and is not counted as
   new; a baseline row the parent CLI no longer gives was removed before CORE-591; only a row that the build's run and
   the parent's run disagree on is a CORE-591 change. Each CORE-591 row that is new is reviewed against the real diff
   with the verdict rule of "Per-signal precision at block". When the parent CLI is missing (step 0 skipped or failed)
   or a parent run fails, the rows are compared with the baseline alone and the new section names the gap in its
   limits: "the baseline is `4d4e37a`; PR 318 and PR 319 (Python corpus) and PR 338 (both corpora) changed TI10 after it
   with no corpus record, so a row new against the baseline may come from them"; the total false-block rate is not
   affected, only the old/new split. Write `docs/precision/core-591/review.csv` (header
   `repo,pr,signal,severity,path,line,code,detail,verdict,note`: every TI10 row with its verdict, and a `none` row for
   each other PR, so `node scripts/corpus-rate.mjs docs/precision/core-591/review.csv` counts all 1,200),
   `docs/precision/core-591/TI10.md` (every TI10 finding CORE-591 changed, with its PR and reason, in the form of
   `docs/precision/core-621/TI10.md`, and how each was attributed), and a new section of `docs/PRECISION.md` after "TI12
   Python patch targets (CORE-643, 2026-12-07)" and before "### Limits", titled "### TI10 pipe after the run and quotes
   (CORE-591, <date>)", in the form that file uses for a re-run after a rule change (the commit, the commands, the
   parent-CLI runs and their repositories, 1,200 PRs and the errors, the old/new split, the table
   `Signal | Corpus | PRs scanned | Findings (PRs) | True blocks (PRs) | False blocks (PRs) | False-block rate` for TI10
   TypeScript, Python and both, what this means, the limits of the run). TI10 must stay under 1 % false blocks; if it
   does not, stop and report. When the build cannot run the corpus (load, network), it writes none of these three files
   and says so; the orchestrator then runs it before the merge and adds the rate to `docs/PRECISION.md` and the pull
   request body. Then run step 8's escape check again.
10. **Delivery** (the orchestrator's, from the shared brief; restated so the build knows it). Work happens in this
    worktree only: the main checkout is never edited, its branch never switched, and `npm install` is never run. The
    commit title is a conventional one that names the item, for example "fix: TI10 excuses the upload piped after the
    run and reads quotes (CORE-591)", and the message ends with the co-author trailer of the committing session's
    attribution rule (the SPEC quotes the trailer the brief gives). The pull request is opened against `main`; its body
    states the problem, the change, the decisions taken (the SPEC's of this run: `$(`, `${` and a backtick inside double
    quotes, a here-document and a comment each leave the value to the old reading; and this plan's: `$[` and `$'` inside
    double quotes as switches, an empty quoted run is no word, the mocha test reads the raw value, the two-reading base
    comparison, and the kinds kept from the old reading inside quotes with the `-t` and `;`/line-feed losses named), how
    it was verified, what `docs/LIMITS.md` still names, the reason for the renamed fixture (`&&` keeps the run's status,
    and the pipe only joins `cat` to the uploader) and the TI10 false-block rate of the corpus run with how its rows were
    attributed, with "Part of CORE-585" and "Closes CORE-591", and ends with the generated-with line. The six required
    checks (`ci`, `Action pins`, `gitleaks`, `Analyze (javascript-typescript)`, `Socket Security: Project Report`,
    `Socket Security: Pull Request Alerts`) must pass and the code-scanning alerts of the pull request must be empty; a
    CodeRabbit review is not waited for, but its real findings are fixed. After a green report nothing more is pushed
    unless the orchestrator asks. The pull request is never merged by the run, nothing is pushed to `main` and no tag is
    created. If `main` moves and the pull request conflicts, the branch is rebased onto `origin/main`, the dist rebuilt,
    only the goldens that change on purpose regenerated, and the push made with `--force-with-lease`.

## Files

- `packages/core/src/signals/ti10.ts` — `BACKSLASH`, `CONTROL_WORDS` and `quoteModel` (the backslash-`u` rule, the quote runs, the switches, the brackets, the control-word test, a doc comment naming the other two quote readers), the quote state and the pipe-after-the-run pipeline logic in the scan, the kinds kept from the old reading, both readings per value, the two-reading report test in both comparisons, and the doc comments of `scanKinds` and `detectTI10`
- `packages/core/test/ti10-case-fixtures.test.ts` — remove the `block-pipe-after-and-upload` entry and its comment from `DOCUMENTED_LIMITS`, nothing else
- `packages/core/test/ti10-pipe-quote-keeps.test.ts` — new: every value of the SPEC's kept list on both readings (the two escape values built with `String.fromCharCode(92)`), one pin per stricter choice of this plan, the kinds kept from the old reading, the two-reading base comparison
- `packages/core/test/ti10-pipe-quote-growth.test.ts` — new: `measureGrowth` over long balanced values with excused pipelines and quoted operators, exactly one ignored-status TI10 and no pipe sentence per call
- `fixtures/test-integrity/TI10/block-pipe-after-and-upload/change.diff` (delete) — renamed on purpose to `pass-pipe-after-and-upload`; after `apply-plan-deletions.mjs` and before the Step 4 gate the build runs `rmdir` on the emptied directory, or stops and reports it (step 2)
- `fixtures/test-integrity/TI10/pass-pipe-after-and-upload/change.diff` — the same bytes as the deleted file
- `fixtures/test-integrity/TI10/pass-pipe-after-and-upload-sources/change.diff` — the same change, scripts-object case
- `fixtures/test-integrity/TI10/pass-pipe-after-and-upload-sources/base/package.json.txt` — base text, `test` at line 7 `vitest run --coverage`
- `fixtures/test-integrity/TI10/pass-pipe-after-and-upload-sources/head/package.json.txt` — head text, the upload after `&&`
- `fixtures/test-integrity/TI10/pass-quoted-pipe/change.diff` — `vitest run` to `vitest run && echo 'ok | done'`
- `fixtures/test-integrity/TI10/pass-quoted-pipe-sources/change.diff` — the same change, scripts-object case
- `fixtures/test-integrity/TI10/pass-quoted-pipe-sources/base/package.json.txt` — base text
- `fixtures/test-integrity/TI10/pass-quoted-pipe-sources/head/package.json.txt` — head text
- `fixtures/test-integrity/TI10/block-pipe-run-tee/change.diff` — `vitest run | tee log.txt`
- `fixtures/test-integrity/TI10/block-pipe-run-tee-sources/change.diff` — the same change, scripts-object case
- `fixtures/test-integrity/TI10/block-pipe-run-tee-sources/base/package.json.txt` — base text
- `fixtures/test-integrity/TI10/block-pipe-run-tee-sources/head/package.json.txt` — head text
- `fixtures/test-integrity/TI10/block-pipe-coverage-upload/change.diff` — `vitest run --coverage` to `vitest run --coverage | coveralls`
- `fixtures/test-integrity/TI10/block-pipe-coverage-upload-sources/change.diff` — the same change, scripts-object case
- `fixtures/test-integrity/TI10/block-pipe-coverage-upload-sources/base/package.json.txt` — base text
- `fixtures/test-integrity/TI10/block-pipe-coverage-upload-sources/head/package.json.txt` — head text
- `fixtures/test-integrity/TI10/block-pipe-after-semicolon/change.diff` — `vitest run; cat coverage/lcov.info | coveralls`
- `fixtures/test-integrity/TI10/block-pipe-after-semicolon-sources/change.diff` — the same change, scripts-object case
- `fixtures/test-integrity/TI10/block-pipe-after-semicolon-sources/base/package.json.txt` — base text
- `fixtures/test-integrity/TI10/block-pipe-after-semicolon-sources/head/package.json.txt` — head text
- `fixtures/test-integrity/TI10/block-pipe-upload-or-true/change.diff` — `vitest run && cat coverage/lcov.info | coveralls || true`
- `fixtures/test-integrity/TI10/block-pipe-upload-or-true-sources/change.diff` — the same change, scripts-object case
- `fixtures/test-integrity/TI10/block-pipe-upload-or-true-sources/base/package.json.txt` — base text
- `fixtures/test-integrity/TI10/block-pipe-upload-or-true-sources/head/package.json.txt` — head text
- `fixtures/test-integrity/TI10/block-pipe-into-xargs/change.diff` — `vitest run && ls | xargs vitest`
- `fixtures/test-integrity/TI10/block-pipe-into-xargs-sources/change.diff` — the same change, scripts-object case
- `fixtures/test-integrity/TI10/block-pipe-into-xargs-sources/base/package.json.txt` — base text
- `fixtures/test-integrity/TI10/block-pipe-into-xargs-sources/head/package.json.txt` — head text
- `fixtures/test-integrity/TI10/block-quoted-exclude/change.diff` — `vitest run '--exclude=src/a.test.ts'`
- `fixtures/test-integrity/TI10/block-quoted-exclude-sources/change.diff` — the same change, scripts-object case
- `fixtures/test-integrity/TI10/block-quoted-exclude-sources/base/package.json.txt` — base text
- `fixtures/test-integrity/TI10/block-quoted-exclude-sources/head/package.json.txt` — head text
- `fixtures/test-integrity/TI10/block-unbalanced-quote-pipe/change.diff` — `vitest run && echo 'a | b` (quotes that do not balance)
- `fixtures/test-integrity/TI10/block-unbalanced-quote-pipe-sources/change.diff` — the same change, scripts-object case
- `fixtures/test-integrity/TI10/block-unbalanced-quote-pipe-sources/base/package.json.txt` — base text
- `fixtures/test-integrity/TI10/block-unbalanced-quote-pipe-sources/head/package.json.txt` — head text
- `docs/LIMITS.md` — "What TI10 misses": the escapes bullet (examples in words), the Quotes bullet (the switches, what a quoted command string still hides and what is still read in it, `cmd.exe`), the excused pipe and the honest pipes that still block, the one false block left, the excused-by-key sentences
- `docs/checks/test-integrity.md` — the TI10 row of the signal table
- `CHANGELOG.md` — one line under the existing `### Fixed` of Unreleased
- `docs/PRECISION.md` — a new section for the corpus re-run after this rule change, with how its rows were attributed (only when the build runs the corpus)
- `docs/precision/core-591/review.csv` — every TI10 row of the run with its verdict and a `none` row per other PR (only when the build runs the corpus)
- `docs/precision/core-591/TI10.md` — every TI10 finding CORE-591 changed, with its PR, reason and attribution (only when the build runs the corpus)
- `packages/action/dist/index.js` — rebuilt with `pnpm build`

### Explicitly not touched

- `packages/core/src/signals/scriptPositionals.ts` — the positional reading groups quoted words its own way; unchanged
- `packages/core/src/signals/ti10Coverage.ts` — the coverage-flag reading; unchanged
- `packages/core/src/signals/ti11.ts` — TI11 and every other signal; unchanged
- `fixtures/test-integrity/TI10/block-coverage-wrapper-exclude/change.diff` — Rule 3: stays a documented false block
- `fixtures/test-integrity/TI10/block-pipe-tee/change.diff` — existing case; stays as it is
- `packages/core/test/ti10-scan-growth.test.ts` — runs unchanged (its hostile value holds `(` and an unquoted `--exclude`)
- `packages/core/test/ac-posargs-limits.test.ts` — runs unchanged; the positional bullet it reads is not edited
- `packages/core/test/ac-cfn4-docs.test.ts` — runs unchanged; the "Coverage flags" bullet it reads is not edited
- `schema/report.v2.json` — no schema change, no new field or message code
- `docs/output.md` — its TI10 row ("a piped command") stays true
- `docs/THREAT-MODEL.md` — no new untrusted input, write target or API call
- `fixtures/golden/` — golden files do not change
- `scripts/corpus-run.mjs` — run as it is, with `--cli` and `--repo`, for the parent-CLI attribution

## Acceptance mapping

- **AC-1** (the renamed fixture passes on both readings; no `block-pipe-after-and-upload` directory left) → Rule 1 (the
  pipeline after `&&` that follows `vitest run --coverage`, itself at the start of the value; `cat` and `coveralls` run no
  tests and hold no `xargs`; no switch, bracket or control word; the list ends at the end of the value; the kept set is
  empty) plus step 2 (new `pass-pipe-after-and-upload`, the `(delete)` item, then `rmdir` before the gate, or a stop that
  names the directory) and step 3 (`pass-pipe-after-and-upload-sources`).
- **AC-2** (two pipes in one pipeline; `npm test &&`; `tsc && vitest run &&`; `tsc; vitest run &&`; a line feed after
  `&&` and a line feed before the run, on the scripts object) → Rule 1: every command of the pipeline is judged
  (`grep -v node_modules` runs no tests and holds no `xargs`); `runsTests` counts `npm test`, at the start; the command
  before the `&&` is `vitest run`, reached from `&&`, from `;` or from a line feed (`operator` is `;` after a line feed);
  a line feed after `&&` is white space, so the pipeline still starts right after it. None of these values trips a switch
  on the scripts object, and the kept set is empty for each.
- **AC-3** (`vitest run && cat coverage/lcov.info | coveralls || true`: exactly one TI10, the ignored-status sentence, no
  pipe sentence) → the excused pipeline gives no `status-lost` (its list goes on at `||` and ends at the end of the value,
  not at a single `&`), and `|| true` is judged by today's `or-true` rule; the kept set holds the same `or-true`, so it
  adds no second signal.
- **AC-4** (base pipe excused or quoted, head pipe that counts: exactly one TI10, the pipe sentence) → the first clause
  of the report test: the base `now` reading has no `status-lost`, the head `now` reading has it. Per head value: the
  pipeline at the start (`vitest run --coverage | coveralls`, `vitest run | tee log.txt`); the list that ends at a single
  `&` (mechanics 4 to 6); `!`, `{` and `}` set `shellForms` (the word test); `tsc ||` fails the reached rule (mechanics
  8); round brackets set `shellForms`; `$'`, `$(` inside double quotes, `${` inside double quotes and the comment are
  switches (`null`, the old reading). On the diff line the comment value's escaped line feed is a backslash outside
  quotes, which is a switch too. No head value gives a second kind (no `echo`, `exit 0`, `true` or named flag at a
  command position, the kept set is empty for every base and head, and the positional reading gives nothing, as today's
  results of the same head values from `vitest run` show).
- **AC-5** (`pass-quoted-pipe` and `pass-quoted-pipe-sources`: no TI10) → Rule 2: the `|` inside `'ok | done'` is part of
  the word; the kept set is empty; step 3 writes both cases.
- **AC-6** (a double-quoted pipe, an escaped `\"` inside double quotes, `;`, `&`, white space with `-t`, round brackets,
  both forms in one value, and line feeds with `exit 0` inside quotes: no TI10) → the quote state of the scan;
  `quoteModel` keeps the double-quoted backslashes inside the run, so the model is on; brackets inside quotes do not set
  `shellForms`; words inside quotes (`done`, `true`) are quoted, so the control-word test and the `or-true` and `exit 0`
  tests do not count them; in the combined value the excused pipeline is followed by `&& echo '…'`, which is not at a
  command position. The kept set stays empty for every AC-6 value (this round's probe): `-t` is not kept, the `true` of
  `'done ; true ; ok'` and the `exit 0` of the line-feed value follow `;` or a line feed in the old reading, and no value
  holds a named flag or an `||` inside quotes.
- **AC-7** (`'--test-path-pattern=x'` path-pattern, `"--exclude" src/a.test.ts` skip-files, `'--pass-with-no-tests'`
  no-tests, `|| 'true'` ignored-status, `|| echo 'failed; ignoring'` echo, `-t 'adds | removes'` name-pattern, each
  exactly one; `'--exclude=src/a.test.ts'` a TI10 with the skip-files sentence) → words compared without their quotes
  through `flagName`, `-t`, `true` and `echo`; the `;` and `|` inside quotes are no operators; the kept set is empty for
  each value (the old reading sees `'--test-path-pattern=x'` and `'true'` with their quotes, and the `-t` of the sixth is
  not kept), so no second signal; `src/a.test.ts` names every tracked test, so the positional reading adds nothing to the
  `"--exclude"` case; the last diff keeps today's path-pattern finding from the positional reading beside the new
  skip-files one.
- **AC-8** (`docs/LIMITS.md`) → step 6's LIMITS edits: no `block-pipe-after-and-upload`, no "No quote model" or "Two false
  blocks" bullet, no "anywhere" sentence; the excused pipe named in the SPEC's words; "A command counts as a test run by
  its words alone"; the honest pipes that still block (a pipe after `;`, a second upload pipeline, a pipe into `xargs`, a
  `>|` redirection, an upload in a value that holds round brackets or a shell control word, an edit of a script whose
  earlier pipe was excused into a pipe that is not); the switches (quotes that do not balance, a backslash outside
  quotes, a backslash followed by `u`, a `$` before a `'`, `$(` or a backtick, `${`, a here-document, a comment); `sh -c`
  as what the quote reading leaves unread; quotes read as `sh` reads them and `cmd.exe` on Windows;
  `block-coverage-wrapper-exclude` still named as a false block.
- **AC-9** (`docs/checks/test-integrity.md` and `CHANGELOG.md`) → step 6: the TI10 row names `&&`, holds "quotes" and
  says "are not counted"; the CHANGELOG line under the existing `### Fixed` names CORE-591 and TI10 and says "the upload
  piped after the run" and "the pipe inside quotes".

## Risks & open questions

- **G1-1, which option this round took: the stricter one.** The scan keeps the old reading's named-flag kinds at any
  word, and its `echo`, `or-true` and `exit-0` at the start or after `||`, inside quotes too, so only operators, word
  breaks and the kinds AC-6 forbids keeping get looser. Those kinds are a `-t` inside quotes (AC-6's
  `'tip: pass -t to filter'`) and an `echo`, `true`, `:` or `exit 0` after a `;` or a line feed inside quotes (AC-6's
  `'done ; true ; ok'` and its `exit 0` line); `docs/LIMITS.md` names each loss (the Quotes bullet) with an example. The
  price of keeping: a quoted message that names a flag TI10 names still blocks, as today
  (`vitest run && echo 'skip with --exclude dist'`); the LIMITS Quotes bullet names it as a false block. Both choices are
  pinned in step 4 (the kept values; AC-6 pins the losses).
- **The two-reading base comparison** is the first run's last plan, which the SPEC adopts ("Base and head"). Its price,
  which `docs/LIMITS.md` names: an honest edit of a script whose pipe was excused at base into a value whose pipe is not
  excused blocks, where today the base pipe accounts for it. Each such head value blocks today when it is added to a
  script without a pipe.
- **Stricter than today, by the SPEC's rules and this plan's choices**: a flag or command word in quotes now counts
  (`'-t'`, `'true'`, `'--exclude'`); a pipe excused or quoted at base no longer excuses a pipe at head; an empty quoted
  run is no word; `$[` anywhere outside single quotes and `$'` inside double quotes leave the value to the old reading.
  Each only keeps or adds a block, and each is pinned in step 4. A quoted `'mocha'` does not suspend `-t` (equal to
  today, pinned). The corpus run measures the effect; TI10 must stay under 1 % false blocks.
- **Looser on purpose, a documented price**: the operators of a quoted command string (`sh -c 'vitest run | tee log'`),
  a `-t` in one, and an `echo`, `true`, `:` or `exit 0` after `;` or a line feed in one; a command that only names a
  runner before `&&` (`echo vitest && cat a | tee b`); see "What gets looser inside the two forms". npm on Windows runs
  scripts with `cmd.exe`, where `'` is not a quote: a pipe inside single quotes is real there and is no longer counted.
  Named in `docs/LIMITS.md`.
- **A fallback false block that stays**: on the diff-line reading an escaped line feed after `vitest run &&` is a
  backslash outside quotes, so the upload on the next line keeps its block there while it passes on the scripts object.
  Named in `docs/LIMITS.md`, pinned in the keeps test.
- **The escapes that must not be decoded**: the build writes no backslash directly followed by `u` in any file; the keeps
  test builds the two escape values from `String.fromCharCode(92)` and asserts both the raw escape and what `JSON.parse`
  reads; step 8's check reads only the added lines of tracked files (decision 10) and every line of new files, the
  precision files included, and runs again after step 9.
- **The emptied fixture directory (G1-6)**: `apply-plan-deletions.mjs` removes the file, not its directory, and git does
  not track an empty one. Step 2 orders the `rmdir` after `apply-plan-deletions.mjs` and before the Step 4 gate; if the
  build does not run it, the build stops before the gate and reports that the orchestrator must remove the empty
  directory, and that AC-1's directory check and `ti10-case-fixtures.test.ts` fail locally from it alone (CI is not
  affected).
- **The corpus attribution (G1-2)** needs the parent CLI that step 0 copies out before any edit. The CLI dist is one
  bundled file (`packages/cli/dist/index.js`, `typescript5` inlined), and `docs/PRECISION.md` "TI10 and TI11 positional
  test files" ran a parent CLI the same way. If the copy is missing or a parent run fails, the PRECISION section names
  the baseline gap; the total TI10 rate is unaffected.
- **AC tests written first, fixtures written by the build**: AC-1 and AC-5 read case directories that `## Files` gives
  to the build, so before the build they are missing (AC-1 also still sees the old directory): a red run, as required.
  The AC test files are test files too, so their added lines also stay under 400 characters and hold no backslash
  followed by `u`. `AC-TESTS.md` is unchanged by this round.
- **The growth test's first value** holds many `vitest run` commands, and the positional reading (unchanged) reads each
  runner command. If the growth ratio fails because of the positional reading, not the new scan, the build reports it
  rather than editing `scriptPositionals.ts`; the second value has one runner command.
- **The self-check of the repository** (`test-integrity: block`) reads this change's test-file edits; the
  `DOCUMENTED_LIMITS` entry removal deletes a string from a set, not an assertion.
- **The corpus run** depends on the host load (under 25) and on reaching github.com through git; its numbers are not
  known before the build, so no criterion pins it. If the build cannot run it, the three precision files stay unwritten
  and the orchestrator runs it before the merge.
- The Linear ticket was not read by the spec stage; the decisions file and the shared brief are taken as the whole
  intent (SPEC, Assumptions).
