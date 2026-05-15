import { hashPassword } from '../../../lib/password.js';
import { checkRateLimit } from '../../../lib/rateLimit.js';

export async function onRequest(context) {
  const { request, env } = context;
  
  const ip = request.headers.get('CF-Connecting-IP') || request.headers.get('X-Forwarded-For') || 'unknown';
  
  const limit = await checkRateLimit(env, ip, 'register', 3, 300);
  if (!limit.allowed) {
    return Response.json({ error: '注册过于频繁，请5分钟后再试' }, { status: 429 });
  }

  const { username, password } = await request.json();

  if (!username || !password) {
    return Response.json({ error: '用户名和密码不能为空' }, { status: 400 });
  }

  if (username.length > 8) {
    return Response.json({ error: '用户名不能超过8个字符' }, { status: 400 });
  }

  if (!/^[\u4e00-\u9fa5a-zA-Z0-9]+$/.test(username)) {
    return Response.json({ error: '用户名只能包含中文、英文和数字' }, { status: 400 });
  }

  if (password.length < 8 || password.length > 12) {
    return Response.json({ error: '密码长度必须在8-12位之间' }, { status: 400 });
  }

  if (!/^(?=.*[a-z])(?=.*[0-9])[a-z0-9]{8,12}$/.test(password)) {
    return Response.json({ error: '密码必须包含小写字母和数字' }, { status: 400 });
  }

  const existing = await env.DB.prepare('SELECT id FROM users WHERE username = ?').bind(username).first();
  if (existing) {
    return Response.json({ error: '用户名已存在' }, { status: 400 });
  }

  const { hash, salt } = await hashPassword(password);
  await env.DB.prepare('INSERT INTO users (username, password_hash, password_salt) VALUES (?, ?, ?)')
    .bind(username, hash, salt).run();

  return Response.json({ success: true });
}