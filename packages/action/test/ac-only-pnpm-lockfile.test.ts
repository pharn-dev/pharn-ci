import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

// CORE-424: pnpm is the only package manager here and pnpm-lock.yaml is the only lockfile. CI installs with
// `pnpm install --frozen-lockfile` and reads nothing else, so another lockfile drifts out of date unseen (the root
// package-lock.json did). Matched by basename over `git ls-files`; test inputs are stored as `*.txt`, so a fixture
// lockfile never matches. Without git, or outside a git checkout, the test returns without asserting, the same way
// ac-dist-file-list.test.ts treats a missing dist directory.

const ROOT = fileURLToPath(new URL("../../../", import.meta.url));
const OTHER_LOCKFILES = new Set(["package-lock.json", "npm-shrinkwrap.json", "yarn.lock", "bun.lockb", "bun.lock"]);

/** The tracked files, repo-relative; null when git is missing or ROOT is not inside a git checkout. */
function trackedFiles(): string[] | null {
  try {
    return execFileSync("git", ["ls-files", "-z"], { cwd: ROOT, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] })
      .split("\0")
      .filter((path) => path !== "");
  } catch {
    return null;
  }
}

describe("pnpm-lock.yaml is the only tracked lockfile", () => {
  it("no tracked file is a package-lock.json, npm-shrinkwrap.json, yarn.lock, bun.lockb or bun.lock", () => {
    const files = trackedFiles();
    if (files === null) return;
    expect(files).toContain("pnpm-lock.yaml");
    const others = files.filter((path) => OTHER_LOCKFILES.has(path.slice(path.lastIndexOf("/") + 1)));
    expect(others).toEqual([]);
  });
});
