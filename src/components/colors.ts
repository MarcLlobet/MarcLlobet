// Language colors are GitHub's (Linguist's); anything else gets the next color
// of a fixed palette, so a list always reads the same way.
const LANGUAGES: Record<string, string> = {
  TypeScript: "#3178c6",
  JavaScript: "#f1e05a",
  CSS: "#663399",
  SCSS: "#c6538c",
  HTML: "#e34c26",
  Shell: "#89e051",
  Markdown: "#083fa1",
  Python: "#3572A5",
  MDX: "#fcb32c",
  Vue: "#41b883",
  Svelte: "#ff3e00",
};

const PALETTE = ["#3178c6", "#8250df", "#bf8700", "#1a7f37", "#cf222e", "#0a7ea4"];

/** The "everything else" segment. */
export const OTHER = "#8c959f";

export const colorOf = (name: string, index: number): string =>
  LANGUAGES[name] ?? PALETTE[index % PALETTE.length] ?? OTHER;
