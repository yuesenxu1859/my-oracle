import { verifyPassword } from '../../../lib/password.js';
import { signJWT } from '../../../lib/jwt.js';
import { checkRateLimit } from '../../../lib/rateLimit.js';

export async function onRequest(context) {
  const { request, env } = context;
  
  const ip = request.headers.get('CF-Connecting-IP') || request.headers.get('X-Forwarded-For') || 'unknown';
  
  const limit = await checkRateLimit(env, ip, 'login', 5, 300);
  if (!limit.allowed) {
    return Response.json({ error: '请求过于频繁，请5分钟后再试' }, { status: 429 });
  }

  const { username, password } = await request.json();

  const user = await env.DB.prepare('SELECT id, username, password_hash, password_salt FROM users WHERE username = ?')
    .bind(username).first();
  if (!user) {
    return Response.json({ error: '用户名或密码错误' }, { status: 401 });
  }

  const ok = await verifyPassword(password, user.password_hash, user.password_salt);
  if (!ok) {
    return Response.json({ error: '用户名或密码错误' }, { status: 401 });
  }

  const token = await signJWT(context.env.JWT_SECRET, { userId: user.id, username: user.username });
  return new Response(JSON.stringify({ success: true, username: user.username }), {
    headers: {
      'Content-Type': 'application/json',
      'Set-Cookie': `token=${token}; HttpOnly; Secure; Path=/; Max-Age=604800; SameSite=Strict`
    }
  });
}