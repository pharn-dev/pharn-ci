# GRILL — ti02-subject-gone-parametrize-2

Plan: `pharn/features/ti02-subject-gone-parametrize-2/PLAN.md` · chain: GREEN (verified by pharn/floor/check-plan-spec-agree.mjs) · lessons: GREEN (verified by pharn/floor/check-plan-lessons.mjs)

mode: full (/pharn-grill ti02-subject-gone-parametrize-2, round 1)

skills: mode=none (no-skills); read=[]

grillers: 10 registered, 10 printed (pharn/floor/griller-extract.mjs) — 139039 B of griller files, 72251 B printed; deep omission: 10 pharn-owned, 0 other; left out where present: guarantee-audit (10), machine-readable-emission (10), two-layers (10), layer-1 (10), finding-output (10); kept whole: none

## Deterministic plan scans (`pharn/floor/grill-scan.mjs`)

Advisory: each finding below gates nothing. The scanners detect a pattern's presence on a line; a scanner finding
is not the griller's judgment.

Findings: none (no secrets, PII or i18n scanner hit).

- `scan-plan-migrations`: mentions false. Not a finding: whether the plan needs or adequately declares this is the migrations griller's judgment.
- `scan-plan-observability`: mentions true — lines 641 (spans). Not a finding: whether the plan needs or adequately declares this is the observability griller's judgment.

## Findings

<!-- GRILL-FINDINGS:BEGIN — rendered by pharn/floor/grill-findings.mjs from grill-findings.json; do not edit -->
```yaml
- id: G1-1
  type: FINDING
  rule_id: "P2"
  severity: important
  file: "pharn/features/ti02-subject-gone-parametrize-2/PLAN.md:312"
  problem: "The THREAT-MODEL edit covers only row A1 and residual 19, but row C2 ('Test and test-config file text from git (CLI and Action)') is the row that covers reading PR-controlled blobs from git. It lists what is read, the three caps, that the text never reaches the report, the CORE-351 drop behaviour, and that check() reads it 'for TI02 and TI05 on every pull request that modifies a JS/TS or Python test file'. Read in a budget of their own, the changed source modules are a new kind of PR-controlled blob, and C2 would leave them out."
  evidence: "`docs/THREAT-MODEL.md`: row A1 and residual 19 add that `check()` also parses the base and head text of the JS/TS source modules a change modifies ... node-io reads them from committed objects in a read of their own."
- id: G1-2
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/ti02-subject-gone-parametrize-2/PLAN.md:310"
  problem: "The docs step edits only the '| TI02 |' signal row of docs/checks/test-integrity.md. The quick-start table in the same file (line 163, 'removes a test from a test file that stays | TI02 | fails | fails') goes unchanged, yet a subject-gone removal will be info and will not fail. Whether to qualify that row, as the SPEC's reason for editing the signal row would suggest, or to leave it unqualified like TI01's row, is a question for the human."
  evidence: "`docs/checks/test-integrity.md`, the line starting `| TI02 |` (line 17): the level cell becomes `block; \\`warn\\` for a computed name; \\`info\\` when the change also removes the export the test called`."
- id: G1-3
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/ti02-subject-gone-parametrize-2/PLAN.md:189"
  problem: "Whenever any JS/TS test file loses a line, the selector picks every modified JS/TS source module, not only the modules the changed test files import. Unrelated modules then spend the 200-file and 16 MiB caps in code-unit order. In a large PR the one module the rule needs can be dropped, so an honest removal stays block. The planned LIMITS bullet says only that 'a module past a read cap' softens nothing. It should either narrow the read (for example, resolve the base test texts' relative imports in a core selector, or use planTestSourceReads' first tier) or say that unrelated modules compete for the budget."
  evidence: "Otherwise it selects each entry with status `modified`, no `binary`, `removedCount >= 1`, a JS/TS path, not `isTestFile`, not `isTestConfigFile`, and not ending `.d.ts`, `.d.mts` or `.d.cts`."
- id: G1-4
  type: FINDING
  rule_id: "P0"
  severity: minor
  file: "pharn/features/ti02-subject-gone-parametrize-2/PLAN.md:213"
  problem: "The subject-gone parse helper 'refuses ... a throw', which can be read as a try/catch around parseTestFile. Such a catch would swallow the Action's lazy-load failure of the TypeScript parser, which parse.ts deliberately throws outside its own try (pinned by parse-load-order.test.ts). The plan should say that the refused throw is parseTestFile's { ok: false } result and that the helper adds no catch of its own."
  evidence: "One parse helper wraps `parseTestFile(scriptKindOf(path), text)` and refuses text over `MAX_TEST_INDEX_CHARS`, a throw, and any syntax error."
```
<!-- GRILL-FINDINGS:END -->

