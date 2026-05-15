let tableCreated = false;

async function ensureTableExists(env) {
  if (tableCreated) return;
  try {
    await env.DB.prepare(
      'CREATE TABLE IF NOT EXISTS rate_limits (id INTEGER PRIMARY KEY AUTOINCREMENT, ip TEXT NOT NULL, endpoint TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)'
    ).run();
    await env.DB.prepare(
      'CREATE INDEX IF NOT EXISTS idx_rate_limits_ip_endpoint ON rate_limits(ip, endpoint)'
    ).run();
    tableCreated = true;
  } catch (e) {
    console.error('Failed to create rate_limits table:', e);
  }
}

export async function checkRateLimit(env, ip, endpoint, maxRequests, windowSeconds) {
  await ensureTableExists(env);
  await cleanupOldRecords(env);
  
  const cutoff = new Date(Date.now() - windowSeconds * 1000).toISOString();
  
  const count = await env.DB.prepare(
    'SELECT COUNT(*) as count FROM rate_limits WHERE ip = ? AND endpoint = ? AND created_at > ?'
  ).bind(ip, endpoint, cutoff).first();
  
  if (count?.count >= maxRequests) {
    return { allowed: false, remaining: 0 };
  }
  
  await env.DB.prepare(
    'INSERT INTO rate_limits (ip, endpoint, created_at) VALUES (?, ?, CURRENT_TIMESTAMP)'
  ).bind(ip, endpoint).run();
  
  return { allowed: true, remaining: maxRequests - (count?.count || 0) - 1 };
}

async function cleanupOldRecords(env) {
  const cutoff = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  await env.DB.prepare(
    'DELETE FROM rate_limits WHERE created_at < ?'
  ).bind(cutoff).run();
}