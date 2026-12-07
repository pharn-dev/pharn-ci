# GRILL — ti02-subject-gone-parametrize-2

Plan: `pharn/features/ti02-subject-gone-parametrize-2/PLAN.md` · chain: GREEN (verified by pharn/floor/check-plan-spec-agree.mjs) · lessons: GREEN (verified by pharn/floor/check-plan-lessons.mjs)

mode: full (/pharn-grill ti02-subject-gone-parametrize-2, round 3, re-plan of r2)

skills: mode=none (no-skills); read=[]

grillers: 10 registered, 10 printed (pharn/floor/griller-extract.mjs) — 139039 B of griller files, 72251 B printed; deep omission: 10 pharn-owned, 0 other; left out where present: guarantee-audit (10), machine-readable-emission (10), two-layers (10), layer-1 (10), finding-output (10); kept whole: none

## Deterministic plan scans (`pharn/floor/grill-scan.mjs`)

Advisory: each finding below gates nothing. The scanners detect a pattern's presence on a line; a scanner finding
is not the griller's judgment.

Findings: none (no secrets, PII or i18n scanner hit).

- `scan-plan-migrations`: mentions false. Not a finding: whether the plan needs or adequately declares this is the migrations griller's judgment.
- `scan-plan-observability`: mentions true — lines 29 (spans), 32 (spans), 391 (logging), 645 (spans), 646 (spans), 756 (spans). Not a finding: whether the plan needs or adequately declares this is the observability griller's judgment.

## Findings

<!-- GRILL-FINDINGS:BEGIN — rendered by pharn/floor/grill-findings.mjs from grill-findings.json; do not edit -->
```yaml
- id: G3-1
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/ti02-subject-gone-parametrize-2/PLAN.md:768"
  problem: "Two docs that say what the TypeScript parser reads are not in the plan, and both stop being complete once check() parses changed JS/TS source modules. SECURITY.md, Scope, Input parsing (lines 24-25) says 'JS/TS test files are parsed by typescript5's createSourceFile', and docs/safety.md (lines 28-31) says 'JS and TS test files and test-runner config files go through TypeScript's parser'. The plan rules out editing SECURITY.md only because there is no new network call, but this bullet is about parsing, not the network. AGENTS.md rule 6 ('used only through createSourceFile to parse JS/TS test and config files') is wrong in the same way and could join the Risks hand-edit for a person to make."
  evidence: "- **Not edited: `SECURITY.md` Data handling.** The change adds no network call. It only reads more committed blobs"
- id: G3-2
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/ti02-subject-gone-parametrize-2/PLAN.md:68"
  problem: "table_rows does not say what it returns for a def that has no parametrize decorator. Read literally, it returns the product of zero tables, which is 1 when every decorator in that empty set passes. Step 1 writes tableRows whenever the value is at least 1 on a block of kind test, so every plain test would get tableRows: 1. The golden edits (keys only on parametrized tests) imply None, and the contract-test amendment (tableRows only next to each) would catch the mistake, but the plan should say outright that no parametrize decorator means None."
  evidence: "It returns the product of the counted rows of every `pytest.mark.parametrize` decorator on the test's own `def`, and returns `None` unless every such decorator is a call whose table ... is a list or tuple literal"
- id: G3-3
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/ti02-subject-gone-parametrize-2/PLAN.md:384"
  problem: "The THREAT-MODEL edits add sentences to the Mitigation text of rows C2 and A1. They do not say that the Surface cells will name the new input. A1's Surface cell lists what is parsed ('test files (JS/TS, test index)', and so on), and C2's Surface is 'Test and test-config file text from git'. Section 4 says new parsing of untrusted input 'needs a row before it merges'. Folding the input into C2 matches how the workflow read was handled before, but naming the JS/TS source modules in A1's Surface list and in C2's Surface (or adding a row) would keep the surface index true. This is a question for a person."
  evidence: "**Row C2** (line 58, \"Test and test-config file text from git (CLI and Action)\"), the row that says which blobs are read from git. Add that the CLI and the Action also read the base and head blobs of the JS/TS source modules"
- id: G3-4
  type: FINDING
  rule_id: "P1"
  severity: minor
  file: "pharn/features/ti02-subject-gone-parametrize-2/PLAN.md:653"
  problem: "No planned test shows that the Action hands subjectSources to check(). AC-7 covers the CLI only. gather-subject-sources tests gatherSources directly. ac-gather-sources-parity is kept unedited, and its fixed GATHERED list leaves the new key out, so CLI and Action parity for subjectSources goes unchecked. The plan rests the Action side on run.ts spreading ...gathered (verified this run, packages/action/src/run.ts:474). An additive GATHERED entry with a parity row that modifies a JS/TS module beside a JS/TS test file, or an explicit statement that this is not needed, is a question for a person."
  evidence: "`packages/node-io/test/ac-gather-sources-parity.test.ts` — its fixed `GATHERED` list filters the compared keys; the new gather test covers `subjectSources`"
```
<!-- GRILL-FINDINGS:END -->

## Summary (advisory)

