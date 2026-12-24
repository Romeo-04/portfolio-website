// ============================================================
// THE STAGE
// ============================================================
// Turns the pinned section into a show: it follows the scroll, changes the
// scene, and conducts the colours (flood.ts), the big words (words.ts), the
// beans (beans/engine.ts) and the toys (acts.ts). The colours and words start
// first; the 3D code is loaded after them, and the show goes on without it.
// ============================================================

import { detectWebGL, wakeGpu } from "@/lib/cafe/mode";
import { createActs, type Acts, type StageControls } from "@/lib/front/acts";
import type { BeanEngine } from "@/lib/front/beans/engine";
import type { Form, PictureName } from "@/lib/front/beans/forms";
import { createFlood, type Flood } from "@/lib/front/flood";
import { CHECKOUT, SCENES, isCup, mouthOf, phoneZone, type FormName, type Place } from "@/lib/front/scenes";
import { toScreen, toWorld, worldWidth, type Point, type View } from "@/lib/front/view";
import { createWords, type Words } from "@/lib/front/words";

/** The shortest time between two scenes, so that fast scrolling does not start seven explosions at once. */
const PAUSE = 420;
const FONT_WAIT = 3000;
const BREW = 1250;
const LONG_HOLD = 0.45;
/** A frame slower than this, on average, makes the picture less sharp. */
const SLOW_FRAME = 0.032;
const LOWEST_RATIO = 0.8;
const EMPTY: Form = { points: [], space: 0.1, aspect: 1 };

const clamp = (v: number, low: number, high: number) => Math.min(high, Math.max(low, v));

export interface StageOptions {
  /** the visitor asked for less motion */
  still: boolean;
  /** called with the id of the scene that the visitor looks at */
  onStop(id: string): void;
}

class Show implements StageControls {
  readonly still: boolean;
  view: View = { width: 1, height: 1, pin: 1, phone: false };
  engine: BeanEngine | null = null;
  visit = 0;

  private readonly abort = new AbortController();
  private readonly section: HTMLElement;
  private readonly pin: HTMLElement;
  private readonly checkout: HTMLElement;
  private readonly gauges: HTMLElement[];
  private readonly canvas: HTMLCanvasElement;
  private readonly font: string;
  private readonly forms = new Map<PictureName, Form>();
  private readonly flood: Flood;
  private readonly words: Words;
  private readonly acts: Acts;

  private current = -1;
  private shown: FormName | null = null;
  private lastChange = 0;
  private timers: ReturnType<typeof setTimeout>[] = [];
  private scrollTimer: ReturnType<typeof setTimeout> | undefined;
  private resizeTimer: ReturnType<typeof setTimeout> | undefined;

  private holder: "mouse" | "button" | "key" | "intro" | null = null;
  private frameId = 0;
  private lastFrame = 0;
  private averageFrame = 0;
  private startedAt = 0;
  private onScreen = true;

  constructor(readonly root: HTMLElement, private readonly options: StageOptions) {
    this.still = options.still;
    const find = <T extends HTMLElement>(selector: string) => root.querySelector<T>(selector)!;
    this.section = find(".stage");
    this.pin = find(".pin");
    this.checkout = find("#checkout");
    this.gauges = [...root.querySelectorAll<HTMLElement>(".gauge")];
    this.font = getComputedStyle(root).getPropertyValue("--font-lilita").trim() || "sans-serif";

    // A canvas keeps its WebGL context for life, so a second start needs a new one.
    const used = find<HTMLCanvasElement>(".beans");
    this.canvas = used.cloneNode() as HTMLCanvasElement;
    used.replaceWith(this.canvas);

    this.flood = createFlood(find<HTMLCanvasElement>(".flood"), SCENES[0], this);
    this.words = createWords(find(".words"), SCENES, this.font, this);
    this.acts = createActs(this, this.abort.signal);
  }

  async start() {
    const style = getComputedStyle(this.root);
    const fonts = Promise.all([
      document.fonts.load(`200px ${this.font}`, "JHEZ CAFÉ×"),
      document.fonts.load(`16px ${style.getPropertyValue("--font-varela")}`),
      document.fonts.load(`700 16px ${style.getPropertyValue("--font-ticket")}`),
    ]).catch(() => null);
    await Promise.race([fonts, new Promise((resolve) => setTimeout(resolve, FONT_WAIT))]);
    if (this.stopped) return;
    this.resize();
    this.listen();
    this.follow();
    await this.loadBeans();
  }

