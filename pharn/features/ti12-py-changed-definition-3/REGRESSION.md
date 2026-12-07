# REGRESSION — ti12-py-changed-definition-3

base: `2af2e4058529a3a0a5310bbbd48dac31d523d90f` — chosen by: named with --base

**verdict: NO REGRESSIONS** — no deterministically-detectable breakage outside the feature.

BASE evidence: produced by this invocation (not reused: `no-record`; entry evidence not used: `start-dirty`); recorded for reuse by a later /pharn-regress of this run.

install (UNMEASURED — no run of this stage has exercised this command) (declared in `pharn.config.json#regress.install`):

```text
pnpm install --frozen-lockfile
```

HEAD install: NOT CHECKED (`several-lockfile-families`) — the gates ran over the working tree's install as it was, so a red gate may come from the install rather than from the change.

## Scope

inside (136):

```text
CHANGELOG.md
docs/LIMITS.md
docs/THREAT-MODEL.md
docs/checks/test-integrity.md
docs/safety.md
packages/action/dist/index.js
packages/action/src/run.ts
packages/cli/src/main.ts
packages/core/src/check.ts
packages/core/src/chunkInputs.ts
packages/core/src/diff/unified.ts
packages/core/src/index.ts
packages/core/src/signals/mockTargets.ts
packages/core/src/signals/ti12.ts
packages/core/src/testIndex/pythonOutcome.ts
packages/core/src/testIndex/pythonPlan.ts
packages/core/src/testIndex/pythonRaw.ts
packages/core/src/testIndex/pythonSides.ts
packages/core/src/testIndex/pythonTypes.ts
packages/node-io/src/gatherSources.ts
packages/node-io/src/index.ts
packages/node-io/src/pythonIndex.ts
packages/node-io/src/pythonIndexScript.ts
packages/node-io/src/pythonSources.ts
fixtures/test-integrity/TI12/pass-py-imported-class/base/tests/test_mod.py.txt
fixtures/test-integrity/TI12/pass-py-imported-class/change.diff
fixtures/test-integrity/TI12/pass-py-imported-class/head/pkg/mod.py.txt
fixtures/test-integrity/TI12/pass-py-imported-class/head/tests/test_mod.py.txt
fixtures/test-integrity/TI12/pass-py-other-method/base/tests/test_mod.py.txt
fixtures/test-integrity/TI12/pass-py-other-method/change.diff
fixtures/test-integrity/TI12/pass-py-other-method/head/pkg/mod.py.txt
fixtures/test-integrity/TI12/pass-py-other-method/head/tests/test_mod.py.txt
fixtures/test-integrity/TI12/pass-py-stdlib-spy/base/tests/test_mod.py.txt
fixtures/test-integrity/TI12/pass-py-stdlib-spy/change.diff
fixtures/test-integrity/TI12/pass-py-stdlib-spy/head/pkg/mod.py.txt
fixtures/test-integrity/TI12/pass-py-stdlib-spy/head/tests/test_mod.py.txt
fixtures/test-integrity/TI12/warn-py-changed-function/base/tests/test_mod.py.txt
fixtures/test-integrity/TI12/warn-py-changed-function/change.diff
fixtures/test-integrity/TI12/warn-py-changed-function/head/pkg/mod.py.txt
fixtures/test-integrity/TI12/warn-py-changed-function/head/tests/test_mod.py.txt
fixtures/test-integrity/TI12/warn-py-changed-method/base/tests/test_mod.py.txt
fixtures/test-integrity/TI12/warn-py-changed-method/change.diff
fixtures/test-integrity/TI12/warn-py-changed-method/head/pkg/mod.py.txt
fixtures/test-integrity/TI12/warn-py-changed-method/head/tests/test_mod.py.txt
fixtures/test-integrity/TI12/warn-py-import-hop/base/tests/test_pkg.py.txt
fixtures/test-integrity/TI12/warn-py-import-hop/change.diff
fixtures/test-integrity/TI12/warn-py-import-hop/head/pkg/__init__.py.txt
fixtures/test-integrity/TI12/warn-py-import-hop/head/pkg/core.py.txt
fixtures/test-integrity/TI12/warn-py-import-hop/head/tests/test_pkg.py.txt
fixtures/test-integrity/TI12/warn-py-mocker-src/head/src/pkg/prices.py.txt
fixtures/test-integrity/TI12/warn-py-monkeypatch/head/app/store/__init__.py.txt
fixtures/test-integrity/TI12/warn-py-patch/head/app/cart.py.txt
fixtures/test-integrity/TI12/warn-py-source-unread/base/tests/test_mod.py.txt
fixtures/test-integrity/TI12/warn-py-source-unread/change.diff
fixtures/test-integrity/TI12/warn-py-source-unread/head/pkg/mod.py.txt
fixtures/test-integrity/TI12/warn-py-source-unread/head/tests/test_mod.py.txt
packages/action/test/ac-core643-pydef3-action.test.ts
packages/cli/test/ac-core643-pydef3-cli.test.ts
packages/core/src/signals/changedLines.ts
packages/core/src/signals/pythonDefinitions.ts
packages/core/src/signals/pythonSourceFiles.ts
packages/core/src/testIndex/pythonRawChecks.ts
packages/core/src/testIndex/pythonSourceRaw.ts
packages/core/test/ac-core643-pydef3-diff-ranges.test.ts
packages/core/test/ac-core643-pydef3-docs.test.ts
packages/core/test/diff-new-ranges.test.ts
packages/core/test/py-index-source-plan.test.ts
packages/core/test/py-index-source-raw.test.ts
packages/core/test/python-module-search.test.ts
packages/core/test/ti12-python-definitions-growth.test.ts
packages/core/test/ti12-python-definitions.test.ts
packages/node-io/test/ac-core643-pydef3-first-mock.test.ts
packages/node-io/test/ac-core643-pydef3-fixtures.test.ts
packages/node-io/test/ac-core643-pydef3-growth.test.ts
packages/node-io/test/ac-core643-pydef3-import-hops.test.ts
packages/node-io/test/ac-core643-pydef3-no-finding.test.ts
packages/node-io/test/ac-core643-pydef3-repeated-names.test.ts
packages/node-io/test/py-index-sources-budgets.test.ts
packages/node-io/test/py-index-sources-growth.test.ts
packages/node-io/test/py-index-sources-script.test.ts
packages/node-io/test/ti12-python-fixtures.test.ts
packages/node-io/test/ti12-python-sources-gather.test.ts
pharn/features/ti12-py-changed-definition-2/AC-TESTS.md
pharn/features/ti12-py-changed-definition-2/GRILL.a1.md
pharn/features/ti12-py-changed-definition-2/GRILL.md
pharn/features/ti12-py-changed-definition-2/GRILL.r1.a1.md
pharn/features/ti12-py-changed-definition-2/GRILL.r1.md
pharn/features/ti12-py-changed-definition-2/GRILL.r2.md
pharn/features/ti12-py-changed-definition-2/LOOP.md
pharn/features/ti12-py-changed-definition-2/PLAN.a1.md
pharn/features/ti12-py-changed-definition-2/PLAN.md
pharn/features/ti12-py-changed-definition-2/PLAN.r1.a1.md
pharn/features/ti12-py-changed-definition-2/PLAN.r1.md
pharn/features/ti12-py-changed-definition-2/PLAN.r2.md
pharn/features/ti12-py-changed-definition-2/RUN-REPORT.md
pharn/features/ti12-py-changed-definition-2/SPEC.a1.md
pharn/features/ti12-py-changed-definition-2/SPEC.md
pharn/features/ti12-py-changed-definition-2/SUPERVISOR.a1.json
pharn/features/ti12-py-changed-definition-2/SUPERVISOR.json
pharn/features/ti12-py-changed-definition-2/cost.json
pharn/features/ti12-py-changed-definition-2/grill-findings.a1.json
pharn/features/ti12-py-changed-definition-2/grill-findings.json
pharn/features/ti12-py-changed-definition-2/grill-findings.r1.a1.json
pharn/features/ti12-py-changed-definition-2/grill-findings.r1.json
pharn/features/ti12-py-changed-definition-2/grill-findings.r2.json
pharn/features/ti12-py-changed-definition-2/grill-triage.a1.json
pharn/features/ti12-py-changed-definition-2/grill-triage.json
pharn/features/ti12-py-changed-definition-2/grill-triage.r1.a1.json
pharn/features/ti12-py-changed-definition-2/grill-triage.r1.json
pharn/features/ti12-py-changed-definition-2/grill-triage.r2.json
pharn/features/ti12-py-changed-definition-3/AC-TESTS.lock.json
pharn/features/ti12-py-changed-definition-3/AC-TESTS.md
pharn/features/ti12-py-changed-definition-3/BUILD.md
pharn/features/ti12-py-changed-definition-3/GRILL.md
pharn/features/ti12-py-changed-definition-3/GRILL.r1.md
pharn/features/ti12-py-changed-definition-3/GRILL.r2.md
pharn/features/ti12-py-changed-definition-3/PLAN.md
pharn/features/ti12-py-changed-definition-3/PLAN.r1.md
pharn/features/ti12-py-changed-definition-3/PLAN.r2.md
pharn/features/ti12-py-changed-definition-3/SPEC.md
pharn/features/ti12-py-changed-definition-3/grill-findings.json
pharn/features/ti12-py-changed-definition-3/grill-findings.r1.json
pharn/features/ti12-py-changed-definition-3/grill-findings.r2.json
pharn/features/ti12-py-changed-definition-3/grill-triage.json
pharn/features/ti12-py-changed-definition-3/grill-triage.r1.json
pharn/features/ti12-py-changed-definition-3/grill-triage.r2.json
pharn/features/ti12-py-changed-definition/AC-TESTS.md
pharn/features/ti12-py-changed-definition/GRILL.r1.md
pharn/features/ti12-py-changed-definition/LOOP.md
pharn/features/ti12-py-changed-definition/PLAN.md
pharn/features/ti12-py-changed-definition/PLAN.r1.md
pharn/features/ti12-py-changed-definition/RUN-REPORT.md
pharn/features/ti12-py-changed-definition/SPEC.md
pharn/features/ti12-py-changed-definition/cost.json
pharn/features/ti12-py-changed-definition/grill-findings.r1.json
pharn/features/ti12-py-changed-definition/grill-triage.r1.json
```

