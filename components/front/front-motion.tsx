"use client";

import { useEffect } from "react";
import ProjectSheet from "@/components/cafe/project-sheet";
import type { Project } from "@/data/portfolio";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { openProject, originOf, setSpecials } from "@/lib/cafe/project-sheet";
import { movedTo } from "@/lib/front/old-links";
import { stampCard, startRooms } from "@/lib/front/rooms";
import { startStage } from "@/lib/front/stage";

/** Links from before this front page still have to land on the same content. */
function followOldLink() {
  const id = movedTo(window.location.hash);
  if (!id) return;
  window.history.replaceState(window.history.state, "", `#${id}`);
  document.getElementById(id)?.scrollIntoView({ behavior: "instant" });
}

/** A plain click on a "Recipe" link opens the pop-up here. A click for a new tab follows the link. */
function openRecipe(event: MouseEvent) {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const link = (event.target as Element).closest<HTMLElement>("[data-project]");
  if (!link?.dataset.project) return;
  event.preventDefault();
  openProject(link.dataset.project, originOf(link));
}

/** Brings the front page to life. The content is already in the HTML, so this only adds motion and the pop-up. */
export default function FrontMotion({ repos }: { repos: Project[] }) {
  const reduced = useReducedMotion();

  useEffect(() => setSpecials(repos), [repos]);

  useEffect(() => {
    const root = document.querySelector<HTMLElement>(".fp");
    if (!root) return;
    followOldLink();
    window.addEventListener("hashchange", followOldLink);
    root.addEventListener("click", openRecipe);
    return () => {
      window.removeEventListener("hashchange", followOldLink);
      root.removeEventListener("click", openRecipe);
    };
  }, []);

  useEffect(() => {
    const root = document.querySelector<HTMLElement>(".fp");
    if (!root) return;
    let stops: (() => void)[] = [];
    // React can mount a component twice in a row; the timer makes sure that the show starts once.
    const timer = setTimeout(() => {
      const onStop = stampCard(root);
      stops = [startRooms(root, { still: reduced, onStop }), startStage(root, { still: reduced, onStop })];
    });
    return () => {
      clearTimeout(timer);
      stops.forEach((stop) => stop());
    };
  }, [reduced]);

  return <ProjectSheet reduced={reduced} />;
}
