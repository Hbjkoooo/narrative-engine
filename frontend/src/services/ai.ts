import type { Message, Preferences } from '@/types';

/**
 * 兼容 OpenAI chat completions 协议的 AI 客户端。
 * DeepSeek / 通义千问 / OpenAI 都用这个协议。
 */

interface ChatParams {
  prefs: Preferences;
  systemPrompt: string;
  pieceSnapshot: string;
  history: Message[];
  userInput: string;
  signal?: AbortSignal;
  onDelta?: (chunk: string) => void;
}

/** 把内部 Message 转成 OpenAI role/content */
function toOpenAIMessages(params: {
  systemPrompt: string;
  pieceSnapshot: string;
  history: Message[];
  userInput: string;
}) {
  const msgs: Array<{ role: 'system' | 'user' | 'assistant'; content: string }> = [];
  msgs.push({ role: 'system', content: params.systemPrompt });
  msgs.push({ role: 'system', content: params.pieceSnapshot });
  for (const m of params.history) {
    const content = m.blocks.map((b) => (b.type === 'piece' ? `<piece>\n${b.content}\n</piece>` : b.content)).join('\n\n');
    msgs.push({ role: m.role, content });
  }
  msgs.push({ role: 'user', content: params.userInput });
  return msgs;
}

/** 流式调用,返回完整文本 */
export async function chatStream({
  prefs,
  systemPrompt,
  pieceSnapshot,
  history,
  userInput,
  signal,
  onDelta,
}: ChatParams): Promise<string> {
  if (!prefs.apiKey) throw new Error('尚未配置 API Key,请先到设置页填写。');
  const url = `${prefs.baseUrl.replace(/\/$/, '')}/chat/completions`;
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${prefs.apiKey}`,
    },
    signal,
    body: JSON.stringify({
      model: prefs.model,
      messages: toOpenAIMessages({ systemPrompt, pieceSnapshot, history, userInput }),
      temperature: prefs.temperature,
      max_tokens: prefs.maxTokens,
      stream: true,
    }),
  });

  if (!res.ok || !res.body) {
    const t = await res.text().catch(() => '');
    throw new Error(`AI 请求失败:${res.status} ${t.slice(0, 200)}`);
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buf = '';
  let full = '';
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buf += decoder.decode(value, { stream: true });
    const lines = buf.split('\n');
    buf = lines.pop() || '';
    for (const line of lines) {
      const t = line.trim();
      if (!t || !t.startsWith('data:')) continue;
      const payload = t.slice(5).trim();
      if (payload === '[DONE]') continue;
      try {
        const j = JSON.parse(payload);
        const delta = j.choices?.[0]?.delta?.content ?? '';
        if (delta) {
          full += delta;
          onDelta?.(delta);
        }
      } catch {
        // 忽略解析失败的行
      }
    }
  }
  return full;
}

/** 非流式(作为降级或测试用) */
export async function chatOnce(params: Omit<ChatParams, 'onDelta'>): Promise<string> {
  const { prefs, systemPrompt, pieceSnapshot, history, userInput, signal } = params;
  if (!prefs.apiKey) throw new Error('尚未配置 API Key,请先到设置页填写。');
  const url = `${prefs.baseUrl.replace(/\/$/, '')}/chat/completions`;
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${prefs.apiKey}`,
    },
    signal,
    body: JSON.stringify({
      model: prefs.model,
      messages: toOpenAIMessages({ systemPrompt, pieceSnapshot, history, userInput }),
      temperature: prefs.temperature,
      max_tokens: prefs.maxTokens,
      stream: false,
    }),
  });
  if (!res.ok) {
    const t = await res.text().catch(() => '');
    throw new Error(`AI 请求失败:${res.status} ${t.slice(0, 200)}`);
  }
  const j = await res.json();
  return j.choices?.[0]?.message?.content ?? '';
}

/** 测试连接 —— 发一条最小请求,看能不能成功 */
export async function testConnection(prefs: Preferences): Promise<{ ok: boolean; message: string; ms?: number }> {
  if (!prefs.apiKey) return { ok: false, message: '尚未填写 API Key' };
  const url = `${prefs.baseUrl.replace(/\/$/, '')}/chat/completions`;
  const started = Date.now();
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${prefs.apiKey}`,
      },
      body: JSON.stringify({
        model: prefs.model,
        messages: [{ role: 'user', content: 'hi' }],
        max_tokens: 1,
        stream: false,
      }),
    });
    const ms = Date.now() - started;
    if (res.ok) return { ok: true, message: `握手成功 · 延时 ${ms}ms`, ms };
    const t = await res.text().catch(() => '');
    return { ok: false, message: `${res.status} ${t.slice(0, 120)}` };
  } catch (e: any) {
    return { ok: false, message: e?.message || '网络错误' };
  }
}
