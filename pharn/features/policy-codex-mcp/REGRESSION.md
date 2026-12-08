# REGRESSION — policy-codex-mcp

base: `3019cf9fd40543cfbac78cac541373faab0df081` — chosen by: named with --base

**verdict: NO REGRESSIONS** — no deterministically-detectable breakage outside the feature.

BASE evidence: taken from this run's ENTRY gates — the run marker, the entry offer, the pre-run snapshot, the entry stamp (sha256 `b2945d6c6c72310d3eb1c87efa28ceef17888587386b077cd698fdf0e416eea7`) and its logs agree with this invocation's BASE slots at `3019cf9fd40543cfbac78cac541373faab0df081`, so this invocation created no base worktree, ran no install and spawned no base gate (retained evidence not reused: `no-record`). The base stamp marks every slot `reused` from the entry run (`test`, `build`). That they equal what a fresh BASE worktree would give is NOT claimed: the entry gates ran in this tree's real start environment.

install: none run by this invocation (the BASE evidence came from this run's entry gates).

HEAD install: NOT CHECKED (`several-lockfile-families`) — the gates ran over the working tree's install as it was, so a red gate may come from the install rather than from the change.

## Scope

inside (70):

```text
CHANGELOG.md
SECURITY.md
docs/LIMITS.md
docs/THREAT-MODEL.md
docs/policy.md
packages/action/dist/index.js
packages/core/src/dependencies/toml.ts
packages/core/src/policy/rules/p09.ts
packages/core/src/policy/settings/model.ts
packages/core/src/policy/settings/paths.ts
packages/core/src/policy/settings/types.ts
fixtures/policy-settings/codex/complies-allowed-server/codex-config.toml.txt
fixtures/policy-settings/codex/complies-allowed-server/files.json
fixtures/policy-settings/codex/complies-allowed-server/policy.json
fixtures/policy-settings/codex/complies-lookalike-paths/codex-config.toml.txt
fixtures/policy-settings/codex/complies-lookalike-paths/files.json
fixtures/policy-settings/codex/complies-lookalike-paths/policy.json
fixtures/policy-settings/codex/complies-no-mcp-servers/codex-config.toml.txt
fixtures/policy-settings/codex/complies-no-mcp-servers/files.json
fixtures/policy-settings/codex/complies-no-mcp-servers/policy.json
fixtures/policy-settings/codex/unreadable-array-table/codex-config.toml.txt
fixtures/policy-settings/codex/unreadable-array-table/edits.json
fixtures/policy-settings/codex/unreadable-array-table/files.json
fixtures/policy-settings/codex/unreadable-array-table/policy.json
fixtures/policy-settings/codex/unreadable-multiline-header/codex-config.toml.txt
fixtures/policy-settings/codex/unreadable-multiline-header/edits.json
fixtures/policy-settings/codex/unreadable-multiline-header/files.json
fixtures/policy-settings/codex/unreadable-multiline-header/policy.json
fixtures/policy-settings/codex/violates-disabled-server/codex-config.toml.txt
fixtures/policy-settings/codex/violates-disabled-server/files.json
fixtures/policy-settings/codex/violates-disabled-server/policy.json
fixtures/policy-settings/codex/violates-forbidden-header/codex-config.toml.txt
fixtures/policy-settings/codex/violates-forbidden-header/edits.json
fixtures/policy-settings/codex/violates-forbidden-header/files.json
fixtures/policy-settings/codex/violates-forbidden-header/policy.json
fixtures/policy-settings/codex/violates-key-forms/codex-config.toml.txt
fixtures/policy-settings/codex/violates-key-forms/files.json
fixtures/policy-settings/codex/violates-key-forms/nested-codex-config.toml.txt
fixtures/policy-settings/codex/violates-key-forms/policy.json
fixtures/policy-settings/codex/violates-unlisted-server/codex-config.toml.txt
fixtures/policy-settings/codex/violates-unlisted-server/files.json
fixtures/policy-settings/codex/violates-unlisted-server/policy.json
packages/cli/test/ac-codexmcp-cli.test.ts
packages/core/src/policy/settings/codexMcp.ts
packages/core/test/ac-codexmcp-claude-rules.test.ts
packages/core/test/ac-codexmcp-docs.test.ts
packages/core/test/ac-codexmcp-drops.test.ts
packages/core/test/ac-codexmcp-growth.test.ts
packages/core/test/ac-codexmcp-paths.test.ts
packages/core/test/ac-codexmcp-rules.test.ts
packages/core/test/ac-codexmcp-unreadable.test.ts
packages/core/test/policy-codex-mcp-cases.test.ts
packages/core/test/policy-codex-mcp-reader.test.ts
packages/core/test/toml-literal-strings.test.ts
pharn/features/policy-codex-mcp/AC-TESTS.lock.json
pharn/features/policy-codex-mcp/AC-TESTS.md
pharn/features/policy-codex-mcp/BUILD.md
pharn/features/policy-codex-mcp/GRILL.md
pharn/features/policy-codex-mcp/GRILL.r1.md
pharn/features/policy-codex-mcp/GRILL.r2.md
pharn/features/policy-codex-mcp/PLAN.md
pharn/features/policy-codex-mcp/PLAN.r1.md
pharn/features/policy-codex-mcp/PLAN.r2.md
pharn/features/policy-codex-mcp/SPEC.md
pharn/features/policy-codex-mcp/grill-findings.json
pharn/features/policy-codex-mcp/grill-findings.r1.json
pharn/features/policy-codex-mcp/grill-findings.r2.json
pharn/features/policy-codex-mcp/grill-triage.json
pharn/features/policy-codex-mcp/grill-triage.r1.json
pharn/features/policy-codex-mcp/grill-triage.r2.json
```

declared (54):

```text
packages/core/src/policy/settings/paths.ts
packages/core/src/policy/settings/codexMcp.ts
packages/core/src/policy/settings/types.ts
packages/core/src/policy/settings/model.ts
packages/core/src/policy/rules/p09.ts
packages/core/src/dependencies/toml.ts
packages/core/test/policy-codex-mcp-reader.test.ts
packages/core/test/toml-literal-strings.test.ts
packages/core/test/policy-codex-mcp-cases.test.ts
fixtures/policy-settings/codex/violates-forbidden-header/codex-config.toml.txt
fixtures/policy-settings/codex/violates-forbidden-header/files.json
fixtures/policy-settings/codex/violates-forbidden-header/policy.json
fixtures/policy-settings/codex/violates-forbidden-header/edits.json
fixtures/policy-settings/codex/violates-unlisted-server/codex-config.toml.txt
fixtures/policy-settings/codex/violates-unlisted-server/files.json
fixtures/policy-settings/codex/violates-unlisted-server/policy.json
fixtures/policy-settings/codex/violates-key-forms/codex-config.toml.txt
fixtures/policy-settings/codex/violates-key-forms/nested-codex-config.toml.txt
fixtures/policy-settings/codex/violates-key-forms/files.json
fixtures/policy-settings/codex/violates-key-forms/policy.json
fixtures/policy-settings/codex/violates-disabled-server/codex-config.toml.txt
fixtures/policy-settings/codex/violates-disabled-server/files.json
fixtures/policy-settings/codex/violates-disabled-server/policy.json
fixtures/policy-settings/codex/complies-allowed-server/codex-config.toml.txt
fixtures/policy-settings/codex/complies-allowed-server/files.json
fixtures/policy-settings/codex/complies-allowed-server/policy.json
fixtures/policy-settings/codex/complies-no-mcp-servers/codex-config.toml.txt
fixtures/policy-settings/codex/complies-no-mcp-servers/files.json
fixtures/policy-settings/codex/complies-no-mcp-servers/policy.json
fixtures/policy-settings/codex/complies-lookalike-paths/codex-config.toml.txt
fixtures/policy-settings/codex/complies-lookalike-paths/files.json
fixtures/policy-settings/codex/complies-lookalike-paths/policy.json
fixtures/policy-settings/codex/unreadable-array-table/codex-config.toml.txt
fixtures/policy-settings/codex/unreadable-array-table/files.json
fixtures/policy-settings/codex/unreadable-array-table/policy.json
fixtures/policy-settings/codex/unreadable-array-table/edits.json
fixtures/policy-settings/codex/unreadable-multiline-header/codex-config.toml.txt
fixtures/policy-settings/codex/unreadable-multiline-header/files.json
fixtures/policy-settings/codex/unreadable-multiline-header/policy.json
fixtures/policy-settings/codex/unreadable-multiline-header/edits.json
docs/policy.md
docs/LIMITS.md
docs/THREAT-MODEL.md
SECURITY.md
CHANGELOG.md
packages/action/dist/index.js
packages/core/test/ac-codexmcp-paths.test.ts
packages/core/test/ac-codexmcp-rules.test.ts
packages/core/test/ac-codexmcp-unreadable.test.ts
packages/core/test/ac-codexmcp-drops.test.ts
packages/core/test/ac-codexmcp-claude-rules.test.ts
packages/cli/test/ac-codexmcp-cli.test.ts
packages/core/test/ac-codexmcp-growth.test.ts
packages/core/test/ac-codexmcp-docs.test.ts
```

escape-exempt (16) — this feature's own pipeline artifacts or a hook-protected trusted doc, never a build escape:

```text
pharn/features/policy-codex-mcp/AC-TESTS.lock.json
pharn/features/policy-codex-mcp/AC-TESTS.md
pharn/features/policy-codex-mcp/BUILD.md
pharn/features/policy-codex-mcp/GRILL.md
pharn/features/policy-codex-mcp/GRILL.r1.md
pharn/features/policy-codex-mcp/GRILL.r2.md
pharn/features/policy-codex-mcp/PLAN.md
pharn/features/policy-codex-mcp/PLAN.r1.md
pharn/features/policy-codex-mcp/PLAN.r2.md
pharn/features/policy-codex-mcp/SPEC.md
pharn/features/policy-codex-mcp/grill-findings.json
pharn/features/policy-codex-mcp/grill-findings.r1.json
pharn/features/policy-codex-mcp/grill-findings.r2.json
pharn/features/policy-codex-mcp/grill-triage.json
pharn/features/policy-codex-mcp/grill-triage.r1.json
pharn/features/policy-codex-mcp/grill-triage.r2.json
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