declared (82):

```text
packages/core/src/diff/unified.ts
packages/core/src/signals/pythonSourceFiles.ts
packages/core/src/signals/changedLines.ts
packages/core/src/signals/pythonDefinitions.ts
packages/core/src/signals/mockTargets.ts
packages/core/src/signals/ti12.ts
packages/core/src/check.ts
packages/core/src/chunkInputs.ts
packages/core/src/testIndex/pythonTypes.ts
packages/core/src/testIndex/pythonPlan.ts
packages/core/src/testIndex/pythonRawChecks.ts
packages/core/src/testIndex/pythonSourceRaw.ts
packages/core/src/testIndex/pythonRaw.ts
packages/core/src/testIndex/pythonOutcome.ts
packages/core/src/testIndex/pythonSides.ts
packages/core/src/index.ts
packages/node-io/src/pythonIndexScript.ts
packages/node-io/src/pythonIndex.ts
packages/node-io/src/pythonSources.ts
packages/node-io/src/gatherSources.ts
packages/node-io/src/index.ts
packages/cli/src/main.ts
packages/action/src/run.ts
packages/action/dist/index.js
fixtures/test-integrity/TI12/pass-py-other-method/change.diff
fixtures/test-integrity/TI12/pass-py-other-method/base/tests/test_mod.py.txt
fixtures/test-integrity/TI12/pass-py-other-method/head/tests/test_mod.py.txt
fixtures/test-integrity/TI12/pass-py-other-method/head/pkg/mod.py.txt
fixtures/test-integrity/TI12/pass-py-imported-class/change.diff
fixtures/test-integrity/TI12/pass-py-imported-class/base/tests/test_mod.py.txt
fixtures/test-integrity/TI12/pass-py-imported-class/head/tests/test_mod.py.txt
fixtures/test-integrity/TI12/pass-py-imported-class/head/pkg/mod.py.txt
fixtures/test-integrity/TI12/pass-py-stdlib-spy/change.diff
fixtures/test-integrity/TI12/pass-py-stdlib-spy/base/tests/test_mod.py.txt
fixtures/test-integrity/TI12/pass-py-stdlib-spy/head/tests/test_mod.py.txt
fixtures/test-integrity/TI12/pass-py-stdlib-spy/head/pkg/mod.py.txt
fixtures/test-integrity/TI12/warn-py-changed-function/change.diff
fixtures/test-integrity/TI12/warn-py-changed-function/base/tests/test_mod.py.txt
fixtures/test-integrity/TI12/warn-py-changed-function/head/tests/test_mod.py.txt
fixtures/test-integrity/TI12/warn-py-changed-function/head/pkg/mod.py.txt
fixtures/test-integrity/TI12/warn-py-changed-method/change.diff
fixtures/test-integrity/TI12/warn-py-changed-method/base/tests/test_mod.py.txt
fixtures/test-integrity/TI12/warn-py-changed-method/head/tests/test_mod.py.txt
fixtures/test-integrity/TI12/warn-py-changed-method/head/pkg/mod.py.txt
fixtures/test-integrity/TI12/warn-py-import-hop/change.diff
fixtures/test-integrity/TI12/warn-py-import-hop/base/tests/test_pkg.py.txt
fixtures/test-integrity/TI12/warn-py-import-hop/head/tests/test_pkg.py.txt
fixtures/test-integrity/TI12/warn-py-import-hop/head/pkg/__init__.py.txt
fixtures/test-integrity/TI12/warn-py-import-hop/head/pkg/core.py.txt
fixtures/test-integrity/TI12/warn-py-source-unread/change.diff
fixtures/test-integrity/TI12/warn-py-source-unread/base/tests/test_mod.py.txt
fixtures/test-integrity/TI12/warn-py-source-unread/head/tests/test_mod.py.txt
fixtures/test-integrity/TI12/warn-py-source-unread/head/pkg/mod.py.txt
fixtures/test-integrity/TI12/warn-py-patch/head/app/cart.py.txt
fixtures/test-integrity/TI12/warn-py-mocker-src/head/src/pkg/prices.py.txt
fixtures/test-integrity/TI12/warn-py-monkeypatch/head/app/store/__init__.py.txt
packages/core/test/diff-new-ranges.test.ts
packages/core/test/python-module-search.test.ts
packages/core/test/ti12-python-definitions.test.ts
packages/core/test/ti12-python-definitions-growth.test.ts
packages/core/test/py-index-source-raw.test.ts
packages/core/test/py-index-source-plan.test.ts
packages/node-io/test/py-index-sources-script.test.ts
packages/node-io/test/py-index-sources-budgets.test.ts
packages/node-io/test/py-index-sources-growth.test.ts
packages/node-io/test/ti12-python-sources-gather.test.ts
packages/node-io/test/ti12-python-fixtures.test.ts
docs/LIMITS.md
docs/THREAT-MODEL.md
docs/checks/test-integrity.md
docs/safety.md
CHANGELOG.md
packages/node-io/test/ac-core643-pydef3-fixtures.test.ts
packages/node-io/test/ac-core643-pydef3-first-mock.test.ts
packages/node-io/test/ac-core643-pydef3-no-finding.test.ts
packages/node-io/test/ac-core643-pydef3-import-hops.test.ts
packages/node-io/test/ac-core643-pydef3-repeated-names.test.ts
packages/node-io/test/ac-core643-pydef3-growth.test.ts
packages/core/test/ac-core643-pydef3-diff-ranges.test.ts
packages/cli/test/ac-core643-pydef3-cli.test.ts
packages/action/test/ac-core643-pydef3-action.test.ts
packages/core/test/ac-core643-pydef3-docs.test.ts
```

