// Car, name letters, billboards and street furniture. Built from shapes, no downloads.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { toon } from './shading';

export function add(parent, geometry, material, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geometry, material);
  m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = true;
  parent.add(m);
  return m;
}
export const box = (w, h, d, r = 0.06) => new RoundedBoxGeometry(w, h, d, 1, Math.min(r, w / 3, h / 3, d / 3));
export const cyl = (a, b, h, n = 14) => new THREE.CylinderGeometry(a, b, h, n);

const polygon = (points) => new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)));
function extrude(shape, depth, bevel = 0.05) {
  const g = new THREE.ExtrudeGeometry(shape, { depth: depth - bevel * 2, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 1, curveSegments: 10 });
  g.translate(0, 0, -depth / 2 + bevel);
  return g;
}

/* ---------- Car: a chunky rally truck facing +z ---------- */
export function makeCar() {
  const car = new THREE.Group(), body = new THREE.Group(), wheels = [];
  const paint = toon('#12c4b2'), trim = toon('#2b2140'), glass = toon('#1b1533'), cream = toon('#ffe9cf'), metal = toon('#8d84b8');
  const side = (shape, width, bevel) => extrude(shape, width, bevel).rotateY(-Math.PI / 2);

  const hull = polygon([[-1.85, 0.62], [-1.85, 1.2], [1.1, 1.2], [1.82, 1.06], [1.92, 0.62], [1.76, 0.62]]);
  hull.absarc(1.1, 0.55, 0.66, 0.1, Math.PI - 0.1, false);
  hull.lineTo(-0.44, 0.62);
  hull.absarc(-1.1, 0.55, 0.66, 0.1, Math.PI - 0.1, false);
  add(body, side(hull, 1.7, 0.06), paint);
  add(body, side(polygon([[-1.6, 1.2], [-1.5, 1.92], [0.2, 1.92], [0.78, 1.2]]), 1.5, 0.07), paint);
  add(body, side(polygon([[-1.32, 1.3], [-1.26, 1.78], [-0.62, 1.78], [-0.62, 1.3]]), 1.56, 0.02), glass);
  add(body, side(polygon([[-0.5, 1.3], [-0.5, 1.78], [0.14, 1.78], [0.5, 1.3]]), 1.56, 0.02), glass);
  add(body, box(1.28, 0.62, 0.05), glass, 0, 1.56, 0.54).rotation.x = -0.68;
  add(body, box(1.2, 0.42, 0.05), glass, 0, 1.55, -1.62).rotation.x = 0.14;
  add(body, box(0.5, 0.02, 1.0), cream, 0, 1.25, 1.25).rotation.x = 0.15; // bonnet stripe
  add(body, box(0.5, 0.03, 1.5), cream, 0, 2.0, -0.65);
  add(body, box(1.86, 0.34, 0.3, 0.1), trim, 0, 0.62, 1.98);
  add(body, box(1.86, 0.34, 0.3, 0.1), trim, 0, 0.66, -1.94);
  add(body, box(1.3, 0.24, 0.06), trim, 0, 0.92, 1.94);
  for (const s of [-1, 1]) {
    add(body, cyl(0.17, 0.17, 0.1, 12), toon('#ffe7a0', { glow: 1.6 }), 0.55 * s, 0.93, 1.96).rotation.x = Math.PI / 2;
    add(body, box(0.28, 0.2, 0.08), toon('#ff3b4e', { glow: 1.1 }), 0.62 * s, 0.98, -1.92);
    add(body, box(0.14, 0.14, 1.1), trim, 0.94 * s, 0.6, 0); // side step
    add(body, box(0.06, 0.06, 1.6), metal, 0.6 * s, 2.12, -0.65);
    add(body, box(0.12, 0.18, 0.2), trim, 0.92 * s, 1.36, 0.55);
    for (const z of [1.1, -1.1]) add(body, new THREE.TorusGeometry(0.68, 0.1, 6, 14, Math.PI), trim, 0.86 * s, 0.55, z).rotation.y = Math.PI / 2;
  }
  for (const z of [-1.3, -0.65, 0]) add(body, box(1.24, 0.06, 0.08), metal, 0, 2.12, z);
  add(body, box(0.75, 0.34, 0.6), toon('#ff7a3c'), -0.12, 2.32, -0.95);
  add(body, box(1.1, 0.14, 0.12), trim, 0, 2.06, 0.16);
  for (const x of [-0.39, -0.13, 0.13, 0.39]) add(body, box(0.18, 0.12, 0.06), toon('#ffe7a0', { glow: 1.6 }), x, 2.06, 0.24);
  add(body, cyl(0.42, 0.42, 0.24), trim, 0, 1.2, -2.02).rotation.x = Math.PI / 2;
  add(body, cyl(0.02, 0.02, 1.3, 5), trim, -0.7, 2.5, -1.4).rotation.x = -0.2;
  add(body, box(0.02, 0.24, 0.4, 0.005), toon('#ff4f6d'), -0.7, 3.0, -1.72);

  const tread = mergeGeometries(Array.from({ length: 12 }, (_, i) => new THREE.BoxGeometry(0.46, 0.12, 0.13).translate(0, 0.57, 0).rotateX((i * Math.PI) / 6)));
  for (const s of [-1, 1]) for (const z of [1.1, -1.1]) {
    const pivot = new THREE.Group(), wheel = new THREE.Group();
    pivot.position.set(0.88 * s, 0.6, z);
    add(wheel, cyl(0.57, 0.57, 0.42, 18).rotateZ(Math.PI / 2), trim);
    add(wheel, tread, trim);
    add(wheel, cyl(0.31, 0.31, 0.46, 8).rotateZ(Math.PI / 2), cream);
    add(wheel, cyl(0.12, 0.12, 0.52, 6).rotateZ(Math.PI / 2), toon('#ff7a3c'));
    pivot.add(wheel);
    car.add(pivot);
    wheels.push({ pivot, wheel, front: z > 0 });
  }
  car.add(body);
  return { car, body, wheels };
}

