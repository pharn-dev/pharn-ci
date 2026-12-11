# REGRESSION — ti13-source-scan-2

base: `7bedd15bb43577d38d79fdce818f926da8110633` — chosen by: named with --base

**verdict: INCONCLUSIVE** — the comparison could not be completed; see the quoted reason below.

BASE evidence: produced by this invocation (not reused: `no-record`; entry evidence not used: `gate-missing`); not recorded for reuse (`verdict-inconclusive`).

install (UNMEASURED — no run of this stage has exercised this command) (declared in `pharn.config.json#regress.install`):

```text
pnpm install --frozen-lockfile
```

HEAD install: NOT CHECKED (`unmeasured-family`, pnpm) — the gates ran over the working tree's install as it was, so a red gate may come from the install rather than from the change.

## Scope

inside (53):

```text
CHANGELOG.md
docs/LIMITS.md
docs/THREAT-MODEL.md
packages/action/dist/index.js
packages/cli/test/ac-secrets-cli.test.ts
packages/core/src/check.ts
packages/core/src/index.ts
packages/core/src/signals/ti13.ts
packages/node-io/src/gatherSources.ts
packages/node-io/test/gather-subject-sources.test.ts
packages/node-io/test/ti12-python-sources-gather.test.ts
fixtures/ti13-copies/added-py/change.diff
fixtures/ti13-copies/added-py/head.txt
fixtures/ti13-copies/added-ts/change.diff
fixtures/ti13-copies/added-ts/head.txt
fixtures/ti13-copies/narrowed/base.txt
fixtures/ti13-copies/narrowed/change.diff
fixtures/ti13-copies/narrowed/head.txt
fixtures/ti13-copies/respelled/base.txt
fixtures/ti13-copies/respelled/change.diff
fixtures/ti13-copies/respelled/head.txt
fixtures/ti13-copies/widened/base.txt
fixtures/ti13-copies/widened/change.diff
fixtures/ti13-copies/widened/head.txt
packages/action/test/ti13-source-copies-action.test.ts
packages/cli/test/ac-ti13src-cli.test.ts
packages/cli/test/ac-ti13src-log.test.ts
packages/core/src/sourceCopies.ts
packages/core/test/ac-ti13src-added.test.ts
packages/core/test/ac-ti13src-count.test.ts
packages/core/test/ac-ti13src-docs.test.ts
packages/core/test/ac-ti13src-fallback.test.ts
packages/core/test/ac-ti13src-growth.test.ts
packages/core/test/ac-ti13src-padded.test.ts
packages/core/test/source-copies-select.test.ts
packages/core/test/ti13-copies-fixtures.test.ts
packages/node-io/test/gather-source-copies.test.ts
pharn/features/ti13-source-scan-2/AC-TESTS.lock.json
pharn/features/ti13-source-scan-2/AC-TESTS.md
pharn/features/ti13-source-scan-2/BUILD.md
pharn/features/ti13-source-scan-2/GRILL.md
pharn/features/ti13-source-scan-2/GRILL.r1.md
pharn/features/ti13-source-scan-2/GRILL.r2.md
pharn/features/ti13-source-scan-2/PLAN.md
pharn/features/ti13-source-scan-2/PLAN.r1.md
pharn/features/ti13-source-scan-2/PLAN.r2.md
pharn/features/ti13-source-scan-2/SPEC.md
pharn/features/ti13-source-scan-2/grill-findings.json
pharn/features/ti13-source-scan-2/grill-findings.r1.json
pharn/features/ti13-source-scan-2/grill-findings.r2.json
pharn/features/ti13-source-scan-2/grill-triage.json
pharn/features/ti13-source-scan-2/grill-triage.r1.json
pharn/features/ti13-source-scan-2/grill-triage.r2.json
```

declared (37):

```text
packages/core/src/sourceCopies.ts
packages/core/src/signals/ti13.ts
packages/core/src/check.ts
packages/core/src/index.ts
packages/node-io/src/gatherSources.ts
packages/node-io/test/gather-subject-sources.test.ts
packages/node-io/test/ti12-python-sources-gather.test.ts
packages/cli/test/ac-secrets-cli.test.ts
packages/core/test/source-copies-select.test.ts
packages/core/test/ti13-copies-fixtures.test.ts
packages/node-io/test/gather-source-copies.test.ts
packages/action/test/ti13-source-copies-action.test.ts
fixtures/ti13-copies/widened/change.diff
fixtures/ti13-copies/widened/base.txt
fixtures/ti13-copies/widened/head.txt
fixtures/ti13-copies/respelled/change.diff
fixtures/ti13-copies/respelled/base.txt
fixtures/ti13-copies/respelled/head.txt
fixtures/ti13-copies/narrowed/change.diff
fixtures/ti13-copies/narrowed/base.txt
fixtures/ti13-copies/narrowed/head.txt
fixtures/ti13-copies/added-py/change.diff
fixtures/ti13-copies/added-py/head.txt
fixtures/ti13-copies/added-ts/change.diff
fixtures/ti13-copies/added-ts/head.txt
docs/LIMITS.md
docs/THREAT-MODEL.md
CHANGELOG.md
packages/action/dist/index.js
packages/core/test/ac-ti13src-padded.test.ts
packages/core/test/ac-ti13src-count.test.ts
packages/core/test/ac-ti13src-added.test.ts
packages/core/test/ac-ti13src-fallback.test.ts
packages/core/test/ac-ti13src-growth.test.ts
packages/cli/test/ac-ti13src-cli.test.ts
packages/cli/test/ac-ti13src-log.test.ts
packages/core/test/ac-ti13src-docs.test.ts
```

escape-exempt (16) — this feature's own pipeline artifacts or a hook-protected trusted doc, never a build escape:

```text
pharn/features/ti13-source-scan-2/AC-TESTS.lock.json
pharn/features/ti13-source-scan-2/AC-TESTS.md
pharn/features/ti13-source-scan-2/BUILD.md
pharn/features/ti13-source-scan-2/GRILL.md
pharn/features/ti13-source-scan-2/GRILL.r1.md
pharn/features/ti13-source-scan-2/GRILL.r2.md
pharn/features/ti13-source-scan-2/PLAN.md
pharn/features/ti13-source-scan-2/PLAN.r1.md
pharn/features/ti13-source-scan-2/PLAN.r2.md
pharn/features/ti13-source-scan-2/SPEC.md
pharn/features/ti13-source-scan-2/grill-findings.json
pharn/features/ti13-source-scan-2/grill-findings.r1.json
pharn/features/ti13-source-scan-2/grill-findings.r2.json
pharn/features/ti13-source-scan-2/grill-triage.json
pharn/features/ti13-source-scan-2/grill-triage.r1.json
pharn/features/ti13-source-scan-2/grill-triage.r2.json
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
