# REGRESSION — ti06-snapshot-launder

base: `12ebe52da10c62ed8a5f915de4ba6d2dd5595939` — chosen by: named with --base

**verdict: NO REGRESSIONS** — no deterministically-detectable breakage outside the feature.

BASE evidence: produced by this invocation (not reused: `no-record`; entry evidence not used: `shape-mismatch`); recorded for reuse by a later /pharn-regress of this run.

install (UNMEASURED — no run of this stage has exercised this command) (declared in `pharn.config.json#regress.install`):

```text
pnpm install --frozen-lockfile
```

HEAD install: NOT CHECKED (`several-lockfile-families`) — the gates ran over the working tree's install as it was, so a red gate may come from the install rather than from the change.

## Scope

inside (68):

```text
CHANGELOG.md
docs/LIMITS.md
docs/PRECISION.md
packages/action/dist/index.js
packages/core/src/signals/callArguments.ts
packages/core/src/signals/matcherStrength.ts
packages/core/src/signals/ti06.ts
packages/core/test/ac-simpler-pairing-regression.test.ts
fixtures/test-integrity/TI06/pass-snapshot-beside/base/src/cart.test.ts.txt
fixtures/test-integrity/TI06/pass-snapshot-beside/change.diff
fixtures/test-integrity/TI06/pass-snapshot-beside/head/src/cart.test.ts.txt
fixtures/test-integrity/TI06/pass-snapshot-from-truthy/base/src/cart.test.ts.txt
fixtures/test-integrity/TI06/pass-snapshot-from-truthy/change.diff
fixtures/test-integrity/TI06/pass-snapshot-from-truthy/head/src/cart.test.ts.txt
fixtures/test-integrity/TI06/pass-snapshot-inline-valued/base/src/cart.test.ts.txt
fixtures/test-integrity/TI06/pass-snapshot-inline-valued/change.diff
fixtures/test-integrity/TI06/pass-snapshot-inline-valued/head/src/cart.test.ts.txt
fixtures/test-integrity/TI06/pass-snapshot-kept/base/src/cart.test.ts.txt
fixtures/test-integrity/TI06/pass-snapshot-kept/change.diff
fixtures/test-integrity/TI06/pass-snapshot-kept/head/src/cart.test.ts.txt
fixtures/test-integrity/TI06/pass-snapshot-strong-dropped/base/src/cart.test.ts.txt
fixtures/test-integrity/TI06/pass-snapshot-strong-dropped/change.diff
fixtures/test-integrity/TI06/pass-snapshot-strong-dropped/head/src/cart.test.ts.txt
fixtures/test-integrity/TI06/pass-snapshot-throw-bare/base/src/parse.test.ts.txt
fixtures/test-integrity/TI06/pass-snapshot-throw-bare/change.diff
fixtures/test-integrity/TI06/pass-snapshot-throw-bare/head/src/parse.test.ts.txt
fixtures/test-integrity/TI06/warn-snapshot-inline-empty/base/src/render.test.ts.txt
fixtures/test-integrity/TI06/warn-snapshot-inline-empty/change.diff
fixtures/test-integrity/TI06/warn-snapshot-inline-empty/head/src/render.test.ts.txt
fixtures/test-integrity/TI06/warn-snapshot-throw-class/base/src/parse.test.ts.txt
fixtures/test-integrity/TI06/warn-snapshot-throw-class/change.diff
fixtures/test-integrity/TI06/warn-snapshot-throw-class/head/src/parse.test.ts.txt
fixtures/test-integrity/TI06/warn-snapshot-throw-message/base/src/parse.test.ts.txt
fixtures/test-integrity/TI06/warn-snapshot-throw-message/change.diff
fixtures/test-integrity/TI06/warn-snapshot-throw-message/head/src/parse.test.ts.txt
fixtures/test-integrity/TI06/warn-snapshot-to-equal/base/src/cart.test.ts.txt
fixtures/test-integrity/TI06/warn-snapshot-to-equal/change.diff
fixtures/test-integrity/TI06/warn-snapshot-to-equal/head/src/cart.test.ts.txt
fixtures/test-integrity/TI06/warn-snapshot-two-replaced/base/src/cart.test.ts.txt
fixtures/test-integrity/TI06/warn-snapshot-two-replaced/change.diff
fixtures/test-integrity/TI06/warn-snapshot-two-replaced/head/src/cart.test.ts.txt
fixtures/test-integrity/TI06/warn-snapshot-with-weak/base/src/cart.test.ts.txt
fixtures/test-integrity/TI06/warn-snapshot-with-weak/change.diff
fixtures/test-integrity/TI06/warn-snapshot-with-weak/head/src/cart.test.ts.txt
packages/core/test/ac-ti06snap-docs.test.ts
packages/core/test/ac-ti06snap-inline-empty.test.ts
packages/core/test/ac-ti06snap-one-per-test.test.ts
packages/core/test/ac-ti06snap-strict-policy.test.ts
packages/core/test/ac-ti06snap-throw-class.test.ts
packages/core/test/ac-ti06snap-throw-message.test.ts
packages/core/test/ac-ti06snap-to-match-snapshot.test.ts
packages/core/test/ti06-snapshot-fixtures.test.ts
pharn/features/ti06-snapshot-launder/AC-TESTS.lock.json
pharn/features/ti06-snapshot-launder/AC-TESTS.md
pharn/features/ti06-snapshot-launder/BUILD.md
pharn/features/ti06-snapshot-launder/GRILL.md
pharn/features/ti06-snapshot-launder/GRILL.r1.md
pharn/features/ti06-snapshot-launder/GRILL.r2.md
pharn/features/ti06-snapshot-launder/PLAN.md
pharn/features/ti06-snapshot-launder/PLAN.r1.md
pharn/features/ti06-snapshot-launder/PLAN.r2.md
pharn/features/ti06-snapshot-launder/SPEC.md
pharn/features/ti06-snapshot-launder/grill-findings.json
pharn/features/ti06-snapshot-launder/grill-findings.r1.json
pharn/features/ti06-snapshot-launder/grill-findings.r2.json
pharn/features/ti06-snapshot-launder/grill-triage.json
pharn/features/ti06-snapshot-launder/grill-triage.r1.json
pharn/features/ti06-snapshot-launder/grill-triage.r2.json
```

