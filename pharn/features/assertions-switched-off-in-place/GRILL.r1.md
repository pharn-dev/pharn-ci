# GRILL — assertions-switched-off-in-place

Plan: `pharn/features/assertions-switched-off-in-place/PLAN.md` · chain: GREEN (verified by pharn/floor/check-plan-spec-agree.mjs) · lessons: GREEN (verified by pharn/floor/check-plan-lessons.mjs)

mode: full (/pharn-grill assertions-switched-off-in-place), round 1, tree at `33ebb9d5`

skills: mode=none (no-skills); read=[]

grillers: 10 registered, 10 printed (pharn/floor/griller-extract.mjs) — 139039 B of griller files, 72251 B printed; deep omission: 10 pharn-owned, 0 other; left out where present: guarantee-audit (10), machine-readable-emission (10), two-layers (10), layer-1 (10), finding-output (10); kept whole: none

## Deterministic plan scans (`pharn/floor/grill-scan.mjs`)

Advisory: each finding below gates nothing. The scanners detect a pattern's presence on a line; a scanner finding
is not the griller's judgment.

Findings: none (no secrets, PII or i18n scanner hit).

- `scan-plan-migrations`: mentions false. Not a finding: whether the plan needs or adequately declares this is the migrations griller's judgment.
- `scan-plan-observability`: mentions true — lines 56 (tracing), 551 (observability). Not a finding: whether the plan needs or adequately declares this is the observability griller's judgment.

## Findings

