import { readFileSync } from "node:fs";
import { Ajv2020 } from "ajv/dist/2020.js";
import { describe, expect, it } from "vitest";

// CORE-420: docs/output.md says schema/report.v2.json takes fields from schema/report.v1.json by $ref, so a validator
// must load both, and shows the Ajv lines that do it. This test runs those lines as the document writes them: each
// import line is matched and bound here (Ajv2020, and each schema file read from schema/), and the rest runs unchanged
// against the committed golden report. Without the addSchema line it must fail on the v1 reference. No network.

const ROOT = new URL("../../../", import.meta.url);

const read = (path: string) => readFileSync(new URL(path, ROOT), "utf8").replace(/\r\n/g, "\n");

const START = "<!-- validate-report-snippet -->";
const END = "<!-- /validate-report-snippet -->";

/** The text between the two snippet markers of docs/output.md. */
function marked(): string {
  const doc = read("docs/output.md");
  const start = doc.indexOf(START);
  const end = doc.indexOf(END);
  expect(start, `docs/output.md holds ${START}`).toBeGreaterThanOrEqual(0);
  expect(end, `docs/output.md holds ${END} after ${START}`).toBeGreaterThan(start);
  return doc.slice(start + START.length, end);
}

/** The code of the one ```js block between the markers. */
function snippet(): string {
  const block = /^```js\n([\s\S]*?)\n```$/m.exec(marked());
  expect(block, "a ```js block between the snippet markers").not.toBeNull();
  return block?.[1] ?? "";
}

const AJV_IMPORT = /^import \{ (\w+) \} from "ajv\/dist\/2020\.js";$/;
const SCHEMA_IMPORT = /^import (\w+) from "\.\/schema\/(report\.v[12]\.json)" with \{ type: "json" \};$/;

/** Runs the snippet with its imports bound and `report` in scope, and returns its `valid`. */
function run(code: string, report: unknown): unknown {
  const names: string[] = [];
  const values: unknown[] = [];
  const body: string[] = [];
  for (const line of code.split("\n")) {
    if (!line.startsWith("import ")) {
      body.push(line);
      continue;
    }
    const ajv = AJV_IMPORT.exec(line);
    const schema = SCHEMA_IMPORT.exec(line);
    if (ajv !== null) {
      names.push(ajv[1] as string);
      values.push(Ajv2020);
    } else if (schema !== null) {
      names.push(schema[1] as string);
      values.push(JSON.parse(read(`schema/${schema[2] as string}`)));
    } else {
      throw new Error(`the snippet holds an import this test does not bind: ${line}`);
    }
  }
  const compiled = new Function(...names, "report", `${body.join("\n")}\nreturn valid;`);
  return compiled(...values, report);
}

const golden = (): Record<string, unknown> => JSON.parse(read("fixtures/golden/report.json"));

describe("CORE-420: docs/output.md shows how to validate a report against both schemas", () => {
  it("says report.v2.json references report.v1.json by $ref, so both files are loaded", () => {
    const doc = read("docs/output.md");
    const before = doc.slice(0, doc.indexOf(START));
    const section = before.slice(before.lastIndexOf("\n## "));
    expect(section).toContain("`$ref`");
    expect(section).toContain("`schema/report.v1.json`");
    expect(section).toMatch(/load both files/);
    expect(JSON.stringify(JSON.parse(read("schema/report.v2.json")))).toContain('"$ref":"report.v1.json#/');
  });

  it("the snippet validates the golden report and rejects one that breaks the schema", () => {
    const code = snippet();
    expect(run(code, golden())).toBe(true);
    expect(run(code, { ...golden(), schemaVersion: "2" })).toBe(false);
  });

  it("without its addSchema line the snippet fails on the missing report.v1.json reference", () => {
    const lines = snippet().split("\n");
    const kept = lines.filter((line) => !line.includes(".addSchema("));
    expect(lines.length - kept.length, "the snippet registers one schema with addSchema").toBe(1);
    expect(() => run(kept.join("\n"), golden())).toThrow(/can't resolve reference report\.v1\.json#\//);
  });
});
