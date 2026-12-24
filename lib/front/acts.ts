// ============================================================
// THE ACTS
// ============================================================
// What a visitor can play with in each scene: swat the mosquito, search the
// photos, read the sentence, scan the ticket twice, launch the rocket. The
// project links and facts are plain HTML and work without any of this.
// ============================================================

import { doorLines } from "@/data/front-page";
import type { BeanEngine } from "@/lib/front/beans/engine";
import type { FormName, Place } from "@/lib/front/scenes";
import { toScreen, type Point, type View } from "@/lib/front/view";

/** What the stage lets an act do. */
export interface StageControls {
  readonly root: HTMLElement;
  readonly still: boolean;
  readonly view: View;
  /** null until the 3D code has loaded, and for good when there is no WebGL */
  readonly engine: BeanEngine | null;
  /** goes up each time the scene changes, so that a long act can tell that it is over */
  readonly visit: number;
  /** the middle of the picture on screen */
  centre(): Point;
  /** where a picture with this width / height stands in the current scene */
  fitted(aspect: number): Place;
  form(name: FormName): void;
  boom(at: Point, power: number, radius?: number): void;
  flash(radius: number, color: string): void;
  /** Run this later, unless the visitor has left the scene. */
  later(ms: number, act: () => void): void;
}

export interface Acts {
  /** A scene comes on: put its toy back to the start. */
  enter(id: string): void;
  /** The beans are here, after the scene came on. */
  beansArrived(id: string): void;
  /** Line the code card and the laser up with the beans. */
  layout(id: string): void;
  stop(): void;
}

const SWAT_BY_ITSELF = 6500;
const CENTRED = "translate(-50%,-50%)";
const FLY_AWAY = 13;

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));
const jitter = (size: number) => (Math.random() - 0.5) * size;
const pressed = (button: Element) => button.getAttribute("aria-pressed") === "true";

