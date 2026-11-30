import { describe, expect, it } from "vitest";
import { fakeConfigGit } from "../../cli/test/config-git-fake.js";
import { type GatherSourcesOptions, gatherSources, runRevisions } from "../src/index.js";

// CORE-603: gatherSources reads the root .gitattributes at the merge base, and only then. The git runners are in-memory
// fakes over the files at the merge base (the CORE-95 pattern); a read that should not happen is seen as a call.

const VENDOR = "gen/** linguist-vendored\n";

function setup(files: Record<string, string>, over: Partial<GatherSourcesOptions> = {}) {
  const fake = fakeConfigGit({ files }, async (args) => {
    if (args[0] === "ls-tree") return "";
    throw new Error(`unexpected git ${args.join(" ")}`);
  });
  const lines: string[] = [];
  const options: GatherSourcesOptions = {
    diff: { parsed: [] },
    revisions: runRevisions(fake, "main"),
    checkout: "head",
    repoFiles: [],
    testIntegrityMode: { input: "block" },
    dependencySettings: { input: "never" } as unknown as GatherSourcesOptions["dependencySettings"],
    policy: undefined,
    log: (line) => lines.push(line),
    warn: (line) => lines.push(`warn ${line}`),
    ...over,
  };
  return { fake, options, lines };
}

const mentionsGitattributes = (inputs: string[]) => inputs.some((input) => input.includes(".gitattributes"));

describe("gatherSources and the merge-base .gitattributes", () => {
  it("returns the text of the root .gitattributes at the merge base", async () => {
    const { fake, options } = setup({ ".gitattributes": VENDOR });
    const gathered = await gatherSources(fake, options);
    expect(gathered.baseGitattributes).toBe(VENDOR);
  });

  it("makes no git call when the tracked files hold no .gitattributes and the diff does not touch one", async () => {
    const { fake, options } = setup({ ".gitattributes": VENDOR }, { repoFiles: ["src/a.ts"] });
    const gathered = await gatherSources(fake, options);
    expect("baseGitattributes" in gathered).toBe(false);
    expect(mentionsGitattributes(fake.batchInputs)).toBe(false);
  });

  it("still reads the merge-base copy when the tracked files hold none but the change deletes it", async () => {
    const deleted = { path: ".gitattributes", oldPath: ".gitattributes", status: "deleted" as const, addedLines: [] };
    const { fake, options } = setup(
      { ".gitattributes": VENDOR },
      { repoFiles: ["src/a.ts"], diff: { parsed: [deleted] } },
    );
    const gathered = await gatherSources(fake, options);
    expect(gathered.baseGitattributes).toBe(VENDOR);
  });

  it("reads the merge-base copy when the tracked files hold a .gitattributes", async () => {
    const { fake, options } = setup({ ".gitattributes": VENDOR }, { repoFiles: [".gitattributes", "src/a.ts"] });
    const gathered = await gatherSources(fake, options);
    expect(gathered.baseGitattributes).toBe(VENDOR);
  });

  it("adds nothing and logs nothing when the file is not there", async () => {
    const { fake, options, lines } = setup({ "src/a.ts": "x" });
    const gathered = await gatherSources(fake, options);
    expect("baseGitattributes" in gathered).toBe(false);
    expect(lines.filter((line) => line.includes(".gitattributes"))).toEqual([]);
  });

  it("adds nothing and logs one line, with no file text, when the file is a symbolic link", async () => {
    const files = { ".gitattributes": { symlink: "elsewhere" } } as unknown as Record<string, string>;
    const { fake, options, lines } = setup(files);
    const gathered = await gatherSources(fake, options);
    expect("baseGitattributes" in gathered).toBe(false);
    const logged = lines.filter((line) => line.includes(".gitattributes"));
    expect(logged).toHaveLength(1);
    expect(logged[0]).not.toContain("elsewhere");
  });

  it("reads nothing in mode off", async () => {
    const { fake, options } = setup({ ".gitattributes": VENDOR }, { testIntegrityMode: { input: "off" } });
    const gathered = await gatherSources(fake, options);
    expect("baseGitattributes" in gathered).toBe(false);
    expect(mentionsGitattributes(fake.batchInputs)).toBe(false);
  });

  it("reads nothing when the diff came from the compare API or the PR number", async () => {
    for (const over of [
      { diff: { text: "" } },
      { diff: { unavailable: "x" } },
      { checkout: "pr-number" as const },
      { revisions: undefined },
    ]) {
      const { fake, options } = setup({ ".gitattributes": VENDOR }, over);
      const gathered = await gatherSources(fake, options);
      expect("baseGitattributes" in gathered, JSON.stringify(over)).toBe(false);
      expect(mentionsGitattributes(fake.batchInputs), JSON.stringify(over)).toBe(false);
    }
  });
});
