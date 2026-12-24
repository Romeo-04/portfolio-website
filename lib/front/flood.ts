// ============================================================
// THE FLOOD
// ============================================================
// The colour behind the stage. When the scene changes, the next colour
// splashes out of the last picture and fills the screen. A 2D canvas; it only
// draws while something moves.
// ============================================================

import type { Scene } from "@/lib/front/scenes";
import { seeded } from "@/lib/front/shapes";
import type { Point, View } from "@/lib/front/view";

const TAU = Math.PI * 2;
const SPLASH_MS = 640;
const FLASH_MS = 420;

export interface Flood {
  resize(view: View): void;
  /** Move the middle of the pattern, after the picture moved. */
  centre(at: Point): void;
  /** Change colour at once. `spill` is the size of the spill behind the cup, 0 to 1. */
  set(scene: Scene, at: Point, spill: number): void;
  /** Splash the next colour out of `from`. */
  to(scene: Scene, from: Point, spill: number): void;
  spill(size: number): void;
  flash(at: Point, radius: number, color: string): void;
  stop(): void;
}

/** A splash about one unit wide, with arms and loose drops. */
function splash(arms: number, body: number, seed: number): Path2D {
  const random = seeded(seed);
  const edge: [angle: number, radius: number][] = [];
  const drops: [angle: number, radius: number, size: number][] = [];
  for (let i = 0; i < arms; i++) {
    const a = ((i + (random() - 0.5) * 0.5) / arms) * TAU;
    const tip = 0.78 + random() * 0.22;
    const w = (0.1 + random() * 0.1) * (14 / arms);
    edge.push([a - w * 2.3, body * (0.96 + random() * 0.08)]);
    edge.push([a - w * 0.55, tip * 0.86], [a, tip], [a + w * 0.55, tip * 0.86], [a + w * 2.3, body]);
    if (random() > 0.45) drops.push([a + (random() - 0.5) * 0.12, tip + 0.07 + random() * 0.12, 0.012 + random() * 0.028]);
  }
  const points = edge.map(([a, r]) => ({ x: Math.cos(a) * r, y: Math.sin(a) * r }));
  const n = points.length;
  const mid = (i: number) => {
    const a = points[i % n];
    const b = points[(i + 1) % n];
    return [(a.x + b.x) / 2, (a.y + b.y) / 2] as const;
  };
  const path = new Path2D();
  path.moveTo(...mid(0));
  for (let i = 1; i <= n; i++) path.quadraticCurveTo(points[i % n].x, points[i % n].y, ...mid(i));
  path.closePath();
  for (const [a, r, size] of drops) {
    path.moveTo(Math.cos(a) * r + size, Math.sin(a) * r);
    path.arc(Math.cos(a) * r, Math.sin(a) * r, size, 0, TAU);
  }
  return path;
}

export function createFlood(canvas: HTMLCanvasElement, first: Scene, { still }: { still: boolean }): Flood {
  const g = canvas.getContext("2d")!;
  const shapes = { flood: splash(17, 0.6, 77), spill: splash(19, 0.6, 4242), flash: splash(15, 0.42, 999) };
  let width = 0;
  let height = 0;
  let phone = false;
  let now: Scene = first;
  let next: Scene | null = null;
  let nextFrom: Point = { x: 0, y: 0 };
  let nextStart = 0;
  let ring = "";
  let origin: Point = { x: 0, y: 0 };
  let spill = 0;
  let spillTo = 0;
  let flash: { at: Point; radius: number; color: string; start: number; angle: number } | null = null;
  let frame = 0;

  const draw = () => {
    if (!frame) frame = requestAnimationFrame(paint);
  };

  /** Halftone dots that grow towards the edges. */
  function dots(color: string, at: Point) {
    const step = phone ? 20 : 30;
    const reach = Math.hypot(width, height) * 0.62;
    g.fillStyle = color;
    g.beginPath();
    for (let y = 0, row = 0; y < height + step; y += step * 0.866, row++) {
      for (let x = row % 2 ? step / 2 : 0; x < width + step; x += step) {
        const far = Math.hypot(x - at.x, y - at.y) / reach;
        const size = Math.min(0.62, (far - 0.3) * 0.72) * step;
        if (size <= 1) continue;
        g.moveTo(x + size, y);
        g.arc(x, y, size, 0, TAU);
      }
    }
    g.fill();
  }

  function put(path: Path2D, at: Point, size: number, color: string, angle = 0) {
    if (size <= 0) return;
    g.save();
    g.translate(at.x, at.y);
    g.rotate(angle);
    g.scale(size, size);
    g.fillStyle = color;
    g.fill(path);
    g.restore();
  }

  function paint(time: number) {
    frame = 0;
    g.fillStyle = now.flood;
    g.fillRect(0, 0, width, height);
    dots(now.dots, origin);
    if (now.spill) put(shapes.spill, origin, spill * Math.max(height * 0.62, width * 0.36), now.spill);
    let moving = Math.abs(spillTo - spill) > 0.002;
    spill += (spillTo - spill) * 0.22;

    if (next) {
      const k = Math.min(1, Math.max(0, (time - nextStart) / SPLASH_MS));
      const size = (1 - (1 - k) ** 2.2) * (Math.hypot(width, height) / 0.56);
      put(shapes.flood, nextFrom, size * 1.13 + 10, ring, k * 0.5);
      put(shapes.flood, nextFrom, size + 0.01, next.flood, k * 0.35);
      if (k >= 1) {
        now = next;
        origin = nextFrom;
        next = null;
        spill = 0;
      }
      moving = true;
    }
    if (flash) {
      const k = (time - flash.start) / FLASH_MS;
      if (k < 1) {
        const grow = 0.35 + 0.65 * (1 - (1 - k) ** 3);
        put(shapes.flash, flash.at, flash.radius * grow * (k > 0.7 ? 1 - (k - 0.7) * 2.2 : 1), flash.color, flash.angle);
        moving = true;
      } else flash = null;
    }
    if (moving) draw();
  }
  canvas.addEventListener("contextrestored", draw);

  return {
    resize(view) {
      width = canvas.width = view.width;
      height = canvas.height = view.height;
      phone = view.phone;
      draw();
    },
    centre(at) {
      origin = nextFrom = at;
      draw();
    },
    set(scene, at, size) {
      now = scene;
      next = null;
      origin = at;
      spillTo = size;
      if (still) spill = size;
      draw();
    },
    to(scene, from, size) {
      if (still) return this.set(scene, from, size);
      if (next) {
        now = next;
        origin = nextFrom;
      }
      ring = scene.pop;
      spillTo = size;
      next = scene;
      nextFrom = from;
      nextStart = performance.now();
      draw();
    },
    spill(size) {
      spillTo = size;
      draw();
    },
    flash(at, radius, color) {
      if (still) return;
      flash = { at, radius, color, start: performance.now(), angle: Math.random() * TAU };
      draw();
    },
    stop() {
      cancelAnimationFrame(frame);
      canvas.removeEventListener("contextrestored", draw);
    },
  };
}
