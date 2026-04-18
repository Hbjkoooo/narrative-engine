import type { Message, Piece, Preferences } from '@/types';

const NS = 'ne:v1'; // 命名空间,方便后面升级迁移
const K_PIECES = `${NS}:pieces`;
const K_MESSAGES = (pieceId: string) => `${NS}:messages:${pieceId}`;
const K_PREFS = `${NS}:preferences`;
const K_AUTH = `${NS}:auth`;

// ========================================
// Pieces
// ========================================

export function loadPieces(): Piece[] {
  try {
    const raw = localStorage.getItem(K_PIECES);
    if (!raw) return [];
    const arr = JSON.parse(raw) as Piece[];
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

export function savePieces(pieces: Piece[]): void {
  localStorage.setItem(K_PIECES, JSON.stringify(pieces));
}

export function upsertPiece(piece: Piece): void {
  const all = loadPieces();
  const idx = all.findIndex((p) => p.id === piece.id);
  if (idx >= 0) all[idx] = piece;
  else all.unshift(piece);
  savePieces(all);
}

export function getPiece(id: string): Piece | undefined {
  return loadPieces().find((p) => p.id === id);
}

export function deletePiece(id: string): void {
  savePieces(loadPieces().filter((p) => p.id !== id));
  localStorage.removeItem(K_MESSAGES(id));
}

// ========================================
// Messages(每篇一条会话)
// ========================================

export function loadMessages(pieceId: string): Message[] {
  try {
    const raw = localStorage.getItem(K_MESSAGES(pieceId));
    if (!raw) return [];
    const arr = JSON.parse(raw) as Message[];
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

export function saveMessages(pieceId: string, messages: Message[]): void {
  localStorage.setItem(K_MESSAGES(pieceId), JSON.stringify(messages));
}

export function clearMessages(pieceId: string): void {
  localStorage.removeItem(K_MESSAGES(pieceId));
}

// ========================================
// Preferences
// ========================================

export const DEFAULT_PREFS: Preferences = {
  provider: 'DeepSeek',
  baseUrl: 'https://api.deepseek.com/v1',
  model: 'deepseek-chat',
  apiKey: '',
  temperature: 0.7,
  maxTokens: 1024,
  defaultStyleTags: ['冷峻', '短句', '克制'],
  activeAsking: true,
  streaming: true,
  allowFullGeneration: false,
  localOnly: true,
};

export function loadPrefs(): Preferences {
  try {
    const raw = localStorage.getItem(K_PREFS);
    if (!raw) return { ...DEFAULT_PREFS };
    const obj = JSON.parse(raw) as Partial<Preferences>;
    return { ...DEFAULT_PREFS, ...obj };
  } catch {
    return { ...DEFAULT_PREFS };
  }
}

export function savePrefs(p: Preferences): void {
  localStorage.setItem(K_PREFS, JSON.stringify(p));
}

// ========================================
// Auth(MVP 阶段仅标记"已登录",不做真鉴权)
// ========================================

export function isLoggedIn(): boolean {
  return localStorage.getItem(K_AUTH) === '1';
}

export function setLoggedIn(v: boolean): void {
  if (v) localStorage.setItem(K_AUTH, '1');
  else localStorage.removeItem(K_AUTH);
}
