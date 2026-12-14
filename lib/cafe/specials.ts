import type { Project } from "@/data/portfolio";
import { repoNotes } from "@/data/repo-notes";
import { GITHUB_USERNAME, type GithubRepo } from "@/lib/github";

// "Fresh from the oven": the most recently pushed repos that are not
// already on the menu as drinks (spec 2.4). The general exclusion list is
// applied earlier, in getGithubRepos.

export const SPECIALS_LIMIT = 6;

export function drinkRepoNames(projects: Pick<Project, "repoUrl">[]): string[] {
  const prefix = `https://github.com/${GITHUB_USERNAME}/`.toLowerCase();
  return projects
    .map((p) => p.repoUrl.toLowerCase())
    .filter((url) => url.startsWith(prefix))
    .map((url) => url.slice(prefix.length).split(/[/?#]/)[0].replace(/\.git$/, ""))
    .filter((name) => name.length > 0);
}

// Unparsable dates count as 0 so they sort last instead of yielding NaN.
const timeOf = (iso: string): number => {
  const t = Date.parse(iso);
  return Number.isNaN(t) ? 0 : t;
};

export function selectSpecials(
  repos: GithubRepo[],
  exclude: string[],
  limit = SPECIALS_LIMIT,
): GithubRepo[] {
  const hidden = new Set(exclude.map((n) => n.toLowerCase()));
  return repos
    .filter((r) => !hidden.has(r.name.toLowerCase()))
    .sort((a, b) => timeOf(b.pushedAt) - timeOf(a.pushedAt))
    .slice(0, limit);
}

/**
 * A shelf repo as a project, so it opens the same pop-up as the drinks. The
 * "repo-" prefix keeps its slug clear of the ones in projectsData.
 */
export function specialProject(repo: GithubRepo): Project {
  const note = repoNotes[repo.name.toLowerCase()];
  return {
    id: repo.id,
    title: repo.displayName,
    slug: `repo-${repo.name.toLowerCase()}`,
    pitch: note?.pitch ?? repo.description ?? "Fresh on GitHub. The code has the full story.",
    description: note?.description ?? [],
    techStack: note?.techStack ?? (repo.language ? [repo.language] : []),
    category: note?.category ?? repo.language ?? "Repo",
    role: note?.role ?? "Fresh on GitHub",
    featured: false,
    demoUrl: note?.demoUrl ?? repo.homepage ?? "",
    repoUrl: repo.url,
  };
}
