# GRILL — ti11-changed-in-place (round 3)

Plan: `pharn/features/ti11-changed-in-place/PLAN.md` · chain: GREEN (verified by pharn/floor/check-plan-spec-agree.mjs) · lessons: GREEN (verified by pharn/floor/check-plan-lessons.mjs)

skills: mode=none (no-skills); read=[]
grillers: 10 registered, 10 printed (pharn/floor/griller-extract.mjs) — 139039 B of griller files, 72251 B printed; deep omission: 10 pharn-owned, 0 other; left out where present: guarantee-audit (10), machine-readable-emission (10), two-layers (10), layer-1 (10), finding-output (10); kept whole: none

## Deterministic plan scans (`pharn/floor/grill-scan.mjs`)

Advisory: each finding below gates nothing. The scanners detect a pattern's presence on a line; a scanner finding
is not the griller's judgment.

Findings: none (no secrets, PII or i18n scanner hit).

- `scan-plan-migrations`: mentions false. Not a finding: whether the plan needs or adequately declares this is the migrations griller's judgment.
- `scan-plan-observability`: mentions true — lines 232 (logging), 237 (instrumentation), 527 (logging), 528 (logging). Not a finding: whether the plan needs or adequately declares this is the observability griller's judgment.

## Findings

<!-- GRILL-FINDINGS:BEGIN — rendered by pharn/floor/grill-findings.mjs from grill-findings.json; do not edit -->
```yaml
- id: G3-1
  type: FINDING
  rule_id: "P2"
  severity: important
  file: "pharn/features/ti11-changed-in-place/PLAN.md:133"
  problem: "Under `python -m pytest` the working directory is first on sys.path for every import, not only for `pytest`: `pytest/__init__.py` imports `_pytest`, and pytest loads `pluggy`, `iniconfig` and `packaging` at startup, so a PR that respells `pytest` to `python -m pytest` and adds a root `_pytest/` package (or `pluggy.py`) runs its own code where the console-script `pytest` did not; the shadow set {pytest, unittest} does not cover this, Risks says the gate covers the route, and no residual names it, so the plan should either widen the gate (for example withdraw the `-m` excuse when the diff touches any `.py` file or package directory) or name the class as a residual, and say which for the supervisor."
  evidence: "or can shadow the module `python -m` imports. That is a last segment `pytest.py` or `unittest.py`, or a directory segment `pytest` or `unittest`"
- id: G3-2
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/ti11-changed-in-place/PLAN.md:336"
  problem: "Question for the human: `uv run` syncs the environment from `uv.lock` and reads `uv.toml`, and Poetry reads `poetry.toml`, all of which the pull request controls; the Python gate lists only `pyproject.toml`, `setup.py` and `setup.cfg`, and the G2-2 residual speaks of an unchanged project file, so a changed lock or tool config file is neither gated nor named, and the plan should either add these names to the gate (blocks only) or to the residual's wording."
  evidence: "a dependency that installs a console script named `pytest` through an unchanged project file"
- id: G3-3
  type: FINDING
  rule_id: "P1"
  severity: minor
  file: "pharn/features/ti11-changed-in-place/PLAN.md:278"
  problem: "The G2-1 cases test bare `pnpm` and `yarn` only on a workflow line, while Approach 3 also canonicalises script bodies by the launcher rule, so a body such as `test:ci: pnpm vitest run` beside a script `vitest: echo ok` is a second path to the same gate with no case pinning it; one must-trigger case and its excused twin in Step 9 would cover it."
  evidence: "With `test: vitest run` and the head copy, `npm test` replaced in place by `pnpm vitest run` is excused (the excused twin)."
```
<!-- GRILL-FINDINGS:END -->

## Summary

Round 3 re-plans the four round-2 findings triaged `replan`. I checked each answer against the tree:

- **G2-1** is answered. Bare `pnpm` and `yarn` are read only when the script table can be read and holds no key named
  after the runner, with excused twins and must-trigger cases. `PackageScripts.lines` holds non-string keys, so the
  non-string case can be built as planned.
- **G2-3** is answered. The hop count belongs to the name. The memo stores only path-independent results: a walk that
  ends within the bound stores every name it passed, and a walk that ends in null stores only its start. The
  both-orders case pins this.
- **G2-4** is answered. The residual is worded for the class of set-aside report flags.
- **G2-2** is answered with a gate, and the gate is where the remaining concerns sit.

The concerns, by weight:

- **G3-1, the one important concern.** The module-shadow half of the Python gate is narrower than the route it claims
  to close. `python -m` puts the working directory first on `sys.path` (documented Python behaviour) for every import
  the run makes, not just the first. A PR-added root `_pytest/`, or a module of one of pytest's startup dependencies,
  therefore stands in for pytest code under `python -m pytest`, and not under the console-script `pytest` that today's
  rule requires. The plan's Risks paragraph says the gate covers the route. Two options:
  - Widen the gate, for example: no `-m` excuse when the diff touches any `.py` file or package directory. That adds
    blocks only, and the AC-3, AC-5 and AC-14 diffs touch only the workflow.
  - Name the class as a residual, in the same posture as the G2-2 residual.

  I did not run Python in this stage. The claim rests on documented `-m` behaviour and on pytest's package layout.
- **G3-2, a question.** Under the Python gate, `uv.lock`, `uv.toml` and `poetry.toml` are neither gated nor named in
  the residual. I did not confirm whether a changed `uv.lock` alone can swap the `pytest` that `uv run` installs. That
  is for the human to judge: gate the names, or reword the residual.
- **G3-3.** Script bodies reach the bare-launcher gate through a second path, and no Step 9 case pins that path.

I also checked these, and they raise nothing:

- The five existing test files in Step 7 against every test that pins the removed-step sentence. In the other six (for
  example the composite-action and reusable-workflow fixtures) the lost `run:` line has no partner at its position in
  its changed block, so it keeps the removed-step sentence.
- The README quick start lines AC-1 reads: no `working-directory`, `continue-on-error` or `if:`.
- That node-io's `gatherTestSources` already holds `repoFiles` for Step 5.
- That `check()` passes the vendored-filtered signal diff to `detectTI11`. The filter comes from the merge base's
  `.gitattributes`, which the PR does not control, so it cannot hide a gate file.

Griller axes with no new concern beyond the above:

- architecture and coupling (G2-5 stays as triaged);
- comprehension (each constant and gate states its reason);
- documentation (docs are declared for every surface);
- error handling (every gate fails closed, toward a block);
- observability (the log line was triaged in round 1);
- performance (each line is judged once, scripts are read once per call, and the walk is bounded at 5 lookups);
- privacy;
- security (beyond G3-1 and G3-2);
- testability (beyond G3-3).

No hostile or instruction-like content was found in the PLAN or the SPEC.

ADVISORY VERDICT: 3 concerns raised (0 blocking-severity, 1 important, 2 minor), for the human to weigh before
/pharn-build. This is model judgment, not a guarantee of plan quality. The two floor results in the header are this
stage's only deterministic claims.
