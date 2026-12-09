---
spec_id: readme-merge-gate-no-id-token-2
spec_content_hash: "99119d5e37f66c33128880bd98b20bff8a986d774a33a8e03c5c256cdf7f400e"
applied_lessons: none
---

## Approach

ADVISORY model work. Documentation, examples, fixtures and tests only. No file under `packages/*/src`, no
`action.yml`, no schema, no message code and no input default changes, so `packages/action/dist` needs no rebuild and
stays in step with the sources (AGENTS.md rule 7 holds because no source the bundle reads is touched).

Two strands, one pull request (CORE-416 and CORE-417):

1. **CORE-417: a first run makes no pharn.dev call.** Remove the `id-token: write` permission line from the README
   quick start fence and from the five `examples/workflows/*.yml`. Rewrite each example's last header sentence so it
   says an org policy is opt-in, needs `id-token: write` and is described in `docs/policy.md`. Add one line after the
   README quick start bullets that links `docs/policy.md` and `docs/upload.md`, reword the `timeout-minutes: 5`
   bullet, and give `docs/policy.md` and `docs/upload.md` each a complete opt-in workflow that grants
   `id-token: write`. A new action test runs `run()` through the existing harness with the quick start's inputs and
   the OIDC deps that `packages/action/src/index.ts` builds when neither `ACTIONS_ID_TOKEN_REQUEST_URL` nor
   `ACTIONS_ID_TOKEN_REQUEST_TOKEN` is set. It is the evidence for the SPEC's first-run constraint and is expected to
   pass from its first run (SPEC Assumptions).
2. **CORE-416: the README leads with the merge gate.** A new headline and paragraph. The status blockquote becomes one
   line under the quick start. The "What pharn-ci is" section is removed: its content is in the headline paragraph,
   in "More checks" and in `docs/how-it-works.md#what-pharn-ci-is`. "What it checks" keeps only "Diff coverage" and
   "Test integrity", and every other check gets one line under a new `## More checks`. The "The PR comment" example is
   replaced by the top of the comment rendered from a new fixture (`fixtures/readme-example/`). The fixture holds a
   diff that adds `it.skip` to an existing test and leaves new source lines uncovered, its lcov file, and the test file
   at base and head (stored as `.txt`). An AC test (AC-TESTS.md) asserts that the README block between two
   HTML-comment markers equals that rendered top, line by line, quoted as a blockquote. `docs/MARKETPLACE.md` gets the
   same headline.

