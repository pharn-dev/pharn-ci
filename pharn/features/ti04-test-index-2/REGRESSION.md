# REGRESSION — ti04-test-index-2

base: `25245fe61856a2affda23ee38ce04e98caf90d21` — chosen by: named with --base

**verdict: NO REGRESSIONS** — no deterministically-detectable breakage outside the feature.

BASE evidence: produced by this invocation (not reused: `no-record`; entry evidence not used: `gate-missing`); recorded for reuse by a later /pharn-regress of this run.

install (UNMEASURED — no run of this stage has exercised this command) (declared in `pharn.config.json#regress.install`):

```text
pnpm install --frozen-lockfile
```

HEAD install: NOT CHECKED (`unmeasured-family`, pnpm) — the gates ran over the working tree's install as it was, so a red gate may come from the install rather than from the change.

## Scope

inside (70):

```text
CHANGELOG.md
docs/LIMITS.md
docs/THREAT-MODEL.md
packages/action/dist/index.js
packages/core/src/check.ts
packages/core/src/jsTestNames.ts
packages/core/src/signals/testLines.ts
packages/core/src/signals/testPairs.ts
packages/core/src/signals/ti04.ts
packages/core/src/testIndex/constAliases.ts
packages/core/src/testIndex/indexTestFile.ts
packages/core/src/testIndex/walk.ts
fixtures/test-integrity/TI04/block-index-after-statement/base/src/user.test.ts.txt
fixtures/test-integrity/TI04/block-index-after-statement/change.diff
fixtures/test-integrity/TI04/block-index-after-statement/head/src/user.test.ts.txt
fixtures/test-integrity/TI04/block-index-alias-declaration-only/base/src/user.test.ts.txt
fixtures/test-integrity/TI04/block-index-alias-declaration-only/change.diff
fixtures/test-integrity/TI04/block-index-alias-declaration-only/head/src/user.test.ts.txt
fixtures/test-integrity/TI04/block-index-alias-other-binding-removed/base/src/user.test.ts.txt
fixtures/test-integrity/TI04/block-index-alias-other-binding-removed/change.diff
fixtures/test-integrity/TI04/block-index-alias-other-binding-removed/head/src/user.test.ts.txt
fixtures/test-integrity/TI04/block-index-wrapped-call/base/src/user.test.ts.txt
fixtures/test-integrity/TI04/block-index-wrapped-call/change.diff
fixtures/test-integrity/TI04/block-index-wrapped-call/head/src/user.test.ts.txt
fixtures/test-integrity/TI04/pass-index-focus-reformatted/base/src/user.test.ts.txt
fixtures/test-integrity/TI04/pass-index-focus-reformatted/change.diff
fixtures/test-integrity/TI04/pass-index-focus-reformatted/head/src/user.test.ts.txt
fixtures/test-integrity/TI04/pass-index-template-literal/base/src/user.test.ts.txt
fixtures/test-integrity/TI04/pass-index-template-literal/change.diff
fixtures/test-integrity/TI04/pass-index-template-literal/head/src/user.test.ts.txt
packages/cli/test/ac-ti04idx-cli.test.ts
packages/core/src/testIndex/focus.ts
packages/core/test/ac-ti04idx-added-fallback.test.ts
packages/core/test/ac-ti04idx-added.test.ts
packages/core/test/ac-ti04idx-alias-decl.test.ts
packages/core/test/ac-ti04idx-caps.test.ts
packages/core/test/ac-ti04idx-docs.test.ts
packages/core/test/ac-ti04idx-fallback.test.ts
packages/core/test/ac-ti04idx-forms.test.ts
packages/core/test/ac-ti04idx-growth.test.ts
packages/core/test/ac-ti04idx-identity.test.ts
packages/core/test/ac-ti04idx-literals.test.ts
packages/core/test/test-index-focus.test.ts
packages/core/test/ti04-index-fixtures.test.ts
pharn/features/ti04-test-index-2/AC-TESTS.lock.json
pharn/features/ti04-test-index-2/AC-TESTS.md
pharn/features/ti04-test-index-2/BUILD.md
pharn/features/ti04-test-index-2/GRILL.a1.md
pharn/features/ti04-test-index-2/GRILL.md
pharn/features/ti04-test-index-2/GRILL.r1.a1.md
pharn/features/ti04-test-index-2/GRILL.r1.md
pharn/features/ti04-test-index-2/GRILL.r2.a1.md
pharn/features/ti04-test-index-2/PLAN.a1.md
pharn/features/ti04-test-index-2/PLAN.md
pharn/features/ti04-test-index-2/PLAN.r1.a1.md
pharn/features/ti04-test-index-2/PLAN.r1.md
pharn/features/ti04-test-index-2/PLAN.r2.a1.md
pharn/features/ti04-test-index-2/SPEC.a1.md
pharn/features/ti04-test-index-2/SPEC.md
pharn/features/ti04-test-index-2/SUPERVISOR.a1.json
pharn/features/ti04-test-index-2/grill-findings.a1.json
pharn/features/ti04-test-index-2/grill-findings.json
pharn/features/ti04-test-index-2/grill-findings.r1.a1.json
pharn/features/ti04-test-index-2/grill-findings.r1.json
pharn/features/ti04-test-index-2/grill-findings.r2.a1.json
pharn/features/ti04-test-index-2/grill-triage.a1.json
pharn/features/ti04-test-index-2/grill-triage.json
pharn/features/ti04-test-index-2/grill-triage.r1.a1.json
pharn/features/ti04-test-index-2/grill-triage.r1.json
pharn/features/ti04-test-index-2/grill-triage.r2.a1.json
```

