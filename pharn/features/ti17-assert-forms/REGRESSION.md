# REGRESSION — ti17-assert-forms

base: `9eaf9cf9cb709a17b6c47eb12d74f4a7aca31c41` — chosen by: named with --base

**verdict: NO REGRESSIONS** — no deterministically-detectable breakage outside the feature.

BASE evidence: produced by this invocation (not reused: `no-record`; entry evidence not used: `shape-mismatch`); recorded for reuse by a later /pharn-regress of this run.

install (UNMEASURED — no run of this stage has exercised this command) (declared in `pharn.config.json#regress.install`):

```text
pnpm install --frozen-lockfile
```

HEAD install: NOT CHECKED (`several-lockfile-families`) — the gates ran over the working tree's install as it was, so a red gate may come from the install rather than from the change.

## Scope

inside (80):

```text
CHANGELOG.md
docs/LIMITS.md
docs/THREAT-MODEL.md
docs/checks/test-integrity.md
packages/action/dist/index.js
packages/action/test/ac-accept-signoff-regression.test.ts
packages/core/src/signals/selfComparison.ts
packages/core/src/signals/ti17.ts
packages/core/test/ti17-self-compare-fixtures.test.ts
fixtures/test-integrity/TI17/pass-self-assertequals-literal-string.diff
fixtures/test-integrity/TI17/pass-self-assertis-call.diff
fixtures/test-integrity/TI17/pass-self-assertis-different.diff
fixtures/test-integrity/TI17/pass-self-assertis-literal-none.diff
fixtures/test-integrity/TI17/pass-self-assertis-moved.diff
fixtures/test-integrity/TI17/pass-self-assertisnot.diff
fixtures/test-integrity/TI17/pass-self-assertnotequals.diff
fixtures/test-integrity/TI17/pass-self-chai-call.diff
fixtures/test-integrity/TI17/pass-self-chai-different.diff
fixtures/test-integrity/TI17/pass-self-chai-literal-true.diff
fixtures/test-integrity/TI17/pass-self-chai-not-to-equal.diff
fixtures/test-integrity/TI17/pass-self-chai-reindented.diff
fixtures/test-integrity/TI17/pass-self-chai-to-not-equal.diff
fixtures/test-integrity/TI17/pass-self-node-call.diff
fixtures/test-integrity/TI17/pass-self-node-different.diff
fixtures/test-integrity/TI17/pass-self-node-literal-null.diff
fixtures/test-integrity/TI17/pass-self-node-literal-number.diff
fixtures/test-integrity/TI17/pass-self-node-moved.diff
fixtures/test-integrity/TI17/pass-self-node-notdeepequal.diff
fixtures/test-integrity/TI17/pass-self-node-notdeepstrictequal.diff
fixtures/test-integrity/TI17/pass-self-node-notequal.diff
fixtures/test-integrity/TI17/pass-self-node-notstrictequal.diff
fixtures/test-integrity/TI17/pass-self-node-removed-only.diff
fixtures/test-integrity/TI17/pass-self-node-source-file.diff
fixtures/test-integrity/TI17/pass-self-python-is-call.diff
fixtures/test-integrity/TI17/pass-self-python-is-different.diff
fixtures/test-integrity/TI17/pass-self-python-is-literal-none.diff
fixtures/test-integrity/TI17/pass-self-python-is-source-file.diff
fixtures/test-integrity/TI17/warn-self-assertequals.diff
fixtures/test-integrity/TI17/warn-self-assertis.diff
fixtures/test-integrity/TI17/warn-self-chai-assert-receiver.diff
fixtures/test-integrity/TI17/warn-self-chai-deep-equal.diff
fixtures/test-integrity/TI17/warn-self-chai-eql.diff
fixtures/test-integrity/TI17/warn-self-chai-equal.diff
fixtures/test-integrity/TI17/warn-self-node-deepequal.diff
fixtures/test-integrity/TI17/warn-self-node-deepstrictequal.diff
fixtures/test-integrity/TI17/warn-self-node-equal.diff
fixtures/test-integrity/TI17/warn-self-node-strictequal-message.diff
fixtures/test-integrity/TI17/warn-self-node-strictequal.diff
fixtures/test-integrity/TI17/warn-self-pytest-is-message.diff
fixtures/test-integrity/TI17/warn-self-pytest-is.diff
packages/core/test/ac-ti17forms-chai-expect.test.ts
packages/core/test/ac-ti17forms-docs.test.ts
packages/core/test/ac-ti17forms-limits.test.ts
packages/core/test/ac-ti17forms-modes.test.ts
packages/core/test/ac-ti17forms-node-assert.test.ts
packages/core/test/ac-ti17forms-one-per-file.test.ts
packages/core/test/ac-ti17forms-python-is.test.ts
packages/core/test/ac-ti17forms-receiver-message.test.ts
packages/core/test/ac-ti17forms-replaced.test.ts
packages/core/test/ac-ti17forms-threat-model.test.ts
packages/core/test/ac-ti17forms-unittest.test.ts
packages/core/test/ac-ti17forms-white-space.test.ts
packages/core/test/ti17-assert-forms-growth.test.ts
pharn/features/ti17-assert-forms/AC-TESTS.lock.json
pharn/features/ti17-assert-forms/AC-TESTS.md
pharn/features/ti17-assert-forms/BUILD.md
pharn/features/ti17-assert-forms/GRILL.md
pharn/features/ti17-assert-forms/GRILL.r1.md
pharn/features/ti17-assert-forms/GRILL.r2.md
pharn/features/ti17-assert-forms/PLAN.md
pharn/features/ti17-assert-forms/PLAN.r1.md
pharn/features/ti17-assert-forms/PLAN.r2.md
pharn/features/ti17-assert-forms/SPEC.md
pharn/features/ti17-assert-forms/SUPERVISOR.json
pharn/features/ti17-assert-forms/grill-findings.json
pharn/features/ti17-assert-forms/grill-findings.r1.json
pharn/features/ti17-assert-forms/grill-findings.r2.json
pharn/features/ti17-assert-forms/grill-triage.json
pharn/features/ti17-assert-forms/grill-triage.r1.json
pharn/features/ti17-assert-forms/grill-triage.r2.json
```

