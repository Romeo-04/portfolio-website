// ============================================================
// PICTURES INTO BEANS
// ============================================================
// Turns a drawing, a sprite or a code into a list of coloured points, in a
// box one unit high with 0,0 in the middle. Each point becomes one bean.
// ============================================================

import { EXPO_CODE, MOSQUITO, PICTURES, type Sprite } from "@/lib/front/pictures";
import type { FormName } from "@/lib/front/scenes";

/** Red, green and blue from 0 to 1, in linear light, which is what the 3D engine mixes in. */
export type Rgb = readonly [number, number, number];

export interface FormPoint {
  x: number;
  y: number;
  color: Rgb;
  /** the colour in each of two frames, or null when the frame leaves this spot empty */
  frames?: readonly [Rgb | null, Rgb | null];
}

export interface Form {
  points: FormPoint[];
  /** the distance between neighbours */
  space: number;
  /** width / height */
  aspect: number;
  /** no depth and more room around it, so that a phone can read the code */
  flat?: boolean;
  /** how much larger than usual the beans are */
  fat?: number;
}

export type PictureName = Exclude<FormName, "burst">;

const linear = (channel: number) => {
  const v = channel / 255;
  return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
};
export const toRgb = (hex: string): Rgb => {
  const n = parseInt(hex.slice(1), 16);
  return [linear(n >> 16), linear((n >> 8) & 255), linear(n & 255)];
};

const SOLID = 140;

/** Lays a honeycomb of about `count` points over the solid pixels of an image. */
export function honeycomb(data: ArrayLike<number>, width: number, height: number, count: number): Form {
  const solid = (x: number, y: number) => data[(y * width + x) * 4 + 3] > SOLID;
  let [left, right, top, bottom, area] = [width, -1, height, -1, 0];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (!solid(x, y)) continue;
      area++;
      left = Math.min(left, x);
      right = Math.max(right, x);
      top = Math.min(top, y);
      bottom = Math.max(bottom, y);
    }
  }
  if (!area) return { points: [], space: 0.1, aspect: 1 };
  const step = Math.sqrt(area / (count * 0.866));
  const w = right - left + 1;
  const h = bottom - top + 1;
  const points: FormPoint[] = [];
  for (let row = 0, y = top + step / 2; y <= bottom; y += step * 0.866, row++) {
    for (let x = left + (row % 2 ? step : step / 2); x <= right; x += step) {
      if (!solid(Math.floor(x), Math.floor(y))) continue;
      const i = (Math.floor(y) * width + Math.floor(x)) * 4;
      const color: Rgb = [linear(data[i]), linear(data[i + 1]), linear(data[i + 2])];
      points.push({ x: (x - left - w / 2) / h, y: 0.5 - (y - top) / h, color });
    }
  }
  return { points: shuffle(points), space: step / h, aspect: w / h };
}

/** Mixed, so that beans cross the whole picture on their way to a place. */
function shuffle<T>(list: T[]): T[] {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

/** A two-frame sprite. Each cell becomes `per` by `per` beans. */
export function spriteForm({ palette, frames: [one, two] }: Sprite, per: number): Form {
  const cells: { x: number; y: number; frames: readonly [Rgb | null, Rgb | null] }[] = [];
  const color = (key: string) => (key === "." ? null : toRgb(palette[key]));
  one.forEach((row, y) =>
    [...row].forEach((key, x) => {
      const frames = [color(key), color(two[y][x])] as const;
      if (frames[0] || frames[1]) cells.push({ x, y, frames });
    }),
  );
  const left = Math.min(...cells.map((c) => c.x));
  const top = Math.min(...cells.map((c) => c.y));
  const w = Math.max(...cells.map((c) => c.x)) - left + 1;
  const h = Math.max(...cells.map((c) => c.y)) - top + 1;
  const points: FormPoint[] = [];
  for (const { x, y, frames } of cells) {
    for (let i = 0; i < per * per; i++) {
      points.push({
        x: (x - left + ((i % per) + 0.5) / per - w / 2) / h,
        y: 0.5 - (y - top + (Math.floor(i / per) + 0.5) / per) / h,
        color: (frames[0] ?? frames[1])!,
        frames,
      });
    }
  }
  return { points, space: 1 / h / per, aspect: w / h };
}

/** A QR code. Each dark square becomes `per` by `per` beans. */
export function codeForm(rows: readonly string[], per: number): Form {
  const n = rows.length;
  const color = toRgb("#220c04");
  const points: FormPoint[] = [];
  rows.forEach((row, y) =>
    [...row].forEach((cell, x) => {
      if (cell !== "#") return;
      for (let i = 0; i < per * per; i++) {
        points.push({
          x: (x + ((i % per) + 0.5) / per) / n - 0.5,
          y: 0.5 - (y + (Math.floor(i / per) + 0.5) / per) / n,
          color,
        });
      }
    }),
  );
  return { points, space: 1 / n / per, aspect: 1, flat: true, fat: 1.16 };
}

// ---------- In the browser: draw a picture, then read its pixels -------------

const SIZE = 640;

function drawing(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  return canvas.getContext("2d", { willReadFrequently: true })!;
}
const read = (g: CanvasRenderingContext2D, count: number) => {
  const { width, height } = g.canvas;
  return honeycomb(g.getImageData(0, 0, width, height).data, width, height, count);
};

async function imageForm(src: string, count: number): Promise<Form> {
  const image = new Image();
  image.src = src;
  await image.decode();
  const scale = SIZE / Math.max(image.width, image.height);
  const g = drawing(Math.round(image.width * scale), Math.round(image.height * scale));
  g.drawImage(image, 0, 0, g.canvas.width, g.canvas.height);
  return read(g, count);
}

function textForm(text: string, font: string, count: number): Form {
  const g = drawing(SIZE * 1.6, SIZE);
  g.font = `${SIZE * 0.98}px ${font}`;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.lineJoin = "round";
  g.lineWidth = 58;
  g.strokeStyle = "#7a2406";
  g.fillStyle = "#ffb81c";
  g.strokeText(text, g.canvas.width / 2, SIZE * 0.54);
  g.fillText(text, g.canvas.width / 2, SIZE * 0.54);
  return read(g, count);
}

/** Makes every picture, one after the other, and hands each over as soon as it is ready. */
export async function loadForms(
  { beans, phone, font }: { beans: number; phone: boolean; font: string },
  onReady: (name: PictureName, form: Form) => void,
): Promise<void> {
  const swarm = spriteForm(MOSQUITO, 2);
  onReady("mosquito", swarm.points.length * 2.25 < beans ? spriteForm(MOSQUITO, 3) : swarm);
  onReady("code", codeForm(EXPO_CODE, phone ? 2 : 3));
  const large = phone ? 2050 : 4000;
  const small = phone ? 1800 : 3500;
  const loose = phone ? 1300 : 2700;
  const list: [PictureName, () => Promise<Form> | Form][] = [
    ["map", async () => ({ ...(await imageForm(PICTURES.map, small)), fat: 1.4 })],
    ["sunset", () => imageForm(PICTURES.sunset, large)],
    ["firefly", () => imageForm(PICTURES.firefly, small)],
    ["rocket", () => imageForm(PICTURES.rocket, loose)],
    ["three", () => textForm("3×", font, loose)],
    ["flowers", () => imageForm(PICTURES.flowers, large)],
    ["pool", () => imageForm(PICTURES.pool, large)],
  ];
  for (const [name, make] of list) {
    try {
      onReady(name, await make());
    } catch {
      // One picture that fails to load must not stop the others: its scene keeps its words and its ticket.
    }
  }
}
