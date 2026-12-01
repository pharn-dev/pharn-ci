# REGRESSION — ti17-self-compare-2

base: `9a8158401862e574f03fa00667a5f4a62c2b43ce` — chosen by: named with --base

**verdict: NO REGRESSIONS** — no deterministically-detectable breakage outside the feature.

BASE evidence: produced by this invocation (not reused: `no-record`; entry evidence not used: `start-dirty`); recorded for reuse by a later /pharn-regress of this run.

install (UNMEASURED — no run of this stage has exercised this command) (declared in `pharn.config.json#regress.install`):

```text
pnpm install --frozen-lockfile
```

HEAD install: NOT CHECKED (`several-lockfile-families`) — the gates ran over the working tree's install as it was, so a red gate may come from the install rather than from the change.

## Scope

inside (99):

```text
CHANGELOG.md
docs/LIMITS.md
docs/THREAT-MODEL.md
docs/checks/test-integrity.md
docs/output.md
packages/action/dist/index.js
packages/action/test/ac-accept-signoff-regression.test.ts
packages/core/src/signals/ti17.ts
packages/core/test/ac-ti17-fixtures.test.ts
fixtures/test-integrity/TI17/pass-self-assertequal-call.diff
fixtures/test-integrity/TI17/pass-self-assertequal-literal.diff
fixtures/test-integrity/TI17/pass-self-assertnotequal.diff
fixtures/test-integrity/TI17/pass-self-await.diff
fixtures/test-integrity/TI17/pass-self-call.diff
fixtures/test-integrity/TI17/pass-self-computed-index.diff
fixtures/test-integrity/TI17/pass-self-context-only.diff
fixtures/test-integrity/TI17/pass-self-different.diff
fixtures/test-integrity/TI17/pass-self-go-test.diff
fixtures/test-integrity/TI17/pass-self-increment.diff
fixtures/test-integrity/TI17/pass-self-literal-null.diff
fixtures/test-integrity/TI17/pass-self-literal-number.diff
fixtures/test-integrity/TI17/pass-self-literal-string.diff
fixtures/test-integrity/TI17/pass-self-literal-true.diff
fixtures/test-integrity/TI17/pass-self-literal-undefined.diff
fixtures/test-integrity/TI17/pass-self-moved.diff
fixtures/test-integrity/TI17/pass-self-new.diff
fixtures/test-integrity/TI17/pass-self-not.diff
fixtures/test-integrity/TI17/pass-self-python-call.diff
fixtures/test-integrity/TI17/pass-self-python-different.diff
fixtures/test-integrity/TI17/pass-self-python-is-not.diff
fixtures/test-integrity/TI17/pass-self-python-literal-none.diff
fixtures/test-integrity/TI17/pass-self-python-literal-number.diff
fixtures/test-integrity/TI17/pass-self-python-literal-true.diff
fixtures/test-integrity/TI17/pass-self-python-not-equal.diff
fixtures/test-integrity/TI17/pass-self-python-source-file.diff
fixtures/test-integrity/TI17/pass-self-quoted-key.diff
fixtures/test-integrity/TI17/pass-self-reindented.diff
fixtures/test-integrity/TI17/pass-self-removed-only.diff
fixtures/test-integrity/TI17/pass-self-resolves.diff
fixtures/test-integrity/TI17/pass-self-source-file.diff
fixtures/test-integrity/TI17/pass-self-string-key-paren.diff
fixtures/test-integrity/TI17/pass-self-template.diff
fixtures/test-integrity/TI17/warn-self-assertequal-bare.diff
fixtures/test-integrity/TI17/warn-self-assertequal-message.diff
fixtures/test-integrity/TI17/warn-self-assertequal-receiver.diff
fixtures/test-integrity/TI17/warn-self-assertequal.diff
fixtures/test-integrity/TI17/warn-self-identifier-key.diff
fixtures/test-integrity/TI17/warn-self-js.diff
fixtures/test-integrity/TI17/warn-self-nested-opener.diff
fixtures/test-integrity/TI17/warn-self-optional-chain.diff
fixtures/test-integrity/TI17/warn-self-pytest-message.diff
fixtures/test-integrity/TI17/warn-self-pytest.diff
fixtures/test-integrity/TI17/warn-self-python-replaced-expected.diff
fixtures/test-integrity/TI17/warn-self-replaced-expected.diff
fixtures/test-integrity/TI17/warn-self-string-key.diff
fixtures/test-integrity/TI17/warn-self-tobe.diff
fixtures/test-integrity/TI17/warn-self-toequal-member.diff
fixtures/test-integrity/TI17/warn-self-tostrictequal-index.diff
fixtures/test-integrity/TI17/warn-self-white-space-py.diff
fixtures/test-integrity/TI17/warn-self-white-space-ts.diff
packages/core/src/signals/selfComparison.ts
packages/core/test/ac-ti17selfcmp-docs.test.ts
packages/core/test/ac-ti17selfcmp-js.test.ts
packages/core/test/ac-ti17selfcmp-limits.test.ts
packages/core/test/ac-ti17selfcmp-modes.test.ts
packages/core/test/ac-ti17selfcmp-one-per-file.test.ts
packages/core/test/ac-ti17selfcmp-pytest.test.ts
packages/core/test/ac-ti17selfcmp-replaced.test.ts
packages/core/test/ac-ti17selfcmp-ts.test.ts
packages/core/test/ac-ti17selfcmp-unittest.test.ts
packages/core/test/ac-ti17selfcmp-white-space.test.ts
packages/core/test/ti17-self-compare-fixtures.test.ts
packages/core/test/ti17-self-compare-growth.test.ts
pharn/features/ti17-self-compare-2/AC-TESTS.lock.json
pharn/features/ti17-self-compare-2/AC-TESTS.md
pharn/features/ti17-self-compare-2/BUILD.md
pharn/features/ti17-self-compare-2/GRILL.md
pharn/features/ti17-self-compare-2/GRILL.r1.md
pharn/features/ti17-self-compare-2/PLAN.md
pharn/features/ti17-self-compare-2/PLAN.r1.md
pharn/features/ti17-self-compare-2/SPEC.md
pharn/features/ti17-self-compare-2/grill-findings.json
pharn/features/ti17-self-compare-2/grill-findings.r1.json
pharn/features/ti17-self-compare-2/grill-triage.json
pharn/features/ti17-self-compare-2/grill-triage.r1.json
pharn/features/ti17-self-compare/AC-TESTS.md
pharn/features/ti17-self-compare/GRILL.r1.md
pharn/features/ti17-self-compare/GRILL.r2.md
pharn/features/ti17-self-compare/LOOP.md
pharn/features/ti17-self-compare/PLAN.md
pharn/features/ti17-self-compare/PLAN.r1.md
pharn/features/ti17-self-compare/PLAN.r2.md
pharn/features/ti17-self-compare/RUN-REPORT.md
pharn/features/ti17-self-compare/SPEC.md
pharn/features/ti17-self-compare/cost.json
pharn/features/ti17-self-compare/grill-findings.r1.json
pharn/features/ti17-self-compare/grill-findings.r2.json
pharn/features/ti17-self-compare/grill-triage.r1.json
pharn/features/ti17-self-compare/grill-triage.r2.json
```

