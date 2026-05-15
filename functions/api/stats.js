import { verifyJWT } from '../../lib/jwt.js';

export async function onRequest(context) {
  const { request, env } = context;

  const cookie = request.headers.get('Cookie') || '';
  const tokenMatch = cookie.match(/token=([^;]+)/);
  if (!tokenMatch) return Response.json({ error: '未登录' }, { status: 401 });
  const payload = await verifyJWT(context.env.JWT_SECRET, tokenMatch[1]);
  if (!payload) return Response.json({ error: '登录过期' }, { status: 401 });
  const userId = payload.userId;

  const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();

  const totalCount = await env.DB.prepare(
    `SELECT COUNT(*) as count FROM messages WHERE user_id = ? AND role = 'assistant' AND extra IS NOT NULL`
  ).bind(userId).first();

  const weekCount = await env.DB.prepare(
    `SELECT COUNT(*) as count FROM messages WHERE user_id = ? AND role = 'assistant' AND extra IS NOT NULL AND created_at > ?`
  ).bind(userId, oneWeekAgo).first();

  const hexagrams = await env.DB.prepare(
    `SELECT extra FROM messages WHERE user_id = ? AND role = 'assistant' AND extra IS NOT NULL ORDER BY created_at DESC LIMIT 100`
  ).bind(userId).all();

  const hexagramStats = {};
  const upperTrigramCount = {};
  const lowerTrigramCount = {};
  const movingLineCount = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 0: 0 };

  const TRIGRAMS = ['坤', '乾', '兑', '离', '震', '巽', '坎', '艮'];
  const MOVING_LINES = ['上爻', '初爻', '二爻', '三爻', '四爻', '五爻'];

  for (const row of hexagrams.results) {
    try {
      const data = JSON.parse(row.extra);
      if (data.name) {
        hexagramStats[data.name] = (hexagramStats[data.name] || 0) + 1;
      }
      if (data.n1 !== undefined) {
        const lower = TRIGRAMS[data.n1 % 8];
        lowerTrigramCount[lower] = (lowerTrigramCount[lower] || 0) + 1;
      }
      if (data.n2 !== undefined) {
        const upper = TRIGRAMS[data.n2 % 8];
        upperTrigramCount[upper] = (upperTrigramCount[upper] || 0) + 1;
      }
      if (data.n3 !== undefined) {
        const line = data.n3 % 6;
        movingLineCount[line] = (movingLineCount[line] || 0) + 1;
      }
    } catch (e) {
      continue;
    }
  }

  const topHexagrams = Object.entries(hexagramStats)
    .sort((a, b) => b[1] - a[1])
    .map(([name, count]) => ({ name, count }));

  return Response.json({
    totalCount: totalCount?.count || 0,
    weekCount: weekCount?.count || 0,
    topHexagrams,
    upperTrigramCount,
    lowerTrigramCount,
    movingLineCount,
    trigrams: TRIGRAMS
  });
}