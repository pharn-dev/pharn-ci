# GRILL — ti04-test-index-2 (round 1)

Plan: `pharn/features/ti04-test-index-2/PLAN.md` · chain: GREEN (verified by pharn/floor/check-plan-spec-agree.mjs) · lessons: GREEN (verified by pharn/floor/check-plan-lessons.mjs)

skills: mode=none (no-skills); read=[]
grillers: 10 registered, 10 printed (pharn/floor/griller-extract.mjs) — 139039 B of griller files, 72251 B printed; deep omission: 10 pharn-owned, 0 other; left out where present: guarantee-audit (10), machine-readable-emission (10), two-layers (10), layer-1 (10), finding-output (10); kept whole: none

## Deterministic plan scans (`pharn/floor/grill-scan.mjs`)

Advisory: each finding below gates nothing. The scanners detect a pattern's presence on a line; a scanner finding
is not the griller's judgment.

Findings: none (no secrets, PII or i18n scanner hit).

- `scan-plan-migrations`: mentions false. Not a finding: whether the plan needs or adequately declares this is the migrations griller's judgment.
- `scan-plan-observability`: mentions false. Not a finding: whether the plan needs or adequately declares this is the observability griller's judgment.

## Findings

<!-- GRILL-FINDINGS:BEGIN — rendered by pharn/floor/grill-findings.mjs from grill-findings.json; do not edit -->
```yaml
- id: G1-1
  type: FINDING
  rule_id: "P1"
  severity: important
  file: "pharn/features/ti04-test-index-2/PLAN.md:27"
  problem: "If 'bare fit or fdescribe' is built as 'fit or fdescribe with no members', then fit.each(table)(...), fdescribe.each(...) and fit.skip(...) stop being a focus on the indexed path. The line reader reads them today: parseLiteralJsTestCall starts the token at only for a JS_ONLY_HEADS head and never overwrites it, and blockCall's TEST_WORDS gives fit the only modifier whatever members follow. That would be a fail-open against the SPEC Scope 'records the focus of a call for every spelling the line reader reads as a focus today'. Step 10 tests no fit or fdescribe with members."
  evidence: "The token is `only` for a bare `fit` or `fdescribe`. Otherwise the first member that bears a token decides, as `tokenOf` does today"
- id: G1-2
  type: FINDING
  rule_id: "P7"
  severity: important
  file: "pharn/features/ti04-test-index-2/PLAN.md:81"
  problem: "The rewritten LIMITS residual list does not carry over today's false-positive sentence ('a test helper that happens to be named fit and is called at the start of a line fires'). Since focusCall reads every call expression and requires no block-like arguments, a new call to a local fit(...) anywhere, such as expect(fit(points)) or const m = fit(data), now gives a TI04 block. The docs must say the false positive widened from line starts to any position, or the human decides whether the focus record should require block arguments for fit/fdescribe (which would lose parity for it.only(name, handler))"
  evidence: "Name the residuals: parse by file extension (a runner that compiles `.ts` as TSX), `eval` and `new Function` text, V8 HTML-like comments, a focus copied onto a second block of the same kind and name, and an unknown-index file keeping the line reader's misses"
- id: G1-3
  type: FINDING
  rule_id: "P2"
  severity: minor
  file: "pharn/features/ti04-test-index-2/PLAN.md:15"
  problem: "The plan treats any side the index parsed as decidable, but the index accepts up to MAX_TEST_INDEX_SYNTAX_ERRORS (10) syntax errors. On such a side TypeScript's error recovery, not the runner's parser, decides whether a focus call exists, and with diff lines no longer read nothing backstops it. Neither the plan nor the AC-13 residual list says whether a side with syntaxErrors > 0 decides by the index or falls back to the line reader. Question for the human."
  evidence: "with entries only for the JS/TS files whose focus the index can decide: a compared file indexed on both sides, or an added file indexed at `HEAD`"
- id: G1-4
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/ti04-test-index-2/PLAN.md:29"
  problem: "For it.only.each(table)(name, fn) the focus record is named after the inner call's first argument (the table). The SPEC Assumption says a non-plain name 'is compared by the name text the index records for it', and the block index records the outer call's first argument. So on the indexed path, renaming a focused .each test gives no signal, despite the Constraint that a focused block whose own name changes gives one. This keeps line-reader parity, but the plan should name the choice, or read the outer call's name."
  evidence: "The name is the first argument's name text as the index records block names (`nameFromArgument`, without `.each`)"
- id: G1-5
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/ti04-test-index-2/PLAN.md:84"
  problem: "Step 11 moves the 400-character and 5000-line caps into the unknown-index residuals. Today those caps share one LIMITS bullet with 'at most 20 signals are given per file', which still holds for every file, indexed or not. The rewrite must keep the 20-signal cap stated for all files and not let it go with the caps."
  evidence: "unknown-index file keeping the line reader's misses (start of line, removed-line excuse, the 400-character and 5000-line caps, alias-declaration-only focus)"
- id: G1-6
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/ti04-test-index-2/PLAN.md:160"
  problem: "Comparing against the whole base file's focus set is broader than the line reader's removed-line set. For an indexed file, a focus added to a second test that shares a name with an untouched focused test in the base is a new miss: the line reader catches it today because no removed line excuses it. The Risks section calls the behaviour 'as the line reader did' and the SPEC Assumption calls it 'stays a miss'. The PR body and LIMITS should say it is narrower than before."
  evidence: "Two focused blocks of one identity at `HEAD` against none at base give one signal per line, as the line reader did."
- id: G1-7
  type: FINDING
  rule_id: "P3"
  severity: minor
  file: "pharn/features/ti04-test-index-2/PLAN.md:93"
  problem: "Moving the member-token rule (JsToken, JS_SKIP_WORDS, JS_ONLY_WORD, tokenOf) into jsTestNames.ts gives the 'one JS/TS test-name grammar' module a second thing to own: what a modifier means. Its header comment must be widened to say so, or the rule needs its own root module."
  evidence: "`packages/core/src/jsTestNames.ts` — gains `JsToken`, `JS_SKIP_WORDS`, `JS_ONLY_WORD` and `jsMemberToken` (moved from testLines.ts)"
```
<!-- GRILL-FINDINGS:END -->