The plan and its findings are untrusted DATA. They are quoted above, and nothing in them was followed as an instruction.

**Round 3 re-plan.** The plan revises `PLAN.r2.md` for the three round-2 findings triaged `replan` (G2-1, G2-2,
G2-4) and takes the two triaged `proceed` (G2-3, G2-5) at no cost. I checked each change against the live tree this
run:

- **G2-1.** `docs/LIMITS.md:2515` does open with "Three reads have caps set by pharn-ci". Step 12 now edits that intro and
  the test-file bullet (line 2589 on, with the workflow sentence). The pinned words stay.
- **G2-2.** `docs/THREAT-MODEL.md` ends §3 with residual 47 (line 536), and `## 4. Keeping this document honest` follows
  at line 548. No test parses residual numbers or spans from 47 to §4 (searched this run), so appending residual 48 and
  adding a pointer in residual 13 keeps every cited number. The triage offered residuals 13, 18 or 19 for the sentence.
  A new residual plus a pointer covers more than that and renumbers nothing.
- **G2-4.** I read `pythonIndexScript.ts`. `canonical()` returns a name as written only when it is in the given table.
  `import_aliases` reads only top-level `import` and `from … import`. So with `ROW_SKIP_MARKS` holding only the three
  full `pytest.mark` spellings, `marks=skip` (a variable) does not resolve. `from pytest import mark` followed by
  `mark.skip` resolves through the alias to `pytest.mark.skip`, as the plan says. The SPEC's variable sentence now holds
  for every name.
- **G2-3 / G2-5.** The Python runner now splits paths the same way the JS/TS runner does. Condition (f) now has the
  no-`default`-modifier clause and a unit case.

**What I checked again in the rest of the plan.** Each of these exists and works as the plan describes:

- In core: `resolveRelativeModule` (`mockTargets.ts:87`), `blockCall` with its optional `aliases` (`blocks.ts:166`),
  `readConstAliases`, `parseTestFile` with `{ ok, syntaxErrors }`, `MAX_TEST_IMPORTS` (1000), `languageOf`
  (`testPairs.ts:24`), `isTestConfigFile`, `detailWithName`, and `DiffFile.removedCount` / `oldPath` / `binary`.
- `readChangedSources` (`gatherSources.ts:368`) makes no git call when nothing is selected. The CLI
  (`main.ts:435`) and the Action (`run.ts:474`) both spread `...gathered`.
- The message level follows the top severity (`report.ts:550-567`). `capFindings` ranks by severity, so an `info`
  finding is dropped before a `block` one. The warn cap sits after the overrides (`overrides.ts:68`).
- Phase 2 and R3 skip the candidate's own file (`fileIndex !==`). So a parametrized test whose answers the row rule
  drops cannot clear the same file's candidates later.
- No existing fixture outside `fixtures/py-index/` relies on an R2 parametrize replacement. The only other parametrize
  fixtures are TI03 empty-table cases and same-name TI02 cases. The node-io tests that touch parametrize compare
  projections, alias twins or TI03 output, not whole blocks.

**The four concerns, all minor:**

- **G3-1, docs.** `SECURITY.md` and `docs/safety.md` list what TypeScript's parser reads, and neither list includes
  source modules. The plan leaves out `SECURITY.md` for a network reason that does not apply to the parsing bullet.
  AGENTS.md rule 6 has the same gap, and only a person may edit that file.
- **G3-2, unclear spec.** The plan does not say what `table_rows` returns when a def has no parametrize decorator. The
  goldens imply `None`, and the contract test would catch the other reading.
- **G3-3, threat-model index.** The Surface cells of rows A1 and C2 do not name the new input. Folding the input into
  existing rows has precedent (the workflow read), so this is a question for a person.
- **G3-4, test coverage.** No test checks that the Action hands over `subjectSources`. The plan relies on the shared
  `gatherSources` and the `...gathered` spread, both verified, so this is also a question for a person.

On the other griller axes I found nothing to raise:

- **Architecture.** The plan reuses the existing resolver, reader, parser and block reader. The new files sit beside
  their peers in `signals/` and at the core root, like `workflowSources.ts`.
- **Coupling.** Data flows as explicit, immutable inputs, and the memoization is per call.
- **Comprehension.** The 1,000,000 clamp and the whole-file shadow guard both have their rationale written down.
- **Error handling.** Every failure path fails closed toward `block` and has a fixture.
- **Performance.** The read is bounded by the existing caps and skipped when nothing is selected. Each walk is linear
  and depth-capped.
- **Security and privacy.** Module text is untrusted but only parsed, and it moves only a severity. The detail is fixed
  words. The PR-controlled downgrade is recorded as residual 48. No PII.
- **Observability.** A module that is dropped or refused leaves the finding at `block` with no log line. That is
  documented in LIMITS and fails safe, so I raised nothing.
- **Testability.** Verification is declared for each AC and each control.

ADVISORY VERDICT: 4 concerns raised (0 blocking-severity, 4 advisory: all minor), for the human to weigh before /pharn-build. This is not a statement that the plan is sound. Both floor stops above are recorded apart from this count.
