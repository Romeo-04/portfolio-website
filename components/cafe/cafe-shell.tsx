"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import SceneBoundary from "@/components/cafe/scene-boundary";
import Hud from "@/components/cafe/hud";
import Intro from "@/components/cafe/intro";
import ProjectSheet from "@/components/cafe/project-sheet";
import ScrollCue from "@/components/cafe/scroll-cue";
import TestimonialSheet from "@/components/cafe/testimonial-sheet";
import StationPanel from "@/components/cafe/station-panel";
import type { SpecialItem } from "@/components/cafe/stations/specials";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { ArrowRight, Close, Cup, MenuIcon } from "@/components/ui/icons";
import { detectWebGL, isPhoneViewport, resolveMode, wakeGpu } from "@/lib/cafe/mode";
import { openProject, originOf, setSpecials } from "@/lib/cafe/project-sheet";
import { openTestimonial } from "@/lib/cafe/testimonial-sheet";
import { goTo, pauseScroll, startScroll } from "@/lib/cafe/scroll";
import { STATIONS, menuTargetForHash, resolveHash } from "@/lib/cafe/stations";

const CafeScene = dynamic(
  async () => {
    const [scene] = await Promise.all([import("@/components/cafe/scene"), wakeGpu()]);
    return scene;
  },
  { ssr: false },
);

// Browser capabilities don't change during a visit, so read them once.
// null on the server: the SSR markup is the menu-as-page, which is also the
// right answer for no-JS visitors.
type Env = { webgl: boolean; phone: boolean };
let env: Env | null = null;
const readEnv = () => (env ??= { webgl: detectWebGL(), phone: isPhoneViewport() });
const noSubscribe = () => () => {};