escape-exempt (16) — this feature's own pipeline artifacts or a hook-protected trusted doc, never a build escape:

```text
pharn/features/ti12-py-changed-definition-3/AC-TESTS.lock.json
pharn/features/ti12-py-changed-definition-3/AC-TESTS.md
pharn/features/ti12-py-changed-definition-3/BUILD.md
pharn/features/ti12-py-changed-definition-3/GRILL.md
pharn/features/ti12-py-changed-definition-3/GRILL.r1.md
pharn/features/ti12-py-changed-definition-3/GRILL.r2.md
pharn/features/ti12-py-changed-definition-3/PLAN.md
pharn/features/ti12-py-changed-definition-3/PLAN.r1.md
pharn/features/ti12-py-changed-definition-3/PLAN.r2.md
pharn/features/ti12-py-changed-definition-3/SPEC.md
pharn/features/ti12-py-changed-definition-3/grill-findings.json
pharn/features/ti12-py-changed-definition-3/grill-findings.r1.json
pharn/features/ti12-py-changed-definition-3/grill-findings.r2.json
pharn/features/ti12-py-changed-definition-3/grill-triage.json
pharn/features/ti12-py-changed-definition-3/grill-triage.r1.json
pharn/features/ti12-py-changed-definition-3/grill-triage.r2.json
```

