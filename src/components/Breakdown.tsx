// One kind as GitHub's sidebar shows languages, at its sizes: a 16px heading, an
// 8px stacked bar with 2px between items, and a 12px legend of dot, bold name
// and muted share. Drawn as an SVG because a README can't style HTML.
//
// The colors are Primer's, in both themes, behind CSS variables: the light ones
// by default and the dark ones under prefers-color-scheme. An image can't see
// the page's own variables, so that follows the system theme, not the one
// chosen on GitHub. The shares are among everything of that kind; what isn't
// featured is one grey "Other" segment, and the README lists it as text.
import { renderToStaticMarkup } from "react-dom/server";
import type { Usage } from "../profile.ts";
import { languageColor, themeColors, type Colors } from "./theme.ts";

/** The width of the content, as of GitHub's sidebar; the image adds room on the right. */
const CONTENT = 256;
export const WIDTH = CONTENT + 16;
const HEADING_BASELINE = 17;
const BAR_Y = 32;
const BAR_HEIGHT = 8;
const GAP = 2;
const LEGEND_TOP = 48;
const ROW = 20;
const DOT = 8;
const GUTTER = 16;

// 12px semibold text, estimated a little wide: it only decides where each legend
// entry starts and when the legend wraps; the browser lays out each entry itself.
const NAME_WIDTH = 7;
const SHARE_WIDTH = 6.4;

const FONT = `-apple-system, BlinkMacSystemFont, "Segoe UI", "Noto Sans", Helvetica, Arial, sans-serif`;

/** A share as a percentage with one decimal, as GitHub writes it. */
export const percent = (count: number, total: number): string =>
  `${((count / Math.max(1, total)) * 100).toFixed(1)}%`;

const variables = ({ text, muted, other, palette }: Colors): string =>
  `--text: ${text}; --muted: ${muted}; --other: ${other}; ${palette
    .map((color, index) => `--color-${index}: ${color};`)
    .join(" ")}`;

/** The classes that take a color from the theme's variables: the palette, and "other". */
const paletteClasses = (colors: Colors): string =>
  [...colors.palette.map((_, index) => `.c${index} { fill: var(--color-${index}); }`), ".other { fill: var(--other); }"].join(
    "\n  ",
  );

const style = (): string => `
  :root { ${variables(themeColors("light"))} }
  @media (prefers-color-scheme: dark) { :root { ${variables(themeColors("dark"))} } }
  text { font: 600 12px ${FONT}; fill: var(--text); }
  .title { font-size: 16px; }
  .share { font-weight: 400; fill: var(--muted); }
  ${paletteClasses(themeColors("light"))}
`;

/** A segment is colored by a fill of its own (a language), or by a class that reads the theme. */
type Segment = { name: string; fill?: string; className?: string; count: number };

/**
 * `items` from `from` to `to`, drawn with their shares of all of `items`. With a
 * `bar`, the ones before `to` fill it and the rest is one grey "Other" segment;
 * without, only the legend is drawn (what the bar left out).
 */
type Props = { title: string; items: Usage[]; from?: number; to: number; bar: boolean };

export const Breakdown = ({ title, items, from = 0, to, bar: withBar }: Props) => {
  const total = items.reduce((sum, item) => sum + item.repositories.length, 0);
  const palette = themeColors("light").palette;
  const shown: Segment[] = items.slice(from, to).map(({ name, repositories }, index) => {
    const fill = languageColor(name);
    return {
      name,
      count: repositories.length,
      ...(fill ? { fill } : { className: `c${(from + index) % palette.length}` }),
    };
  });
  const rest = withBar ? total - shown.reduce((sum, item) => sum + item.count, 0) : 0;
  const segments: Segment[] = rest > 0 ? [...shown, { name: "Other", className: "other", count: rest }] : shown;
  const legendTop = withBar ? LEGEND_TOP : BAR_Y;

  // The bar: each segment as wide as its share, with 2px between them, in a rounded track.
  let at = 0;
  const bars = segments.map((segment) => {
    const width = Math.max(GAP + 1, (segment.count / Math.max(1, total)) * CONTENT);
    const bar = { ...segment, x: at, width: width - GAP };
    at += width;
    return bar;
  });

  // The legend: left to right, wrapping.
  let x = 0;
  let row = 0;
  const legend = segments.map((segment) => {
    const share = percent(segment.count, total);
    const width = DOT + 8 + segment.name.length * NAME_WIDTH + 4 + share.length * SHARE_WIDTH;
    if (x > 0 && x + width > CONTENT) {
      x = 0;
      row++;
    }
    const entry = { ...segment, share, x, y: legendTop + 14 + row * ROW };
    x += width + GUTTER;
    return entry;
  });
  const height = legendTop + (row + 1) * ROW + 4;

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
      <style>{style()}</style>
      <text x={0} y={HEADING_BASELINE} className="title">
        {title}
      </text>
      {withBar && (
        <>
          <clipPath id="track">
            <rect x={0} y={BAR_Y} width={CONTENT} height={BAR_HEIGHT} rx={BAR_HEIGHT / 2} />
          </clipPath>
          <g clipPath="url(#track)">
            {bars.map(({ name, fill, className, x: left, width }) => (
              <rect key={name} x={left} y={BAR_Y} width={width} height={BAR_HEIGHT} fill={fill} className={className} />
            ))}
          </g>
        </>
      )}
      {legend.map(({ name, fill, className, share, x: left, y }) => (
        <g key={name}>
          <circle cx={left + DOT / 2} cy={y - 4} r={DOT / 2} fill={fill} className={className} />
          <text x={left + DOT + 8} y={y}>
            {name}
            <tspan className="share" dx={4}>
              {share}
            </tspan>
          </text>
        </g>
      ))}
    </svg>
  );
};

/** The graph: the first `featured` items in a stacked bar and legend, the rest as "Other". */
export const renderBreakdown = (title: string, items: Usage[], featured: number): string =>
  renderToStaticMarkup(<Breakdown title={title} items={items} to={featured} bar />);

/** What the graph leaves out, from `featured` to `top`, as the same legend without a bar. */
export const renderMore = (title: string, items: Usage[], featured: number, top: number): string =>
  renderToStaticMarkup(<Breakdown title={title} items={items} from={featured} to={top} bar={false} />);
