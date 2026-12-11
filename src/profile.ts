// From the repositories' raw data to the profile: what each language,
// technology and package is used in, counted per repository. Pure functions,
// so the tests can feed them fixtures.

/** What is read from GitHub for one repository. */
export type Repository = {
  name: string;
  url: string;
  description: string | null;
  pushedAt: string;
  fork: boolean;
  archived: boolean;
  topics: string[];
  /** Language → bytes, as GitHub's language bar counts them. */
  languages: Record<string, number>;
  /** The names in its package.json's dependencies and devDependencies. */
  packages: string[];
};

/** One language, technology or package, and the repositories using it. */
export type Usage = { name: string; repositories: string[] };

export type Profile = {
  generatedAt: string;
  user: string;
  /** Repositories changed since this date count; older ones don't. */
  activeSince: string;
  repositories: {
    name: string;
    url: string;
    description: string | null;
    pushedAt: string;
    topics: string[];
    languages: string[];
    technologies: string[];
    packages: string[];
  }[];
  languages: Usage[];
  technologies: Usage[];
  /** Packages that aren't a technology, a piece of one, or in `ignorePackages`. */
  packages: Usage[];
};

type Settings = {
  user: string;
  exclude: readonly string[];
  activeYears: number;
  languageShare: number;
  technologies: Record<string, string>;
  ignorePackages: readonly string[];
};

/** Whether `name` matches `pattern`: exactly, or by prefix when it ends in `*`. */
export const matches = (name: string, pattern: string): boolean =>
  pattern.endsWith("*")
    ? name.startsWith(pattern.slice(0, -1))
    : name === pattern;

/** The technology a package stands for, if it is one. */
export const technologyOf = (
  pkg: string,
  technologies: Record<string, string>,
): string | undefined =>
  Object.entries(technologies).find(([pattern]) => matches(pkg, pattern))?.[1];

/** Languages that are at least `share` of the bytes GitHub counts, largest first. */
const languagesOf = (languages: Record<string, number>, share: number): string[] => {
  const total = Object.values(languages).reduce((sum, bytes) => sum + bytes, 0);
  return Object.entries(languages)
    .filter(([, bytes]) => bytes >= total * share)
    .sort(([, a], [, b]) => b - a)
    .map(([name]) => name);
};

const unique = (names: string[]): string[] => [...new Set(names)];

/** Each name with the repositories that use it: most repositories first, then by name. */
const usage = (perRepository: { name: string; items: string[] }[]): Usage[] => {
  const byItem = new Map<string, string[]>();
  perRepository.forEach(({ name, items }) =>
    unique(items).forEach((item) =>
      byItem.set(item, [...(byItem.get(item) ?? []), name]),
    ),
  );
  return [...byItem]
    .map(([item, repositories]) => ({ name: item, repositories }))
    .sort(
      (a, b) =>
        b.repositories.length - a.repositories.length ||
        a.name.localeCompare(b.name),
    );
};

/** The date `years` years before `now`, as YYYY-MM-DD. */
export const yearsBefore = (now: Date, years: number): string => {
  const date = new Date(now);
  date.setUTCFullYear(date.getUTCFullYear() - years);
  return date.toISOString().slice(0, 10);
};

/** Whether a repository counts: own, not archived, not excluded, changed recently. */
export const isCounted = (
  repository: Pick<Repository, "name" | "fork" | "archived" | "pushedAt">,
  settings: Pick<Settings, "exclude">,
  activeSince: string,
): boolean =>
  !repository.fork &&
  !repository.archived &&
  !settings.exclude.includes(repository.name) &&
  repository.pushedAt.slice(0, 10) >= activeSince;

export const buildProfile = (
  all: Repository[],
  settings: Settings,
  now: Date,
): Profile => {
  const activeSince = yearsBefore(now, settings.activeYears);
  const repositories = all
    .filter((repository) => isCounted(repository, settings, activeSince))
    .sort((a, b) => b.pushedAt.localeCompare(a.pushedAt))
    .map((repository) => ({
      name: repository.name,
      url: repository.url,
      description: repository.description,
      pushedAt: repository.pushedAt,
      topics: repository.topics,
      languages: languagesOf(repository.languages, settings.languageShare),
      technologies: unique(
        repository.packages.flatMap(
          (pkg) => technologyOf(pkg, settings.technologies) ?? [],
        ),
      ),
      packages: [...repository.packages].sort(),
    }));
  const per = (key: "languages" | "technologies" | "packages") =>
    usage(repositories.map((repository) => ({ name: repository.name, items: repository[key] })));
  // The most used packages are the ones no other line already says.
  const isOther = (pkg: string) =>
    technologyOf(pkg, settings.technologies) === undefined &&
    !settings.ignorePackages.some((pattern) => matches(pkg, pattern));
  return {
    generatedAt: now.toISOString(),
    user: settings.user,
    activeSince,
    repositories,
    languages: per("languages"),
    technologies: per("technologies"),
    packages: per("packages").filter(({ name }) => isOther(name)),
  };
};
