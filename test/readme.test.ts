import assert from "node:assert/strict";
import { test } from "node:test";
import type { Profile } from "../src/profile.ts";
import { END, renderSection, replaceSection, START } from "../src/readme.ts";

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

test("the section lists each kind with its count, up to the top, and leaves out empty ones", () => {
  assert.equal(
    renderSection(profile, { languages: 6, technologies: 10, packages: 2 }),
    [
      START,
      '<img src="assets/languages.svg" alt="Languages" width="480">\n<img src="assets/packages.svg" alt="Most used packages" width="480">',
      "",
      "<details><summary>As text</summary>",
      "",
      "- **Languages:** TypeScript (2) · CSS (1)",
      "- **Most used packages:** `typescript` (2) · `react` (1)",
      "",
      "</details>",
      "",
      "<sub>How many of my 2 public repositories use each, counting those changed since 2023-12-11. Updated 2026-12-11.</sub>",
      END,
    ].join("\n"),
  );
});

test("the section replaces the old one and leaves the rest of the README alone", () => {
  const readme = ["typescript is my type of script:)", "", START, "old", END, "", "After."].join("\n");
  assert.equal(
    replaceSection(readme, `${START}\nnew\n${END}`),
    ["typescript is my type of script:)", "", START, "new", END, "", "After."].join("\n"),
  );
});

test("without a section, it is added at the end", () => {
  assert.equal(
    replaceSection("typescript is my type of script:)\n", `${START}\nnew\n${END}`),
    ["typescript is my type of script:)", "", START, "new", END, ""].join("\n"),
  );
});
