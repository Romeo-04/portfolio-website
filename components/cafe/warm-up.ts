// ============================================================
// WARM-UP
// ============================================================
// The first time three draws something it compiles the shader, reads back its
// uniforms, and uploads its geometry and textures, all while the page waits.
// Left to the first frame, the whole shop did that at once and froze the
// page for seconds. Here the same work is done behind the intro: shaders are
// handed to the driver together and waited on without blocking, then the shop
// is drawn a few meshes at a time into one pixel, with a pause between each
// handful so the page stays responsive.
// ============================================================

import { BackSide, DoubleSide, FrontSide, InstancedMesh, Mesh, MeshDepthMaterial, SkinnedMesh, Texture, WebGLRenderTarget, type Camera, type Material, type Object3D, type Scene, type ToneMapping, type WebGLRenderer } from "three";
import type { Quality } from "@/lib/cafe/quality";

/** Lights that only burn while post-processing is on (see Room). */
export const LAMP_LIGHT = "lamp-light";

/** The layer the warm-up draws on; nothing else in the shop uses it. */
const WARM_LAYER = 31;

/** The faces the shadow pass draws for each side a material shows. */
const SHADOW_SIDE = { [FrontSide]: BackSide, [BackSide]: FrontSide, [DoubleSide]: DoubleSide };

/** Time spent drawing before the page gets a turn. */
const SLICE_MS = 12;

function materialsIn(root: Object3D): Set<Material> {
  const found = new Set<Material>();
  root.traverse((o) => {
    if (o instanceof Mesh) [o.material].flat().forEach((m: Material) => found.add(m));
  });
  return found;
}

/** Asking a finished program for its uniforms still blocks, so each gets its own turn. */
async function readPrograms(gl: WebGLRenderer, materials: Iterable<Material>): Promise<void> {
  type Program = { getUniforms(): unknown };
  const programs = new Set<Program>();
  for (const material of materials) {
    // One material can have several: instanced and plain meshes differ.
    const own = (gl.properties.get(material) as { programs?: Map<string, Program> }).programs;
    own?.forEach((program) => programs.add(program));
  }
  for (const program of programs) {
    program.getUniforms();
    await nextTask();
  }
}

type Composer = { setSize(width: number, height: number): void; render(delta?: number): void };
type Stage = { gl: WebGLRenderer; scene: Scene; camera: Camera };

const nextTask = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

/**
 * Compiles every material in the shop as `quality` will draw it. three builds
 * a different program for each set of lights, with and without shadows, and
 * for drawing to the screen (which tone-maps) rather than to the
 * post-processing buffer, so all three are set up as they are about to be.
 */
export async function compileShop({ gl, scene, camera }: Stage, quality: Quality, toneMapping: ToneMapping): Promise<void> {
  const waits: Promise<unknown>[] = [];
  const shadows = quality.shadows ? shadowCasters(scene) : [];
  // One piece of the shop per turn; each borrows the whole scene's lights.
  for (const piece of [...scene.children.map(meshesIn), shadows]) {
    waits.push(compilePiece({ gl, scene, camera }, piece, quality, toneMapping));
    await nextTask();
  }
  await Promise.all(waits);
  await readPrograms(gl, shadows.map((m) => m.material as Material));
}

function meshesIn(root: Object3D): Mesh[] {
  const found: Mesh[] = [];
  root.traverse((o) => {
    if (o instanceof Mesh) found.push(o);
  });
  return found;
}

/**
 * The shadow pass swaps in a depth material of its own, which three never
 * compiles ahead. These are stand-ins for one caster of each kind, wearing a
 * material that resolves to the same program.
 */
function shadowCasters(scene: Scene): Mesh[] {
  const kinds = new Map<string, Mesh>();
  for (const mesh of meshesIn(scene)) {
    if (!mesh.castShadow) continue;
    for (const own of [mesh.material].flat() as (Material & { map?: Texture | null })[]) {
      const side = own.shadowSide ?? SHADOW_SIDE[own.side];
      const tinted = mesh instanceof InstancedMesh && mesh.instanceColor !== null;
      const kind = [mesh instanceof InstancedMesh, tinted, mesh instanceof SkinnedMesh, side, Boolean(own.map), own.alphaTest > 0].join();
      if (kinds.has(kind)) continue;
      const material = new MeshDepthMaterial({ side, map: own.map ?? null, alphaTest: own.alphaTest });
      kinds.set(kind, Object.create(mesh, { material: { value: material } }) as Mesh);
    }
  }
  return [...kinds.values()];
}

