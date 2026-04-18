import { useState } from 'react';
import { PRESET_STYLE_TAGS } from '@/lib/utils';
import { cn } from '@/lib/utils';

export interface StyleBarProps {
  value: string[];
  onChange: (next: string[]) => void;
  customNote?: string;
  onCustomNoteChange?: (v: string) => void;
}

/**
 * Editor 顶部的"风格"标签条。标签点击切换 on/off,
 * "+ 自定义说明" 弹出 prompt 让用户输入一条补充说明。
 */
export default function StyleBar({ value, onChange, customNote, onCustomNoteChange }: StyleBarProps) {
  // 额外自定义标签(不在预设里),作为临时选中
  const [extraTags, setExtraTags] = useState<string[]>(() =>
    value.filter((t) => !(PRESET_STYLE_TAGS as readonly string[]).includes(t))
  );

  const allTags = [...PRESET_STYLE_TAGS, ...extraTags];

  const toggle = (t: string) => {
    if (value.includes(t)) onChange(value.filter((v) => v !== t));
    else onChange([...value, t]);
  };

  const onAdd = () => {
    const v = window.prompt('补充一条风格说明(例如:避免形容词,像日记那样白描)');
    if (!v) return;
    const trimmed = v.trim().slice(0, 20);
    if (!trimmed) return;
    // 既作为一个可切换的额外标签,也作为 customNote 保存
    onCustomNoteChange?.(trimmed);
    if (!allTags.includes(trimmed)) {
      setExtraTags([...extraTags, trimmed]);
      onChange([...value, trimmed]);
    }
  };

  return (
    <div className="flex items-center gap-[14px] py-[13px] px-7 bg-bg-elev border-b border-rule-soft text-[13px] h-[51px] flex-shrink-0">
      <span className="text-ink-faded font-display italic tracking-[0.08em] text-[12px] uppercase">
        风格
      </span>
      <div className="flex gap-2 flex-wrap">
        {allTags.map((t) => {
          const on = value.includes(t);
          return (
            <span
              key={t}
              onClick={() => toggle(t)}
              className={cn(
                'px-[13px] py-[3px] rounded-full text-[12.5px] tracking-[0.04em] cursor-pointer select-none transition-colors',
                on
                  ? 'bg-accent text-[#f5f2ed]'
                  : 'bg-transparent text-ink-faded border border-rule hover:border-accent-soft hover:text-ink-soft'
              )}
            >
              {t}
            </span>
          );
        })}
      </div>
      <span
        onClick={onAdd}
        title={customNote ? `当前补充说明:${customNote}` : '添加一条补充说明'}
        className="text-accent text-[12px] ml-auto cursor-pointer font-display italic tracking-[0.04em] hover:underline"
      >
        + 自定义说明
      </span>
    </div>
  );
}
