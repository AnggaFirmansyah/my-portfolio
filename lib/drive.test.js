import test from 'node:test';
import assert from 'node:assert';
import { stepCar, collide, WORLD_RADIUS, stepProp } from './drive.js';
import { Quaternion, Vector3 } from 'three';

const run = (car, input, seconds) => { for (let i = 0; i < seconds * 60; i++) stepCar(car, input, 1 / 60); return car; };
const start = () => ({ x: 0, z: 0, heading: 0, speed: 0 });

test('car drives, stops, and stays in the world', () => {
  const car = run(start(), { throttle: 1 }, 1);
  assert.ok(car.z > 5 && car.speed <= 16);
  assert.ok(Math.abs(run(car, {}, 3).speed) < 0.1);
  assert.ok(Math.hypot(...Object.values(run(start(), { throttle: 1, boost: true }, 20)).slice(0, 2)) <= WORLD_RADIUS + 1e-9);
});

test('car is pushed out of solids', () => {
  const car = collide({ x: 1, z: 0, heading: 0, speed: 10 }, [{ x: 0, z: 0, r: 2 }]);
  assert.equal(car.x, 3.3);
  assert.ok(car.speed < 10);
});

test('a knocked letter settles flat on the ground', () => {
  const o = { p: new Vector3(0, 1, 0), q: new Quaternion(), v: new Vector3(3, 6, -9), spin: new Vector3(-9, 1, -4), half: new Vector3(0.8, 1, 0.4), awake: true };
  for (let i = 0; i < 600; i++) stepProp(o, () => 0, 1 / 60);
  assert.equal(o.awake, false);
  assert.ok([0.8, 1, 0.4].some((h) => Math.abs(o.p.y - h) < 0.02), `rests at ${o.p.y}`);
});
