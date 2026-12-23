import fs from 'node:fs';
import path from 'node:path';

// ponytail: JSON file, fine for one long-running server. Serverless hosts (Vercel)
// have a read-only disk: swap these two functions for a database there.
const file = () => process.env.GUESTBOOK_FILE || path.join(process.cwd(), 'data', 'guestbook.json');

export function read() {
  try { return JSON.parse(fs.readFileSync(file(), 'utf8')); } catch (e) {
    if (e.code === 'ENOENT') return [];
    throw e; // never overwrite a file we failed to read
  }
}

export function add(input) {
  const text = typeof input === 'string' ? input.replace(/\s+/g, ' ').trim() : '';
  if (!text || text.length > 60) return false;
  const all = [...read(), text].slice(-200);
  fs.mkdirSync(path.dirname(file()), { recursive: true });
  fs.writeFileSync(file(), JSON.stringify(all));
  return true;
}
