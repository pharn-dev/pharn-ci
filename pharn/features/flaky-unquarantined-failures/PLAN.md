---
spec_id: flaky-unquarantined-failures
spec_content_hash: 0dae81ae877dda904bd07c330ca7c3e698e464f775d38933e7071f536de87038
applied_lessons: none
---

## Approach

ADVISORY: model work, read against the live repository this run.

The ids of failed tests that are not quarantined are known inside `tallyJunit`
(`packages/core/src/junit/flaky.ts`). It loops over every case, and today it keeps only the quarantined ids. The
change follows the path `quarantined` already takes:

1. **Tally (core).** `FlakyTally` gets `unquarantinedIds: string[]`: the distinct ids of the failed and errored cases
   that are not on the list, sorted with `byCodeUnit` from `text.ts`, with no cap. They are collected in the same loop
   as `quarantinedIds`: a `Set`, then `[...set].sort(byCodeUnit)`. The ids are `testCase.id` as given, so there is no
   second normalisation, cut or hash. A test that fails in two files is in the set once. The counts do not change.
2. **Report object (core).** `junitReport` adds `unquarantined: tally.unquarantinedIds.slice(0, FLAKY_UNQUARANTINED_CAP)`
   as the last key of `flaky`, after `unquarantinedFailures`, and only when the list is not empty (a conditional
   spread). A report with no failed test outside the list therefore has no key and keeps the same bytes. A new exported
   constant `FLAKY_UNQUARANTINED_CAP = 200` sits beside `FLAKY_QUARANTINED_CAP`. No message is added and no message
   text changes, so the verdict is untouched.
3. **Type and copy (core).** `ReportFlaky` in `report.ts` gets `unquarantined?: string[]`, with doc text in the style
   of `quarantined`. `buildReport` copies `flaky` today with `quarantined: [...]`. It also copies `unquarantined` into
   a new array when the key is present, through a conditional spread (`exactOptionalPropertyTypes` is on in
   `tsconfig.base.json`), so the key's position stays after `unquarantinedFailures`.
4. **Schema.** `schema/report.v2.json` `flaky.properties` gets
   `"unquarantined": { "type": "array", "items": { "type": "string" }, "minItems": 1, "maxItems": 200 }`, placed
   after `unquarantinedFailures`. `required` stays as it is. The `flaky` description gets one sentence in the style of
   `quarantined`'s, for example: "unquarantined (since 0.13.0) lists the distinct ids of the other failed tests,
   sorted, at most 200, and is absent when every failed test is quarantined or none failed." The items get no
   `maxLength`. `quarantined` has none, and the upload's redaction (`[redacted:S0x]`) could make a short secret span in
   an id longer, so an item limit there could make the uploaded copy invalid. The item limit is `"type": "string"` and
   the length limits are `minItems` and `maxItems`.
5. **Markdown (core).** In `render/markdown.ts`:
   - `flakyOf` also refuses a present `unquarantined` that is not an array of strings. It returns `null`, so the whole
     section is left out, as it is for a malformed `quarantined`. A hand-built bad value is therefore never rendered.
   - `flakyLines` inserts the new block right after the counts line and its blank line, before the quarantined block.
     It uses a new constant `UNQUARANTINED_ROWS = 20` and ignores `maxRows`. For a list `ids` with `n = ids.length > 0`:

     ```text
     <details><summary>{countOf(n, "failed test", "failed tests")} not quarantined</summary>

     - {code(id)}            ← one line per id, the first 20, in the field's order
     - _…and {n - 20} more not shown; report.json lists them._   ← only when n > 20

     </details>

     ```

     `code()` is the helper the quarantined list already uses. It turns a backtick into `'`, escapes `|` as `\|`, and
     replaces a line break or other control character with U+FFFD, while `<` stays literal inside the span. Each id is
     therefore exactly one code span on one line. With 25 ids the summary reads
     `25 failed tests not quarantined` and the last line `- _…and 5 more not shown; report.json lists them._`. With 1
     id it reads `1 failed test not quarantined` and there is no last line. The numbers come from the field's length
     (SPEC Assumptions). The counts line, the quarantined block and the closing sentence keep their current form.
6. **Adapters.** No change. The CLI (`check --junit`, `--quarantine-file`) and the Action (`junit-paths`, the app's
   list) both call `check()`, which passes `junitReport(...).flaky` through `buildReport`. The upload bundle
   (`upload/bundle.ts`) copies the whole report with `JSON.parse(JSON.stringify(...))` and runs `redactLeaves` over
   every string, so the ids get the same redaction as `quarantined`. `withUploadOutcome` spreads `report.flaky`, so the
   key survives. No other copy of `flaky` is built for the upload (read this run). `pharn-ci test` uses only the
   tally's counts and `junitReport(...).messages`, so its exit code and stderr do not change.
7. **Docs, changelog, dist.** `docs/output.md` (the `flaky` paragraph), `docs/checks/flaky-tests.md` (the Quarantine
   paragraph: the block, the 20/200 limits, and the listed id being the one to put on a quarantine list),
   `CHANGELOG.md` (one line under the existing Unreleased `### Added`), `SECURITY.md` and `docs/THREAT-MODEL.md`
   (statements that become untrue, see Risks), and `packages/action/dist/index.js` rebuilt with `pnpm build`.

