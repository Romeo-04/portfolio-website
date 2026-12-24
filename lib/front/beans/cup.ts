// ============================================================
// THE CUP
// ============================================================
// The paper cup, its lid and the coffee that bursts out of it. The splash is
// one surface made of balls along a few arcs (marching cubes), so it is only
// worked out again while it grows or shrinks.
// ============================================================

import {
  CanvasTexture,
  CapsuleGeometry,
  CircleGeometry,
  CylinderGeometry,
  DoubleSide,
  Group,
  LatheGeometry,
  Mesh,
  MeshStandardMaterial,
  RepeatWrapping,
  SRGBColorSpace,
  Vector2,
  type MeshStandardMaterialParameters,
  type Object3D,
} from "three";
import { MarchingCubes } from "three/examples/jsm/objects/MarchingCubes.js";
import { mouthOf, type CupPose } from "@/lib/front/scenes";

/** Below this the cup is out of sight. */
const AWAY = -16;
const HIDDEN = -11;
const TAU = Math.PI * 2;

/** One arm of the splash: where it ends, its thickness, and the way it curls. */
interface Jet {
  x: number;
  y: number;
  z: number;
  r: number;
  curl: 1 | -1;
  phase: number;
}
type JetSpec = readonly [x: number, y: number, z: number, r: number];
const WIDE_JETS: readonly JetSpec[] = [
  [-0.35, 7.6, 0.5, 0.42],
  [0.55, 8.3, 0.1, 0.38],
  [-1.15, 6.7, -0.3, 0.33],
  [1.25, 6.9, 0.5, 0.33],
  [-2.7, 3.7, 0.7, 0.3],
  [3.3, 3.5, 0.4, 0.31],
  [-3.7, 2.1, 0.9, 0.26],
  [4.2, 1.9, 0.8, 0.25],
  [0.2, 5.2, 1.3, 0.3],
  [-1.9, 5.2, -0.9, 0.24],
  [1.1, 4.9, -0.8, 0.24],
];
const PHONE_JETS: readonly JetSpec[] = [
  [-0.3, 6.3, 0.4, 0.38],
  [0.45, 7, 0.1, 0.36],
  [-0.85, 4.9, 0.6, 0.3],
  [1.0, 5.1, 0.3, 0.3],
  [-3.0, 3.5, 0.5, 0.27],
  [3.2, 3.2, 0.2, 0.27],
];

const CUP_WALL = [
  [0, -1.6],
  [0.78, -1.6],
  [0.8, -1.55],
  [1.16, 1.5],
  [1.2, 1.54],
  [1.22, 1.6],
  [1.19, 1.66],
  [1.13, 1.64],
  [1.08, 1.5],
  [0.76, -1.4],
  [0, -1.4],
] as const;
const SLEEVE_EDGE = [
  [0.885, -0.95],
  [0.935, -0.95],
  [1.135, 0.85],
  [1.085, 0.85],
] as const;
const LID = [
  [0, 0.3],
  [0.86, 0.3],
  [0.92, 0.4],
  [1.0, 0.42],
  [1.06, 0.34],
  [1.12, 0.08],
  [1.27, 0.06],
  [1.29, -0.02],
  [1.25, -0.1],
  [1.2, -0.08],
  [1.16, 0.02],
  [0, 0.1],
] as const;

const lathe = (outline: readonly (readonly [number, number])[], sides: number) =>
  new LatheGeometry(outline.map(([x, y]) => new Vector2(x, y)), sides);

const material = (options: MeshStandardMaterialParameters) =>
  new MeshStandardMaterial({ roughness: 0.42, envMapIntensity: 0.6, ...options });

function printed(width: number, height: number, draw: (g: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext("2d")!);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  texture.wrapS = RepeatWrapping;
  return texture;
}

const stripes = () =>
  printed(2048, 1024, (g) => {
    g.fillStyle = "#ffa800";
    g.fillRect(0, 0, 2048, 1024);
    g.fillStyle = "#e8230a";
    for (let i = 0; i < 16; i++) g.fillRect(i * 128, 0, 52, 1024);
  });

