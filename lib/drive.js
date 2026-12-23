// Arcade car movement, circle collisions and knockable props. Tested without WebGL.
import { Matrix4, Quaternion, Vector3 } from 'three';

export const WORLD_RADIUS = 78;

export function stepCar(car, { throttle = 0, steer = 0, boost = false }, dt) {
  const max = boost ? 26 : 16;
  car.speed += throttle * (throttle * car.speed < 0 ? 40 : 22) * dt;
  car.speed *= Math.exp(-dt * (throttle ? 0.6 : 2.4));
  car.speed = Math.min(max, Math.max(-8, car.speed));
  // Steering fades in with speed and flips in reverse, like a real car.
  car.heading -= steer * Math.max(-1, Math.min(1, car.speed / 6)) * 2.3 * dt;
  car.x += Math.sin(car.heading) * car.speed * dt;
  car.z += Math.cos(car.heading) * car.speed * dt;
  const d = Math.hypot(car.x, car.z);
  if (d > WORLD_RADIUS) {
    car.x *= WORLD_RADIUS / d;
    car.z *= WORLD_RADIUS / d;
    car.speed *= 0.5;
  }
  return car;
}

export function collide(car, solids, radius = 1.3) {
  for (const s of solids) {
    const dx = car.x - s.x, dz = car.z - s.z, d = Math.hypot(dx, dz), min = s.r + radius;
    if (d >= min || d === 0) continue;
    car.x = s.x + (dx / d) * min;
    car.z = s.z + (dz / d) * min;
    car.speed *= 0.9;
  }
  return car;
}

const q = new Quaternion(), axis = new Vector3(), up = new Vector3(), m = new Matrix4();

// One step of a loose object: { p, q, v, spin, half (box half-size) or ball (radius), awake }.
// ponytail: props ignore each other; use a physics engine if stacks ever matter.
export function stepProp(o, ground, dt) {
  if (!o.awake) return;
  o.v.y -= 26 * dt;
  o.p.addScaledVector(o.v, dt);
  const turn = o.spin.length();
  if (turn > 1e-4) o.q.premultiply(q.setFromAxisAngle(axis.copy(o.spin).divideScalar(turn), turn * dt)).normalize();
  const e = m.makeRotationFromQuaternion(o.q).elements, rows = [e[1], e[5], e[9]];
  const reach = o.ball ?? Math.abs(rows[0]) * o.half.x + Math.abs(rows[1]) * o.half.y + Math.abs(rows[2]) * o.half.z;
  const floor = ground(o.p.x, o.p.z) + reach;
  if (o.p.y > floor) return;
  o.p.y = floor;
  o.v.y = o.v.y < -2 ? o.v.y * -0.35 : 0;
  const drag = Math.exp(-dt * (o.ball ? 0.7 : 6));
  o.v.x *= drag; o.v.z *= drag;
  let resting = true;
  if (o.ball) o.spin.set(o.v.z, 0, -o.v.x).divideScalar(o.ball);
  else { // topple onto the nearest face
    o.spin.multiplyScalar(Math.exp(-dt * 7));
    const k = rows.reduce((best, r, i) => (Math.abs(r) > Math.abs(rows[best]) ? i : best), 0);
    axis.set(e[k * 4], e[k * 4 + 1], e[k * 4 + 2]);
    q.setFromUnitVectors(axis, up.set(0, Math.sign(rows[k]), 0)).multiply(o.q);
    o.q.slerp(q, Math.min(1, dt * 9));
    resting = Math.abs(rows[k]) > 0.9999;
  }
  if (resting && o.v.lengthSq() < 0.01) o.awake = false;
}