Existing fixtures already hold the AC-3 case: `fixtures/junit/failing.xml` has two failures, and
`fixtures/junit/quarantine-one.json` (or the Action envelope's `quarantine: ["api.users::creates a user"]`) lists one
of them. The unlisted id is then `api.orders::cancels an order`. AC-1 and AC-2 build their larger inputs inline. No new
fixture file is needed, so none is planned. An AC test cannot rely on a fixture the build would add, because
`/pharn-test` writes the tests before the build.

## Applied lessons

- none: `check-lessons-index.mjs --verdict` printed `NO_CANON`. This project has no promoted lessons in
  `pharn/memory-bank/lessons-learned.md`, so there was nothing to read.

## Steps

- `packages/core/src/junit/flaky.ts`: add `unquarantinedIds` to `FlakyTally` and collect it in `tallyJunit`. Add
  `FLAKY_UNQUARANTINED_CAP = 200`. Emit `unquarantined` in `junitReport` only when it is not empty, as the last key.
  Update the doc comments.
- `packages/core/src/report.ts`: add `unquarantined?: string[]` to `ReportFlaky` with its doc text, and copy it in
  `buildReport` through a conditional spread.
- `schema/report.v2.json`: add the property after `unquarantinedFailures` and the description sentence. Leave
  `required` and every other key untouched.
- `packages/core/src/render/markdown.ts`: add the validation in `flakyOf`, the `UNQUARANTINED_ROWS` constant and the
  block in `flakyLines`, using `code()` and `countOf()`. Update the doc comment of `flakyLines`.
- Update the existing tests whose expected values change on purpose (reasons in `## Files`). Each change only adds
  the new key or block, and no assertion is removed or loosened.
- Add the build's own non-AC coverage to `packages/core/test/junit-check.test.ts`: a hand-built `unquarantined: [1]`
  leaves the section out, as `quarantined: [1]` does today; a report with no unquarantined failure (every failure
  listed) has no `unquarantined` key and no not-quarantined block.
- Docs: `docs/output.md`, `docs/checks/flaky-tests.md`, `SECURITY.md` (row "JUnit XML the test step wrote" in Data
  handling), `docs/THREAT-MODEL.md` (row A9), and `CHANGELOG.md` (one line under Unreleased `### Added`, for example:
  "The Flaky section lists the failed tests that are not quarantined, at most 20 by id in a collapsed block, and the
  report holds up to 200 of their ids in the new optional `flaky.unquarantined` (CORE-419)").
- Run `pnpm build` (rule 7) and commit only `packages/action/dist/index.js` from it. `typescript.js` does not change.
- Run `pnpm test` in full and `pnpm lint`. Every changed line in a test or source file stays under 400 characters.

## Files

- `packages/core/src/junit/flaky.ts` — `FlakyTally.unquarantinedIds` (distinct, `byCodeUnit`-sorted, uncapped), `FLAKY_UNQUARANTINED_CAP = 200`, and `flaky.unquarantined` emitted by `junitReport` only when not empty, as the last key
- `packages/core/src/report.ts` — `ReportFlaky.unquarantined?: string[]` with doc text; `buildReport` copies it into a new array through a conditional spread
- `schema/report.v2.json` — optional `flaky.unquarantined` (array of strings, `minItems` 1, `maxItems` 200) after `unquarantinedFailures`, and one sentence in the `flaky` description; `required` unchanged
- `packages/core/src/render/markdown.ts` — `flakyOf` refuses a non-string-array `unquarantined`; `flakyLines` renders the collapsed not-quarantined block (20 ids, `code()` spans, "…and N more not shown" line) right after the counts line
- `packages/core/test/junit-check.test.ts` — intentional pin changes: the whole `flaky` object of "fills flaky from the parsed files…" gains `unquarantined: ["io.read::reads a stream", "math.add::adds <negative> numbers & zero"]`, and the exact Flaky section text of "shows the counts and the quarantined ids…" gains the not-quarantined block before the quarantined one. Both fixtures have two failures outside the list. New cases: a malformed `unquarantined` leaves the section out, and an all-quarantined run has no key and no block
- `packages/core/test/junit-results.test.ts` — intentional pin change: the whole `tallyJunit` object gains `unquarantinedIds: ["api.orders::cancels an order", "io.read::reads a stream", "math.add::adds <negative> numbers & zero"]`, because the tally now carries them
- `packages/action/test/junit-action.test.ts` — intentional pin change: the whole `flaky` object of "reads the junit-paths glob…" (no quarantine list, two failures) gains `unquarantined: ["api.orders::cancels an order", "api.users::creates a user"]`
- `docs/output.md` — the `flaky` paragraph names `unquarantined` (up to 200 ids, absent when none)
- `docs/checks/flaky-tests.md` — the Quarantine paragraph: the section's not-quarantined block (at most 20 ids, the rest counted), the listed id is the one to put on a quarantine list, and the `flaky` object holds up to 200 such ids
- `SECURITY.md` — Data handling row "JUnit XML the test step wrote": the report, the comment and the summary also get the ids of failed tests not on the list (up to 200 in the report, 20 in the comment); the upload carries them redacted like every report string
- `docs/THREAT-MODEL.md` — row A9: test names reach `flaky.quarantined`, `flaky.unquarantined` and the comment only for failed tests, as code spans (no longer "only for quarantined failures")
- `CHANGELOG.md` — one line under the existing Unreleased `### Added` heading
- `packages/action/dist/index.js` — rebuilt bundle (AGENTS.md rule 7)

### Explicitly not touched

- `packages/core/src/check.ts` — already passes `junitReport(...).flaky` into `buildReport` unchanged
- `packages/core/src/upload/bundle.ts` — already copies and redacts the whole report; no `flaky` copy of its own
- `packages/core/src/upload/outcome.ts` — spreads `report.flaky`, so the new key survives
- `packages/cli/src/main.ts` — `check --junit` and `--quarantine-file` already reach `check()`
- `packages/cli/src/testCommand.ts` — the `pharn-ci test` wrapper's exit code and stderr stay as they are (non-goal)
- `packages/action/src/run.ts` — `junit-paths` and the app's quarantine list already reach `check()`
- `packages/cli/test/test-command.test.ts` — its whole `flaky` comparison has every failure quarantined, so no key is added
- `packages/core/test/ac-fpbu-dependencies-flaky.test.ts` — compares counts only
- `packages/core/test/junit-docs.test.ts` — only checks that the `flaky` description is a string
- `README.md` — the "lists what failed" sentence stays (SPEC non-goal)
- `docs/upload.md` — still true: `report.json` is the report with every string redacted
- `fixtures/junit/failing.xml` — reused as it is by the AC-3 test
- `fixtures/junit/quarantine-one.json` — reused as it is by the AC-3 test
- `packages/action/dist/typescript.js` — sha256-pinned; unchanged by this build

## Acceptance mapping

- AC-1 (unit): `tallyJunit` collects the distinct unlisted failed and errored ids in a set, so a test failing in two
  files appears once, and sorts them with `byCodeUnit`. `junitReport` slices to 200 and never includes a listed id
  (the `listed.has` branch). `buildReport` copies the field, and the schema accepts it (`maxItems` 200), so
  `expectValidReport` passes for both reports.
- AC-2 (unit): `flakyLines` renders one `<details>` block after the counts line. The summary is
  `25 failed tests not quarantined` or `3 failed tests not quarantined`. It lists the first 20 ids as
  `- ` + `code(id)`, where `code()` replaces the backtick and the line break and escapes `|`, so `<img src=x>` stays
  inside a span. The last line `- _…and 5 more not shown; report.json lists them._` appears only when there are more
  than 20.
- AC-3 (integration): no adapter change is needed. The CLI `check --junit … --quarantine-file quarantine-one.json`
  and the Action with `junit-paths` and the envelope's one-id list both reach `check()`, which writes
  `flaky.unquarantined: ["api.orders::cancels an order"]`. The same renderer produces the CLI's markdown and the job
  summary. The upload bundle copies the report with the field, which a redaction leaves as it is because the id holds
  no secret shape. The exact block text for this fixture is:

  ```text
  <details><summary>1 failed test not quarantined</summary>

  - `api.orders::cancels an order`

  </details>
  ```

## Risks & open questions

- **SPEC's named pins, checked this run.** `ac-precision-v030-schema.test.ts` AC-9 now reads only the TI15 code row.
  `ac-py-index-docs.test.ts` AC-19 pins only `report.v1.json`. `ac-test-sources-docs.test.ts` does not exist in this
  checkout. `ac-pyparity2-unchanged.test.ts` is at `packages/action/test/`, and its AC-20 checks that the committed
  dist is a fresh bundle, which the `pnpm build` step keeps green. CORE-132 removed the byte pins of `report.v2.json`
  and `report.ts`. None of these therefore needs editing. The pins that do change are the three test files named in
  `## Files`, and the PR body repeats their reasons.
- **Docs beyond the SPEC's list.** `SECURITY.md` (Data handling) and `docs/THREAT-MODEL.md` row A9 both say test ids
  reach the report and comment "only for quarantined failures", which this change makes untrue. The SPEC's
  Constraints ask for the SECURITY.md correction when it is needed, and AGENTS.md's threat-model rule covers the A9
  wording. Both edits only make existing sentences true. No new surface row is planned: no new input is parsed and no
  new place is written.
- **Version in the schema description.** "since 0.13.0" assumes the next release is 0.13.0 (`package.json` is 0.12.0).
  The build should copy whatever form the newest unreleased schema additions use. If none states a version, it drops
  the parenthesis.
- **Block placement.** The block comes before the quarantined block, so the failures a reviewer has to act on come
  first. AC-2 only requires it after the counts line.
- **Malformed `unquarantined`.** The whole Flaky section is left out, as for a malformed `quarantined`. SPEC
  Assumptions leave this choice to the PLAN.
- **pharn.dev** is assumed to accept the extra optional field (SPEC Assumptions); it was not checked from this repository.