/** The sleeve has the name and the warning sticker on two sides. */
const sleeve = (font: string) =>
  printed(4096, 1024, (g) => {
    g.fillStyle = "#2a130a";
    g.fillRect(0, 0, 4096, 1024);
    g.fillStyle = "#ffb81c";
    for (const y of [34, 970]) g.fillRect(0, y, 4096, 20);
    g.textAlign = "center";
    for (const side of [0, 2048]) {
      g.save();
      g.translate(side + 1024, 0);
      g.fillStyle = "#fff1da";
      g.font = `440px ${font}`;
      g.fillText("JHEZ", -150, 480);
      g.fillText("CAFÉ", -150, 890);
      g.translate(640, 510);
      g.scale(0.86, 0.86);
      g.rotate(-0.14);
      g.fillStyle = "#f5330f";
      g.beginPath();
      for (let i = 0; i < 28; i++) {
        const a = (i / 28) * TAU;
        const r = i % 2 ? 372 : 310;
        g.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      g.fill();
      g.fillStyle = "#fff1da";
      g.font = `112px ${font}`;
      g.fillText("CAUTION", 0, -52);
      g.font = `70px ${font}`;
      ["CONTENTS", "UNDER", "PRESSURE"].forEach((line, i) => g.fillText(line, 0, 38 + i * 74));
      g.restore();
    }
  });

/** Coffee that catches the light at its edges and moves a little where it flies high. */
function coffee(time: { value: number }) {
  const m = new MeshStandardMaterial({ color: "#4d1b07", roughness: 0.07, envMapIntensity: 1.35 });
  m.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = time;
    shader.vertexShader = `uniform float uTime;\n${shader.vertexShader.replace(
      "#include <begin_vertex>",
      `float lift = smoothstep(-.7, .4, position.y);
      vec3 transformed = position + lift * .011
        * vec3(sin(position.y * 9. + uTime * 1.7), sin(position.x * 8. + uTime * 1.3), cos(position.y * 7. + uTime * 1.5));`,
    )}`;
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <emissivemap_fragment>",
      `#include <emissivemap_fragment>
      float rim = pow(1. - clamp(dot(normal, normalize(vViewPosition)), 0., 1.), 1.7);
      totalEmissiveRadiance += vec3(.86, .25, .03) * rim * .3;`,
    );
  };
  return m;
}

export class Cup {
  private readonly body = new Group();
  private readonly lid = new Group();
  private readonly splash: MarchingCubes;
  private readonly time = { value: 0 };
  private readonly jets: Jet[];
  /** where the lid flies to, in cup sizes */
  private readonly lidTo: readonly [number, number];
  private at: CupPose = { x: 0, y: AWAY, size: 1, lean: -0.14 };
  private to: CupPose = { ...this.at };
  /** how far the coffee is out of the cup: a spring that overshoots */
  private out = 0;
  private outSpeed = 0;
  private outTo = 0;
  private drawnOut = -1;
  private drawnSize = -1;
  private frame = 0;

  constructor(scene: Object3D, private readonly options: { phone: boolean; still: boolean; font: string }) {
    const { phone, font } = options;
    const print = new Mesh(new CylinderGeometry(1.14, 0.94, 1.8, 96, 1, true), material({ map: sleeve(font), roughness: 0.72 }));
    print.position.y = -0.05;
    print.rotation.y = -Math.PI / 2 - 0.12;
    print.scale.set(1.002, 1, 1.002);
    const drink = new Mesh(new CircleGeometry(1.08, 48), material({ color: "#3a1507", roughness: 0.1 }));
    drink.rotation.x = -Math.PI / 2;
    drink.position.y = 1.36;
    this.body.add(
      new Mesh(lathe(CUP_WALL, 72), material({ map: stripes(), side: DoubleSide })),
      new Mesh(lathe(SLEEVE_EDGE, 96), material({ color: "#2a130a", roughness: 0.8 })),
      print,
      drink,
    );
    const hole = new Mesh(new CapsuleGeometry(0.07, 0.2, 4, 10), material({ color: "#2a130a" }));
    hole.rotation.z = Math.PI / 2;
    hole.position.set(0, 0.31, 0.62);
    this.lid.add(new Mesh(lathe(LID, 64), material({ color: "#f6e4c8", roughness: 0.3, side: DoubleSide })), hole);

    this.splash = new MarchingCubes(phone ? 52 : 80, coffee(this.time), false, false, 60000);
    this.splash.isolation = 60;
    this.jets = (phone ? PHONE_JETS : WIDE_JETS).map(([x, y, z, r], i) => ({ x, y, z, r, curl: i % 2 ? 1 : -1, phase: i * 1.7 }));
    this.lidTo = phone ? [1.75, -0.5] : [3.15, -0.62];
    scene.add(this.body, this.lid, this.splash);
  }

  /** Stand here, open and overflowing. */
  serve(pose: CupPose) {
    this.to = { ...pose };
    this.outTo = 1;
  }

  /** Close and drop out of sight. */
  clear() {
    this.to = { ...this.to, y: AWAY };
    this.outTo = 0;
  }

  /** Be there at once, without the trip. */
  snap() {
    this.at = { ...this.to };
    this.out = this.outTo;
    this.outSpeed = 0;
  }

  /** Start closed, below the screen, under the place where it will stand. */
  waitBelow() {
    this.at = { ...this.to, y: this.to.y - 8 };
    this.out = this.outSpeed = 0;
  }

  /** Push the coffee out harder, after a long hold. */
  kick(speed: number) {
    this.outSpeed += speed;
  }

