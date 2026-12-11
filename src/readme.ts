// The README section the profile data writes, between two markers of
// src/readme.template.md, whose other text is written by hand: a graph per kind (assets/*.svg, drawn
// by charts.ts), and the same numbers as text for the portfolio, which reads
// the README and gets no images.
import type { Profile, Usage } from "./profile.ts";

export const START = "<!-- profile:start -->";
export const END = "<!-- profile:end -->";

type Top = { languages: number; technologies: number; packages: number };

const listed = (items: Usage[], top: number, code = false): string =>
  items
    .slice(0, top)
    .map(({ name, repositories }) =>
      `${code ? `\`${name}\`` : name} (${repositories.length})`,
    )
    .join(" · ");

/** The graphs' file names, each with the heading its image is described by. */
export const CHARTS = [
  { file: "languages.svg", kind: "languages", title: "Languages" },
  { file: "technologies.svg", kind: "technologies", title: "Technologies" },
  { file: "packages.svg", kind: "packages", title: "Most used packages" },
] as const;

/** The section, markers included. A kind with nothing to show is left out. */
export const renderSection = (profile: Profile, top: Top): string => {
  const lines = [
    ["Languages", listed(profile.languages, top.languages)],
    ["Technologies", listed(profile.technologies, top.technologies)],
    ["Most used packages", listed(profile.packages, top.packages, true)],
  ]
    .filter(([, items]) => items)
    .map(([label, items]) => `- **${label}:** ${items}`);
  const count = profile.repositories.length;
  const images = CHARTS.filter(({ kind }) => profile[kind].length > 0).map(
    ({ file, title }) => `<img src="assets/${file}" alt="${title}" width="480">`,
  );
  return [
    START,
    ...(images.length ? [images.join("\n"), ""] : []),
    "<details><summary>As text</summary>",
    "",
    ...lines,
    "",
    "</details>",
    "",
    `<sub>How many of my ${count} public ${count === 1 ? "repository uses" : "repositories use"} each, counting those changed since ${profile.activeSince}. Updated ${profile.generatedAt.slice(0, 10)}.</sub>`,
    END,
  ].join("\n");
};

/** The README with `section` in place of the old one, or added at its end if there was none. */
export const replaceSection = (readme: string, section: string): string => {
  const start = readme.indexOf(START);
  const end = readme.indexOf(END);
  if (start >= 0 && end > start)
    return readme.slice(0, start) + section + readme.slice(end + END.length);
  return `${readme.trimEnd()}\n\n${section}\n`;
};
