// A horizontal bar chart as a standalone SVG: one bar per item, as long as its
// share of the largest count. Colors come from a style block with a dark-mode
// media query, so the image follows the reader's theme where GitHub shows it.
import { renderToStaticMarkup } from "react-dom/server";
import type { Usage } from "../profile.ts";

const ROW = 26;
const WIDTH = 480;
const LABEL = 150;
const PAD = 12;

const STYLE = `
  :root { --text: #1f2328; --muted: #656d76; --bar: #0969da; }
  @media (prefers-color-scheme: dark) { :root { --text: #e6edf3; --muted: #8d96a0; --bar: #4493f8; } }
  text { font: 13px -apple-system, "Segoe UI", Helvetica, Arial, sans-serif; fill: var(--text); }
  .title { font-weight: 600; font-size: 15px; }
  .count { fill: var(--muted); }
  .bar { fill: var(--bar); }
`;

type Props = { title: string; items: Usage[]; top: number };

export const BarChart = ({ title, items, top }: Props) => {
  const shown = items.slice(0, top);
  const max = Math.max(1, ...shown.map((item) => item.repositories.length));
  const room = WIDTH - LABEL - PAD * 2 - 28;
  const height = 40 + shown.length * ROW + PAD;
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={WIDTH}
      height={height}
      viewBox={`0 0 ${WIDTH} ${height}`}
      role="img"
      aria-label={title}
    >
      <title>{title}</title>
      <style>{STYLE}</style>
      <text x={PAD} y={22} className="title">
        {title}
      </text>
      {shown.map(({ name, repositories }, index) => {
        const y = 40 + index * ROW;
        const bar = Math.max(2, Math.round((repositories.length / max) * room));
        return (
          <g key={name}>
            <text x={PAD} y={y + 14} className="label">
              {name}
            </text>
            <rect x={LABEL} y={y} width={bar} height={18} rx={3} className="bar" />
            <text x={LABEL + bar + 6} y={y + 14} className="count">
              {repositories.length}
            </text>
          </g>
        );
      })}
    </svg>
  );
};

/** The chart as the text of an .svg file. */
export const renderChart = (title: string, items: Usage[], top: number): string =>
  renderToStaticMarkup(<BarChart title={title} items={items} top={top} />);