declared (44):

```text
packages/core/src/jsTestNames.ts
packages/core/src/signals/testLines.ts
packages/core/src/testIndex/constAliases.ts
packages/core/src/testIndex/focus.ts
packages/core/src/testIndex/walk.ts
packages/core/src/testIndex/indexTestFile.ts
packages/core/src/signals/testPairs.ts
packages/core/src/signals/ti04.ts
packages/core/src/check.ts
packages/core/test/test-index-focus.test.ts
packages/core/test/ti04-index-fixtures.test.ts
fixtures/test-integrity/TI04/block-index-after-statement/change.diff
fixtures/test-integrity/TI04/block-index-after-statement/base/src/user.test.ts.txt
fixtures/test-integrity/TI04/block-index-after-statement/head/src/user.test.ts.txt
fixtures/test-integrity/TI04/block-index-wrapped-call/change.diff
fixtures/test-integrity/TI04/block-index-wrapped-call/base/src/user.test.ts.txt
fixtures/test-integrity/TI04/block-index-wrapped-call/head/src/user.test.ts.txt
fixtures/test-integrity/TI04/block-index-alias-declaration-only/change.diff
fixtures/test-integrity/TI04/block-index-alias-declaration-only/base/src/user.test.ts.txt
fixtures/test-integrity/TI04/block-index-alias-declaration-only/head/src/user.test.ts.txt
fixtures/test-integrity/TI04/block-index-alias-other-binding-removed/change.diff
fixtures/test-integrity/TI04/block-index-alias-other-binding-removed/base/src/user.test.ts.txt
fixtures/test-integrity/TI04/block-index-alias-other-binding-removed/head/src/user.test.ts.txt
fixtures/test-integrity/TI04/pass-index-template-literal/change.diff
fixtures/test-integrity/TI04/pass-index-template-literal/base/src/user.test.ts.txt
fixtures/test-integrity/TI04/pass-index-template-literal/head/src/user.test.ts.txt
fixtures/test-integrity/TI04/pass-index-focus-reformatted/change.diff
fixtures/test-integrity/TI04/pass-index-focus-reformatted/base/src/user.test.ts.txt
fixtures/test-integrity/TI04/pass-index-focus-reformatted/head/src/user.test.ts.txt
docs/LIMITS.md
docs/THREAT-MODEL.md
CHANGELOG.md
packages/action/dist/index.js
packages/core/test/ac-ti04idx-alias-decl.test.ts
packages/core/test/ac-ti04idx-forms.test.ts
packages/core/test/ac-ti04idx-caps.test.ts
packages/core/test/ac-ti04idx-literals.test.ts
packages/core/test/ac-ti04idx-identity.test.ts
packages/core/test/ac-ti04idx-added.test.ts
packages/core/test/ac-ti04idx-fallback.test.ts
packages/cli/test/ac-ti04idx-cli.test.ts
packages/core/test/ac-ti04idx-docs.test.ts
packages/core/test/ac-ti04idx-growth.test.ts
packages/core/test/ac-ti04idx-added-fallback.test.ts
```

escape-exempt (26) — this feature's own pipeline artifacts or a hook-protected trusted doc, never a build escape:

```text
pharn/features/ti04-test-index-2/AC-TESTS.lock.json
pharn/features/ti04-test-index-2/AC-TESTS.md
pharn/features/ti04-test-index-2/BUILD.md
pharn/features/ti04-test-index-2/GRILL.a1.md
pharn/features/ti04-test-index-2/GRILL.md
pharn/features/ti04-test-index-2/GRILL.r1.a1.md
pharn/features/ti04-test-index-2/GRILL.r1.md
pharn/features/ti04-test-index-2/GRILL.r2.a1.md
pharn/features/ti04-test-index-2/PLAN.a1.md
pharn/features/ti04-test-index-2/PLAN.md
pharn/features/ti04-test-index-2/PLAN.r1.a1.md
pharn/features/ti04-test-index-2/PLAN.r1.md
pharn/features/ti04-test-index-2/PLAN.r2.a1.md
pharn/features/ti04-test-index-2/SPEC.a1.md
pharn/features/ti04-test-index-2/SPEC.md
pharn/features/ti04-test-index-2/SUPERVISOR.a1.json
pharn/features/ti04-test-index-2/grill-findings.a1.json
pharn/features/ti04-test-index-2/grill-findings.json
pharn/features/ti04-test-index-2/grill-findings.r1.a1.json
pharn/features/ti04-test-index-2/grill-findings.r1.json
pharn/features/ti04-test-index-2/grill-findings.r2.a1.json
pharn/features/ti04-test-index-2/grill-triage.a1.json
pharn/features/ti04-test-index-2/grill-triage.json
pharn/features/ti04-test-index-2/grill-triage.r1.a1.json
pharn/features/ti04-test-index-2/grill-triage.r1.json
pharn/features/ti04-test-index-2/grill-triage.r2.a1.json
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
