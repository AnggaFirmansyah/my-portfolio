import test from 'node:test';
import assert from 'node:assert';
import { places } from './projects.js';
import { heightAt, grassAt, lakes, pitch } from './terrain.js';

test('every place and path is dry, paved ground', () => {
  for (const p of [...places, pitch, { x: 0, z: 8 }]) {
    for (let a = 0; a < 6.28; a += 0.5) assert.equal(heightAt(p.x + Math.sin(a) * 6, p.z + Math.cos(a) * 6), 0);
    assert.equal(grassAt(p.x, p.z), 0);
  }
  for (let a = 0; a < 6.28; a += 0.02) for (const r of [32, 62]) assert.equal(heightAt(Math.sin(a) * r, Math.cos(a) * r), 0);
});

test('lakes and sea are below the water line', () => {
  for (const l of lakes) assert.ok(heightAt(l.x, l.z) < -1);
  assert.ok(heightAt(0, 98) < -1);
});
