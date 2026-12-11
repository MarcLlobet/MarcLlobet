import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { after, before, test } from "node:test";
import { freshResponses, listRepositories, loadCache, readRepository, saveCache } from "../src/github.ts";
import { repositories } from "../src/mocks/fixtures.ts";
import { server } from "../src/mocks/server.ts";

before(() => server.listen({ onUnhandledFrame: "error" }));
after(() => server.close());

test("the mocked API pages through every fixture repository", async () => {
  const listed = await listRepositories("MarcLlobet");
  assert.deepEqual(listed.map(({ name }) => name), repositories.map(({ name }) => name));
});

test("it answers a repository's languages and packages, and a 404 for one that is not there", async () => {
  const withPackages = repositories.find(({ packageJson }) => packageJson);
  assert.ok(withPackages);
  const meta = {
    html_url: "",
    description: null,
    pushed_at: "2026-12-01T00:00:00Z",
    fork: false,
    archived: false,
  };
  const first = await readRepository("MarcLlobet", { ...meta, name: withPackages.name });
  const { dependencies = {}, devDependencies = {} } = withPackages.packageJson as {
    dependencies?: object;
    devDependencies?: object;
  };
  assert.deepEqual(
    first.packages.toSorted(),
    [...new Set([...Object.keys(dependencies), ...Object.keys(devDependencies)])].toSorted(),
  );
  assert.ok(Object.keys(first.languages).length > 0);
  const missing = await readRepository("MarcLlobet", { ...meta, name: "does-not-exist" });
  assert.deepEqual(missing.languages, {});
  assert.deepEqual(missing.packages, []);
});

test("a second run with the saved ETags gets 304s: nothing is fresh, and the data is the same", async () => {
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "etags-")), "github.json");
  loadCache(file);
  const first = await listRepositories("MarcLlobet");
  assert.ok(freshResponses() > 0);
  saveCache(file);

  loadCache(file);
  const second = await listRepositories("MarcLlobet");
  assert.equal(freshResponses(), 0);
  assert.deepEqual(second, first);
});
