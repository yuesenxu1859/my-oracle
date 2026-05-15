const MAX_DIVINATION_RECORDS = 100;

export async function enforceMessageLimit(env, userId) {
  const count = await env.DB.prepare(
    'SELECT COUNT(*) as count FROM messages WHERE user_id = ? AND role = "assistant" AND extra IS NOT NULL'
  ).bind(userId).first();
  
  if (count?.count >= MAX_DIVINATION_RECORDS) {
    await env.DB.prepare(
      'DELETE FROM messages WHERE user_id = ? AND role = "assistant" AND extra IS NOT NULL ORDER BY created_at ASC LIMIT 1'
    ).bind(userId).run();
  }
}

export async function getUserDivinationCount(env, userId) {
  const count = await env.DB.prepare(
    'SELECT COUNT(*) as count FROM messages WHERE user_id = ? AND role = "assistant" AND extra IS NOT NULL'
  ).bind(userId).first();
  return count?.count || 0;
}

export { MAX_DIVINATION_RECORDS };