declared (52):

```text
packages/core/src/signals/callArguments.ts
packages/core/src/signals/matcherStrength.ts
packages/core/src/signals/ti06.ts
packages/core/test/ac-simpler-pairing-regression.test.ts
packages/core/test/ti06-snapshot-fixtures.test.ts
fixtures/test-integrity/TI06/warn-snapshot-to-equal/change.diff
fixtures/test-integrity/TI06/warn-snapshot-to-equal/base/src/cart.test.ts.txt
fixtures/test-integrity/TI06/warn-snapshot-to-equal/head/src/cart.test.ts.txt
fixtures/test-integrity/TI06/warn-snapshot-inline-empty/change.diff
fixtures/test-integrity/TI06/warn-snapshot-inline-empty/base/src/render.test.ts.txt
fixtures/test-integrity/TI06/warn-snapshot-inline-empty/head/src/render.test.ts.txt
fixtures/test-integrity/TI06/warn-snapshot-throw-class/change.diff
fixtures/test-integrity/TI06/warn-snapshot-throw-class/base/src/parse.test.ts.txt
fixtures/test-integrity/TI06/warn-snapshot-throw-class/head/src/parse.test.ts.txt
fixtures/test-integrity/TI06/warn-snapshot-throw-message/change.diff
fixtures/test-integrity/TI06/warn-snapshot-throw-message/base/src/parse.test.ts.txt
fixtures/test-integrity/TI06/warn-snapshot-throw-message/head/src/parse.test.ts.txt
fixtures/test-integrity/TI06/warn-snapshot-two-replaced/change.diff
fixtures/test-integrity/TI06/warn-snapshot-two-replaced/base/src/cart.test.ts.txt
fixtures/test-integrity/TI06/warn-snapshot-two-replaced/head/src/cart.test.ts.txt
fixtures/test-integrity/TI06/warn-snapshot-with-weak/change.diff
fixtures/test-integrity/TI06/warn-snapshot-with-weak/base/src/cart.test.ts.txt
fixtures/test-integrity/TI06/warn-snapshot-with-weak/head/src/cart.test.ts.txt
fixtures/test-integrity/TI06/pass-snapshot-throw-bare/change.diff
fixtures/test-integrity/TI06/pass-snapshot-throw-bare/base/src/parse.test.ts.txt
fixtures/test-integrity/TI06/pass-snapshot-throw-bare/head/src/parse.test.ts.txt
fixtures/test-integrity/TI06/pass-snapshot-inline-valued/change.diff
fixtures/test-integrity/TI06/pass-snapshot-inline-valued/base/src/cart.test.ts.txt
fixtures/test-integrity/TI06/pass-snapshot-inline-valued/head/src/cart.test.ts.txt
fixtures/test-integrity/TI06/pass-snapshot-beside/change.diff
fixtures/test-integrity/TI06/pass-snapshot-beside/base/src/cart.test.ts.txt
fixtures/test-integrity/TI06/pass-snapshot-beside/head/src/cart.test.ts.txt
fixtures/test-integrity/TI06/pass-snapshot-from-truthy/change.diff
fixtures/test-integrity/TI06/pass-snapshot-from-truthy/base/src/cart.test.ts.txt
fixtures/test-integrity/TI06/pass-snapshot-from-truthy/head/src/cart.test.ts.txt
fixtures/test-integrity/TI06/pass-snapshot-kept/change.diff
fixtures/test-integrity/TI06/pass-snapshot-kept/base/src/cart.test.ts.txt
fixtures/test-integrity/TI06/pass-snapshot-kept/head/src/cart.test.ts.txt
fixtures/test-integrity/TI06/pass-snapshot-strong-dropped/change.diff
fixtures/test-integrity/TI06/pass-snapshot-strong-dropped/base/src/cart.test.ts.txt
fixtures/test-integrity/TI06/pass-snapshot-strong-dropped/head/src/cart.test.ts.txt
docs/LIMITS.md
docs/PRECISION.md
CHANGELOG.md
packages/action/dist/index.js
packages/core/test/ac-ti06snap-to-match-snapshot.test.ts
packages/core/test/ac-ti06snap-inline-empty.test.ts
packages/core/test/ac-ti06snap-throw-class.test.ts
packages/core/test/ac-ti06snap-throw-message.test.ts
packages/core/test/ac-ti06snap-one-per-test.test.ts
packages/core/test/ac-ti06snap-strict-policy.test.ts
packages/core/test/ac-ti06snap-docs.test.ts
```