<!-- GRILL-FINDINGS:BEGIN — rendered by pharn/floor/grill-findings.mjs from grill-findings.json; do not edit -->
```yaml
- id: G1-1
  type: FINDING
  rule_id: "P6"
  severity: blocking
  file: "pharn/features/assertions-switched-off-in-place/PLAN.md:263"
  problem: "Step 6 makes a refused indexTestFileWithImports return runnerImports and runnerGlobals as empty arrays, but packages/core/test/exercise-imports.test.ts:69 asserts toEqual({ result: { parsed: false, reason: \"too-large\" }, imports: [] }) on a refusal, so the extra keys fail an existing test the plan promises to leave unchanged (AGENTS.md rule 4); return the runner names some other way (only when parsed, or from a separate field absent on a refusal) or confirm with the human."
  evidence: "`indexTestFileWithImports` returns `{ result, imports, runnerImports, runnerGlobals }` (both empty on a refusal);"
- id: G1-2
  type: FINDING
  rule_id: "P5"
  severity: important
  file: "pharn/features/assertions-switched-off-in-place/PLAN.md:193"
  problem: "The SPEC scopes the exit call as warn \"never block\" and lists making any of the four forms block \"in any mode\" as a non-goal, yet the plan lets a policy TI03: block raise the exit and in-body-skip findings to block and pins that in a build-owned test; this reads the SPEC narrowly (mode, not policy) and is a scope decision for the human, not the plan."
  evidence: "makes them block in mode `block`, as it already does for TI03's other `warn` categories. That is the org's explicit"
- id: G1-3
  type: FINDING
  rule_id: "P5"
  severity: important
  file: "pharn/features/assertions-switched-off-in-place/PLAN.md:20"
  problem: "Because HEAD's runner require counts as a runner import and the shadow reader flags any added const/let/var of that name, an added `const assert = require(\"node:assert\")` in a modified test file (for example one switching from an ES import) is reported by TI17 as shadowing the very runner it imports; the plan drops the earlier exception without naming this false positive in LIMITS, so ask the human whether to exclude a runner-module require or document it."
  evidence: "no exception for `sys.exit(pytest.main())` and no exception for a `require` of an assertion library in a shadow binding"
- id: G1-4
  type: FINDING
  rule_id: "P7"
  severity: important
  file: "pharn/features/assertions-switched-off-in-place/PLAN.md:168"
  problem: "The SPEC scopes any added exit call, but the reader only matches a line that starts with it, so `if (failed) process.exit(1)`, `return process.exit()`, `x && process.exit(1)`, an aliased `from sys import exit` / `exit(1)` and `raise SystemExit` are missed, and the docs list in Step 19 does not name these misses in What TI03 misses."
  evidence: "An added line is an exit line when, after leading white space, it starts with Node's exit call (JS/TS file) or with"
- id: G1-5
  type: FINDING
  rule_id: "P7"
  severity: important
  file: "pharn/features/assertions-switched-off-in-place/PLAN.md:210"
  problem: "The plan names only the TI03 exit-only message mismatch, but the unchanged TEST_INTEGRITY_TI06 message lists exactly the five old reasons and the TEST_INTEGRITY_TI17 message says assertions that always pass, so a report whose only TI06 is the false-condition reason or whose only TI17 is a shadow shows a message that does not describe it; neither mismatch is named in the docs."
  evidence: "No `TEST_INTEGRITY_TI03`, `TI06` or `TI17` message text or fix hint changes; `registry.ts` is not touched. A report whose only TI03 finding is an exit call keeps TI03's message about skipped tests; that mismatch is named in the docs."
- id: G1-6
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/assertions-switched-off-in-place/PLAN.md:135"
  problem: "The shadow form reads only compared (modified or renamed) test files, so a shadowing binding in a test file the change adds is never reported, and that miss is not in the planned What TI17 misses bullets."
  evidence: "`detectTI17(diff, touched?)` then reads the added lines of each compared JS/TS test file whose `runnerNames` is set"
- id: G1-7
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/assertions-switched-off-in-place/PLAN.md:119"
  problem: "The six runner modules come from the SPEC and leave out `node:assert/strict` and `assert/strict`, the usual import for node:test users, so `import assert from \"node:assert/strict\"` followed by an added `const assert = …` gives no TI17; LIMITS names only the @playwright/test case."
  evidence: "**imported**: a local binding name that an import from one of the SPEC's six runner modules (`vitest`, `@jest/globals`, `node:test`, `node:assert`, `assert`, `chai`)"
- id: G1-8
  type: FINDING
  rule_id: "P1"
  severity: minor
  file: "pharn/features/assertions-switched-off-in-place/PLAN.md:393"
  problem: "AC-TESTS.md maps AC-10 to literal substrings `import rename` and `ignores scope` in What TI17 misses, but Step 19 words them as \"the import-rename miss\" and \"the scope-blind shadow match\", which contain neither; the build should write the exact phrases or AC-10 fails."
  evidence: "severity, the scope-blind shadow match (`const test = cases[0]`), the import-rename miss, a destructured"
- id: G1-9
  type: FINDING
  rule_id: "P6"
  severity: minor
  file: "pharn/features/assertions-switched-off-in-place/PLAN.md:547"
  problem: "The guard ac-pyparity2-no-python-skip.test.ts flags any word holding python followed by optional space and `?` anywhere in a test file, so a title or comment such as \"…in Python?\" trips it, which is wider than the plan's \"ternary on a python-named flag\" description given to the test stage."
  evidence: "whose argument names a python flag, and a ternary on a python-named flag, also trip the guard."
```
<!-- GRILL-FINDINGS:END -->

## Summary (advisory)

The plan's free text was read as untrusted DATA. I checked its claims about the repository against the live tree at
`33ebb9d5` and most of them hold:

- `keepSignalFileText` already keeps JS/TS and Python text, so setup files and `conftest.py` need no diff-reader change.
  The plan's Risks section already reports the SPEC assumption that says otherwise.
- The Python index has exactly five nine-entry context tuples plus the one `child_ctx[:IF] + (True,)` slice.
- `parseJsTestCall` reads `context.` and `this.skip(` but never `ctx.`.
- The `this.skip()` cases in `ac-ti03-in-body` and `ac-ti0304-details` are diff-only.
- No existing fixture diff adds an exit line in a test, setup or conftest file.
- No `fixtures/ts-index` / `fixtures/py-index` golden holds a literal falsy `if` or a first-parameter skip.
- The purity regex and the TI03 cap ranking work the way the plan says.

Concerns, most important first:

1. **One existing test breaks (G1-1).** `exercise-imports.test.ts` deep-equals the refusal shape of
   `indexTestFileWithImports`. Step 6 as written adds two keys to that shape and fails the test, which rule 4 forbids
   changing. This is a small redesign (keep the refusal shape exactly `{ result, imports }`), but the build stage
   should not find it out by surprise.
2. **Two scope questions for the human (G1-2, G1-3).**
   - A policy raise turns the exit and in-body-skip forms into `block`, while the SPEC says exit calls are "never
     block".
   - A runner `require` added as its own line counts as a shadow of itself.
   The plan chose one reading in each case without asking.
3. **Honest-scope gaps in LIMITS (G1-4, G1-5, G1-6, G1-7).** These misses and mismatches are unnamed:
   - exit calls that do not start the line;
   - the unchanged TI06 and TI17 messages that do not describe the new findings;
   - shadow bindings in added test files;
   - `node:assert/strict` imports.
4. **Stage hand-off details (G1-8, G1-9).** These are the exact AC-10 phrases, and the guard's wider `python…?`
   pattern.

Griller axes with no finding:

- **architecture / coupling:** new leaves sit beside the signals that own them. TI17 now reads `touched`, which
  `check()` already computes. As a matter of style, `Ti03Category` in `ti03Pairs.ts` gains `exit`, which only the line
  pass produces.
- **security / privacy:** the scanners are clean. The new untrusted-input reads are linear and emit fixed sentences
  only, the Python raw key is validated, and THREAT-MODEL residuals 15 and 44 are updated.
- **error-handling:** the plan names the refusal paths (empty runner names, an `IndexError` risk if a tuple is missed).
- **observability:** the observability scan hits are incidental. The product is a pure check with no telemetry
  (AGENTS.md rule 5), and its output is the report itself.
- **performance:** every reader is linear, and the plan includes a growth test.
- **documentation:** a docs contract is present.
- **comprehension:** the plan gives the reasons for the STRENGTH order and the counting bound.
- **testability:** build-owned tests and an acceptance mapping are present.

ADVISORY VERDICT: 9 concerns raised (1 blocking-severity, 8 advisory: 4 important, 4 minor), for the human to weigh before /pharn-build. This verdict is model judgment and does not say the plan is sound.