declared (73):

```text
packages/core/src/signals/selfComparison.ts
packages/core/src/signals/ti17.ts
packages/core/test/ac-ti17-fixtures.test.ts
packages/action/test/ac-accept-signoff-regression.test.ts
packages/core/test/ti17-self-compare-fixtures.test.ts
packages/core/test/ti17-self-compare-growth.test.ts
fixtures/test-integrity/TI17/warn-self-tobe.diff
fixtures/test-integrity/TI17/warn-self-toequal-member.diff
fixtures/test-integrity/TI17/warn-self-tostrictequal-index.diff
fixtures/test-integrity/TI17/warn-self-optional-chain.diff
fixtures/test-integrity/TI17/warn-self-string-key.diff
fixtures/test-integrity/TI17/warn-self-identifier-key.diff
fixtures/test-integrity/TI17/warn-self-js.diff
fixtures/test-integrity/TI17/warn-self-white-space-ts.diff
fixtures/test-integrity/TI17/warn-self-replaced-expected.diff
fixtures/test-integrity/TI17/warn-self-nested-opener.diff
fixtures/test-integrity/TI17/warn-self-pytest.diff
fixtures/test-integrity/TI17/warn-self-pytest-message.diff
fixtures/test-integrity/TI17/warn-self-white-space-py.diff
fixtures/test-integrity/TI17/warn-self-python-replaced-expected.diff
fixtures/test-integrity/TI17/warn-self-assertequal.diff
fixtures/test-integrity/TI17/warn-self-assertequal-message.diff
fixtures/test-integrity/TI17/warn-self-assertequal-receiver.diff
fixtures/test-integrity/TI17/warn-self-assertequal-bare.diff
fixtures/test-integrity/TI17/pass-self-call.diff
fixtures/test-integrity/TI17/pass-self-await.diff
fixtures/test-integrity/TI17/pass-self-new.diff
fixtures/test-integrity/TI17/pass-self-increment.diff
fixtures/test-integrity/TI17/pass-self-template.diff
fixtures/test-integrity/TI17/pass-self-computed-index.diff
fixtures/test-integrity/TI17/pass-self-quoted-key.diff
fixtures/test-integrity/TI17/pass-self-string-key-paren.diff
fixtures/test-integrity/TI17/pass-self-python-call.diff
fixtures/test-integrity/TI17/pass-self-assertequal-call.diff
fixtures/test-integrity/TI17/pass-self-different.diff
fixtures/test-integrity/TI17/pass-self-python-different.diff
fixtures/test-integrity/TI17/pass-self-literal-number.diff
fixtures/test-integrity/TI17/pass-self-literal-string.diff
fixtures/test-integrity/TI17/pass-self-literal-true.diff
fixtures/test-integrity/TI17/pass-self-literal-null.diff
fixtures/test-integrity/TI17/pass-self-literal-undefined.diff
fixtures/test-integrity/TI17/pass-self-python-literal-number.diff
fixtures/test-integrity/TI17/pass-self-python-literal-true.diff
fixtures/test-integrity/TI17/pass-self-python-literal-none.diff
fixtures/test-integrity/TI17/pass-self-assertequal-literal.diff
fixtures/test-integrity/TI17/pass-self-not.diff
fixtures/test-integrity/TI17/pass-self-resolves.diff
fixtures/test-integrity/TI17/pass-self-python-not-equal.diff
fixtures/test-integrity/TI17/pass-self-python-is-not.diff
fixtures/test-integrity/TI17/pass-self-assertnotequal.diff
fixtures/test-integrity/TI17/pass-self-reindented.diff
fixtures/test-integrity/TI17/pass-self-context-only.diff
fixtures/test-integrity/TI17/pass-self-moved.diff
fixtures/test-integrity/TI17/pass-self-removed-only.diff
fixtures/test-integrity/TI17/pass-self-source-file.diff
fixtures/test-integrity/TI17/pass-self-python-source-file.diff
fixtures/test-integrity/TI17/pass-self-go-test.diff
docs/LIMITS.md
docs/output.md
docs/checks/test-integrity.md
docs/THREAT-MODEL.md
CHANGELOG.md
packages/action/dist/index.js
packages/core/test/ac-ti17selfcmp-ts.test.ts
packages/core/test/ac-ti17selfcmp-js.test.ts
packages/core/test/ac-ti17selfcmp-pytest.test.ts
packages/core/test/ac-ti17selfcmp-unittest.test.ts
packages/core/test/ac-ti17selfcmp-white-space.test.ts
packages/core/test/ac-ti17selfcmp-replaced.test.ts
packages/core/test/ac-ti17selfcmp-one-per-file.test.ts
packages/core/test/ac-ti17selfcmp-modes.test.ts
packages/core/test/ac-ti17selfcmp-limits.test.ts
packages/core/test/ac-ti17selfcmp-docs.test.ts
```