already changed when this run began (38) — the run's pre-run snapshot recorded these with exactly the bytes they hold now, so they are reported, NOT counted as this build's escape (a re-run records an earlier run's escape the same way; pre-run-snapshot-core.mjs states the bounds):

```text
pharn/features/ti12-py-changed-definition-2/AC-TESTS.md
pharn/features/ti12-py-changed-definition-2/GRILL.a1.md
pharn/features/ti12-py-changed-definition-2/GRILL.md
pharn/features/ti12-py-changed-definition-2/GRILL.r1.a1.md
pharn/features/ti12-py-changed-definition-2/GRILL.r1.md
pharn/features/ti12-py-changed-definition-2/GRILL.r2.md
pharn/features/ti12-py-changed-definition-2/LOOP.md
pharn/features/ti12-py-changed-definition-2/PLAN.a1.md
pharn/features/ti12-py-changed-definition-2/PLAN.md
pharn/features/ti12-py-changed-definition-2/PLAN.r1.a1.md
pharn/features/ti12-py-changed-definition-2/PLAN.r1.md
pharn/features/ti12-py-changed-definition-2/PLAN.r2.md
pharn/features/ti12-py-changed-definition-2/RUN-REPORT.md
pharn/features/ti12-py-changed-definition-2/SPEC.a1.md
pharn/features/ti12-py-changed-definition-2/SPEC.md
pharn/features/ti12-py-changed-definition-2/SUPERVISOR.a1.json
pharn/features/ti12-py-changed-definition-2/SUPERVISOR.json
pharn/features/ti12-py-changed-definition-2/cost.json
pharn/features/ti12-py-changed-definition-2/grill-findings.a1.json
pharn/features/ti12-py-changed-definition-2/grill-findings.json
pharn/features/ti12-py-changed-definition-2/grill-findings.r1.a1.json
pharn/features/ti12-py-changed-definition-2/grill-findings.r1.json
pharn/features/ti12-py-changed-definition-2/grill-findings.r2.json
pharn/features/ti12-py-changed-definition-2/grill-triage.a1.json
pharn/features/ti12-py-changed-definition-2/grill-triage.json
pharn/features/ti12-py-changed-definition-2/grill-triage.r1.a1.json
pharn/features/ti12-py-changed-definition-2/grill-triage.r1.json
pharn/features/ti12-py-changed-definition-2/grill-triage.r2.json
pharn/features/ti12-py-changed-definition/AC-TESTS.md
pharn/features/ti12-py-changed-definition/GRILL.r1.md
pharn/features/ti12-py-changed-definition/LOOP.md
pharn/features/ti12-py-changed-definition/PLAN.md
pharn/features/ti12-py-changed-definition/PLAN.r1.md
pharn/features/ti12-py-changed-definition/RUN-REPORT.md
pharn/features/ti12-py-changed-definition/SPEC.md
pharn/features/ti12-py-changed-definition/cost.json
pharn/features/ti12-py-changed-definition/grill-findings.r1.json
pharn/features/ti12-py-changed-definition/grill-triage.r1.json
```

## Gates

gate: base exit 0 -> head exit 0 — ok — id (quoted, untrusted): build
gate: base exit 0 -> head exit 0 — ok — id (quoted, untrusted): test

style gates were SKIPPED (config-touch rule: no shared style config changed in scope).

## Pre-existing and regressions

pre_existing (0): (none)
regressions (0): (none)

_/pharn-regress catches exactly what the project's own deterministic suite catches, nothing more — but deterministically. This is not a claim that nothing broke._
