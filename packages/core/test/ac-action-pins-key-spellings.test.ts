// CORE-425: the `Action pins` script (scripts/check-action-pins.mjs) must fail on a `uses` key it cannot read as
// written: a double-quoted key with an escape (YAML decodes `"\x75ses"` to `uses`) and the explicit-key marker `?`
// (`? uses` with `: value` on the next line), also after `- `. A plain pinned `uses` still passes, and so does this
// repository's own workflow and action files.
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, describe, expect, it } from "vitest";

const REPO = fileURLToPath(new URL("../../../", import.meta.url));
const SCRIPT = join(REPO, "scripts", "check-action-pins.mjs");
const SHA = "3d3c42e5aac5ba805825da76410c181273ba90b1";
const ESCAPED = "quoted key with an escape (\\): write the key plainly, as in uses:";
const EXPLICIT = "explicit key (?): write the key plainly, as in uses:";
const OK = "ok   every workflow action is pinned to a commit SHA";

const temps: string[] = [];
afterEach(() => {
  for (const dir of temps.splice(0)) rmSync(dir, { recursive: true, force: true });
});

/** Runs the pins script in `cwd`. */
function run(cwd: string): { status: number | null; stdout: string; stderr: string } {
  const result = spawnSync(process.execPath, [SCRIPT], { cwd, encoding: "utf8" });
  return { status: result.status, stdout: result.stdout, stderr: result.stderr };
}

/** Runs the pins script in a temp dir that holds `.github/workflows/x.yml` with `workflow` as its text. */
function runPins(workflow: string): { status: number | null; stdout: string; stderr: string } {
  const dir = mkdtempSync(join(tmpdir(), "pharn-pins-"));
  temps.push(dir);
  mkdirSync(join(dir, ".github", "workflows"), { recursive: true });
  writeFileSync(join(dir, ".github", "workflows", "x.yml"), workflow);
  return run(dir);
}

const steps = (...lines: string[]) => `jobs:\n  a:\n    steps:\n${lines.map((line) => `      ${line}\n`).join("")}`;
const X = join(".github", "workflows", "x.yml");

describe("CORE-425: Action pins fails on an escaped or explicit uses key", () => {
  it("AC-1: names the line of a double-quoted key with an escape, after `- `, in a flow mapping or alone", () => {
    const dash = runPins(steps(`- "\\x75ses": actions/checkout@${SHA}`));
    expect(dash.status).toBe(1);
    expect(dash.stderr).toContain(`${X}:4  ${ESCAPED}`);

    const flow = runPins(steps(`- { name: x, "\\u0075ses": actions/checkout@${SHA} }`));
    expect(flow.status).toBe(1);
    expect(flow.stderr).toContain(`${X}:4  ${ESCAPED}`);

    const plain = runPins(steps("- name: x", `  "u\\x73es" : actions/checkout@${SHA}`));
    expect(plain.status).toBe(1);
    expect(plain.stderr).toContain(`${X}:5  ${ESCAPED}`);
  });

  it("AC-2: names the line of the explicit-key marker, after `- `, indented in a mapping or alone on its line", () => {
    const dash = runPins(steps("- ? uses", `  : actions/checkout@${SHA}`));
    expect(dash.status).toBe(1);
    expect(dash.stderr).toContain(`${X}:4  ${EXPLICIT}`);

    const nested = runPins(steps("- name: x", "  ? uses", `  : actions/checkout@${SHA}`));
    expect(nested.status).toBe(1);
    expect(nested.stderr).toContain(`${X}:5  ${EXPLICIT}`);

    const bare = runPins(steps("- name: x", "  ?", "    uses", `  : actions/checkout@${SHA}`));
    expect(bare.status).toBe(1);
    expect(bare.stderr).toContain(`${X}:5  ${EXPLICIT}`);
  });

  it("AC-3: passes a plain pinned uses next to a quoted value with an escape, a `?` in a value and block-scalar text", () => {
    const pass = runPins(
      steps(
        `- uses: actions/checkout@${SHA} # v4`,
        '  name: "say \\"hi\\""',
        "  if: github.event_name == 'push' # why?",
        "- run: |",
        "    ? not a key",
        '    "\\x75ses": text',
      ),
    );
    expect(pass.stderr).toBe("");
    expect(pass.status).toBe(0);
    expect(pass.stdout).toContain(OK);
  });

  it("AC-4: still passes on this repository's own workflow and action files", () => {
    const repo = run(REPO);
    expect(repo.stderr).toBe("");
    expect(repo.status).toBe(0);
    expect(repo.stdout).toContain(OK);
  });

  it("AC-5: names the line of a plain, escaped or explicit uses key that opens a flow sequence", () => {
    const plain = runPins("jobs:\n  a:\n    steps: [uses: actions/checkout@v4]\n");
    expect(plain.status).toBe(1);
    expect(plain.stderr).toContain(`${X}:3  actions/checkout@v4`);

    const escaped = runPins(`jobs:\n  a:\n    steps: ["\\x75ses": actions/checkout@${SHA}]\n`);
    expect(escaped.status).toBe(1);
    expect(escaped.stderr).toContain(`${X}:3  ${ESCAPED}`);

    const explicit = runPins(`jobs:\n  a:\n    steps: [? uses : actions/checkout@${SHA}]\n`);
    expect(explicit.status).toBe(1);
    expect(explicit.stderr).toContain(`${X}:3  ${EXPLICIT}`);
  });

  it("AC-6: still names an escaped key after a long run of escapes", () => {
    const run = runPins(steps(`- "${"\\x75".repeat(20000)}ses": actions/checkout@${SHA}`));
    expect(run.status).toBe(1);
    expect(run.stderr).toContain(`${X}:4  ${ESCAPED}`);
  });

  it("AC-7: passes a pinned uses that closes a flow sequence, and still names a tag or a ref cut at `]`", () => {
    const pinned = runPins(`jobs:\n  a:\n    steps: [uses: actions/checkout@${SHA}]\n`);
    expect(pinned.stderr).toBe("");
    expect(pinned.status).toBe(0);
    expect(pinned.stdout).toContain(OK);

    const tag = runPins("jobs:\n  a:\n    steps: [uses: actions/checkout@v4]\n");
    expect(tag.status).toBe(1);
    expect(tag.stderr).toContain(`${X}:3  actions/checkout@v4`);

    const cut = runPins(`jobs:\n  a:\n    steps: [uses: actions/checkout]@${SHA}\n`);
    expect(cut.status).toBe(1);
    expect(cut.stderr).toContain(`${X}:3  actions/checkout`);
  });
});
