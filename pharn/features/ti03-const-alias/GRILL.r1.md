# GRILL — ti03-const-alias (round 1)

Plan: `pharn/features/ti03-const-alias/PLAN.md` · chain: GREEN (verified by pharn/floor/check-plan-spec-agree.mjs) · lessons: GREEN (verified by pharn/floor/check-plan-lessons.mjs)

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
  rule_id: "P0"
  severity: blocking
  file: "pharn/features/ti03-const-alias/PLAN.md:45"
  problem: "Alias names exclude only the line reader's head words, not the index's own words (suite, beforeEach, afterEach, beforeAll, afterAll, before, after), and blockCall consults the alias before its word tables, so `const suite = context;` makes the index drop the describe.skip it reads today from `suite.skip(\"g\", ...)` (context is in no index table) while the line pass, finding no removed opening of g, files the skip as `adds` (warn): a block finding becomes a warn. This breaks the SPEC Constraint that an alias can only add a reading and the plan's own claim that it does; the fix is to exclude every word the index tables read from the alias names, or to look up the word tables first in blockCall, plus a must-not-downgrade fixture."
  evidence: "its name is an `Identifier` whose `text` passes `isJsName` and fails `isJsTestHead`; ... This runs before the word tables are looked up. ... An alias only adds a reading. The literal spelling is always tried first, an alias name is never a head word"
- id: G1-2
  type: FINDING
  rule_id: "P7"
  severity: important
  file: "pharn/features/ti03-const-alias/PLAN.md:46"
  problem: "Nothing bounds an alias spelling's length (member names can be arbitrarily long, and up to about 1000 members get past the index depth cap), yet every call line through the alias is re-parsed as `spelling + line.slice(headEnd)` and every indexed call prepends all of the alias's members, so a crafted test file (one long spelling plus many short `d(` lines) costs O(lines x spelling) work, which breaks the SPEC Constraint that alias reading stays linear in the file's length; a cap on candidacy (a few members, or a spelling of at most about 120 characters) fixes both places."
  evidence: "its initializer is an `Identifier`, or a chain of `PropertyAccessExpression`s with no `questionDotToken`, each member an `Identifier` that passes `isJsName`; ... The rewritten text is `spelling + line.slice(headEnd)`, parsed with no map"
- id: G1-3
  type: FINDING
  rule_id: "P3"
  severity: important
  file: "pharn/features/ti03-const-alias/PLAN.md:38"
  problem: "No file under packages/core/src/testIndex imports from ../signals today (signals depend on testIndex, verified this run), and the plan makes testIndex/constAliases.ts import isJsName and isJsTestHead from signals/testLines.ts, which inverts that layering. The SPEC's wording ('imported from the line reader') is what forces this, so the human should decide whether a neutral module that both import, re-exported from testLines.ts, still meets the SPEC's 'never copied' intent."
  evidence: "`isJsTestHead(word)` says whether a word is one of the line reader's head words (`JS_HEADS`, `JS_SKIP_HEADS`, `JS_ONLY_HEADS`). The index imports both and copies neither (SPEC Scope)."
- id: G1-4
  type: FINDING
  rule_id: "P1"
  severity: important
  file: "pharn/features/ti03-const-alias/PLAN.md:95"
  problem: "The pair-pass change (jsConstant reading a block's opening line through the side's alias map, so `d(true)(...)` under `const d = it.skipIf` counts as unconditional) is covered by no AC, no fixture and no case in the Step 13 unit test, so a build that skips that edit passes every planned test."
  evidence: "In `ti03Pairs.ts`, `viewOf` keeps the side's JS map, and `jsConstant` reads the opening line through it, so `d(true)(…)` under `const d = it.skipIf` is unconditional, as `it.skipIf(true)(…)` is."
- id: G1-5
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/ti03-const-alias/PLAN.md:191"
  problem: "The base side of a moved-file pair comes from TI01's indexDeletedTestFiles, whose indexTestFile now reads aliases in blockCall, but its path never gets a TouchedTests.jsAliases map, so jsConstant reads `d(true)(...)` under `const d = it.skipIf` as CONDITIONAL while the index records skipIf. A head test literally skipped with `it.skipIf(true)` then becomes a false `existing` (block) finding. The 'only adds a reading' claim leaves out this half-applied case."
  evidence: "`ti03Pairs.ts`: `FileView` keeps the side's JS map (`input.aliases?.base(path)` or `.head(path)`), and `modifierState` passes it to `jsConstant`"
