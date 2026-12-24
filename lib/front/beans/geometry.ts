// ============================================================
// ONE COFFEE BEAN
// ============================================================

import { Float32BufferAttribute, InstancedBufferGeometry } from "three";

/** A bean with a real crease on its front. `aCrease` is 1 in the crease, where the bean is darker. */
export function beanGeometry(around: number, along: number): InstancedBufferGeometry {
  const positions: number[] = [];
  const creases: number[] = [];
  const index: number[] = [];
  for (let i = 0; i <= along; i++) {
    for (let j = 0; j <= around; j++) {
      const v = (i / along) * Math.PI;
      const u = (j / around) * Math.PI * 2;
      const bunched = u + 0.5 * Math.sin(2 * u); // more columns near the crease
      const y = Math.cos(v);
      const x = Math.sin(bunched) * Math.sin(v);
      let z = Math.cos(bunched) * Math.sin(v);
      let crease = 0;
      if (z > 0) {
        const off = (x - 0.13 * Math.sin(y * 2.7)) / 0.15;
        crease = Math.exp(-off * off) * Math.min(1, (1 - y * y) * 2.2);
        z = z * 0.72 - crease * 0.3;
      }
      positions.push(x * 0.7, y, z * 0.56);
      creases.push(crease);
    }
  }
  const row = around + 1;
  for (let i = 0; i < along; i++) {
    for (let j = 0; j < around; j++) {
      const a = i * row + j;
      const b = a + row;
      index.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }
  const geometry = new InstancedBufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  geometry.setAttribute("aCrease", new Float32BufferAttribute(creases, 1));
  geometry.setIndex(index);
  geometry.computeVertexNormals();

  // The first and last column are the same line on the bean, so they share a normal and hide the seam.
  const normal = geometry.attributes.normal;
  for (let i = 0; i <= along; i++) {
    const a = i * row;
    const b = a + around;
    const x = normal.getX(a) + normal.getX(b);
    const y = normal.getY(a) + normal.getY(b);
    const z = normal.getZ(a) + normal.getZ(b);
    const length = Math.hypot(x, y, z) || 1;
    normal.setXYZ(a, x / length, y / length, z / length);
    normal.setXYZ(b, x / length, y / length, z / length);
  }
  return geometry;
}
