// ============================================================
// THE BEAN ENGINE
// ============================================================
// Thousands of coffee beans, each on its own spring. A picture gives every
// bean a place to go; an explosion throws them all, and they find their way
// back. One draw call for the beans, and all the movement is worked out here
// on the processor, so the loop in tick() avoids making objects.
// ============================================================

import {
  DirectionalLight,
  DynamicDrawUsage,
  Euler,
  InstancedBufferAttribute,
  Mesh,
  MeshStandardMaterial,
  PMREMGenerator,
  PerspectiveCamera,
  Quaternion,
  Scene,
  Texture,
  Vector3,
  WebGLRenderer,
  type WebGLRenderTarget,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { Cup } from "@/lib/front/beans/cup";
import { toRgb, type Form } from "@/lib/front/beans/forms";
import { beanGeometry } from "@/lib/front/beans/geometry";
import { mouthOf, type CupPose, type Place } from "@/lib/front/scenes";
import { WORLD, worldWidth, type Point, type View } from "@/lib/front/view";

const TAU = Math.PI * 2;
const CAMERA = 20;
const ROASTS = ["#3a180a", "#54260f", "#6f3716", "#2b1007", "#8a4a20"].map(toRgb);
const CANDIES = ["#ffb81c", "#7b45e6", "#12a862", "#ff6f9f", "#fff1da", "#ff7a1f"].map(toRgb);
const FIRE = [CANDIES[0], CANDIES[5]] as const;
const POINTER_REACH = 1.05;

const random = Math.random;
const pick = <T>(list: readonly T[]) => list[Math.floor(random() * list.length)];

/** What a bean is doing: part of the picture, or drifting around it. */
const IN_PICTURE = 1;
const DRIFTING = 2;

export interface EngineOptions {
  phone: boolean;
  /** no movement: every change is drawn once */
  still: boolean;
  font: string;
}

export class BeanEngine {
  readonly beans: number;
  /** what the beans form: a picture, or "burst" for the cup */
  form: Form | "burst" | null = null;
  place: Place = { x: 0, y: 0, h: 1 };
  /** the top of the cup */
  mouth: Point = { x: 0, y: 0 };

  /** someone holds the beans at `grip`; `hold` grows from 0 to 1 while they do */
  holding = false;
  hold = 0;
  grip: Point = { x: 0, y: 0 };
  /** the mouse pushes beans away for `seconds` after it last moved */
  pointer = { x: 99, y: 99, seconds: 0 };
  /** moves the whole picture, for the rocket */
  drift: Point = { x: 0, y: 0 };
  shake = 0;
  /** the height of the scanner's line, or null */
  laser: number | null = null;
  /** the rocket's flame: beans per frame, and where it comes out */
  exhaust: { rate: number; at: Point } | null = null;

  private readonly renderer: WebGLRenderer;
  private readonly scene = new Scene();
  private readonly camera = new PerspectiveCamera((2 * Math.atan(WORLD / 2 / CAMERA) * 180) / Math.PI, 1, 0.6, 60);
  private readonly cup: Cup;
  private environment: WebGLRenderTarget | null = null;
  private view: View = { width: 1, height: 1, pin: 1, phone: false };
  private time = 0;

  // One entry per bean, or three for a position or colour.
  private readonly pos: Float32Array;
  private readonly speed: Float32Array;
  private readonly target: Float32Array;
  private readonly color: Float32Array;
  private readonly targetColor: Float32Array;
  private readonly ownColor: Float32Array;
  private readonly size: Float32Array;
  private readonly targetSize: Float32Array;
  private readonly angle: Float32Array;
  private readonly spin: Float32Array;
  /** until this time the bean flies free after an explosion */
  private readonly freeUntil: Float32Array;
  private readonly stiffness: Float32Array;
  private readonly phase: Float32Array;
  /** 1 when the bean grows and shrinks quickly */
  private readonly quick: Uint8Array;
  private readonly role: Uint8Array;
  private inPicture = 0;
  private firstSpare = 0;
  private packed = false;

  private readonly placeAttribute: InstancedBufferAttribute;
  private readonly lookAttribute: InstancedBufferAttribute;

  constructor(canvas: HTMLCanvasElement, private readonly options: EngineOptions) {
    const { phone } = options;
    this.renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    this.camera.position.z = CAMERA;
    this.lightRoom();
    const key = new DirectionalLight("#fff6ea", 1.9);
    key.position.set(-5, 9, 12);
    const rim = new DirectionalLight("#ffd0a0", 0.7);
    rim.position.set(9, -3, 6);
    this.scene.add(key, rim);

    const n = (this.beans = phone ? 2100 : 4200);
    const floats = (per: number) => new Float32Array(n * per);
    this.pos = floats(3);
    this.speed = floats(3);
    this.target = floats(3);
    this.color = floats(3);
    this.targetColor = floats(3);
    this.ownColor = floats(3);
    this.size = floats(1);
    this.targetSize = floats(1);
    this.angle = floats(1);
    this.spin = floats(1);
    this.freeUntil = floats(1);
    this.stiffness = floats(1);
    this.phase = floats(1);
    this.quick = new Uint8Array(n);
    this.role = new Uint8Array(n);
    this.firstSpare = n;

    const rest = floats(4);
    const axis = floats(3);
    const q = new Quaternion();
    const e = new Euler();
    const a = new Vector3();
    for (let i = 0; i < n; i++) {
      q.setFromEuler(e.set((random() - 0.5) * 0.9, (random() - 0.5) * 0.9, random() * TAU)).toArray(rest, i * 4);
      a.set(random() - 0.5, random() - 0.5, random() - 0.5).normalize().toArray(axis, i * 3);
      this.stiffness[i] = 26 + random() * 46;
      this.phase[i] = random() * TAU;
      this.ownColor.set(random() < 0.16 ? pick(CANDIES) : pick(ROASTS), i * 3);
    }
    this.color.set(this.ownColor);
    this.targetColor.set(this.ownColor);

    const geometry = beanGeometry(phone ? 14 : 18, phone ? 8 : 10);
    this.placeAttribute = new InstancedBufferAttribute(floats(4), 4).setUsage(DynamicDrawUsage);
    this.lookAttribute = new InstancedBufferAttribute(floats(4), 4).setUsage(DynamicDrawUsage);
    geometry.setAttribute("iPlace", this.placeAttribute); // x, y, z, angle
    geometry.setAttribute("iLook", this.lookAttribute); // red, green, blue, size
    geometry.setAttribute("iRest", new InstancedBufferAttribute(rest, 4));
    geometry.setAttribute("iAxis", new InstancedBufferAttribute(axis, 3));
    geometry.instanceCount = n;
    const mesh = new Mesh(geometry, beanMaterial());
    mesh.frustumCulled = false;
    this.scene.add(mesh);
    this.cup = new Cup(this.scene, options);
  }

  /** The soft light around the beans. A lost WebGL context loses it, so it can be made again. */
  lightRoom() {
    const maker = new PMREMGenerator(this.renderer);
    this.environment?.dispose();
    this.environment = maker.fromScene(new RoomEnvironment(), 0.03);
    this.scene.environment = this.environment.texture;
    this.scene.environmentIntensity = 0.62;
    maker.dispose();
  }

  get pixelRatio() {
    return this.renderer.getPixelRatio();
  }
  set pixelRatio(ratio: number) {
    this.renderer.setPixelRatio(ratio);
    this.resize(this.view);
  }

  resize(view: View) {
    this.view = view;
    this.renderer.setSize(view.width, view.height, false);
    this.camera.aspect = view.width / view.height;
    this.camera.updateProjectionMatrix();
  }

  /** The cup stands at `pose`, and the beans hang in the air around its splash. */
  showCup(pose: CupPose) {
    const { target, targetSize, pos } = this;
    const { phone } = this.options;
    this.form = "burst";
    this.inPicture = this.firstSpare = this.beans;
    this.cup.serve(pose);
    const mouth = (this.mouth = mouthOf(pose));
    const spread = () => (random() + random() + random() - 1.5) * 1.15;
    const near = phone ? 5 : 16;
    for (let i = 0; i < this.beans; i++) {
      let x = spread() * 1.1 - Math.sin(pose.lean) * 0.35;
      let y = Math.abs(spread()) * 1.25 + 0.05;
      let z = spread();
      const length = Math.hypot(x, y, z) || 1;
      const reach = (0.6 + random() ** 1.5 * (phone ? 8 : 12)) * (0.75 + 0.25 * pose.size);
      x = mouth.x + (x / length) * reach;
      y = mouth.y + (y / length) * reach - Math.abs(x - mouth.x) ** 1.7 * 0.085;
      z = (z / length) * reach * 0.9;
      if (i < near) {
        // A few beans fly close to the camera, beside the cup.
        if (phone) {
          x = (i % 2 ? 1 : -1) * (1 + random() * 0.5);
          y = mouth.y - 0.3 - random() * 1.6;
          z = 6 + random() * 3;
        } else {
          x = mouth.x + (random() - 0.5) * 8;
          if (Math.abs(x - mouth.x) < 1.6) x += x > mouth.x ? 2 : -2;
          y = mouth.y + 1 + random() * 5;
          z = 8 + random() * 6;
        }
      }
      target[i * 3] = x;
      target[i * 3 + 1] = y;
      target[i * 3 + 2] = Math.min(z, 14);
      // Most beans in front of the big letters stay away, so the word can be read.
      const onLetters = phone ? Math.abs(x - mouth.x) > 0.62 || y > mouth.y + 2.1 : Math.abs(x - mouth.x) > 1.7 * pose.size;
      const hide = i >= near && onLetters && y > mouth.y + 0.2 && random() < (phone ? 0.9 : 0.8);
      targetSize[i] = hide ? 0 : (0.075 + random() ** 3 * 0.17) * (phone ? 0.85 : 1);
      this.role[i] = IN_PICTURE;
      this.quick[i] = this.packed ? 0 : 1;
    }
    this.targetColor.set(this.ownColor);
    if (this.packed) for (let i = 0; i < this.beans; i++) pos.set([mouth.x, mouth.y - 0.4, 0], i * 3);
  }

  /** The beans form a picture. Spare beans drift around it, and the rest hide behind it. */
  showPicture(form: Form, place: Place) {
    const { target, targetColor, targetSize, ownColor } = this;
    this.form = form;
    this.place = place;
    this.cup.clear();
    const count = Math.min(form.points.length, this.beans);
    const drifting = Math.min(this.beans - count, this.options.phone ? 60 : 170);
    const halfWidth = (place.h * form.aspect) / 2;
    const margin = form.flat ? place.h * 0.24 : 0.3;
    const length = form.space * place.h * 0.66 * (form.fat ?? 1);
    this.inPicture = count;
    this.firstSpare = count + drifting;
    for (let i = 0; i < this.beans; i++) {
      const j = i * 3;
      if (i < count) {
        const point = form.points[i];
        target[j] = place.x + point.x * place.h;
        target[j + 1] = place.y + point.y * place.h;
        target[j + 2] = form.flat ? 0 : (random() - 0.5) * 0.34;
        targetColor.set(point.color, j);
        targetSize[i] = length * (form.flat ? 1 : 0.9 + random() * 0.3);
        this.role[i] = IN_PICTURE;
        this.quick[i] = 1;
        continue;
      }
      for (let c = 0; c < 3; c++) targetColor[j + c] = ownColor[j + c];
      this.role[i] = DRIFTING;
      if (i < this.firstSpare) {
        let x: number;
        let y: number;
        do {
          x = (random() - 0.5) * worldWidth(this.view) * 1.15;
          y = (random() - 0.5) * 11;
        } while (Math.abs(x - place.x) < halfWidth + margin && Math.abs(y - place.y) < place.h / 2 + margin);
        target[j] = x;
        target[j + 1] = y;
        target[j + 2] = -3 + random() * 5;
        targetSize[i] = 0.06 + random() ** 2 * 0.14;
        this.quick[i] = 1;
      } else {
        target[j] = place.x + (random() - 0.5) * halfWidth;
        target[j + 1] = place.y + (random() - 0.5) * place.h * 0.5;
        target[j + 2] = -0.5;
        targetSize[i] = 0;
        this.quick[i] = 0;
      }
    }
  }

  /** Throw every bean away from this spot. */
  boom({ x, y }: Point, power: number) {
    const { pos, speed, spin, size } = this;
    this.shake = Math.min(1, power / 30);
    for (let i = 0; i < this.beans; i++) {
      const j = i * 3;
      const dx = pos[j] - x + (random() - 0.5) * 1.6;
      const dy = pos[j + 1] - y + (random() - 0.5) * 1.6;
      const dz = pos[j + 2] + random() * 1.7 - 0.2;
      const far = Math.hypot(dx, dy, dz) || 1;
      const push = (power * (0.3 + random() ** 2 * 1.5)) / (1 + far * 0.07) / far;
      speed[j] += dx * push;
      speed[j + 1] += dy * push + power * 0.1;
      speed[j + 2] += dz * push;
      spin[i] += (random() - 0.5) * power * 1.6;
      this.freeUntil[i] = this.time + 0.1 + random() * 0.5;
      if (!this.quick[i] && size[i] < 0.05) size[i] = 0.06 + random() * 0.09;
    }
    if (this.packed) this.quick.fill(1);
    this.packed = false;
  }

  kickCup(speed: number) {
    this.cup.kick(speed);
  }

  /** Put every bean inside the closed cup, below the screen: the start of the show. Call before showCup(). */
  packCup() {
    this.packed = true;
    this.size.fill(0);
    this.speed.fill(0);
  }
  /** The cup starts below its place and rises. Call after showCup(). */
  riseCup() {
    this.cup.waitBelow();
  }

  /** Gather every bean, without size, in one spot, so that the first picture grows out of it. */
  gather({ x, y }: Point) {
    for (let i = 0; i < this.beans; i++) this.pos.set([x, y, 0], i * 3);
    this.size.fill(0);
    this.speed.fill(0);
  }

  /** Everything is in its place at once. */
  snap() {
    this.pos.set(this.target);
    this.color.set(this.targetColor);
    this.size.set(this.targetSize);
    this.speed.fill(0);
    this.cup.snap();
  }

  /** One step of `seconds`, then draw. */
  tick(seconds: number) {
    const dt = Math.min(seconds, 1 / 28);
    const time = (this.time += dt);
    if (this.holding) this.hold = Math.min(1, this.hold + dt / 1.15);
    else this.hold *= Math.exp(-dt * 9);
    this.moveBeans(dt, time);
    this.placeAttribute.needsUpdate = this.lookAttribute.needsUpdate = true;
    this.cup.tick(dt, time, this.holding && this.form === "burst" ? this.hold : null);
    this.shake *= Math.exp(-dt * 5);
    const shake = (this.shake + this.hold ** 2 * 0.18) * 0.9;
    this.camera.position.set((random() - 0.5) * shake, (random() - 0.5) * shake, CAMERA);
    this.renderer.render(this.scene, this.camera);
  }

  private moveBeans(dt: number, time: number) {
    const { pos, speed, target, color, targetColor, size, targetSize, angle, spin, freeUntil, stiffness, phase } = this;
    const { quick, role, grip, pointer, drift, hold, holding, laser, exhaust, inPicture, firstSpare } = this;
    const outPlace = this.placeAttribute.array;
    const outLook = this.lookAttribute.array;
    const burst = this.form === "burst";
    const points = this.form && this.form !== "burst" && this.form.points[0]?.frames ? this.form.points : null;
    const frame = (time * 9) % 2 < 1 ? 0 : 1;
    const airDrag = Math.exp(-dt * 1.9);
    const spinDrag = Math.exp(-dt * 3.2);
    const colorStep = 1 - Math.exp(-dt * 6);
    const quickStep = points ? 0.55 : 1 - Math.exp(-dt * 8);
    const slowStep = 1 - Math.exp(-dt * 1.7);
    const pushed = pointer.seconds > 0 && !holding;
    pointer.seconds -= dt;

    for (let i = 0; i < this.beans; i++) {
      const j = i * 3;
      let x = pos[j];
      let y = pos[j + 1];
      let z = pos[j + 2];
      let vx = speed[j];
      let vy = speed[j + 1];
      let vz = speed[j + 2];

      if (holding) {
        // Everything is pulled into a trembling ball, or back down into the cup.
        const p = phase[i];
        const w = p * 7 + time * (3 + (i % 5));
        const r = burst ? 0.16 : 1.15 - 0.5 * hold;
        const pull = 40 + 150 * hold;
        vx += ((grip.x + Math.cos(w) * Math.sin(p) * r - x) * pull - vx * 11) * dt;
        vy += ((grip.y + Math.sin(w * 0.9) * Math.sin(p) * r - y) * pull - vy * 11) * dt;
        vz += ((Math.cos(p) * r - z) * pull - vz * 11) * dt;
        spin[i] += (random() - 0.5) * 60 * dt;
        freeUntil[i] = time;
      } else if (time < freeUntil[i]) {
        vx *= airDrag;
        vy = vy * airDrag - 5 * dt;
        vz *= airDrag;
      } else {
        const drifts = role[i] === DRIFTING;
        const sway = burst ? 0.16 : drifts ? 0.3 : 0.018;
        const beat = time * (burst ? 0.7 : drifts ? 0.8 : 1.6) + phase[i];
        const tx = target[j] + (drifts ? 0 : drift.x) + Math.sin(beat) * sway;
        const ty = target[j + 1] + (drifts ? 0 : drift.y) + Math.cos(beat * 0.9) * sway;
        const spring = burst ? stiffness[i] * 0.55 : stiffness[i];
        const damping = 1.32 * Math.sqrt(spring);
        vx += ((tx - x) * spring - vx * damping) * dt;
        vy += ((ty - y) * spring - vy * damping) * dt;
        vz += ((target[j + 2] - z) * spring - vz * damping) * dt;
        if (pushed && z < 6) {
          const dx = x - pointer.x;
          const dy = y - pointer.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < POINTER_REACH * POINTER_REACH) {
            const d = Math.sqrt(d2) || 0.01;
            const push = (1 - d / POINTER_REACH) * 210 * dt;
            vx += (dx / d) * push;
            vy += (dy / d) * push;
            vz += push * 0.8;
            spin[i] += push * 1.4;
          }
        }
        if (laser !== null && i < inPicture && Math.abs(y - laser) < 0.16) {
          vz += 90 * dt;
          spin[i] += 30 * dt;
        }
      }

      const flame = exhaust !== null && i >= firstSpare;
      if (flame) {
        // Spare beans burn up below the rocket and start again at its nozzle.
        if (y < -7.5 || size[i] < 0.012) {
          if (random() < exhaust.rate * dt * 3) {
            x = exhaust.at.x + (random() - 0.5) * 0.5;
            y = exhaust.at.y + drift.y;
            z = (random() - 0.5) * 0.4;
            vx = (random() - 0.5) * 3.2;
            vy = -7 - random() * 8;
            vz = (random() - 0.5) * 3;
            size[i] = 0.1 + random() * 0.09;
            spin[i] = random() * 20;
            const fire = FIRE[random() < 0.55 ? 0 : 1];
            color[j] = fire[0];
            color[j + 1] = fire[1];
            color[j + 2] = fire[2];
          }
        } else size[i] -= dt * 0.085;
        freeUntil[i] = time + 1;
      }

      x += vx * dt;
      y += vy * dt;
      z += vz * dt;
      if (z > CAMERA - 3) {
        z = CAMERA - 3;
        vz *= -0.3;
      }
      pos[j] = x;
      pos[j + 1] = y;
      pos[j + 2] = z;
      speed[j] = vx;
      speed[j + 1] = vy;
      speed[j + 2] = vz;

      spin[i] *= spinDrag;
      let turn = angle[i] + spin[i] * dt;
      if (time > freeUntil[i] && Math.abs(spin[i]) < 5) turn -= Math.sin(turn) * (burst ? 0.4 : 4) * dt;
      if (burst) turn += dt * 0.25 * Math.sin(phase[i]);
      angle[i] = turn;

      if (!flame) {
        let wanted = targetSize[i];
        if (points && i < inPicture) {
          const now = points[i].frames![frame];
          if (now) {
            targetColor[j] = now[0];
            targetColor[j + 1] = now[1];
            targetColor[j + 2] = now[2];
          } else wanted = 0;
        }
        if (holding && burst) wanted *= 1 - hold;
        size[i] += (wanted - size[i]) * (quick[i] || points ? quickStep : slowStep);
        color[j] += (targetColor[j] - color[j]) * colorStep;
        color[j + 1] += (targetColor[j + 1] - color[j + 1]) * colorStep;
        color[j + 2] += (targetColor[j + 2] - color[j + 2]) * colorStep;
      }

      const o = i * 4;
      outPlace[o] = x;
      outPlace[o + 1] = y;
      outPlace[o + 2] = z;
      outPlace[o + 3] = turn;
      outLook[o] = color[j];
      outLook[o + 1] = color[j + 1];
      outLook[o + 2] = color[j + 2];
      outLook[o + 3] = size[i] > 0 ? size[i] : 0;
    }
  }

  dispose() {
    this.scene.traverse((object) => {
      if (!(object instanceof Mesh)) return;
      object.geometry.dispose();
      for (const m of [object.material].flat()) {
        for (const value of Object.values(m)) if (value instanceof Texture) value.dispose();
        m.dispose();
      }
    });
    this.environment?.dispose();
    this.renderer.dispose();
  }
}

