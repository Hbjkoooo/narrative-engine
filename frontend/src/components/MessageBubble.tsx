import type { Message } from '@/types';
import PieceCard from './PieceCard';

export interface MessageBubbleProps {
  message: Message;
  /** AI 是否正在流式输出(给 meta 加三个点) */
  streaming?: boolean;
  /** 某个 piece 正在重写 */
  rewritingBlockIdx?: number | null;
  onRewritePiece?: (blockIdx: number, text: string) => void;
  onReplaceSelected?: (paragraphs: string[]) => void;
  onAppend?: (paragraphs: string[]) => void;
}

/**
 * 单条消息气泡。
 * - user: 右侧米色气泡
 * - assistant: 左侧 "— 叙事引擎" 小标 + 文本 + 可能夹着 PieceCard
 */
export default function MessageBubble({
  message,
  streaming,
  rewritingBlockIdx,
  onRewritePiece,
  onReplaceSelected,
  onAppend,
}: MessageBubbleProps) {
  if (message.role === 'user') {
    const text = message.blocks.map((b) => b.content).join('\n\n');
    return (
      <div className="msg msg-user fade-in mb-[26px] ml-auto max-w-[80%] bg-user-bubble py-3 px-[18px] rounded-tl-sm rounded-tr-2xl rounded-br-2xl rounded-bl-2xl">
        <div className="text-ink text-[15px] leading-[1.85] font-serif whitespace-pre-wrap">
          {text}
        </div>
      </div>
    );
  }

  return (
    <div className="msg msg-ai fade-in mb-[26px] max-w-[92%] pr-5">
      <div className="text-[11px] text-ink-faded font-display italic tracking-[0.18em] mb-2 uppercase">
        — 叙事引擎
        {streaming && (
          <span className="typing-dots">
            <span></span>
            <span></span>
            <span></span>
          </span>
        )}
      </div>
      {message.blocks.map((b, i) => {
        if (b.type === 'text') {
          const paras = b.content.split(/\n\s*\n|\n/).filter((s) => s.trim());
          return (
            <div key={i} className="text-ink text-[15px] leading-[1.85] font-serif" style={i > 0 ? { marginTop: 14 } : undefined}>
              {paras.map((p, j) => (
                <p key={j} className={j > 0 ? 'mt-[0.8em]' : ''}>
                  {p}
                </p>
              ))}
            </div>
          );
        }
        // piece block
        return (
          <PieceCard
            key={i}
            text={b.content}
            rewriting={rewritingBlockIdx === i}
            onRewrite={() => onRewritePiece?.(i, b.content)}
            onReplaceSelected={onReplaceSelected}
            onAppend={onAppend}
          />
        );
      })}
    </div>
  );
}
