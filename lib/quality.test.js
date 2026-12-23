import test from 'node:test';
import assert from 'node:assert';
import { guess } from './quality.js';

test('graphics level is guessed from the chip name', () => {
  const d3d = (s) => `ANGLE (X, ${s} Direct3D11 vs_5_0 ps_5_0, D3D11)`;
  assert.equal(guess(d3d('NVIDIA GeForce RTX 3050 6GB Laptop GPU')), 'high');
  assert.equal(guess(d3d('AMD Radeon RX 6600')), 'high');
  assert.equal(guess(d3d('AMD Radeon(TM) Vega 8 Graphics')), 'medium');
  assert.equal(guess(d3d('AMD Radeon(TM) Graphics')), 'medium');
  assert.equal(guess(d3d('AMD Radeon(TM) Vega 10 Graphics')), 'medium');
  assert.equal(guess(d3d('NVIDIA GeForce MX150')), 'medium');
  assert.equal(guess(d3d('Intel(R) Iris(R) Xe Graphics')), 'medium');
  assert.equal(guess(d3d('AMD Radeon(TM) Vega 3 Graphics')), 'low');
  assert.equal(guess(d3d('Intel(R) UHD Graphics 620')), 'low');
  assert.equal(guess('Mali-G52 MC2', { phone: true }), 'low');
  assert.equal(guess('Adreno (TM) 610', { phone: true }), 'low');
  assert.equal(guess('Adreno (TM) 740', { phone: true }), 'medium');
  assert.equal(guess(d3d('Google SwiftShader')), null);
  assert.equal(guess(d3d('Microsoft Basic Render Driver')), null);
});
