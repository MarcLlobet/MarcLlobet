// Every topic my repositories may use, by kind. A repository's topics are put
// together from these lists only (src/topics/catalog.ts), so the same thing
// always has the same name: `nextjs`, never `next-js` or `nextjs-app`.
// Names follow GitHub's own topic pages where one exists (github.com/topics/…):
// lowercase, words joined by hyphens.
//
// `demo` is not a kind of project: it is the switch that puts a repository on
// my portfolio (MarcLlobet.github.io reads it), so it lives apart.

export const SHOWCASE = "demo";

/** What the repository is. Every repository has one, two at most. */
export const TYPES = [
  "web-app",
  "ui-component",
  "library",
  "cli",
  "github-action",
  "developer-tools",
  "static-site",
  "coding-challenge",
  "portfolio",
  "github-profile",
  "take-home-assignment",
] as const;

/** The language it is written in. One, or two for a frontend with its own backend. */
export const LANGUAGES = ["typescript", "javascript", "go", "shell", "scss", "html"] as const;

/** The framework or build tool the project stands on. */
export const FRAMEWORKS = ["nextjs", "react", "vite", "express", "hugo", "webpack"] as const;

/** A library or tool worth naming because it shapes the work. Two at most. */
export const TOOLS = [
  "react-query",
  "maplibre",
  "leaflet",
  "styled-components",
  "emotion",
  "material-ui",
  "tailwindcss",
  "redux",
  "react-router",
  "storybook",
  "stylelint",
  "git",
  "webgl",
  "github-pages",
  "github-actions",
] as const;

/** What it is about, or what it shows I care about. Two at most… */
export const THEMES = [
  "accessibility",
  "i18n",
  "data-visualization",
  "earth-observation",
  "e-commerce",
  "education",
  "game",
  "wordle",
  "realtime",
  "no-framework",
  "crud",
  "scheduling",
  "infinite-scroll",
  "advent-of-code",
  "algorithms",
  "puzzles",
  "blog",
  "catalan",
  "git-aliases",
  "conventional-commits",
  "lint",
  "ci",
  "monorepo",
  "profile-readme",
] as const;

export type Type = (typeof TYPES)[number];
export type Language = (typeof LANGUAGES)[number];
export type Framework = (typeof FRAMEWORKS)[number];
export type Tool = (typeof TOOLS)[number];
export type Theme = (typeof THEMES)[number];
export type Topic = typeof SHOWCASE | Type | Language | Framework | Tool | Theme;

/** Every list, in the order a repository's topics are put together. */
export const KINDS = { types: TYPES, languages: LANGUAGES, frameworks: FRAMEWORKS, tools: TOOLS, themes: THEMES } as const;
