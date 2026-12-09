---
spec_id: flaky-unquarantined-failures
state: Approved
spec_content_hash: 0dae81ae877dda904bd07c330ca7c3e698e464f775d38933e7071f536de87038
approved_by: model
spec_template: pharn-default@sha256:0ac964d307ef33dc333d1eae764877b6ea5ae4006fe3fcad4dc54ed58a0478a4
spec_kind: quick
---

## Intent

N3 (CORE-419). The README says that with `junit-paths` pharn-ci "lists what failed". Today the **🧫 Flaky** section
gives the counts and lists only the quarantined tests that failed. A failed test that is not on the quarantine list,
the one a reviewer has to act on, is counted and never named: the reader of the pull request comment or the job
summary has to open the test log to learn which test failed, and the report does not hold its id either.

The person reading the comment wants to see which tests failed and are not quarantined, by the id the report uses, so
they can go to the test, or put that exact id on a quarantine list. The behaviour changes to match the README sentence;
the README sentence stays as it is.

## Scope

**In scope:**

- A new optional report field, `flaky.unquarantined`: the distinct ids of the failed tests (a failure or an error) that
  are not on the quarantine list, in code-unit order, at most 200. It is optional in `schema/report.v2.json` (an
  additive change, with the item and length limits and a description in the style of `quarantined`) and in the report's
  TypeScript type.
- The Flaky section of the markdown: after the counts line, a collapsed block that lists the failed, not quarantined
  tests, at most 20 ids, each id as one inert code span, then how many more there are.
- Every path that builds the report carries the field: the CLI (`check --junit`, with or without
  `--quarantine-file`), the Action (`junit-paths`), and the report the Action uploads, where the ids get the redaction
  every other string of the uploaded report gets.
- Fixtures and tests: a JUnit fixture with one failure that is not quarantined, whose id the rendered markdown shows;
  an id that holds Markdown and HTML; the 20-id cap of the section and the 200-id cap of the field.
- Documentation: the field in `docs/output.md`; in `docs/checks/flaky-tests.md`, what the section shows and that a
  listed id is the one to put on a quarantine list; one line under Unreleased in `CHANGELOG.md`, under the existing
  `### Added` heading; `packages/action/dist` rebuilt.

**Out of scope (non-goals):**

- The verdict. Test results never change it, and this change does not either.
- The quarantined list of the section, the counts line and the closing sentence: they keep their current form.
- The README sentence, the test id's form (normalisation, the 500-unit cut with its hash suffix) and the meaning of the
  existing `flaky` counts.
- A new message code, a required field, or any removal, rename or retype in `schema/report.v2.json`.
- The `pharn-ci test` wrapper: its exit code and its stderr summary are not changed.
- Naming passed or skipped tests, a failure's message or output, or anything else of the JUnit files.
- How pharn.dev stores or shows the field (the app is another repository).
- A new dependency.

## Acceptance Criteria

- **AC-1** Given JUnit results in which several tests failed or errored, some of them on the quarantine list and some
  not, one of the unlisted ones failing in two files, and a second set of results with more than 200 distinct failed
  ids that are not on the list When `check()` builds the report of each Then the first report's `flaky.unquarantined`
  holds exactly the ids of the failed and errored tests that are not on the list, each once, in code-unit order, with
  no quarantined id among them, the second report's `flaky.unquarantined` holds exactly the first 200 of its ids in
  code-unit order, and both reports validate against `schema/report.v2.json`
  - verify: unit
- **AC-2** Given a report whose `flaky.unquarantined` lists 25 ids, among the first 20 an id that holds
  `<img src=x>`, an id that holds a backtick, an id that holds `|` and an id that holds a line break, and a second
  report whose `flaky.unquarantined` lists 3 ids When each report is rendered as markdown Then the Flaky section of
  the first holds, after its counts line, one collapsed `<details>` block whose summary gives the number of listed ids
  (25) and says they failed and are not quarantined; the block lists the first 20 ids in the field's order, one per
  line, each as exactly one code span in which the id's backtick and line break are replaced and its `|` is escaped,
  so no id ends its span or its line early and `<img src=x>` stands only inside a span; the block's last line says
  that 5 more are not shown; and the Flaky section of the second holds the block with its 3 ids, the number 3 in the
  summary and no such last line
  - verify: unit
