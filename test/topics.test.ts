import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { replaceTopics } from "../src/github.ts";
import { catalog } from "../src/topics/catalog.ts";
import { changeFor, MAX_TOPICS, topicsFor, type Entry } from "../src/topics/topics.ts";
import { KINDS, SHOWCASE } from "../src/topics/vocabulary.ts";

test("every topic in the vocabulary is a valid GitHub topic, in one list only", () => {
  const all = [SHOWCASE, ...Object.values(KINDS).flat()];
  for (const topic of all) assert.match(topic, /^[a-z0-9]+(?:-[a-z0-9]+)*$/, topic);
  assert.deepEqual(
    all.filter((topic, index) => all.indexOf(topic) !== index),
    [],
    "a topic is in two lists",
  );
});

test("every repository in the catalog gets valid topics, within the limit", () => {
  for (const [name, entry] of Object.entries(catalog)) {
    const topics = topicsFor(name, entry);
    assert.ok(topics.length <= MAX_TOPICS, name);
  }
});

test("puts the topics together in one order: demo, type, language, frameworks, tools, themes", () => {
  const entry: Entry = {
    themes: ["accessibility"],
    tools: ["storybook"],
    frameworks: ["react"],
    language: "typescript",
    type: "web-app",
    demo: true,
  };
  assert.deepEqual(topicsFor("app", entry), [
    "demo",
    "web-app",
    "typescript",
    "react",
    "storybook",
    "accessibility",
  ]);
  assert.deepEqual(topicsFor("tool", { type: ["cli", "github-action"], language: "typescript" }), [
    "cli",
    "github-action",
    "typescript",
  ]);
});

test("refuses more topics than the limit", () => {
  const crowded: Entry = {
    demo: true,
    type: ["cli", "github-action"],
    language: ["typescript", "go"],
    frameworks: ["react", "vite", "express"],
    themes: ["accessibility"],
  };
  assert.throws(() => topicsFor("crowded", crowded), /9 topics, the most is 8/);
});

test("refuses a topic twice", () => {
  const twice = { type: "web-app", language: "typescript", frameworks: ["react", "react"] } as Entry;
  assert.throws(() => topicsFor("twice", twice), /react appears twice/);
});

test("works out what to add and remove, whatever order GitHub keeps them in", () => {
  assert.deepEqual(changeFor("a", ["typescript", "demo"], ["demo", "typescript"]), {
    name: "a",
    status: "same",
    topics: ["demo", "typescript"],
  });
  assert.deepEqual(changeFor("b", ["demo", "javascript", "lint"], ["demo", "typescript", "lint"]), {
    name: "b",
    status: "change",
    topics: ["demo", "typescript", "lint"],
    add: ["typescript"],
    remove: ["javascript"],
  });
});

const realFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = realFetch;
});

test("replaces a repository's topics with one PUT", async () => {
  const sent: { url: string; method?: string; body?: string }[] = [];
  globalThis.fetch = (async (input: string | URL | Request, init?: RequestInit) => {
    sent.push({ url: String(input), method: init?.method, body: String(init?.body) });
    return new Response("{}", { status: 200 });
  }) as typeof fetch;
  await replaceTopics("me", "app", ["demo", "web-app"]);
  assert.deepEqual(sent, [
    {
      url: "https://api.github.com/repos/me/app/topics",
      method: "PUT",
      body: JSON.stringify({ names: ["demo", "web-app"] }),
    },
  ]);
});

test("says why when GitHub refuses the change", async () => {
  globalThis.fetch = (async () => new Response("Must have admin rights", { status: 403 })) as typeof fetch;
  await assert.rejects(replaceTopics("me", "app", []), /403 when setting app's topics/);
});
