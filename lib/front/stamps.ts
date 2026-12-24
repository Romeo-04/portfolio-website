// ============================================================
// STAMPS
// ============================================================
// Where the logo sticker sits on a stamp, in a 100 by 100 box. The words
// start at STAMP_WORDS, so every logo ends above that line.
// ============================================================

import { seeded } from "@/lib/front/shapes";

export const STAMP_WORDS = 53;
/** The radius of the dashed ring. */
export const STAMP_RING = 39.5;
/** How far the white edge of the sticker reaches past the logo. */
export const STICKER_EDGE = 2.4;

const WIDEST = 66;
const TALLEST = 48;
/** Logos of every shape cover about the same area, so none looks more important. */
const AREA = 1850;

export interface Place {
  left: number;
  top: number;
  width: number;
  height: number;
}

const round = (v: number) => Math.round(v * 100) / 100;

/** `size` is in any unit; `lean` is how far the sticker is turned, in degrees. */
export function placeLogo([w, h]: readonly [number, number], lean: number): Place {
  const scale = Math.min(WIDEST / w, TALLEST / h, Math.sqrt(AREA / (w * h)));
  const width = w * scale;
  const height = h * scale;
  // A turned sticker reaches lower than its own height, so measure the turned box.
  const a = (Math.abs(lean) * Math.PI) / 180;
  const reach = (width * Math.sin(a) + height * Math.cos(a)) / 2 + STICKER_EDGE;
  const middle = Math.min(27, STAMP_WORDS - reach);
  return { left: round(50 - width / 2), top: round(middle - height / 2), width: round(width), height: round(height) };
}

export interface Drop {
  x: number;
  y: number;
  r: number;
}

/** Drops thrown up and out of a splash that is centred on (50, middle), wider than high to stay clear of the stamp above. */
export function spray(seed: number, count: number, middle: number): Drop[] {
  const random = seeded(seed);
  return Array.from({ length: count }, (_, i) => {
    const angle = Math.PI * (1.08 + (i / (count - 1)) * 0.84) + (random() - 0.5) * 0.2;
    const force = random();
    return {
      x: round(50 + Math.cos(angle) * (38 + force * 8)),
      y: round(middle + Math.sin(angle) * (36 + force * 4)),
      r: round(0.7 + random() * 1.5),
    };
  });
}
