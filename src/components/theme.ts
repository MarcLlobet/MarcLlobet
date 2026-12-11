// Colors that aren't mine: GitHub's. Text and the greys come from Primer, the
// design tokens of github.com (@primer/primitives), read from its light and
// dark theme files; language colors come from Linguist, which GitHub uses for
// the language bar (linguist-languages). Both are read when the build runs.
import fs from "node:fs";
import path from "node:path";
import * as linguist from "linguist-languages";

export type Theme = "light" | "dark";

export type Colors = {
  text: string;
  muted: string;
  /** The "everything else" segment. */
  other: string;
  /** For what has no brand color of its own, such as technologies and packages. */
  palette: string[];
};

const THEMES = path.join(
  import.meta.dirname,
  "..",
  "..",
  "node_modules",
  "@primer",
  "primitives",
  "dist",
  "css",
  "functional",
  "themes",
);

// What Primer calls what the graphs use: the first of its definitions in the file.
const TOKENS = {
  text: "fgColor-default",
  muted: "fgColor-muted",
  other: "bgColor-neutral-emphasis",
  palette: ["blue", "purple", "orange", "green", "pink", "teal"].map(
    (hue) => `display-${hue}-bgColor-emphasis`,
  ),
};

const read = (css: string, token: string): string => {
  const value = css.match(new RegExp(`--${token}:\\s*(#[0-9a-fA-F]{3,8})`))?.[1];
  if (!value) throw new Error(`Primer has no ${token}: its tokens changed, update TOKENS in theme.ts.`);
  return value;
};

const cache = new Map<Theme, Colors>();

export const themeColors = (theme: Theme): Colors => {
  const cached = cache.get(theme);
  if (cached) return cached;
  const css = fs.readFileSync(path.join(THEMES, `${theme}.css`), "utf8");
  const colors = {
    text: read(css, TOKENS.text),
    muted: read(css, TOKENS.muted),
    other: read(css, TOKENS.other),
    palette: TOKENS.palette.map((token) => read(css, token)),
  };
  cache.set(theme, colors);
  return colors;
};

const languages = linguist as unknown as Record<string, { color?: string } | undefined>;

/** The color GitHub gives a language, if it has one. */
export const languageColor = (name: string): string | undefined => languages[name]?.color;

/** A language's own color; anything else takes the next one of the theme's palette. */
export const colorOf = (name: string, index: number, colors: Colors): string =>
  languageColor(name) ?? colors.palette[index % colors.palette.length] ?? colors.other;
