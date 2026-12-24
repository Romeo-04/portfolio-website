// ============================================================
// CUT-OUT SHAPES
// ============================================================
// SVG paths for the stickers, stamps, badges and drips on the front page.
// Each one is drawn in a 100 by 100 box. "Random" edges come from a seed,
// so the server and the browser always draw the same shape.
// ============================================================

const TAU = Math.PI * 2;
type Point = readonly [number, number];

/** A repeatable random source: the same seed gives the same numbers. */
export function seeded(seed: number): () => number {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

const n1 = (v: number) => v.toFixed(1);
const polar = (angle: number, radius: number): Point => [50 + Math.cos(angle) * radius, 50 + Math.sin(angle) * radius];
const at = (p: Point) => `${n1(p[0])},${n1(p[1])}`;

/** A closed curve that rounds off every corner of `points`. */
function smooth(points: readonly Point[]): string {
  const n = points.length;
  const middle = (i: number): Point => {
    const a = points[i % n];
    const b = points[(i + 1) % n];
    return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  };
  let d = `M${at(middle(0))}`;
  for (let i = 1; i <= n; i++) d += `Q${at(points[i % n])} ${at(middle(i))}`;
  return `${d}Z`;
}

export function scallop(bumps = 14, radius = 45, depth = 5): string {
  const points: Point[] = [];
  for (let i = 0; i < bumps * 2; i++) points.push(polar((i / bumps / 2) * TAU, i % 2 ? radius - depth : radius + depth));
  return smooth(points);
}

function burst(random: () => number): string {
  const spikes = 15;
  let d = "";
  for (let i = 0; i < spikes * 2; i++) d += (i ? "L" : "M") + at(polar((i / spikes / 2) * TAU, i % 2 ? 40 : 49 - random() * 3));
  return `${d}Z`;
}

function splat(random: () => number): string {
  const arms = 11;
  const points: Point[] = [];
  for (let i = 0; i < arms; i++) {
    const a = ((i + (random() - 0.5) * 0.3) / arms) * TAU;
    const tip = 45 + random() * 7;
    points.push(polar(a - 0.21, 39), polar(a - 0.07, tip), polar(a + 0.07, tip), polar(a + 0.21, 39));
  }
  return smooth(points);
}

function blob(random: () => number): string {
  const points: Point[] = [];
  for (let i = 0; i < 9; i++) points.push(polar((i / 9) * TAU, 46 + random() * 7));
  return smooth(points);
}

const CUP = "M9 5H91Q95 5 95 10V17Q95 20 91 20L84 92Q83 97 78 97H22Q17 97 16 92L9 20Q5 20 5 17V10Q5 5 9 5Z";

export const CUTOUTS = ["splat", "cup", "blob", "burst", "scallop"] as const;
export type Cutout = (typeof CUTOUTS)[number];

export function cutoutPath(shape: Cutout, seed: number): string {
  const random = seeded(seed);
  switch (shape) {
    case "splat":
      return splat(random);
    case "blob":
      return blob(random);
    case "burst":
      return burst(random);
    case "scallop":
      return scallop();
    case "cup":
      return CUP;
  }
}

/** Paint running down from the top edge of a 1440 by 190 box. */
export function dripPath(seed: number): string {
  const random = seeded(seed);
  const edge = 54;
  let x = 0;
  let d = `M0 0V${edge}`;
  while (x < 1500) {
    const width = 26 + random() * 62;
    const length = Math.min(132 - width / 2, random() < 0.35 ? 60 + random() * 70 : 8 + random() * 40);
    const gap = 14 + random() * 34;
    const r = n1(width / 2);
    const g = n1(gap / 2);
    d += `V${n1(edge + length)}a${r} ${r} 0 0 0 ${n1(width)} 0V${edge}a${g} ${g} 0 0 1 ${n1(gap)} 0`;
    x += width + gap;
  }
  return `${d}V0Z`;
}

/** How one letter of a blown-apart title is stretched and tilted. */
export interface LetterPose {
  /** -1 at the left end of the line, 1 at the right end */
  side: number;
  drop: number;
  stretch: number;
  tilt: number;
}

/** Letters grow taller and lean outward the further they are from the middle of the line. */
export function letterPose(index: number, length: number, line = 0): LetterPose {
  const side = (index / Math.max(1, length - 1)) * 2 - 1;
  const drop = ((index * 37 + line * 13) % 5) - 2;
  return { side, drop, stretch: 1.08 + 0.34 * Math.abs(side) ** 1.4, tilt: side * 5 + drop * 1.3 };
}
