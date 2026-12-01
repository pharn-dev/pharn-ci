---
spec_id: ti07-ti17-block-default
state: Approved
spec_content_hash: e448591e149c67c1f239361c23c89b37d3489606530314418c4ee5dc67ed7106
approved_by: model
spec_template: pharn-default@sha256:0ac964d307ef33dc333d1eae764877b6ea5ae4006fe3fcad4dc54ed58a0478a4
---

## Intent

Linear CORE-618 phase 2 (epic CORE-400). TI07 (an expected value edited to match a source change) and TI17 (an
assertion that always passes) give a `warn` finding even in `test-integrity: block`, so a team that turns on the strict
mode still merges a pull request that edits a test to agree with the code, or adds an assertion that cannot fail. The
precision run of PR 303 (docs/PRECISION.md, "Per-signal precision at block (2026-12-01)", and docs/precision/core-618/)
forced the four warn-only signals to `block` on 1,200 frozen PRs. TI07 falsely blocked 2 PRs (0.2 %) of the 11 it
blocked; TI17 produced no finding (0.0 %), and its forms are always-true by construction. Decision CORE-410 allows a
default to rise to `block` only with a measured false-block rate under 1 %. The coordinator's decision of 2026-12-01
raises TI07 and TI17 to `block` by default in mode `block`, and keeps TI06 (0.1 %, its 1 finding false) and TI12 (0.3 %,
all 4 findings false) at `warn`: the under-1 % rule is necessary, not sufficient, and both rates are low only because the
signals rarely fire. The outcome the user wants: in mode `block`, with no policy, a TI07 or TI17 finding fails the check,
a reviewer who is not the author can still sign it off with the accept label, `warn` mode behaves as before, an org
policy can still set any level, and every document that states the old level says the new one.

## Scope

**In scope:**

- In mode `block`, every TI07 finding and every TI17 finding (all five TI17 forms: the always-true custom matcher, the
  always-true Python helper, the wildcard expected value, the value compared with itself, and the shadowed runner name)
  is computed at severity `block`. In mode `warn` they stay `warn`; in mode `off` there are none.
- The existing precedence is kept: an app (org) policy sets any level for TI07 and TI17, `warn` and `off` included; a
  policy file can only raise, so a lower value it names is ignored and reported as looser; `.pharn/ci.yml` can only
  tighten the mode.
- The PR comment's hint on a blocking TI07 finding names the accept label, as it already does for a blocking TI17
  finding.
- `CHANGELOG.md` under Unreleased: a **Changed** line naming TI07 (0.2 %, 2 false of the 11 PRs it blocked) and TI17
  (0.0 %, no finding) with their measured false-block rates on 1,200 PRs, and why TI06 (0.1 %, 1 of 1 finding false)
  and TI12 (0.3 %, 4 of 4 findings false) stay `warn`: the under-1 % rule is necessary, not sufficient. The sentence
  "No default level changes." in the Unreleased CORE-618 precision line is reworded so the release notes do not
  contradict the Changed line.
- Every live document that states the old level says the new one: the signal table, the paragraph under it, the "What
  fails in the quick start" table and the paragraph after it in docs/checks/test-integrity.md; the README quick-start
  bullet; docs/LIMITS.md ("What TI07 misses", the `edited-expected-value` and `always-true-matcher` lines of the Skylos
  list, "What TI17 misses"); the TI07 and TI17 rows of docs/output.md; and the Skylos nine table of docs/PRECISION.md
  section 3, whose cells are pinned by tests that run in mode `block`.
- Every test that pins TI07 or TI17 at `warn` in mode `block` is updated to `block`, with the reason in the PR
  description.
- examples/policy-strict.json keeps TI06, TI12, PI02 and PI03 at `block`; its TI07 and TI17 keys are dropped or kept
  (both are harmless at `block`).
- `pnpm build`, with packages/action/dist committed.

**Out of scope (non-goals):**

- Raising TI06 or TI12, or any other signal's default; changing what any detector finds (no new form, no new miss).
- A new message code, input, output, report field, policy key or setting; a schema change (no schema description states
  the old level of TI07 or TI17).
- A release or a version bump: the minor release is cut later (docs/RELEASING.md).
- Rewriting dated records: the dated sections of docs/PRECISION.md other than the section 3 table, docs/precision/,
  released CHANGELOG entries, and earlier feature records under pharn/features/.
