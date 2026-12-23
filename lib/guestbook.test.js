import test from 'node:test';
import assert from 'node:assert';
import os from 'node:os';
import path from 'node:path';
import fs from 'node:fs';
import { add, read } from './guestbook.js';

const bad = ['', '   ', 'x'.repeat(61), 42, null];

test('guestbook validates and stores in a file', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gb-'));
  process.env.GUESTBOOK_FILE = path.join(dir, 'g.json');
  for (const b of bad) assert.equal(await add(b), false);
  assert.equal(await add('  hi \n there '), true);
  assert.deepEqual(await read(), ['hi there']);
  fs.writeFileSync(process.env.GUESTBOOK_FILE, '{broken');
  await assert.rejects(add('again'));
  fs.rmSync(dir, { recursive: true });
});

test('guestbook keeps the newest 24 in KV, oldest first', async (t) => {
  const map = new Map();
  const kv = {
    put: async (name, _, { metadata }) => { map.set(name, metadata); },
    list: async ({ limit }) => ({ keys: [...map].sort(([a], [b]) => (a < b ? -1 : 1)).slice(0, limit).map(([name, metadata]) => ({ name, metadata })) }),
  };
  t.mock.timers.enable({ apis: ['Date'], now: 1.8e12 });
  for (const b of bad) assert.equal(await add(b, kv), false);
  for (let i = 0; i < 30; i++) { await add(`m${i}`, kv); t.mock.timers.tick(1); }
  assert.deepEqual(await read(kv), Array.from({ length: 24 }, (_, i) => `m${i + 6}`));
});
