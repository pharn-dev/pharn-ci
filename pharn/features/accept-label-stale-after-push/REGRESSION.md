# REGRESSION — accept-label-stale-after-push

base: `3019cf9fd40543cfbac78cac541373faab0df081` — chosen by: named with --base

**verdict: NO REGRESSIONS** — no deterministically-detectable breakage outside the feature.

BASE evidence: taken from this run's ENTRY gates — the run marker, the entry offer, the pre-run snapshot, the entry stamp (sha256 `af237787045da4f22cb18142ff91473981950632586653c05998245d721e7d6b`) and its logs agree with this invocation's BASE slots at `3019cf9fd40543cfbac78cac541373faab0df081`, so this invocation created no base worktree, ran no install and spawned no base gate (retained evidence not reused: `no-record`). The base stamp marks every slot `reused` from the entry run (`test`, `build`). That they equal what a fresh BASE worktree would give is NOT claimed: the entry gates ran in this tree's real start environment.

install: none run by this invocation (the BASE evidence came from this run's entry gates).

HEAD install: NOT CHECKED (`several-lockfile-families`) — the gates ran over the working tree's install as it was, so a red gate may come from the install rather than from the change.

## Scope

inside (49):

```text
CHANGELOG.md
SECURITY.md
docs/LIMITS.md
docs/THREAT-MODEL.md
docs/action.md
docs/output.md
docs/safety.md
packages/action/dist/index.js
packages/action/src/accept-label.ts
packages/action/src/api.ts
packages/action/src/run.ts
packages/core/src/acceptLabel.ts
packages/core/src/dependencies/registry.ts
fixtures/accept-label/events-force-pushed-after.json
fixtures/accept-label/events-force-pushed-before.json
fixtures/accept-label/events-reviewer-noon.json
packages/action/test/ac-accept-stale-custom-label.test.ts
packages/action/test/ac-accept-stale-fail-closed.test.ts
packages/action/test/ac-accept-stale-labeled-pr-number.test.ts
packages/action/test/ac-accept-stale-no-finding.test.ts
packages/action/test/ac-accept-stale-remove-api.test.ts
packages/action/test/ac-accept-stale-remove-fails.test.ts
packages/action/test/ac-accept-stale-sync-run.test.ts
packages/core/src/isoInstant.ts
packages/core/test/ac-accept-stale-docs.test.ts
packages/core/test/ac-accept-stale-force-push.test.ts
packages/core/test/ac-accept-stale-message.test.ts
packages/core/test/ac-accept-stale-push.test.ts
packages/core/test/ac-accept-stale-security-docs.test.ts
packages/core/test/ac-accept-stale-unreadable.test.ts
packages/core/test/accept-label-stale.test.ts
packages/core/test/iso-instant.test.ts
pharn/features/accept-label-stale-after-push/AC-TESTS.lock.json
pharn/features/accept-label-stale-after-push/AC-TESTS.md
pharn/features/accept-label-stale-after-push/BUILD.md
pharn/features/accept-label-stale-after-push/GRILL.md
pharn/features/accept-label-stale-after-push/GRILL.r1.md
pharn/features/accept-label-stale-after-push/GRILL.r2.md
pharn/features/accept-label-stale-after-push/PLAN.md
pharn/features/accept-label-stale-after-push/PLAN.r1.md
pharn/features/accept-label-stale-after-push/PLAN.r2.md
pharn/features/accept-label-stale-after-push/SPEC.md
pharn/features/accept-label-stale-after-push/SUPERVISOR.json
pharn/features/accept-label-stale-after-push/grill-findings.json
pharn/features/accept-label-stale-after-push/grill-findings.r1.json
pharn/features/accept-label-stale-after-push/grill-findings.r2.json
pharn/features/accept-label-stale-after-push/grill-triage.json
pharn/features/accept-label-stale-after-push/grill-triage.r1.json
pharn/features/accept-label-stale-after-push/grill-triage.r2.json
```

declared (32):

```text
packages/core/src/isoInstant.ts
packages/core/src/dependencies/registry.ts
packages/core/src/acceptLabel.ts
packages/action/src/run.ts
packages/action/src/api.ts
packages/action/src/accept-label.ts
packages/action/dist/index.js
fixtures/accept-label/events-reviewer-noon.json
fixtures/accept-label/events-force-pushed-after.json
fixtures/accept-label/events-force-pushed-before.json
packages/core/test/accept-label-stale.test.ts
packages/core/test/iso-instant.test.ts
docs/LIMITS.md
docs/action.md
docs/output.md
docs/safety.md
docs/THREAT-MODEL.md
SECURITY.md
CHANGELOG.md
packages/core/test/ac-accept-stale-push.test.ts
packages/core/test/ac-accept-stale-force-push.test.ts
packages/core/test/ac-accept-stale-unreadable.test.ts
packages/core/test/ac-accept-stale-message.test.ts
packages/action/test/ac-accept-stale-sync-run.test.ts
packages/action/test/ac-accept-stale-custom-label.test.ts
packages/action/test/ac-accept-stale-remove-api.test.ts
packages/action/test/ac-accept-stale-labeled-pr-number.test.ts
packages/action/test/ac-accept-stale-fail-closed.test.ts
packages/action/test/ac-accept-stale-remove-fails.test.ts
packages/action/test/ac-accept-stale-no-finding.test.ts
packages/core/test/ac-accept-stale-docs.test.ts
packages/core/test/ac-accept-stale-security-docs.test.ts
```

escape-exempt (17) — this feature's own pipeline artifacts or a hook-protected trusted doc, never a build escape:

```text
pharn/features/accept-label-stale-after-push/AC-TESTS.lock.json
pharn/features/accept-label-stale-after-push/AC-TESTS.md
pharn/features/accept-label-stale-after-push/BUILD.md
pharn/features/accept-label-stale-after-push/GRILL.md
pharn/features/accept-label-stale-after-push/GRILL.r1.md
pharn/features/accept-label-stale-after-push/GRILL.r2.md
pharn/features/accept-label-stale-after-push/PLAN.md
pharn/features/accept-label-stale-after-push/PLAN.r1.md
pharn/features/accept-label-stale-after-push/PLAN.r2.md
pharn/features/accept-label-stale-after-push/SPEC.md
pharn/features/accept-label-stale-after-push/SUPERVISOR.json
pharn/features/accept-label-stale-after-push/grill-findings.json
pharn/features/accept-label-stale-after-push/grill-findings.r1.json
pharn/features/accept-label-stale-after-push/grill-findings.r2.json
pharn/features/accept-label-stale-after-push/grill-triage.json
pharn/features/accept-label-stale-after-push/grill-triage.r1.json
pharn/features/accept-label-stale-after-push/grill-triage.r2.json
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
