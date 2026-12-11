// Reads my repositories from GitHub, writes data/profile.json and the README's
// profile section. `--dry-run` prints the section and writes nothing.
//
//   node src/main.ts [--dry-run]
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { config } from "./config.ts";
import { listRepositories, readRepository } from "./github.ts";
import { buildProfile, isCounted, yearsBefore } from "./profile.ts";
import { renderSection, replaceSection } from "./readme.ts";

const root = path.join(import.meta.dirname, "..");
const DATA = path.join(root, "data", "profile.json");
const README = path.join(root, "README.md");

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
  fs.writeFileSync(README, replaceSection(fs.readFileSync(README, "utf8"), section));
  console.info(`Wrote ${path.relative(root, DATA)} and ${path.relative(root, README)}.`);
}
