import { describe, expect, it } from "vitest";
import type { PolicyDocument } from "../src/policy/types.js";

// policy-codex-mcp (N6.5, CORE-585), AC-1. policySettingsPaths() is loaded inside the test body: the AC test is written
// before the build adds `.codex/config.toml` to the paths policy mode reads, the test-first convention.

const SETTINGS = ".claude/settings.json";
const CODEX = [".codex/config.toml", "pkg/a/.codex/config.toml"];
const LOOKALIKES = ["codex/config.toml", ".codex/config.toml.bak", "x.codex/config.toml"];
const TRACKED = [SETTINGS, ...CODEX, ...LOOKALIKES];

describe("policy mode reads a tracked .codex/config.toml when the policy lists MCP servers", () => {
  it("AC-1: with an MCP list the paths hold the root and nested .codex/config.toml and no look-alike; with no MCP list they hold .claude/settings.json only", async () => {
    const { policySettingsPaths } = await import("../src/policy/settings/paths.js");

    const withMcp: PolicyDocument[] = [
      { version: 1, setup: { allowed_mcp_servers: ["docs"] } },
      { version: 1, setup: { forbidden_mcp_servers: ["evil"] } },
      { version: 1, setup: { allowed_mcp_servers: ["docs"], forbidden_mcp_servers: ["evil"] } },
    ];
    for (const document of withMcp) {
      const paths = policySettingsPaths(TRACKED, document);
      for (const path of CODEX) expect(paths, `${JSON.stringify(document)} reads ${path}`).toContain(path);
      for (const path of LOOKALIKES) {
        expect(paths, `${JSON.stringify(document)} does not read ${path}`).not.toContain(path);
      }
    }

    const withoutMcp: PolicyDocument[] = [
      { version: 1 },
      { version: 1, setup: {} },
      { version: 1, setup: { allowed_mcp_servers: [], forbidden_mcp_servers: [], forbidden_permissions: ["Bash"] } },
    ];
    for (const document of withoutMcp) {
      expect(policySettingsPaths(TRACKED, document), JSON.stringify(document)).toEqual([SETTINGS]);
    }
  });
});
