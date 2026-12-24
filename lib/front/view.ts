// ============================================================
// SCREEN AND WORLD
// ============================================================
// The beans live in a world that is always 10 units high, with 0,0 in the
// middle of the canvas. These functions translate between that world and
// screen pixels, and they work before (or without) the 3D engine.
// ============================================================

export interface Point {
  x: number;
  y: number;
}

export interface View {
  /** the canvas, in pixels; on a phone it also covers the space under the address bar */
  width: number;
  height: number;
  /** the height of the pinned stage: what is visible with the address bar shown */
  pin: number;
  /** the stacked layout: see STACKED */
  phone: boolean;
}

/** Any screen held upright, or a narrow window, stacks the title, the picture and the ticket. front.css has the same query. */
export const STACKED = "(orientation: portrait), (max-width: 759px) and (min-height: 500px)";

export const WORLD = 10;

export const worldWidth = (v: View) => (WORLD * v.width) / v.height;

export const toScreen = (v: View, x: number, y: number): Point => ({
  x: (x / worldWidth(v) + 0.5) * v.width,
  y: (0.5 - y / WORLD) * v.height,
});

export const toWorld = (v: View, px: number, py: number): Point => ({
  x: (px / v.width - 0.5) * worldWidth(v),
  y: (0.5 - py / v.height) * WORLD,
});
