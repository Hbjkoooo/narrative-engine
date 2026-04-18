import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';

export interface RichEditorHandle {
  /** 把若干段文本追加到编辑器末尾,每段一个 <p>,带高亮渐隐 */
  append: (paragraphs: string[]) => void;
  /** 把用户选中的内容替换成若干段 */
  replaceSelection: (paragraphs: string[]) => boolean;
  /** 获取纯文本(段与段用 \n\n) */
  getContent: () => string;
  /** 把内容写进来(覆盖) */
  setContent: (content: string) => void;
  /** 聚焦 */
  focus: () => void;
  /** 当前字符数(去空白) */
  countChars: () => number;
}

export interface RichEditorProps {
  initialContent?: string;
  placeholder?: string;
  onChange?: () => void;
}

/**
 * 基于 contenteditable 的简易富文本编辑器。
 * - 段落以 <p> 为单位
 * - append 时加 .hl 高亮,1.2s 后渐隐
 * - replaceSelection 要求选区在本编辑器内
 */
const RichEditor = forwardRef<RichEditorHandle, RichEditorProps>(function RichEditor(
  { initialContent = '', placeholder, onChange },
  ref
) {
  const divRef = useRef<HTMLDivElement>(null);

  // 初始化内容
  useEffect(() => {
    const el = divRef.current;
    if (!el) return;
    const content = initialContent.trim();
    if (content) {
      el.innerHTML = content
        .split(/\n\s*\n|\n/)
        .filter(Boolean)
        .map((p) => `<p>${escapeHtml(p)}</p>`)
        .join('');
    } else {
      el.innerHTML = '';
    }
    updateEmpty();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const updateEmpty = () => {
    const el = divRef.current;
    if (!el) return;
    const empty = !el.textContent || !el.textContent.trim();
    el.setAttribute('data-empty', empty ? 'true' : 'false');
  };

  const collectText = (): string => {
    const el = divRef.current;
    if (!el) return '';
    const ps = [...el.querySelectorAll('p')].map((p) => (p.textContent || '').trim());
    return ps.filter(Boolean).join('\n\n');
  };

  useImperativeHandle(ref, () => ({
    append(paragraphs) {
      const el = divRef.current;
      if (!el) return;
      const created: HTMLElement[] = [];
      for (const t of paragraphs) {
        const p = document.createElement('p');
        p.className = 'hl';
        p.textContent = t;
        el.appendChild(p);
        created.push(p);
      }
      // 高亮渐隐
      setTimeout(() => created.forEach((p) => p.classList.add('fade')), 1200);
      // 滚到底
      const scroll = el.parentElement;
      if (scroll) scroll.scrollTo({ top: scroll.scrollHeight, behavior: 'smooth' });
      updateEmpty();
      onChange?.();
    },
    replaceSelection(paragraphs) {
      const el = divRef.current;
      if (!el) return false;
      const sel = window.getSelection();
      if (!sel || sel.rangeCount === 0 || sel.isCollapsed) return false;
      const range = sel.getRangeAt(0);
      if (!el.contains(range.commonAncestorContainer)) return false;
      range.deleteContents();
      const created: HTMLElement[] = [];
      // 反向插入以保持顺序
      [...paragraphs].reverse().forEach((t) => {
        const p = document.createElement('p');
        p.className = 'hl';
        p.textContent = t;
        range.insertNode(p);
        created.push(p);
      });
      sel.removeAllRanges();
      setTimeout(() => created.forEach((p) => p.classList.add('fade')), 1200);
      updateEmpty();
      onChange?.();
      return true;
    },
    getContent() {
      return collectText();
    },
    setContent(content) {
      const el = divRef.current;
      if (!el) return;
      el.innerHTML = content
        .split(/\n\s*\n|\n/)
        .filter(Boolean)
        .map((p) => `<p>${escapeHtml(p)}</p>`)
        .join('');
      updateEmpty();
    },
    focus() {
      divRef.current?.focus();
    },
    countChars() {
      const el = divRef.current;
      if (!el) return 0;
      return [...(el.textContent || '').replace(/\s/g, '')].length;
    },
  }));

  return (
    <div
      ref={divRef}
      contentEditable
      suppressContentEditableWarning
      spellCheck={false}
      data-placeholder={placeholder || '——在这里继续写,或让左边的 AI 帮你续写。它会始终看着你的文字。'}
      onInput={() => {
        updateEmpty();
        onChange?.();
      }}
      className="editor-rich"
    />
  );
});

function escapeHtml(s: string) {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export default RichEditor;
