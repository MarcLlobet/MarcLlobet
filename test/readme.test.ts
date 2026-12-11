import assert from "node:assert/strict";
import { test } from "node:test";
import type { Profile } from "../src/profile.ts";
import { renderReadme } from "../src/components/Readme.tsx";

const profile: Profile = {
  generatedAt: "2026-12-11T10:00:00.000Z",
  user: "MarcLlobet",
  activeSince: "2023-12-11",
  repositories: [
    { name: "a", url: "", description: null, pushedAt: "", topics: [], languages: [], technologies: [], packages: [] },
    { name: "b", url: "", description: null, pushedAt: "", topics: [], languages: [], technologies: [], packages: [] },
  ],
  languages: [
    { name: "TypeScript", repositories: ["a", "b"] },
    { name: "CSS", repositories: ["a"] },
  ],
  technologies: [],
  packages: [
    { name: "typescript", repositories: ["a", "b"] },
    { name: "react", repositories: ["a"] },
    { name: "vite", repositories: ["b"] },
  ],
};

test("the README is HTML: the graphs, and the rest of each list as graphs too under More, then a footer; empty kinds are left out", () => {
  assert.equal(
    renderReadme(profile, { featured: 1, top: { languages: 6, technologies: 10, packages: 2 } }),
    [
      '<p><img src="assets/languages.svg" alt="Languages" width="272" loading="lazy"/><img src="assets/packages.svg" alt="Most used packages" width="272" loading="lazy"/></p>',
      '<details><summary>More</summary><p><img src="assets/languages-more.svg" alt="Languages, continued: CSS 33.3%" width="272" loading="lazy"/><img src="assets/packages-more.svg" alt="Most used packages, continued: react 25.0%" width="272" loading="lazy"/></p></details>',
      "<p><sub>Shares of what my 2 public repositories use, each counted once per repository, changed since 2023-12-11. Updated 2026-12-11.</sub></p>",
      "",
    ].join("\n"),
  );
});

test("without anything beyond the featured ones, there is no More", () => {
  const readme = renderReadme(profile, { featured: 3, top: { languages: 6, technologies: 10, packages: 10 } });
  assert.doesNotMatch(readme, /<details>/);
});
