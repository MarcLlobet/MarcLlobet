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

test("the README is HTML: the graphs, the rest of each list as shares under More, and a footer; empty kinds are left out", () => {
  assert.equal(
    renderReadme(profile, { featured: 1, top: { languages: 6, technologies: 10, packages: 2 } }),
    [
      '<p><img src="assets/languages-light.svg#gh-light-mode-only" alt="Languages" width="480" loading="lazy"/><img src="assets/languages-dark.svg#gh-dark-mode-only" alt="Languages" width="480" loading="lazy"/><br/><img src="assets/packages-light.svg#gh-light-mode-only" alt="Most used packages" width="480" loading="lazy"/><img src="assets/packages-dark.svg#gh-dark-mode-only" alt="Most used packages" width="480" loading="lazy"/><br/></p>',
      "<details><summary>More</summary><ul>" +
        "<li><b>Languages:</b> CSS 33.3%</li>" +
        "<li><b>Most used packages:</b> <code>react</code> 25.0%</li>" +
        "</ul></details>",
      "<p><sub>Shares of what my 2 public repositories use, each counted once per repository, changed since 2023-12-11. Updated 2026-12-11.</sub></p>",
      "",
    ].join("\n"),
  );
});

test("without anything beyond the featured ones, there is no More", () => {
  const readme = renderReadme(profile, { featured: 3, top: { languages: 6, technologies: 10, packages: 10 } });
  assert.doesNotMatch(readme, /<details>/);
});
