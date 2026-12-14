import CafeShell from "@/components/cafe/cafe-shell";
import QuickOrderMenu from "@/components/menu/quick-order";
import { projectsData } from "@/data/portfolio";
import { drinkRepoNames, selectSpecials, specialProject } from "@/lib/cafe/specials";
import { getGithubRepos } from "@/lib/github";

export default async function Home() {
  const repos = await getGithubRepos();
  // getGithubRepos already drops githubExclude; here we only hide drinks.
  const specials = selectSpecials(repos, drinkRepoNames(projectsData)).map((repo) => ({
    project: specialProject(repo),
    language: repo.language,
  }));
  return (
    <CafeShell specials={specials}>
      <QuickOrderMenu specials={specials.map((s) => s.project)} />
    </CafeShell>
  );
}
