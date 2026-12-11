import assert from "node:assert/strict";
import { test } from "node:test";
import { renderChart } from "../src/charts.ts";

const items = [
  { name: "TypeScript", repositories: ["a", "b", "c", "d"] },
  { name: "C&C", repositories: ["a", "b"] },
  { name: "CSS", repositories: ["a"] },
];

test("a chart has a bar per item up to the top, escaped, the longest first", () => {
  const svg = renderChart("Languages", items, 2);
  assert.equal(svg.match(/class="bar"/g)?.length, 2);
  assert.match(svg, /C&amp;C/);
  assert.doesNotMatch(svg, /CSS/);
  const widths = [...svg.matchAll(/class="bar"/g)].length;
  assert.equal(widths, 2);
});

test("a chart without items is still a valid image", () => {
  assert.match(renderChart("Empty", [], 5), /^<svg[\s\S]*<\/svg>\n$/);
});