- The false-block classes the run found (TI12 dotted `mocker.patch` targets, TI12 a TS mock that followed a moved
  module, TI06 two truthy assertions that together pin an exact value): separate tickets.

## Acceptance Criteria

- **AC-1** Given the TI07 must-trigger case `fixtures/test-integrity/TI07/warn-tobe-number` with its base and head test
  sources When the check runs in mode `block` and again in mode `warn`, with no policy Then in mode `block`
  `report.testIntegrity.signals` holds its TI07 finding at severity `block`, the `TEST_INTEGRITY_TI07` message has level
  `error` and `report.verdict` is `fail`; in mode `warn` the same finding has severity `warn`, the message level `warn`
  and the verdict is not `fail`
  - verify: integration
- **AC-2** Given the TI17 must-trigger diffs `warn-matcher-arrow`, `warn-helper-pytest`, `warn-wildcard-tobe` and
  `warn-self-tobe` from `fixtures/test-integrity/TI17/` When the check runs on each in mode `block` and again in mode
  `warn`, with no policy Then in mode `block` each report holds its TI17 finding at severity `block` and a
  `TEST_INTEGRITY_TI17` message of level `error`, and in mode `warn` the same finding has severity `warn`
  - verify: integration
- **AC-3** Given a modified JS/TS test file that imports `expect` from `vitest` and whose head adds a local
  `const expect = ` binding, with base and head test sources When the check runs in mode `block` and again in mode
  `warn` Then its TI17 shadow finding has severity `block` in mode `block` and `warn` in mode `warn`
  - verify: integration
- **AC-4** Given AC-1's report in mode `block` When the accept label is applied by a user who is not the PR author and
  the sign-off is applied to the report Then before the sign-off `report.testIntegrity.verdict` is `fail` and the
  report asks for the accept label, and after it the TI07 finding has severity `warn`, the report holds a
  `TEST_INTEGRITY_ACCEPTED` message and `report.testIntegrity.verdict` is `warn`
  - verify: integration
- **AC-5** Given AC-1's case and AC-2's `warn-self-tobe` case in mode `block` When each is checked once with no policy
  and once with an app policy that sets `TI07` and `TI17` to `warn`, and once with an app policy that sets them to `off`
  Then with no policy the finding is `block`; with `warn` it is `warn` and the verdict is not `fail` on its account; with
  `off` there is no TI07 or TI17 finding and no `TEST_INTEGRITY_TI07` or `TEST_INTEGRITY_TI17` message
  - verify: integration
- **AC-6** Given AC-1's case in mode `block` When it is checked with a policy file that sets `TI07` to `warn` Then the
  TI07 finding stays `block` and the report's policy-ignored message names `test_integrity.signals.TI07` as looser
  - verify: integration
- **AC-7** Given AC-1's case with the `test-integrity` input `block` and `.pharn/ci.yml` setting `test_integrity.mode`
  to `warn` When the check runs Then the TI07 finding has severity `block` and the mode in force is `block`
  - verify: integration
- **AC-8** Given AC-1's report in mode `block` and the same case's report in mode `warn` When each is rendered as the
  PR comment Then the TI07 hint in the `block` comment ends with the accept-label clause naming `pharn/accepted`, and
  the TI07 hint in the `warn` comment does not carry that clause
  - verify: unit
- **AC-9** Given docs/checks/test-integrity.md When its tables are read Then the signal table's "Severity in mode
  `block`" cell is `block` for TI07 and TI17 and `warn` for TI06 and TI12; the "What fails in the quick start" table
  says `fails` in the quick-start column for TI07 and TI17 and `warns` for TI06 and TI12; and the paragraph under the
  signal table no longer names TI07 or TI17 among the signals that never fail the check
  - verify: unit
- **AC-10** Given README.md When its quick-start bullet about `test-integrity: block` is read Then it no longer says TI07
  or TI17 only warn in `block`, and it still says TI06, TI12, PI02 and PI03 only warn in `block` unless the strict policy
  raises them
  - verify: unit
- **AC-11** Given docs/LIMITS.md When "What TI07 misses", the `edited-expected-value` and `always-true-matcher` lines,
  and "What TI17 misses" are read Then none of them says TI07 or TI17 never blocks, and each says the signal blocks in
  mode `block` and warns in mode `warn`
  - verify: unit
