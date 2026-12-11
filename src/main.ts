// Reads my repositories from GitHub, writes data/profile.json, the graphs in
// assets/ and README.md, which is this program's output (it is gitignored, and
// built from src/readme.template.md). `--dry-run` prints the section and
// writes nothing. `--mock` answers GitHub's API from src/mocks instead (msw),
// and writes into .dev/ so the real files stay as they are.
//
//   pnpm build [--dry-run] [--mock]
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { config } from "./config.ts";
import { listRepositories, readRepository } from "./github.ts";
import { buildProfile, isCounted, yearsBefore } from "./profile.ts";
import { renderChart } from "./charts.ts";
import { CHARTS, renderSection, replaceSection } from "./readme.ts";

const root = path.join(import.meta.dirname, "..");
const mock = process.argv.includes("--mock");
if (mock) (await import("./mocks/server.ts")).startMocks();

const out = mock ? path.join(root, ".dev") : root;
const DATA = path.join(out, "data", "profile.json");
const README = path.join(out, "README.md");
const TEMPLATE = path.join(import.meta.dirname, "readme.template.md");
const ASSETS = path.join(out, "assets");

const now = new Date();
const since = yearsBefore(now, config.activeYears);
const listed = await listRepositories(config.user);
// Languages and packages are only read for the repositories that count.
const repositories = await Promise.all(
  listed
    .filter((repository) =>
      isCounted({ ...repository, pushedAt: repository.pushed_at }, config, since),
    )
    .map((repository) => readRepository(config.user, repository)),
);
const profile = buildProfile(repositories, config, now);
const section = renderSection(profile, config.top);

console.info(
  `${listed.length} public repositories, ${profile.repositories.length} counted (not forks or archived, changed since ${profile.activeSince}).`,
);
console.info(section);

if (!process.argv.includes("--dry-run")) {
  fs.mkdirSync(path.dirname(DATA), { recursive: true });
  fs.writeFileSync(DATA, `${JSON.stringify(profile, null, 2)}\n`);
  fs.mkdirSync(ASSETS, { recursive: true });
  for (const { file, kind, title } of CHARTS)
    fs.writeFileSync(path.join(ASSETS, file), renderChart(title, profile[kind], config.top[kind]));
  fs.writeFileSync(
    README,
    replaceSection(fs.readFileSync(TEMPLATE, "utf8"), section),
  );
  console.info(`Wrote ${path.relative(root, DATA)}, ${path.relative(root, ASSETS)}/*.svg and ${path.relative(root, README)}.`);
}