function compilePiece({ gl, scene, camera }: Stage, meshes: Mesh[], quality: Quality, toneMapping: ToneMapping): Promise<unknown> {
  const undo: (() => void)[] = [];
  scene.traverse((o) => {
    if (o.name === LAMP_LIGHT && o.visible && !quality.effects) {
      o.visible = false;
      undo.push(() => (o.visible = true));
    }
    if ("isDirectionalLight" in o && o.castShadow !== quality.shadows) {
      const was = o.castShadow;
      o.castShadow = quality.shadows;
      undo.push(() => (o.castShadow = was));
    }
  });
  const was = gl.toneMapping;
  const buffer = quality.effects ? new WebGLRenderTarget(1, 1) : null;
  gl.setRenderTarget(buffer);
  gl.toneMapping = toneMapping;
  // Programs are chosen during this call; only the wait is asynchronous.
  // three adds the lights it finds in a piece to the scene's, which already
  // has them, so it is shown the meshes alone.
  const piece = { traverse: (visit: (o: Object3D) => void) => meshes.forEach(visit), traverseVisible: () => {} };
  const ready = gl.compileAsync(piece as unknown as Object3D, camera, scene);
  gl.toneMapping = was;
  gl.setRenderTarget(null);
  buffer?.dispose();
  undo.forEach((restore) => restore());
  return ready;
}

/**
 * Compiles the post-processing passes. They draw through gl.render, so one
 * run of the composer with that call swapped for a compile visits every pass
 * with the buffer it really uses, and draws nothing.
 */
export async function compileEffects({ gl, scene }: Stage, composer: Composer, size: { width: number; height: number }): Promise<void> {
  const waits: Promise<unknown>[] = [];
  const materials = new Set<Material>();
  const render = gl.render;
  gl.render = (target: Object3D, camera: Camera) => {
    if (target === scene) return;
    waits.push(gl.compileAsync(target, camera));
    materialsIn(target).forEach((m) => materials.add(m));
  };
  try {
    composer.setSize(size.width, size.height);
    composer.render(0);
  } finally {
    gl.render = render;
  }
  await Promise.all(waits);
  await readPrograms(gl, materials);
}

/**
 * Everything the first draws need that can be done singly: program uniforms,
 * then textures. Stops early once `live` is false.
 */
export async function uploadShop({ gl, scene }: Stage, live: () => boolean): Promise<void> {
  const materials = materialsIn(scene);
  await readPrograms(gl, materials);
  const textures = new Set<Texture>();
  for (const m of materials) if ("map" in m && m.map instanceof Texture) textures.add(m.map);
  for (const texture of textures) {
    if (!live()) return;
    gl.initTexture(texture);
    await nextTask();
  }
}

/** Draws the shop into one pixel, a slice at a time. Stops early once `live` is false. */
export async function drawInSlices({ gl, scene, camera }: Stage, quality: Quality, live: () => boolean): Promise<void> {
  const meshes: Mesh[] = [];
  const lights: Object3D[] = [];
  scene.traverseVisible((o) => {
    if (o instanceof Mesh) meshes.push(o);
    else if ("isLight" in o) lights.push(o);
  });
  const eye = camera.clone();
  eye.layers.set(WARM_LAYER);
  lights.forEach((l) => l.layers.enable(WARM_LAYER));
  const buffer = new WebGLRenderTarget(1, 1);

  let next = 0;
  let count = 1;
  while (next < meshes.length && live()) {
    const batch = meshes.slice(next, next + count);
    next += batch.length;
    const culled = batch.map((m) => m.frustumCulled);
    batch.forEach((m) => {
      m.layers.enable(WARM_LAYER);
      m.frustumCulled = false;
    });
    const start = performance.now();
    // On rungs without post-processing the shop draws straight to the screen,
    // which needs its own programs, so one corner pixel of it is used.
    gl.setRenderTarget(quality.effects ? buffer : null);
    if (!quality.effects) {
      gl.setScissorTest(true);
      gl.setScissor(0, 0, 1, 1);
    }
    if (quality.shadows) gl.shadowMap.needsUpdate = true;
    gl.render(scene, eye);
    gl.setScissorTest(false);
    gl.setRenderTarget(null);
    const took = performance.now() - start;
    batch.forEach((m, i) => {
      m.layers.disable(WARM_LAYER);
      m.frustumCulled = culled[i];
    });
    // Most meshes share work already done, so slices grow until they fill.
    count = took > SLICE_MS ? Math.max(1, Math.floor(count / 2)) : Math.min(64, count * 2);
    await nextTask();
  }
  lights.forEach((l) => l.layers.disable(WARM_LAYER));
  buffer.dispose();
}
