// ============================================================
// PROJECT SHEET STORE
// ============================================================
// Which project's pop-up is open, and where it was opened from (the rect
// of the card, cup or link that was clicked), so the sheet can grow out of
// that spot and shrink back into it. Any part of the page can open it: the
// station panel, the Quick Order menu, or a cup or book in the 3D café.
// ============================================================

import { projectsData, type Project } from "@/data/portfolio";

export type Origin = { x: number; y: number; w: number; h: number };
export type SheetState = { slug: string; origin: Origin | null } | null;

const MENU: readonly Project[] = [
  ...projectsData.filter((p) => p.featured),
  ...projectsData.filter((p) => !p.featured),
];
let projects = MENU;

let state: SheetState = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((fn) => fn());

/** Every project with a pop-up, in the order prev/next walks: featured
 *  projects, then the shelf, then the GitHub specials. */
export function sheetProjects(): readonly Project[] {
  return projects;
}

/** Add the GitHub specials, which are only known once the page has loaded. */
export function setSpecials(specials: readonly Project[]): void {
  projects = [...MENU, ...specials];
}

export function getSheet(): SheetState {
  return state;
}

export function subscribeSheet(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/** Open a project's sheet. Unknown slugs are ignored. */
export function openProject(slug: string, origin: Origin | null = null): void {
  if (!projects.some((p) => p.slug === slug)) return;
  state = { slug, origin };
  emit();
}

export function closeProject(): void {
  if (!state) return;
  state = null;
  emit();
}

/** The slug `step` places away from `slug`, wrapping around both ends. */
export function stepSlug(slug: string, step: number): string {
  const i = projects.findIndex((p) => p.slug === slug);
  if (i < 0) return slug;
  const n = projects.length;
  return projects[(((i + step) % n) + n) % n].slug;
}

/** Move the open sheet to a neighbouring project, keeping its origin. */
export function stepProject(step: number): void {
  if (!state) return;
  state = { ...state, slug: stepSlug(state.slug, step) };
  emit();
}

/** The rect of an element, as a sheet origin. */
export function originOf(el: Element | null): Origin | null {
  if (!el) return null;
  const r = el.getBoundingClientRect();
  return { x: r.left, y: r.top, w: r.width, h: r.height };
}