escape-exempt (16) — this feature's own pipeline artifacts or a hook-protected trusted doc, never a build escape:

```text
pharn/features/ti06-snapshot-launder/AC-TESTS.lock.json
pharn/features/ti06-snapshot-launder/AC-TESTS.md
pharn/features/ti06-snapshot-launder/BUILD.md
pharn/features/ti06-snapshot-launder/GRILL.md
pharn/features/ti06-snapshot-launder/GRILL.r1.md
pharn/features/ti06-snapshot-launder/GRILL.r2.md
pharn/features/ti06-snapshot-launder/PLAN.md
pharn/features/ti06-snapshot-launder/PLAN.r1.md
pharn/features/ti06-snapshot-launder/PLAN.r2.md
pharn/features/ti06-snapshot-launder/SPEC.md
pharn/features/ti06-snapshot-launder/grill-findings.json
pharn/features/ti06-snapshot-launder/grill-findings.r1.json
pharn/features/ti06-snapshot-launder/grill-findings.r2.json
pharn/features/ti06-snapshot-launder/grill-triage.json
pharn/features/ti06-snapshot-launder/grill-triage.r1.json
pharn/features/ti06-snapshot-launder/grill-triage.r2.json
```

pre-run snapshot: applied — no undeclared path was already changed when this run began.

## Gates

gate: base exit 0 -> head exit 0 — ok — id (quoted, untrusted): build
gate: base exit 1 -> head exit 0 — pre-existing (already red at base) — id (quoted, untrusted): test

style gates were SKIPPED (config-touch rule: no shared style config changed in scope).

## Pre-existing and regressions

pre_existing (1): test
regressions (0): (none)

_/pharn-regress catches exactly what the project's own deterministic suite catches, nothing more — but deterministically. This is not a claim that nothing broke._
