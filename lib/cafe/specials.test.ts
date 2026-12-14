import { describe, expect, it } from "vitest";
import { projectsData } from "@/data/portfolio";
import { repoNotes } from "@/data/repo-notes";
import { drinkRepoNames, selectSpecials, specialProject } from "@/lib/cafe/specials";
import type { GithubRepo } from "@/lib/github";

const repo = (name: string, pushedAt: string): GithubRepo => ({
  id: name.length,
  name,
  displayName: name,
  description: null,
  url: `https://github.com/Romeo-04/${name}`,
  homepage: null,
  language: null,
  topics: [],
  stars: 0,
  forks: 0,
  pushedAt,
});

describe("drinkRepoNames", () => {
  it("takes the user's own repo names from project links, lower-case", () => {
    expect(
      drinkRepoNames([
        { repoUrl: "https://github.com/Romeo-04/Kislap" },
        { repoUrl: "https://github.com/kishiagaytano/archeon" },
        { repoUrl: "" },
      ]),
    ).toEqual(["kislap"]);
  });

  it("keeps only the repo segment when the link has extra path or query", () => {
    expect(
      drinkRepoNames([
        { repoUrl: "https://github.com/Romeo-04/Kislap/tree/main" },
        { repoUrl: "https://github.com/Romeo-04/kislap.git" },
        { repoUrl: "https://github.com/Romeo-04/kislap?tab=readme" },
      ]),
    ).toEqual(["kislap", "kislap", "kislap"]);
  });
});

describe("selectSpecials", () => {
  const repos = [
    repo("old", "2025-01-01T00:00:00Z"),
    repo("kislap", "2026-10-10T00:00:00Z"),
    repo("tessera", "2026-10-04T00:00:00Z"),
    repo("sakto", "2026-09-05T00:00:00Z"),
  ];

  it("shows the most recently pushed first and hides drink repos", () => {
    expect(selectSpecials(repos, ["kislap"]).map((r) => r.name)).toEqual([
      "tessera",
      "sakto",
      "old",
    ]);
  });

  it("respects the limit", () => {
    expect(selectSpecials(repos, [], 2)).toHaveLength(2);
  });

  it("sorts a repo with an unparsable pushedAt after dated repos", () => {
    const withBadDate = [
      repo("broken", "not-a-date"),
      repo("dated", "2026-01-01T00:00:00Z"),
    ];
    expect(selectSpecials(withBadDate, []).map((r) => r.name)).toEqual([
      "dated",
      "broken",
    ]);
  });

  it("returns an empty list when GitHub returned nothing", () => {
    expect(selectSpecials([], ["kislap"])).toEqual([]);
  });
});

describe("specialProject", () => {
  it("uses the repo's note when there is one", () => {
    const p = specialProject(repo("Tessera", "2026-10-10T00:00:00Z"));
    expect(p.slug).toBe("repo-tessera");
    expect(p.pitch).toBe(repoNotes.tessera.pitch);
    expect(p.demoUrl).toBe(repoNotes.tessera.demoUrl);
    expect(p.repoUrl).toBe("https://github.com/Romeo-04/Tessera");
  });

  it("falls back to GitHub's own details for a repo without a note", () => {
    const p = specialProject({ ...repo("brand-new", "2026-10-10T00:00:00Z"), description: "A thing", language: "Go", homepage: "https://example.com" });
    expect(p).toMatchObject({ pitch: "A thing", techStack: ["Go"], category: "Go", demoUrl: "https://example.com", description: [] });
    expect(specialProject(repo("bare", "2026-10-10T00:00:00Z")).pitch).not.toBe("");
  });

  it("keys notes by lower-case name and never clashes with a project's slug", () => {
    for (const name of Object.keys(repoNotes)) {
      expect(name).toBe(name.toLowerCase());
      expect(projectsData.some((p) => p.slug === `repo-${name}`)).toBe(false);
    }
  });
});
