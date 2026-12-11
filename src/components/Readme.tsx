// The README, as HTML (GitHub renders it in a .md file): the intro, a graph per
// kind (assets/*.svg), and the same numbers as text for readers without images.
// Each block is rendered on its own, so the file has one block per line.
import { Fragment } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import type { Profile, Usage } from "../profile.ts";

export const INTRO = "typescript is my type of script:)";

type Top = { languages: number; technologies: number; packages: number };

/** The graphs' file names, each with the heading its image is described by. */
export const CHARTS = [
  { file: "languages.svg", kind: "languages", title: "Languages" },
  { file: "technologies.svg", kind: "technologies", title: "Technologies" },
  { file: "packages.svg", kind: "packages", title: "Most used packages" },
] as const;

const Items = ({ items, top, code }: { items: Usage[]; top: number; code?: boolean }) =>
  items.slice(0, top).map(({ name, repositories }, index) => (
    <Fragment key={name}>
      {index > 0 && " · "}
      {code ? <code>{name}</code> : name} ({repositories.length})
    </Fragment>
  ));

const Images = ({ profile }: { profile: Profile }) => (
  <p>
    {CHARTS.filter(({ kind }) => profile[kind].length > 0).map(({ file, title }) => (
      // `lazy` also stops React 19 from adding a <link rel="preload"> for each image.
      <img key={file} src={`assets/${file}`} alt={title} width={480} loading="lazy" />
    ))}
  </p>
);

const AsText = ({ profile, top }: { profile: Profile; top: Top }) => {
  const lines = [
    { label: "Languages", items: profile.languages, top: top.languages, code: false },
    { label: "Technologies", items: profile.technologies, top: top.technologies, code: false },
    { label: "Most used packages", items: profile.packages, top: top.packages, code: true },
  ].filter(({ items }) => items.length > 0);
  return (
    <details>
      <summary>As text</summary>
      <ul>
        {lines.map(({ label, items, top: shown, code }) => (
          <li key={label}>
            <b>{label}:</b> <Items items={items} top={shown} code={code} />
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
        How many of my {count} public {count === 1 ? "repository uses" : "repositories use"} each,
        counting those changed since {profile.activeSince}. Updated {profile.generatedAt.slice(0, 10)}.
      </sub>
    </p>
  );
};

/** The README: one rendered block per line. A kind with nothing to show is left out. */
export const renderReadme = (profile: Profile, top: Top): string =>
  [
    <p key="intro">{INTRO}</p>,
    <Images key="images" profile={profile} />,
    <AsText key="text" profile={profile} top={top} />,
    <Footer key="footer" profile={profile} />,
  ]
    .map((block) => renderToStaticMarkup(block))
    .join("\n") + "\n";
