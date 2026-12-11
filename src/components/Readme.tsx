// The README, as HTML (GitHub renders it in a .md file): the graph of each kind
// (assets/*.svg, drawn by Breakdown.tsx) with its top few, and under a
// "More" the rest of each list as text. Each block is rendered on its own, so
// the file has one block per line.
import { Fragment } from "react";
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

// Side by side, as sidebars are, where the page is wide enough; below each other where not.
const Images = ({ profile }: { profile: Profile }) => (
  <p>
    {CHARTS.filter(({ kind }) => profile[kind].length > 0).map(({ name, title }) => (
      // `lazy` stops React 19 from adding a <link rel="preload"> for each image.
      <img key={name} src={`assets/${name}.svg`} alt={title} width={WIDTH} loading="lazy" />
    ))}
  </p>
);

const Items = ({ items, all, code }: { items: Usage[]; all: Usage[]; code: boolean }) =>
  items.map(({ name, repositories }, index) => (
    <Fragment key={name}>
      {index > 0 && " · "}
      {code ? <code>{name}</code> : name} {percent(repositories.length, total(all))}
    </Fragment>
  ));

/** What the graphs leave out: each kind from its first non-featured item to the top. */
const More = ({ profile, settings }: { profile: Profile; settings: Settings }) => {
  const lines = [
    { label: "Languages", all: profile.languages, top: settings.top.languages, code: false },
    { label: "Technologies", all: profile.technologies, top: settings.top.technologies, code: false },
    { label: "Most used packages", all: profile.packages, top: settings.top.packages, code: true },
  ]
    .map((line) => ({ ...line, items: line.all.slice(settings.featured, line.top) }))
    .filter(({ items }) => items.length > 0);
  if (lines.length === 0) return null;
  return (
    <details>
      <summary>More</summary>
      <ul>
        {lines.map(({ label, items, all, code }) => (
          <li key={label}>
            <b>{label}:</b> <Items items={items} all={all} code={code} />
          </li>
        ))}
      </ul>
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
