// One description of the island. The ground, grass, water, minimap and car all read it.
import { places } from './projects.js';

export const SIZE = 200; // world units covered by the mask texture
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
// Math.hypot is an order of magnitude slower and this runs millions of times on load.
const len = (x, z) => Math.sqrt(x * x + z * z);
const deg = Math.PI / 180;
const polar = (angle, r) => [Math.sin(angle * deg) * r, -Math.cos(angle * deg) * r];

const inner = places.slice(0, 6), outer = places.slice(6);
const links = [[0, 0], [1, 1], [2, 2], [3, 4], [4, 5], [5, 6]].map(([a, b]) => [inner[a].x, inner[a].z, outer[b].x, outer[b].z]);
const roads = [...inner.map((p) => [0, 0, p.x, p.z]), ...links];
export const lakes = [38, 91, 143, 219, 270, 326].map((a, i) => { const [x, z] = polar(a, 47); return { x, z, r: 6 + (i % 3) * 0.7 }; });
export const pitch = { x: 9.5, z: -17, r: 6.5 };
const post = (angle, r) => { const [x, z] = polar(angle, r); return { x, z }; };
export const lamps = [...[30, 90, 150, 210, 270, 330].flatMap((a) => [post(a, 12.4), post(a, 36.4)]), ...[0, 45, 90, 135, 180, 225, 270, 315].map((a) => post(a, 57.4))];
export const lanterns = places.flatMap(({ x, z }) => [-1, 1].map((s) => ({ x: x + s * 6.2, z: z + 3.4 })));

const toSegment = (x, z, [ax, az, bx, bz]) => {
  const dx = bx - ax, dz = bz - az, t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz));
  return len(x - ax - dx * t, z - az - dz * t);
};

// Signed distance to the nearest shoreline: positive on land.
export function shoreAt(x, z) {
  const a = Math.atan2(x, z);
  let d = 88 + Math.sin(a * 5) * 2.2 + Math.sin(a * 11 + 1) * 1.3 - len(x, z);
  for (const l of lakes) {
    const b = Math.atan2(x - l.x, z - l.z);
    d = Math.min(d, len(x - l.x, z - l.z) - l.r - Math.sin(b * 3 + l.x) * 0.8);
  }
  return d;
}

export const heightAt = (x, z) => clamp(shoreAt(x, z) * 0.28, -1.8, 0);

// Distance to the nearest paved area: zero or less means paved.
export function pavedAt(x, z) {
  const r = len(x, z);
  let d = Math.min(r - 11, Math.abs(r - 32) - 2.4, Math.abs(r - 62) - 2.6, len(x - pitch.x, z - pitch.z) - pitch.r);
  for (const s of roads) d = Math.min(d, toSegment(x, z, s) - 2.3);
  for (const p of places) d = Math.min(d, len(x - p.x, z - p.z) - 8.4);
  return d;
}

export function grassAt(x, z, paved = pavedAt(x, z), shore = shoreAt(x, z)) {
  const wobble = Math.sin(x * 0.55 + z * 0.3) * 0.5 + Math.sin(x * 0.23 - z * 0.61 + 2) * 0.5;
  return smooth(0.2, 1.5, paved + wobble * 0.7) * smooth(1.2, 3, shore + wobble * 0.6);
}

const lit = [...lamps.map((l) => ({ ...l, r: 8 })), ...lanterns.map((l) => ({ ...l, r: 6 }))];
// Lamp light on the ground, only visible at night.
function lampAt(x, z) {
  let v = 0;
  for (const l of lit) {
    const dx = x - l.x, dz = z - l.z, d = dx * dx + dz * dz;
    if (d < l.r * l.r) v = Math.max(v, 1 - smooth(0, l.r, Math.sqrt(d)));
  }
  return v;
}

// RGBA bytes: grass, paving, shore distance (-8..8), lamp light.
export function maskData(n) {
  const data = new Uint8Array(n * n * 4);
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) {
      const x = ((i + 0.5) / n - 0.5) * SIZE, z = ((j + 0.5) / n - 0.5) * SIZE, k = (j * n + i) * 4, paved = pavedAt(x, z), shore = shoreAt(x, z);
      data[k] = grassAt(x, z, paved, shore) * 255;
      data[k + 1] = (1 - smooth(-1.4, 0.6, paved)) * 255;
      data[k + 2] = clamp(shore / 16 + 0.5) * 255;
      data[k + 3] = lampAt(x, z) * 255;
    }
  }
  return data;
}