- **AC-3** Given a repository whose JUnit file holds one failed test that is not on the quarantine list and one that
  is When the CLI runs `check --junit` on it with `--quarantine-file`, and the Action runs on it with `junit-paths`
  and an org quarantine list and uploads the run Then the report each one writes holds exactly the unlisted test's id
  in `flaky.unquarantined` and validates against the schema, the markdown each one prints (the CLI's output, the
  Action's job summary) names that id in the Flaky section's not-quarantined block, and the `report.json` the Action
  uploads holds the same `flaky.unquarantined`
  - verify: integration

## Constraints

- The repository's `AGENTS.md` and `CLAUDE.md` govern the change. Core stays pure (rule 1).
- `schema/report.v2.json` changes only by adding the optional field (rule 2): nothing is removed, renamed or retyped,
  `flaky`'s required keys stay as they are, the field is documented in the schema's own description and in
  `docs/output.md`, and the TypeScript type matches.
- A report with no failed test outside the quarantine list carries no `unquarantined` key, and the schema description
  says so. Such a report, and a report without JUnit results, stays byte for byte what it is today, and so does the
  markdown rendered from it.
- The ids in `unquarantined` are the report's own test ids, the same strings `quarantined` would hold for the same
  tests: no second normalisation, cut or hash.
- The verdict of a run is the same with and without the field. No message is added, and no message text changes.
- Test ids are untrusted text. In the markdown an id appears only inside one code span, built with the helper the
  quarantined list already uses; a hand-built report whose `unquarantined` is not a list of strings never gets its
  content rendered as raw text.
- Every core change ships with fixture-based tests, and every report a test produces is validated with
  `expectValidReport` (rule 3). The markdown of the fixture with one failure that is not quarantined is held by a
  golden or an exact-text assertion.
- No existing test is weakened, skipped or deleted (rule 4). A pin that must change on purpose is named in the PLAN's
  `## Files` up front with the reason, and the reason is repeated in the pull request body. Known pins: the schema and
  `report.ts` pins of `ac-precision-v030-schema.test.ts` AC-9, `ac-pyparity2-unchanged.test.ts` AC-20,
  `ac-test-sources-docs.test.ts` AC-16 and `ac-py-index-docs.test.ts` AC-19; any test that pins the Flaky section's
  text or the `flaky` schema description; and the tests that compare a whole `flaky` object which has a failure
  outside the quarantine list (`junit-check.test.ts`, `junit-action.test.ts`). The full `pnpm test` runs before the
  acceptance tests are locked.
- The acceptance tests import `byCodeUnit` from `packages/core/src/text.ts` when they need the order and define no
  comparator of their own: `packages/core/test/ac-text-one-source.test.ts` allows that comparator body only in
  `text.ts`.
- The CHANGELOG line goes under the existing `### Added` heading of Unreleased; a new heading kind breaks
  `ac-release030-changelog-shape.test.ts` AC-2.
- `packages/action/dist` is rebuilt with `pnpm build` before committing (rule 7). No new dependency (rule 6).
- No new network call, and nothing new leaves the job except the ids inside the uploaded report; if `docs/upload.md` or
  the Data handling part of `SECURITY.md` would no longer describe the upload truly, it is corrected in the same change.
- This repository checks itself with test integrity at `block`: in a test, source or workflow file every changed line
  stays under 400 characters, and a fixture named like a test file that holds `.only` or `.skip` text is stored as
  `<name>.txt`.
- No test asserts a fixed wall-clock budget.

## Assumptions

- Under `--model-approve` no question can be asked; each point below is an informed guess a reader can challenge.
- `package.json` has a `test` script (`vitest run`), so the criteria's tests run through PHARN's gate discovery. No
  criterion is verified end to end.
- The field is written only when it is not empty. The ticket asks for that whenever a golden or a whole-report
  comparison holds a `flaky` object, and three tests compare a whole `flaky` object today (`junit-check.test.ts`,
  `junit-action.test.ts`, `test-command.test.ts`). Two of them have failures outside the quarantine list, so they
  change on purpose; a report with none stays as it is.
- The numbers the block shows come from the field's length: its summary counts the ids the report lists, and the last
  line counts the listed ids beyond 20. With more than 200 distinct ids the block therefore counts the 200 the report
  holds; `flaky.unquarantinedFailures` keeps the full number of failed cases, and the counts line shows it as today.
- The exact words of the block's summary and of its last line are the PLAN's choice. The ticket's example of the
  summary is "N failed tests not quarantined".
- The block shows 20 ids whatever the renderer's row option is (50 by default); the quarantined list keeps using that
  option.
- "Inert" is read as what the existing code-span helper of the renderer gives: a backtick is replaced, a `|` is
  escaped, a control character such as a line break is replaced, and `<` stays literal text inside the span.
- The upload needs no shape of its own: the upload bundle copies the report and redacts every string in the copy, so
  the field gets what `quarantined` gets. If the PLAN finds another copy of `flaky` built for the upload, it carries
  the field there too.
- `product/ACTION-APP-CONTRACT.md`, which the ticket cites as allowing test names to leave the job, is not in this
  checkout and was not read; the uploaded report already carries test ids in `flaky.quarantined`.
- pharn.dev accepts an uploaded report with an added optional field, as for earlier additive fields; this was not
  checked, because the app is another repository.
- The CLI prints markdown or JSON and has no other text output, so the ticket's "CLI text output" is the markdown.
- The Action's pull request comment comes from the same renderer as its job summary, so AC-3 reads the summary.
- How a hand-built report with a malformed `unquarantined` is rendered (the block left out, or the section left out as
  for a malformed `quarantined`) is the PLAN's choice, within the constraint above.
