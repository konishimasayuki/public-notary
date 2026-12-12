import { redis, ID_RE } from '@/lib/redis';

export const dynamic = 'force-dynamic';
const MAX_BYTES = 300_000;
const key = (id) => `gyosei:state:${id}`;

function idOf(req) {
  const id = new URL(req.url).searchParams.get('id') || '';
  return ID_RE.test(id) ? id : null;
}

export async function GET(req) {
  const id = idOf(req);
  if (!id) return Response.json({ error: 'bad id' }, { status: 400 });
  if (!redis) return Response.json({ error: 'sync disabled' }, { status: 503 });
  const data = await redis.get(key(id));
  return Response.json({ data: data || null });
}

export async function PUT(req) {
  const id = idOf(req);
  if (!id) return Response.json({ error: 'bad id' }, { status: 400 });
  if (!redis) return Response.json({ error: 'sync disabled' }, { status: 503 });
  const text = await req.text();
  if (text.length > MAX_BYTES) return Response.json({ error: 'too large' }, { status: 413 });
  let body;
  try { body = JSON.parse(text); } catch { return Response.json({ error: 'bad json' }, { status: 400 }); }
  // 必要な項目だけ保存する
  const clean = {
    it: body && typeof body.it === 'object' ? body.it : {},
    mins: body && typeof body.mins === 'object' ? body.mins : {},
    cnt: body && typeof body.cnt === 'object' ? body.cnt : {},
    ok: body && typeof body.ok === 'object' ? body.ok : {},
    goal: Number.isFinite(body && body.goal) ? Math.max(5, Math.min(200, body.goal)) : 30,
    gt: Number.isFinite(body && body.gt) ? body.gt : 0,
    mock: Array.isArray(body && body.mock)
      ? body.mock.slice(-30).filter((x) => x && typeof x === 'object').map((x) => ({
          t: Number(x.t) || 0, n: String(x.n || '').slice(0, 30),
          ok: Number(x.ok) || 0, tot: Number(x.tot) || 0, min: Number(x.min) || 0,
        }))
      : [],
  };
  await redis.set(key(id), clean);
  return Response.json({ ok: true });
}
