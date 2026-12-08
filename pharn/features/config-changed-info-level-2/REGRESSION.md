# REGRESSION — config-changed-info-level-2

base: `09a330773694af254f14c98275755f31460404aa` — chosen by: named with --base

**verdict: NO REGRESSIONS** — no deterministically-detectable breakage outside the feature.

BASE evidence: produced by this invocation (not reused: `no-record`; entry evidence not used: `start-dirty`); recorded for reuse by a later /pharn-regress of this run.

install (UNMEASURED — no run of this stage has exercised this command) (declared in `pharn.config.json#regress.install`):

```text
pnpm install --frozen-lockfile
```

HEAD install: NOT CHECKED (`several-lockfile-families`) — the gates ran over the working tree's install as it was, so a red gate may come from the install rather than from the change.

## Scope

inside (90):

```text
CHANGELOG.md
docs/LIMITS.md
docs/THREAT-MODEL.md
docs/output.md
packages/action/dist/index.js
packages/action/src/run.ts
packages/cli/src/main.ts
packages/core/src/check.ts
packages/core/src/report.ts
packages/core/src/signals/ti11InPlace.ts
packages/core/src/signals/ti11SameRun.ts
packages/core/src/testIntegrityMode.ts
packages/node-io/src/configFile.ts
fixtures/config-changed-info/README.txt
fixtures/config-changed-info/config/base.yml
fixtures/config-changed-info/config/exclusion-removed.yml
fixtures/config-changed-info/config/mode-block.yml
fixtures/config-changed-info/config/threshold-lowered.yml
fixtures/config-changed-info/config/threshold-raised.yml
fixtures/config-changed-info/coverage.info
fixtures/config-changed-info/files.txt
fixtures/config-changed-info/workflow/w-contents-write.yml
fixtures/config-changed-info/workflow/w-coverage-exclude.yml
fixtures/config-changed-info/workflow/w-coverage.yml
fixtures/config-changed-info/workflow/w-node-24.yml
fixtures/config-changed-info/workflow/w-push-trigger.yml
fixtures/config-changed-info/workflow/w-threshold-10.yml
fixtures/config-changed-info/workflow/w.yml
packages/cli/test/ac-cfginfo-adapters.test.ts
packages/core/src/configChange/configTightening.ts
packages/core/src/configChange/diffCopies.ts
packages/core/src/configChange/level.ts
packages/core/src/configChange/workflowEdit.ts
packages/core/src/configChange/workflowLayout.ts
packages/core/test/ac-cfginfo-config.test.ts
packages/core/test/ac-cfginfo-docs.test.ts
packages/core/test/ac-cfginfo-guards.test.ts
packages/core/test/ac-cfginfo-workflow.test.ts
packages/core/test/config-change-fixtures.test.ts
packages/core/test/config-change-readers.test.ts
packages/node-io/test/config-copies.test.ts
pharn/features/config-changed-info-level-2/AC-TESTS.lock.json
pharn/features/config-changed-info-level-2/AC-TESTS.md
pharn/features/config-changed-info-level-2/BUILD.md
pharn/features/config-changed-info-level-2/GRILL.md
pharn/features/config-changed-info-level-2/GRILL.r1.md
pharn/features/config-changed-info-level-2/GRILL.r2.md
pharn/features/config-changed-info-level-2/PLAN.md
pharn/features/config-changed-info-level-2/PLAN.r1.md
pharn/features/config-changed-info-level-2/PLAN.r2.md
pharn/features/config-changed-info-level-2/SPEC.md
pharn/features/config-changed-info-level-2/SUPERVISOR.json
pharn/features/config-changed-info-level-2/grill-findings.json
pharn/features/config-changed-info-level-2/grill-findings.r1.json
pharn/features/config-changed-info-level-2/grill-findings.r2.json
pharn/features/config-changed-info-level-2/grill-triage.json
pharn/features/config-changed-info-level-2/grill-triage.r1.json
pharn/features/config-changed-info-level-2/grill-triage.r2.json
pharn/features/config-changed-info-level/AC-TESTS.md
pharn/features/config-changed-info-level/GRILL.a1.md
pharn/features/config-changed-info-level/GRILL.md
pharn/features/config-changed-info-level/GRILL.r1.a1.md
pharn/features/config-changed-info-level/GRILL.r1.md
pharn/features/config-changed-info-level/GRILL.r2.a1.md
pharn/features/config-changed-info-level/GRILL.r2.md
pharn/features/config-changed-info-level/LOOP.md
pharn/features/config-changed-info-level/PLAN.a1.md
pharn/features/config-changed-info-level/PLAN.md
pharn/features/config-changed-info-level/PLAN.r1.a1.md
pharn/features/config-changed-info-level/PLAN.r1.md
pharn/features/config-changed-info-level/PLAN.r2.a1.md
pharn/features/config-changed-info-level/PLAN.r2.md
pharn/features/config-changed-info-level/RUN-REPORT.md
pharn/features/config-changed-info-level/SPEC.a1.md
pharn/features/config-changed-info-level/SPEC.md
pharn/features/config-changed-info-level/SUPERVISOR.a1.json
pharn/features/config-changed-info-level/SUPERVISOR.json
pharn/features/config-changed-info-level/cost.json
pharn/features/config-changed-info-level/grill-findings.a1.json
pharn/features/config-changed-info-level/grill-findings.json
pharn/features/config-changed-info-level/grill-findings.r1.a1.json
pharn/features/config-changed-info-level/grill-findings.r1.json
pharn/features/config-changed-info-level/grill-findings.r2.a1.json
pharn/features/config-changed-info-level/grill-findings.r2.json
pharn/features/config-changed-info-level/grill-triage.a1.json
pharn/features/config-changed-info-level/grill-triage.json
pharn/features/config-changed-info-level/grill-triage.r1.a1.json
pharn/features/config-changed-info-level/grill-triage.r1.json
pharn/features/config-changed-info-level/grill-triage.r2.a1.json
pharn/features/config-changed-info-level/grill-triage.r2.json
```