  /** One step. `squeeze` is how long someone has held the cup down, 0 to 1, or null when nobody does. */
  tick(dt: number, time: number, squeeze: number | null) {
    const { at, to } = this;
    const follow = 1 - Math.exp(-dt * 5);
    for (const key of ["x", "y", "size", "lean"] as const) at[key] += (to[key] - at[key]) * follow;
    const visible = at.y > HIDDEN;
    this.body.visible = this.lid.visible = visible;

    const target = squeeze === null ? this.outTo : 1 - squeeze;
    this.outSpeed += ((target - this.out) * 95 - this.outSpeed * 9) * dt;
    this.out = Math.max(-0.02, this.out + this.outSpeed * dt);
    this.splash.visible = visible && this.out > 0.03;
    if (!visible) return;

    const held = squeeze ?? 0;
    const shake = () => (Math.random() - 0.5) * held * 0.09;
    const mouth = mouthOf(at);
    const size = at.size;
    const out = Math.max(0, this.out);
    this.body.position.set(at.x + shake(), at.y + shake(), 0);
    this.body.rotation.set(0.2, Math.sin(time * 0.5) * 0.12, at.lean + shake() * 0.8);
    this.body.scale.set(size * (1 + held * 0.1), size * (1 - held * 0.06), size * (1 + held * 0.1));
    this.lid.position.set(
      mouth.x + out * this.lidTo[0] * size + shake() * 3,
      mouth.y + out * this.lidTo[1] * size + held * 0.1 * Math.random() + Math.sin(time) * 0.08 * out,
      out * 3.2 + 0.05,
    );
    this.lid.rotation.set(0.2 + out * 0.85, out * 0.35, at.lean - out * 0.62 + Math.sin(time * 0.8) * 0.07 * out);
    this.lid.scale.setScalar(size);
    this.time.value = time;
    if (this.splash.visible) this.pour(mouth, out);
  }

  /** Shape the splash. It is expensive, so an unchanged splash only moves, and a changing one skips every other frame. */
  private pour(mouth: { x: number; y: number }, out: number) {
    const { splash } = this;
    const { size, lean } = this.at;
    const reach = 4.5 * size;
    const x0 = mouth.x - Math.sin(lean) * reach * 0.62;
    const y0 = mouth.y + reach * 0.7;
    splash.scale.setScalar(reach);
    splash.position.set(x0, y0, 0);
    const changed = Math.abs(out - this.drawnOut) > 0.004 || Math.abs(size - this.drawnSize) > 0.004;
    this.frame++;
    if (!changed || (this.frame % 2 && !this.options.still)) return;
    this.drawnOut = out;
    this.drawnSize = size;

    splash.reset();
    const ball = (x: number, y: number, z: number, r: number, strength: number) => {
      const bx = (x - x0) / (2 * reach) + 0.5;
      const by = (y - y0) / (2 * reach) + 0.5;
      const bz = z / (2 * reach) + 0.5;
      const br = r / (2 * reach);
      const inside = bx > 0.04 && bx < 0.96 && by > 0.02 && by < 0.97 && bz > 0.06 && bz < 0.94;
      if (inside) splash.addBall(bx, by, bz, br * br * strength, 12);
    };
    const grow = Math.min(1, out * 1.6) * size;

    // A crown of coffee at the rim.
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * TAU;
      const lift = 0.02 + (0.3 + 0.16 * Math.sin(a * 2 + 1)) * out;
      ball(mouth.x + Math.cos(a) * 0.62 * size, mouth.y + lift * size, Math.sin(a) * 0.5 * size, 0.44 * grow, 50);
    }
    // The arms: balls half a radius apart melt into one smooth ribbon, with loose drops at the end.
    for (const jet of this.jets) {
      const along = (f: number): [number, number, number] => {
        const t = f * out;
        const curl = Math.sin(f * 4.2 + jet.phase) * 0.2 * f * jet.curl;
        return [
          mouth.x + (Math.sign(jet.x) * 0.3 + jet.x * t + curl) * size,
          mouth.y + (0.1 + jet.y * t - 3.3 * t * t) * size,
          jet.z * t * 1.2 * size,
        ];
      };
      const length = Math.hypot(jet.x, jet.y) * out * size * 0.8 + 0.1;
      for (let f = 0.02; f < 1; ) {
        const tip = 0.32 * Math.exp(-(((f - 0.97) / 0.05) ** 2));
        const r = jet.r * grow * (1.25 - 0.84 * f ** 0.7 + tip + 0.1 * Math.sin(f * 9 + jet.phase));
        ball(...along(f), r, 33.5);
        f += (Math.max(r, 0.09) * 0.5) / length;
      }
      const near = along(1.1);
      const far = along(1.24);
      ball(near[0] + 0.1 * jet.curl * size, near[1], near[2], jet.r * 0.62 * grow, 72);
      ball(far[0] - 0.12 * jet.curl * size, far[1], far[2], jet.r * 0.4 * grow, 72);
    }
    splash.update();
  }
}
