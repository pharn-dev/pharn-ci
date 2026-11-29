---
spec_id: text-truncated-blocks-all-files
spec_content_hash: "040fd0607e86195565353899e31bfc5f586de889fc6de91cd1aee8ec770ccbee"
applied_lessons: none
---

## Approach

ADVISORY (model work). CORE-407: in mode `block`, `TEST_INTEGRITY_TEXT_TRUNCATED` becomes an error whenever it names at
least one file, instead of only when one of the named files is a modified JS/TS, Python or Go test file.

Live state read this run:

- `packages/core/src/check.ts` (around lines 486-494) computes two lists from the parsed diff:
  `textTruncatedFiles = textCutSignalFiles(...)` (every cut file a signal reads: test files in JS/TS, Python and Go,
  added or modified; workflows; a modified or renamed `package.json`; pytest config files; JS/TS/Python source files;
  the pharn-ci config in use) and `textTruncatedTestFiles = textCutModifiedTestFiles(parsedDiff)` (the subset that are
  modified test files). Both pass to the report builder (around lines 702-703).
- `packages/core/src/report.ts` (around line 760) adds the message when `textTruncatedFiles` is not empty and the mode
  is not `off`, at level `error` only when the mode is `block` and `textTruncatedTestFiles` is not empty.
- `packages/core/src/signals/signalFiles.ts` holds both selectors. `textCutSignalFiles` already skips deleted files,
  binary entries, an added `package.json` and files no signal reads, which is the set the SPEC keeps unnamed.
  `textCutModifiedTestFiles` is used only by `check.ts` (grep over `packages`, `docs` and `scripts` this run: only
  `check.ts`, `report.ts` and `signalFiles.ts` mention it or `textTruncatedTestFiles`; it is not exported from the
  core index).
- `packages/core/src/acceptLabel.ts` `isLiftableUnreadableError` already lowers every `TEST_INTEGRITY_TEXT_TRUNCATED`
  error, whatever file it names, and `acceptLabelApplies` already asks for the label on any such error. So AC-3 needs
  no change there, and the Action (`packages/action/src/accept-label.ts`) needs no source change.
- `verdictOf` in `report.ts` turns an `error` message into verdict `fail`, so AC-1 and AC-2 follow from the level.

The change is therefore one rule: the level is `error` when the mode is `block` and the cut list is not empty. The
modified-test-file subset loses its only reader, so it is removed (the `textCutModifiedTestFiles` function, the
`textTruncatedTestFiles` build input and its computation in `check.ts`) rather than left as dead code. The message
code, its text, its fix hint (`packages/core/src/fix/table.ts`, untouched) and the Report v2 schema do not change. The
level stays a pure function of the parsed diff and the mode (AGENTS.md rule 1). Mode `warn` keeps `warn` and mode
`off` gives no message: both branches stay as they are.

Docs: the three passages AC-5 names and the sentence AC-6 names are rewritten, plus the other sentences that state the
old rule (SPEC Assumptions: `docs/LIMITS.md` section 2, and the doc comments in `report.ts` and `signalFiles.ts`). To
keep the AC-5 test and the build in agreement, each of the three AC-5 passages should carry these words:

- "error in mode `block` for every file it names" (or "an error for every file it names" next to mode `block`),
- "accept label" and "mode `warn`", given as the ways past a cut generated file (the passage should say "generated
  file"),
- never the word "exclude" (in any form) and never ".gitattributes".

How the AC-5 test is expected to find each passage (so the build keeps these anchors):

- `docs/LIMITS.md` section 8: the list item that starts with `- **The diff.**` under `## 8. Size limits`, up to the
  next `- **` item.
- `docs/output.md`: the table row that starts with ``| `TEST_INTEGRITY_TEXT_TRUNCATED` |``.
- `docs/checks/test-integrity.md`: the paragraph (blank-line delimited) that holds "5000 changed lines". This is the
  same paragraph as the AC-6 sentence, which today begins "An added JS/TS test file and a file already out of reach
  on both sides". It must now say that an added JS/TS test file that cannot be read stays a warning, and that an added
  test file cut past 5000 changed lines is an error in mode `block`. That paragraph must not gain the word "exclude"
  or ".gitattributes".

## Applied lessons

- none: `check-lessons-index.mjs --verdict` printed `NO_CANON`, because this project has promoted no lessons to
  `pharn/memory-bank/lessons-learned.md` yet.

## Steps

- `packages/core/src/report.ts`: in the `TEST_INTEGRITY_TEXT_TRUNCATED` block, set the level to
  `testIntegrity?.mode === "block" ? "error" : "warn"` (the block already runs only when `cut.length > 0` and the mode
  is not `off`). Remove the `textTruncatedTestFiles` field from the build input type. Rewrite the `textTruncatedFiles`
  doc comment: a warn message unless the mode is off, an error in mode `block` for every file it names, which the
  accept label lowers to a warning.
- `packages/core/src/check.ts`: delete the `textTruncatedTestFiles` computation and its comment, the
  `textTruncatedTestFiles` property passed to the report builder, and the `textCutModifiedTestFiles` import. Update
  the comment above `textTruncatedFiles` to say that in mode `block` the message is an error for every cut file it
  names (a change can pad any file a signal reads past the bound to hide a finding).
- `packages/core/src/signals/signalFiles.ts`: delete `textCutModifiedTestFiles` and its doc comment. Leave
  `textCutSignalFiles` as it is, so the named set does not change (SPEC Constraints). Remove any import that only the
  deleted function used. If its doc comment states the level, bring it in line too.
- `packages/core/test/ac-unreadable-fails-level-table.test.ts`: change the `errorInBlock` of the two
  `TEST_INTEGRITY_TEXT_TRUNCATED` rows "an added test file" (`src/cutnew.test.ts`) and "a source file" (`src/app.ts`)
  from `false` to `true`. Reword the AC-15 test title so it says "for every cut file" instead of "for a cut modified
  test file". This is the intended output change the SPEC Assumptions name, not a weakened test: the PR description
  must say so (AGENTS.md rule 4). The `TEST_INTEGRITY_INDEX_UNAVAILABLE` rows are not touched.
- `packages/core/test/ac-text-truncated.test.ts`: update only the header comment (and the inline CORE-69 comment) that
  states the old rule. Leave every assertion as it is: they all still hold.
- `docs/LIMITS.md` section 8, the `- **The diff.**` bullet: replace "(`warn`, or `error` in mode `block` for a JS/TS,
  Python or Go test file the change modifies)" with wording that says the message is a warning, and an error in mode
  `block` for every file it names, not only a modified test file. Add a sentence: a cut generated file (a generated
  source file or workflow) fails `block` on every pull request that changes it past the cut. The ways past it are the
  accept label, applied by a reviewer who is not the PR author (Action only), and mode `warn`. Do not use the word
  "exclude" and do not mention `.gitattributes` in that bullet.
