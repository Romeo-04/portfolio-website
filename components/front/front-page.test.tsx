import { readdirSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import FrontPage from "@/components/front/front-page";
import { champions } from "@/components/front/stage";
import { championCopy, stops, tutorCopy } from "@/data/front-page";
import {
  achievementsData,
  certificationsData,
  experienceData,
  personalInfo,
  projectsData,
  skillsData,
  type Project,
} from "@/data/portfolio";
import { STAMP_LOGOS } from "@/data/stamp-logos";

const repo: Project = {
  id: 900,
  title: "New Repo",
  slug: "repo-new-repo",
  pitch: "A repo that nobody has written a sticker for yet.",
  description: [],
  techStack: ["TypeScript"],
  category: "Tool",
  role: "Developer",
  featured: false,
  demoUrl: "",
  repoUrl: "https://github.com/example/new-repo",
};

/** The text a visitor reads: curly quotes and entities do not count as a difference. */
const plain = (text: string) =>
  text.replace(/&amp;/g, "&").replace(/&#x27;|’/g, "'").replace(/&quot;|[“”]/g, '"');
const html = plain(renderToStaticMarkup(<FrontPage repos={[repo]} ticketFont="" />));
const words = html.replace(/<[^>]+>/g, "");
const hrefs = [...html.matchAll(/ href="([^"]*)"/g)].map((m) => m[1]);

describe("FrontPage", () => {
  it("has a way to every project", () => {
    for (const p of [...projectsData, repo]) expect(html, p.slug).toContain(`data-project="${p.slug}"`);
    for (const p of projectsData.filter((p) => p.featured)) {
      expect(hrefs).toContain(p.demoUrl);
      if (p.repoUrl) expect(hrefs).toContain(p.repoUrl);
    }
  });

  it("says every role, award, skill and certificate", () => {
    for (const r of experienceData) for (const text of [r.title, r.organization, r.period]) expect(html).toContain(plain(text));
    for (const a of achievementsData) expect(words).toContain(plain(a.event ?? a.title));
    for (const s of skillsData.flatMap((c) => c.skills)) expect(html).toContain(`<li>${s.name}</li>`);
    for (const c of certificationsData) for (const text of [c.title, c.issuer]) expect(html).toContain(plain(text));
  });

  it("puts the title, the year and the logo of each award on its stamp", () => {
    const awards = achievementsData.filter((a) => !champions.includes(a));
    const stamps = html.split('<ul class="stamps">')[1].split("</ul>")[0].split("</li>").slice(0, -1);
    expect(stamps).toHaveLength(awards.length);
    awards.forEach((award, i) => {
      const text = stamps[i].replace(/<[^>]+>/g, "");
      expect(text).toBe(plain([award.title, award.event].filter(Boolean).join(", ") + award.year.replace("A.Y. ", "")));
      expect(award.logo, text).toBeDefined();
      expect(stamps[i]).toContain(`src="/front/stamps/${award.logo}.webp"`);
      expect(stamps[i]).toContain(`alt="${STAMP_LOGOS[award.logo!].name}"`);
    });
  });

  it("puts the photo, the place and the name of each championship on the podium", () => {
    const blocks = html.split('data-scene="wall"')[1].split(/<\/?ol>/)[1].split("</li>").slice(0, -1);
    expect(blocks).toHaveLength(champions.length);
    champions.forEach(({ event }, i) => {
      const { line, photo } = championCopy[event!];
      expect(blocks[i]).toContain(`alt="${plain(photo.alt)}"`);
      expect(blocks[i].replace(/<[^>]+>/g, "")).toBe(`1st ${event}${plain(line)}`);
    });
  });

  it("says each role once: the tutor's in its own room, the others on the roast log", () => {
    const room = (id: string) => html.split(`id="${id}">`)[1].split("</section>")[0];
    expect(experienceData.map((r) => room("roast").split(`<h3>${r.title}</h3>`).length - 1)).toEqual(
      experienceData.map((r) => (r.title === tutorCopy.role ? 0 : 1)),
    );
    expect(room("tutor")).toContain(`<h3>${tutorCopy.role}</h3>`);
    for (const { alt } of tutorCopy.photos) expect(room("tutor")).toContain(`alt="${alt}"`);
  });

  it("ships the photos that the podium uses, and no others", () => {
    const used = champions.map(({ event }) => championCopy[event!].photo.file);
    expect(readdirSync("public/front/champions").sort()).toEqual(used.sort());
  });

  it("ships the logos that the stamps use, and no others", () => {
    const used = new Set(achievementsData.flatMap((a) => (a.logo ? [`${a.logo}.webp`] : [])));
    expect(readdirSync("public/front/stamps").sort()).toEqual([...used].sort());
    expect(Object.keys(STAMP_LOGOS).map((name) => `${name}.webp`).sort()).toEqual([...used].sort());
  });

  it("has every contact link, the résumé and the 3D café", () => {
    const { email, github, linkedin, resumeUrl } = personalInfo;
    for (const href of [`mailto:${email}`, github, linkedin, resumeUrl, "/walk-in"]) expect(hrefs).toContain(href);
  });

  it("has a target for every link inside the page, and no empty link", () => {
    const ids = new Set([...html.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]));
    for (const [id] of stops) expect(ids).toContain(id);
    for (const href of hrefs) {
      expect(href).not.toBe("");
      if (href.startsWith("#")) expect(ids).toContain(href.slice(1));
    }
  });

  it("links a recipe to the café's menu, or to GitHub for a repo", () => {
    expect(hrefs).toContain("/walk-in#epilag");
    expect(hrefs).toContain(repo.repoUrl);
  });

  it("names the project in every link that says only what it does", () => {
    const labels = [...html.matchAll(/<a [^>]*aria-label="([^"]*)"/g)].map((m) => m[1]);
    for (const label of ["Open app: EpiLag-PH", "Visit site: CS Expo 2026 Website", "Play it: Homestead"]) {
      expect(labels).toContain(label);
    }
  });

  it("has one main heading", () => {
    expect(html.match(/<h1/g)).toHaveLength(1);
  });
});
