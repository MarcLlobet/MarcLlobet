// Reading the repositories from GitHub's REST API. Public data only, but a
// token raises the rate limit from 60 requests an hour to 5,000: the workflow
// passes the job's GITHUB_TOKEN, and locally the GitHub CLI's login is used.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import type { Repository } from "./profile.ts";

const API = "https://api.github.com";

/** GITHUB_TOKEN, else the token of `gh auth login`, else none. */
export const findToken = (): string | undefined => {
  if (process.env.GITHUB_TOKEN) return process.env.GITHUB_TOKEN;
  try {
    return execFileSync("gh", ["auth", "token"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim() || undefined;
  } catch {
    return undefined; // no GitHub CLI, or not logged in
  }
};

let token: string | undefined | null = null;
const headers = (accept = "application/vnd.github+json"): Record<string, string> => {
  token = token === null ? findToken() : token;
  return {
    accept,
    "x-github-api-version": "2022-11-28",
    ...(token ? { authorization: `Bearer ${token}` } : {}),
  };
};

// A cache of GitHub's answers by ETag, kept in a file between runs (the workflow
// restores it with actions/cache). A request that sends the ETag back gets a
// 304 when nothing changed, which doesn't count against the rate limit, and the
// cached body stands in for it. Off until loadCache is called.
type Cached = { etag: string; link: string | null; body: string };
const cache = new Map<string, Cached>();
let caching = false;
let fresh = 0;

/** Starts caching, with what `file` held at the end of the last run, if anything. */
export const loadCache = (file: string): void => {
  caching = true;
  fresh = 0;
  cache.clear();
  try {
    const saved = JSON.parse(fs.readFileSync(file, "utf8")) as Record<string, Cached>;
    for (const [key, entry] of Object.entries(saved)) cache.set(key, entry);
  } catch {
    // No cache yet, or an unreadable one: every request is a fresh one.
  }
};

export const saveCache = (file: string): void => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(Object.fromEntries(cache)));
};

/** How many answers since loadCache were new data, not a 304. Zero means nothing changed on GitHub. */
export const freshResponses = (): number => fresh;

const get = async (url: string, accept?: string): Promise<Response> => {
  const key = `${accept ?? ""} ${url}`;
  const cached = caching ? cache.get(key) : undefined;
  const response = await fetch(url, {
    headers: { ...headers(accept), ...(cached ? { "if-none-match": cached.etag } : {}) },
  });
  if (cached && response.status === 304)
    return new Response(cached.body, { status: 200, headers: cached.link ? { link: cached.link } : {} });
  if (response.ok) fresh++;
  if (caching && response.ok && response.headers.has("etag")) {
    const body = await response.text();
    const link = response.headers.get("link");
    cache.set(key, { etag: response.headers.get("etag") ?? "", link, body });
    return new Response(body, { status: 200, headers: link ? { link } : {} });
  }
  if (!response.ok && response.status !== 404) {
    const limited = response.headers.get("x-ratelimit-remaining") === "0";
    const hint = limited
      ? token
        ? " The rate limit is used up; it resets at the time in x-ratelimit-reset."
        : " The rate limit is used up. Set GITHUB_TOKEN or run `gh auth login` for 5,000 requests an hour instead of 60."
      : "";
    throw new Error(`GitHub answered ${response.status} for ${url}.${hint} ${await response.text()}`);
  }
  return response;
};

/** The URL of the next page, from a Link header. */
const nextPage = (link: string | null): string | undefined =>
  link?.match(/<([^>]+)>;\s*rel="next"/)?.[1];

type ApiRepository = {
  name: string;
  html_url: string;
  description: string | null;
  pushed_at: string;
  fork: boolean;
  archived: boolean;
  topics?: string[];
};

/** Every public repository the user owns, with GitHub's metadata only. */
export const listRepositories = async (user: string): Promise<ApiRepository[]> => {
  const pages: ApiRepository[][] = [];
  let url: string | undefined = `${API}/users/${user}/repos?type=owner&per_page=100`;
  while (url) {
    const response = await get(url);
    pages.push((await response.json()) as ApiRepository[]);
    url = nextPage(response.headers.get("link"));
  }
  return pages.flat();
};

/** The names in package.json's dependencies and devDependencies, or none without one. */
export const packagesIn = (packageJson: string): string[] => {
  const { dependencies = {}, devDependencies = {} } = JSON.parse(packageJson) as {
    dependencies?: Record<string, string>;
    devDependencies?: Record<string, string>;
  };
  return [...new Set([...Object.keys(dependencies), ...Object.keys(devDependencies)])];
};

const packagesOf = async (user: string, name: string): Promise<string[]> => {
  const response = await get(
    `${API}/repos/${user}/${name}/contents/package.json`,
    "application/vnd.github.raw+json",
  );
  if (response.status === 404) return [];
  try {
    return packagesIn(await response.text());
  } catch {
    console.warn(`${name}: package.json is not valid JSON, so its packages are not counted.`);
    return [];
  }
};

const languagesOf = async (user: string, name: string): Promise<Record<string, number>> => {
  const response = await get(`${API}/repos/${user}/${name}/languages`);
  return response.status === 404 ? {} : ((await response.json()) as Record<string, number>);
};

/** One repository's languages and packages, added to its metadata. */
export const readRepository = async (
  user: string,
  repository: ApiRepository,
): Promise<Repository> => ({
  name: repository.name,
  url: repository.html_url,
  description: repository.description,
  pushedAt: repository.pushed_at,
  fork: repository.fork,
  archived: repository.archived,
  topics: repository.topics ?? [],
  languages: await languagesOf(user, repository.name),
  packages: await packagesOf(user, repository.name),
});

/**
 * Replaces all of a repository's topics with `names`. Needs a token allowed to
 * administer that repository: the job's own GITHUB_TOKEN only reaches this
 * one, so the Topics workflow passes a personal token (TOPICS_TOKEN).
 */
export const replaceTopics = async (user: string, name: string, names: readonly string[]): Promise<void> => {
  const response = await fetch(`${API}/repos/${user}/${name}/topics`, {
    method: "PUT",
    headers: { ...headers(), "content-type": "application/json" },
    body: JSON.stringify({ names }),
  });
  if (!response.ok)
    throw new Error(`GitHub answered ${response.status} when setting ${name}'s topics. ${await response.text()}`);
};