- `docs/LIMITS.md` section 2 (around line 1133): rewrite "`TEST_INTEGRITY_TEXT_TRUNCATED` is an error in mode `block`
  when a JavaScript, TypeScript, Python or Go test file the change modifies has more than 5000 changed lines" so it
  says the message is an error in mode `block` for every file it names (section 8 lists them). Leave the rest of the
  bullet as it is.
- `docs/output.md`: in the `TEST_INTEGRITY_TEXT_TRUNCATED` row, replace "(`warn`, or `error` in mode `block` for a
  JS/TS, Python or Go test file the change modifies, which the accept label lowers to `warn`; not in mode `off`)" with:
  `warn`, or an error in mode `block` for every file it names, which the accept label lowers to `warn`; a cut generated
  file gets past only with the accept label or mode `warn`; not in mode `off`. Keep the row on one line, a valid table
  row with the same column count.
- `docs/checks/test-integrity.md`, the paragraph with "5000 changed lines": rewrite the clause "and so is a JS/TS,
  Python or Go test file the change modifies that has more than 5000 changed lines; the accept label lowers both" so
  it says that any file the message names (a test file in JS/TS, Python or Go, modified or added, a workflow, a
  modified `package.json`, a pytest config file, a source file or the pharn-ci config) with more than 5000 changed
  lines makes `TEST_INTEGRITY_TEXT_TRUNCATED` an error in mode `block`, and that the accept label lowers both. Rewrite
  the sentence beginning "An added JS/TS test file and a file already out of reach on both sides" so it says that an
  added JS/TS test file that cannot be read stays a warning, and so does a file already out of reach on both sides,
  while an added test file cut past 5000 changed lines is an error in mode `block`. Add that a cut generated file gets
  past `block` only through the accept label or mode `warn`. No "exclude" and no ".gitattributes" in this paragraph.
- `CHANGELOG.md`: under `## [Unreleased]`, `### Changed`, add one line (CORE-407):
  `TEST_INTEGRITY_TEXT_TRUNCATED` is now an error in mode `block` for every file it names (a workflow, a source file,
  `package.json`, a pytest config file, the pharn-ci config, an added test file), not only for a modified test file.
  The accept label still lowers it to a warning, and mode `warn` keeps it a warning.
- `packages/action/dist/index.js`: run `pnpm build` (AGENTS.md rule 7) so the committed Action bundle carries the
  changed core. `packages/action/dist/typescript.js` is expected to come out unchanged. If the build rewrites it, that
  is unexpected: report it, and do not keep that change.
- Run `pnpm test` and `pnpm lint`. Format only the changed files, named one by one.

## Files