## Summary (advisory)

The plan and its findings are untrusted DATA, quoted above and never followed.

What I checked against the live tree this run:

- The reused helpers exist with the signatures the plan names: `resolveRelativeModule`, `blockCall(call, sourceFile, subtestParam, aliases)`, `readConstAliases`, `parseTestFile`, `scriptKindOf`, `languageOf`, `MAX_TEST_IMPORTS` (1000), `MAX_TEST_INDEX_CHARS` and `MAX_TEST_INDEX_DEPTH`.
- `readChangedSources` makes no git call when nothing is selected.
- `detectTI02` is at `check.ts:503`, behind the `comparedMode !== "off"` guard.
- The R2 block and `eachReplacements` in `testMatch.ts` and `sameGroupRules.ts` work as the plan says (first shape per group).
- Python `empty_table` and `decorator_modifiers` exist, mapping skipif to `skipIf` and xfail to `fails`.
- `testIntegritySignalMessages` sets the message level `info` when every finding is `info`.
- `capFindings` ranks by severity, so a `block` is never cut for an `info`.
- The parity test filters its keys.
- `### Changed` already exists under Unreleased in `CHANGELOG.md`.
- Class-level parametrize gives its methods no `each` modifier, so the row rule changes no class-parametrized case.
- No existing `fixtures/test-integrity/` case pairs Python tests through R2: the parametrize fixtures there are `python-switch-off/*` and two TI02 removal controls. So the row rule should leave every existing fixture's result as it is.

The four concerns:

- **G1-1 (important):** row C2 of the THREAT-MODEL is not updated, although it is the row about reading PR-controlled blobs from git.
- **G1-2 (minor):** the quick-start table still says TI02 always fails in mode `block`.
- **G1-3 (minor):** the source-module read is not narrowed to what the test files import. In a large PR that makes the rule fail closed more often, and the LIMITS text does not say why.
- **G1-4 (minor):** the parse helper is worded so that a builder could swallow the Action's TypeScript load failure.

Griller axes with no finding:

- **Architecture and coupling:** no finding. The new selector follows `workflowSources.ts`, the rule is pure data flow, and core stays pure.
- **Error handling:** no finding. Every failure path is declared and fails closed toward `block`.
- **Observability:** no finding. A failed read is logged through `readChangedSources`, and the scanner hit on line 641 is the word "span" in "line span".
- **Security and privacy:** no finding beyond G1-1. No secret or PII; the detail holds no source text.
- **Testability:** presence recognised. The plan has unit, fixture, policy-precedence and real-interpreter tests for every AC and every control.
- **Documentation and comprehension:** rationale recognised for the clamp, the second parse and the whole-file shadow guard.

For the human's eye, not a finding against the plan:

- `docs/PRECISION.md` counts some removals of a test together with the API it covered as true TI02 blocks. Examples are `honojs/hono#5236` (a constructor overload, which stays `block` because `new` is not counted) and the pydantic deprecated-API removals (Python, out of scope).
- The rule is meant to lower exactly this class for JS/TS, so the precision re-run the SPEC leaves to the orchestrator is where that shows.

ADVISORY VERDICT: 4 concerns raised (0 blocking-severity, 1 important, 3 minor). They are for the human to weigh before /pharn-build. This is model judgment, not a guarantee about the plan's quality. The two floor results in the header are this run's only deterministic grill claims.
