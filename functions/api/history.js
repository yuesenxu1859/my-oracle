import { verifyJWT } from '../../lib/jwt.js';

export async function onRequest(context) {
  const { request, env } = context;
  const cookie = request.headers.get('Cookie') || '';
  const tokenMatch = cookie.match(/token=([^;]+)/);
  if (!tokenMatch) return Response.json({ error: '未登录' }, { status: 401 });
  const payload = await verifyJWT(context.env.JWT_SECRET, tokenMatch[1]);
  if (!payload) return Response.json({ error: '登录过期' }, { status: 401 });

  const url = new URL(request.url);
  const page = parseInt(url.searchParams.get('page') || '1');
  const limit = 10;
  const offset = (page - 1) * limit;

  const items = await env.DB.prepare(
    `SELECT id, content, extra, created_at FROM messages 
     WHERE user_id = ? AND role = 'assistant' AND extra IS NOT NULL 
     ORDER BY created_at DESC LIMIT ? OFFSET ?`
  ).bind(payload.userId, limit, offset).all();
  const totalRes = await env.DB.prepare(
    `SELECT COUNT(*) as total FROM messages WHERE user_id = ? AND role = 'assistant' AND extra IS NOT NULL`
  ).bind(payload.userId).first();

  return Response.json({
    items: items.results.map(r => ({ ...r, extra: JSON.parse(r.extra) })),
    total: totalRes.total
  });
}
