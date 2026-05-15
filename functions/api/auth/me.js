import { verifyJWT } from '../../../lib/jwt.js';

export async function onRequest(context) {
  const cookie = context.request.headers.get('Cookie') || '';
  const tokenMatch = cookie.match(/token=([^;]+)/);
  if (!tokenMatch) {
    return Response.json({ error: '未登录' }, { status: 401 });
  }
  const payload = await verifyJWT(context.env.JWT_SECRET, tokenMatch[1]);
  if (!payload) {
    return Response.json({ error: '无效的登录凭证' }, { status: 401 });
  }

  const user = await context.env.DB.prepare('SELECT id, username, avatar FROM users WHERE id = ?')
    .bind(payload.userId).first();
  if (!user) {
    return Response.json({ error: '用户不存在' }, { status: 401 });
  }
  return Response.json({ id: user.id, username: user.username, avatar: user.avatar || '🔮' });
}