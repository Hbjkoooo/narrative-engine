import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import TopBar from '@/components/TopBar';
import { countWords, relativeTime, romanLower, uid, cn } from '@/lib/utils';
import { loadPieces, upsertPiece, loadPrefs } from '@/services/storage';
import type { Piece } from '@/types';

type Filter = 'all' | 'draft' | 'done' | 'recent';

export default function Pieces() {
  const nav = useNavigate();
  const [pieces, setPieces] = useState<Piece[]>([]);
  const [filter, setFilter] = useState<Filter>('all');
  const [q, setQ] = useState('');

  useEffect(() => {
    setPieces(loadPieces());
  }, []);

  const filtered = useMemo(() => {
    let arr = [...pieces];
    if (filter === 'draft') arr = arr.filter((p) => p.status === 'draft');
    else if (filter === 'done') arr = arr.filter((p) => p.status === 'done');
    else if (filter === 'recent') arr.sort((a, b) => b.updatedAt - a.updatedAt);
    const kw = q.trim();
    if (kw) arr = arr.filter((p) => p.title.includes(kw) || p.content.includes(kw));
    return arr;
  }, [pieces, filter, q]);

  const totalWords = useMemo(
    () => pieces.reduce((s, p) => s + countWords(p.content), 0),
    [pieces]
  );

  const createNew = () => {
    const prefs = loadPrefs();
    const now = Date.now();
    const p: Piece = {
      id: uid('p_'),
      title: '',
      content: '',
      styleTags: [...prefs.defaultStyleTags],
      customStyleNote: '',
      status: 'draft',
      createdAt: now,
      updatedAt: now,
    };
    upsertPiece(p);
    nav(`/editor/${p.id}`);
  };

  return (
    <>
      <TopBar mode="nav" metaLabel="LI · 书桌" />
      <div className="max-w-[980px] mx-auto px-10 pt-[60px] pb-[120px]">
        {/* Banner */}
        <section className="pt-[10px] pb-14 border-b border-rule mb-10 relative">
          <span className="absolute top-[18px] right-0 font-display italic text-[13px] text-accent-soft tracking-[0.2em]">
            III.
          </span>
          <div className="font-display italic text-[12px] text-accent tracking-[0.28em] uppercase mb-[18px]">
            目 录 · TABLE OF CONTENTS
          </div>
          <h1 className="font-display italic font-normal text-[46px] leading-[1.2] text-ink tracking-[-0.005em] max-w-[780px]">
            想法,被倾听之后,才会清晰。
            <span className="block mt-3 text-[17px] italic text-ink-faded tracking-[0.02em]">
              — an experiment in writing, slowly.
            </span>
          </h1>
        </section>

        {/* TOC head */}
        <div className="flex items-baseline justify-between mb-[22px]">
          <div className="font-display italic text-[14px] text-accent tracking-[0.22em] uppercase">
            我的短篇
          </div>
          <div className="font-display italic text-[12.5px] text-ink-faded tracking-[0.08em]">
            {pieces.length ? `共 ${pieces.length} 卷 · ${totalWords.toLocaleString()} 字` : '尚无篇目'}
          </div>
        </div>

        {/* filters */}
        <div className="flex items-center gap-[18px] pb-4 mb-2 border-b border-dashed border-rule text-[13px]">
          <div className="flex gap-[14px]">
            {(['all', 'draft', 'done', 'recent'] as Filter[]).map((f) => (
              <span
                key={f}
                onClick={() => setFilter(f)}
                className={cn(
                  'cursor-pointer font-display italic tracking-[0.05em] pb-[3px] border-b transition-colors',
                  filter === f
                    ? 'text-ink border-accent'
                    : 'text-ink-faded border-transparent hover:text-ink-soft'
                )}
              >
                {f === 'all' && '全部'}
                {f === 'draft' && '草稿'}
                {f === 'done' && '已完成'}
                {f === 'recent' && '最近编辑'}
              </span>
            ))}
          </div>
          <div className="ml-auto relative">
            <span className="absolute left-0 top-[3px] text-ink-faded text-[14px]">⌕</span>
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="在篇目中查找…"
              className="border-0 bg-transparent font-serif text-[13px] text-ink outline-none w-[180px] border-b border-rule py-1 pl-5 transition-all focus:border-accent focus:w-[220px] placeholder:text-ink-faded placeholder:italic"
            />
          </div>
        </div>

        {/* list */}
        {filtered.length === 0 ? (
          <div className="py-20 text-center font-display italic text-ink-faded tracking-[0.08em]">
            {pieces.length === 0 ? (
              <>
                还没有开始的篇目。
                <br />
                <span className="text-[13px] opacity-70">点右下的「新建短篇」,开始第一卷。</span>
              </>
            ) : (
              '这些筛选条件下没有篇目。'
            )}
          </div>
        ) : (
          <ul className="list-none">
            {filtered.map((p, i) => {
              const excerpt = p.content.trim().slice(0, 80);
              const words = countWords(p.content);
              return (
                <li
                  key={p.id}
                  onClick={() => nav(`/editor/${p.id}`)}
                  className="grid grid-cols-[40px_1fr_180px] gap-7 py-7 px-1 border-b border-rule cursor-pointer transition-colors hover:bg-[rgba(251,249,244,0.7)]"
                >
                  <div className="font-display italic text-[13px] text-accent-soft tracking-[0.1em] pt-2">
                    {romanLower(i + 1)}.
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-display font-medium text-[26px] text-ink tracking-[-0.01em] leading-[1.2] mb-[10px]">
                      {p.title || <span className="text-accent-soft italic font-normal">未命名短篇</span>}
                    </h3>
                    <p
                      className="font-serif text-[14px] text-ink-soft leading-[1.8] max-w-[560px] overflow-hidden mb-3"
                      style={{
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        textIndent: '2em',
                      }}
                    >
                      {excerpt || <span className="italic text-ink-faded" style={{ textIndent: 0 }}>（尚未写下任何字）</span>}
                    </p>
                    <div className="flex gap-[6px] flex-wrap">
                      {p.styleTags.slice(0, 3).map((t, j) => (
                        <span
                          key={t}
                          className={cn(
                            'text-[11px] py-[2px] px-[10px] border rounded-full tracking-[0.05em] font-serif',
                            j < 2
                              ? 'border-accent-soft text-accent bg-[rgba(90,90,64,0.04)]'
                              : 'border-rule text-ink-faded'
                          )}
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="text-right font-display italic text-[12px] text-ink-faded tracking-[0.06em] leading-[1.9] pt-2">
                    <span className="block text-[22px] not-italic font-medium text-ink">
                      {words.toLocaleString()}
                      <span className="text-[12px] italic font-normal text-ink-faded ml-[2px]">字</span>
                    </span>
                    <span className="text-ink-faded">{relativeTime(p.updatedAt)}</span>
                    <br />
                    <span
                      className={cn(
                        'inline-block mt-1 py-[1px] px-2 rounded-sm text-[10.5px] tracking-[0.15em] uppercase not-italic',
                        p.status === 'done'
                          ? 'text-bg-elev bg-accent'
                          : 'text-ink-soft border border-rule bg-bg-elev'
                      )}
                    >
                      {p.status === 'done' ? '已完成' : '草稿'}
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        )}

        <div className="mt-20 text-center font-display italic text-[12px] text-ink-faded tracking-[0.22em]">
          <span className="mx-2 text-rule"> · </span>
          卷 一 · 终
          <span className="mx-2 text-rule"> · </span>
        </div>
      </div>

      <button
        onClick={createNew}
        className="fixed right-10 bottom-10 bg-accent text-bg-elev border-0 py-[14px] px-[22px] rounded-sm font-serif text-[14px] tracking-[0.1em] cursor-pointer transition-all hover:bg-accent-hov hover:-translate-y-[1px] flex items-center gap-[10px]"
        style={{ boxShadow: '0 14px 26px -16px rgba(42,42,40,0.5)' }}
      >
        <span className="text-[18px] leading-none">＋</span>
        新建短篇
      </button>
    </>
  );
}
