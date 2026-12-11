import assert from "node:assert/strict";
import { test } from "node:test";
import { percent, renderBreakdown } from "../src/components/Breakdown.tsx";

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
  const svg = renderBreakdown("Languages", items, 2, "light");
  assert.match(svg, /TypeScript/);
  assert.match(svg, /C&amp;C/);
  assert.doesNotMatch(svg, /CSS|HTML|Shell/);
  assert.match(svg, />Other</);
  assert.match(svg, /#3178c6/); // TypeScript's color, from Linguist
  assert.match(svg, />50\.0%</); // 6 of 12
});

test("with nothing beyond the featured ones there is no Other", () => {
  assert.doesNotMatch(renderBreakdown("Languages", items.slice(0, 2), 3, "light"), />Other</);
});

test("no items is still a valid SVG", () => {
  assert.match(renderBreakdown("Empty", [], 3, "light"), /^<svg[\s\S]*<\/svg>$/);
});

test("the colors come from Primer's theme for each mode", () => {
  const light = renderBreakdown("Languages", items, 2, "light");
  const dark = renderBreakdown("Languages", items, 2, "dark");
  assert.match(light, /fill: #1f2328/);
  assert.match(dark, /fill: #f0f6fc/);
  assert.notEqual(light, dark);
});

test("something without a color of its own takes the theme's palette", () => {
  const svg = renderBreakdown("Packages", [{ name: "husky", repositories: ["a"] }], 3, "light");
  assert.match(svg, /<circle[^>]*fill="#006edb"/); // Primer's blue
});
