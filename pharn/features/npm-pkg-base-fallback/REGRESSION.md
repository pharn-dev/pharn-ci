# REGRESSION — npm-pkg-base-fallback

base: `053e136f3c1a3dfd955b8b13a6f6da5df2aa5f03` — chosen by: named with --base

**verdict: NO REGRESSIONS** — no deterministically-detectable breakage outside the feature.

BASE evidence: taken from this run's ENTRY gates — the run marker, the entry offer, the pre-run snapshot, the entry stamp (sha256 `9e2e0a173be50717d1a3b494294a90ad6752673b46198f694e72a44241c41646`) and its logs agree with this invocation's BASE slots at `053e136f3c1a3dfd955b8b13a6f6da5df2aa5f03`, so this invocation created no base worktree, ran no install and spawned no base gate (retained evidence not reused: `no-record`). The base stamp marks every slot `reused` from the entry run (`test`, `build`). That they equal what a fresh BASE worktree would give is NOT claimed: the entry gates ran in this tree's real start environment.

install: none run by this invocation (the BASE evidence came from this run's entry gates).

HEAD install: NOT CHECKED (`several-lockfile-families`) — the gates ran over the working tree's install as it was, so a red gate may come from the install rather than from the change.

## Scope

inside (33):

```text
CHANGELOG.md
README.md
SECURITY.md
docs/LIMITS.md
docs/RELEASING.md
docs/THREAT-MODEL.md
docs/cli.md
packages/cli/src/main.ts
packages/cli/npm-README.md
packages/cli/src/defaultBase.ts
packages/cli/test/ac-base-fallback-cli.test.ts
packages/cli/test/ac-base-fallback-help.test.ts
packages/cli/test/ac-npm-base-docs.test.ts
packages/cli/test/ac-npm-package.test.ts
packages/cli/test/default-base.test.ts
packages/cli/test/npm-package-script.test.ts
pharn/features/npm-pkg-base-fallback/AC-TESTS.lock.json
pharn/features/npm-pkg-base-fallback/AC-TESTS.md
pharn/features/npm-pkg-base-fallback/BUILD.md
pharn/features/npm-pkg-base-fallback/GRILL.md
pharn/features/npm-pkg-base-fallback/GRILL.r1.md
pharn/features/npm-pkg-base-fallback/GRILL.r2.md
pharn/features/npm-pkg-base-fallback/PLAN.md
pharn/features/npm-pkg-base-fallback/PLAN.r1.md
pharn/features/npm-pkg-base-fallback/PLAN.r2.md
pharn/features/npm-pkg-base-fallback/SPEC.md
pharn/features/npm-pkg-base-fallback/grill-findings.json
pharn/features/npm-pkg-base-fallback/grill-findings.r1.json
pharn/features/npm-pkg-base-fallback/grill-findings.r2.json
pharn/features/npm-pkg-base-fallback/grill-triage.json
pharn/features/npm-pkg-base-fallback/grill-triage.r1.json
pharn/features/npm-pkg-base-fallback/grill-triage.r2.json
scripts/npm-package.mjs
```

declared (17):

```text
packages/cli/src/defaultBase.ts
packages/cli/src/main.ts
packages/cli/test/default-base.test.ts
scripts/npm-package.mjs
packages/cli/test/npm-package-script.test.ts
packages/cli/npm-README.md
docs/cli.md
docs/RELEASING.md
SECURITY.md
docs/THREAT-MODEL.md
docs/LIMITS.md
README.md
CHANGELOG.md
packages/cli/test/ac-npm-package.test.ts
packages/cli/test/ac-base-fallback-cli.test.ts
packages/cli/test/ac-base-fallback-help.test.ts
packages/cli/test/ac-npm-base-docs.test.ts
```

escape-exempt (16) — this feature's own pipeline artifacts or a hook-protected trusted doc, never a build escape:

```text
pharn/features/npm-pkg-base-fallback/AC-TESTS.lock.json
pharn/features/npm-pkg-base-fallback/AC-TESTS.md
pharn/features/npm-pkg-base-fallback/BUILD.md
pharn/features/npm-pkg-base-fallback/GRILL.md
pharn/features/npm-pkg-base-fallback/GRILL.r1.md
pharn/features/npm-pkg-base-fallback/GRILL.r2.md
pharn/features/npm-pkg-base-fallback/PLAN.md
pharn/features/npm-pkg-base-fallback/PLAN.r1.md
pharn/features/npm-pkg-base-fallback/PLAN.r2.md
pharn/features/npm-pkg-base-fallback/SPEC.md
pharn/features/npm-pkg-base-fallback/grill-findings.json
pharn/features/npm-pkg-base-fallback/grill-findings.r1.json
pharn/features/npm-pkg-base-fallback/grill-findings.r2.json
pharn/features/npm-pkg-base-fallback/grill-triage.json
pharn/features/npm-pkg-base-fallback/grill-triage.r1.json
pharn/features/npm-pkg-base-fallback/grill-triage.r2.json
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
