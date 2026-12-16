# MarcLlobet/MarcLlobet: how the profile README is built

`README.md` is **the output** of this project, not a file written by hand: it is gitignored, built by `pnpm build` and committed by the daily workflow. This file explains how, and why [`docs/github-profile.md`](docs/github-profile.md) says nothing off the shelf does it.

## What it does

```mermaid
flowchart LR
  subgraph fetch ["1 · Fetch"]
    api[("GitHub REST API")]
    msw[/"msw mocks<br/>src/mocks"/]
    gh["github.ts"]
    api -- "build:production" --> gh
    msw -. "build" .-> gh
  end

  subgraph digest ["2 · Calculate and digest"]
    prof["profile.ts<br/>count per repository"]
    json[("data/profile.json")]
    prof --> json
  end

  subgraph svg ["3 · Generate SVG graphs"]
    charts["Breakdown.tsx"]
    assets[/"assets/*.svg"/]
    charts --> assets
  end

  subgraph out ["4 · Place them in the output"]
    render["Readme.tsx<br/> images, text"]
    readme[["README.md"]]
    render --> readme
  end

  gh -- "repositories,<br/>languages, packages" --> prof
  prof --> charts
  prof --> render
  assets -. "referenced by" .-> readme
```

The dotted arrow into `github.ts` is the default: `pnpm build` answers the same requests from fixtures and writes the same files. Only `pnpm build:production` reads the real API.

## The pieces

