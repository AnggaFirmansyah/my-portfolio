import { getCloudflareContext } from '@opennextjs/cloudflare';
import { add, read } from '../../../lib/guestbook.js';

export const dynamic = 'force-dynamic';

const kv = () => {
  let env;
  try { ({ env } = getCloudflareContext()); } catch { return undefined; } // not running on Cloudflare
  if (!env.GUESTBOOK) throw new Error('The GUESTBOOK KV binding is missing');
  return env.GUESTBOOK;
};

export async function GET() {
  return Response.json(await read(kv()));
}

// ponytail: no rate limit; add one at the host before this gets real traffic.
export async function POST(req) {
  const body = await req.json().catch(() => null);
  return (await add(body?.text, kv())) ? Response.json({ ok: true }) : Response.json({ ok: false }, { status: 400 });
}
