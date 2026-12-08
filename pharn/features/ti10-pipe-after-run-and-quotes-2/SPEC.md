---
spec_id: ti10-pipe-after-run-and-quotes-2
state: Approved
spec_content_hash: 0b000ee25941092bed0c97f6fd24aede827a2befe87033c66b86a5d22e8ba4d2
approved_by: model
spec_template: pharn-default@sha256:0ac964d307ef33dc333d1eae764877b6ea5ae4006fe3fcad4dc54ed58a0478a4
---

## Intent

CORE-591 (N6.3 of the N6 epic, CORE-585). TI10 blocks a pull request that weakens a `test*` script of a
`package.json`. Today it blocks two honest edits as well, and a maintainer who runs `test-integrity: block` can get
them through only with the accept label. Both were run on today's tree (commit 3019cf9f) in this run:

- **An upload piped after the run.** A change of the `test` script from `vitest run --coverage` to
  `vitest run --coverage && cat coverage/lcov.info | coveralls` gives one TI10 block with the pipe sentence (below).
  The script is honest: `&&` keeps the status of the run, and the pipe only joins `cat` to the uploader.
  `docs/LIMITS.md` names it under "Two false blocks", and the fixture `block-pipe-after-and-upload` pins it.
- **An operator inside quotes.** A change from `vitest run` to `vitest run && echo 'ok | done'` gives the same block,
  because TI10 reads a script value without any quote model (`docs/LIMITS.md`, "No quote model"). The same gap makes
  TI10 miss a flag written in quotes: `vitest run '--test-path-pattern=x'` gives no TI10 today.

This is the second run for this ticket. The first run stopped before any code was written. Each of three reviews of
its plan found a value that a shell reads differently from the plan, so that a real loss of the run's status would
have passed. The last one was a real pipe from the test run that the planned quote reading took for quoted text. The
owner's decisions are final: six decisions and six more items added after that run (items 7 to 12). This SPEC
restates every one of them, together with the shared rules of the N6 brief and the stricter rules the first run
learned, so that the plan of this run starts from all of them.

The outcome wanted: TI10 stops blocking those two forms and nothing else. A single `|` is excused only in one shape,
a pipeline that follows the test run after `&&`. A script value is read with its quoted text as part of the word only
when its quotes balance and it holds none of the spellings listed under Rule 2. One rule stands above the rest: TI10
gets looser than today only for a pipe in the excused shape and for an operator or a word break inside balanced
quotes. Every other value is judged as today or more strictly (a flag or a command word written in quotes now
counts).

## Scope

**In scope:**

- **Where.** The scan of a script value in TI10 (`scanKinds` in `packages/core/src/signals/ti10.ts`, which already
  holds the dashed-flag reading of CORE-590). Both readings of TI10 use it: the scripts-object comparison (the base
  and the head text of `package.json` are in the test sources) and the diff-line reading (the fallback on added and
  removed lines). Both readings follow every rule below.
- **The sentences**, all unchanged. The pipe sentence: "A test script now pipes a command's output or runs a command
  in the background, so its exit status is no longer the test run's." The ignored-status sentence: "A test script now
  ignores the exit status of a command, so it passes even when the tests fail." The skip-files sentence: "A test
  script now makes the run skip the test files matching a pattern, so those tests do not run." The path-pattern
  sentence: "A test script now limits the run to the test files matching a path pattern, so the other test files do
  not run." The name-pattern sentence: "A test script now limits the run to the tests whose names match a pattern, so
  the other tests do not run." The no-tests sentence: "A test script now lets a run that finds no tests pass." The
  echo sentence: "A test script now prints a message in place of running the tests, or after a failing run, so it can
  pass without the tests passing."
- **The old reading** is today's reading of a value: no quote model (a `'` or a `"` is an ordinary character of a
  word), and every single `|` gives the pipe sentence.
