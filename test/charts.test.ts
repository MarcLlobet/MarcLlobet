import assert from "node:assert/strict";
import { test } from "node:test";
import { renderChart } from "../src/components/BarChart.tsx";

const items = [
  { name: "TypeScript", repositories: ["a", "b", "c", "d"] },
  { name: "C&C", repositories: ["a", "b"] },
  { name: "CSS", repositories: ["a"] },
];

test("a chart has a bar per item up to the top, with the names escaped", () => {
  const svg = renderChart("Languages", items, 2);
  assert.equal(svg.match(/class="bar"/g)?.length, 2);
  assert.match(svg, /C&amp;C/);
  assert.doesNotMatch(svg, /CSS/);
});

test("the longest bar belongs to the most used item", () => {
  const widths = [...renderChart("Languages", items, 3).matchAll(/<rect[^>]*width="(\d+)"/g)].map(
    (match) => Number(match[1]),
  );
  assert.deepEqual(widths, widths.toSorted((a, b) => b - a));
});

test("a chart without items is still a valid SVG", () => {
  assert.match(renderChart("Empty", [], 5), /^<svg[\s\S]*<\/svg>$/);
});
