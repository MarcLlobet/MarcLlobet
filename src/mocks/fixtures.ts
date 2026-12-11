// What the mocked GitHub API answers in development. The repositories come from
// data/profile.json, the last build, so the mocks follow my real data; without
// that file (a fresh clone), a small made-up sample stands in. Either way, a
// few hand-written repositories the profile must leave out are added: a fork,
// an archived one, an old one. They are never counted, so they never reach
// data/profile.json, which a mock build rewrites. Dates are relative to now.
import fs from "node:fs";
import path from "node:path";
import type { Profile } from "../profile.ts";

const daysAgo = (days: number): string =>
  new Date(Date.now() - days * 86_400_000).toISOString();

type Fixture = {
  name: string;
  description: string | null;
  pushedAt: string;
  fork?: boolean;
  archived?: boolean;
  topics?: string[];
  languages: Record<string, number>;
  /** The raw package.json, or none for a repository without one. */
  packageJson?: object;
};

const PROFILE = path.join(import.meta.dirname, "..", "..", "data", "profile.json");

/** The repositories of the last production build, as the API would have returned them. */
const fromProfile = (profile: Profile): Fixture[] =>
  profile.repositories.map((repository) => ({
    name: repository.name,
    description: repository.description,
    pushedAt: repository.pushedAt,
    topics: repository.topics,
    // The JSON keeps language names, not bytes: equal bytes keep each one above
    // the share a language needs, and their order.
    languages: Object.fromEntries(repository.languages.map((language) => [language, 10_000])),
    // No packages means no package.json, as GitHub answers a repository without one.
    packageJson: repository.packages.length
      ? { dependencies: Object.fromEntries(repository.packages.map((name) => [name, "*"])) }
      : undefined,
  }));

const sample: Fixture[] = [
  { name: "notes", description: null, pushedAt: daysAgo(30), languages: { Markdown: 5_000 } },
  {
    name: "portfolio",
    description: "My portfolio",
    pushedAt: daysAgo(5),
    topics: ["nextjs", "portfolio"],
    languages: { TypeScript: 82_000, CSS: 14_000, HTML: 1_200 },
    packageJson: {
      dependencies: { next: "^16", react: "^19", "react-dom": "^19", "styled-components": "^6", zod: "^4", "date-fns": "^4" },
      devDependencies: { typescript: "^5.9", "@types/node": "^24", vitest: "^4", "@playwright/test": "^1" },
    },
  },
  {
    name: "ts-only",
    description: "Keep a repository TypeScript-only",
    pushedAt: daysAgo(20),
    topics: ["typescript", "cli"],
    languages: { TypeScript: 40_000, Shell: 900 },
    packageJson: { devDependencies: { typescript: "^5.9", "@types/node": "^24", vitest: "^4", eslint: "^9" } },
  },
  {
    name: "design-system",
    description: "Components in React and Storybook",
    pushedAt: daysAgo(90),
    topics: ["react", "storybook"],
    languages: { TypeScript: 52_000, CSS: 20_000, MDX: 4_000 },
    packageJson: {
      dependencies: { react: "^19", "react-dom": "^19", "@emotion/react": "^11" },
      devDependencies: { vite: "^7", "@vitejs/plugin-react": "^5", "@storybook/react": "^9", "@testing-library/react": "^16" },
    },
  },
  {
    name: "dataviz",
    description: "D3 experiments",
    pushedAt: daysAgo(200),
    languages: { TypeScript: 18_000, HTML: 3_000, Python: 1_000 },
    packageJson: { dependencies: { d3: "^7", svgo: "^4", zod: "^4" }, devDependencies: { vite: "^7", vitest: "^4" } },
  },
];

const edgeCases: Fixture[] = [
  {
    name: "old-site",
    description: "Not touched in years",
    pushedAt: daysAgo(2_000),
    languages: { JavaScript: 30_000 },
    packageJson: { dependencies: { jquery: "^3" } },
  },
  { name: "react", description: "A fork", pushedAt: daysAgo(3), fork: true, languages: { JavaScript: 900_000 } },
  { name: "archived-app", description: "Done", pushedAt: daysAgo(100), archived: true, languages: { TypeScript: 10_000 } },
  { name: "MarcLlobet", description: "This profile", pushedAt: daysAgo(1), languages: { TypeScript: 9_000 } },
];

const real = fs.existsSync(PROFILE)
  ? fromProfile(JSON.parse(fs.readFileSync(PROFILE, "utf8")) as Profile)
  : [];

export const repositories: Fixture[] = [...(real.length ? real : sample), ...edgeCases];
