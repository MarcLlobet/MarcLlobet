// The README, as HTML (GitHub renders it in a .md file): the graph of each kind
// (assets/*.svg, drawn by Breakdown.tsx) with its top few, and under a "More"
// the rest of each list drawn the same way. Each block is rendered on its own, so
// the file has one block per line.
import { renderToStaticMarkup } from "react-dom/server";
import type { Profile, Usage } from "../profile.ts";
import { percent, WIDTH } from "./Breakdown.tsx";

type Settings = {
  featured: number;
  top: { languages: number; technologies: number; packages: number };
};

/** The graphs, each written as assets/<name>.svg. */
export const CHARTS = [
  { name: "languages", kind: "languages", title: "Languages" },
  { name: "technologies", kind: "technologies", title: "Technologies" },
  { name: "packages", kind: "packages", title: "Most used packages" },
] as const;

const total = (items: Usage[]): number =>
  items.reduce((sum, item) => sum + item.repositories.length, 0);

/** The items a graph leaves out, from the featured ones to the top of the list. */
export const restOf = (items: Usage[], settings: Settings, kind: keyof Settings["top"]): Usage[] =>
  items.slice(settings.featured, settings.top[kind]);

// Side by side, as sidebars are, where the page is wide enough; below each other where not.
// `lazy` stops React 19 from adding a <link rel="preload"> for each image.
const Images = ({ profile }: { profile: Profile }) => (
  <p>
    {CHARTS.filter(({ kind }) => profile[kind].length > 0).map(({ name, title }) => (
      <img key={name} src={`assets/${name}.svg`} alt={title} width={WIDTH} loading="lazy" />
    ))}
  </p>
);

const describe = (title: string, items: Usage[], all: Usage[]): string =>
  `${title}, continued: ${items.map(({ name, repositories }) => `${name} ${percent(repositories.length, total(all))}`).join(", ")}`;

/** What the graphs leave out, drawn like them (assets/<name>-more.svg), in a details. */
const More = ({ profile, settings }: { profile: Profile; settings: Settings }) => {
  const rest = CHARTS.map((chart) => ({ ...chart, items: restOf(profile[chart.kind], settings, chart.kind) })).filter(
    ({ items }) => items.length > 0,
  );
  if (rest.length === 0) return null;
  return (
    <details>
      <summary>More</summary>
      <p>
        {rest.map(({ name, title, items, kind }) => (
          <img
            key={name}
            src={`assets/${name}-more.svg`}
            alt={describe(title, items, profile[kind])}
            width={WIDTH}
            loading="lazy"
          />
        ))}
      </p>
    </details>
  );
};

const Footer = ({ profile }: { profile: Profile }) => {
  const count = profile.repositories.length;
  return (
    <p>
      <sub>
        Shares of what my {count} public {count === 1 ? "repository uses" : "repositories use"}, each
        counted once per repository, changed since {profile.activeSince}. Updated{" "}
        {profile.generatedAt.slice(0, 10)}.
      </sub>
    </p>
  );
};

/** The README: one rendered block per line. A kind with nothing to show is left out. */
export const renderReadme = (profile: Profile, settings: Settings): string =>
  [
    <Images key="images" profile={profile} />,
    <More key="more" profile={profile} settings={settings} />,
    <Footer key="footer" profile={profile} />,
  ]
    .map((block) => renderToStaticMarkup(block))
    .filter(Boolean)
    .join("\n") + "\n";
