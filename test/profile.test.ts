import assert from "node:assert/strict";
import { test } from "node:test";
import { config } from "../src/config.ts";
import {
  buildProfile,
  isCounted,
  matches,
  technologyOf,
  yearsBefore,
  type Repository,
} from "../src/profile.ts";

const now = new Date("2026-12-11T10:00:00Z");

const repo = (name: string, overrides: Partial<Repository> = {}): Repository => ({
  name,
  url: `https://github.com/MarcLlobet/${name}`,
  description: null,
  pushedAt: "2026-11-01T00:00:00Z",
  fork: false,
  archived: false,
  topics: [],
  languages: {},
  packages: [],
  ...overrides,
});

const settings = { ...config, exclude: ["MarcLlobet"] };

test("a package matches its exact name, or a prefix", () => {
  assert.ok(matches("react", "react"));
  assert.ok(!matches("react-dom", "react"));
  assert.ok(matches("@storybook/react", "@storybook/*"));
  assert.ok(!matches("@storybookjs/x", "@storybook/*"));
  assert.ok(matches("eslint-plugin-react", "eslint-*"));
  assert.ok(!matches("eslint", "eslint-*"));
  assert.equal(technologyOf("@emotion/styled", config.technologies), "Emotion");
  assert.equal(technologyOf("react-dom", config.technologies), "React");
  assert.equal(technologyOf("@vitejs/plugin-react", config.technologies), "Vite");
  assert.equal(technologyOf("lodash", config.technologies), undefined);
});

test("only own, active, not archived and not excluded repositories count", () => {
  const since = yearsBefore(now, 3);
  assert.equal(since, "2023-12-11");
  const check = (overrides: Partial<Repository>) =>
    isCounted(repo("x", overrides), settings, since);
  assert.ok(check({}));
  assert.ok(check({ pushedAt: "2023-12-11T23:00:00Z" }), "changed on the first day still counts");
  assert.ok(!check({ pushedAt: "2023-12-10T23:00:00Z" }));
  assert.ok(!check({ fork: true }));
  assert.ok(!check({ archived: true }));
  assert.ok(!isCounted(repo("MarcLlobet"), settings, since));
});

test("languages, technologies and packages are counted per repository, not by size", () => {
  const profile = buildProfile(
    [
      repo("portfolio", {
        pushedAt: "2026-12-01T00:00:00Z",
        languages: { CSS: 90_000, TypeScript: 10_000 },
        packages: ["next", "react", "react-dom", "styled-components", "typescript", "@types/react", "lodash"],
      }),
      repo("ts-only", {
        pushedAt: "2026-12-10T00:00:00Z",
        languages: { TypeScript: 50_000, Shell: 2_000 },
        packages: ["typescript", "eslint", "eslint-plugin-x", "prettier", "@types/node", "zod"],
      }),
      repo("svg", {
        languages: { TypeScript: 5_000 },
        packages: ["react", "vite", "@vitejs/plugin-react", "typescript", "lodash"],
      }),
      repo("old", { pushedAt: "2019-01-01T00:00:00Z", packages: ["jquery"] }),
      repo("someone-else", { fork: true, packages: ["angular"] }),
    ],
    settings,
    now,
  );
  assert.equal(profile.activeSince, "2023-12-11");
  assert.equal(profile.generatedAt, "2026-12-11T10:00:00.000Z");
  // Most recently changed first; old and forked ones left out.
  assert.deepEqual(profile.repositories.map(({ name }) => name), ["ts-only", "portfolio", "svg"]);
  // TypeScript is in 3 repositories, CSS in 1, whatever their bytes; Shell is
  // under 10% of ts-only, so it doesn't count. TypeScript is exactly 10% of portfolio.
  assert.deepEqual(
    profile.languages.map(({ name, repositories }) => [name, repositories.length]),
    [["TypeScript", 3], ["CSS", 1]],
  );
  // react-dom is React, @vitejs/plugin-react is Vite: each repository counts once.
  assert.deepEqual(
    profile.technologies.map(({ name, repositories }) => [name, repositories.length]),
    [["React", 2], ["Next.js", 1], ["styled-components", 1], ["Vite", 1]],
  );
  // Technologies, their pieces, types, the language and lint tooling aren't
  // listed again; ties are in alphabetical order.
  assert.deepEqual(profile.packages, [
    { name: "lodash", repositories: ["portfolio", "svg"] },
    { name: "zod", repositories: ["ts-only"] },
  ]);
  const [portfolio] = profile.repositories.filter(({ name }) => name === "portfolio");
  assert.deepEqual(portfolio?.languages, ["CSS", "TypeScript"], "a repository's languages are largest first");
  assert.ok(portfolio?.packages.includes("@types/react"), "a repository's own list keeps every package");
});