  stop() {
    this.abort.abort();
    cancelAnimationFrame(this.frameId);
    this.timers.forEach(clearTimeout);
    clearTimeout(this.scrollTimer);
    clearTimeout(this.resizeTimer);
    this.acts.stop();
    this.flood.stop();
    this.words.stop();
    this.engine?.dispose();
    this.engine = null;
    this.root.classList.remove("live", "brewing", "flow", "nogl");
  }

  private get stopped() {
    return this.abort.signal.aborted;
  }
  private get scene() {
    return SCENES[this.current];
  }

  // ---------- Where things are ----------------------------------------------

  private sceneElement(id: string) {
    return this.root.querySelector<HTMLElement>(`.scene[data-scene="${id}"]`);
  }

  /** On a phone the picture fills what is left between the title and the ticket. */
  private zone(index: number, share?: number) {
    const { id, phoneBoxes } = SCENES[index];
    const element = this.sceneElement(id);
    const chips = element?.querySelector<HTMLElement>(".chips");
    const covered = (element?.querySelector<HTMLElement>(".ticket, ol")?.offsetHeight ?? 0) + (chips ? chips.offsetHeight + 12 : 0);
    return phoneZone(this.view, phoneBoxes[phoneBoxes.length - 1], covered, share);
  }

  private placeOf(index: number): Place {
    const scene = SCENES[index];
    const zone = (share?: number) => this.zone(index, share);
    if (!isCup(scene)) return scene.place(this.view, zone, this.shown);
    return { ...mouthOf(scene.cup(this.view, zone)), h: 1 };
  }

  private centreOf(index: number): Point {
    const { x, y } = this.placeOf(index);
    return toScreen(this.view, x, y);
  }

  centre() {
    return this.centreOf(this.current);
  }

  fitted(aspect: number): Place {
    const place = this.placeOf(this.current);
    const widest = worldWidth(this.view) * (this.view.phone ? 0.86 : 0.52);
    return { ...place, h: Math.min(place.h, widest / aspect) };
  }

  // ---------- What the acts can do ------------------------------------------

  form(name: FormName) {
    this.shown = name;
    const { engine, scene } = this;
    if (!engine) return;
    engine.exhaust = null;
    engine.drift.x = engine.drift.y = 0;
    if (isCup(scene)) {
      engine.showCup(scene.cup(this.view, (share) => this.zone(this.current, share)));
    } else {
      const form = this.forms.get(name as PictureName) ?? EMPTY;
      const place = this.fitted(form.aspect);
      engine.showPicture(form, place);
      if (name === "rocket" && form !== EMPTY) engine.exhaust = { rate: 0.3, at: { x: place.x, y: place.y - place.h * 0.46 } };
    }
    if (this.still) {
      engine.snap();
      engine.tick(0);
    }
  }

  boom(at: Point, power: number, radius = 0.3) {
    if (this.still) return;
    this.flood.flash(at, this.view.pin * radius, this.scene.pop);
    this.engine?.boom(toWorld(this.view, at.x, at.y), power);
  }

  flash(radius: number, color: string) {
    this.flood.flash(this.centre(), this.view.pin * radius, color);
  }

  later(ms: number, act: () => void) {
    this.timers.push(setTimeout(act, ms));
  }

  // ---------- Scenes ---------------------------------------------------------

  private go(index: number) {
    if (index === this.current) return;
    const old = this.current;
    const first = old < 0;
    const from = this.centreOf(first ? index : old);
    this.release(true);
    this.timers.forEach(clearTimeout);
    this.timers = [];
    this.visit++;
    this.current = index;
    this.lastChange = performance.now();

    const { scene, root } = this;
    root.dataset.scene = scene.id;
    root.style.background = scene.flood;
    for (const element of root.querySelectorAll<HTMLElement>(".scene")) {
      element.classList.toggle("on", element.dataset.scene === scene.id);
    }
    this.acts.enter(scene.id);
    this.shown = scene.form;
    const at = this.centre();
    const spill = scene.spill ? 1 : 0;
    if (first) {
      this.flood.set(scene, at, 0); // the coffee spills when the cup bursts
      this.words.show(index);
      this.form(scene.form);
    } else {
      this.words.leave(old, from);
      this.flood.to(scene, from, spill);
      this.form(scene.form);
      this.boom(from, 23, 0.4);
      this.words.enter(index, at);
    }
    this.layout();
  }

  private layout() {
    const ticket = this.sceneElement(this.scene.id)?.querySelector<HTMLElement>(".ticket");
    this.root.style.setProperty("--tk", `${ticket?.offsetHeight ?? 0}px`);
    this.acts.layout(this.scene.id);
  }

