import { useState } from 'react';

export interface PieceCardProps {
  /** 作品片段文本(可能是多段,以 \n\n 分隔) */
  text: string;
  onRewrite?: () => void;
  onReplaceSelected?: (paragraphs: string[]) => void;
  onAppend?: (paragraphs: string[]) => void;
  /** 正在重写时禁用按钮 */
  rewriting?: boolean;
}

/**
 * AI 回复里的"作品片段"卡片。区别于普通聊天气泡,
 * 有墨绿左边 + "片段 · fragment" 小印 + 底部三按钮。
 */
export default function PieceCard({ text, onRewrite, onReplaceSelected, onAppend, rewriting }: PieceCardProps) {
  const paragraphs = text.split(/\n\s*\n|\n/).map((s) => s.trim()).filter(Boolean);

  const [appended, setAppended] = useState(false);
  const [replaceHint, setReplaceHint] = useState<string | null>(null);

  const handleAppend = () => {
    onAppend?.(paragraphs);
    setAppended(true);
  };

  const handleReplace = () => {
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0 || sel.isCollapsed) {
      setReplaceHint('请先在右侧选中一段');
      setTimeout(() => setReplaceHint(null), 1400);
      return;
    }
    onReplaceSelected?.(paragraphs);
  };

  return (
    <div
      className="piece-card-plate fade-in relative mt-5 mb-[6px] border border-piece-edge border-l-[3px] border-l-accent rounded-sm px-6 pt-5 pb-[14px]"
      style={{
        background: '#fffefa',
        boxShadow: '0 1px 0 rgba(90,90,64,0.04), 0 6px 18px -12px rgba(42,42,40,0.2)',
      }}
    >
      <div className="font-serif text-[15.5px] leading-[1.95] text-[#252522]">
        {paragraphs.map((p, i) => (
          <p key={i} className="indent-[2em] mb-[0.3em] last:mb-0">
            {p}
          </p>
        ))}
      </div>
      <div className="mt-[14px] pt-3 border-t border-dashed border-rule flex gap-2 justify-end">
        <button
          className="piece-btn font-serif text-[12.5px] py-[5px] px-[14px] border border-rule bg-transparent text-ink-soft rounded-sm cursor-pointer transition-colors hover:border-accent hover:text-accent hover:bg-[rgba(90,90,64,0.04)] disabled:opacity-55 disabled:cursor-default"
          onClick={onRewrite}
          disabled={rewriting}
        >
          {rewriting ? '正在重写…' : '重写'}
        </button>
        <button
          className="piece-btn font-serif text-[12.5px] py-[5px] px-[14px] border border-rule bg-transparent text-ink-soft rounded-sm cursor-pointer transition-colors hover:border-accent hover:text-accent hover:bg-[rgba(90,90,64,0.04)]"
          onClick={handleReplace}
          style={replaceHint ? { color: '#5a5a40' } : undefined}
        >
          {replaceHint ?? '替换选中段'}
        </button>
        <button
          className="piece-btn font-serif text-[12.5px] py-[5px] px-[14px] rounded-sm cursor-pointer transition-colors bg-accent text-[#f5f2ed] border border-accent hover:bg-accent-hov disabled:opacity-55 disabled:cursor-default"
          onClick={handleAppend}
          disabled={appended}
        >
          {appended ? '✓ 已追加' : '追加到编辑器 →'}
        </button>
      </div>
    </div>
  );
}
