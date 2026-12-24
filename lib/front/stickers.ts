import { stickerCopy, PAPERS, type Paper, type StickerCopy } from "@/data/front-page";
import type { Project } from "@/data/portfolio";
import { CUTOUTS } from "@/lib/front/shapes";

const LINE_LIMIT = 64;

/** Cuts a long line at a word, so it still fits on a sticker. */
export function shorten(text: string, limit = LINE_LIMIT): string {
  const clean = text.trim().replace(/\.$/, "");
  if (clean.length <= limit) return clean;
  return `${clean.slice(0, limit).replace(/[\s,;:–—-]+\S*$/, "")}…`;
}

/**
 * The sticker for a project. A GitHub repo can show up before anyone writes a
 * line for it, so an unknown one gets its own description, a shape and a paper.
 */
export function stickerFor(project: Pick<Project, "slug" | "pitch">, index: number): StickerCopy {
  const papers = Object.keys(PAPERS) as Paper[];
  return (
    stickerCopy[project.slug] ?? {
      line: shorten(project.pitch),
      shape: CUTOUTS[index % CUTOUTS.length],
      paper: papers[index % papers.length],
    }
  );
}

/** Projects keep the order of stickerCopy, which mixes colours and shapes. Repos without copy come last. */
export function orderStickers<P extends Pick<Project, "slug">>(projects: readonly P[]): P[] {
  const order = Object.keys(stickerCopy);
  const rank = (p: P) => {
    const i = order.indexOf(p.slug);
    return i < 0 ? order.length : i;
  };
  return [...projects].sort((a, b) => rank(a) - rank(b));
}

const WORDS =
  "no one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty".split(" ");

/** "eighteen" for 18. Past twenty it stays a number. */
export const inWords = (n: number): string => WORDS[n] ?? String(n);
export const capital = (word: string): string => word.charAt(0).toUpperCase() + word.slice(1);
