# GRILL — ti12-py-changed-definition-3 (round 3)

Plan: `pharn/features/ti12-py-changed-definition-3/PLAN.md` · chain: GREEN (verified by pharn/floor/check-plan-spec-agree.mjs) · lessons: GREEN (verified by pharn/floor/check-plan-lessons.mjs)

skills: mode=none (no-skills); read=[]
grillers: 10 registered, 10 printed (pharn/floor/griller-extract.mjs) — 139039 B of griller files, 72251 B printed; deep omission: 10 pharn-owned, 0 other; left out where present: guarantee-audit (10), machine-readable-emission (10), two-layers (10), layer-1 (10), finding-output (10); kept whole: none

## Deterministic plan scans (`pharn/floor/grill-scan.mjs`)

Advisory: each finding below gates nothing. The scanners detect a pattern's presence on a line; a scanner finding
is not the griller's judgment.

Findings: none (no secrets, PII or i18n scanner hit).

- `scan-plan-migrations`: mentions false. Not a finding: whether the plan needs or adequately declares this is the migrations griller's judgment.
- `scan-plan-observability`: mentions true — lines 107 (logging). Not a finding: whether the plan needs or adequately declares this is the observability griller's judgment.

## Findings

<!-- GRILL-FINDINGS:BEGIN — rendered by pharn/floor/grill-findings.mjs from grill-findings.json; do not edit -->
```yaml
- id: G3-1
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/ti12-py-changed-definition-3/PLAN.md:360"
  problem: "Step 13 says a plain `import a.b` never lets a followed `a.b.f` (or an import of `pkg.core`) be answered by a changed package `__init__.py` when the imported module's file is untouched, and step 26 puts the same words in docs/LIMITS.md. This holds for one binding only. The candidates for `a` are every binding of that name and any one that counts decides. So a file that also holds `import a`, or `import a.c`, gives a second plain binding with `S = 1`. Through that binding `a.b.f` reaches the changed `a/__init__.py`, finds no `b` there, and counts, naming `a/__init__.py`. The SPEC's Out-of-scope line (a submodule reached through a changed `__init__.py` that does not import it still warns) allows this reporting-side result, so the issue is the wording and a missing pin, not the rule. Either word both sentences per import statement and pin the two-import case in ti12-python-definitions.test.ts (one finding naming `a/__init__.py`), or take the largest shared prefix over all plain bindings of the name and pin that instead. Question for the human: which reading is intended?"
  evidence: "\"after a plain `import a.b` a followed `a.b.f` is never answered by a changed `a/__init__.py` when `a/b.py` is untouched\" (step 13) and \"after a plain `import a.b`, a name that continues with `b` is followed into `a.b` and no shorter\" (step 26), with \"the candidates for `rest[0]` are its top-level definitions, then its bindings\" and \"the first candidate that counts gives the answer\""
```
<!-- GRILL-FINDINGS:END -->

## Summary (advisory)

This round checked the three round-2 re-plan items against the live tree, then looked again at the rest of the plan.

- **G2-1 (plain `import a.b`): fixed for a single import statement.** A binding now carries the full module and a
  `plain` flag. For a plain binding, `S` is the number of leading parts `D` shares with `M`. Followed through the
  example sources, AC-3 and AC-9 (`os`, with `S = 1`, and `json.decoder`, with `S = 2`) and the AC-14 shapes give the
  results the SPEC asks for. Core's check on `plain` matches what the script writes. G3-1 is what remains: the
  "never answered" sentence holds per binding. A second plain import of the same top-level package gives that package
  a depth-1 path, so the sentence fails for that file. This is wording and a missing test pin, not a SPEC violation.
- **G2-2 (output budget unit): fixed.** Every size is the length of a UTF-8 encoded piece. Checked against
  `pythonIndexScript.ts` lines 833 to 834: today the script makes one `json.dumps(..., ensure_ascii=False,
  separators=(",", ":")).encode("utf-8", "replace")` and writes it with no trailing bytes, so joining pieces encoded
  one by one gives the same bytes. Core checks with `>` 64 MiB (`pythonOutcome.ts` lines 66 to 67), and the spawn's
  `maxBuffer` is the same constant (`pythonIndex.ts` line 126), so a budget equal to the cap fits. A non-ASCII budget
  case is planned.
- **G2-3 (paths hashed inside a lookup): fixed.** Files are integer ids from `changedFileIndex`. Tables, the memo's
  outer level, target maps and the moved set are indexed by id. A path is hashed only while the index and the lookup
  are built. The uncharged-work list now matches. Checked: the target keys `detectTI12` uses today are always
  `changedSources` values (`ti12.ts`, `mockTargets.ts` lines 32 to 40), so one id per distinct new path keeps "one
  finding per test file and target file".
- **Checked again this round, no new concern:**
  - The three existing `warn-py-*` diffs place the changed line inside the patched function, so the planned `head/`
    sources fit.
  - `ac-ti12-python-index.test.ts` and core's `pythonTestSourceFiles` filter on `isTestFile`, so an added `head/`
    source never reaches the index as a test file.
  - `ac-ti12-resolution`, `-no-finding` and `-modes` load fixed JS case lists.
  - Every fake of the `indexPython` dep in the CLI and Action tests takes one parameter, and the plan keeps the
    one-argument call when no source changes.
  - `git diff --unified=0` is in `packages/core/src/inputs.ts` line 253.
  - The CHANGELOG `### Changed` heading is at line 109.
  - `docs/checks/test-integrity.md` lines 37 and 72 are as described.
  - Vendored entries go into `signalDiff` as the same objects, so the ranges survive.
- **Griller axes.**
  - Architecture and coupling: the fit is recognized. Shared check helpers move into `pythonRawChecks.ts`, with no
    cycle and no sibling reach, and the data flow is explicit (`sources` on the index, ranges on the diff).
  - Security and privacy: the scanners found nothing. The source text is parsed only and never reaches output, and
    names are used as `Map` keys.
  - Error handling: declared. Every failure keeps today's warning, and a malformed entry makes the run `bad-output`.
  - Performance: the fixed budget, the caps, the linear search and the growth tests are declared, and the budget's
    size is labelled an estimate.
  - Documentation and comprehension: the docs are declared, and the constants come with their reasons.
  - Testability: a broad set of build-side tests is declared.
  - Observability (scanner hit on line 107): no source text reaches a log. A source left unread by the script's
    budgets, and a call that runs out of budget, stay silent. That was raised as G1-6 and triaged `proceed`, as a
    follow-up outside this SPEC, so it is not raised again here.

ADVISORY VERDICT: 1 concern raised (0 blocking-severity, 1 advisory: G3-1, minor, wording plus a test pin, addressed to a person) — for the human to weigh before /pharn-build. This verdict is model judgment and makes no claim that the plan is sound; the two floor results in the header are this run's only deterministic grill claims.
