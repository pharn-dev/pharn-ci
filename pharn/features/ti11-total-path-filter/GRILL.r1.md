# GRILL — ti11-total-path-filter (round 1, attempt 2)

Plan: `pharn/features/ti11-total-path-filter/PLAN.md` · chain: GREEN (verified by pharn/floor/check-plan-spec-agree.mjs) · lessons: GREEN (verified by pharn/floor/check-plan-lessons.mjs)

skills: mode=none (no-skills); read=[]

grillers: 10 registered, 10 printed (pharn/floor/griller-extract.mjs) — 139039 B of griller files, 72251 B printed; deep omission: 10 pharn-owned, 0 other; left out where present: guarantee-audit (10), machine-readable-emission (10), two-layers (10), layer-1 (10), finding-output (10); kept whole: none

## Deterministic plan scans (`pharn/floor/grill-scan.mjs`)

Advisory: each finding below gates nothing. The scanners detect a pattern's presence on a line; a scanner finding
is not the griller's judgment.

Findings: none (no secrets, PII or i18n scanner hit).

- `scan-plan-migrations`: mentions false. Not a finding: whether the plan needs or adequately declares this is the migrations griller's judgment.
- `scan-plan-observability`: mentions true — lines 43 (logging), 622 (logging). Not a finding: whether the plan needs or adequately declares this is the observability griller's judgment.

## Findings

