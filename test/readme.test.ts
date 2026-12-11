import assert from "node:assert/strict";
import { test } from "node:test";
import type { Profile } from "../src/profile.ts";
import { INTRO, renderReadme } from "../src/components/Readme.tsx";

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

test("the README is HTML: the intro, the graphs, each kind as text with its count up to the top, and a footer; empty kinds are left out", () => {
  assert.equal(
    renderReadme(profile, { languages: 6, technologies: 10, packages: 2 }),
    [
      `<p>${INTRO}</p>`,
      '<p><img src="assets/languages.svg" alt="Languages" width="480" loading="lazy"/><img src="assets/packages.svg" alt="Most used packages" width="480" loading="lazy"/></p>',
      "<details><summary>As text</summary><ul>" +
        "<li><b>Languages:</b> TypeScript (2) · CSS (1)</li>" +
        "<li><b>Most used packages:</b> <code>typescript</code> (2) · <code>react</code> (1)</li>" +
        "</ul></details>",
      "<p><sub>How many of my 2 public repositories use each, counting those changed since 2023-12-11. Updated 2026-12-11.</sub></p>",
      "",
    ].join("\n"),
  );
});