- **Rule 1, a pipe after the run** (decisions 1 and 8). A pipeline is a run of commands joined by single `|`. Its
  pipes are excused, and give no pipe sentence, only when all of these hold:
  - the value is read with the quote reading of Rule 2 (none of Rule 2's switches is on);
  - the pipeline starts right after `&&` (a line break after `&&` is white space, as today);
  - the command just before that `&&` runs tests, by today's test (`runsTests`): a word that names a listed runner by
    its last path segment, `node --test`, or a package manager running a script named `test` or `test:<name>`;
  - that test command is itself reached from the start of the value, from `&&`, from `;` or from a line feed, and
    never from `||`, from `|` or from a single `&`;
  - no command of the pipeline runs tests, by the same test;
  - no command of the pipeline holds the word `xargs`, at any position and by its last path segment (`xargs node`,
    `/usr/bin/xargs node` and `env xargs node` all count);
  - every command of the pipeline has at least one word, and no pipe of it is written `>|` or `|&`;
  - the pipeline does not end at a single `&`, and neither does the list it belongs to (the commands joined by `&&`
    and `||`, up to the next `;`, line feed, single `&` or the end of the value), because a shell sends that whole
    list to the background, the test run included;
  - the value holds, outside quotes, no `(` and no `)`, and none of these as a whole word: `!`, `{`, `}`, `if`,
    `then`, `elif`, `else`, `fi`, `for`, `while`, `until`, `do`, `done`, `case`, `esac`, `select`, `function`,
    `coproc`. Such a word counts at any position, not only where a shell reads it as a reserved word.

  Every other single `|` keeps today's pipe sentence: a pipe after `;`, after `||`, after a line feed or at the start
  of the value; a pipeline whose first command, or any command, runs tests; a pipe into `xargs`; a second upload
  pipeline (`… | coveralls && cat b | codecov`, where the command before the second `&&` is the uploader). The
  operators after an excused pipeline are judged by today's rules:
  `vitest run && cat coverage/lcov.info | coveralls || true` still gives the ignored-status sentence, and a single
  `&` that ends the script still gives the pipe sentence.
- **Rule 2, quotes** (decisions 2, 7 and 11). Quotes are read as a POSIX `sh` reads them, because npm runs scripts
  with `sh` on Linux and macOS, where CI runs. A linear pre-pass reads the value once. A `'` outside quotes opens a
  single-quoted run, which is literal until the next `'`. A `"` outside quotes opens a double-quoted run, which ends
  at the next `"` that is not escaped by a backslash; inside it a backslash escapes the character after it, so `\"`
  does not end the run and `\\"` does. The quotes balance when the value ends outside a quoted run.
  - **The quote reading is on** when the quotes balance and no switch below is on. Then `|`, `&`, `;`, `(`, `)`,
    white space and a line feed inside a quoted run are part of the word, never an operator or a word break. A word
    is compared without the quote characters that open and close its runs: `'--exclude'` is `--exclude`. That holds
    for every comparison of the scan: the named flags through the CORE-590 normaliser (`'--test-path-pattern=x'`
    counts as the path-pattern flag), `-t`, `echo`, `exit`, `true`, `:`, the runner names and `xargs`.
  - **The switches.** Each one leaves the whole value to the old reading: no quote model, and no pipe excused
    either.
    - The quotes do not balance. `vitest run && echo 'a | b` gives what it gives today, the pipe sentence.
    - A backslash stands outside a quoted run (decision 7). A shell reads `\'` as a plain character, so the pipe in
      `vitest run \' | tee log \'` is real. On the diff-line reading an escaped line feed is not decoded and is such
      a backslash too.
    - A backslash is directly followed by the letter `u`, anywhere in the value (decision 7). The diff-line reading
      keeps a JSON escape of that kind as written, so a quote character or a pipe spelled that way cannot be told
      from literal text there.
    - A `$` stands directly before a `'` outside quotes (decision 7, the finding that stopped the first run). bash,
      zsh and the `sh` of macOS read `$'…'` as a string in which `\'` does not end the run.
    - A `$` stands directly before `(` or `{`, or a backtick stands, anywhere outside a single-quoted run, so inside
      double quotes too (a decision of this run, see Assumptions). A command substitution or a parameter expansion
      inside double quotes starts quoting afresh, so the pre-pass and the shell can disagree on where a run ends.
    - A here-document (`<<` outside quotes) or a comment (a `#` outside quotes that starts a word: at the start of
      the value or right after white space, a line feed, `;`, `|`, `&`, `(`, `)`, `<` or `>`). Decision 8 switches
      the pipe excusal off for both; this run leaves the whole value to the old reading, because a quote character
      in a here-document body or in a comment is not a quote for the shell (see Assumptions).
- **Rule 3, the coverage wrapper's own flag stays a block** (decision 3). `c8 --exclude dist vitest run` still gives
  the skip-files sentence, and the fixture `block-coverage-wrapper-exclude` stays as it is, a documented limit.
- **Base and head.** Both values of a script are read by these rules. A pipe that Rule 1 excuses at base, or a pipe
  inside quotes at base, no longer accounts for a pipe that counts at head (AC-4; stricter than today). No signal
  that today's comparison gives is lost for any other reason than Rule 1 or Rule 2 applied to the head value: a kind
  that the head value has under the old reading as well, and the base value lacks under the old reading, is still
  reported. So a change from `vitest run '--exclude' dist` to `vitest run --exclude dist` still gives the skip-files
  sentence, and a change from `vitest run '--exclude' dist` to `vitest run '--exclude' lib` still gives nothing.
- **Fixtures** (decisions 4 and 12), as case directories of `fixtures/test-integrity/TI10/`: a `change.diff`, and for
  the scripts-object comparison a second case with `base/` and `head/` holding `package.json.txt`. Both readings are
  covered where the case style allows.
  - `block-pipe-after-and-upload` changes from a block fixture to a pass fixture on purpose. The folder convention
    (`packages/core/test/ti10-case-fixtures.test.ts`, read in this run) allows no pass case under a `block-` name: a
    `pass-` case gives no TI10, a `block-` case at least one block. So the folder is renamed to
    `pass-pipe-after-and-upload`, and its entry leaves the documented limits that test lists. The reason goes in the
    pull request body: `&&` keeps the run's status, and the pipe only joins `cat` to the uploader.
  - Must not trigger: `vitest run --coverage && cat coverage/lcov.info | coveralls` and
    `vitest run && echo 'ok | done'`.
  - Must trigger, as today: `vitest run | tee log.txt`, `vitest run --coverage | coveralls`,
    `vitest run; cat coverage/lcov.info | coveralls`, `vitest run && cat coverage/lcov.info | coveralls || true`,
    `vitest run && ls | xargs vitest` and `vitest run '--exclude=src/a.test.ts'`.
  - Quotes that do not balance: `vitest run && echo 'a | b` gives the same result as today, which is one block with
    the pipe sentence on both readings; a fixture pins it.
- **The precision corpus** (decision 5) runs again on both frozen corpora, as `docs/PRECISION.md` says, and only
  while the host load (`uptime`) is under 25. TI10 must stay under 1 % false blocks. The rate goes in the pull request
  body and in `docs/PRECISION.md`, in the form that file uses for a re-run after a rule change.
- **Docs** (decisions 6 and 11). In `docs/LIMITS.md`, the bullets "No quote model", "Two false blocks", "Forms that
  lose the exit status or skip files", "Escapes are decoded only on the scripts object" and the sentence on a line
  feed inside a quoted word are rewritten to say what is still missed or still blocked, and nothing more. The
  escapes bullet today shows a pipe "for a pipe", because its JSON escapes were decoded when it was written; its
  examples are spelled in words, and it names the false block that stays on the diff-line reading (an upload after
  an escaped line feed). The TI10 row of `docs/checks/test-integrity.md` and one line under Unreleased in
  `CHANGELOG.md` say what changed. `packages/action/dist` is rebuilt with `pnpm build`.

**Out of scope (non-goals):**

- A fuller shell model: command substitution, parameter expansion, `$'…'` strings, escapes outside quotes,
  here-documents, comments, subshells and brace groups as units, `!`, `if` and other control flow. A value that holds
  one of them gets no pipe excused, and most of them leave it to the old reading (Rule 1 and Rule 2 say which);
  `docs/LIMITS.md` names what stays unread.
- Excusing any other pipe: a second upload pipeline, a pipe after `;`, a pipe into `xargs`, a `>|` redirection or a
  `|&` after the runner, an upload after a test run started behind a background helper
  (`start-server & vitest run && …`), a pipe in a value with a subshell.
- Reading quotes as `cmd.exe` reads them. npm on Windows runs scripts with `cmd.exe`, where `'` is not a quote;
  `docs/LIMITS.md` names that gap and TI10 does not close it.
- Excusing the coverage wrapper's own flag (`c8 --exclude …`, `nyc --exclude …`): it stays a documented false block.
- The positional reading (`scriptPositionals.ts`) and the coverage-flag reading (`ti10Coverage.ts`): both already
  group quoted words in their own way and neither changes.
- TI11 and every other signal; a new signal id, message code, sentence, report field, schema change, input, setting
  or dependency.
- `docs/THREAT-MODEL.md`: no new untrusted input is parsed (the same script value is read), nothing is written to a
  new place and no GitHub API call is added.

## Acceptance Criteria

- **AC-1** Given the case directory `fixtures/test-integrity/TI10/pass-pipe-after-and-upload`, which is the renamed
  `block-pipe-after-and-upload` with its `change.diff` unchanged (the `test` script goes from `vitest run --coverage`
  to `vitest run --coverage && cat coverage/lcov.info | coveralls`), and a second case directory
  `pass-pipe-after-and-upload-sources` that holds the same change with `base/package.json.txt` and
  `head/package.json.txt`, with the tracked files `package.json`, `src/a.ts` and `src/a.test.ts` When each case runs
  through `check()` with test-integrity mode `block`, the first on the diff lines alone and the second with both
  texts in the test sources Then neither report holds a TI10 signal, and no directory named
  `block-pipe-after-and-upload` is left in the folder
  - verify: integration
- **AC-2** Given the tracked files `package.json`, `src/a.ts` and `src/a.test.ts`, and one diff per value below that
  changes the `test` script of `package.json` from `vitest run` to that value:
  - `vitest run --coverage && cat coverage/lcov.info | grep -v node_modules | coveralls` (two pipes in one pipeline)
  - `npm test && cat coverage/lcov.info | coveralls` (a package manager runs the tests)
  - `tsc && vitest run && cat coverage/lcov.info | coveralls` (the run is reached from `&&`)
  - `tsc; vitest run && cat coverage/lcov.info | coveralls` (the run is reached from `;`)
  - `vitest run &&`, a line feed, `cat coverage/lcov.info | coveralls` (a line break after `&&`; on the
    scripts-object comparison only, where the line feed is decoded)
  - `tsc`, a line feed, `vitest run && cat coverage/lcov.info | coveralls` (the run is reached from a line feed; on
    the scripts-object comparison only)

  When each diff runs through `check()` with mode `block`, once on the diff lines alone and once with the base and
  head text of `package.json` in the test sources Then no report holds a TI10 signal
  - verify: integration
- **AC-3** Given the same tracked files and a diff that changes the `test` script from `vitest run` to
  `vitest run && cat coverage/lcov.info | coveralls || true` When it runs through `check()` with mode `block`, once
  on the diff lines alone and once with both texts in the test sources Then each report holds exactly one TI10
  signal: severity `block`, at the line of the script in the new file, with the ignored-status sentence as its
  detail and no pipe sentence beside it
  - verify: integration
- **AC-4** Given the same tracked files, a diff that changes the `test` script from
  `vitest run --coverage && cat coverage/lcov.info | coveralls` to `vitest run --coverage | coveralls`, a diff that
  changes it from `vitest run && echo 'ok | done'` to `vitest run | tee log.txt`, and one diff per value below that
  changes it from `vitest run && cat coverage/lcov.info | coveralls` to that value:
  - `vitest run && cat coverage/lcov.info | coveralls & wait` (the list is sent to the background)
  - `! vitest run && cat coverage/lcov.info | coveralls` (a `!` outside quotes)
  - `tsc || vitest run && cat coverage/lcov.info | coveralls` (the run is reached from `||`)
  - `vitest run && { cat coverage/lcov.info | coveralls; } & wait` (a brace group)
  - `(vitest run && cat coverage/lcov.info) | coveralls` (round brackets outside quotes)
  - `vitest run $'a\'' | tee log \'` (a `$` directly before a `'`)
  - `vitest run "$(echo '"')" | tee log "$(echo '"')"` (a command substitution inside double quotes)
  - `vitest run "${x:-"'"}" | tee log "${x:-"'"}"` (a parameter expansion inside double quotes)
  - `echo # it's`, a line feed, `vitest run | tee log # it's` (a comment that holds a quote character)

  When each diff runs through `check()` with mode `block`, once on the diff lines alone and once with both texts in
  the test sources Then each report holds exactly one TI10 signal: severity `block`, at the line of the script in the
  new file, with the pipe sentence as its detail (a pipe that is excused or quoted in the base value does not excuse
  a pipe that counts in the head value)
  - verify: integration
- **AC-5** Given the case directories `fixtures/test-integrity/TI10/pass-quoted-pipe` (a `change.diff` that changes
  the `test` script from `vitest run` to `vitest run && echo 'ok | done'`) and `pass-quoted-pipe-sources` (the same
  change with `base/package.json.txt` and `head/package.json.txt`), with the tracked files `package.json`, `src/a.ts`
  and `src/a.test.ts` When each case runs through `check()` with mode `block`, the first on the diff lines alone and
  the second with both texts in the test sources Then neither report holds a TI10 signal
  - verify: integration
- **AC-6** Given the same tracked files, and one diff per value below that changes the `test` script from
  `vitest run` to that value:
  - `vitest run && echo "ok | done"` (a pipe inside double quotes)
  - `vitest run && echo "say \"a | b\""` (an escaped double quote inside double quotes)
  - `vitest run && echo 'done ; true ; ok'` (a `;` inside quotes)
  - `vitest run && echo 'ran jest & vitest'` (an `&` inside quotes)
  - `vitest run && echo 'tip: pass -t to filter'` (white space inside quotes: `-t` is no word of its own)
  - `vitest run && echo 'done (a | b)'` (round brackets inside quotes)
  - `vitest run && cat coverage/lcov.info | coveralls && echo 'ok | done'` (both forms in one value)
  - `vitest run && echo 'start`, a line feed, `exit 0`, a line feed, `end'` (line feeds inside quotes; on the
    scripts-object comparison only, where they are decoded)

  When each diff runs through `check()` with mode `block`, once on the diff lines alone and once with both texts in
  the test sources Then no report holds a TI10 signal
  - verify: integration
- **AC-7** Given the same tracked files, and one diff per pair below that changes the `test` script from
  `vitest run` to the value of the pair:
  - `vitest run '--test-path-pattern=x'`: the path-pattern sentence
  - `vitest run "--exclude" src/a.test.ts`: the skip-files sentence
  - `vitest run '--pass-with-no-tests'`: the no-tests sentence
  - `vitest run || 'true'`: the ignored-status sentence
  - `vitest run || echo 'failed; ignoring'`: the echo sentence
  - `vitest run -t 'adds | removes'`: the name-pattern sentence

  and one more diff that changes it from `vitest run` to `vitest run '--exclude=src/a.test.ts'` When each diff runs
  through `check()` with mode `block`, once on the diff lines alone and once with both texts in the test sources
  Then each report of a pair holds exactly one TI10 signal, severity `block`, at the line of the script in the new
  file, with the sentence of the pair as its detail, and each report of the last diff holds a TI10 signal of
  severity `block` whose detail is the skip-files sentence
  - verify: integration
- **AC-8** Given `docs/LIMITS.md` When its section on what TI10 misses is read Then it no longer names
  `block-pipe-after-and-upload`, holds no bullet titled "No quote model" or "Two false blocks", and no longer says
  that a single `|` anywhere in a test script counts; it says which pipe is excused (a pipeline right after `&&`
  that follows a command that runs tests, with no command that runs tests and no `xargs` in it) and that a command
  counts as a test run by its words alone; it names the honest pipes that still block (a pipe after `;`, a second
  upload pipeline, a pipe into `xargs`, a `>|` redirection, an upload in a value that holds round brackets or a
  shell control word, and an edit of a script whose earlier pipe was excused into a pipe that is not); it says that
  a value is read without the quote reading when its quotes do not balance or when it holds a backslash outside
  quotes, a backslash followed by `u`, a `$` before a `'`, a command substitution (`$(` or a backtick), a `${`, a
  here-document or a comment; it names what the quote reading leaves unread, a command string handed to a shell
  (`sh -c`); it says that quotes are read as `sh` reads them and that npm on Windows runs scripts with `cmd.exe`,
  where `'` is not a quote, so a pipe inside single quotes is real there and TI10 does not see it; and it still
  names `block-coverage-wrapper-exclude` as a false block
  - verify: integration
- **AC-9** Given `docs/checks/test-integrity.md` and `CHANGELOG.md` When they are read Then the TI10 row of the
  signal table says that a pipe after the run (it names `&&`) and an operator inside quotes (it holds the word
  "quotes") are not counted, and one line of the Unreleased part of `CHANGELOG.md`, under a heading that part
  already has, names CORE-591 and TI10 and says both: the upload piped after the run and the pipe inside quotes
  - verify: integration

## Constraints

- **TI10 is never looser than today outside the two forms.** A value that gives a TI10 signal today still gives it,
  unless the only reason was a pipe that Rule 1 excuses or an operator, a word break or a `-t` inside balanced
  quotes. Where the PLAN finds another spelling that a shell could read differently from this SPEC's reading, it
  leaves that spelling to the old reading: the PLAN may excuse fewer values than Scope names, never more, as long as
  every criterion still holds. It may also count a switch of Rule 2 anywhere in the value, where Scope says outside
  quotes or outside a single-quoted run.
- **These values keep today's result**, read in this run on the diff lines and with both texts in the test sources.
  Each is changed from `vitest run` unless another base is given, and each is pinned on both readings by a fixture
  or a test of this change.
  - One block with the pipe sentence, the decisions' own values: `vitest run | tee log.txt`;
    `vitest run --coverage | coveralls` (from `vitest run --coverage`);
    `vitest run; cat coverage/lcov.info | coveralls`; `vitest run && ls | xargs vitest`;
    `vitest run && echo 'a | b` and `vitest run && echo "a | b` (quotes that do not balance).
  - One block with the pipe sentence, Rule 1: `vitest run || cat coverage/lcov.info | coveralls`;
    `cat coverage/lcov.info | coveralls`; `tsc && cat coverage/lcov.info | coveralls`;
    `vitest run && cat a | npm test`; `vitest run && cat list.txt | xargs node`;
    `vitest run && cat list.txt | /usr/bin/xargs node`; `vitest run && cat list.txt | env xargs node`;
    `vitest run && cat a | coveralls && cat b | codecov`; `vitest run && cat coverage/lcov.info | coveralls &`;
    `vitest run && cat coverage/lcov.info | coveralls & wait`;
    `vitest run && cat coverage/lcov.info | coveralls & echo ok`;
    `vitest run && cat coverage/lcov.info | coveralls && echo done & wait`;
    `tsc || vitest run && cat coverage/lcov.info | coveralls`;
    `start-server & vitest run && cat coverage/lcov.info | coveralls`;
    `(vitest run && cat coverage/lcov.info) | coveralls`; `! vitest run && cat coverage/lcov.info | coveralls`;
    `vitest run && { cat coverage/lcov.info | coveralls; } & wait`;
    `vitest run && if true; then cat a | coveralls; fi & wait`;
    `vitest run && while cat coverage/lcov.info | coveralls; do break; done & wait`;
    `vitest run && cat a >| log`; `vitest run && cat a |& coveralls`; and `vitest run`, a line feed,
    `cat coverage/lcov.info | coveralls`.
  - One block with the pipe sentence, the switches of Rule 2: `vitest run \' | tee log \'`;
    `vitest run $'a\'' | tee log \'`; `vitest run "$(echo '"')" | tee log "$(echo '"')"` and the same value with
    each substitution written between backticks; `vitest run "${x:-"'"}" | tee log "${x:-"'"}"`;
    `vitest run && cat coverage/lcov.info | coveralls --sha $(git rev-parse HEAD)`;
    `vitest run && cat <<END | coveralls`; `vitest run && cat coverage/lcov.info | coveralls # upload`;
    `echo # vitest run &&`, a line feed, `cat coverage/lcov.info | coveralls`; `echo # it's`, a line feed,
    `vitest run | tee log # it's`; the seven lines `cat <<EOF`, `a ' b`, `EOF`, `vitest run | tee log`, `cat <<E2`,
    `'` and `E2`, joined by line feeds; and the two JSON-escape values. The first is the JSON string text made of a
    double quote, `vitest run 'a`, a backslash, `u0027 | tee log `, a backslash, `u0027b'` and a closing double
    quote, which `JSON.parse` reads as `vitest run 'a' | tee log 'b'`. The second is a double quote, `vitest run `,
    a backslash, `"a`, a backslash, `u0022 | tee log `, a backslash, `u0022b`, a backslash, `"` and a closing double
    quote, which `JSON.parse` reads as `vitest run "a" | tee log "b"`.
  - One block with the pipe sentence on the diff-line reading only, where an escaped line feed is not decoded: the
    two values of AC-2 that hold a line feed.
  - One block with the skip-files sentence: `c8 --exclude dist vitest run` (from `c8 vitest run`), and
    `vitest run --exclude dist` (from `vitest run '--exclude' dist`).
  - No TI10: `vitest run '--exclude` (quotes that do not balance); `vitest run '--exclude' lib` (from
    `vitest run '--exclude' dist`); `vitest run --reporter=dot | tee log` (from `vitest run | tee log`, the fixture
    `pass-pipe-already-there`).
- **Fixtures for the decisions' values.** Each must-trigger value of decision 4 and the value whose quotes do not
  balance has a `block-` case directory for the diff lines and one with `base/` and `head/` texts; the existing
  `block-pipe-tee` may stand for the diff-line case of the first. The fixture `block-coverage-wrapper-exclude` and
  its entry in the documented limits of `packages/core/test/ti10-case-fixtures.test.ts` stay as they are.
- **No existing test is weakened, skipped or deleted** (AGENTS rule 4). The one pinned fixture that changes on
  purpose is `block-pipe-after-and-upload`: it is renamed, its entry leaves the documented limits of
  `ti10-case-fixtures.test.ts`, and the pull request body says why. Every other existing TI10 test and fixture passes
  unchanged. The PLAN searches for every other mention of the old folder name, and for every test that lists the
  fixture folder or pins the text of the docs this change edits, and lists each file it must change in its
  `## Files`. Read in this run: the folder name stands in `packages/core/test/ti10-case-fixtures.test.ts` and
  `docs/LIMITS.md` only; `ac-name-only-suite.test.ts` is not in this tree; AC-12 of `ac-fix-hints-pins.test.ts` no
  longer reads the fixture list.
- New fixtures are case directories, not top-level `.diff` files of the folder.
- Every core change ships with fixtures, must-trigger and must-not-trigger. Every criterion's test goes through
  `check()` and validates the report against the schema (`expectValidReport`). Golden files do not change. A fixture
  that holds `.only`, `.skip` or `pytest.mark.skip` text would follow the convention of its folder; none is needed.
- No new signal id, message code, sentence, report field, schema change, input, setting or dependency. Every TI10
  detail stays one fixed sentence: no script key, value, flag or quoted text reaches a signal or a message. So none of
  the pins for a new message code, a schema change or a new report field is touched, and the private product rules
  for a new check, code, input or field do not apply.
- The scan stays linear in the length of the value: the quote pre-pass and the scan are each one pass, and judging a
  pipeline looks at each of its commands once. A growth test measures with `measureGrowth` of
  `packages/core/test/growth.ts` and never asserts a fixed wall-clock budget.
- The core package stays pure: no file, process, network, clock or random access in `packages/core/src`.
- The repository checks itself with `test-integrity: block`. In a file whose text the signals keep (a test file, a
  source module, a workflow, a `package.json`, a pytest config), every added or removed line stays under 400
  characters; a long run-time string is built with `[...].join("")`, because the bundler folds `"a" + "b"` into one
  line of the dist. Markdown docs are not under this rule.
- **JSON escapes are spelled in words** (decision 9). The PLAN never writes a JSON escape as the escape itself: it
  says "a backslash, then `u0027`", as this SPEC does. The build assembles such a string from parts in a joined
  array, with the backslash made apart from the text after it, so that no tool on the way can decode it. The first
  run lost its escapes exactly this way.
- **A check for a forbidden character sequence reads only the lines the change adds** (decision 10), never a whole
  file: `docs/LIMITS.md` already holds a backslash followed by `u` on two lines outside the TI10 section (lines 155
  and 520, read in this run), and those lines are not part of this change.
- The docs say nothing the change makes false, the doc comments of `scanKinds` and `detectTI10` included.
  `docs/LIMITS.md` names what is still missed or still blocked, and nothing more. `CHANGELOG.md` gains its line under
  a heading Unreleased already has (`### Added`, `### Changed`, `### Fixed` or `### Security`; a new kind of `###`
  heading breaks `ac-release030-changelog-shape`).
- `packages/action/dist` is rebuilt with `pnpm build` and is part of the change; CI fails on a stale dist.
- The precision corpus is run only while the host load is under 25. TI10 must stay under 1 % false blocks, and the
  rate goes in the pull request body and in `docs/PRECISION.md`.
- Checks before the change is pushed: the vitest files it touches and `pnpm lint`; the full `pnpm test` once, only
  while the host load is under 25 (else wait up to 30 minutes for it to drop, then push and let CI judge).
- The work happens in this worktree only. The main checkout is never edited, its branch is never switched, and
  `npm install` is never run anywhere.
- The PLAN is written against today's tree and restates every rule, value and sentence of this SPEC in its own
  text, because the build reads the PLAN and never this SPEC.
- **Delivery** (the shared brief). The commit title is a conventional one that names the item, for example
  "fix: … (CORE-591)", and the commit message ends with the co-author trailer. The pull request is opened against
  `main`; its body states the problem, the change, the decisions taken (those of this run included), how it was
  verified, what `docs/LIMITS.md` still names, the reason for the changed fixture and the TI10 false-block rate of
  the corpus run, with "Part of CORE-585" and "Closes CORE-591", and ends with the generated-with line. The six
  required checks (`ci`, `Action pins`, `gitleaks`, `Analyze (javascript-typescript)`,
  `Socket Security: Project Report`, `Socket Security: Pull Request Alerts`) must pass and the code-scanning alerts
  of the pull request must be empty; a CodeRabbit review is not waited for, but its real findings are fixed. After
  a green report nothing more is pushed unless the orchestrator asks. The pull request is never merged by the run,
  nothing is pushed to `main` and no tag is created. If `main` moves and the pull request conflicts, the branch is
  rebased onto `origin/main`, the dist rebuilt, only the goldens that change on purpose regenerated, and the push
  made with `--force-with-lease`.

## Assumptions

- The Linear ticket CORE-591 was not read in this run: no reader for it was at hand. The decisions file
  (`/tmp/pharn-n6/N6-591.md`, final, with its items 7 to 12) and the shared brief (`/tmp/pharn-n6/BRIEF.md`) are
  taken as the whole intent. The archive of the first run (`/tmp/pharn-n6/stopped-runs/core-591-run1/`) was read for
  the design, as the decisions say.
- **Command substitution, parameter expansion and backticks (a decision of this run, on a point the decisions leave
  open).** Run in this run under `sh`, bash, dash and zsh: `false "$(echo '"')" | true "$(echo '"')"` exits 0, and so
  do its backtick twin and `false "${x:-"'"}" | true "${x:-"'"}"`. The pipe is real in each, while a pre-pass that
  pairs quotes from left to right reads it as single-quoted text, and each value gives the pipe sentence today. So
  these spellings leave the value to the old reading. That blocks no value that passes today. Its cost: an honest
  message such as `echo "took $(date) | ok"` keeps its block.
- **A here-document and a comment (a decision of this run).** Run in this run under the same four shells:
  `echo # it's`, a line feed, `false | true # it's` exits 0. Decision 8 switches the pipe excusal off for both forms;
  with the quote reading left on, a quote character in a comment or in a here-document body would hide a real pipe.
  So both leave the value to the old reading, which includes decision 8's rule.
- **Words added to decision 8's list.** `{`, `}`, `elif` and `coproc` come from the last plan of the first run, which
  the decisions call sound apart from its three findings. So do the list rule for a single `&` (decision 8 names the
  pipeline; the list that holds it is the stricter reading), the `>|` and `|&` rule, the empty-command rule and the
  exclusion of a test run reached from a single `&`. Each only keeps a block that today's reading gives.
- **Round brackets and control words switch only the pipe excusal off**, as decision 8 says; the quote reading stays
  on for such a value. Run in this run: the `sh` of macOS, bash and dash read a quote character inside a subshell,
  an `if`, a `case` arm and `(( … ))` as a quote, so no disagreement with the pre-pass was found there. zsh does not
  inside `(( … ))`, and npm does not run scripts with zsh.
- "Today's reading exactly" for quotes that do not balance is read as the whole old reading, the pipe rule
  included. With only the quote model switched off, Rule 1 would excuse `vitest run && echo 'a | b`, and the
  decisions pin that value to today's result.
- "Not escaped by a backslash" is read as the shell reads double quotes: a backslash escapes the next character, so
  `"a\\"` is a closed run.
- The rule on a backslash followed by `u` is read as a rule on the value, on both readings. Decision 7 names the
  diff-line reading; on the scripts object such a value is rare, and the rule only leaves it to today's reading
  there.
- **Base and head.** The comparison rule is the one of the first run's last plan. It has a price that this SPEC
  accepts and `docs/LIMITS.md` names (AC-8): an honest edit of a script whose pipe was excused at base into a value
  whose pipe is not excused (a `# upload` comment added, `--sha $(git rev-parse HEAD)` added, a second upload after
  `;`) blocks, where today the base pipe accounts for it. Each such head value blocks today when it is added to a
  script without a pipe.
- **What gets looser inside the two forms**, read in this run; each gives the pipe sentence today and nothing after
  the change, and `docs/LIMITS.md` names the first two. A command string handed to a shell is one quoted word
  (`sh -c 'vitest run | tee log'`). A command that only names a runner opens the excused shape
  (`echo vitest && cat a | tee b`), because "runs tests" is today's word test. After an excused pipeline, a `;` and
  a command other than `echo`, `exit 0`, `true` or `:` passes (`… | coveralls; ls`), as `vitest run; ls` passes
  today.
- A quote character inside a run of the other kind stays in the word (`"it's"`), as do the characters after a
  backslash inside double quotes. Whether an empty quoted run alone is a word, and whether the mocha test for `-t`
  reads the value with or without its quotes, are the PLAN's choices; no criterion depends on them.
- `vitest run '--exclude=src/a.test.ts'` gives the path-pattern sentence today, from the positional reading, which
  this change does not touch. AC-7 therefore asks only that the skip-files sentence is among its signals.
- The must-trigger values that hold today are Constraints, not criteria, because a criterion must fail before the
  build. AC-4 pins the stricter rules test-first all the same: over a base whose pipe the change excuses, each of its
  head values gives no TI10 today and one block after the change.
- The corpus run depends on the host load and on reaching github.com through git, and its numbers are not known
  before the build, so no acceptance criterion pins it. When the build cannot run it, the orchestrator runs it
  before the merge and adds the rate to `docs/PRECISION.md` and the pull request body.
- The delivery rules of the shared brief that no stage of this run carries out (pushing, the six required checks,
  never merging) stay with the orchestrator. The brief's rules for direct-fix agents (a patch script and a wait for
  its marker) are for agents outside a loop run and are not restated. The brief gives the co-author trailer as
  `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`; where the committing session's own attribution rule
  names another model, that session's rule decides.
- The TI10 row of `docs/output.md` ("a piped command") is not listed in the decisions and is left as it is unless
  the PLAN finds that the change makes it false.
- `package.json` has a `test` script (`vitest run`), so the tests of these criteria have a runner. No criterion is
  verified end to end.
