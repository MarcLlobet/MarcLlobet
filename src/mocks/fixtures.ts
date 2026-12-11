// What the mocked GitHub API answers in development: a handful of repositories
// that cover each case the profile has to handle (a fork, an archived one, an
// old one, one without a package.json, a stray language under 10%).
// Dates are relative to now, so the old one stays old and the rest stay active.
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

export const repositories: Fixture[] = [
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
  { name: "notes", description: null, pushedAt: daysAgo(30), languages: { Markdown: 5_000 } },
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