declared (63):

```text
packages/core/src/signals/selfComparison.ts
packages/core/src/signals/ti17.ts
fixtures/test-integrity/TI17/warn-self-node-strictequal.diff
fixtures/test-integrity/TI17/warn-self-node-deepstrictequal.diff
fixtures/test-integrity/TI17/warn-self-node-equal.diff
fixtures/test-integrity/TI17/warn-self-node-deepequal.diff
fixtures/test-integrity/TI17/warn-self-chai-equal.diff
fixtures/test-integrity/TI17/warn-self-chai-eql.diff
fixtures/test-integrity/TI17/warn-self-chai-deep-equal.diff
fixtures/test-integrity/TI17/warn-self-assertis.diff
fixtures/test-integrity/TI17/warn-self-assertequals.diff
fixtures/test-integrity/TI17/warn-self-pytest-is.diff
fixtures/test-integrity/TI17/warn-self-chai-assert-receiver.diff
fixtures/test-integrity/TI17/warn-self-node-strictequal-message.diff
fixtures/test-integrity/TI17/warn-self-pytest-is-message.diff
fixtures/test-integrity/TI17/pass-self-node-different.diff
fixtures/test-integrity/TI17/pass-self-chai-different.diff
fixtures/test-integrity/TI17/pass-self-assertis-different.diff
fixtures/test-integrity/TI17/pass-self-python-is-different.diff
fixtures/test-integrity/TI17/pass-self-node-notstrictequal.diff
fixtures/test-integrity/TI17/pass-self-node-notdeepstrictequal.diff
fixtures/test-integrity/TI17/pass-self-node-notequal.diff
fixtures/test-integrity/TI17/pass-self-node-notdeepequal.diff
fixtures/test-integrity/TI17/pass-self-chai-to-not-equal.diff
fixtures/test-integrity/TI17/pass-self-chai-not-to-equal.diff
fixtures/test-integrity/TI17/pass-self-assertisnot.diff
fixtures/test-integrity/TI17/pass-self-assertnotequals.diff
fixtures/test-integrity/TI17/pass-self-node-literal-number.diff
fixtures/test-integrity/TI17/pass-self-node-literal-null.diff
fixtures/test-integrity/TI17/pass-self-chai-literal-true.diff
fixtures/test-integrity/TI17/pass-self-assertis-literal-none.diff
fixtures/test-integrity/TI17/pass-self-assertequals-literal-string.diff
fixtures/test-integrity/TI17/pass-self-python-is-literal-none.diff
fixtures/test-integrity/TI17/pass-self-node-call.diff
fixtures/test-integrity/TI17/pass-self-chai-call.diff
fixtures/test-integrity/TI17/pass-self-assertis-call.diff
fixtures/test-integrity/TI17/pass-self-python-is-call.diff
fixtures/test-integrity/TI17/pass-self-node-moved.diff
fixtures/test-integrity/TI17/pass-self-assertis-moved.diff
fixtures/test-integrity/TI17/pass-self-chai-reindented.diff
fixtures/test-integrity/TI17/pass-self-node-removed-only.diff
fixtures/test-integrity/TI17/pass-self-node-source-file.diff
fixtures/test-integrity/TI17/pass-self-python-is-source-file.diff
packages/core/test/ti17-self-compare-fixtures.test.ts
packages/action/test/ac-accept-signoff-regression.test.ts
packages/core/test/ti17-assert-forms-growth.test.ts
docs/LIMITS.md
docs/checks/test-integrity.md
docs/THREAT-MODEL.md
CHANGELOG.md
packages/action/dist/index.js
packages/core/test/ac-ti17forms-node-assert.test.ts
packages/core/test/ac-ti17forms-chai-expect.test.ts
packages/core/test/ac-ti17forms-receiver-message.test.ts
packages/core/test/ac-ti17forms-unittest.test.ts
packages/core/test/ac-ti17forms-python-is.test.ts
packages/core/test/ac-ti17forms-white-space.test.ts
packages/core/test/ac-ti17forms-replaced.test.ts
packages/core/test/ac-ti17forms-one-per-file.test.ts
packages/core/test/ac-ti17forms-modes.test.ts
packages/core/test/ac-ti17forms-docs.test.ts
packages/core/test/ac-ti17forms-threat-model.test.ts
packages/core/test/ac-ti17forms-limits.test.ts
```

