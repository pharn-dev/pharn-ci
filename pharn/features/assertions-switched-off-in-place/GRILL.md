# GRILL — assertions-switched-off-in-place (round 3)

Plan: `pharn/features/assertions-switched-off-in-place/PLAN.md` · chain: GREEN (verified by pharn/floor/check-plan-spec-agree.mjs) · lessons: GREEN (verified by pharn/floor/check-plan-lessons.mjs)

mode: full (/pharn-grill assertions-switched-off-in-place, round 3 of a /pharn-loop re-plan, replan_from r2)

skills: mode=none (no-skills); read=[]

grillers: 10 registered, 10 printed (pharn/floor/griller-extract.mjs) — 139039 B of griller files, 72251 B printed; deep omission: 10 pharn-owned, 0 other; left out where present: guarantee-audit (10), machine-readable-emission (10), two-layers (10), layer-1 (10), finding-output (10); kept whole: none

## Deterministic plan scans (`pharn/floor/grill-scan.mjs`)

Advisory: each finding below gates nothing. The scanners detect a pattern's presence on a line; a scanner finding
is not the griller's judgment.

Findings: none (no secrets, PII or i18n scanner hit).

- `scan-plan-migrations`: mentions false. Not a finding: whether the plan needs or adequately declares this is the migrations griller's judgment.
- `scan-plan-observability`: mentions true — lines 101 (tracing), 792 (observability). Not a finding: whether the plan needs or adequately declares this is the observability griller's judgment.

## Findings

<!-- GRILL-FINDINGS:BEGIN — rendered by pharn/floor/grill-findings.mjs from grill-findings.json; do not edit -->
```yaml
- id: G3-1
  type: FINDING
  rule_id: "P7"
  severity: important
  file: "pharn/features/assertions-switched-off-in-place/PLAN.md:224"
  problem: "runnerNames takes the head's imported names, and a runner require binding counts as an import (Approach 3), so the added line itself puts its name in runnerNames: every modified JS test file that newly adds a line like `const assert = require(\"node:assert\")`, `const test = require(\"node:test\")` or `const expect = require(\"chai\").expect` gets a TI17 shadow warning even with no earlier import, which is ordinary test writing and much wider than the 'file switching from an ES import to require' case the docs and the fixture describe (the repo's own fixtures/exercise/pass-require/change.diff:14 adds exactly that line to a test file); the human should choose between documenting the full scope and excepting a binding whose initializer is itself the runner require of the same name, since that line binds the runner rather than shadowing it (a re-raise of G1-3 from the head-import angle)."
  evidence: "An added `const assert = require(\"node:assert\");` in a file that imports `assert` from a runner warns as a shadow of the runner it binds. For example, a file switching from an ES import to `require`."
- id: G3-2
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/assertions-switched-off-in-place/PLAN.md:202"
  problem: "The shadow reader and the exit reader are line-start text readers, so they also match a line inside a multi-line template or string literal or a Python docstring, such as test source text embedded in a test (this repo's own AC tests embed `const expect = ...` lines in template literals while importing `expect` from vitest); 'What TI17 misses' and 'What TI03 misses' do not name this false positive, and for the shadow form the head walk already visits every declaration node, so binding lines could come from the parse and avoid it."
  evidence: "with a one-line reader (`runnerShadow.ts`, `shadowBindingLines`). After leading white space, a line is a binding of"
- id: G3-3
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/assertions-switched-off-in-place/PLAN.md:108"
  problem: "An unconditional `ctx.skip()` or `this.skip()` at the top of a `beforeEach` or `beforeAll` hook body skips every test in its scope, but bodySkip is read on test blocks only: an added `ctx.skip()` in a hook gives no finding at all, and the docs contract has no phrase in 'What TI03 misses' that names this miss."
  evidence: "The JS/TS index gains `TestBlock.bodySkip?: number` on `kind: \"test\"` blocks only (`bodySkipLine`). It reads the"
```
<!-- GRILL-FINDINGS:END -->

## Summary (advisory)

Round 2's one replan finding (G2-1) is addressed. The docs contract now gives one exact phrase per SPEC
out-of-scope miss and per known false positive in each LIMITS section, the AC-10 mapping in `AC-TESTS.md` asserts
each phrase, and Approach 3's "Not read" list names Python shadowing and a binding in a file other than the test file.

This run checked the plan's load-bearing claims against the live tree (`33ebb9d5`). They all held:

- the refusal deep-equality in `exercise-imports.test.ts`;
- the five nine-entry Python context tuples, and the one `child_ctx[:IF] + (True,)` slice;
- `keepSignalFileText` already keeps setup-file and `conftest.py` text;
- `detectTI03`'s `existingFirst` cap ranking, and TI03's `STRENGTH` per-line merge;
- `movedInto` and the five TI06 reasons;
- the line pass reading `context.` and `this.skip(` but not `ctx.`;
- no `fixtures/ts-index` or `fixtures/py-index` golden holds a literal falsy `if` or a top-level body skip, so the
  goldens stay byte-identical;
- no existing fixture diff adds an exit line to a test, setup or conftest file. The one match, `tools/cli.py` in
  `TI13/warn-pragma-new-file.diff`, is not one of those files;
- the one existing fixture that adds a shadow-shaped binding (`fixtures/exercise/pass-require`) adds it to a new
  file, which the shadow form does not read.

Three new concerns, all on honest scope (P7):

- **G3-1 (important).** The runner-`require` false positive is wider than the plan says. Head imports count, and the
  added `require` line is itself a head import, so any modified CommonJS test file that adds a runner `require`
  binding warns. That includes a file that only now starts using `node:assert`, not just one switching from an ES
  import. The human should choose: document the real scope, or except the self-binding line. The SPEC's "shadows"
  wording arguably already allows the exception.
- **G3-2 (minor).** The two line readers cannot tell code from text inside a multi-line string or docstring. This
  false positive is not named in the docs. For the shadow form, taking binding lines from the parse would remove it.
- **G3-3 (minor).** A top-of-body skip in a `beforeEach` or `beforeAll` hook is not read and not named as a miss.

Griller notes, with no further findings:

- testability: a verification approach is declared and is detailed;
- architecture and coupling: the plan reuses the existing walk, pair pass and line-reader patterns, and adds no new
  shared state;
- security and privacy: the scans are clean; the new readers parse no new input beyond the kept diff text and the
  existing parse, and `docs/THREAT-MODEL.md` is updated;
- performance: linear reads, pinned by a growth test;
- error handling: the Python tuple-widening `IndexError` risk is named, and a test reaches every tuple;
- documentation and comprehension: the docs contract is explicit, and the rationale for each decision is written
  down;
- observability: there is no production runtime to observe.

ADVISORY VERDICT: 3 concerns raised (0 blocking-severity, 1 important, 2 minor) — for the human to weigh before /pharn-build
