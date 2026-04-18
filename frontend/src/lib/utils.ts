import type { MessageBlock } from '@/types';

/**
 * 预设风格标签
 */
export const PRESET_STYLE_TAGS = [
  '冷峻',
  '短句',
  '克制',
  '抒情',
  '意识流',
  '口语',
  '白描',
  '诗化',
] as const;

/**
 * 把 AI 返回的文本拆成 text / piece 两种 block。
 * 约定:作品片段用 <piece>...</piece> 包裹。
 *
 * 例如:
 *   "我听到了。我试着接一段:
 *   <piece>
 *   雨下了整整一个下午。
 *   </piece>
 *   你看看这样是否对味。"
 *
 * 被解析成:
 *   [
 *     { type: 'text',  content: '我听到了。我试着接一段:' },
 *     { type: 'piece', content: '雨下了整整一个下午。' },
 *     { type: 'text',  content: '你看看这样是否对味。' },
 *   ]
 */
export function parseAssistantReply(raw: string): MessageBlock[] {
  if (!raw) return [];
  const blocks: MessageBlock[] = [];
  const pattern = /<piece>([\s\S]*?)<\/piece>/g;
  let cursor = 0;
  let m: RegExpExecArray | null;
  while ((m = pattern.exec(raw)) !== null) {
    const before = raw.slice(cursor, m.index).trim();
    if (before) blocks.push({ type: 'text', content: before });
    const pieceContent = m[1].trim();
    if (pieceContent) blocks.push({ type: 'piece', content: pieceContent });
    cursor = m.index + m[0].length;
  }
  const tail = raw.slice(cursor).trim();
  if (tail) blocks.push({ type: 'text', content: tail });

  // 完全没匹配到标签 → 整段都是对话
  if (blocks.length === 0) blocks.push({ type: 'text', content: raw.trim() });
  return blocks;
}

/**
 * 字符数(中文和英文各算一字,忽略空白)
 */
export function countWords(text: string): number {
  if (!text) return 0;
  return [...text.replace(/\s/g, '')].length;
}

/**
 * 相对时间
 */
export function relativeTime(ts: number): string {
  const diff = Date.now() - ts;
  const m = Math.floor(diff / 60000);
  if (m < 1) return '刚刚';
  if (m < 60) return `${m} 分钟前`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} 小时前`;
  const d = Math.floor(h / 24);
  if (d === 1) return '昨天';
  if (d < 7) return `${d} 天前`;
  if (d < 14) return '上周';
  if (d < 30) return `${Math.floor(d / 7)} 周前`;
  return new Date(ts).toLocaleDateString('zh-CN');
}

/**
 * 小写罗马数字(i, ii, iii, iv …… 到 xx 够用了)
 */
export function romanLower(n: number): string {
  const map: Array<[number, string]> = [
    [10, 'x'],
    [9, 'ix'],
    [5, 'v'],
    [4, 'iv'],
    [1, 'i'],
  ];
  let r = '';
  let x = n;
  for (const [v, s] of map) {
    while (x >= v) {
      r += s;
      x -= v;
    }
  }
  return r || 'i';
}

/**
 * 生成短 id(不要依赖 crypto.randomUUID,兼容一些老 webview)
 */
export function uid(prefix = ''): string {
  const r = Math.random().toString(36).slice(2, 10);
  const t = Date.now().toString(36);
  return `${prefix}${t}${r}`;
}

/**
 * classnames 简版
 */
export function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ');
}
