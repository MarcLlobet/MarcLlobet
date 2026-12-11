// The README's graphs: one horizontal bar chart per kind, as a standalone SVG.
// Colors come from a style block with a dark-mode media query, so the image
// follows the reader's theme where GitHub shows it.
import type { Usage } from "./profile.ts";

const ROW = 26;
const WIDTH = 480;
const LABEL = 150;
const PAD = 12;

const escape = (text: string): string =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** A bar chart of the first `top` items, each bar as long as its share of the largest count. */
export const renderChart = (title: string, items: Usage[], top: number): string => {
  const shown = items.slice(0, top);
  const max = Math.max(1, ...shown.map((item) => item.repositories.length));
  const room = WIDTH - LABEL - PAD * 2 - 28;
  const height = 40 + shown.length * ROW + PAD;
  const rows = shown.map(({ name, repositories }, index) => {
    const y = 40 + index * ROW;
    const bar = Math.max(2, Math.round((repositories.length / max) * room));
    return [
      `<text x="${PAD}" y="${y + 14}" class="label">${escape(name)}</text>`,
      `<rect x="${LABEL}" y="${y}" width="${bar}" height="18" rx="3" class="bar"/>`,
      `<text x="${LABEL + bar + 6}" y="${y + 14}" class="count">${repositories.length}</text>`,
    ].join("\n  ");
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${height}" viewBox="0 0 ${WIDTH} ${height}" role="img" aria-label="${escape(title)}">
  <title>${escape(title)}</title>
  <style>
    :root { --text: #1f2328; --muted: #656d76; --bar: #0969da; }
    @media (prefers-color-scheme: dark) { :root { --text: #e6edf3; --muted: #8d96a0; --bar: #4493f8; } }
    text { font: 13px -apple-system, "Segoe UI", Helvetica, Arial, sans-serif; fill: var(--text); }
    .title { font-weight: 600; font-size: 15px; }
    .count { fill: var(--muted); }
    .bar { fill: var(--bar); }
  </style>
  <text x="${PAD}" y="22" class="title">${escape(title)}</text>
  ${rows.join("\n  ")}
</svg>
`;
};
