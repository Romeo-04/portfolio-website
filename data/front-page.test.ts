import { describe, expect, it } from "vitest";
import {
  STAGE_STOPS,
  baristaFacts,
  championLines,
  epilagKey,
  roastLines,
  stickerCopy,
  stopCopy,
  stops,
} from "@/data/front-page";
import { aboutData, achievementsData, experienceData, personalInfo, projectsData } from "@/data/portfolio";
import { repoNotes } from "@/data/repo-notes";
import { SCENES } from "@/lib/front/scenes";
import { inWords } from "@/lib/front/stickers";

const NUMBER_WORDS = new Map(Array.from({ length: 19 }, (_, i) => [inWords(i + 2), i + 2]));

/** Every number in a text, written as digits or as a word: "11K" is 11000, "four" is 4. "One" is left out. */
function numbersIn(text: string): number[] {
  const digits = [...text.matchAll(/(\d[\d,]*(?:\.\d+)?)(K\b)?/g)].map(([, n, k]) => Number(n.replaceAll(",", "")) * (k ? 1000 : 1));
  const words = text.toLowerCase().match(/[a-z]+/g) ?? [];
  return [...digits, ...words.flatMap((w) => NUMBER_WORDS.get(w) ?? [])];
}

/** Says which numbers in the short copy are not in the facts it comes from. */
function madeUp(copy: unknown, facts: unknown): number[] {
  const known = new Set(numbersIn(JSON.stringify(facts)));
  return numbersIn(JSON.stringify(copy)).filter((n) => !known.has(n));
}

const project = (slug: string) => projectsData.find((p) => p.slug === slug);

describe("numbersIn", () => {
  it("reads digits, thousands and words", () => {
    expect(numbersIn("Search 11K photos in 353 ms, 1.08 GB, 400+ members, four of 1,200")).toEqual([11000, 353, 1.08, 400, 1200, 4]);
  });
});

describe("front page copy", () => {
  it("has a scene for every featured project, and no other", () => {
    expect(Object.keys(stopCopy).sort()).toEqual(projectsData.filter((p) => p.featured).map((p) => p.slug).sort());
  });

  it("lists the stops of the stage in the order of the scenes", () => {
    const onStage = stops.slice(0, STAGE_STOPS).map(([id]) => id);
    expect(onStage).toEqual(SCENES.slice(0, STAGE_STOPS).map((s) => s.id));
    expect(stops.at(-1)![0]).toBe(SCENES.at(-1)!.id);
  });

  it.each(Object.entries(stopCopy))("uses only numbers from the entry of %s", (slug, copy) => {
    const award = achievementsData.filter((a) => a.description.includes(project(slug)!.title.split(/[: ]/)[0]));
    expect(madeUp(copy, [project(slug), award])).toEqual([]);
  });

  it("shows only awards that are in the entry of KitaKo, with the same place", () => {
    const facts = project("kitako")!.description.join(" ");
    const { event, wins } = stopCopy.kitako.awards;
    expect(facts).toContain(`Won ${inWords(wins.length)} awards at ${event}`);
    for (const { big, small } of wins) {
      expect(facts).toContain(/^\d/.test(big) ? `${small} (${big} place)` : `${big} in ${small}`);
    }
  });

  it.each(Object.entries(stickerCopy))("uses only numbers from the source of the %s sticker", (slug, { line }) => {
    const source = project(slug) ?? repoNotes[slug.replace(/^repo-/, "")];
    expect(source, "a sticker needs a project or a repo note").toBeDefined();
    expect(madeUp(line, source)).toEqual([]);
  });

  it("has a sticker for every project that is not on the stage", () => {
    const missing = projectsData.filter((p) => !p.featured && !stickerCopy[p.slug]).map((p) => p.slug);
    expect(missing).toEqual([]);
  });

  it("has lines for every role, with only the numbers of that role", () => {
    expect(Object.keys(roastLines)).toEqual(experienceData.map((r) => r.title));
    for (const role of experienceData) expect(madeUp(roastLines[role.title], role), role.title).toEqual([]);
  });

  it("writes only about championships that were won", () => {
    const won = achievementsData.filter((a) => a.title === "Champion").map((a) => a.event);
    for (const event of Object.keys(championLines)) expect(won).toContain(event);
  });

  it("counts all 86 provinces on the EpiLag map", () => {
    expect(epilagKey.levels.reduce((sum, [, label]) => sum + parseInt(label), 0)).toBe(86);
  });

  it("shows barista facts that are in the portfolio data", () => {
    const facts = JSON.stringify([personalInfo, aboutData, achievementsData]);
    for (const { big } of baristaFacts) expect(facts).toContain(big);
  });
});