  /** Look where the visitor is on the page, and show that scene. */
  private follow = () => {
    const { pin } = this.view;
    const stage = this.section.getBoundingClientRect();
    const onStage = stage.bottom > 0;
    const atCheckout = this.checkout.getBoundingClientRect().top < window.innerHeight;
    this.onScreen = onStage || atCheckout;
    this.root.classList.toggle("flow", !this.onScreen);
    this.wake();

    const step = (stage.height - pin) / (CHECKOUT - 1);
    let index = clamp(Math.round(-stage.top / step), 0, CHECKOUT - 1);
    if (stage.bottom > pin / 2) this.options.onStop(SCENES[index].id);
    if (atCheckout && !onStage) index = CHECKOUT;
    if (index === this.current) return;
    clearTimeout(this.scrollTimer);
    const since = performance.now() - this.lastChange;
    if (this.current < 0 || since > PAUSE) this.go(index);
    else this.scrollTimer = setTimeout(this.follow, PAUSE - since + 10);
  };

  private resize() {
    const view: View = {
      width: document.documentElement.clientWidth,
      height: this.canvas.clientHeight,
      pin: this.pin.clientHeight,
      phone: window.matchMedia("(max-width: 759px)").matches,
    };
    const old = this.view;
    if (view.width === old.width && view.height === old.height && view.pin === old.pin) return;
    this.view = view;
    this.flood.resize(view);
    this.words.build(view, (id) => this.sceneElement(id)?.querySelector<HTMLElement>(".ticket")?.offsetTop ?? null);
    this.engine?.resize(view);
    if (this.current < 0) return;
    this.words.show(this.current);
    if (this.shown) this.form(this.shown);
    this.flood.centre(this.centre());
    this.layout();
  }

  // ---------- The beans ------------------------------------------------------

  private async loadBeans() {
    const { canvas, font, still, view } = this;
    try {
      if (!detectWebGL()) throw new Error("no WebGL 2");
      const [{ BeanEngine }, { loadForms }] = await Promise.all([
        import("@/lib/front/beans/engine"),
        import("@/lib/front/beans/forms"),
        wakeGpu(),
      ]);
      if (this.stopped) return;
      const engine = new BeanEngine(canvas, { phone: view.phone, still, font });
      this.engine = engine;
      canvas.addEventListener("webglcontextrestored", () => engine.lightRoom(), { signal: this.abort.signal });
      engine.resize(this.view);
      this.curtainUp(engine);
      await loadForms({ beans: engine.beans, phone: view.phone, font }, (name, form) => {
        if (this.stopped) return;
        this.forms.set(name, form);
        if (this.shown === name) this.form(name);
      });
    } catch {
      // No WebGL, or the 3D code did not load. The words, colours and tickets carry on without the beans.
      if (this.stopped) return;
      this.engine = null;
      this.root.classList.add("nogl");
      if (this.scene.spill) this.flood.spill(1);
    }
  }

  /** The cup rises, shakes and bursts. In any other scene the beans grow out of the middle. */
  private curtainUp(engine: BeanEngine) {
    const { scene } = this;
    this.root.classList.add("live");
    this.startedAt = performance.now();
    if (this.still) {
      this.form(this.shown ?? scene.form);
      if (scene.spill) this.flood.spill(1);
    } else if (isCup(scene)) {
      engine.packCup();
      this.form("burst");
      engine.riseCup();
      this.press(this.centre(), "intro");
      this.later(BREW, () => {
        if (this.holder === "intro") this.release();
      });
    } else {
      const { x, y } = this.centre();
      engine.gather(toWorld(this.view, x, y));
      this.form(this.shown ?? scene.form);
    }
    this.acts.beansArrived(scene.id);
    this.wake();
  }

  // ---------- Hold to brew, let go to burst ----------------------------------

  private press(at: Point, holder: NonNullable<Show["holder"]>) {
    const { engine } = this;
    if (!engine || this.still || this.holder) return;
    this.holder = holder;
    engine.grip = engine.form === "burst" ? { ...engine.mouth } : toWorld(this.view, at.x, at.y);
    engine.holding = true;
    this.root.classList.add("brewing");
  }