/* ---------- Name: hand-drawn block capitals, five units tall ---------- */
const letters = {
  A: [[[0, 0], [0, 4], [1, 5], [3, 5], [4, 4], [4, 0], [2.7, 0], [2.7, 1.3], [1.3, 1.3], [1.3, 0]], [[1.3, 2.4], [2.7, 2.4], [2.7, 3.5], [2.4, 3.8], [1.6, 3.8], [1.3, 3.5]]],
  N: [[[0, 0], [0, 5], [1.3, 5], [2.7, 2.5], [2.7, 5], [4, 5], [4, 0], [2.7, 0], [1.3, 2.5], [1.3, 0]]],
  G: [[[1, 0], [0, 1], [0, 4], [1, 5], [4, 5], [4, 3.8], [1.7, 3.8], [1.3, 3.4], [1.3, 1.6], [1.7, 1.2], [2.7, 1.2], [2.7, 1.9], [2, 1.9], [2, 3], [4, 3], [4, 0]]],
  F: [[[0, 0], [0, 5], [3.8, 5], [3.8, 3.8], [1.3, 3.8], [1.3, 3.1], [3.3, 3.1], [3.3, 1.9], [1.3, 1.9], [1.3, 0]]],
  I: [[[0, 0], [0, 5], [1.3, 5], [1.3, 0]]],
  R: [[[0, 0], [0, 5], [3, 5], [4, 4], [4, 2.7], [3.3, 2], [4, 0], [2.6, 0], [2, 1.7], [1.3, 1.7], [1.3, 0]], [[1.3, 2.8], [2.4, 2.8], [2.7, 3.1], [2.7, 3.5], [2.4, 3.8], [1.3, 3.8]]],
  M: [[[0, 0], [0, 5], [1.3, 5], [2.5, 3], [3.7, 5], [5, 5], [5, 0], [3.7, 0], [3.7, 2.6], [2.5, 0.8], [1.3, 2.6], [1.3, 0]]],
  S: [[[0, 0], [0, 1.2], [2.5, 1.2], [2.7, 1.4], [2.7, 1.7], [2.5, 1.9], [1, 1.9], [0, 2.9], [0, 4], [1, 5], [4, 5], [4, 3.8], [1.5, 3.8], [1.3, 3.6], [1.3, 3.3], [1.5, 3.1], [3, 3.1], [4, 2.1], [4, 1], [3, 0]]],
  Y: [[[0, 5], [1.4, 5], [2, 3.4], [2.6, 5], [4, 5], [2.65, 2], [2.65, 0], [1.35, 0], [1.35, 2]]],
  H: [[[0, 0], [0, 5], [1.3, 5], [1.3, 3.1], [2.7, 3.1], [2.7, 5], [4, 5], [4, 0], [2.7, 0], [2.7, 1.9], [1.3, 1.9], [1.3, 0]]],
};
// Returns centred letter meshes with their x offset within the word.
export function makeWord(word, scale) {
  const material = toon('#ffe3dc'), out = [];
  let x = 0;
  for (const char of word) {
    const [outline, hole] = letters[char], width = Math.max(...outline.map((p) => p[0]));
    const shape = polygon(outline);
    if (hole) shape.holes.push(polygon(hole));
    const g = extrude(shape, 1.9, 0.1);
    g.translate(-width / 2, -2.5, 0).scale(scale, scale, scale);
    const mesh = new THREE.Mesh(g, material);
    mesh.castShadow = mesh.receiveShadow = true;
    out.push({ mesh, x: (x + width / 2) * scale });
    x += width + 0.65;
  }
  const total = (x - 0.65) * scale;
  return out.map((l) => ({ ...l, x: l.x - total / 2 }));
}

