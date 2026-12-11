// One kind as GitHub's sidebar shows languages: a heading, a stacked bar, and a
// legend of dot, name and share. Drawn as an SVG because a README can't style
// HTML. The shares are among everything of that kind; what isn't featured is
// one grey "Other" segment, and the README lists it as text. One SVG per theme
// (colors from Primer, theme.ts), because an image can't follow GitHub's theme.
import { renderToStaticMarkup } from "react-dom/server";
import type { Usage } from "../profile.ts";
import { colorOf, themeColors, type Theme } from "./theme.ts";

const WIDTH = 480;
const BAR_Y = 38;
const BAR_HEIGHT = 8;
const GAP = 2;
const LEGEND_Y = 72;
const ROW = 26;
const DOT = 8;

// 14px text, estimated a little wide: it only decides where each legend entry
// starts and when the legend wraps, while the browser lays out each entry itself.
const NAME_WIDTH = 8.4;
const SHARE_WIDTH = 7.4;
const SPACE = 26;

/** A share as a percentage with one decimal, as GitHub writes it. */
export const percent = (count: number, total: number): string =>
  `${((count / Math.max(1, total)) * 100).toFixed(1)}%`;

const style = (text: string, muted: string): string => `
  text { font: 14px -apple-system, "Segoe UI", Helvetica, Arial, sans-serif; fill: ${text}; }
  .title { font-weight: 600; font-size: 18px; }
  .name { font-weight: 600; }
  .share { fill: ${muted}; }
`;

type Segment = { name: string; color: string; count: number };

type Props = { title: string; items: Usage[]; featured: number; theme: Theme };

export const Breakdown = ({ title, items, featured, theme }: Props) => {
  const colors = themeColors(theme);
  const total = items.reduce((sum, item) => sum + item.repositories.length, 0);
  const shown: Segment[] = items.slice(0, featured).map(({ name, repositories }, index) => ({
    name,
    color: colorOf(name, index, colors),
    count: repositories.length,
  }));
  const rest = total - shown.reduce((sum, item) => sum + item.count, 0);
  const segments = rest > 0 ? [...shown, { name: "Other", color: colors.other, count: rest }] : shown;

  // The bar: each segment as wide as its share, 2px apart, in a rounded track.
  let at = 0;
  const bars = segments.map((segment) => {
    const width = Math.max(2, (segment.count / Math.max(1, total)) * WIDTH);
    const bar = { ...segment, x: at, width: Math.max(1, width - GAP) };
    at += width;
    return bar;
  });

  // The legend: left to right, wrapping.
  let x = 0;
  let row = 0;
  const legend = segments.map((segment) => {
    const share = percent(segment.count, total);
    const width = DOT + 10 + segment.name.length * NAME_WIDTH + 6 + share.length * SHARE_WIDTH;
    if (x > 0 && x + width > WIDTH) {
      x = 0;
      row++;
    }
    const entry = { ...segment, share, x, y: LEGEND_Y + row * ROW };
    x += width + SPACE;
    return entry;
  });
  const height = LEGEND_Y + (row + 1) * ROW - 6;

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
      <style>{style(colors.text, colors.muted)}</style>
      <clipPath id="track">
        <rect x={0} y={BAR_Y} width={WIDTH} height={BAR_HEIGHT} rx={BAR_HEIGHT / 2} />
      </clipPath>
      <text x={0} y={22} className="title">
        {title}
      </text>
      <g clipPath="url(#track)">
        {bars.map(({ name, color, x: left, width }) => (
          <rect key={name} x={left} y={BAR_Y} width={width} height={BAR_HEIGHT} fill={color} />
        ))}
      </g>
      {legend.map(({ name, color, share, x: left, y }) => (
        <g key={name}>
          <circle cx={left + DOT / 2} cy={y - 4} r={DOT / 2} fill={color} />
          <text x={left + DOT + 10} y={y}>
            <tspan className="name">{name}</tspan>
            <tspan className="share" dx={6}>
              {share}
            </tspan>
          </text>
        </g>
      ))}
    </svg>
  );
};

/** The breakdown as the text of an .svg file. */
export const renderBreakdown = (title: string, items: Usage[], featured: number, theme: Theme): string =>
  renderToStaticMarkup(<Breakdown title={title} items={items} featured={featured} theme={theme} />);