  private release = (quiet = false) => {
    const { engine } = this;
    if (!this.holder || !engine) return;
    this.holder = null;
    engine.holding = false;
    this.root.classList.remove("brewing");
    const { hold } = engine;
    const at = toScreen(this.view, engine.grip.x, engine.grip.y);
    this.words.squeeze(this.current, 0, at);
    this.setGauges(0);
    if (quiet) return;
    engine.hold = 0;
    this.boom(at, 12 + 24 * hold, 0.25 + 0.45 * hold);
    engine.kickCup(8 * hold);
    if (this.scene.spill) this.flood.spill(1);
    if (hold > LONG_HOLD) this.words.enter(this.current, at, 0);
  };

  private setGauges(pressure: number) {
    for (const gauge of this.gauges) gauge.style.setProperty("--p", pressure.toFixed(3));
  }

  // ---------- The loop -------------------------------------------------------

  private get awake() {
    return this.engine !== null && !this.still && this.onScreen && !document.hidden;
  }

  private wake() {
    if (this.frameId || !this.awake) return;
    this.lastFrame = performance.now();
    this.frameId = requestAnimationFrame(this.frame);
  }

  private frame = (now: number) => {
    this.frameId = 0;
    const { engine } = this;
    if (!engine || !this.awake) return;
    this.frameId = requestAnimationFrame(this.frame);
    const dt = clamp((now - this.lastFrame) / 1000, 0, 0.05);
    this.lastFrame = now;
    engine.tick(dt);
    if (engine.holding) {
      this.setGauges(engine.hold);
      this.words.squeeze(this.current, engine.hold, toScreen(this.view, engine.grip.x, engine.grip.y));
      if (this.scene.spill && this.holder !== "intro") this.flood.spill(1 - engine.hold);
    }
    this.averageFrame = this.averageFrame * 0.98 + dt * 0.02;
    if (this.averageFrame > SLOW_FRAME && now - this.startedAt > 4000 && engine.pixelRatio > LOWEST_RATIO) {
      engine.pixelRatio = Math.max(LOWEST_RATIO, engine.pixelRatio - 0.25);
      this.averageFrame = 0.012;
    }
  };

  // ---------- Events ---------------------------------------------------------

  private listen() {
    const { signal } = this.abort;
    const letGo = () => this.release();
    window.addEventListener("scroll", this.follow, { passive: true, signal });
    document.addEventListener("visibilitychange", () => this.wake(), { signal });
    window.addEventListener(
      "resize",
      () => {
        clearTimeout(this.resizeTimer);
        this.resizeTimer = setTimeout(() => {
          this.resize();
          this.follow();
        }, 120);
      },
      { signal },
    );

    this.root.addEventListener(
      "pointerdown",
      (e) => {
        const target = e.target as Element;
        const free = target.closest(".stage, #checkout") && !target.closest("a, button, .ticket, .receipt");
        if (e.pointerType === "mouse" && e.button === 0 && free) this.press({ x: e.clientX, y: e.clientY }, "mouse");
      },
      { signal },
    );
    for (const event of ["pointerup", "pointercancel", "blur"]) window.addEventListener(event, letGo, { signal });
    window.addEventListener(
      "pointermove",
      (e) => {
        const { engine } = this;
        if (!engine || e.pointerType === "touch") return;
        const at = toWorld(this.view, e.clientX, e.clientY);
        engine.pointer = { ...at, seconds: 0.5 };
        if (this.holder === "mouse" && engine.form !== "burst") engine.grip = at;
      },
      { passive: true, signal },
    );

    for (const gauge of this.gauges) {
      const isPress = (e: KeyboardEvent) => e.key === " " || e.key === "Enter";
      gauge.addEventListener("pointerdown", () => this.press(this.centre(), "button"), { signal });
      gauge.addEventListener("contextmenu", (e) => e.preventDefault(), { signal });
      gauge.addEventListener(
        "keydown",
        (e) => {
          if (!isPress(e)) return;
          e.preventDefault();
          if (!e.repeat) this.press(this.centre(), "key");
        },
        { signal },
      );
      gauge.addEventListener("keyup", (e) => isPress(e) && letGo(), { signal });
    }

    // The tab key can reach a link in a scene that is not on: go there.
    this.pin.addEventListener(
      "focusin",
      (e) => {
        const target = e.target as Element;
        const id = target.closest<HTMLElement>(".scene")?.dataset.scene;
        if (!id || id === this.scene.id || !target.matches(":focus-visible")) return;
        document.getElementById(id)?.scrollIntoView({ behavior: "instant" });
      },
      { signal },
    );
  }
}

/** Starts the show inside `.fp`. Returns the function that ends it. */
export function startStage(root: HTMLElement, options: StageOptions): () => void {
  const show = new Show(root, options);
  void show.start();
  return () => show.stop();
}