/* ---------- Street furniture ---------- */
const post = '#6d66a8', wood = '#ff8a4c', woodDark = '#c9552f';

export function makeLamp() {
  const g = new THREE.Group();
  add(g, box(0.62, 0.9, 0.62), toon(post), 0, 0.45, 0);
  add(g, cyl(0.13, 0.2, 2.4, 6), toon(wood), 0, 2, 0);
  add(g, cyl(0.42, 0.24, 0.8, 4), toon('#ffcf7a', { glow: 0.9 }), 0, 3.5, 0).rotation.y = Math.PI / 4;
  for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) add(g, box(0.08, 0.86, 0.08), toon(post), x * 0.29, 3.5, z * 0.29);
  add(g, cyl(0.1, 0.62, 0.4, 4), toon(post), 0, 4.1, 0).rotation.y = Math.PI / 4;
  return g;
}

export function makeLantern() {
  const g = new THREE.Group();
  add(g, box(0.9, 0.16, 0.9), toon(woodDark), 0, 0.08, 0);
  add(g, box(0.62, 0.8, 0.62), toon('#ffc35a', { glow: 1.1 }), 0, 0.56, 0);
  for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) add(g, box(0.12, 0.9, 0.12), toon(woodDark), x * 0.34, 0.55, z * 0.34);
  add(g, cyl(0.32, 0.72, 0.3, 4), toon(wood), 0, 1.1, 0).rotation.y = Math.PI / 4;
  return g;
}

export function makeBench() {
  const g = new THREE.Group();
  for (const s of [-1, 1]) { add(g, box(0.16, 0.6, 0.9), toon(post), s * 1.1, 0.3, 0); add(g, box(0.16, 1, 0.16), toon(post), s * 1.1, 1, -0.4).rotation.x = -0.15; }
  for (const z of [-0.25, 0.05, 0.35]) add(g, box(2.6, 0.1, 0.24), toon(wood), 0, 0.64, z);
  for (const y of [0.98, 1.3]) add(g, box(2.6, 0.24, 0.09), toon(wood), 0, y, -0.4);
  return g;
}

export function makeFence() {
  const g = new THREE.Group();
  for (const x of [-1.5, 0, 1.5]) add(g, box(0.24, 1.3, 0.24), toon(post), x, 0.65, 0);
  add(g, box(3.5, 0.26, 0.12), toon(wood), 0, 0.95, 0.12).rotation.z = 0.03;
  add(g, box(3.5, 0.26, 0.12), toon(wood), 0, 0.5, 0.12).rotation.z = -0.02;
  return g;
}

export function makeCrate(size = 1.2) {
  const g = new THREE.Group(), h = size / 2;
  add(g, box(size * 0.88, size * 0.88, size * 0.88), toon('#f0403a'));
  const bars = [];
  for (const a of [-1, 1]) for (const b of [-1, 1]) {
    bars.push(new THREE.BoxGeometry(size, 0.17, 0.17).translate(0, a * (h - 0.085), b * (h - 0.085)));
    bars.push(new THREE.BoxGeometry(0.17, size, 0.17).translate(a * (h - 0.085), 0, b * (h - 0.085)));
    bars.push(new THREE.BoxGeometry(0.17, 0.17, size).translate(a * (h - 0.085), b * (h - 0.085), 0));
  }
  add(g, mergeGeometries(bars), toon('#a99bd0'));
  return g;
}

export function makeGoal() {
  const g = new THREE.Group(), white = toon('#fff1e8');
  for (const s of [-1, 1]) { add(g, cyl(0.11, 0.11, 2.6, 8), white, s * 2.6, 1.3, 0); add(g, cyl(0.07, 0.07, 3, 6), white, s * 2.6, 1.25, -0.85).rotation.x = 0.6; }
  add(g, cyl(0.11, 0.11, 5.4, 8), white, 0, 2.6, 0).rotation.z = Math.PI / 2;
  const net = [];
  for (let i = 0; i <= 12; i++) net.push(new THREE.BoxGeometry(0.03, 2.9, 0.03).rotateX(0.6).translate(-2.6 + i * 0.433, 1.25, -0.85));
  for (let i = 0; i <= 6; i++) net.push(new THREE.BoxGeometry(5.2, 0.03, 0.03).translate(0, 2.5 - i * 0.41, -0.05 - i * 0.28));
  add(g, mergeGeometries(net), toon('#ffd9d0'));
  return g;
}

