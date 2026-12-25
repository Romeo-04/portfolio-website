// ============================================================
// THE SCENES
// ============================================================
// The seven scenes on the stage, and the checkout at the end of the page:
// their colours, their big word, and where the beans form their picture.
// ============================================================

import { WORLD, worldWidth, type View } from "@/lib/front/view";

/** Everything the beans can turn into. */
export type FormName =
  | "burst"
  | "mosquito"
  | "map"
  | "sunset"
  | "flowers"
  | "pool"
  | "firefly"
  | "code"
  | "rocket"
  | "three";

/** Where a picture stands in the world: its middle and its height. */
export interface Place {
  x: number;
  y: number;
  h: number;
}

/** Where the cup stands: its middle, its size and its lean in radians. */
export interface CupPose {
  x: number;
  y: number;
  size: number;
  lean: number;
}

/** The free space between the title and the ticket on a phone. */
export interface Zone {
  y: number;
  h: number;
  /** the top edge of the ticket */
  bottom: number;
}

/** A line of the big word, in % of the screen. */
export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** A hole in the word where the coffee comes through: after which letter, and how wide in %. */
export interface Gap {
  after: number;
  width: number;
}

type ZoneOf = (share?: number) => Zone;

interface SceneLook {
  id: string;
  word: string;
  flood: string;
  dots: string;
  /** the ring around the flood, and the flash of an explosion */
  pop: string;
  letters: string;
  /** the spill behind the cup; its letters also get a dark outline */
  spill?: string;
  box: Box;
  gap?: Gap;
  phoneBoxes: readonly Box[];
  phoneGap?: Gap;
  /** keep the word above the ticket on a wide screen */
  aboveTicket?: boolean;
  /** what the beans form first */
  form: FormName;
}
export interface CupScene extends SceneLook {
  form: "burst";
  cup(view: View, zone: ZoneOf): CupPose;
}
export interface PictureScene extends SceneLook {
  form: Exclude<FormName, "burst">;
  place(view: View, zone: ZoneOf, shown: FormName | null): Place;
}
export type Scene = CupScene | PictureScene;

const box = (x: number, y: number, w: number, h: number): Box => ({ x, y, w, h });
const INSET = 6;
const TALLEST = 4.4;

/** Moves the title down on a short phone, so it stays clear of the header. */
export const headerRoom = (pin: number) => Math.max(0, 64 - pin * 0.095);

/** The space between the last line of the title and whatever covers `reserved` pixels at the bottom. */
export function phoneZone(view: View, title: Box, reserved: number, share = 1): Zone {
  const top = ((title.y + title.h) / 100) * view.pin + headerRoom(view.pin) + INSET;
  const bottom = view.pin - reserved - 16;
  return {
    y: WORLD / 2 - (WORLD * (top + bottom)) / 2 / view.height,
    h: Math.max(0, Math.min(TALLEST, (WORLD * share * (bottom - top)) / view.height)),
    bottom: WORLD / 2 - (WORLD * bottom) / view.height,
  };
}

const middle = (zone: Zone): Place => ({ x: 0, y: zone.y, h: zone.h });

