// The GitHub REST endpoints src/github.ts reads, answered from the fixtures,
// with the repository list split into pages so the paging is exercised too.
import { http, HttpResponse } from "msw";
import { repositories } from "./fixtures.ts";

const API = "https://api.github.com";
export const PAGE_SIZE = 4;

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
    return HttpResponse.json(body, hasNext ? { headers: { link: `<${next}>; rel="next"` } } : {});
  }),

  http.get(`${API}/repos/:user/:name/languages`, ({ params }) => {
    const repository = find(params.name);
    return repository ? HttpResponse.json(repository.languages) : new HttpResponse(null, { status: 404 });
  }),

  http.get(`${API}/repos/:user/:name/contents/package.json`, ({ params }) => {
    const repository = find(params.name);
    return repository?.packageJson
      ? HttpResponse.text(JSON.stringify(repository.packageJson))
      : new HttpResponse(null, { status: 404 });
  }),
];
