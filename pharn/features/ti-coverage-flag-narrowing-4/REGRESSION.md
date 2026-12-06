# REGRESSION — ti-coverage-flag-narrowing-4

base: `6062fe4d02ad18d5273350478d473a7e21404c0e` — chosen by: named with --base

**verdict: NO REGRESSIONS** — no deterministically-detectable breakage outside the feature.

BASE evidence: produced by this invocation (not reused: `no-record`; entry evidence not used: `start-dirty`); recorded for reuse by a later /pharn-regress of this run.

install (UNMEASURED — no run of this stage has exercised this command) (declared in `pharn.config.json#regress.install`):

```text
pnpm install --frozen-lockfile
```

HEAD install: NOT CHECKED (`several-lockfile-families`) — the gates ran over the working tree's install as it was, so a red gate may come from the install rather than from the change.

## Scope

inside (66):

```text
CHANGELOG.md
docs/LIMITS.md
docs/checks/test-integrity.md
docs/coverage.md
docs/output.md
packages/action/dist/index.js
packages/action/test/ac-accept-signoff-regression.test.ts
packages/core/src/signals/scriptPositionals.ts
packages/core/src/signals/ti10.ts
packages/core/src/signals/ti11.ts
packages/core/test/ac-ti0205-regression.test.ts
packages/core/test/ac-ti06-ti12-unchanged.test.ts
fixtures/test-integrity/TI10/block-collect-coverage-from-added.diff
fixtures/test-integrity/TI10/block-coverage-include-added.diff
fixtures/test-integrity/TI10/pass-coverage-first-adoption.diff
fixtures/test-integrity/TI10/pass-coverage-flags-kept.diff
fixtures/test-integrity/TI10/pass-coverage-include-widened.diff
fixtures/test-integrity/TI11/block-cov-source-narrowed.diff
fixtures/test-integrity/TI11/block-coverage-include-narrowed.diff
fixtures/test-integrity/TI11/pass-coverage-flags-reordered.diff
fixtures/test-integrity/TI11/pass-coverage-include-widened.diff
packages/core/src/signals/coverageFlags.ts
packages/core/src/signals/coverageScope.ts
packages/core/src/signals/ti10Coverage.ts
packages/core/src/signals/ti11Coverage.ts
packages/core/test/ac-cfn4-docs.test.ts
packages/core/test/ac-cfn4-growth.test.ts
packages/core/test/ac-cfn4-ti10-kept.test.ts
packages/core/test/ac-cfn4-ti10-narrowed.test.ts
packages/core/test/ac-cfn4-ti11.test.ts
pharn/features/ti-coverage-flag-narrowing-2/LOOP.md
pharn/features/ti-coverage-flag-narrowing-2/RUN-REPORT.md
pharn/features/ti-coverage-flag-narrowing-2/SPEC.md
pharn/features/ti-coverage-flag-narrowing-2/cost.json
pharn/features/ti-coverage-flag-narrowing-3/AC-TESTS.md
pharn/features/ti-coverage-flag-narrowing-3/GRILL.r1.md
pharn/features/ti-coverage-flag-narrowing-3/GRILL.r2.md
pharn/features/ti-coverage-flag-narrowing-3/LOOP.md
pharn/features/ti-coverage-flag-narrowing-3/PLAN.md
pharn/features/ti-coverage-flag-narrowing-3/PLAN.r1.md
pharn/features/ti-coverage-flag-narrowing-3/PLAN.r2.md
pharn/features/ti-coverage-flag-narrowing-3/RUN-REPORT.md
pharn/features/ti-coverage-flag-narrowing-3/SPEC.md
pharn/features/ti-coverage-flag-narrowing-3/cost.json
pharn/features/ti-coverage-flag-narrowing-3/grill-findings.r1.json
pharn/features/ti-coverage-flag-narrowing-3/grill-findings.r2.json
pharn/features/ti-coverage-flag-narrowing-3/grill-triage.r1.json
pharn/features/ti-coverage-flag-narrowing-3/grill-triage.r2.json
pharn/features/ti-coverage-flag-narrowing-4/AC-TESTS.lock.json
pharn/features/ti-coverage-flag-narrowing-4/AC-TESTS.md
pharn/features/ti-coverage-flag-narrowing-4/BUILD.md
pharn/features/ti-coverage-flag-narrowing-4/GRILL.md
pharn/features/ti-coverage-flag-narrowing-4/PLAN.md
pharn/features/ti-coverage-flag-narrowing-4/SPEC.md
pharn/features/ti-coverage-flag-narrowing-4/grill-findings.json
pharn/features/ti-coverage-flag-narrowing-4/grill-triage.json
pharn/features/ti-coverage-flag-narrowing/AC-TESTS.md
pharn/features/ti-coverage-flag-narrowing/GRILL.md
pharn/features/ti-coverage-flag-narrowing/LOOP.md
pharn/features/ti-coverage-flag-narrowing/PLAN.md
pharn/features/ti-coverage-flag-narrowing/RUN-REPORT.md
pharn/features/ti-coverage-flag-narrowing/SPEC.md
pharn/features/ti-coverage-flag-narrowing/SUPERVISOR.json
pharn/features/ti-coverage-flag-narrowing/cost.json
pharn/features/ti-coverage-flag-narrowing/grill-findings.json
pharn/features/ti-coverage-flag-narrowing/grill-triage.json
```

