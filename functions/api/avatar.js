import { verifyJWT } from '../../lib/jwt.js';

export async function onRequest(context) {
  const { request, env } = context;
  const cookie = request.headers.get('Cookie') || '';
  const tokenMatch = cookie.match(/token=([^;]+)/);
  if (!tokenMatch) return Response.json({ error: '未登录' }, { status: 401 });
  const payload = await verifyJWT(context.env.JWT_SECRET, tokenMatch[1]);
  if (!payload) return Response.json({ error: '登录过期' }, { status: 401 });

  if (request.method === 'PUT') {
    const { avatar } = await request.json();
    if (!avatar || typeof avatar !== 'string') {
      return Response.json({ error: '无效的头像' }, { status: 400 });
    }
    await env.DB.prepare('UPDATE users SET avatar = ? WHERE id = ?')
      .bind(avatar, payload.userId).run();
    return Response.json({ success: true, avatar });
  }

  return Response.json({ error: 'Method not allowed' }, { status: 405 });
}
