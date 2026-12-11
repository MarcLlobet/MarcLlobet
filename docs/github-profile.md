# What a GitHub profile can show, and why this repository generates its own data

This repository is the profile README at [github.com/MarcLlobet](https://github.com/MarcLlobet). Before adding generated data to it, this page records what GitHub already offers, what existing tools do, and why none of them gives what the profile needs: **the languages, technologies and packages used across my own repositories, counted per repository.**

## What the profile page renders

The README of the public repository named like the user (`MarcLlobet/MarcLlobet`) is shown at the top of the profile. It supports:

| Kind | Notes |
| --- | --- |
| GitHub Flavored Markdown | Headings, lists, tables, task lists, footnotes, alerts (`> [!NOTE]`), code blocks with highlighting, math (`$…$`), emoji. |
| A subset of HTML | `<details>`/`<summary>`, `<picture>` with `prefers-color-scheme` for light and dark images, `align`, `width`/`height` on images. No `<script>`, `<style>`, `<iframe>` or forms. |
| Images | PNG, JPG, GIF, WebP (animated too) and SVG, including CSS and SMIL animations inside the SVG. Served through GitHub's image proxy. |
| Video | mp4/mov uploaded through the web editor. |
| Rendered formats | Mermaid diagrams, GeoJSON/TopoJSON maps, STL 3D models. |

Outside the README, the profile also shows up to six **pinned repositories**, the bio, status, website and social links, the contribution graph, achievements and highlights.

## What GitHub already knows about the repositories

| Data | Where | Why it isn't enough |
| --- | --- | --- |
| Languages, in bytes | The language bar of each repository (Linguist), `GET /repos/{owner}/{repo}/languages` | Per repository only, and in bytes: a Next.js project can read as mostly CSS. Frameworks and packages are not languages. |
| Topics | Each repository's settings, `GET /users/{user}/repos` | Written by hand. |
| Dependencies | The dependency graph of each repository | Per repository only, and transitive dependencies included. The synchronous SBOM export (`GET /repos/{owner}/{repo}/dependency-graph/sbom`) is [closed down since 13 November 2026](https://docs.github.com/en/rest/dependency-graph/sboms); its replacement is an asynchronous report per repository. |

GitHub does not aggregate any of this across a user's repositories.

## What existing tools do

| Tool | What it computes | Why it doesn't fit |
| --- | --- | --- |
| [github-readme-stats](https://github.com/anuraghazra/github-readme-stats), *Top languages* card | Languages across your own non-fork repositories, ranked by `bytes^size_weight × repos^count_weight` (bytes only by default), first 100 repositories | Languages only, no frameworks or packages. An image from a public instance that its own README calls best-effort and rate-limited. |
| [lowlighter/metrics](https://github.com/lowlighter/metrics), [*languages* plugin](https://github.com/lowlighter/metrics/blob/master/source/plugins/languages/README.md) | Languages from GitHub's data, or in depth by cloning and running Linguist on your commits | Languages only, as an SVG image. |
| [profile_stack](https://github.com/Matt-Gleich/profile_stack) | A table of technologies and the projects using each | The technologies and projects are written by hand in a `stack.yml`. |
| [stacksync](https://github.com/benjamindotdev/stacksync) | Technologies from one repository's `package.json`, lockfiles and files | One repository at a time, run from inside it. |
| [@specfy/stack-analyser](https://github.com/specfy/stack-analyser) | 700+ technologies from one repository's files | One repository (or folder) at a time; a library to build on, not a profile tool. |

None aggregates the technologies and packages of all of a user's repositories, counted per repository.

## What this repository generates

`src/` is a small TypeScript program with no runtime dependencies. Once a month, and whenever it is run by hand, the [Profile data workflow](../.github/workflows/profile.yml):

1. lists my public repositories, without forks or archived ones, changed in the last few years;
2. reads each one's languages, and the dependencies in its `package.json`;
3. counts, for each language, technology and package, **how many repositories use it**, not how many bytes. A language counts in a repository only when it is at least 10% of its code, so a stray script or HTML page doesn't;
4. writes [`data/profile.json`](../data/profile.json), which the portfolio can read, and builds `README.md` from [`src/readme.template.md`](../src/readme.template.md): the generated section goes between `<!-- profile:start -->` and `<!-- profile:end -->`. `README.md` is the program's output, so it is gitignored; the workflow adds it by force.

Which packages count as a *technology* (React, Next.js, Vite…) is a list in [`src/config.ts`](../src/config.ts): the list decides what is shown, and the repositories decide the order. Pieces of a technology (`react-dom`, `@vitejs/plugin-react`…) map to it too.

The *most used packages* line lists the rest: packages that aren't a technology or a piece of one, nor in `ignorePackages` (types, `typescript` itself, and lint and format tooling, which nearly every repository has). Each repository's entry in the JSON still keeps all its packages.
