// One small diorama per project, each showing what that project does. All primitives.
import * as THREE from 'three';
import { meta } from '../lib/projects.js';
import { toon } from './shading';
import { add, box, cyl } from './props';

const flat = (color, glow = 0) => toon(color, { glow });
const ball = (r) => new THREE.IcosahedronGeometry(r, 1);

function link(parent, a, b, color) {
  const from = new THREE.Vector3(...a), to = new THREE.Vector3(...b), dir = to.clone().sub(from);
  const m = add(parent, cyl(0.06, 0.06, dir.length(), 6), flat(color, 0.4));
  m.position.copy(from).addScaledVector(dir, 0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
}

const builders = {
  ticketgraph(g) { // the real 7-node graph, with tickets travelling along it
    const at = [[0, 5.2], [-2.8, 4], [0, 4], [2.8, 4], [0, 2.9], [0, 1.9], [0, 0.8]].map(([x, y]) => [x, y, 0]);
    const colors = ['#a06bff', '#8b93a7', '#a06bff', '#ff5d5d', '#a06bff', '#ffc23d', '#3ddc84'];
    at.forEach((p, i) => add(g, box(1.7, 0.6, 0.8), flat(colors[i], 0.25), ...p));
    meta.ticketgraph.graph.edges.forEach(([a, b]) => link(g, at[a], at[b], '#d8ccff'));
    const routes = [[0, 2, 4, 5, 6], [0, 1], [0, 3], [0, 2, 4, 5, 4, 5, 6]];
    const tickets = routes.map((route, i) => add(g, ball(0.26), flat(['#fff', '#8b93a7', '#ff5d5d', '#ffc23d'][i], 1)));
    return (t) => tickets.forEach((ticket, i) => {
      const route = routes[i], f = (t * 0.9 + i * 1.7) % (route.length - 1), k = Math.floor(f);
      ticket.position.set(...at[route[k]]).lerp(new THREE.Vector3(...at[route[k + 1]]), f - k).z = 0.6;
    });
  },
  rove(g) { // cracked road, a phone detecting potholes
    add(g, box(7, 0.25, 3), flat('#3c3f4a'), 0, 0.15, 1);
    for (let x = -3; x <= 3; x += 1.5) add(g, box(0.8, 0.05, 0.14), flat('#f4d35e'), x, 0.3, 1);
    for (const [x, z] of [[-1.8, 0.3], [1.4, 1.7]]) add(g, cyl(0.55, 0.4, 0.08, 9), flat('#14151a'), x, 0.3, z);
    add(g, box(2.4, 4.2, 0.3, 0.25), flat('#151923'), 0, 2.8, -1.2);
    add(g, box(2.1, 3.8, 0.1), flat('#2c6e57', 0.3), 0, 2.8, -1);
    const frame = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1.2, 0.9, 0.1)), new THREE.LineBasicMaterial({ color: '#7dffb8' }));
    g.add(frame);
    add(g, cyl(0.5, 0.35, 0.05, 9), flat('#0d2018'), 0, 2.4, -0.93).rotation.x = Math.PI / 2;
    const pin = add(g, new THREE.ConeGeometry(0.45, 1.1, 8), flat('#ff4d4d', 0.4), 2.8, 2.5, 0);
    pin.rotation.x = Math.PI;
    return (t) => { frame.position.set(Math.sin(t) * 0.35, 2.4 + Math.sin(t * 1.7) * 0.5, -0.85); pin.position.y = 2.4 + Math.abs(Math.sin(t * 2.5)) * 0.8; };
  },
  checker(g) { // two photos, one verdict each, and a scanner sweeping
    const verdicts = [-2, 2].map((x, i) => {
      add(g, box(3, 3.4, 0.3), flat('#f2efe6'), x, 2.4, -0.5);
      add(g, box(2.6, 2.4, 0.1), flat(i ? '#b76cff' : '#64b5ff'), x, 2.7, -0.3);
      add(g, new THREE.ConeGeometry(0.9, 1.1, 4), flat(i ? '#ff6ec7' : '#3f9a5f'), x, 2.1, -0.1);
      add(g, ball(0.3), flat('#ffd45e', 0.5), x + 0.7, 3.4, -0.2);
      return add(g, ball(0.35), flat(i ? '#ff4d4d' : '#3ddc84', 1), x, 4.7, -0.5);
    });
    const beam = add(g, box(7.6, 0.08, 0.08), flat('#6ff7ff', 2), 0, 2, 0.15);
    return (t) => { beam.position.y = 2.5 + Math.sin(t * 1.4) * 1.5; verdicts.forEach((v, i) => v.scale.setScalar(1 + Math.max(0, Math.sin(t * 2 + i * 3)) * 0.35)); };
  },
  banaspati(g) { // a fire spirit reading a tall stack of documents
    for (let i = 0; i < 9; i++) add(g, box(2.6, 0.28, 2), flat(i % 3 ? '#f4f0e6' : '#c9b89a'), -1.8 + Math.sin(i * 2) * 0.15, 0.2 + i * 0.3, 0).rotation.y = Math.sin(i * 5) * 0.2;
    const spirit = new THREE.Group();
    add(spirit, ball(1.05), flat('#ff7a2f', 0.6));
    add(spirit, new THREE.ConeGeometry(0.7, 1.4, 7), flat('#ffb12e', 0.9), 0, 1.3, 0);
    for (const s of [-1, 1]) add(spirit, ball(0.14), flat('#221006'), 0.35 * s, 0.1, 0.95);
    g.add(spirit);
    const bubbles = [0, 1, 2].map((i) => add(g, box(0.9, 0.55, 0.25, 0.2), flat('#fff', 0.5), 0, 4 + i * 0.3, 0));
    return (t) => {
      spirit.position.set(1.8, 2 + Math.sin(t * 2) * 0.25, 0);
      bubbles.forEach((b, i) => { const f = (t * 0.4 + i / 3) % 1; b.position.set(-1.8 + f * 3.6, 3.3 + Math.sin(f * Math.PI) * 1.8, 0.3); b.scale.setScalar(Math.sin(f * Math.PI)); });
    };
  },
  laravel(g) { // PHP tower and React atom exchanging data
    for (let i = 0; i < 4; i++) add(g, box(2 - i * 0.2, 0.8, 2 - i * 0.2), flat(i % 2 ? '#ff7a84' : '#e8333f'), -2.6, 0.5 + i * 0.85, 0);
    const atom = new THREE.Group();
    atom.position.set(2.6, 2.6, 0);
    add(atom, ball(0.45), flat('#58d5f5', 0.7));
    for (let i = 0; i < 3; i++) add(atom, new THREE.TorusGeometry(1.5, 0.08, 8, 48), flat('#58d5f5', 0.5)).rotation.set(1.2, (i * Math.PI) / 3, 0);
    g.add(atom);
    link(g, [-1.5, 2.2, 0], [1.2, 2.2, 0], '#8890a8');
    const packets = [0, 1, 2, 3].map(() => add(g, box(0.35, 0.35, 0.35), flat('#ffd45e', 1)));
    return (t) => { atom.rotation.y = t * 0.8; packets.forEach((p, i) => { const f = (t * 0.5 + i / 4) % 1; p.position.set(-1.5 + 2.7 * (i % 2 ? f : 1 - f), 2.2 + (i % 2 ? 0.35 : -0.35), 0); }); };
  },
  wazuh(g) { // server rack under a shield, attackers bouncing off
    for (const x of [-1.2, 0, 1.2]) {
      add(g, box(1, 2.8, 1), flat('#2a3146'), x, 1.5, 0);
      for (let i = 0; i < 4; i++) add(g, box(0.7, 0.14, 0.06), flat(i % 2 ? '#3ddc84' : '#4aa8ff', 1), x, 0.6 + i * 0.6, 0.53);
    }
    add(g, new THREE.SphereGeometry(3.2, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#63c7ff', wireframe: true, transparent: true, opacity: 0.45 }));
    const rocks = [0, 1, 2, 3, 4].map(() => add(g, ball(0.3), flat('#ff4d3d', 0.8)));
    return (t) => rocks.forEach((r, i) => { const f = (t * 0.45 + i * 0.21) % 1, d = 3.4 + Math.abs(f - 0.5) * 5; r.position.set(Math.cos(i * 2.2) * d * 0.9, 1 + d * 0.45, Math.sin(i * 2.2) * d * 0.5); });
  },
  pelagic(g) { // three signal streams merging into one timeline
    const colors = ['#ff7b6b', '#ffd45e', '#5fd8ff'];
    colors.forEach((c, i) => { link(g, [-3.5, 4 - i * 1.3, 0], [0, 2.7, 0], c); });
    add(g, box(3.6, 2.6, 0.3), flat('#141a2e'), 2, 2.7, -0.2);
    const bars = Array.from({ length: 8 }, (_, i) => add(g, box(0.28, 1, 0.15), flat(colors[i % 3], 0.6), 0.6 + i * 0.4, 2, 0.05));
    const dots = Array.from({ length: 9 }, (_, i) => add(g, ball(0.18), flat(colors[i % 3], 1)));
    return (t) => {
      bars.forEach((b, i) => { const h = 0.5 + Math.abs(Math.sin(t * 1.5 + i)) * 1.5; b.scale.y = h; b.position.y = 1.6 + h / 2; });
      dots.forEach((d, i) => { const f = (t * 0.5 + i / 9) % 1; d.position.set(-3.5 + f * 3.5, 4 - (i % 3) * 1.3 + ((i % 3) * 1.3 - 1.3) * f, 0); });
    };
  },
  koscuci(g) { // a washing machine, tumbling
    add(g, box(3.4, 3.8, 2.4, 0.3), flat('#eef6f8'), 0, 2, 0);
    add(g, new THREE.TorusGeometry(1.15, 0.2, 10, 32), flat('#22c3d6'), 0, 1.8, 1.25);
    add(g, box(2.6, 0.5, 0.1), flat('#22323d'), 0, 3.4, 1.22);
    const drum = new THREE.Group();
    drum.position.set(0, 1.8, 1.25);
    ['#ff6b6b', '#ffd45e', '#6c8cff', '#7ee081'].forEach((c, i) => add(drum, ball(0.34), flat(c), Math.cos(i * 1.57) * 0.6, Math.sin(i * 1.57) * 0.6, 0));
    g.add(drum);
    const foam = Array.from({ length: 10 }, (_, i) => add(g, ball(0.2 + (i % 3) * 0.08), flat('#d9fbff', 0.35)));
    return (t) => { drum.rotation.z = -t * 3; foam.forEach((f, i) => { const k = (t * 0.25 + i * 0.1) % 1; f.position.set(Math.sin(i * 7) * 1.6 + Math.sin(t + i) * 0.2, 3.9 + k * 3, Math.cos(i * 3) * 0.8); f.scale.setScalar(1 - k); }); };
  },
  hybrid(g) { // a particle swarm converging on the best solution in a valley
    const height = (x, z) => 0.3 + (x * x + z * z) * 0.16;
    for (let x = -3; x <= 3; x++) for (let z = -2; z <= 2; z++) add(g, box(0.9, height(x, z), 0.9), flat((x + z) % 2 ? '#3d4a6b' : '#4b5a80'), x, height(x, z) / 2, z);
    add(g, new THREE.OctahedronGeometry(0.45), flat('#3ddc84', 1), 0, 1.6, 0);
    const swarm = Array.from({ length: 18 }, () => add(g, ball(0.18), flat('#ffb020', 1)));
    return (t) => swarm.forEach((p, i) => {
      const k = 1 - ((t * 0.18) % 1), a = i * 2.4 + t * (1 + (i % 3) * 0.3), x = Math.cos(a) * k * (1.5 + (i % 4) * 0.5), z = Math.sin(a) * k * (1 + (i % 3) * 0.4);
      p.position.set(x, height(x, z) + 0.5, z);
    });
  },
  gempa(g) { // epicentre rings and a live seismograph
    add(g, new THREE.ConeGeometry(1.8, 2, 7), flat('#8a5a44'), -2.4, 1, 0);
    const rings = [0, 1, 2].map(() => { const r = add(g, new THREE.TorusGeometry(1, 0.07, 6, 40), flat('#ff6a4d', 1), -2.4, 0.3, 0); r.rotation.x = Math.PI / 2; return r; });
    add(g, box(4, 2.4, 0.3), flat('#141a2e'), 1.6, 2.2, 0);
    const points = new Float32Array(80 * 3);
    const geometry = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(points, 3));
    g.add(new THREE.Line(geometry, new THREE.LineBasicMaterial({ color: '#7dffb8' })));
    return (t) => {
      rings.forEach((r, i) => r.scale.setScalar(0.5 + ((t * 0.5 + i / 3) % 1) * 3));
      for (let i = 0; i < 80; i++) { const x = i / 79; points.set([-0.2 + x * 3.6, 2.2 + Math.sin(i * 1.3 + t * 9) * Math.max(0, Math.sin(x * 6 - t * 2)) ** 4 * 0.9, 0.2], i * 3); }
      geometry.attributes.position.needsUpdate = true;
      geometry.computeBoundingSphere();
    };
  },
  quickbite(g) { // a delivery rider looping between restaurant and home
    for (const [x, c] of [[-2.6, '#ff7a59'], [2.6, '#5fd8ff']]) {
      add(g, box(1.6, 1.4, 1.6), flat('#f4efe2'), x, 0.8, 0);
      add(g, new THREE.ConeGeometry(1.4, 1, 4), flat(c), x, 2, 0).rotation.y = Math.PI / 4;
    }
    const rider = new THREE.Group();
    add(rider, box(0.5, 0.4, 1), flat('#8ccf2e'), 0, 0.5, 0);
    add(rider, ball(0.3), flat('#f0b48a'), 0, 1.2, 0);
    add(rider, box(0.55, 0.55, 0.45), flat('#ff4d4d'), 0, 1, -0.45);
    for (const z of [-0.45, 0.45]) add(rider, cyl(0.25, 0.25, 0.2), flat('#181a22'), 0, 0.25, z).rotation.z = Math.PI / 2;
    g.add(rider);
    const pin = add(g, new THREE.OctahedronGeometry(0.35), flat('#8ccf2e', 1));
    return (t) => { const a = t * 0.9; rider.position.set(Math.sin(a) * 3.6, 0, Math.cos(a) * 2.2); rider.rotation.y = Math.atan2(Math.cos(a) * 3.6, -Math.sin(a) * 2.2); pin.position.set(rider.position.x, 2.4, rider.position.z); pin.rotation.y = t * 2; };
  },
  diskclean(g) { // a drive with junk blocks lifting off it
    add(g, cyl(2.4, 2.4, 1, 32), flat('#aab4c8'), 0, 0.6, 0);
    add(g, cyl(2.45, 2.45, 0.15, 32), flat('#3ddc84', 0.6), 0, 0.9, 0);
    add(g, cyl(0.45, 0.45, 0.2), flat('#3c4358'), 0, 1.2, 0);
    const junk = Array.from({ length: 9 }, (_, i) => add(g, box(0.55, 0.55, 0.55), flat(['#ff6b6b', '#ffd45e', '#6c8cff'][i % 3], 0.3)));
    return (t) => junk.forEach((j, i) => { const f = (t * 0.3 + i / 9) % 1; j.position.set(Math.cos(i * 2.4) * 1.5 * (1 - f) + f * 3, 1.4 + f * 3.5, Math.sin(i * 2.4) * 1.5 * (1 - f)); j.rotation.set(t + i, t, 0); j.scale.setScalar(1 - f * 0.8); });
  },
  experience(g) { // three rising milestones
    ['#5fd8ff', '#a06bff', '#ffb020'].forEach((c, i) => {
      add(g, box(1.6, 1 + i * 1.1, 1.6), flat('#e9e4d8'), -2.4 + i * 2.4, (1 + i * 1.1) / 2, 0);
      add(g, cyl(0.07, 0.07, 1.6, 6), flat('#3c4358'), -2.4 + i * 2.4, 1.8 + i * 1.1, 0);
      add(g, box(1, 0.6, 0.08), flat(c, 0.4), -1.9 + i * 2.4, 2.3 + i * 1.1, 0);
    });
  },
  contact(g) { // mailbox with letters flying out
    add(g, cyl(0.2, 0.2, 2, 8), flat('#7a5138'), 0, 1, 0);
    add(g, box(2.4, 1.5, 1.4, 0.6), flat('#e8333f'), 0, 2.6, 0);
    add(g, box(0.15, 1, 0.5), flat('#ffd45e', 0.4), 1.3, 3.2, 0);
    const letters = [0, 1, 2, 3].map(() => add(g, box(0.9, 0.6, 0.08), flat('#fff', 0.35)));
    return (t) => letters.forEach((l, i) => { const f = (t * 0.25 + i / 4) % 1; l.position.set(Math.sin(f * 5 + i) * 2, 3 + f * 3.5, 0.6); l.rotation.z = Math.sin(t * 2 + i) * 0.4; l.scale.setScalar(Math.sin(f * Math.PI)); });
  },
};

export function buildStation(id) {
  const group = new THREE.Group();
  const tick = builders[id](group);
  return { group, tick };
}
