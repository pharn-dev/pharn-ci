import { describe, expect, it, vi } from "vitest";

// CORE-589: the one write the accept label makes, `DELETE /repos/{owner}/{repo}/issues/{n}/labels/{name}`, through the
// real Octokit with only fetch captured (as compare-diff.test.ts does). createGitHubApi and getOctokit are loaded inside
// each test body: the AC tests are written before the removal exists, so nothing the build adds may run while the file
// loads. The removal is typed here through a local signature, because GitHubApi gains it only with the build.

type Remover = { removeLabel(issueNumber: number, name: string): Promise<void> };

/** The GitHub API for acme/demo over a real Octokit whose fetch answers every request with this status and body. */
async function apiAnswering(status: number, body: unknown) {
  const { getOctokit } = await import("@actions/github");
  const { createGitHubApi } = await import("../src/api.js");
  const fetch = vi.fn(async (_url: string, _init?: { method?: string }) => {
    return new Response(JSON.stringify(body), {
      status,
      headers: { "content-type": "application/json; charset=utf-8" },
    });
  });
  const api = createGitHubApi({
    token: "t0ken",
    repo: () => ({ owner: "acme", repo: "demo" }),
    getOctokit: (token) => getOctokit(token, { request: { fetch } }),
  });
  return { api: api as unknown as Remover, fetch };
}

/** The method and URL path of every request the captured fetch received. */
function requests(fetch: { mock: { calls: unknown[][] } }) {
  return fetch.mock.calls.map(([url, init]) => ({
    method: String((init as { method?: unknown } | undefined)?.method ?? "GET").toUpperCase(),
    path: new URL(String(url)).pathname,
  }));
}

const PATH = "/repos/acme/demo/issues/42/labels/team%2Ftests%20ok";

describe("removeLabel through the real Octokit", () => {
  it("AC-7: removing `team/tests ok` from pull request 42 sends one DELETE to the URL-encoded label path and resolves on 200", async () => {
    const { api, fetch } = await apiAnswering(200, [{ name: "bug" }]);
    // A rejection fails the test here.
    await api.removeLabel(42, "team/tests ok");
    expect(requests(fetch)).toEqual([{ method: "DELETE", path: PATH }]);
  });

  it("AC-7: the same removal answered 403 sends one DELETE to the same path and rejects", async () => {
    const { api, fetch } = await apiAnswering(403, { message: "Resource not accessible by integration" });
    await expect(Promise.resolve().then(() => api.removeLabel(42, "team/tests ok"))).rejects.toMatchObject({
      status: 403,
    });
    expect(requests(fetch)).toEqual([{ method: "DELETE", path: PATH }]);
  });
});
