import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { listRepositories, packagesIn, readRepository } from "../src/github.ts";

const realFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = realFetch;
});

/** Answers each URL from `routes`; anything else is a 404. */
const fakeFetch = (routes: Record<string, { body: unknown; link?: string }>) => {
  const asked: string[] = [];
  globalThis.fetch = (async (input: string | URL | Request) => {
    const url = String(input);
    asked.push(url);
    const route = routes[url];
    if (!route) return new Response("Not Found", { status: 404 });
    const body = typeof route.body === "string" ? route.body : JSON.stringify(route.body);
    return new Response(body, { status: 200, headers: route.link ? { link: route.link } : {} });
  }) as typeof fetch;
  return asked;
};

const API = "https://api.github.com";

test("lists every page of repositories", async () => {
  const first = `${API}/users/me/repos?type=owner&per_page=100`;
  const second = `${API}/user/1/repos?type=owner&per_page=100&page=2`;
  fakeFetch({
    [first]: { body: [{ name: "a" }], link: `<${second}>; rel="next", <${second}>; rel="last"` },
    [second]: { body: [{ name: "b" }], link: `<${first}>; rel="prev"` },
  });
  assert.deepEqual((await listRepositories("me")).map(({ name }) => name), ["a", "b"]);
});

test("reads a repository's languages and package.json, and none when there is none", async () => {
  fakeFetch({
    [`${API}/repos/me/web/languages`]: { body: { TypeScript: 10 } },
    [`${API}/repos/me/web/contents/package.json`]: {
      body: JSON.stringify({ dependencies: { react: "^19" }, devDependencies: { vite: "^7", react: "^19" } }),
    },
  });
  const meta = {
    html_url: "https://github.com/me/x",
    description: null,
    pushed_at: "2026-12-01T00:00:00Z",
    fork: false,
    archived: false,
  };
  const web = await readRepository("me", { ...meta, name: "web", topics: ["demo"] });
  assert.deepEqual(web.languages, { TypeScript: 10 });
  assert.deepEqual(web.packages, ["react", "vite"]);
  assert.deepEqual(web.topics, ["demo"]);
  const empty = await readRepository("me", { ...meta, name: "notes" });
  assert.deepEqual(empty.languages, {});
  assert.deepEqual(empty.packages, []);
});

test("a package.json without dependencies has no packages", () => {
  assert.deepEqual(packagesIn('{"name":"x"}'), []);
});

test("an error other than 404 stops the run", async () => {
  globalThis.fetch = (async () => new Response("rate limited", { status: 403 })) as typeof fetch;
  await assert.rejects(listRepositories("me"), /GitHub answered 403/);
});