export function createActs(stage: StageControls, signal: AbortSignal): Acts {
  const { root, still } = stage;
  const find = <T extends Element = HTMLElement>(selector: string) => root.querySelector<T>(selector)!;
  const findAll = (selector: string) => [...root.querySelectorAll<HTMLButtonElement>(selector)];
  const onClick = (button: HTMLElement, act: () => void) => button.addEventListener("click", act, { signal });

  /** Calls `step` with 0 to 1 on every frame. Resolves to false when the visitor left the scene. */
  function play(ms: number, step: (k: number) => void): Promise<boolean> {
    const { visit } = stage;
    const start = performance.now();
    return new Promise((resolve) => {
      const frame = (now: number) => {
        if (stage.visit !== visit || signal.aborted) return resolve(false);
        const k = Math.min(1, Math.max(0, (now - start) / ms));
        step(k);
        if (k < 1) requestAnimationFrame(frame);
        else resolve(true);
      };
      requestAnimationFrame(frame);
    });
  }

  // ---------- EpiLag: a flip-flop, a mosquito, a forecast --------------------

  const swatButton = find<HTMLButtonElement>(".swat");
  const alertKey = find(".alert-key");
  const slipper = find<SVGElement>(".slipper");
  const pak = find(".pak");

  async function swat() {
    if (!stage.engine || swatButton.hidden) return;
    const { visit } = stage;
    // A hidden button loses the keyboard focus, so hand it to the link beside it.
    if (document.activeElement === swatButton) swatButton.parentElement?.querySelector("a")?.focus({ preventScroll: true });
    swatButton.hidden = true;
    if (still) {
      stage.form("map");
      alertKey.hidden = false;
      return;
    }
    const at = stage.centre();
    slipper.style.cssText = `display:block;left:${at.x}px;top:${at.y}px;height:${stage.view.pin * (stage.view.phone ? 0.42 : 0.82)}px`;
    const swing = slipper.animate(
      [
        { transform: `${CENTRED} translate(46vw,-95vh) rotate(78deg) scale(1.7)` },
        { transform: `${CENTRED} rotate(16deg) scale(1)`, easing: "steps(1)", offset: 0.34 },
        { transform: `${CENTRED} rotate(16deg) scale(1)`, offset: 0.5 },
        { transform: `${CENTRED} translate(60vw,30vh) rotate(120deg) scale(1.2)` },
      ],
      { duration: 760, easing: "cubic-bezier(.5,0,.9,.6)" },
    );
    swing.onfinish = () => (slipper.style.display = "none");
    await wait(258);
    if (stage.visit !== visit || signal.aborted) return;
    stage.form("map");
    stage.boom(at, 27, 0.62);
    shout(at);
    stage.later(500, () => (alertKey.hidden = false));
  }

  function shout(at: Point) {
    pak.style.cssText = `display:block;left:${at.x}px;top:${at.y}px`;
    const pop = pak.animate(
      [
        { transform: `${CENTRED} scale(.2) rotate(-20deg)` },
        { transform: `${CENTRED} scale(1.15) rotate(-9deg)`, offset: 0.18 },
        { transform: `${CENTRED} scale(1) rotate(-7deg)`, opacity: 1, offset: 0.82 },
        { transform: `${CENTRED} scale(1.7) rotate(4deg)`, opacity: 0 },
      ],
      { duration: 1050 },
    );
    pop.onfinish = () => (pak.style.display = "none");
  }

  const swatLater = () => stage.later(still ? 0 : SWAT_BY_ITSELF, swat);
  onClick(swatButton, swat);

  // ---------- KitaKo: three searches ----------------------------------------

  const chips = findAll(".chips button");
  const query = find(".query");

  function search(chip: HTMLButtonElement) {
    for (const c of chips) c.setAttribute("aria-pressed", String(c === chip));
    query.textContent = chip.textContent;
  }
  for (const chip of chips) {
    onClick(chip, () => {
      search(chip);
      stage.form(chip.dataset.q as FormName);
      stage.boom(stage.centre(), 15, 0.34);
    });
  }

  // ---------- Kislap: read the sentence, get a flower -----------------------

  const words = findAll(".read-line button");
  const award = find(".award");

  function read(word: HTMLButtonElement, on: boolean) {
    word.setAttribute("aria-pressed", String(on));
    word.textContent = (on ? word.dataset.sounds : word.dataset.word) ?? "";
  }
  for (const word of words) {
    onClick(word, () => {
      const on = !pressed(word);
      read(word, on);
      const at = stage.centre();
      const all = words.every(pressed);
      if (all) stage.boom(at, 22, 0.5);
      else if (on) stage.boom({ x: at.x + jitter(120), y: at.y }, 7, 0.16);
      award.classList.toggle("on", all);
    });
  }

  // ---------- CS Expo: the same ticket twice --------------------------------
  // The code is also printed on a card under the beans, so a real phone can read it.

  const scanButton = find<HTMLButtonElement>(".scan");
  const door = find(".door");
  const card = find(".code-card");
  const laser = find(".laser");
  let scans = 0;
  let scanning = false;

  async function scan() {
    if (scanning) return;
    const { engine, visit } = stage;
    if (engine && !still) {
      scanning = true;
      laser.classList.add("on");
      const { y, h } = engine.place;
      await play(850, (k) => {
        engine.laser = y + h * (0.5 - k);
        laser.style.top = `${toScreen(stage.view, 0, engine.laser).y}px`;
      });
      engine.laser = null;
      laser.classList.remove("on");
      scanning = false;
    }
    if (stage.visit !== visit || signal.aborted) return;
    scans++;
    if (scans === 1) {
      door.textContent = doorLines.accepted;
      scanButton.textContent = doorLines.scanAgain;
    } else {
      door.textContent = doorLines.refused;
      stage.boom(stage.centre(), 26, 0.5);
    }
  }
  onClick(scanButton, scan);

  // ---------- Homestead: launch ---------------------------------------------

  let flying = false;

  async function launch() {
    const { engine } = stage;
    if (flying || still || !engine) return;
    flying = true;
    const { drift } = engine;
    const idle = engine.exhaust?.rate ?? 0;
    const burn = (rate: number) => {
      if (engine.exhaust) engine.exhaust.rate = rate;
    };
    const shaken = await play(700, (k) => {
      drift.x = jitter(0.25 * k);
      burn(idle + k * 2.2);
      engine.shake = 0.35 * k;
    });
    if (!shaken) return;
    stage.flash(0.6, "#ff7a1f");
    const gone = await play(1150, (k) => {
      drift.y = FLY_AWAY * k ** 3;
      drift.x = jitter(0.2);
      engine.shake = 0.5 * (1 - k);
    });
    if (!gone || !(await play(450, () => {}))) return;
    const back = await play(1700, (k) => {
      drift.y = FLY_AWAY * (1 - k) ** 2.6;
      drift.x = Math.sin(k * 9) * 0.35 * (1 - k);
    });
    if (!back) return;
    drift.x = drift.y = 0;
    burn(idle);
    engine.shake = 0.25;
    flying = false;
  }
  onClick(find(".launch"), launch);

  // ---------------------------------------------------------------------------

  const start: Record<string, () => void> = {
    epilag() {
      swatButton.hidden = false;
      alertKey.hidden = true;
      if (stage.engine) swatLater();
    },
    kitako: () => search(chips[0]),
    kislap: () => words.forEach((word) => read(word, false)),
    "cs-expo-2026"() {
      scans = 0;
      door.textContent = stage.view.width < 760 ? doorLines.readyOnPhone : doorLines.ready;
      scanButton.textContent = doorLines.scan;
    },
    homestead() {
      flying = false;
    },
  };

  return {
    enter(id) {
      award.classList.remove("on");
      start[id]?.();
    },
    beansArrived(id) {
      if (id === "epilag") swatLater();
    },
    layout(id) {
      const on = id === "cs-expo-2026";
      card.classList.toggle("on", on);
      if (!on) return;
      const { view } = stage;
      const { x, y, h } = stage.fitted(1);
      const at = toScreen(view, x, y);
      const size = toScreen(view, 0, 0).y - toScreen(view, 0, h).y;
      card.style.cssText = `left:${at.x}px;top:${at.y}px;--q:${size}px`;
      laser.style.left = `${at.x - size * 0.62}px`;
      laser.style.width = `${size * 1.24}px`;
    },
    stop() {
      slipper.style.display = pak.style.display = "none";
      laser.classList.remove("on");
      award.classList.remove("on");
    },
  };
}
