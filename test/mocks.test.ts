import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { listRepositories, readRepository } from "../src/github.ts";
import { repositories } from "../src/mocks/fixtures.ts";
import { server } from "../src/mocks/server.ts";

before(() => server.listen({ onUnhandledFrame: "error" }));
after(() => server.close());

test("the mocked API pages through every fixture repository", async () => {
  const listed = await listRepositories("MarcLlobet");
  assert.deepEqual(listed.map(({ name }) => name), repositories.map(({ name }) => name));
});

test("it answers languages and packages, and a 404 for a missing package.json", async () => {
  const [portfolio, notes] = await Promise.all(
    ["portfolio", "notes"].map(async (name) => {
      const listed = (await listRepositories("MarcLlobet")).find((repository) => repository.name === name);
      assert.ok(listed);
      return readRepository("MarcLlobet", listed);
    }),
  );
  assert.ok(portfolio?.packages.includes("next"));
  assert.deepEqual(portfolio?.languages.TypeScript, 82_000);
  assert.deepEqual(notes?.packages, []);
});