- id: G1-6
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/ti03-const-alias/PLAN.md:325"
  problem: "docs/checks/test-integrity.md (lines 80-82) describes TI03's alias resolution as Python import aliases only, read from the parser's reading of top-level imports, and the plan updates only docs/LIMITS.md and CHANGELOG.md, so that page will not mention the new JS/TS const alias reading."
  evidence: "`docs/LIMITS.md` — the TI03 and TI04 \"Forms at the start of a line\" entries (Step 9)"
- id: G1-7
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/ti03-const-alias/PLAN.md:202"
  problem: "An ASCII alias name written with an identifier escape (`const \\u0064 = describe.skip;`) has Identifier.text `d` in the index, so the index reads it, while the line reader stops at the backslash of a `\\u0064(` call line. The planned LIMITS sentence saying the index and the line reading read the alias name 'the same way' therefore overstates the parity."
  evidence: "the test index and the line reading read the alias name the same way, with one name grammar (ASCII letters, digits, `_` and `$`), so a name with another letter is read by neither"
- id: G1-8
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/ti03-const-alias/PLAN.md:155"
  problem: "The new constAliases.ts will list binding kinds and NodeFlags, and the plan never says these must be read inside functions, not as module-level tables. parse.ts records why: a module-level `ts.` read loads the Action's vendored TypeScript at import time, which ac-bundle-size-lazy.test.ts catches only after `pnpm build`."
  evidence: "2. `packages/core/src/testIndex/constAliases.ts` (new):"
```
<!-- GRILL-FINDINGS:END -->

## Summary of concerns (advisory)

I checked the plan against the live code this run: `testLines.ts`, `blocks.ts`, `walk.ts`, `indexTestFile.ts`,
`runnerNames.ts`, `testPairs.ts`, `ti03.ts`, `ti04.ts`, `ti03Aliases.ts`, `ti03Pairs.ts`, `check.ts`, `ti01.ts` and
`parse.ts`. Its description of today's code is accurate. A `git grep` repeated this run found no top-level `const`
alias of a runner spelling in `fixtures`, `packages/*/test`, `scripts` or `examples`, the Skylos fixtures included, so
no pinned output should move.

- **The main concern (G1-1).** The plan's safety rule, that an alias only adds a reading, rests on two things: the
  line reader tries the literal spelling first, and an alias name is never a line-reader head word. The index has
  neither protection for the words only it knows (`suite` and the six hook words), because `blockCall` replaces the
  root before it looks up its word tables. An alias whose root the index does not know (`context`, `specify`,
  `xcontext`, `xspecify`) under the name `suite` therefore takes a `describe.skip` away from the index. The line
  pass, with no removed opening to match, then drops the finding from block to warn. Both fixes are small. A fixture
  for this case should come with the fix.
- **Cost bound (G1-2).** A spelling longer than any real one gives no benefit and makes the cost quadratic. Capping it
  at candidacy keeps the SPEC's linear-time constraint.
- **Layering (G1-3).** This is a question for the human. The SPEC asks for the import "from the line reader", which
  makes `testIndex` depend on `signals` for the first time.
- **Coverage gap (G1-4).** No planned test exercises the `ti03Pairs` change.
- **Minor (G1-5 to G1-8).** A half-applied alias on the base side of a moved file, a docs page that still describes
  only Python aliases, the identifier-escape exception to "the same way", and the rule that TypeScript must load
  lazily.

**Checked with no finding.**

- **Trust (P2).** Alias names and spellings stay inside `TouchedTests` and never reach a signal or the report.
- **THREAT-MODEL.** I agree that no update is needed: the same text goes through the same `createSourceFile` call,
  nothing new is written, and no new call is made.
- **Binding count.** It counts more than it needs to in two places, both safe because they can only cause a miss:
  - parameters of function types count, although the plan says type-only names do not;
  - assignments to a top-level `const` name throw at run time anyway.
- **Error handling, observability, privacy and i18n.** Nothing applies: the change is a pure function over parsed text,
  with refusal paths unchanged and nothing that runs in production.

**Two points the plan raised itself, which I did not turn into findings.**

- **AC-7's escape wording.** Either reading gives no alias, so the AC passes either way.
- **AC-4's placement.** The finding lands on the test's context line 3, not on the changed `const` line 1. That
  matches the SPEC, which asks only for a signal of the file. Whether reviewers would rather see it at line 1 is the
  human's call.

ADVISORY VERDICT: 8 concerns raised (1 blocking-severity, 7 advisory: 3 important, 4 minor), for the human to weigh before /pharn-build. These are judgments made by a model, and no plan-quality claim rests on them.
