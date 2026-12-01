import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

// ti11-total-path-filter, AC-22. docs/LIMITS.md is read inside the test body.

const ROOT = fileURLToPath(new URL("../../../", import.meta.url));

describe("docs/LIMITS.md section 8 names every capped read", () => {
  it("AC-22: the intro of 8. Size limits no longer says only the test files are capped, and names the workflows and the manifests", () => {
    const lines = readFileSync(`${ROOT}docs/LIMITS.md`, "utf8").split("\n");
    const heading = lines.indexOf("## 8. Size limits");
    expect(heading, "the section 8 heading").toBeGreaterThan(-1);
    const rest = lines.slice(heading + 1);
    const firstBullet = rest.findIndex((l) => l.startsWith("- "));
    expect(firstBullet, "the section's first bullet").toBeGreaterThan(-1);
    const intro = rest
      .slice(0, firstBullet)
      .map((l) => l.trim())
      .join(" ");
    expect(intro, "section 8 intro").not.toContain("Only the text of");
    expect(intro, "section 8 intro").toContain("workflow");
    expect(intro, "section 8 intro").toContain("manifest");
  });
});
