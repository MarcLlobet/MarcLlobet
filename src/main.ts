// Reads my repositories and writes data/profile.json, the graphs in assets/ and
// README.md: this program's output, all gitignored (the workflow commits them
// by force). By default GitHub's API is answered from src/mocks (msw);
// `--production` reads the real one, and keeps GitHub's ETags in .cache/ so that
// a run with nothing new on GitHub stops after one request.
//
//   pnpm build              from the mocks
//   pnpm build:production   from GitHub's API
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { config } from "./config.ts";
import { freshResponses, listRepositories, loadCache, readRepository, saveCache } from "./github.ts";
import { buildProfile, isCounted, yearsBefore, type Profile } from "./profile.ts";
import { renderBreakdown, renderMore } from "./components/Breakdown.tsx";
import { CHARTS, renderReadme, restOf } from "./components/Readme.tsx";

const root = path.join(import.meta.dirname, "..");
const production = process.argv.includes("--production");
if (!production) (await import("./mocks/server.ts")).startMocks();

const DATA = path.join(root, "data", "profile.json");
const README = path.join(root, "README.md");
const ASSETS = path.join(root, "assets");
const CACHE = path.join(root, ".cache", "github.json");

if (production) loadCache(CACHE);

const now = new Date();
const since = yearsBefore(now, config.activeYears);
const listed = await listRepositories(config.user);
// The repository list answered 304 (none of them changed) and the output exists: done.
if (production && freshResponses() === 0 && [DATA, README, ASSETS].every((file) => fs.existsSync(file))) {
  console.info("Nothing new on GitHub since the last run.");
  process.exit(0);
}
// Languages and packages are only read for the repositories that count.
const repositories = await Promise.all(
  listed
    .filter((repository) =>
      isCounted({ ...repository, pushedAt: repository.pushed_at }, config, since),
    )
    .map((repository) => readRepository(config.user, repository)),
);
const built = buildProfile(repositories, config, now);
// The date moves only when the data does, so a run that changes nothing commits nothing.
const previous = fs.existsSync(DATA)
  ? (JSON.parse(fs.readFileSync(DATA, "utf8")) as Profile)
  : undefined;
const profile =
  previous && JSON.stringify({ ...previous, generatedAt: "" }) === JSON.stringify({ ...built, generatedAt: "" })
    ? previous
    : built;
const readme = renderReadme(profile, config);

console.info(
  `${listed.length} public repositories, ${profile.repositories.length} counted (not forks or archived, changed since ${profile.activeSince}).`,
);
console.info(readme);

fs.mkdirSync(path.dirname(DATA), { recursive: true });
fs.writeFileSync(DATA, `${JSON.stringify(profile, null, 2)}\n`);
// Start from an empty folder, so graphs that no longer exist don't stay behind.
fs.rmSync(ASSETS, { recursive: true, force: true });
fs.mkdirSync(ASSETS, { recursive: true });
for (const { name, kind, title } of CHARTS) {
  fs.writeFileSync(
    path.join(ASSETS, `${name}.svg`),
    renderBreakdown(title, profile[kind], config.featured),
  );
  if (restOf(profile[kind], config, kind).length > 0)
    fs.writeFileSync(
      path.join(ASSETS, `${name}-more.svg`),
      renderMore(title, profile[kind], config.featured, config.top[kind]),
    );
}
fs.writeFileSync(README, readme);
console.info(`Wrote ${path.relative(root, DATA)}, ${path.relative(root, ASSETS)}/*.svg and ${path.relative(root, README)}.`);
if (production) saveCache(CACHE);