declared (41):

```text
packages/core/src/configChange/level.ts
packages/core/src/configChange/diffCopies.ts
packages/core/src/configChange/configTightening.ts
packages/core/src/configChange/workflowLayout.ts
packages/core/src/configChange/workflowEdit.ts
packages/core/src/check.ts
packages/core/src/report.ts
packages/core/src/signals/ti11SameRun.ts
packages/core/src/signals/ti11InPlace.ts
packages/core/src/testIntegrityMode.ts
packages/node-io/src/configFile.ts
packages/cli/src/main.ts
packages/action/src/run.ts
packages/action/dist/index.js
packages/core/test/config-change-fixtures.test.ts
packages/core/test/config-change-readers.test.ts
packages/node-io/test/config-copies.test.ts
fixtures/config-changed-info/README.txt
fixtures/config-changed-info/coverage.info
fixtures/config-changed-info/files.txt
fixtures/config-changed-info/config/base.yml
fixtures/config-changed-info/config/threshold-raised.yml
fixtures/config-changed-info/config/exclusion-removed.yml
fixtures/config-changed-info/config/mode-block.yml
fixtures/config-changed-info/config/threshold-lowered.yml
fixtures/config-changed-info/workflow/w.yml
fixtures/config-changed-info/workflow/w-node-24.yml
fixtures/config-changed-info/workflow/w-coverage.yml
fixtures/config-changed-info/workflow/w-threshold-10.yml
fixtures/config-changed-info/workflow/w-contents-write.yml
fixtures/config-changed-info/workflow/w-push-trigger.yml
fixtures/config-changed-info/workflow/w-coverage-exclude.yml
docs/output.md
docs/LIMITS.md
docs/THREAT-MODEL.md
CHANGELOG.md
packages/core/test/ac-cfginfo-config.test.ts
packages/cli/test/ac-cfginfo-adapters.test.ts
packages/core/test/ac-cfginfo-workflow.test.ts
packages/core/test/ac-cfginfo-guards.test.ts
packages/core/test/ac-cfginfo-docs.test.ts
```