| Step | Code | What it does |
| --- | --- | --- |
| 1. Fetch | [`src/github.ts`](src/github.ts) | Lists my public repositories, then reads each counted one's languages and `package.json` from the GitHub REST API. It uses `GITHUB_TOKEN`, or the GitHub CLI's login locally (5,000 requests an hour instead of 60). |
| 1. Fetch (dev) | [`src/mocks/`](src/mocks) | [msw](https://mswjs.io) handlers and fixtures for the same three endpoints, including paged results, a fork, an archived and an old repository. Used by every build except `build:production`. |
| 2. Digest | [`src/profile.ts`](src/profile.ts), [`src/config.ts`](src/config.ts) | Drops forks, archived, excluded and inactive repositories, then counts **how many repositories use** each language (from 10% of the code), technology (a list in `config.ts`) and package. Writes `data/profile.json`, which the portfolio reads. |
| 3. Graphs | [`src/components/Breakdown.tsx`](src/components/Breakdown.tsx), [`src/components/theme.ts`](src/components/theme.ts) | A React component in the style of GitHub's sidebar languages, at its sizes (16px heading, 8px stacked bar, 12px legend of dot, name and share): the top 3 (`featured` in `config.ts`) and the rest as one grey "Other". Rendered to one standalone SVG per kind in `assets/`. The colors are GitHub's: text and greys from [Primer](https://primer.style/foundations/primitives) (`@primer/primitives`), language colors from Linguist (`linguist-languages`), both read at build time. The SVG holds Primer's light and dark values as CSS variables and switches with `prefers-color-scheme`, so it follows the system theme, not the one chosen on GitHub. |
| 4. Output | [`src/components/Readme.tsx`](src/components/Readme.tsx) | React components rendered to HTML, which GitHub shows in a `.md` file: the three graphs side by side (stacked on a narrow page), and under a `<details>` "More" the rest of each list (up to `top` in `config.ts`) drawn as the same legend without the bar (`assets/<kind>-more.svg`). |
| Entry | [`src/main.ts`](src/main.ts) | Runs the four steps. |

## Running it

| Command | What it does |
| --- | --- |
| `pnpm build` | msw mocks, replaying `data/profile.json` when it exists; writes `data/`, `assets/` and `README.md`, all gitignored. |
| `pnpm build:production` | Real GitHub API; writes `data/`, `assets/` and `README.md`. The daily workflow does the same. |
| `pnpm topics` · `pnpm topics:production` | The topics plan (see below), from the mocks or from GitHub. Changes nothing. |
| `pnpm topics:apply` | The plan, then applied on GitHub with your `gh` login. |
| `pnpm check` | Everything below, in order. |
| `pnpm tscheck` · `pnpm lint` · `pnpm ts-only` · `pnpm test` | Types, ESLint, no JavaScript files, and the unit tests (one runs against the msw handlers). |

It needs Node 24 (`.nvmrc`) and pnpm. Node strips the TypeScript types itself; [`tsx`](https://tsx.is) (`node --import tsx`) adds the JSX, and React's `renderToStaticMarkup` turns the components into the SVGs and the README.

## CI

| Workflow | When | What it does |
| --- | --- | --- |
| [`check.yml`](.github/workflows/check.yml) | Pull requests, and every push to `main` (a merge) | `pnpm tscheck` (types), `pnpm lint` (ESLint), [`MarcLlobet/ts-only`](https://github.com/MarcLlobet/ts-only) (fails if a JavaScript file is tracked), `pnpm test`, and `pnpm build` from the mocks, so the whole pipeline runs without touching the real API. |
| [`profile.yml`](.github/workflows/profile.yml) | Every day at 06:23 UTC, on every push to `main` (a merge), and by hand (Actions → Profile data → Run workflow) | Restores `.cache/` (GitHub's ETags and answers from the last run), runs `node src/main.ts --production` with the job's `GITHUB_TOKEN`, then commits `data/profile.json`, `assets/` and `README.md` if they changed. They are gitignored, so they are added with `git add -f`. |
| [`topics.yml`](.github/workflows/topics.yml) | Pull requests and pushes to `main` that change `src/topics/`, and by hand | On a pull request, `pnpm topics:production`: the plan in the job summary. After a merge, `pnpm topics:apply` with the `TOPICS_TOKEN` secret; without it, only the plan. |

**The ETag cache.** `github.ts` keeps each answer and its `ETag` in `.cache/github.json`, which the workflow saves and restores with `actions/cache` (a new cache each run, restoring the latest). The next run sends the ETag back; GitHub answers `304`, which doesn't count against the rate limit, and the cached body is used. If the repository list answers `304`, nothing changed on GitHub, so the run stops after that one request and commits nothing. If anything changed, only the repositories that did are fetched again. The data's `generatedAt` moves only when the data does, so a run that changes nothing never commits. The cache is keyed by a hash of `src/` and `pnpm-lock.yaml`, so after a merge that changes the code no old cache is restored and the output is rebuilt even if GitHub has nothing new. The commit the job makes doesn't start it again: pushes made with the job's own token never start workflows. The cache is used only by `build:production`: the mocks need none.

The daily job runs `pnpm install --frozen-lockfile` first, for React and `tsx`. msw is only loaded when `--production` is absent.

## Topics

Every public repository's GitHub topics come from one file, [`src/topics/catalog.ts`](src/topics/catalog.ts), so they follow the same rules everywhere.

```mermaid
flowchart LR
  vocab["vocabulary.ts<br/>the allowed topics, by kind"] --> catalog["catalog.ts<br/>one entry per repository"]
  catalog --> topics["topics.ts<br/>order, limits, the diff"]
  topics --> sync["sync.ts"]
  api[("GitHub")] -- "current topics" --> sync
  sync -- "plan, or PUT /topics" --> api
```

**The rules**, enforced by the types and by `topics.ts`:

| | Rule |
| --- | --- |
| Vocabulary | Only names from [`vocabulary.ts`](src/topics/vocabulary.ts), lowercase with hyphens, using GitHub's own topic names (`nextjs`, not `next-js`). A topic belongs to one kind only. |
| `demo` | Not a kind of project: the switch that puts a repository on the portfolio. `demo: true`. |
| Kinds, in order | `demo`, then **type** (one or two: `web-app`, `cli`…), **language** (one or two), **frameworks**, **tools** (two at most), **themes** (two at most). |
| Limit | Eight topics at most. |
| Archived | Left out: GitHub doesn't let their topics change. |

GitHub shows a repository's topics in alphabetical order, whatever order they're sent in: the order above is how the catalog is written and reviewed, not what visitors see.

To add a repository or change one, edit its entry. A topic that isn't in the vocabulary is a type error: add it to the right list first, so the next repository can reuse it. A public repository missing from the catalog is reported and left as it is.

**The token.** Changing another repository's topics needs administration rights on it, which the job's own `GITHUB_TOKEN` doesn't have. Create a fine-grained personal access token (Settings → Developer settings → Fine-grained tokens) for **All repositories** with **Administration: Read and write**, and save it as the repository secret `TOPICS_TOKEN`.

