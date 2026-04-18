import { useEffect, useRef, useState } from 'react';

export interface ChatInputProps {
  onSend: (text: string) => void;
  disabled?: boolean;
  placeholder?: string;
}

/**
 * 聊天输入框 + 发送按钮。
 * Enter 发送,Shift+Enter 换行,textarea 自动撑高(上限 180px)。
 */
export default function ChatInput({ onSend, disabled, placeholder }: ChatInputProps) {
  const [v, setV] = useState('');
  const ref = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const ta = ref.current;
    if (!ta) return;
    ta.style.height = 'auto';
    ta.style.height = Math.min(ta.scrollHeight, 180) + 'px';
  }, [v]);

  const send = () => {
    const t = v.trim();
    if (!t || disabled) return;
    onSend(t);
    setV('');
  };

  return (
    <div className="border-t border-rule-soft py-4 px-8 bg-bg">
      <div className="border border-rule rounded-sm bg-bg-elev transition-colors focus-within:border-accent-soft">
        <textarea
          ref={ref}
          value={v}
          disabled={disabled}
          onChange={(e) => setV(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              send();
            }
          }}
          rows={1}
          placeholder={placeholder || '告诉它你的想法,或者让它帮你写一段…'}
          className="w-full bg-transparent outline-none resize-none pt-[14px] pb-2 px-4 font-serif text-sm leading-[1.75] text-ink min-h-[62px] max-h-[180px] placeholder:text-ink-faded placeholder:italic placeholder:font-display"
        />
        <div className="flex items-center px-[10px] pb-[10px] pl-[14px] pt-1 gap-[10px]">
          <span className="text-[11px] text-ink-faded font-display italic tracking-[0.04em]">
            <kbd className="font-mono text-[10px] py-[1px] px-[6px] bg-bg border border-rule rounded-sm text-ink-soft not-italic mx-[2px]">Enter</kbd>
            发送 ·
            <kbd className="font-mono text-[10px] py-[1px] px-[6px] bg-bg border border-rule rounded-sm text-ink-soft not-italic mx-[2px]">Shift</kbd>
            +
            <kbd className="font-mono text-[10px] py-[1px] px-[6px] bg-bg border border-rule rounded-sm text-ink-soft not-italic mx-[2px]">Enter</kbd>
            换行
          </span>
          <button
            onClick={send}
            disabled={disabled || !v.trim()}
            className="ml-auto bg-accent text-[#f5f2ed] border-0 py-[6px] px-5 rounded-sm font-serif text-[13px] tracking-[0.1em] cursor-pointer transition-colors hover:bg-accent-hov disabled:opacity-50 disabled:cursor-default"
          >
            {disabled ? '生成中…' : '发送'}
          </button>
        </div>
      </div>
    </div>
  );
}
