import { redis, ID_RE } from '@/lib/redis';

export const dynamic = 'force-dynamic';
export const maxDuration = 30;

const PER_HOUR = 40;   // 1人あたり1時間の上限
const PER_DAY = 1500;  // 全体の1日の上限（費用の歯止め）
const cut = (s, n) => String(s ?? '').slice(0, n);

function prompt(kind, p) {
  if (kind === 'explain') {
    return `あなたは行政書士試験の講師です。法律をまったく学んだことのない初学者に向けて、次の○×問題を解説してください。
・200〜300字、やさしい言葉で
・身近なたとえ話を1つ入れる
・似た論点でひっかけやすいポイントがあれば1つだけ
・2026年時点の現行法にもとづく。自信がない点は「テキストで確認」と書く
・Markdown記号は使わずプレーンテキストで

問題：${cut(p.q, 400)}
正解：${cut(p.a, 2)}
基本の解説：${cut(p.n, 400)}（根拠：${cut(p.r, 100)}）`;
  }
  if (kind === 'grade') {
    const ans = cut(p.a, 200);
    return `あなたは行政書士試験の記述式の採点者です。受験生の答案を20点満点で採点してください。部分点あり。キーワードの有無、問いへの対応、45字以内かを重視。
次の形式のプレーンテキストだけで答える（Markdown記号は使わない）：
点数：○点／20点
よかった点：…
足りない点：…
書き直し例：（45字以内）

問題：${cut(p.q, 400)}
模範解答：${cut(p.m, 300)}
受験生の答案：${ans}（${[...ans].length}字）`;
  }
  return null;
}

export async function POST(req) {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!redis || !key) return Response.json({ error: 'AI機能は準備中です。' }, { status: 503 });

  let body;
  try { body = await req.json(); } catch { return Response.json({ error: 'bad json' }, { status: 400 }); }
  const { kind, id, p } = body || {};
  if (!ID_RE.test(id || '') || !p || typeof p !== 'object') return Response.json({ error: 'bad request' }, { status: 400 });
  const text = prompt(kind, p);
  if (!text) return Response.json({ error: 'bad kind' }, { status: 400 });

  const hour = Math.floor(Date.now() / 3.6e6);
  const day = Math.floor(Date.now() / 8.64e7);
  const [h, d] = await Promise.all([
    redis.incr(`gyosei:rl:${id}:${hour}`),
    redis.incr(`gyosei:rl:all:${day}`),
  ]);
  if (h === 1) redis.expire(`gyosei:rl:${id}:${hour}`, 3700);
  if (d === 1) redis.expire(`gyosei:rl:all:${day}`, 90000);
  if (h > PER_HOUR || d > PER_DAY) return Response.json({ error: '使いすぎ。少し時間をおいてからもう一度。' }, { status: 429 });

  const model = kind === 'grade' ? (process.env.AI_MODEL_GRADE || 'claude-sonnet-5-5') : (process.env.AI_MODEL_EXPLAIN || 'claude-haiku-5-5');
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
    body: JSON.stringify({ model, max_tokens: 700, messages: [{ role: 'user', content: text }] }),
  });
  if (!r.ok) return Response.json({ error: 'AIの応答を取得できませんでした。' }, { status: 502 });
  const j = await r.json();
  const out = (j.content || []).filter((c) => c.type === 'text').map((c) => c.text).join('');
  return Response.json({ text: out });
}