- `packages/core/src/report.ts` — the `TEST_INTEGRITY_TEXT_TRUNCATED` level is `error` in mode `block` whenever the cut list is not empty; the `textTruncatedTestFiles` input is removed; doc comments updated
- `packages/core/src/check.ts` — drop the `textTruncatedTestFiles` computation, its pass-through and the `textCutModifiedTestFiles` import; update the comment
- `packages/core/src/signals/signalFiles.ts` — delete `textCutModifiedTestFiles` and its doc comment; `textCutSignalFiles` unchanged
- `packages/core/test/ac-unreadable-fails-level-table.test.ts` — the cut added test file and the cut source file rows now expect `error` in mode `block`; test title reworded (intended output change)
- `packages/core/test/ac-text-truncated.test.ts` — header comment and inline CORE-69 comment brought in line with the new rule; assertions unchanged
- `docs/LIMITS.md` — section 8 `The diff.` bullet and the section 2 bullet state the new level, the accept label and mode `warn` as the ways past a cut generated file
- `docs/output.md` — the `TEST_INTEGRITY_TEXT_TRUNCATED` row states the new level and the ways past a cut generated file
- `docs/checks/test-integrity.md` — the paragraph about files cut past 5000 changed lines, including the added-test-file sentence (AC-6)
- `CHANGELOG.md` — one line under Unreleased, Changed (CORE-407)
- `packages/action/dist/index.js` — rebuilt with `pnpm build` (AGENTS.md rule 7)

### Explicitly not touched

- `packages/core/src/acceptLabel.ts` — already lowers every `TEST_INTEGRITY_TEXT_TRUNCATED` error and asks for the label on any such error
- `packages/action/src/accept-label.ts` — no change; it follows `acceptLabelApplies`
- `packages/core/src/fix/table.ts` — the fix hint does not change (SPEC non-goal)
- `packages/core/src/diff/unified.ts` — the 5000-line and 400-character caps do not change (SPEC non-goal)
- `packages/core/src/injection/messages.ts` — `INJECTION_TEXT_TRUNCATED` is out of scope
- `schema/report.v2.json` — no schema change (AGENTS.md rule 2)
- `docs/THREAT-MODEL.md` — row D5 already covers a `TEST_INTEGRITY_TEXT_TRUNCATED` error; no new input, write target or API call (SPEC Assumptions)
- `.agents/skills/pharn-ci-explain/references/codes.md` — vendored from the pharn-dev skills update (SPEC non-goal)
- `packages/action/dist/typescript.js` — the vendored, sha256-pinned TypeScript; expected to stay unchanged
- `packages/core/test/ac-unreadable-fails-mode-warn.test.ts` — mode `warn` is unchanged, so the test still holds
- `packages/core/test/ac-unreadable-fails-mode-off.test.ts` — mode `off` is unchanged, so the test still holds
- `packages/core/test/ac-unreadable-fails-truncated.test.ts` — the modified-test-file error still holds
- `packages/core/test/ac-unreadable-fails-accept.test.ts` — the accept-label lowering still holds

## Acceptance mapping

- AC-1 → `report.ts` now gives `error` in mode `block` for any non-empty cut list. `textCutSignalFiles` already names
  a cut `.github/workflows/ci.yml`, `src/app.ts`, modified `package.json`, `pyproject.toml` and `.pharn/ci.yml` (the
  default config path). The error makes `verdictOf` return `fail`. Tested in the new
  `packages/core/test/ac-cut-blocks-all-files.test.ts`.
- AC-2 → the same rule covers an added `src/cutnew.test.ts`, which `textCutSignalFiles` already names (test file in
  TS, not deleted). Same test file.
- AC-3 → `acceptTestIntegrity` already lowers every `TEST_INTEGRITY_TEXT_TRUNCATED` error to `warn`, recomputes the
  verdict and sets `testIntegrity.accepted`. Once the workflow message is an error before acceptance, the criterion
  holds. Same test file.
- AC-4 → `textCutSignalFiles` already skips entries with `binary: true`, so only `src/app.ts` is named, now at
  `error`. The test passes `diff: { parsed: [...] }` to `check()`. Same test file.
- AC-5 → the docs Steps above rewrite the three passages with the agreed words and keep their anchors. Tested in the
  new `packages/core/test/ac-cut-blocks-all-files-docs.test.ts`, which reads the docs inside the test body.
- AC-6 → the rewritten added-test-file sentence in `docs/checks/test-integrity.md`. Same docs test file.

## Risks & open questions

- Higher block rate: a repository with a generated source file, workflow or `package.json` that a pull request
  changes by more than 5000 lines now fails `block` on that pull request until a reviewer applies the accept label
  (Action) or the mode is `warn`. The CLI has no accept label, so a `pharn-ci check` run in mode `block` exits 1 there.
  This is the fail-closed behavior the SPEC asks for. The docs must say so plainly, and the PR description should call
  it out. Nobody has measured how often it fires (a SPEC non-goal).
- Removing `textCutModifiedTestFiles` and the `textTruncatedTestFiles` input: grep found no other user, but `pnpm lint`
  (typecheck) is the backstop. If a user turns up in a package outside `packages/core`, the build should report it, not
  widen the scope by itself.
- Other existing tests may cut a non-test file in mode `block` and assert a verdict that is not `fail`. A grep of the
  tests that build 5000+ line diffs in `block` found none that assert this (`ac-signal-precision-ti11-linear` cuts a
  workflow but asserts only TI11; `ac-e1-precision` cuts only deleted files, which stay unnamed). `/pharn-regress` runs
  the full suite. If a test outside `## Files` breaks because of the intended level change, that is a plan gap to
  report, never a reason to weaken the test.
- The AC-5 test checks wording by substring, so it depends on the build using the agreed words and anchors listed
  under Approach. Grill should confirm the AC-5 test and those words match.
