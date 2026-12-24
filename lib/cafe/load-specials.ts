import { projectsData } from "@/data/portfolio";
import { drinkRepoNames, selectSpecials, specialProject } from "@/lib/cafe/specials";
import { getGithubRepos } from "@/lib/github";

/** The specials shelf, fetched from GitHub. Every page that shows it loads it here, so the lists match. */
export async function loadSpecials() {
  const repos = await getGithubRepos();
  // getGithubRepos already drops githubExclude; here we only hide drinks.
  return selectSpecials(repos, drinkRepoNames(projectsData)).map((repo) => ({
    project: specialProject(repo),
    language: repo.language,
  }));
}