export function makeBall() {
  const g = new THREE.Group();
  add(g, new THREE.IcosahedronGeometry(0.75, 3), toon('#fff4ea', { smooth: true }));
  const spots = [], v = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), q = new THREE.Quaternion(), at = new THREE.IcosahedronGeometry(1, 0).attributes.position, seen = new Set();
  for (let i = 0; i < at.count; i++) {
    v.fromBufferAttribute(at, i).normalize();
    const key = v.toArray().map((n) => n.toFixed(2)).join();
    if (seen.has(key)) continue;
    seen.add(key);
    spots.push(new THREE.CylinderGeometry(0.24, 0.27, 0.06, 5).applyQuaternion(q.setFromUnitVectors(up, v)).translate(v.x * 0.735, v.y * 0.735, v.z * 0.735));
  }
  add(g, mergeGeometries(spots), toon('#2b2140'));
  return g;
}

/* ---------- Billboards ---------- */
export function boardTexture(number, { title, kind }, accent, family) {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 400;
  const g = c.getContext('2d');
  g.fillStyle = '#1d1433'; g.fillRect(0, 0, 1024, 400);
  g.fillStyle = accent; g.beginPath(); g.moveTo(0, 0); g.lineTo(300, 0); g.lineTo(190, 400); g.lineTo(0, 400); g.fill();
  g.fillStyle = '#1d1433'; g.textBaseline = 'middle'; g.textAlign = 'center';
  g.font = `700 270px ${family}`; g.fillText(number, 122, 206);
  g.textAlign = 'left'; g.fillStyle = '#fff6ec';
  let size = 230;
  do { g.font = `700 ${size}px ${family}`; size -= 4; } while (g.measureText(title.toUpperCase()).width > 700);
  g.fillText(title.toUpperCase(), 282, kind ? 158 : 206);
  if (kind) {
    size = 52;
    do { g.font = `800 ${size}px Raleway, system-ui, sans-serif`; size -= 2; } while (g.measureText(kind).width > 710);
    g.fillStyle = accent; g.fillText(kind, 262, 312);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

export function makeBoard() {
  const g = new THREE.Group();
  for (const s of [-1, 1]) {
    add(g, box(0.5, 8, 0.5), toon(post), s * 4.5, 4, 0);
    add(g, box(0.8, 0.7, 0.8), toon('#4c4585'), s * 4.5, 0.35, 0);
    add(g, box(0.72, 0.3, 0.72), toon('#4c4585'), s * 4.5, 8.05, 0);
  }
  for (const y of [4.1, 7.65]) add(g, box(9, 0.42, 0.42), toon(wood), 0, y, 0);
  add(g, box(8.6, 3.3, 0.16), toon(woodDark), 0, 5.88, -0.08);
  const face = add(g, new THREE.PlaneGeometry(8.3, 3.24), toon('#ffffff', { map: new THREE.Texture(), glow: 0.2 }), 0, 5.88, 0.06);
  face.castShadow = false;
  return { group: g, face };
}

export function markerTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  g.translate(64, 64); g.rotate(Math.PI / 4);
  g.fillStyle = '#1d1433'; g.beginPath(); g.roundRect(-40, -40, 80, 80, 14); g.fill();
  g.fillStyle = '#fff'; g.beginPath(); g.roundRect(-26, -26, 52, 52, 7); g.fill();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/* ---------- Trees ---------- */
export function trunkGeometry() {
  const limb = (r0, r1, from, to) => {
    const a = new THREE.Vector3(...from), d = new THREE.Vector3(...to).sub(a);
    return new THREE.CylinderGeometry(r1, r0, d.length(), 6).translate(0, d.length() / 2, 0)
      .applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize())).translate(a.x, a.y, a.z);
  };
  return mergeGeometries([limb(0.34, 0.22, [0, -0.2, 0], [0.15, 1.7, 0]), limb(0.2, 0.09, [0.12, 1.5, 0], [1.15, 3.1, 0.2]), limb(0.2, 0.09, [0.12, 1.6, 0], [-0.9, 3.2, -0.3]), limb(0.17, 0.08, [0.14, 1.6, 0], [0.2, 3.7, 0.3])]);
}
// Leaf-ball offsets [x, y, z, radius] sitting on those limbs.
export const crown = [[1.35, 3.3, 0.2, 1.25], [-1.1, 3.4, -0.3, 1.35], [0.2, 4.3, 0.2, 1.4], [0.35, 3.2, 1.1, 1.05], [0, 3.3, -1.1, 1.1]];
