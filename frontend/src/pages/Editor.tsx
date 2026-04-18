import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import TopBar from '@/components/TopBar';
import StyleBar from '@/components/StyleBar';
import MessageBubble from '@/components/MessageBubble';
import ChatInput from '@/components/ChatInput';
import RichEditor, { RichEditorHandle } from '@/components/RichEditor';
import { parseAssistantReply, uid } from '@/lib/utils';
import {
  getPiece,
  upsertPiece,
  loadMessages,
  saveMessages,
  loadPrefs,
} from '@/services/storage';
import { buildSystemPrompt, buildPieceSnapshot } from '@/services/prompts';
import { chatStream, chatOnce } from '@/services/ai';
import type { Message, Piece } from '@/types';

export default function Editor() {
  const { id = '' } = useParams();
  const nav = useNavigate();

  const [piece, setPiece] = useState<Piece | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [saveState, setSaveState] = useState('已自动保存 · 刚刚');
  const [sending, setSending] = useState(false);
  const [wordCount, setWordCount] = useState(0);
  const [streamingMsgId, setStreamingMsgId] = useState<string | null>(null);
  const [rewriting, setRewriting] = useState<{ msgId: string; blockIdx: number } | null>(null);

  const editorRef = useRef<RichEditorHandle>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const saveTimer = useRef<number | null>(null);

  // 初次加载
  useEffect(() => {
    const p = getPiece(id);
    if (!p) {
      nav('/pieces', { replace: true });
      return;
    }
    setPiece(p);
    setMessages(loadMessages(id));
  }, [id, nav]);

  // 内容变化时保存的节流
  const bumpSave = () => {
    setSaveState('正在保存…');
    if (saveTimer.current) window.clearTimeout(saveTimer.current);
    saveTimer.current = window.setTimeout(() => {
      if (!piece || !editorRef.current) return;
      const content = editorRef.current.getContent();
      const next: Piece = { ...piece, content, updatedAt: Date.now() };
      upsertPiece(next);
      setPiece(next);
      setWordCount(editorRef.current.countChars());
      setSaveState('已自动保存 · 刚刚');
    }, 700) as unknown as number;
  };

  // 保存字段(title / tags / note)
  const patchPiece = (patch: Partial<Piece>) => {
    if (!piece) return;
    const next: Piece = { ...piece, ...patch, updatedAt: Date.now() };
    setPiece(next);
    upsertPiece(next);
    setSaveState('正在保存…');
    if (saveTimer.current) window.clearTimeout(saveTimer.current);
    saveTimer.current = window.setTimeout(() => {
      setSaveState('已自动保存 · 刚刚');
    }, 700) as unknown as number;
  };

  // 滚到最底
  const scrollToBottom = () => {
    const el = scrollRef.current;
    if (!el) return;
    requestAnimationFrame(() => {
      el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
    });
  };

  // 发送消息
  const handleSend = async (text: string) => {
    if (!piece) return;
    const prefs = loadPrefs();
    if (!prefs.apiKey) {
      window.alert('尚未配置 API Key。请到「设置」页填写。');
      nav('/settings');
      return;
    }

    // 先把编辑器最新内容同步到 piece(用作 snapshot)
    const currentContent = editorRef.current?.getContent() ?? piece.content;
    const piecePlus: Piece = { ...piece, content: currentContent };

    const userMsg: Message = {
      id: uid('m_'),
      pieceId: piece.id,
      role: 'user',
      blocks: [{ type: 'text', content: text }],
      createdAt: Date.now(),
    };
    const aiMsgId = uid('m_');
    const aiMsgShell: Message = {
      id: aiMsgId,
      pieceId: piece.id,
      role: 'assistant',
      blocks: [{ type: 'text', content: '' }],
      createdAt: Date.now() + 1,
    };

    const nextMsgs = [...messages, userMsg, aiMsgShell];
    setMessages(nextMsgs);
    saveMessages(piece.id, nextMsgs);
    setSending(true);
    setStreamingMsgId(aiMsgId);
    scrollToBottom();

    let accum = '';
    const updateAiMsg = (raw: string) => {
      setMessages((prev) =>
        prev.map((m) => (m.id === aiMsgId ? { ...m, blocks: parseAssistantReply(raw) } : m))
      );
    };

    try {
      if (prefs.streaming) {
        await chatStream({
          prefs,
          systemPrompt: buildSystemPrompt(piecePlus),
          pieceSnapshot: buildPieceSnapshot(piecePlus),
          history: messages, // 不含 userMsg / aiMsgShell
          userInput: text,
          onDelta: (d) => {
            accum += d;
            updateAiMsg(accum);
            scrollToBottom();
          },
        });
      } else {
        const full = await chatOnce({
          prefs,
          systemPrompt: buildSystemPrompt(piecePlus),
          pieceSnapshot: buildPieceSnapshot(piecePlus),
          history: messages,
          userInput: text,
        });
        accum = full;
        updateAiMsg(accum);
      }
    } catch (e: any) {
      const err = e?.message || '请求失败';
      accum = accum + (accum ? '\n\n' : '') + `（${err}）`;
      updateAiMsg(accum);
    } finally {
      setSending(false);
      setStreamingMsgId(null);
      // 持久化最终 blocks
      setMessages((prev) => {
        saveMessages(piece.id, prev);
        return prev;
      });
      scrollToBottom();
    }
  };

  // 重写某个 piece block:让 AI 用相同的上下文再给一版
  const handleRewritePiece = async (msgId: string, blockIdx: number, originalText: string) => {
    if (!piece) return;
    const prefs = loadPrefs();
    if (!prefs.apiKey) return;
    setRewriting({ msgId, blockIdx });

    const instruct = `请把下面这段片段换一种写法(保持同一风格标签,但句式、意象换一版),仅输出一个 <piece>:\n\n${originalText}`;
    const currentContent = editorRef.current?.getContent() ?? piece.content;
    const piecePlus: Piece = { ...piece, content: currentContent };

    try {
      let raw = '';
      if (prefs.streaming) {
        await chatStream({
          prefs,
          systemPrompt: buildSystemPrompt(piecePlus),
          pieceSnapshot: buildPieceSnapshot(piecePlus),
          history: messages,
          userInput: instruct,
          onDelta: (d) => {
            raw += d;
          },
        });
      } else {
        raw = await chatOnce({
          prefs,
          systemPrompt: buildSystemPrompt(piecePlus),
          pieceSnapshot: buildPieceSnapshot(piecePlus),
          history: messages,
          userInput: instruct,
        });
      }
      const blocks = parseAssistantReply(raw);
      const firstPiece = blocks.find((b) => b.type === 'piece');
      if (firstPiece) {
        setMessages((prev) => {
          const next = prev.map((m) => {
            if (m.id !== msgId) return m;
            const newBlocks = [...m.blocks];
            newBlocks[blockIdx] = { type: 'piece', content: firstPiece.content };
            return { ...m, blocks: newBlocks };
          });
          saveMessages(piece.id, next);
          return next;
        });
      }
    } catch (e) {
      // 保持原样
    } finally {
      setRewriting(null);
    }
  };

  const handleAppend = (paragraphs: string[]) => {
    editorRef.current?.append(paragraphs);
    bumpSave();
  };

  const handleReplaceSelected = (paragraphs: string[]) => {
    const ok = editorRef.current?.replaceSelection(paragraphs);
    if (ok) bumpSave();
  };

  const initialContent = useMemo(() => piece?.content ?? '', [piece?.id]);

  if (!piece) {
    return (
      <div className="h-screen flex items-center justify-center text-ink-faded font-display italic">
        加载中…
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col overflow-hidden">
      <TopBar
        mode="breadcrumb"
        crumbTitle={piece.title || '未命名短篇'}
        saveState={saveState}
        rightButtons={
          <>
            <button
              className="py-[6px] px-[14px] text-[13px] text-ink-soft bg-transparent border border-rule rounded-sm cursor-pointer transition-colors hover:border-accent-soft hover:text-accent"
              onClick={() => {
                const content = editorRef.current?.getContent() ?? '';
                const blob = new Blob([`# ${piece.title || '未命名短篇'}\n\n${content}\n`], {
                  type: 'text/markdown',
                });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `${piece.title || 'piece'}.md`;
                a.click();
                URL.revokeObjectURL(url);
              }}
            >
              导出
            </button>
            <button
              className="py-[6px] px-[14px] text-[13px] text-ink-soft bg-transparent border border-rule rounded-sm cursor-pointer transition-colors hover:border-accent-soft hover:text-accent"
              onClick={() => nav('/settings')}
            >
              设置
            </button>
          </>
        }
      />
      <StyleBar
        value={piece.styleTags}
        onChange={(v) => patchPiece({ styleTags: v })}
        customNote={piece.customStyleNote}
        onCustomNoteChange={(v) => patchPiece({ customStyleNote: v })}
      />

      <div className="grid grid-cols-[minmax(420px,2fr)_3fr] flex-1 min-h-0">
        {/* 左:对话 */}
        <div className="border-r border-rule flex flex-col bg-bg min-h-0">
          <div ref={scrollRef} className="flex-1 overflow-y-auto pt-7 px-8 pb-[10px]">
            {messages.length === 0 && (
              <div className="msg msg-ai mb-[26px] max-w-[92%] pr-5 fade-in">
                <div className="text-[11px] text-ink-faded font-display italic tracking-[0.18em] mb-2 uppercase">
                  — 叙事引擎
                </div>
                <div className="text-ink text-[15px] leading-[1.85] font-serif">
                  <p>欢迎。这是一张空白的纸——先告诉我,你今天想写点什么?</p>
                  <p className="mt-[0.8em]">
                    可以是一个人、一件一直没写下来的事、一种你说不清楚但总在心里打转的感受。
                    我会先听,不急着写。
                  </p>
                </div>
              </div>
            )}
            {messages.map((m) => (
              <MessageBubble
                key={m.id}
                message={m}
                streaming={streamingMsgId === m.id}
                rewritingBlockIdx={rewriting?.msgId === m.id ? rewriting.blockIdx : null}
                onRewritePiece={(bi, txt) => handleRewritePiece(m.id, bi, txt)}
                onReplaceSelected={handleReplaceSelected}
                onAppend={handleAppend}
              />
            ))}
          </div>
          <ChatInput onSend={handleSend} disabled={sending} />
        </div>

        {/* 右:编辑器 */}
        <div className="flex flex-col bg-bg-editor min-h-0">
          <div className="pt-6 px-[52px] pb-3 flex items-baseline gap-4">
            <input
              className="font-display text-[26px] font-medium tracking-[-0.01em] text-ink border-0 bg-transparent outline-none flex-1 p-0 placeholder:text-ink-faded placeholder:italic"
              value={piece.title}
              placeholder="给这篇一个名字…"
              onChange={(e) => patchPiece({ title: e.target.value })}
            />
            <span className="font-display italic text-[12px] text-ink-faded tracking-[0.06em] whitespace-nowrap">
              {wordCount} 字 · {piece.status === 'done' ? '已完成' : '草稿'}
            </span>
          </div>
          <div className="mx-[52px] my-2 mb-5 rule-gradient"></div>
          <div className="flex-1 overflow-y-auto px-[52px] pb-[60px]">
            <RichEditor
              ref={editorRef}
              initialContent={initialContent}
              onChange={bumpSave}
            />
            <div
              className="text-center font-display italic text-[11px] text-ink-faded tracking-[0.2em] pt-8 pb-2"
            >
              <span className="mx-[10px] text-rule">·</span>
              MS · 未完
              <span className="mx-[10px] text-rule">·</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
