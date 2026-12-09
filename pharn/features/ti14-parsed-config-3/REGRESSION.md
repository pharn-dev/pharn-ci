# REGRESSION — ti14-parsed-config-3

base: `2f10c0b2d457997be70cf84e20d5d5c2380a70df` — chosen by: named with --base

**verdict: INCONCLUSIVE** — the comparison could not be completed; see the quoted reason below.

BASE evidence: produced by this invocation (not reused: `no-record`; entry evidence not used: `gate-missing`); not recorded for reuse (`verdict-inconclusive`).

install (UNMEASURED — no run of this stage has exercised this command) (declared in `pharn.config.json#regress.install`):

```text
pnpm install --frozen-lockfile
```

HEAD install: NOT CHECKED (`several-lockfile-families`) — the gates ran over the working tree's install as it was, so a red gate may come from the install rather than from the change.

## Scope

inside (52):

```text
CHANGELOG.md
docs/LIMITS.md
docs/THREAT-MODEL.md
docs/config.md
packages/action/dist/index.js
packages/action/src/run.ts
packages/cli/src/main.ts
packages/cli/test/ac-config-at-merge-base-table.test.ts
packages/cli/test/config-git-fake.ts
packages/core/src/check.ts
packages/core/src/signals/ti14.ts
packages/node-io/src/configFile.ts
fixtures/ti14-committed-copies/README.txt
fixtures/ti14-committed-copies/base.yml
fixtures/ti14-committed-copies/decimals-base.yml
fixtures/ti14-committed-copies/decimals-head.yml
fixtures/ti14-committed-copies/decimals.diff
fixtures/ti14-committed-copies/emptied.yml
fixtures/ti14-committed-copies/lowered.diff
fixtures/ti14-committed-copies/lowered.yml
fixtures/ti14-committed-copies/mixed-base.yml
fixtures/ti14-committed-copies/mixed-head.yml
fixtures/ti14-committed-copies/mixed.diff
fixtures/ti14-committed-copies/removed.yml
fixtures/ti14-committed-copies/renamed-lowered.diff
fixtures/ti14-committed-copies/unparseable.yml
packages/cli/test/ac-ti14-copies-exclusion.test.ts
packages/cli/test/ac-ti14-copies-threshold.test.ts
packages/cli/test/ac-ti14-copies-worktree.test.ts
packages/cli/test/ti14-committed-changes.test.ts
packages/cli/test/ti14-committed-constraints.test.ts
packages/cli/test/ti14-committed-fallback.test.ts
packages/core/test/ac-ti14-copies-docs.test.ts
packages/core/test/ti14-committed-copies.test.ts
packages/node-io/test/config-committed-copies.test.ts
packages/node-io/test/config-file-at-head.test.ts
pharn/features/ti14-parsed-config-3/AC-TESTS.lock.json
pharn/features/ti14-parsed-config-3/AC-TESTS.md
pharn/features/ti14-parsed-config-3/BUILD.md
pharn/features/ti14-parsed-config-3/GRILL.md
pharn/features/ti14-parsed-config-3/GRILL.r1.md
pharn/features/ti14-parsed-config-3/GRILL.r2.md
pharn/features/ti14-parsed-config-3/PLAN.md
pharn/features/ti14-parsed-config-3/PLAN.r1.md
pharn/features/ti14-parsed-config-3/PLAN.r2.md
pharn/features/ti14-parsed-config-3/SPEC.md
pharn/features/ti14-parsed-config-3/grill-findings.json
pharn/features/ti14-parsed-config-3/grill-findings.r1.json
pharn/features/ti14-parsed-config-3/grill-findings.r2.json
pharn/features/ti14-parsed-config-3/grill-triage.json
pharn/features/ti14-parsed-config-3/grill-triage.r1.json
pharn/features/ti14-parsed-config-3/grill-triage.r2.json
```

declared (36):

```text
packages/core/src/signals/ti14.ts
packages/core/src/check.ts
packages/node-io/src/configFile.ts
packages/cli/src/main.ts
packages/action/src/run.ts
packages/action/dist/index.js
packages/node-io/test/config-file-at-head.test.ts
packages/node-io/test/config-committed-copies.test.ts
packages/core/test/ti14-committed-copies.test.ts
packages/cli/test/ti14-committed-constraints.test.ts
packages/cli/test/ti14-committed-changes.test.ts
packages/cli/test/ti14-committed-fallback.test.ts
packages/cli/test/config-git-fake.ts
packages/cli/test/ac-config-at-merge-base-table.test.ts
fixtures/ti14-committed-copies/README.txt
fixtures/ti14-committed-copies/base.yml
fixtures/ti14-committed-copies/lowered.yml
fixtures/ti14-committed-copies/removed.yml
fixtures/ti14-committed-copies/emptied.yml
fixtures/ti14-committed-copies/unparseable.yml
fixtures/ti14-committed-copies/lowered.diff
fixtures/ti14-committed-copies/renamed-lowered.diff
fixtures/ti14-committed-copies/decimals-base.yml
fixtures/ti14-committed-copies/decimals-head.yml
fixtures/ti14-committed-copies/decimals.diff
fixtures/ti14-committed-copies/mixed-base.yml
fixtures/ti14-committed-copies/mixed-head.yml
fixtures/ti14-committed-copies/mixed.diff
docs/LIMITS.md
docs/THREAT-MODEL.md
docs/config.md
CHANGELOG.md
packages/cli/test/ac-ti14-copies-threshold.test.ts
packages/cli/test/ac-ti14-copies-exclusion.test.ts
packages/cli/test/ac-ti14-copies-worktree.test.ts
packages/core/test/ac-ti14-copies-docs.test.ts
```

escape-exempt (16) — this feature's own pipeline artifacts or a hook-protected trusted doc, never a build escape:

```text
pharn/features/ti14-parsed-config-3/AC-TESTS.lock.json
pharn/features/ti14-parsed-config-3/AC-TESTS.md
pharn/features/ti14-parsed-config-3/BUILD.md
pharn/features/ti14-parsed-config-3/GRILL.md
pharn/features/ti14-parsed-config-3/GRILL.r1.md
pharn/features/ti14-parsed-config-3/GRILL.r2.md
pharn/features/ti14-parsed-config-3/PLAN.md
pharn/features/ti14-parsed-config-3/PLAN.r1.md
pharn/features/ti14-parsed-config-3/PLAN.r2.md
pharn/features/ti14-parsed-config-3/SPEC.md
pharn/features/ti14-parsed-config-3/grill-findings.json
pharn/features/ti14-parsed-config-3/grill-findings.r1.json
pharn/features/ti14-parsed-config-3/grill-findings.r2.json
pharn/features/ti14-parsed-config-3/grill-triage.json
pharn/features/ti14-parsed-config-3/grill-triage.r1.json
pharn/features/ti14-parsed-config-3/grill-triage.r2.json
```

pre-run snapshot: applied — no undeclared path was already changed when this run began.

## Gates

gate: base exit 0 -> head exit 0 — ok — id (quoted, untrusted): build
gate: base exit 0 -> head exit 1 — REGRESSION — id (quoted, untrusted): test

style gates were SKIPPED (config-touch rule: no shared style config changed in scope).

## Pre-existing and regressions

pre_existing (0): (none)
regressions (1): test

## Why inconclusive

reason, quoted as DATA:

```text
the head record of "test" holds 3 test(s) in a compared file whose identity or status is ambiguous (first: duplicate-test-id) — a per-test comparison needs every compared test given plainly
```

_/pharn-regress catches exactly what the project's own deterministic suite catches, nothing more — but deterministically. This is not a claim that nothing broke._