<!-- GRILL-FINDINGS:BEGIN — rendered by pharn/floor/grill-findings.mjs from grill-findings.json; do not edit -->
```yaml
- id: G1-1
  type: FINDING
  rule_id: "P7"
  severity: important
  file: "pharn/features/ti11-total-path-filter/PLAN.md:372"
  problem: "The planned 'What TI11 misses' bullet lists spellings that are really not total next to spellings GitHub does read as total (an escaped glob such as \"\\x2a\\x2a\", which the readable path passes silently; a block-scalar glob, which the fallback's hit (a) usually catches) under one 'are not total' clause, and it never names the cheap equivalent ways to stop a workflow on every pull request that a readable copy passes without a signal: another total spelling such as '**/**/**', `branches-ignore: ['**']` or `branches: []` under `pull_request:`, `types: [closed]`, or a `paths` list of directories that do not exist; the bullet should state these as misses rather than leave a reader to think the path-filter attack class is closed."
  evidence: "- Only the three total globs and their negations count, so `/**`, `*`, `['**', '!src/**']`, `paths: ~`, escaped"
- id: G1-2
  type: FINDING
  rule_id: "P2"
  severity: important
  file: "pharn/features/ti11-total-path-filter/PLAN.md:211"
  problem: "The reader refuses a double-quoted key holding an escape but reads a double-quoted filter entry with an escape as written, so `paths-ignore: [\"\\x2a\\x2a\"]` (which GitHub decodes to `**`) stays on the readable path as a filter that is not total and gives no signal, and the fallback tokenizer misses it too; the plan follows the SPEC, which puts escaped globs out of scope, but a fail-closed alternative within the Intent (refuse a copy whose pull request filter entry holds an escape other than `\\\"` and `\\\\`, and let the fallback hit an added filter entry holding one) needs a SPEC amend, so this is a question for the human."
  evidence: "- A double-quoted key holding `\\`."
- id: G1-3
  type: FINDING
  rule_id: "P2"
  severity: important
  file: "pharn/features/ti11-total-path-filter/PLAN.md:133"
  problem: "'Runs tests' is only a TI11 test command on some line of either copy, so a workflow whose test job is a call to a local reusable workflow (`uses: ./.github/workflows/test.yml`) never runs tests by this rule and a total filter added to it passes silently; combined with the existing 'Moved steps' rule (moving a test job into a reusable workflow blocks once and is cleared with the accept label) this is a two-pull-request evasion, and the planned LIMITS line only says reusable workflows are 'not followed'; either count a job-level `uses:` of a local workflow as running tests (fail closed, a SPEC amend) or state the consequence in LIMITS in those words."
  evidence: "filter key under a counting trigger. \"Runs tests\" means that some line of the HEAD text or of the base text makes"
- id: G1-4
  type: FINDING
  rule_id: "P3"
  severity: minor
  file: "pharn/features/ti11-total-path-filter/PLAN.md:234"
  problem: "The reader and the tokenizer each get a comment rule of their own, while `packages/core/src/signals/yamlLines.ts` `findComment` documents itself as the one comment rule the config reader and the test-integrity readers share so they cannot disagree on where a value ends, and TI11's trigger rule keeps using it; `findComment` toggles on `\\\"`, the new rule honours it, so two TI11 rules can read one line differently, and the plan's header-comment rationale covers P13's reader but not this divergence; either put the escape-aware rule in one shared place or state why a third rule is needed."
  evidence: "- It drops one trailing CR, then strips a YAML comment: a `#` at the start or after a space or tab, outside quotes."
- id: G1-5
  type: FINDING
  rule_id: "P6"
  severity: minor
  file: "pharn/features/ti11-total-path-filter/PLAN.md:108"
  problem: "The FALLBACK detail is one sentence for every cause (a cap, a missing copy from a shallow checkout or a compare-API diff, or a refused shape), core cannot log, and node-io logs only an unavailable read, so a team hit by one of the false blocks the plan accepts cannot tell from the report why its workflow was not read in full or what to change; a closed set of fixed sentences, one per cause and each still containing 'could not be read in full' and quoting nothing, would keep the redaction rule and the criteria, and whether that fits the SPEC's 'a fixed sentence' is a question for the human."
  evidence: "- FALLBACK: \"A workflow that could not be read in full gains a path filter or glob that may match every path, or loses"
- id: G1-6
  type: FINDING
  rule_id: "P6"
  severity: minor
  file: "pharn/features/ti11-total-path-filter/PLAN.md:34"
  problem: "The live-state reads do not include the private product spec the project's local rules name as the source of every test-integrity signal (`product/TEST-INTEGRITY-SPEC.md`, outside this worktree), whose TI11 row lists no total path-filter rule and places `paths-ignore` judging under policy (E5); the plan cannot write that file, but it neither names the row as a follow-up for the coordinator nor checks that the new rule agrees with it."
  evidence: "### Live state read this run (tree at 996d9116; only this feature's record is untracked)"
```
<!-- GRILL-FINDINGS:END -->

## Summary (advisory)

This is attempt 2's first grill. The plan carries attempt 1's design, which went through three grill rounds, plus the
three round-3 fixes the amended SPEC pins as AC-20 to AC-22 (comments stripped, key spaces trimmed, the section 8
intro). Those three fixes are in the plan's Design, Steps and Acceptance mapping. The earlier rounds' concerns (separate
budgets, CRLF, the fallback walk, the docs on section 8 and residual 18, fixed `gitBatch` counts) are addressed, so they
are not raised again.

Checked against the live tree this run:

- Every `check()` consumer of `testSources` (`ti03Aliases`, `ti09Shared`, `testPairs`, `ti10`, `ti01`, the Python
  index through `pythonTestSourceFiles`) looks up files by path or filters to test files. So merging the workflow
  copies into `testSources`, the route the SPEC fixes, changes no other signal's input.
- `planTestSourceReads` returns paths in code-unit order, so the sorted union in `mergeWorkflowSources` keeps the tests
  side's order.
- `readChangedSources` takes optional `limits` and makes no git call on an empty selection.

The three important findings are about the residual attack surface, not about whether the planned code is correct.

- G1-1: the LIMITS bullet does not name the equivalent silent skips. These are another total glob spelling,
  `branches-ignore: ['**']`, `branches: []`, `types: [closed]` and `paths` entries that match nothing. The bullet also
  puts escaped globs under "not total", although GitHub reads them as total.
- G1-2: an escaped double-quoted glob passes on the readable path.
- G1-3: a workflow that runs its tests through a local reusable workflow never "runs tests" under this rule, which
  opens a two-PR evasion.

G1-2 and G1-3 follow the SPEC as written. Closing either one needs a SPEC amend, so each is a question for the human.
The minor findings:

- G1-4: a third comment rule beside `yamlLines.findComment`.
- G1-5: one FALLBACK sentence for every cause.
- G1-6: the private product spec's TI11 row is not mentioned.

The other grillers found nothing to raise:

- Architecture fits the pattern of the dependency and self-modification readers.
- No scaling risk was found: one extra git read pair, only when a workflow changes, and single-pass readers.
- No PII and no secrets.
- The verification is declared: AC-TESTS.md plus four test files outside the acceptance tests.

ADVISORY VERDICT: 6 concerns raised (0 blocking-severity, 3 important, 3 minor) — for the human to weigh before
/pharn-build. The floor results in the header are this run's only grill guarantees.
