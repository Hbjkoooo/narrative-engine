// ========================================
// 叙事引擎 · 核心类型
// ========================================

/** 作品状态 */
export type PieceStatus = 'draft' | 'done';

/** 一篇短篇 */
export interface Piece {
  id: string;
  title: string;
  /** 正文,纯文本多段,段与段用 \n\n 分隔 */
  content: string;
  /** 选中的风格标签 */
  styleTags: string[];
  /** 自定义风格说明(例如:"避免形容词,像日记那样白描") */
  customStyleNote?: string;
  status: PieceStatus;
  createdAt: number;
  updatedAt: number;
}

/** 消息的内容块——对话腔 vs 作品腔 */
export type MessageBlock =
  | { type: 'text'; content: string }
  | { type: 'piece'; content: string };

export type MessageRole = 'user' | 'assistant';

/** 一条消息 */
export interface Message {
  id: string;
  pieceId: string;
  role: MessageRole;
  blocks: MessageBlock[];
  createdAt: number;
}

/** 用户偏好(API Key、模型、语气、默认风格等) */
export interface Preferences {
  provider: 'DeepSeek' | 'OpenAI' | 'Anthropic' | 'Custom';
  baseUrl: string;
  model: string;
  apiKey: string;
  temperature: number;
  maxTokens: number;
  defaultStyleTags: string[];
  /** 主动提问(当用户迟疑时,AI 先问再写) */
  activeAsking: boolean;
  /** 流式打字 */
  streaming: boolean;
  /** 允许一键生成全文(MVP 内默认关) */
  allowFullGeneration: boolean;
  /** 本地保存,不回传 —— 当前是 true(本阶段唯一值) */
  localOnly: boolean;
}
