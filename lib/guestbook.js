import fs from 'node:fs';
import path from 'node:path';

// On Cloudflare messages live in KV (its disk is read-only); on your own computer they live in a JSON file.
const file = () => process.env.GUESTBOOK_FILE || path.join(process.cwd(), 'data', 'guestbook.json');

// The newest 24 messages, oldest first.
export async function read(kv) {
  // ponytail: one KV list per visit to the Contact tab; cache it if the plan's daily list limit is ever reached.
  if (kv) return (await kv.list({ limit: 24 })).keys.map((k) => k.metadata.text).reverse();
  return stored().slice(-24);
}

export async function add(input, kv) {
  const text = typeof input === 'string' ? input.replace(/\s+/g, ' ').trim() : '';
  if (!text || text.length > 60) return false;
  if (kv) {
    // One key per message, so two people writing at once can't overwrite each other. KV lists keys
    // alphabetically, so count time down to put the newest first.
    await kv.put(`${String(1e14 - Date.now()).padStart(15, '0')}-${crypto.randomUUID()}`, '', { metadata: { text } });
    return true;
  }
  const all = [...stored(), text].slice(-200);
  fs.mkdirSync(path.dirname(file()), { recursive: true });
  fs.writeFileSync(file(), JSON.stringify(all));
  return true;
}

function stored() {
  try { return JSON.parse(fs.readFileSync(file(), 'utf8')); } catch (e) {
    if (e.code === 'ENOENT') return [];
    throw e; // never overwrite a file we failed to read
  }
}
