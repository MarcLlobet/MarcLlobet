// The GitHub REST endpoints src/github.ts reads, answered from the fixtures,
// with the repository list split into pages so the paging is exercised too.
import { createHash } from "node:crypto";
import { http, HttpResponse } from "msw";
import { repositories } from "./fixtures.ts";

const API = "https://api.github.com";
export const PAGE_SIZE = 4;

/** An answer with its ETag, or a 304 when the request already has this version, as GitHub does. */
const answer = (request: Request, body: string, headers: Record<string, string> = {}) => {
  const etag = `"${createHash("sha1").update(body).digest("hex")}"`;
  return request.headers.get("if-none-match") === etag
    ? new HttpResponse(null, { status: 304, headers: { etag, ...headers } })
    : new HttpResponse(body, { headers: { "content-type": "application/json", etag, ...headers } });
};

const find = (name: string | readonly string[] | undefined) =>
  repositories.find((repository) => repository.name === name);

export const handlers = [
  http.get(`${API}/users/:user/repos`, ({ params, request }) => {
    const url = new URL(request.url);
    const page = Number(url.searchParams.get("page") ?? 1);
    const user = String(params.user);
    const slice = repositories.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
    const body = slice.map(({ name, description, pushedAt, fork = false, archived = false, topics = [] }) => ({
      name,
      html_url: `https://github.com/${user}/${name}`,
      description,
      pushed_at: pushedAt,
      fork,
      archived,
      topics,
    }));
    const next = new URL(url);
    next.searchParams.set("page", String(page + 1));
    const hasNext = page * PAGE_SIZE < repositories.length;
    return answer(request, JSON.stringify(body), hasNext ? { link: `<${next}>; rel="next"` } : {});
  }),

  http.get(`${API}/repos/:user/:name/languages`, ({ params, request }) => {
    const repository = find(params.name);
    return repository ? answer(request, JSON.stringify(repository.languages)) : new HttpResponse(null, { status: 404 });
  }),

  http.get(`${API}/repos/:user/:name/contents/package.json`, ({ params, request }) => {
    const repository = find(params.name);
    return repository?.packageJson
      ? answer(request, JSON.stringify(repository.packageJson))
      : new HttpResponse(null, { status: 404 });
  }),
];
