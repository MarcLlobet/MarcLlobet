import assert from "node:assert/strict";
import { test } from "node:test";
import { percent, renderBreakdown, renderMore } from "../src/components/Breakdown.tsx";

const items = [
  { name: "TypeScript", repositories: ["a", "b", "c", "d", "e", "f"] },
  { name: "C&C", repositories: ["a", "b", "c"] },
  { name: "CSS", repositories: ["a"] },
  { name: "HTML", repositories: ["a"] },
  { name: "Shell", repositories: ["a"] },
];

test("a share is a percentage with one decimal", () => {
  assert.equal(percent(1, 3), "33.3%");
  assert.equal(percent(0, 0), "0.0%");
});

test("it features the top few, and the rest is one grey Other, with the names escaped", () => {
  const svg = renderBreakdown("Languages", items, 2);
  assert.match(svg, /TypeScript/);
  assert.match(svg, /C&amp;C/);
  assert.doesNotMatch(svg, /CSS|HTML|Shell/);
  assert.match(svg, />Other</);
  assert.match(svg, /#3178c6/); // TypeScript's color, from Linguist
  assert.match(svg, />50\.0%</); // 6 of 12
});

test("with nothing beyond the featured ones there is no Other", () => {
  assert.doesNotMatch(renderBreakdown("Languages", items.slice(0, 2), 3), />Other</);
});

test("no items is still a valid SVG", () => {
  assert.match(renderBreakdown("Empty", [], 3), /^<svg[\s\S]*<\/svg>$/);
});

test("one SVG carries Primer's colors for both themes, light by default", () => {
  const svg = renderBreakdown("Languages", items, 2);
  assert.match(svg, /:root \{ --text: #1f2328/);
  assert.match(svg, /prefers-color-scheme: dark\) \{ :root \{ --text: #f0f6fc/);
});

test("something without a color of its own takes a palette variable", () => {
  const svg = renderBreakdown("Packages", [{ name: "husky", repositories: ["a"] }], 3);
  assert.match(svg, /<circle[^>]*class="c0"/);
  assert.match(svg, /\.c0 \{ fill: var\(--color-0\)/);
  assert.match(svg, /--color-0: #006edb/); // Primer's blue, in the light theme
});

test("it is drawn at GitHub's sidebar sizes", () => {
  const svg = renderBreakdown("Languages", items, 2);
  assert.match(svg, /font-size: 16px/);
  assert.match(svg, /height="8"/); // the bar
  assert.match(svg, /r="4"/); // the dot
});

test("More is the same legend for what the graph left out: no bar, shares of the whole", () => {
  const svg = renderMore("Languages", items, 2, 4);
  assert.match(svg, />CSS</);
  assert.match(svg, />HTML</);
  assert.doesNotMatch(svg, /TypeScript|C&amp;C|Shell|Other/);
  assert.doesNotMatch(svg, /clipPath/); // no bar
  assert.match(svg, />8\.3%</); // 1 of 12
});