declared (30):

```text
packages/core/src/signals/coverageFlags.ts
packages/core/src/signals/coverageScope.ts
packages/core/src/signals/ti10Coverage.ts
packages/core/src/signals/ti11Coverage.ts
packages/core/src/signals/ti10.ts
packages/core/src/signals/ti11.ts
packages/core/src/signals/scriptPositionals.ts
fixtures/test-integrity/TI10/block-coverage-include-added.diff
fixtures/test-integrity/TI10/block-collect-coverage-from-added.diff
fixtures/test-integrity/TI10/pass-coverage-include-widened.diff
fixtures/test-integrity/TI10/pass-coverage-flags-kept.diff
fixtures/test-integrity/TI10/pass-coverage-first-adoption.diff
fixtures/test-integrity/TI11/block-cov-source-narrowed.diff
fixtures/test-integrity/TI11/block-coverage-include-narrowed.diff
fixtures/test-integrity/TI11/pass-coverage-include-widened.diff
fixtures/test-integrity/TI11/pass-coverage-flags-reordered.diff
packages/core/test/ac-ti0205-regression.test.ts
packages/core/test/ac-ti06-ti12-unchanged.test.ts
packages/action/test/ac-accept-signoff-regression.test.ts
docs/LIMITS.md
docs/coverage.md
docs/output.md
docs/checks/test-integrity.md
CHANGELOG.md
packages/action/dist/index.js
packages/core/test/ac-cfn4-ti10-narrowed.test.ts
packages/core/test/ac-cfn4-ti10-kept.test.ts
packages/core/test/ac-cfn4-ti11.test.ts
packages/core/test/ac-cfn4-growth.test.ts
packages/core/test/ac-cfn4-docs.test.ts
```

escape-exempt (8) — this feature's own pipeline artifacts or a hook-protected trusted doc, never a build escape:

```text
pharn/features/ti-coverage-flag-narrowing-4/AC-TESTS.lock.json
pharn/features/ti-coverage-flag-narrowing-4/AC-TESTS.md
pharn/features/ti-coverage-flag-narrowing-4/BUILD.md
pharn/features/ti-coverage-flag-narrowing-4/GRILL.md
pharn/features/ti-coverage-flag-narrowing-4/PLAN.md
pharn/features/ti-coverage-flag-narrowing-4/SPEC.md
pharn/features/ti-coverage-flag-narrowing-4/grill-findings.json
pharn/features/ti-coverage-flag-narrowing-4/grill-triage.json
```

already changed when this run began (28) — the run's pre-run snapshot recorded these with exactly the bytes they hold now, so they are reported, NOT counted as this build's escape (a re-run records an earlier run's escape the same way; pre-run-snapshot-core.mjs states the bounds):

```text
pharn/features/ti-coverage-flag-narrowing-2/LOOP.md
pharn/features/ti-coverage-flag-narrowing-2/RUN-REPORT.md
pharn/features/ti-coverage-flag-narrowing-2/SPEC.md
pharn/features/ti-coverage-flag-narrowing-2/cost.json
pharn/features/ti-coverage-flag-narrowing-3/AC-TESTS.md
pharn/features/ti-coverage-flag-narrowing-3/GRILL.r1.md
pharn/features/ti-coverage-flag-narrowing-3/GRILL.r2.md
pharn/features/ti-coverage-flag-narrowing-3/LOOP.md
pharn/features/ti-coverage-flag-narrowing-3/PLAN.md
pharn/features/ti-coverage-flag-narrowing-3/PLAN.r1.md
pharn/features/ti-coverage-flag-narrowing-3/PLAN.r2.md
pharn/features/ti-coverage-flag-narrowing-3/RUN-REPORT.md
pharn/features/ti-coverage-flag-narrowing-3/SPEC.md
pharn/features/ti-coverage-flag-narrowing-3/cost.json
pharn/features/ti-coverage-flag-narrowing-3/grill-findings.r1.json
pharn/features/ti-coverage-flag-narrowing-3/grill-findings.r2.json
pharn/features/ti-coverage-flag-narrowing-3/grill-triage.r1.json
pharn/features/ti-coverage-flag-narrowing-3/grill-triage.r2.json
pharn/features/ti-coverage-flag-narrowing/AC-TESTS.md
pharn/features/ti-coverage-flag-narrowing/GRILL.md
pharn/features/ti-coverage-flag-narrowing/LOOP.md
pharn/features/ti-coverage-flag-narrowing/PLAN.md
pharn/features/ti-coverage-flag-narrowing/RUN-REPORT.md
pharn/features/ti-coverage-flag-narrowing/SPEC.md
pharn/features/ti-coverage-flag-narrowing/SUPERVISOR.json
pharn/features/ti-coverage-flag-narrowing/cost.json
pharn/features/ti-coverage-flag-narrowing/grill-findings.json
pharn/features/ti-coverage-flag-narrowing/grill-triage.json
```

## Gates

gate: base exit 0 -> head exit 0 — ok — id (quoted, untrusted): build
gate: base exit 0 -> head exit 0 — ok — id (quoted, untrusted): test

style gates were SKIPPED (config-touch rule: no shared style config changed in scope).

## Pre-existing and regressions

pre_existing (0): (none)
regressions (0): (none)

_/pharn-regress catches exactly what the project's own deterministic suite catches, nothing more — but deterministically. This is not a claim that nothing broke._