escape-exempt (17) — this feature's own pipeline artifacts or a hook-protected trusted doc, never a build escape:

```text
pharn/features/config-changed-info-level-2/AC-TESTS.lock.json
pharn/features/config-changed-info-level-2/AC-TESTS.md
pharn/features/config-changed-info-level-2/BUILD.md
pharn/features/config-changed-info-level-2/GRILL.md
pharn/features/config-changed-info-level-2/GRILL.r1.md
pharn/features/config-changed-info-level-2/GRILL.r2.md
pharn/features/config-changed-info-level-2/PLAN.md
pharn/features/config-changed-info-level-2/PLAN.r1.md
pharn/features/config-changed-info-level-2/PLAN.r2.md
pharn/features/config-changed-info-level-2/SPEC.md
pharn/features/config-changed-info-level-2/SUPERVISOR.json
pharn/features/config-changed-info-level-2/grill-findings.json
pharn/features/config-changed-info-level-2/grill-findings.r1.json
pharn/features/config-changed-info-level-2/grill-findings.r2.json
pharn/features/config-changed-info-level-2/grill-triage.json
pharn/features/config-changed-info-level-2/grill-triage.r1.json
pharn/features/config-changed-info-level-2/grill-triage.r2.json
```

already changed when this run began (32) — the run's pre-run snapshot recorded these with exactly the bytes they hold now, so they are reported, NOT counted as this build's escape (a re-run records an earlier run's escape the same way; pre-run-snapshot-core.mjs states the bounds):

```text
pharn/features/config-changed-info-level/AC-TESTS.md
pharn/features/config-changed-info-level/GRILL.a1.md
pharn/features/config-changed-info-level/GRILL.md
pharn/features/config-changed-info-level/GRILL.r1.a1.md
pharn/features/config-changed-info-level/GRILL.r1.md
pharn/features/config-changed-info-level/GRILL.r2.a1.md
pharn/features/config-changed-info-level/GRILL.r2.md
pharn/features/config-changed-info-level/LOOP.md
pharn/features/config-changed-info-level/PLAN.a1.md
pharn/features/config-changed-info-level/PLAN.md
pharn/features/config-changed-info-level/PLAN.r1.a1.md
pharn/features/config-changed-info-level/PLAN.r1.md
pharn/features/config-changed-info-level/PLAN.r2.a1.md
pharn/features/config-changed-info-level/PLAN.r2.md
pharn/features/config-changed-info-level/RUN-REPORT.md
pharn/features/config-changed-info-level/SPEC.a1.md
pharn/features/config-changed-info-level/SPEC.md
pharn/features/config-changed-info-level/SUPERVISOR.a1.json
pharn/features/config-changed-info-level/SUPERVISOR.json
pharn/features/config-changed-info-level/cost.json
pharn/features/config-changed-info-level/grill-findings.a1.json
pharn/features/config-changed-info-level/grill-findings.json
pharn/features/config-changed-info-level/grill-findings.r1.a1.json
pharn/features/config-changed-info-level/grill-findings.r1.json
pharn/features/config-changed-info-level/grill-findings.r2.a1.json
pharn/features/config-changed-info-level/grill-findings.r2.json
pharn/features/config-changed-info-level/grill-triage.a1.json
pharn/features/config-changed-info-level/grill-triage.json
pharn/features/config-changed-info-level/grill-triage.r1.a1.json
pharn/features/config-changed-info-level/grill-triage.r1.json
pharn/features/config-changed-info-level/grill-triage.r2.a1.json
pharn/features/config-changed-info-level/grill-triage.r2.json
```

## Gates

gate: base exit 0 -> head exit 0 — ok — id (quoted, untrusted): build
gate: base exit 0 -> head exit 0 — ok — id (quoted, untrusted): test

style gates were SKIPPED (config-touch rule: no shared style config changed in scope).

## Pre-existing and regressions

pre_existing (0): (none)
regressions (0): (none)

_/pharn-regress catches exactly what the project's own deterministic suite catches, nothing more — but deterministically. This is not a claim that nothing broke._
