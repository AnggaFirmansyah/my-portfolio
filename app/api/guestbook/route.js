import { add, read } from '../../../lib/guestbook.js';

export const dynamic = 'force-dynamic';

export function GET() {
  return Response.json(read().slice(-24));
}

// ponytail: no rate limit; add one at the host before this gets real traffic.
export async function POST(req) {
  const body = await req.json().catch(() => null);
  return add(body?.text) ? Response.json({ ok: true }) : Response.json({ ok: false }, { status: 400 });
}
