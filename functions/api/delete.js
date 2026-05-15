import { verifyJWT } from '../../lib/jwt.js';

export async function onRequest(context) {
  const { request, env } = context;
  if (request.method !== 'POST') {
    return Response.json({ error: 'Method not allowed' }, { status: 405 });
  }

  const cookie = request.headers.get('Cookie') || '';
  const tokenMatch = cookie.match(/token=([^;]+)/);
  if (!tokenMatch) return Response.json({ error: '未登录' }, { status: 401 });
  const payload = await verifyJWT(context.env.JWT_SECRET, tokenMatch[1]);
  if (!payload) return Response.json({ error: '登录过期' }, { status: 401 });

  const { id } = await request.json();
  if (!id) {
    return Response.json({ error: '缺少记录ID' }, { status: 400 });
  }

  const msg = await env.DB.prepare(
    'SELECT id, user_id FROM messages WHERE id = ?'
  ).bind(id).first();

  if (!msg) {
    return Response.json({ error: '记录不存在' }, { status: 404 });
  }
  if (msg.user_id !== payload.userId) {
    return Response.json({ error: '无权删除' }, { status: 403 });
  }

  await env.DB.prepare('DELETE FROM messages WHERE id = ?').bind(id).run();

  return Response.json({ success: true });
}