**Scratch render, this run (verification, P6).** `pharn/.run/plan-scratch-render.mjs` fed the fixture contents in
Step 1 to the built core (`packages/core/dist`, `check()` and `renderMarkdown()`), with version `0.12.0`, threshold 80
and `testIntegrityMode: { input: "block" }`. Results: verdict `fail`, diff coverage 40% (2/5), exactly one signal
(`TI03`, `block`, `src/cart.test.ts:9`), and the messages `DIFF_COVERAGE_BELOW_THRESHOLD` (`error`) and
`TEST_INTEGRITY_TI03` (`error`). The rendered comment runs: the logo `<img>` line, `## 🛡️ pharn-ci · ❌ Fail`, the CAUTION
callout ("Diff coverage of this change is 40% against a threshold of 80%; 1 test-integrity finding, 1 blocking; 1
agent setup file found."), the summary table, `### 🧪 Diff coverage` with its bar and the `<details open>` changed-files
table (`src/cart.ts`, 40%, 2/5, uncovered `4-6`), then `### 🔍 Test integrity` with one `❌ **TI03**` line and its
`Hint:` line naming the accept label `pharn/accepted`, then a blank line and the `<details><summary>Tests changed`
block. The README example runs from the `## ` heading line to that hint line: 28 rendered lines. The AC-3 test runs
on the sources through vitest, not on dist, so the build pastes what the test renders, not this scratch output.

## Applied lessons

- none — `check-lessons-index.mjs --verdict` printed `NO_CANON` this run: the project has no promoted lessons in
  `pharn/memory-bank/lessons-learned.md` yet, so there is nothing to apply.

## Steps

1. **Fixture** `fixtures/readme-example/` (repository root `/home/runner/work/demo/demo` in the test):
   - `cart.test.base.txt`: the text of `src/cart.test.ts` at the merge base, 12 lines: line 1
     `import { describe, expect, it } from "vitest";`, line 2 `import { total } from "./cart.js";`, a blank line,
     `describe("total", () => {`, the test `it("adds the prices", () => {` / `expect(total([2, 3])).toBe(5);` /
     `});`, a blank line, then line 9 `  it("rounds to cents", () => {`, `expect(total([0.1, 0.2])).toBe(0.3);`,
     `  });` and `});`.
   - `cart.test.head.txt`: the same text with line 9 as `  it.skip("rounds to cents", () => {`.
     Both are `.txt` so this repository's own pharn-ci run does not read them as test code (SPEC Constraints).
   - `pr.diff`: a `git diff`-style text with two entries, each with `diff --git`, `index`, `---` and `+++` lines.
     `src/cart.test.ts` has hunk `@@ -9 +9 @@` replacing line 9 (`it(` to `it.skip(`). `src/cart.ts` has two hunks.
     `@@ -1 +1 @@` replaces `export function total(prices: number[]): number {` with
     `export function total(prices: number[], code?: string): number {`. `@@ -3 +3,4 @@` replaces
     `  return Math.round(sum * 100) / 100;` with the four lines
     `  if (code === undefined) return Math.round(sum * 100) / 100;`, `  const rate = code === "SAVE10" ? 0.1 : 0;`,
     `  const discounted = sum * (1 - rate);` and `  return Math.floor(discounted * 100) / 100;`.
   - `coverage.info`: lcov for `src/cart.ts` only (vitest's lcov leaves out test files): `DA:1,2`, `DA:2,2`, `DA:3,2`,
     `DA:4,0`, `DA:5,0`, `DA:6,0`, `DA:7,2`, with `TN:`, `SF:src/cart.ts`, `FN`/`FNDA`/`FNF`/`FNH`, `LF:7`, `LH:4` and
     `end_of_record`. Of the five added lines (1, 3, 4, 5, 6), two are hit: 40%, below 80.
   - `files.txt`: the tracked paths, one per line: `AGENTS.md`, `package.json`, `src/cart.test.ts`, `src/cart.ts`.
     `AGENTS.md` is listed so the callout says "1 agent setup file found" instead of a missing-setup line, which
     reads oddly in a README.
   The build runs the AC-3 test once to read the rendered top, then pastes it into the README (step 4), quoted line by
   line. It never edits the fixture to fit the README. If the rendered top from the sources differs from the scratch
   shape above in a way that adds a third finding or message, fix the fixture so the example shows only the two
   findings, then paste.
2. **Examples** `examples/workflows/{vitest,jest,pytest,dotnet,cargo}.yml`: delete the `id-token: write # ...` line
   under `permissions:`, leaving `contents: read` and `pull-requests: write`. Replace the header sentence
   "An org policy, fetched with id-token: write below, can add more failures." with
   "An org policy, which can add more failures, is opt-in: it needs id-token: write, which this workflow does not
   grant (docs/policy.md)." Wrap it as `#` comment lines no wider than the header lines above it. No other line of
   the examples changes.
3. **Existing test, updated for the intended change**: in `packages/core/test/ac-discovery-examples-shape.test.ts`
   (AC-15), the assertion `expect(permissions, ...).toContain("id-token: write")` becomes
   `.not.toContain("id-token: write")`, with a comment naming CORE-417. Nothing else in that test changes. The pull
   request lists it and says why (AGENTS.md rule 4: the example no longer grants the permission by design).
4. **README.md**, top to bottom. It keeps every heading and line other tests read: `## Quick start`, its `yaml` fence
   (the TI11, default-branch and docs-contract tests read it), the single `- \`test-integrity: block\`` bullet that
   `ac-ti0717blk-docs.test.ts` AC-10 reads, and `### Test integrity`.
   - Line 7 becomes `**A merge gate for agent-written pull requests.**`.
   - The paragraph under it (lines 9-11) becomes: "pharn-ci fails the pull request when its new lines are not run by
     your tests, below the threshold you set, or when it deleted, skipped or loosened a test to go green. A reviewer
     who is not the author can sign off a test-integrity block with the accept label; a run below its coverage
     threshold still fails. No LLM, no account, and nothing leaves your CI by default. It reads the lcov or Cobertura
     file your tests already write." Risks explains the two qualifiers, which keep every statement true against
     `docs/checks/test-integrity.md` and `docs/action.md#accept-label`.
   - Delete the `> **Status:** ...` blockquote (lines 22-26) and the `## What pharn-ci is` section (lines 28-37).
   - Quick start fence: delete the `id-token: write # ...` line. Nothing else in the fence changes.
   - The `timeout-minutes: 5` bullet becomes "`timeout-minutes: 5` bounds a slow GitHub API without cutting a normal
     run short." The SHA-pin bullet stays.
   - Directly after the bullets, one physical line: "To use an [org policy](docs/policy.md) or the
     [upload to pharn.dev](docs/upload.md), also grant the job `id-token: write`." (one line in the file).
   - The existing "Every choice above is explained ..." paragraph stays. After it comes one status line, as one
     physical line: "**Status:** pre-1.0; the latest release is `v0.12.0` ([changelog](CHANGELOG.md)), and the
     [versioning policy](docs/RELEASING.md#inputs-outputs-and-message-codes) says what may change before 1.0." The
     phrase ``latest release is `v0.12.0` `` keeps the docs-contract release pin in the README. Keeping the
     **Status** label keeps `docs/RELEASING.md`'s name for the note true (step 8).
   - `## The PR comment`: one intro sentence (the top of the sticky comment on a pull request that skips an existing
     test and leaves new lines uncovered, under the quick start's `threshold: 80` and `test-integrity: block`; the
     link to `docs/how-it-works.md#example-pr-comment` stays). Then `<!-- readme-example:start -->`, the rendered top
     quoted (`> ` + line, and `>` for a blank line), then `<!-- readme-example:end -->`. Then the existing trailer
     ("Below it come ...") plus the output sentence moved from the deleted section: "one sticky PR comment, the job
     summary, a pass/warn/fail verdict, and a JSON report with a published schema", with its link to
     `docs/how-it-works.md`.
   - `## What it checks` keeps `### Diff coverage` and `### Test integrity` unchanged.
   - New `## More checks` directly after it: exactly eight list items, each one physical line with one link, and the
     eight old `###` sections (lines 150-195) deleted:
     Secrets in agent configs (`docs/checks/secrets.md`); Stale agent instructions
     (`docs/checks/stale-instructions.md`); Prompt-injection scan (`docs/checks/prompt-injection.md`); Flaky tests and
     JUnit results (`docs/checks/flaky-tests.md`); Dependency safety (`docs/checks/dependencies.md`); Org policy
     (`docs/policy.md`); Upload to pharn.dev, opt-in with `id-token: write` (`docs/upload.md`); Agent setup inventory,
     the `CLAUDE.md`, `AGENTS.md`, `.cursor/rules` and MCP files the repo carries (`docs/how-it-works.md#what-pharn-ci-is`).
     No item starts with `` `test-integrity: block` ``.
   - Roadmap: the link `#flaky-tests-and-junit-results` (its heading is gone) becomes `docs/checks/flaky-tests.md`.
     `#test-integrity` still resolves.
   - Inputs, What leaves the job, The Pharn family, Documentation and License stay unchanged. The README ends at or
     under 278 lines (estimate: about 250).
5. **docs/policy.md**: after the "What is sent." paragraph, a short "**Turn it on.**" paragraph and a complete `yaml`
   workflow: `name: pharn-ci`, `on:` (`pull_request` and `push` to `main`), `permissions:` with `contents: read`,
   `pull-requests: write` and `id-token: write`. The `id-token` line carries a trailing comment: it lets pharn-ci fetch
   the org policy and, with the default `upload: auto`, upload the redacted run. Then `jobs:` with the README's
   SHA-pinned checkout (`fetch-depth: 0`), setup-node, `npm ci`, the vitest step, and
   `uses: pharn-dev/pharn-ci@v0.12.0 # or, better, the tag's full commit SHA` with `timeout-minutes: 5`,
   `threshold: 80` and `test-integrity: block`. The pin equals the root `package.json` version (docs-contract). The
   rule-by-rule table and the key table that `ac-codexmcp-docs.test.ts` and `policy-unite.test.ts` read are not
   touched.
6. **docs/upload.md**: the same complete workflow after its first paragraph, introduced as the opt-in. The Pharn
   GitHub App must also be installed, and `upload: never` keeps the policy and drops the upload.
7. **docs/MARKETPLACE.md**: `## One-line description` becomes "A merge gate for agent-written pull requests: diff
   coverage and test integrity, with no LLM and no account." The `## Description` section opens with a paragraph that
   makes the README headline paragraph's claims and no other claim. The existing paragraphs stay. Its network
   sentence and its quick start already grant no `id-token: write`, and they stay.
8. **docs/RELEASING.md**: the table cell "the **Status** note under the badges" becomes "the **Status** line under
   the quick start". The bullet at lines 86-87 keeps "Status note" and needs no change unless its wording names the
   badges. One table cell; nothing else.
9. **CHANGELOG.md**: one list item under the existing `### Changed` of `## [Unreleased]` (line 109), with no new
   heading. It says the README quick start and the five example workflows no longer grant `id-token: write`, so a
   first run makes no call to pharn.dev; the org policy and the upload are opt-in, and `docs/policy.md` and
   `docs/upload.md` show the workflow. It also says the README leads with the merge gate (CORE-416, CORE-417).
10. **First-run evidence test** `packages/action/test/first-run-no-pharn-dev.test.ts`. It loads `run()` inside the
    test body, like `ac-upload-skip.test.ts`, and reuses that file's patterns (a recording fake `fetch`, a recording
    `getIDToken`, the run-metadata context) and `harness`/`PR_CONTEXT` from `./harness.js`:
    - It reads `packages/action/src/index.ts` as text and asserts it holds the one expression that sets `hasOidcEnv`
      from `ACTIONS_ID_TOKEN_REQUEST_URL` and `ACTIONS_ID_TOKEN_REQUEST_TOKEN`. This shows that the
      `hasOidcEnv: false` the test passes is what the entry computes with both variables unset.
    - It runs the harness with the quick start's inputs (`coverage-file: coverage/lcov.info`, `threshold: 80`,
      `test-integrity: block`, and `policy` and `upload` unset so their defaults `auto` apply). It uses the
      run-metadata context, so the report has `meta` and is a candidate for upload, plus a recording `fetch` and
      `getIDToken`, `setSecret`, `hasOidcEnv: false`, a fixed `now` and a no-op `sleep`.
    - It asserts: no `fetch` call at all (so none to any pharn.dev URL, and none to a registry); no `getIDToken` call;
      no report message whose code starts with `POLICY_` at level `warn` or `error`; `meta.upload` is
      `{ status: "skipped" }`; the report passes `expectValidReport`. It also asserts that the info lines naming the
      OIDC token or pharn.dev equal exactly what the code emits today: the org-policy line from `app-client.ts`
      ("pharn-ci: no OIDC token is available for the org policy; ...") and `UPLOAD_NO_TOKEN_LINE` from `upload.ts`.
      The build reads the run's real lines and writes them in, and the pull request names them (SPEC Constraints).
    - A control run with the same deps but `hasOidcEnv: true` and a fake app that answers shows that a request to the
      `https://pharn.dev` origin does appear, so the empty list above is not an artifact of the fakes.
11. Run `pnpm vitest run` on the touched and new tests, then `pnpm test` and `pnpm lint`. `docs-links.test.ts` and
    `docs-contract.test.ts` must stay green. Check that no changed line in a test, source or workflow file is longer
    than 400 characters. Delete nothing under `pharn/.run/`; that scratch is gitignored.

## Files

- `README.md` — headline and paragraph; status blockquote and "What pharn-ci is" removed; `id-token: write` dropped from the quick start fence; `timeout-minutes` bullet reworded; the opt-in line and the status line under the quick start; the marked PR comment example; "More checks" with one line per check; the Roadmap flaky link
- `docs/MARKETPLACE.md` — the merge-gate headline as the one-line description; the headline paragraph opening the Description
- `docs/policy.md` — a "Turn it on" paragraph with a complete workflow granting `id-token: write`
- `docs/upload.md` — the same complete opt-in workflow
- `docs/RELEASING.md` — the README status note is now the status line under the quick start (one table cell)
- `examples/workflows/vitest.yml` — `id-token: write` line removed; header sentence says the org policy is opt-in
- `examples/workflows/jest.yml` — the same
- `examples/workflows/pytest.yml` — the same
- `examples/workflows/dotnet.yml` — the same
- `examples/workflows/cargo.yml` — the same
- `CHANGELOG.md` — one item under Unreleased `### Changed`
- `fixtures/readme-example/pr.diff` — the PR diff: `it` to `it.skip` in `src/cart.test.ts`, five added lines in `src/cart.ts`
- `fixtures/readme-example/coverage.info` — lcov for `src/cart.ts`, 2 of the 5 added lines hit
- `fixtures/readme-example/cart.test.base.txt` — `src/cart.test.ts` at the merge base
- `fixtures/readme-example/cart.test.head.txt` — `src/cart.test.ts` at HEAD, with the skip
- `fixtures/readme-example/files.txt` — the tracked paths of the fixture repository
- `packages/core/test/ac-discovery-examples-shape.test.ts` — AC-15 now asserts the examples do not grant `id-token: write` (intended change, listed in the PR)
- `packages/action/test/first-run-no-pharn-dev.test.ts` — new: the first-run evidence test of the SPEC's Constraints

### Explicitly not touched

- `packages/action/src/index.ts` — read by the evidence test, never edited (no product code changes)
- `packages/action/dist/index.js` — no source changes, so no rebuild
- `action.yml` — out of scope; its `description` keeps the old wording (see Risks)
- `docs/how-it-works.md` — its fuller example stays as it is, and no test pins it
- `docs/quick-start.md` — shows no workflow block; nothing to remove
- `.agents/skills/` — the `pharn-ci-install` copies are out of scope; the follow-up issue in pharn-dev/skills is opened after the PR, not by the build
- `packages/core/test/ac-default-branch-workflows-docs.test.ts` — reads `on:` and `concurrency:` only; unaffected
- `packages/core/test/ac-ti11cip-readme.test.ts` — reads the vitest and pharn-ci steps of the fence; unaffected
- `packages/core/test/ac-ti0717blk-docs.test.ts` — reads the `test-integrity: block` bullet, which stays
- `packages/core/test/ac-codexmcp-docs.test.ts` — reads the policy rule table, which stays
- `packages/core/test/docs-contract.test.ts` — the README keeps its release pins
- `packages/core/test/docs-links.test.ts` — unchanged; the new links must resolve

## Acceptance mapping

- AC-1 → steps 2, 4 (fence line removed; the opt-in line after the bullets), 5 and 6. The AC-1 test in AC-TESTS.md
  checks it. Step 3 turns the existing AC-15 shape test to the absence.
- AC-2 → step 4 (headline, paragraph, status line, "What it checks" with two sections, "More checks" with eight
  one-line items) and step 7 (Marketplace headline). The AC-2 test checks it.
- AC-3 → steps 1 and 4 (fixture, the marked README block). The AC-3 test renders the fixture and compares the result
  with the README block.
- SPEC Constraints → step 10 (first-run evidence test); step 4 (README budget, SHA-pin bullet kept, the top up to the
  quick start names what fails, how to override and that nothing leaves CI); step 9 (CHANGELOG under the existing
  `### Changed`); step 1 (`.txt` test texts); step 11 (gates, line lengths). No source change, so
  `packages/action/dist` stays in step.

## Risks & open questions

- **Two qualifiers on the SPEC's headline wording, for truth (SPEC Constraints: every statement true).** The gate
  fails below the threshold, not on any uncovered new line, so the paragraph keeps the SPEC's words "its new lines
  are not run by your tests" and adds "below the threshold you set". The label lowers test-integrity blocks only,
  never a diff-coverage failure (`docs/action.md#accept-label`), so the sign-off sentence names "a test-integrity
  block" and adds "a run below its coverage threshold still fails". The AC-2 test pins substrings of the SPEC's own
  wording and the test-integrity scope of the sign-off sentence. Grill may prefer other words.
- **`docs/RELEASING.md` is not named in the SPEC's Scope.** It is edited only because it tells the release maintainer
  where the README status note sits, and this change moves the note. Leaving it would point the maintainer at "the
  badges", where no note remains. Grill may drop step 8 if it reads this as outside the approved intent.
- **The Marketplace listing text also comes from `action.yml`'s `description`**, which is out of scope and keeps
  "Check whether AI coding agents can safely work in your repo — ...". The PR body says the owner updates the listing
  from `docs/MARKETPLACE.md` and that `action.yml` still carries the old line.
- **The README example changes whenever the comment layout changes**, by design: the AC-3 test fails and the example
  is pasted again. The rendered top carries no version (the footer is below the cut), so a release does not touch it.
- **The example holds a `<details open>` block inside the blockquote**, which today's example does not. GitHub renders
  it. The cut cannot move above the TI03 line without losing the test-integrity finding the SPEC asks for.
- **The evidence test pins today's wording of two info lines** (`app-client.ts` no-token line, `upload.ts`
  `UPLOAD_NO_TOKEN_LINE`). A later rewording of either updates this test, and the PR names both lines.
- The scratch render used `packages/core/dist`, built before this run; the AC-3 test renders from the sources. If the
  two differ, the test's output wins (step 1).
- The follow-up issue in pharn-dev/skills is for whoever runs the loop after the PR exists; no build step opens it.
