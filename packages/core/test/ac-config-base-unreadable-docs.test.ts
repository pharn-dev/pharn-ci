import { describe, expect, it } from "vitest";

// CORE-408. The code table of docs/output.md is read inside the test body (through codeTable.ts): the build adds the
// CONFIG_BASE_UNREADABLE row after this test is written.

describe("CORE-408: docs/output.md documents CONFIG_BASE_UNREADABLE", () => {
  it("AC-8: the code table has a CONFIG_BASE_UNREADABLE row that states the level error and names fetch-depth: 0", async () => {
    const { codeRow, codeTable } = await import("./codeTable.js");
    // Control: the table the row belongs to is there, with the config message the new one sits next to.
    expect(codeTable().has("CONFIG_CHANGED_IN_DIFF"), "the table has the CONFIG_CHANGED_IN_DIFF row").toBe(true);
    const row = codeTable().get("CONFIG_BASE_UNREADABLE");
    expect(row, "docs/output.md has a CONFIG_BASE_UNREADABLE row").toBeDefined();
    const text = codeRow("CONFIG_BASE_UNREADABLE");
    expect(text).toContain("`error`");
    expect(text).toContain("fetch-depth: 0");
  });
});
