// What the profile data counts, and how much of it the README shows.

export const config = {
  /** Whose public repositories are counted. */
  user: "MarcLlobet",
  /** Repositories never counted, such as this one. */
  exclude: ["MarcLlobet"],
  /** Only repositories changed in this many years count: old work shouldn't outweigh today's. */
  activeYears: 3,
  /** How many of each the README lists; the JSON keeps them all. */
  top: { languages: 6, technologies: 10, packages: 10 },
  /**
   * Which packages are a technology, and its name. A package is matched by its
   * exact name, or by its scope when the key ends in `/*`. The order of the
   * README comes from how many repositories use each one, not from this list.
   * Languages (TypeScript, CSS…) come from GitHub's language data, not from here.
   */
  technologies: {
    react: "React",
    next: "Next.js",
    vue: "Vue",
    svelte: "Svelte",
    astro: "Astro",
    "solid-js": "Solid",
    "@angular/core": "Angular",
    "styled-components": "styled-components",
    "@emotion/*": "Emotion",
    tailwindcss: "Tailwind CSS",
    sass: "Sass",
    "framer-motion": "Framer Motion",
    gsap: "GSAP",
    three: "Three.js",
    d3: "D3",
    svgo: "SVGO",
    redux: "Redux",
    "@reduxjs/*": "Redux",
    zustand: "Zustand",
    graphql: "GraphQL",
    "@apollo/*": "Apollo",
    express: "Express",
    fastify: "Fastify",
    prisma: "Prisma",
    vite: "Vite",
    webpack: "webpack",
    esbuild: "esbuild",
    vitest: "Vitest",
    jest: "Jest",
    "@playwright/test": "Playwright",
    playwright: "Playwright",
    cypress: "Cypress",
    "@storybook/*": "Storybook",
    "@testing-library/*": "Testing Library",
    eslint: "ESLint",
    prettier: "Prettier",
  } as Record<string, string>,
  /** Packages never listed among the most used: they say nothing about the work. */
  ignorePackages: ["@types/*"],
} as const;

export type Config = typeof config;