/** A standard material whose position, turn, size and colour come from the bean's own attributes. */
function beanMaterial() {
  const m = new MeshStandardMaterial({ roughness: 0.34 });
  m.onBeforeCompile = (shader) => {
    shader.vertexShader = `
      attribute vec4 iPlace, iLook, iRest;
      attribute vec3 iAxis;
      attribute float aCrease;
      varying vec3 vBean;
      varying float vCrease;
      vec3 turnBy(vec4 q, vec3 v) { return v + 2. * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
      vec3 turnBean(vec3 v) {
        v = turnBy(iRest, v);
        float c = cos(iPlace.w), s = sin(iPlace.w);
        return v * c + cross(iAxis, v) * s + iAxis * dot(iAxis, v) * (1. - c);
      }
      ${shader.vertexShader
        .replace("#include <beginnormal_vertex>", "vec3 objectNormal = turnBean(normal);")
        .replace(
          "#include <begin_vertex>",
          "vBean = iLook.rgb; vCrease = aCrease; vec3 transformed = turnBean(position * iLook.a) + iPlace.xyz;",
        )}`;
    shader.fragmentShader = `
      varying vec3 vBean;
      varying float vCrease;
      ${shader.fragmentShader.replace(
        "#include <color_fragment>",
        "diffuseColor.rgb = vBean * mix(1., .3, clamp(vCrease * 1.15, 0., 1.));",
      )}`;
  };
  return m;
}
