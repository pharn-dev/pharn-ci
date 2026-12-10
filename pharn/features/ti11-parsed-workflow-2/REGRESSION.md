# REGRESSION — ti11-parsed-workflow-2

base: `7bedd15bb43577d38d79fdce818f926da8110633` — chosen by: named with --base

**verdict: INCONCLUSIVE** — the comparison could not be completed; see the quoted reason below.

BASE evidence: produced by this invocation (not reused: `no-record`; entry evidence not used: `gate-missing`); not recorded for reuse (`verdict-inconclusive`).

install (UNMEASURED — no run of this stage has exercised this command) (declared in `pharn.config.json#regress.install`):

```text
pnpm install --frozen-lockfile
```

HEAD install: NOT CHECKED (`unmeasured-family`, pnpm) — the gates ran over the working tree's install as it was, so a red gate may come from the install rather than from the change.

## Scope

inside (48):

```text
CHANGELOG.md
docs/LIMITS.md
docs/THREAT-MODEL.md
docs/checks/test-integrity.md
packages/action/dist/index.js
packages/core/src/configChange/workflowLayout.ts
packages/core/src/signals/ti11.ts
packages/core/src/signals/ti11Keys.ts
packages/core/src/signals/yamlLines.ts
packages/core/src/workflowSources.ts
packages/core/test/ti11-workflow-source-select.test.ts
packages/node-io/src/gatherSources.ts
fixtures/test-integrity/TI11/block-trigger-event-flow/base/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/block-trigger-event-flow/change.diff
fixtures/test-integrity/TI11/block-trigger-event-flow/head/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/block-trigger-event-mapping/base/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/block-trigger-event-mapping/change.diff
fixtures/test-integrity/TI11/block-trigger-event-mapping/head/.github/workflows/ci.yml.txt
packages/cli/test/ac-ti11pw-repos.test.ts
packages/core/src/signals/ti11Compare.ts
packages/core/src/signals/ti11Parsed.ts
packages/core/src/signals/ti11Steps.ts
packages/core/test/ac-ti11pw-caps.test.ts
packages/core/test/ac-ti11pw-docs.test.ts
packages/core/test/ac-ti11pw-growth.test.ts
packages/core/test/ac-ti11pw-matrix-gates.test.ts
packages/core/test/ac-ti11pw-select.test.ts
packages/core/test/ac-ti11pw-steps.test.ts
packages/core/test/ac-ti11pw-triggers.test.ts
packages/core/test/ac-ti11pw-unknown.test.ts
packages/core/test/ti11-if-expression.test.ts
packages/core/test/ti11-parsed-growth.test.ts
packages/core/test/ti11-parsed-outcomes.test.ts
packages/core/test/ti11-step-pairing.test.ts
packages/core/test/ti11-workflow-layout-detail.test.ts
pharn/features/ti11-parsed-workflow-2/AC-TESTS.lock.json
pharn/features/ti11-parsed-workflow-2/AC-TESTS.md
pharn/features/ti11-parsed-workflow-2/BUILD.md
pharn/features/ti11-parsed-workflow-2/GRILL.md
pharn/features/ti11-parsed-workflow-2/GRILL.r1.md
pharn/features/ti11-parsed-workflow-2/PLAN.md
pharn/features/ti11-parsed-workflow-2/PLAN.r1.md
pharn/features/ti11-parsed-workflow-2/SPEC.md
pharn/features/ti11-parsed-workflow-2/SUPERVISOR.json
pharn/features/ti11-parsed-workflow-2/grill-findings.json
pharn/features/ti11-parsed-workflow-2/grill-findings.r1.json
pharn/features/ti11-parsed-workflow-2/grill-triage.json
pharn/features/ti11-parsed-workflow-2/grill-triage.r1.json
```

declared (35):

```text
packages/core/src/signals/yamlLines.ts
packages/core/src/signals/ti11Keys.ts
packages/core/src/configChange/workflowLayout.ts
packages/core/src/signals/ti11Compare.ts
packages/core/src/signals/ti11Steps.ts
packages/core/src/signals/ti11Parsed.ts
packages/core/src/signals/ti11.ts
packages/core/src/workflowSources.ts
packages/node-io/src/gatherSources.ts
packages/core/test/ti11-workflow-source-select.test.ts
packages/core/test/ti11-parsed-outcomes.test.ts
packages/core/test/ti11-workflow-layout-detail.test.ts
packages/core/test/ti11-step-pairing.test.ts
packages/core/test/ti11-parsed-growth.test.ts
packages/core/test/ti11-if-expression.test.ts
fixtures/test-integrity/TI11/block-trigger-event-mapping/change.diff
fixtures/test-integrity/TI11/block-trigger-event-mapping/base/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/block-trigger-event-mapping/head/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/block-trigger-event-flow/change.diff
fixtures/test-integrity/TI11/block-trigger-event-flow/base/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/block-trigger-event-flow/head/.github/workflows/ci.yml.txt
docs/LIMITS.md
docs/THREAT-MODEL.md
docs/checks/test-integrity.md
CHANGELOG.md
packages/action/dist/index.js
packages/core/test/ac-ti11pw-caps.test.ts
packages/core/test/ac-ti11pw-steps.test.ts
packages/core/test/ac-ti11pw-triggers.test.ts
packages/core/test/ac-ti11pw-matrix-gates.test.ts
packages/core/test/ac-ti11pw-unknown.test.ts
packages/cli/test/ac-ti11pw-repos.test.ts
packages/core/test/ac-ti11pw-growth.test.ts
packages/core/test/ac-ti11pw-docs.test.ts
packages/core/test/ac-ti11pw-select.test.ts
```

escape-exempt (13) — this feature's own pipeline artifacts or a hook-protected trusted doc, never a build escape:

```text
pharn/features/ti11-parsed-workflow-2/AC-TESTS.lock.json
pharn/features/ti11-parsed-workflow-2/AC-TESTS.md
pharn/features/ti11-parsed-workflow-2/BUILD.md
pharn/features/ti11-parsed-workflow-2/GRILL.md
pharn/features/ti11-parsed-workflow-2/GRILL.r1.md
pharn/features/ti11-parsed-workflow-2/PLAN.md
pharn/features/ti11-parsed-workflow-2/PLAN.r1.md
pharn/features/ti11-parsed-workflow-2/SPEC.md
pharn/features/ti11-parsed-workflow-2/SUPERVISOR.json
pharn/features/ti11-parsed-workflow-2/grill-findings.json
pharn/features/ti11-parsed-workflow-2/grill-findings.r1.json
pharn/features/ti11-parsed-workflow-2/grill-triage.json
pharn/features/ti11-parsed-workflow-2/grill-triage.r1.json
```

pre-run snapshot: applied — no undeclared path was already changed when this run began.

## Gates

gate: base exit 0 -> head exit 0 — ok — id (quoted, untrusted): build
gate: base exit 1 -> head exit 1 — pre-existing (already red at base) — id (quoted, untrusted): test

style gates were SKIPPED (config-touch rule: no shared style config changed in scope).

## Pre-existing and regressions

pre_existing (1): test
regressions (0): (none)

## Why inconclusive

reason, quoted as DATA:

```text
the head record of "test" holds 3 test(s) in a compared file whose identity or status is ambiguous (first: duplicate-test-id) — a per-test comparison needs every compared test given plainly
```

_/pharn-regress catches exactly what the project's own deterministic suite catches, nothing more — but deterministically. This is not a claim that nothing broke._
