import { verifyJWT } from '../../lib/jwt.js';
import { enforceMessageLimit } from '../../lib/messageLimit.js';

const TRIGRAMS = { 0: "坤", 1: "乾", 2: "兑", 3: "离", 4: "震", 5: "巽", 6: "坎", 7: "艮" };
const MOVING_LINES = { 1: "初爻", 2: "二爻", 3: "三爻", 4: "四爻", 5: "五爻", 0: "上爻" };

export async function onRequest(context) {
  const { request, env } = context;
  
  const cookie = request.headers.get('Cookie') || '';
  const tokenMatch = cookie.match(/token=([^;]+)/);
  if (!tokenMatch) return Response.json({ error: '未登录' }, { status: 401 });
  const payload = await verifyJWT(context.env.JWT_SECRET, tokenMatch[1]);
  if (!payload) return Response.json({ error: '登录过期' }, { status: 401 });
  const userId = payload.userId;

  const { message, randomNumbers, topic, currentGua, messages: ctxMessages } = await request.json();
  const isDivination = randomNumbers && randomNumbers.length === 3;

  await enforceMessageLimit(env, userId);

  await env.DB.prepare('INSERT INTO messages (user_id, role, content) VALUES (?, ?, ?)')
    .bind(userId, 'user', message).run();

  let replyText = '';
  let extra = null;

  if (isDivination) {
    const [n1, n2, n3] = randomNumbers;
    const upGua = TRIGRAMS[n2 % 8];
    const downGua = TRIGRAMS[n1 % 8];
    const mLine = MOVING_LINES[n3 % 6];

    const prompt = `你是周易古籍库。外卦${upGua}，内卦${downGua}，动爻${mLine}。

规则：卦名=上卦+下卦（上乾下坤→天地否，上下相同→震为雷）。严禁弄反。
卦名必须包含完整的上下卦组合，如"雷山小过"而非"小过"。

输出JSON：
{"name":"雷山小过（完整卦名）","judgment":"卦辞","line":"${mLine}爻辞","xiang_big":"大象传","xiang_small":"小象传"}
只输出JSON。`;

    try {
      const deepseekRes = await fetch('https://api.deepseek.com/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${env.DEEPSEEK_API_KEY}`
        },
        body: JSON.stringify({
          model: 'deepseek-v4-pro',
          messages: [
            { role: 'system', content: '你是一个只输出 JSON 原文的易经古籍机器人。' },
            { role: 'user', content: prompt }
          ],
          temperature: 0.1,
          max_tokens: 400
        })
      });

      const data = await deepseekRes.json();
      const content = data.choices[0].message.content.replace(/```json|```/g, '');
      const aiJson = JSON.parse(content);
      const cleanText = (text) => text?.trim().replace(/。+$/, '').replace(/。+/g, '。') || '';
      replyText = `您占得《${aiJson.name}》卦。卦辞：${cleanText(aiJson.judgment)}。${cleanText(aiJson.line)}。大象传：${cleanText(aiJson.xiang_big)}。小象传：${cleanText(aiJson.xiang_small)}。`;
      extra = { name: aiJson.name, judgment: aiJson.judgment, line: aiJson.line, xiang_big: aiJson.xiang_big, xiang_small: aiJson.xiang_small, n1, n2, n3, topic: topic || '' };
    } catch (error) {
      replyText = `占卜结果：上卦${upGua}，下卦${downGua}，动爻${mLine}。请根据易经解读此卦象。`;
      extra = { name: `${upGua}${downGua}`, line: mLine, n1, n2, n3, topic: topic || '' };
    }
  } else {
    const messages = (ctxMessages && ctxMessages.length > 0)
      ? ctxMessages.map(row => ({ role: row.role, content: row.content }))
      : [];
    messages.push({ role: 'user', content: message });

    const FORMAT = '用Markdown：**加粗**强调、*斜体*引经文、- 列表、段落空行。限200字内完整收尾，勿截断。';

    let systemPrompt = `你是周易专家。${FORMAT}`;

    if (currentGua && currentGua.name) {
      systemPrompt = `你是周易专家。${FORMAT}

当前卦象：${currentGua.name}，卦辞：${currentGua.judgment || '无'}，动爻：${currentGua.line || '无'}，大象：${currentGua.xiangBig || '无'}，小象：${currentGua.xiangSmall || '无'}，事项：${currentGua.topic || '无'}

两段式回答，限200字内完整收尾：
一、卦象与动爻：先概述卦象整体含义，再解析动爻的启示。
二、结合事项`;
    }

    try {
      const deepseekRes = await fetch('https://api.deepseek.com/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${env.DEEPSEEK_API_KEY}`
        },
        body: JSON.stringify({
          model: 'deepseek-v4-flash',
          messages: [{ role: 'system', content: systemPrompt }, ...messages],
          temperature: 0.7,
          max_tokens: 1500
        })
      });
      const data = await deepseekRes.json();
      replyText = data.choices[0].message.content;
    } catch (error) {
      replyText = '抱歉，暂时无法获取AI回复。';
    }
  }

  await env.DB.prepare('INSERT INTO messages (user_id, role, content, extra) VALUES (?, ?, ?, ?)')
    .bind(userId, 'assistant', replyText, extra ? JSON.stringify(extra) : null).run();

  return Response.json({ reply: replyText, extra });
}
