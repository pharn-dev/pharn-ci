# GRILL — assertions-switched-off-in-place (round 2)

Plan: `pharn/features/assertions-switched-off-in-place/PLAN.md` · chain: GREEN (verified by pharn/floor/check-plan-spec-agree.mjs) · lessons: GREEN (verified by pharn/floor/check-plan-lessons.mjs)

mode: full (/pharn-grill assertions-switched-off-in-place, round 2 of a /pharn-loop re-plan, replan_from r1)

skills: mode=none (no-skills); read=[]

grillers: 10 registered, 10 printed (pharn/floor/griller-extract.mjs) — 139039 B of griller files, 72251 B printed; deep omission: 10 pharn-owned, 0 other; left out where present: guarantee-audit (10), machine-readable-emission (10), two-layers (10), layer-1 (10), finding-output (10); kept whole: none

## Deterministic plan scans (`pharn/floor/grill-scan.mjs`)

Advisory: each finding below gates nothing. The scanners detect a pattern's presence on a line; a scanner finding
is not the griller's judgment.

Findings: none (no secrets, PII or i18n scanner hit).

- `scan-plan-migrations`: mentions false. Not a finding: whether the plan needs or adequately declares this is the migrations griller's judgment.
- `scan-plan-observability`: mentions true — lines 84 (tracing), 724 (observability). Not a finding: whether the plan needs or adequately declares this is the observability griller's judgment.

## Findings

<!-- GRILL-FINDINGS:BEGIN — rendered by pharn/floor/grill-findings.mjs from grill-findings.json; do not edit -->
```yaml
- id: G2-1
  type: FINDING
  rule_id: "P1"
  severity: important
  file: "pharn/features/assertions-switched-off-in-place/PLAN.md:545"
  problem: "SPEC AC-10's Then requires docs/LIMITS.md to name, under the TI06, TI03 and TI17 sections, every miss the SPEC lists as out of scope, but the docs contract leaves out two TI17 non-goals (shadowing in Python, and a binding added in a file other than the test file) and the TI06 non-goal `false && x` and a variable holding `false` (it names only a constant); AC-TESTS checks only `import rename` and `ignores scope`, so this gap would pass the AC test unnoticed."
  evidence: "- **TI17:** the bullets of Approach 3, \"Bounds the docs name\". One bullet must contain the exact phrase"
- id: G2-2
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/assertions-switched-off-in-place/PLAN.md:205"
  problem: "A same-scope rebind to an extended runner, the Vitest `test.extend` pattern in one file (`import { test as base } from \"vitest\"` with an added `const test = base.extend({ ... })` in a file that imported `test` from `vitest` at the merge base), is reported as a shadow even though the tests still run; it is neither a scope case nor the runner-require case, and it is not named as a known warn-only false positive in What TI17 misses or pinned by a fixture."
  evidence: "- **Scope.** The match is scope-blind: a `const test = cases[0]` in a helper of a file that calls the global `test(`"
- id: G2-3
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/assertions-switched-off-in-place/PLAN.md:741"
  problem: "An exit call in a hook that runs after every test, such as `os._exit(exitstatus)` in a conftest.py `pytest_sessionfinish` (a common workaround for hanging threads) or `process.exit()` in a setup file's `afterAll`, ends nothing early but warns with the sentence that it can end the run before the remaining tests; it is not among the known false positives the plan has LIMITS name."
  evidence: "- an exit under `pytest.raises(SystemExit)`, after a mocked `process.exit`, under `if __name__ == \"__main__\":`"
- id: G2-4
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/assertions-switched-off-in-place/PLAN.md:233"
  problem: "What TI03 misses names the line-start exit misses and Go os.Exit, but not the other calls that end a run the reader never looks for (`pytest.exit(`, Node's abort and kill-self calls, `os.abort()`), so the bound of the exit form is stated incompletely."
  evidence: "**Line-start only (G1-4).** An exit call that does not start its line is not read, and \"What TI03 misses\" names these"
```
<!-- GRILL-FINDINGS:END -->

## Summary (advisory)

All seven round-1 findings triaged `replan` (G1-1, G1-3 to G1-8) are addressed in this plan, and I checked the ones
that rest on live code this run:

- **G1-1.** `packages/core/test/exercise-imports.test.ts:68-69` deep-equals the refusal object. Under the plan, all five
  refusal returns in `indexTestFile.ts` stay as they are, and the optional `runner` key appears only on the parsed
  return.
- **Fixtures and goldens.** No existing compared test-integrity fixture has an added runner-name binding, an added
  param or `this` skip, or an exit call in a test or setup file. The only added `const assert = require(...)` is in an
  added file (`fixtures/exercise/pass-require`), which the shadow form does not read. No golden index fixture holds an
  assertion under a literal falsy `if`. The one param-receiver skip there (`login.spec.ts`) has a destructured
  parameter, so it gets no `bodySkip`.
- **Line pass today.** On today's code `context.skip();` and `this.skip();` give a `cannot-place` finding, and
  `ctx.skip();` gives none, as the plan says.
- **Python script.** The five nine-entry context tuples and the one `child_ctx[:IF] + (True,)` slice are at the lines
  the plan describes.
- **Supporting claims.** `keepSignalFileText` already keeps the setup files' text, and the purity regex is as quoted.

The concerns left are about honest scope in the docs, not about the design:

- **G2-1, the one AC gap.** AC-10 asks LIMITS to name every out-of-scope miss of the SPEC. The docs contract leaves out
  two TI17 non-goals and one TI06 non-goal. The AC test as mapped would not catch this.
- **G2-2 and G2-3: two warn-only false positives not named.**
  - a single-file Vitest `test.extend` rebind;
  - an exit call in a session-end hook.
- **G2-4: exit misses not named.** `pytest.exit(`, Node's abort and kill-self calls, and `os.abort()`.

Each can be fixed by adding bullets to `docs/LIMITS.md` (and, for G2-2, a pinning fixture if wanted), without a
design change.

Griller axes with no finding:

- **architecture / coupling:** TI17 now reads the parsed index through `touched`, as TI03's pair pass does. Each new
  file has one reason to change.
- **security / privacy:** the new readers read untrusted diff text in linear time and emit only fixed sentences, a
  path and a line. The THREAT-MODEL update is planned. The scanners are clean.
- **observability:** a library check with no production runtime. The scanner hits on lines 84 and 724 are incidental
  wording.
- **performance:** linear readers, an O(1)-per-node collector, and a growth test is planned.
- **error-handling:** the risk of widening the Python tuples is named and tested.
- **documentation and testability:** present.
- **comprehension:** the STRENGTH order, the counting bound and the decisions made on the human's behalf all carry
  their reason.

ADVISORY VERDICT: 4 concerns raised (0 blocking-severity, 4 advisory: 1 important, 3 minor) — for the human to weigh before /pharn-build
