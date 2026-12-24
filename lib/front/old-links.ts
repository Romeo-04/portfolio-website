import { projectsData } from "@/data/portfolio";

// Until the front page became the exploding café, "/" was the walk-through
// café, and people shared links to its stations and menu sections. Those
// links still have to land on the same content.

const MOVED: Record<string, string> = {
  storefront: "top",
  "menu-board": "barista",
  "brew-bar": "epilag",
  roastery: "roast",
  "menu-top": "top",
  "menu-drinks": "epilag",
  "menu-shelf": "specials",
  "menu-about": "barista",
  "menu-ingredients": "ingredients",
  "menu-roast-log": "roast",
  "menu-wall": "wall",
  "menu-specials": "specials",
  "menu-find-us": "checkout",
};

/** The id that replaces an old hash on the front page, or null when the hash is current or unknown. */
export function movedTo(hash: string): string | null {
  const key = hash.replace(/^#/, "");
  if (Object.hasOwn(MOVED, key)) return MOVED[key];
  const project = projectsData.find((p) => p.slug === key || `menu-${p.slug}` === key);
  if (!project) return null;
  const target = project.featured ? project.slug : "specials";
  return target === key ? null : target;
}
