# REGRESSION — config-base-unreadable

base: `abe0f8109b61498c7bc151a6b4c322ea0af1246c` — chosen by: named with --base

**verdict: NO REGRESSIONS** — no deterministically-detectable breakage outside the feature.

BASE evidence: produced by this invocation (not reused: `no-record`; entry evidence not used: `shape-mismatch`); recorded for reuse by a later /pharn-regress of this run.

install (UNMEASURED — no run of this stage has exercised this command) (declared in `pharn.config.json#regress.install`):

```text
pnpm install --frozen-lockfile
```

HEAD install: NOT CHECKED (`several-lockfile-families`) — the gates ran over the working tree's install as it was, so a red gate may come from the install rather than from the change.

## Scope

inside (30):

```text
CHANGELOG.md
SECURITY.md
docs/LIMITS.md
docs/THREAT-MODEL.md
docs/action.md
docs/config.md
docs/output.md
docs/quick-start.md
packages/action/dist/index.js
packages/cli/test/ac-config-at-merge-base-table.test.ts
packages/core/src/check.ts
packages/core/src/fix/table.ts
packages/core/src/report.ts
packages/core/test/ac-fix-hints-mapping.test.ts
packages/action/test/ac-config-base-unreadable-shallow.test.ts
packages/cli/test/ac-config-base-unreadable-symlink.test.ts
packages/core/test/ac-config-base-unreadable-check.test.ts
packages/core/test/ac-config-base-unreadable-docs.test.ts
pharn/features/config-base-unreadable/AC-TESTS.lock.json
pharn/features/config-base-unreadable/AC-TESTS.md
pharn/features/config-base-unreadable/BUILD.md
pharn/features/config-base-unreadable/GRILL.md
pharn/features/config-base-unreadable/GRILL.r1.md
pharn/features/config-base-unreadable/PLAN.md
pharn/features/config-base-unreadable/PLAN.r1.md
pharn/features/config-base-unreadable/SPEC.md
pharn/features/config-base-unreadable/grill-findings.json
pharn/features/config-base-unreadable/grill-findings.r1.json
pharn/features/config-base-unreadable/grill-triage.json
pharn/features/config-base-unreadable/grill-triage.r1.json
```

declared (18):

```text
packages/core/src/report.ts
packages/core/src/check.ts
packages/core/src/fix/table.ts
packages/core/test/ac-fix-hints-mapping.test.ts
packages/cli/test/ac-config-at-merge-base-table.test.ts
docs/output.md
docs/config.md
docs/action.md
docs/quick-start.md
SECURITY.md
docs/LIMITS.md
docs/THREAT-MODEL.md
CHANGELOG.md
packages/action/dist/index.js
packages/core/test/ac-config-base-unreadable-check.test.ts
packages/core/test/ac-config-base-unreadable-docs.test.ts
packages/action/test/ac-config-base-unreadable-shallow.test.ts
packages/cli/test/ac-config-base-unreadable-symlink.test.ts
```

escape-exempt (12) — this feature's own pipeline artifacts or a hook-protected trusted doc, never a build escape:

```text
pharn/features/config-base-unreadable/AC-TESTS.lock.json
pharn/features/config-base-unreadable/AC-TESTS.md
pharn/features/config-base-unreadable/BUILD.md
pharn/features/config-base-unreadable/GRILL.md
pharn/features/config-base-unreadable/GRILL.r1.md
pharn/features/config-base-unreadable/PLAN.md
pharn/features/config-base-unreadable/PLAN.r1.md
pharn/features/config-base-unreadable/SPEC.md
pharn/features/config-base-unreadable/grill-findings.json
pharn/features/config-base-unreadable/grill-findings.r1.json
pharn/features/config-base-unreadable/grill-triage.json
pharn/features/config-base-unreadable/grill-triage.r1.json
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
