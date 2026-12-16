// The topics of every public repository I keep, as data: one entry each,
// written with the vocabulary in vocabulary.ts and put together in a fixed
// order by topics.ts. `pnpm topics` shows what would change on GitHub;
// the Topics workflow applies it after a merge.
//
// Archived repositories are left out: GitHub doesn't let their topics change.
// A public repository missing from here is reported, not touched.
import type { Entry } from "./topics.ts";

export const catalog: Record<string, Entry> = {
  // Featured on the portfolio (also pinned on the profile)
  gryphon: {
    demo: true,
    type: "web-app",
    language: "typescript",
    frameworks: ["nextjs", "react"],
    tools: ["react-query", "maplibre"],
    themes: ["earth-observation"],
  },
  "mobile-store": {
    demo: true,
    type: "web-app",
    language: "typescript",
    frameworks: ["nextjs", "react"],
    themes: ["accessibility", "e-commerce"],
  },
  "gym-grid": {
    demo: true,
    type: "web-app",
    language: "typescript",
    frameworks: ["react", "vite"],
    tools: ["emotion"],
    themes: ["data-visualization", "education"],
  },
  "ts-only": {
    demo: true,
    type: ["cli", "github-action"],
    language: "typescript",
    themes: ["lint", "monorepo"],
  },
  "semantic-git": {
    demo: true,
    type: "developer-tools",
    language: "shell",
    tools: ["git"],
    themes: ["git-aliases", "conventional-commits"],
  },
  "wordle-app": {
    demo: true,
    type: "web-app",
    language: "typescript",
    frameworks: ["react", "vite", "express"],
    themes: ["wordle", "game"],
  },

  // On the portfolio's archive
  "vanilla-documents": {
    demo: true,
    type: "web-app",
    language: ["typescript", "go"],
    frameworks: ["vite"],
    tools: ["storybook"],
    themes: ["realtime", "no-framework"],
  },
  "accordion-progress": {
    demo: true,
    type: "ui-component",
    language: "typescript",
    frameworks: ["react"],
    tools: ["styled-components"],
    themes: ["accessibility"],
  },
  "pet-manager": {
    demo: true,
    type: "web-app",
    language: "typescript",
    frameworks: ["react"],
    tools: ["material-ui", "react-router"],
    themes: ["crud"],
  },
  adventofcode: {
    demo: true,
    type: "coding-challenge",
    language: "typescript",
    themes: ["advent-of-code", "algorithms"],
  },
  atlesdevidessecretes: {
    demo: true,
    type: "static-site",
    language: "html",
    frameworks: ["hugo"],
    themes: ["blog", "catalan"],
  },
  "users-by-colors": {
    demo: true,
    type: "web-app",
    language: "typescript",
    frameworks: ["webpack"],
    themes: ["data-visualization", "no-framework"],
  },
  "scheduling-ui": {
    demo: true,
    type: "web-app",
    language: "javascript",
    frameworks: ["react"],
    tools: ["redux", "material-ui"],
    themes: ["scheduling"],
  },
  "image-gallery": {
    demo: true,
    type: "ui-component",
    language: "javascript",
    frameworks: ["react"],
    themes: ["infinite-scroll"],
  },
  "scss-helpers": {
    demo: true,
    type: "library",
    language: "scss",
    tools: ["stylelint"],
  },

  // Not on the portfolio
  "MarcLlobet.github.io": {
    type: "portfolio",
    language: "typescript",
    frameworks: ["nextjs", "react"],
    tools: ["webgl", "github-pages"],
    themes: ["accessibility"],
  },
  MarcLlobet: {
    type: "github-profile",
    language: "typescript",
    tools: ["github-actions"],
    themes: ["profile-readme"],
  },
  "pis-stop": {
    type: "web-app",
    language: "typescript",
    frameworks: ["react", "vite"],
    tools: ["tailwindcss", "leaflet"],
    themes: ["realtime"],
  },
  migma: {
    type: "take-home-assignment",
    language: "typescript",
    frameworks: ["nextjs", "react"],
  },
};