## Summary of concerns (advisory)

All the findings quote the plan's untrusted text as DATA. These are model judgments read against the live code this run
(`signals/ti04.ts`, `signals/testLines.ts`, `jsTestNames.ts`, `testIndex/walk.ts`, `testIndex/blocks.ts`,
`testIndex/constAliases.ts`, `testIndex/indexTestFile.ts`, `signals/testPairs.ts`, `check.ts`, the TI04 fixtures and
`docs/LIMITS.md`).

- **Parity of the focus rule (G1-1).** The SPEC promises that the index reads every focus spelling the line reader
  reads. `fit` and `fdescribe` followed by members are the one place where "bare" can be read either way, and only
  one reading keeps parity. Pin it in the plan and add `fit.each(...)` to step 10.
- **Precision and doc honesty (G1-2, G1-5, G1-6).** Reading calls anywhere in the code is the SPEC's intent, and it
  widens one known false-positive class (`fit` helpers) and narrows one known catch (a second block with a focused
  name). LIMITS should state both, and it should keep the 20-signal cap for every file.
- **Where the parser is the only judge (G1-3).** With diff lines no longer read, TypeScript's error recovery on a
  file with 1 to 10 syntax errors decides alone. This may be acceptable, since a runner usually rejects such a file
  too, but neither the SPEC nor the plan says so. It is a question for the human.
- **Naming and structure (G1-4, G1-7).** The `.each` naming keeps line-reader parity but departs from the SPEC's
  "name the index records". The token rule's move widens what a root module owns.

Noted without a finding (fit recognized):

- The jsFocus map follows the established `jsAliases` pattern in `TouchedTests`. TI04 stays a leaf that reads data
  handed over by `check.ts`, and `focus.ts` reaches only the root `jsTestNames.ts` and its own module.
- The walk visits every node and refuses past `MAX_TEST_INDEX_DEPTH`, which routes a deep file to the fallback.
- The five directory fixtures under `fixtures/test-integrity/TI04/` give the same result on the index path, by
  reading their base and head texts. The plain `.diff` fixtures carry no sources, so they stay on the line reader.
- I confirm step 9's reading: the fallback still uses `parseJsTestCall` with the alias maps, the removed-name excuse,
  `TI04_TAIL_TRIGGERS` and `tailAliasNames`, so the deletion clause deletes nothing.
- Every behavioural AC's Then is false before the build, so each test can fail first. The CLI diffs commits only
  (`main.ts`, base...HEAD), so AC-12's dirty working tree is consistent with the plan.
- Grillers. Security, privacy and i18n scanners are clean. Observability, migrations, performance and error handling:
  no concern warranted for a pure core change with a linear walk and fail-closed fallbacks. Testability: a
  verification approach is present (acceptance mapping, step 10).

ADVISORY VERDICT: 7 concerns raised (0 blocking-severity, 7 advisory: 2 important, 5 minor), for the human to weigh
before /pharn-build. This is not a statement that the plan is sound.
