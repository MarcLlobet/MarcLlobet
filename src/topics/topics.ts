// A repository's topics, put together from its entry in the catalog in one
// fixed order: demo, type, language, frameworks, tools, themes. And what has
// to change on GitHub to get there.
import { SHOWCASE, type Framework, type Language, type Theme, type Tool, type Topic, type Type } from "./vocabulary.ts";

/** One or two of something: a tuple, so a third doesn't type-check. */
type OneOrTwo<T> = T | readonly [T, T];
type UpToTwo<T> = readonly [] | readonly [T] | readonly [T, T];

export type Entry = {
  /** On my portfolio (MarcLlobet.github.io lists every `demo` repository). */
  demo?: true;
  type: OneOrTwo<Type>;
  language: OneOrTwo<Language>;
  frameworks?: readonly Framework[];
  tools?: UpToTwo<Tool>;
  themes?: UpToTwo<Theme>;
};

/**
 * At most this many topics. GitHub allows 20, but a short list reads better,
 * and the portfolio reads the first 10.
 */
export const MAX_TOPICS = 8;

/** A GitHub topic name: lowercase letters, digits and single hyphens, up to 50 characters. */
const VALID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const list = <T extends Topic>(value: T | readonly T[] | undefined): Topic[] =>
  value === undefined ? [] : Array.isArray(value) ? [...(value as readonly T[])] : [value as T];

/** The repository's topics, in the catalog's order. Throws when the entry breaks a rule. */
export const topicsFor = (name: string, entry: Entry): Topic[] => {
  const topics: Topic[] = [
    ...(entry.demo ? [SHOWCASE as Topic] : []),
    ...list(entry.type),
    ...list(entry.language),
    ...list(entry.frameworks),
    ...list(entry.tools),
    ...list(entry.themes),
  ];
  const repeated = topics.filter((topic, index) => topics.indexOf(topic) !== index);
  if (repeated.length > 0) throw new Error(`${name}: ${repeated.join(", ")} appears twice.`);
  if (topics.length > MAX_TOPICS)
    throw new Error(`${name}: ${topics.length} topics, the most is ${MAX_TOPICS}: ${topics.join(", ")}.`);
  const invalid = topics.filter((topic) => topic.length > 50 || !VALID.test(topic));
  if (invalid.length > 0) throw new Error(`${name}: ${invalid.join(", ")} is not a valid GitHub topic.`);
  return topics;
};

export type Change =
  | { name: string; status: "same"; topics: string[] }
  | { name: string; status: "change"; topics: string[]; add: string[]; remove: string[] };

/** What has to change for a repository to have exactly `wanted` (GitHub's order is ignored). */
export const changeFor = (name: string, current: readonly string[], wanted: readonly string[]): Change => {
  const add = wanted.filter((topic) => !current.includes(topic));
  const remove = current.filter((topic) => !wanted.includes(topic));
  return add.length === 0 && remove.length === 0
    ? { name, status: "same", topics: [...wanted] }
    : { name, status: "change", topics: [...wanted], add, remove };
};