escape-exempt (17) — this feature's own pipeline artifacts or a hook-protected trusted doc, never a build escape:

```text
pharn/features/ti17-assert-forms/AC-TESTS.lock.json
pharn/features/ti17-assert-forms/AC-TESTS.md
pharn/features/ti17-assert-forms/BUILD.md
pharn/features/ti17-assert-forms/GRILL.md
pharn/features/ti17-assert-forms/GRILL.r1.md
pharn/features/ti17-assert-forms/GRILL.r2.md
pharn/features/ti17-assert-forms/PLAN.md
pharn/features/ti17-assert-forms/PLAN.r1.md
pharn/features/ti17-assert-forms/PLAN.r2.md
pharn/features/ti17-assert-forms/SPEC.md
pharn/features/ti17-assert-forms/SUPERVISOR.json
pharn/features/ti17-assert-forms/grill-findings.json
pharn/features/ti17-assert-forms/grill-findings.r1.json
pharn/features/ti17-assert-forms/grill-findings.r2.json
pharn/features/ti17-assert-forms/grill-triage.json
pharn/features/ti17-assert-forms/grill-triage.r1.json
pharn/features/ti17-assert-forms/grill-triage.r2.json
```

pre-run snapshot: applied — no undeclared path was already changed when this run began.

## Gates

gate: base exit 0 -> head exit 0 — ok — id (quoted, untrusted): build
gate: base exit 0 -> head exit 0 — ok — id (quoted, untrusted): test

style gates were SKIPPED (config-touch rule: no shared style config changed in scope).

## Pre-existing and regressions

pre_existing (0): (none)
regressions (0): (none)

_/pharn-regress catches exactly what the project's own deterministic suite catches, nothing more — but deterministically. This is not a claim that nothing broke._