export default function CafeShell({ children, specials }: { children: ReactNode; specials: SpecialItem[] }) {
  const caps = useSyncExternalStore(noSubscribe, readEnv, () => null);
  const reduced = useReducedMotion();
  const [entered, setEntered] = useState(false);
  const [open, setOpen] = useState(false);
  const [failed, setFailed] = useState(false);
  const [introActive, setIntroActive] = useState(true);
  const [sceneReady, setSceneReady] = useState(false);
  const asideRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(false);
  const wasIntroActive = useRef(true);
  const introShown = useRef(false);
  // Stable: Intro re-runs its report effect when this changes.
  const onIntroActive = useCallback((active: boolean) => {
    if (active) introShown.current = true;
    setIntroActive(active);
  }, []);

  // Hand focus to the Quick Order toggle when the intro closes.
  useEffect(() => {
    if (wasIntroActive.current && !introActive && introShown.current) toggleRef.current?.focus({ preventScroll: true });
    wasIntroActive.current = introActive;
  }, [introActive]);

  // Move focus into the drawer when it opens; hand it back to the toggle on
  // close if it was inside. Not a modal, so no trap. Skips initial mount.
  useEffect(() => {
    if (open) {
      asideRef.current?.focus();
    } else if (
      wasOpen.current &&
      // inert drops focus to <body> in the same commit, so count that too.
      (document.activeElement === document.body || asideRef.current?.contains(document.activeElement))
    ) {
      toggleRef.current?.focus();
    }
    wasOpen.current = open;
  }, [open]);

  // Give the shelf's repos a pop-up too.
  useEffect(() => setSpecials(specials.map((s) => s.project)), [specials]);

  const mode = !caps ? "menu" : failed ? "closed" : resolveMode({ ...caps, entered });
  const inCafe = mode === "cafe";

  useEffect(() => {
    if (!inCafe) return;
    const stop = startScroll({ smooth: !reduced });
    const target = resolveHash(window.location.hash);
    // Wait a frame so Lenis and the layout have measured before jumping.
    const frame = requestAnimationFrame(() => {
      if (target) goTo(target, { immediate: true });
    });
    return () => {
      cancelAnimationFrame(frame);
      stop();
    };
  }, [inCafe, reduced]);

  // The café hides the page scrollbar (see globals.css); the menu page keeps it.
  useEffect(() => {
    if (!inCafe) return;
    document.documentElement.classList.add("in-cafe");
    return () => document.documentElement.classList.remove("in-cafe");
  }, [inCafe]);

  // Freeze scrolling while the intro covers the café.
  useEffect(() => {
    if (!inCafe || !introActive) return;
    pauseScroll(true);
    return () => pauseScroll(false);
  }, [inCafe, introActive]);

  // Menu is the page (phones, no WebGL): honour a deep link by scrolling to
  // the matching menu section.
  useEffect(() => {
    if (inCafe) return;
    const id = menuTargetForHash(window.location.hash);
    if (id) document.getElementById(id)?.scrollIntoView();
  }, [inCafe]);

  useEffect(() => {
    if (!inCafe || introActive) return;
    const onKey = (e: KeyboardEvent) => {
      if (document.querySelector("dialog[open]")) return;
      if (e.key === "Escape") {
        setOpen(false);
        return;
      }
      if (e.key !== "m" && e.key !== "M") return;
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      setOpen((o) => !o);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [inCafe, introActive]);

  // One handler for every "#station" link in the menu: glide the camera in
  // the café, or jump to the matching menu section when the menu is the page.
  function onLinkClick(e: React.MouseEvent) {
    if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    // Any element marked data-project (menu tickets) opens that project's sheet.
    const opener = (e.target as HTMLElement).closest<HTMLElement>("[data-project]");
    if (opener?.dataset.project) {
      e.preventDefault();
      openProject(opener.dataset.project, originOf(opener));
      return;
    }
    const regular = (e.target as HTMLElement).closest<HTMLElement>("[data-testimonial]");
    if (regular?.dataset.testimonial) {
      e.preventDefault();
      openTestimonial(Number(regular.dataset.testimonial), originOf(regular));
      return;
    }
    const link = (e.target as HTMLElement).closest("a");
    const href = link?.getAttribute("href");
    if (!href?.startsWith("#")) return;
    const station = resolveHash(href);
    if (!station) return;
    e.preventDefault();
    history.replaceState(null, "", href);
    if (inCafe) {
      setOpen(false);
      goTo(station, { immediate: reduced });
    } else {
      const id = menuTargetForHash(href);
      if (id) document.getElementById(id)?.scrollIntoView();
    }
  }

  if (!inCafe) {
    return (
      <main onClick={onLinkClick} aria-label="Quick Order menu" className="menu-page">
        {mode === "closed" && (
          <p role="status" className="menu-closed">
            <Cup size={20} /> The café is closed today, so here is the menu.
          </p>
        )}
        {/* In the server's page too, holding its place unseen, so the menu
            doesn't jump down when it appears. */}
        {(!caps || (caps.phone && caps.webgl)) && (
          <button type="button" onClick={() => setEntered(true)} className={`menu-enter md:hidden ${caps ? "" : "invisible"}`}>
            <Cup size={18} /> Step inside the café <ArrowRight />
          </button>
        )}
        <div className="menu-paper">{children}</div>
        <ProjectSheet reduced={reduced} />
        <TestimonialSheet reduced={reduced} />
      </main>
    );
  }

  return (
    <div onClick={onLinkClick}>
      <div inert={introActive}>
      <SceneBoundary onError={() => setFailed(true)}>
        <CafeScene cut={reduced} specials={specials} light={Boolean(caps?.phone)} onReady={() => setSceneReady(true)} />
      </SceneBoundary>
      {/* Scroll track: one viewport of scroll per station. */}
      <div aria-hidden style={{ height: `${STATIONS.length * 100}vh` }} />
      <button
        ref={toggleRef}
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls="quick-order"
        aria-keyshortcuts="M"
        className="hud-button"
      >
        {open ? (
          <>
            <Close size={18} /> Close
          </>
        ) : (
          <>
            <MenuIcon size={18} /> <span className="sm:hidden">Menu</span>
            <span className="hidden sm:inline">Quick order</span>
            <kbd className="hud-kbd">M</kbd>
          </>
        )}
      </button>
      <Hud reduced={reduced} />
      {!introActive && <StationPanel specials={specials} reduced={reduced} />}
      {!introActive && <ScrollCue reduced={reduced} />}
      <aside
        ref={asideRef}
        tabIndex={-1}
        aria-label="Quick Order menu"
        id="quick-order"
        inert={!open}
        className={`menu-drawer ${open ? "is-open" : ""}`}
      >
        <div className="menu-drawer-scroll" data-lenis-prevent>
          {children}
        </div>
      </aside>
      </div>
      <Intro reduced={reduced} ready={sceneReady} onActiveChange={onIntroActive} />
      <ProjectSheet reduced={reduced} />
      <TestimonialSheet reduced={reduced} />
    </div>
  );
}