- **AC-12** Given docs/output.md When the `TEST_INTEGRITY_TI07` and `TEST_INTEGRITY_TI17` rows of the code table are
  read Then each names `block` in mode `block` and `warn` in mode `warn`, and neither says it never blocks
  - verify: unit
- **AC-13** Given CHANGELOG.md When the Unreleased section is read Then it holds a **Changed** entry that names TI07 with
  0.2 % and TI17 with 0.0 % on 1,200 PRs, says TI06 (0.1 %) and TI12 (0.3 %) stay `warn` because every finding they
  produced was false, and the Unreleased precision line no longer says that no default level changes
  - verify: unit
- **AC-14** Given the Skylos nine table in section 3 of docs/PRECISION.md When the `edited-expected-value` and
  `always-true-matcher` rows are read Then they show TI07 `block` and TI17 `block` where they showed `warn`, and the
  notes no longer say TI07 never blocks
  - verify: unit

## Constraints

- No new message code, input, output, report field or policy key, and no schema change; `schema/report.v2.json` and
  `schema/policy.v1.json` stay as they are, and every report the tests produce validates against the schema.
- TI06 and TI12 stay `warn` in every mode unless a policy raises them, and every other signal keeps its current level in
  both modes.
- examples/policy-strict.json still validates against `schema/policy.v1.json`, keeps TI06, TI12, PI02 and PI03 at
  `block`, and applied as a `file:` policy in mode `block` still turns a TI06 warning into a failed check.
- Never weaken, skip or delete a test (AGENTS.md rule 4). A test that pins TI07 or TI17 at `warn` in mode `block` is
  changed to `block`, with the reason in the PR description. Golden files change only through `pnpm test -u`, with the
  diff reviewed.
- core stays pure (AGENTS.md rule 1); `pnpm lint` and `pnpm test` pass; `pnpm build` runs and packages/action/dist is
  committed (rule 7).
- Dogfood: this repository's CI runs pharn-ci from the PR's own build in mode `block` (`.github/workflows/ci.yml`). Before
  the PR, run the built CLI in mode `block` over the branch's diff against `main` and record the TI07 and TI17 findings
  in the PR description. A TI07 finding on a test whose expected level changed on purpose is the signal working: the PR
  says so and a reviewer who is not the author signs it off with the accept label. Tests are never restructured to
  dodge TI07.
- No release and no version bump in this PR. PR title: `feat: TI07 and TI17 block by default in test-integrity block
  mode (CORE-618)`.

## Assumptions

- The registry entry of TI07 gains the accept-label clause on a blocking finding (AC-8), like TI06, TI12 and TI17
  already have: without it the comment on a newly blocking TI07 finding would not say how to sign it off. This changes
  hint text only, never a message code or field.
- "An org policy can still set any level" means the existing app-policy replace path; a policy file keeps its raise-only
  rule, so a file setting TI07 or TI17 to `warn` is ignored and reported as looser (AC-6), never applied.
- `.pharn/ci.yml` has no per-signal level setting today, so "may only tighten" is checked through its
  `test_integrity.mode` key (AC-7).
- No schema description states the old level of TI07 or TI17 (read this run: `schema/policy.v1.json` describes the two
  keys as "Severity of signal TI07/TI17. Tighten: block > warn > info > off."), so the schema is not touched.
- The fixture names that start with `warn-` (TI07 and TI17 must-trigger cases) are names only and are not renamed.
- The dated section "Per-signal precision at block (2026-12-01)" of docs/PRECISION.md, which says the four signals warn
  in every mode, is a record of that run and stays as written; the section 3 Skylos table is a live table pinned by
  tests, so it changes (AC-14).
- The docs-schema-levels test reads no TI07 or TI17 level today; the TI07 level pin is AC-13 of
  `packages/core/test/ac-ti07-schema.test.ts`, which is updated with AC-12.
- The dogfood run is likely to show TI07 on this PR's own test edits (expected values changing from `warn` to `block`
  next to a source change); that is reported, not avoided.
- `pnpm test` is the runner for every criterion; no `e2e` level is used.
- AC-8 names pharn/accepted only as a reference; it asks for no write to it (it is the default accept label's name, not
  a file).