escape-exempt (12) — this feature's own pipeline artifacts or a hook-protected trusted doc, never a build escape:

```text
pharn/features/ti17-self-compare-2/AC-TESTS.lock.json
pharn/features/ti17-self-compare-2/AC-TESTS.md
pharn/features/ti17-self-compare-2/BUILD.md
pharn/features/ti17-self-compare-2/GRILL.md
pharn/features/ti17-self-compare-2/GRILL.r1.md
pharn/features/ti17-self-compare-2/PLAN.md
pharn/features/ti17-self-compare-2/PLAN.r1.md
pharn/features/ti17-self-compare-2/SPEC.md
pharn/features/ti17-self-compare-2/grill-findings.json
pharn/features/ti17-self-compare-2/grill-findings.r1.json
pharn/features/ti17-self-compare-2/grill-triage.json
pharn/features/ti17-self-compare-2/grill-triage.r1.json
```

already changed when this run began (14) — the run's pre-run snapshot recorded these with exactly the bytes they hold now, so they are reported, NOT counted as this build's escape (a re-run records an earlier run's escape the same way; pre-run-snapshot-core.mjs states the bounds):

```text
pharn/features/ti17-self-compare/AC-TESTS.md
pharn/features/ti17-self-compare/GRILL.r1.md
pharn/features/ti17-self-compare/GRILL.r2.md
pharn/features/ti17-self-compare/LOOP.md
pharn/features/ti17-self-compare/PLAN.md
pharn/features/ti17-self-compare/PLAN.r1.md
pharn/features/ti17-self-compare/PLAN.r2.md
pharn/features/ti17-self-compare/RUN-REPORT.md
pharn/features/ti17-self-compare/SPEC.md
pharn/features/ti17-self-compare/cost.json
pharn/features/ti17-self-compare/grill-findings.r1.json
pharn/features/ti17-self-compare/grill-findings.r2.json
pharn/features/ti17-self-compare/grill-triage.r1.json
pharn/features/ti17-self-compare/grill-triage.r2.json
```

## Gates

gate: base exit 0 -> head exit 0 — ok — id (quoted, untrusted): build
gate: base exit 0 -> head exit 0 — ok — id (quoted, untrusted): test

style gates were SKIPPED (config-touch rule: no shared style config changed in scope).

## Pre-existing and regressions

pre_existing (0): (none)
regressions (0): (none)

_/pharn-regress catches exactly what the project's own deterministic suite catches, nothing more — but deterministically. This is not a claim that nothing broke._
