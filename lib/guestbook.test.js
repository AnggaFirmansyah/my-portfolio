import test from 'node:test';
import assert from 'node:assert';
import os from 'node:os';
import path from 'node:path';
import fs from 'node:fs';
import { add, read } from './guestbook.js';

test('guestbook validates and stores', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gb-'));
  process.env.GUESTBOOK_FILE = path.join(dir, 'g.json');
  for (const bad of ['', '   ', 'x'.repeat(61), 42, null]) assert.equal(add(bad), false);
  assert.equal(add('  hi \n there '), true);
  assert.deepEqual(read(), ['hi there']);
  fs.writeFileSync(process.env.GUESTBOOK_FILE, '{broken');
  assert.throws(() => add('again'));
  fs.rmSync(dir, { recursive: true });
});
