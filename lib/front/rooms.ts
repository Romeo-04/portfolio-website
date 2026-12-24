// ============================================================
// THE ROOMS, IN MOTION
// ============================================================
// Everything below the stage arrives with a bang the first time it is seen,
// the order tickets swing with the scroll, and the stickers peel off.
// ============================================================

const ARRIVES = ".bang, .pop, .hang, .receipt";
const SWINGS = ".hang, .badge";
const SWING_MOST = 9;

/** The card at the right edge: one stamp for each stop that the visitor has reached. */
export function stampCard(root: HTMLElement): (id: string) => void {
  const stamps = [...root.querySelectorAll<HTMLAnchorElement>(".stamp-card a")];
  let current = "";
  return (id) => {
    if (id === current) return;
    current = id;
    for (const stamp of stamps) {
      const here = stamp.hash === `#${id}`;
      if (here) {
        stamp.classList.add("got");
        stamp.setAttribute("aria-current", "true");
      } else stamp.removeAttribute("aria-current");
    }
  };
}

function arrive(root: HTMLElement): () => void {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting) continue;
        target.classList.add("seen");
        observer.unobserve(target);
      }
    },
    { rootMargin: "0px 0px -12% 0px" },
  );
  root.querySelectorAll(ARRIVES).forEach((element) => observer.observe(element));
  return () => observer.disconnect();
}

/** Reports the room in the middle of the screen. The stage reports its own scenes. */
function watchRooms(root: HTMLElement, onStop: (id: string) => void): () => void {
  const observer = new IntersectionObserver(
    (entries) => {
      const room = entries.find((entry) => entry.isIntersecting);
      if (room) onStop(room.target.id);
    },
    { rootMargin: "-50% 0px -50% 0px" },
  );
  root.querySelectorAll("main > section[id]").forEach((room) => observer.observe(room));
  return () => observer.disconnect();
}

/** The order tickets and the badge swing with the speed of the scroll. */
function swing(root: HTMLElement, signal: AbortSignal) {
  const hanging = [...root.querySelectorAll<HTMLElement>(SWINGS)];
  const set = (sway: number) => hanging.forEach((element) => element.style.setProperty("--sway", sway.toFixed(2)));
  let speed = 0;
  let last = window.scrollY;
  let moving = false;
  const frame = () => {
    speed = speed * 0.9 + (window.scrollY - last) * 0.02;
    last = window.scrollY;
    moving = Math.abs(speed) > 0.02 && !signal.aborted;
    set(moving ? Math.min(SWING_MOST, Math.max(-SWING_MOST, speed)) : 0);
    if (moving) requestAnimationFrame(frame);
  };
  window.addEventListener(
    "scroll",
    () => {
      if (moving) return;
      moving = true;
      requestAnimationFrame(frame);
    },
    { passive: true, signal },
  );
}

/** A mouse or a pen can drag a sticker. Touch keeps scrolling the page. */
function peel(root: HTMLElement, signal: AbortSignal) {
  let top = 5;
  for (const sticker of root.querySelectorAll<HTMLElement>(".sticker")) {
    let moved = { x: 0, y: 0 };
    let grab: { x: number; y: number } | null = null;
    const drop = () => {
      grab = null;
      sticker.classList.remove("held");
    };
    sticker.addEventListener(
      "pointerdown",
      (e) => {
        if (e.pointerType === "touch" || e.button !== 0 || (e.target as Element).closest("a")) return;
        e.preventDefault();
        grab = { x: e.clientX - moved.x, y: e.clientY - moved.y };
        sticker.setPointerCapture(e.pointerId);
        sticker.classList.add("held");
        sticker.style.zIndex = String(++top);
      },
      { signal },
    );
    sticker.addEventListener(
      "pointermove",
      (e) => {
        if (!grab) return;
        moved = { x: e.clientX - grab.x, y: e.clientY - grab.y };
        sticker.style.translate = `${moved.x}px ${moved.y}px`;
      },
      { signal },
    );
    sticker.addEventListener("pointerup", drop, { signal });
    sticker.addEventListener("pointercancel", drop, { signal });
  }
}

/** The phone menu closes after a choice, a tap outside it, or Escape. */
function foldMenu(root: HTMLElement, signal: AbortSignal) {
  const menu = root.querySelector<HTMLDetailsElement>(".fold");
  if (!menu) return;
  root.addEventListener(
    "click",
    (e) => {
      const target = e.target as Element;
      if (!menu.contains(target) || target.closest("a")) menu.open = false;
    },
    { signal },
  );
  document.addEventListener(
    "keydown",
    (e) => {
      if (e.key !== "Escape" || !menu.open) return;
      menu.open = false;
      menu.querySelector("summary")?.focus();
    },
    { signal },
  );
}

/** Starts everything below the stage. Returns the function that ends it. */
export function startRooms(root: HTMLElement, { still, onStop }: { still: boolean; onStop: (id: string) => void }): () => void {
  const abort = new AbortController();
  const ends = [arrive(root), watchRooms(root, onStop)];
  foldMenu(root, abort.signal);
  peel(root, abort.signal);
  if (!still) swing(root, abort.signal);
  return () => {
    abort.abort();
    ends.forEach((end) => end());
  };
}