export const SCENES: readonly Scene[] = [
  {
    id: "top",
    word: "JHEZCAFÉ",
    flood: "#f5330f",
    dots: "#d42205",
    pop: "#ffb81c",
    letters: "#fff1da",
    spill: "#ff8a0f",
    box: box(2, 11, 91, 48),
    gap: { after: 4, width: 27 },
    phoneBoxes: [box(4, 9.5, 92, 17), box(4, 28, 92, 17)],
    phoneGap: { after: 2, width: 30 },
    form: "burst",
    cup: (v, zone) =>
      v.phone
        ? { x: 0.16, y: zone().bottom + 0.62, size: 0.62, lean: -0.1 }
        : { x: -worldWidth(v) * 0.022, y: -2.5, size: 1.26, lean: -0.13 },
  },
  {
    id: "epilag",
    word: "EPILAG",
    flood: "#fff1da",
    dots: "#ffd495",
    pop: "#f5330f",
    letters: "#f5330f",
    box: box(3, 13, 60, 32),
    phoneBoxes: [box(4, 10, 92, 15)],
    aboveTicket: true,
    form: "mosquito",
    place: (v, zone, shown) => {
      if (v.phone) return middle(zone(0.98));
      const map = shown === "map";
      return { x: worldWidth(v) * (map ? 0.222 : 0.235), y: -0.3, h: map ? 8.1 : 6.6 };
    },
  },
  {
    id: "kitako",
    word: "KITAKO",
    flood: "#5b2bc2",
    dots: "#4719a6",
    pop: "#ff7fa8",
    letters: "#ffb81c",
    box: box(53, 13, 39, 33),
    phoneBoxes: [box(4, 10, 92, 14)],
    aboveTicket: true,
    form: "sunset",
    place: (v, zone) =>
      v.phone ? middle(zone(0.98)) : { x: -worldWidth(v) * 0.245, y: -0.15, h: Math.min(6.2, worldWidth(v) * 0.345) },
  },
  {
    id: "kislap",
    word: "KISLAP",
    flood: "#ffb81c",
    dots: "#f79a00",
    pop: "#fff1da",
    letters: "#c91c04",
    box: box(3, 13, 49, 29),
    phoneBoxes: [box(4, 10, 92, 14)],
    aboveTicket: true,
    form: "firefly",
    place: (v, zone) => (v.phone ? middle(zone()) : { x: worldWidth(v) * 0.225, y: -0.35, h: 7.3 }),
  },
  {
    id: "cs-expo-2026",
    word: "CSEXPO",
    flood: "#07753f",
    dots: "#056033",
    pop: "#ffe14d",
    letters: "#ffe14d",
    box: box(53, 12, 39, 32),
    gap: { after: 2, width: 3 },
    phoneBoxes: [box(4, 10, 92, 14)],
    phoneGap: { after: 2, width: 4 },
    aboveTicket: true,
    form: "code",
    place: (v, zone) => (v.phone ? middle(zone(0.74)) : { x: -worldWidth(v) * 0.235, y: 0.15, h: Math.min(6, worldWidth(v) * 0.36) }),
  },
  {
    id: "homestead",
    word: "HOMESTEAD",
    flood: "#2a0f06",
    dots: "#4a1f0d",
    pop: "#ffb81c",
    letters: "#ff7fa8",
    box: box(2.5, 12, 91, 43),
    gap: { after: 4, width: 20 },
    phoneBoxes: [box(4, 10, 92, 13)],
    phoneGap: { after: 4, width: 12 },
    form: "rocket",
    place: (v, zone) => (v.phone ? middle(zone(0.94)) : { x: -worldWidth(v) * 0.045, y: 0.55, h: 6.9 }),
  },
  {
    id: "wall",
    word: "CHAMPION",
    flood: "#ff7fa8",
    dots: "#ff5a8f",
    pop: "#ffb81c",
    letters: "#a51000",
    box: box(3, 12, 90, 36),
    phoneBoxes: [box(4, 10, 92, 14)],
    form: "three",
    // The podium takes the right side, so the picture stands in the corner that it leaves free.
    place: (v, zone) => {
      if (v.phone) return middle(zone(0.86));
      const h = Math.min(3.05, worldWidth(v) * 0.3 - 1.9);
      return { x: 0.25 + h * 0.68 - worldWidth(v) / 2, y: -2.1, h };
    },
  },
  {
    id: "checkout",
    word: "THANKYOU",
    flood: "#f5330f",
    dots: "#d42205",
    pop: "#ffb81c",
    letters: "#fff1da",
    spill: "#ff8a0f",
    box: box(40, 16, 52, 25),
    gap: { after: 5, width: 2 },
    phoneBoxes: [box(4, 14.5, 92, 14)],
    phoneGap: { after: 5, width: 5 },
    form: "burst",
    cup: (v) =>
      v.phone
        ? { x: 0.1, y: -0.75, size: 0.56, lean: 0.12 }
        : { x: -worldWidth(v) * 0.23, y: -2.7, size: 1.12, lean: 0.15 },
  },
];

/** The last scene is the checkout, which is not on the pinned stage. */
export const CHECKOUT = SCENES.length - 1;

export const isCup = (scene: Scene): scene is CupScene => scene.form === "burst";

/** Where the coffee comes out of the cup. The cup is 3.2 units high at size 1. */
export const mouthOf = (cup: CupPose) => ({
  x: cup.x - Math.sin(cup.lean) * 1.6 * cup.size,
  y: cup.y + Math.cos(cup.lean) * 1.6 * cup.size,
});
