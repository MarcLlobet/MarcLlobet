// Compares every public repository's topics on GitHub with the catalog and,
// with --apply, makes GitHub match it. By default GitHub's API is answered
// from src/mocks (msw), like the profile build; --production reads the real
// one. Without --apply it only reports.
//
//   pnpm topics               the plan, from the mocks
//   pnpm topics:production    the plan, from GitHub
//   pnpm topics:apply         the plan, then applied on GitHub (needs a token
//                             that can administer the repositories)
//
// The plan goes to the console and, in a workflow, to the job summary.
import fs from "node:fs";
import process from "node:process";
import { config } from "../config.ts";
import { listRepositories, replaceTopics } from "../github.ts";
import { catalog } from "./catalog.ts";
import { changeFor, topicsFor, type Change } from "./topics.ts";

const production = process.argv.includes("--production") || process.argv.includes("--apply");
// Changing another repository's topics needs a token that can administer it.
// In the workflow that's TOPICS_TOKEN (the job's own token only reaches this
// repository); without it the run only reports. Locally, GITHUB_TOKEN or the
// GitHub CLI's login is used, as for every other request.
if (process.env.TOPICS_TOKEN) process.env.GITHUB_TOKEN = process.env.TOPICS_TOKEN;
const blocked = process.env.CI === "true" && !process.env.TOPICS_TOKEN;
const apply = process.argv.includes("--apply") && !blocked;
if (process.argv.includes("--apply") && blocked)
  console.info(
    "::warning title=Topics::TOPICS_TOKEN isn't set, so nothing is applied. Add a fine-grained token with Administration: write on my repositories as the TOPICS_TOKEN secret.",
  );
if (!production) (await import("../mocks/server.ts")).startMocks();

const repositories = (await listRepositories(config.user)).filter((repository) => !repository.fork);
const byName = new Map(repositories.map((repository) => [repository.name, repository]));

const changes: Change[] = [];
const notes: string[] = [];
for (const [name, entry] of Object.entries(catalog)) {
  const repository = byName.get(name);
  const wanted = topicsFor(name, entry);
  if (!repository) notes.push(`\`${name}\` is in the catalog but isn't one of my public repositories.`);
  else if (repository.archived) notes.push(`\`${name}\` is archived: GitHub doesn't let its topics change.`);
  else changes.push(changeFor(name, repository.topics ?? [], wanted));
}
for (const repository of repositories)
  if (!(repository.name in catalog) && !repository.archived)
    notes.push(`\`${repository.name}\` isn't in the catalog, so its topics are left as they are.`);

const code = (topics: readonly string[]) => topics.map((topic) => `\`${topic}\``).join(" ") || "–";
const pending = changes.filter((change) => change.status === "change");
const summary = [
  `### 🏷️ Topics: ${pending.length === 0 ? "GitHub matches the catalog" : `${pending.length} of ${changes.length} repositories to change`}`,
  "",
  "| Repository | Topics | Add | Remove |",
  "| --- | --- | --- | --- |",
  ...changes.map((change) =>
    change.status === "same"
      ? `| ${change.name} | ${code(change.topics)} | | |`
      : `| **${change.name}** | ${code(change.topics)} | ${code(change.add)} | ${code(change.remove)} |`,
  ),
  ...(notes.length > 0 ? ["", ...notes.map((note) => `- ${note}`)] : []),
].join("\n");

console.info(summary);
if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${summary}\n`);

if (apply) {
  for (const change of pending) {
    await replaceTopics(config.user, change.name, change.topics);
    console.info(`${change.name}: topics set.`);
  }
  console.info(pending.length === 0 ? "Nothing to apply." : `Applied ${pending.length} change(s).`);
}
