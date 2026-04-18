import { Link, useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';

export interface TopBarProps {
  /** 'nav' 显示导航栏,'breadcrumb' 显示面包屑(编辑页用) */
  mode?: 'nav' | 'breadcrumb';
  /** 面包屑当前标题 */
  crumbTitle?: string;
  /** 右上角斜体小字(如 "LI · 书桌") */
  metaLabel?: string;
  /** 右上角自动保存状态(编辑页) */
  saveState?: string;
  /** 右上角按钮(编辑页的导出) */
  rightButtons?: React.ReactNode;
}

/**
 * 顶栏组件。两种模式:
 * - nav: 品牌 + 导航链接(我的短篇/关于/设置) + 右侧 meta + 头像
 * - breadcrumb: 品牌 + 面包屑 + 保存状态 + 按钮
 */
export default function TopBar({
  mode = 'nav',
  crumbTitle,
  metaLabel,
  saveState,
  rightButtons,
}: TopBarProps) {
  const loc = useLocation();
  const cur = loc.pathname;

  const linkClass = (href: string) =>
    cn(
      'pb-[2px] border-b transition-colors',
      cur === href || (href === '/pieces' && cur.startsWith('/editor'))
        ? 'text-ink border-accent'
        : 'text-ink-faded border-transparent hover:text-ink-soft'
    );

  return (
    <div className="h-[54px] border-b border-rule flex items-center px-7 bg-bg relative z-10">
      {/* 品牌 */}
      <Link to="/pieces" className="brand-mark">
        <span className="mr-1 text-accent-soft text-2xl align-[-2px]">〝</span>
        <span className="font-display italic font-medium text-[17px] tracking-wide text-accent">
          Narrative Engine
        </span>
      </Link>

      {mode === 'nav' && (
        <nav className="ml-10 flex gap-[22px] text-[13.5px]">
          <Link to="/pieces" className={linkClass('/pieces')}>我的短篇</Link>
          <Link to="/about" className={linkClass('/about')}>关于</Link>
          <Link to="/settings" className={linkClass('/settings')}>设置</Link>
        </nav>
      )}

      {mode === 'breadcrumb' && (
        <div className="ml-8 text-ink-faded text-[13px] flex items-center gap-[10px]">
          <Link to="/pieces" className="hover:text-ink-soft">我的短篇</Link>
          <span className="text-rule">/</span>
          <span className="text-ink-soft truncate max-w-[320px]">{crumbTitle || '未命名短篇'}</span>
        </div>
      )}

      <div className="ml-auto flex items-center gap-[18px]">
        {saveState && (
          <span className="text-[12px] text-ink-faded font-display italic flex items-center">
            <span className="text-dot-live text-[8px] mr-[6px] align-[2px]">●</span>
            {saveState}
          </span>
        )}
        {metaLabel && (
          <span className="font-display italic tracking-[0.08em] text-[11px] text-ink-faded uppercase">
            {metaLabel}
          </span>
        )}
        {rightButtons}
        {mode === 'nav' && (
          <div
            title="你"
            className="w-7 h-7 rounded-full bg-accent text-bg-elev font-display italic text-[13px] flex items-center justify-center cursor-pointer"
          >
            李
          </div>
        )}
      </div>
    </div>
  );
}
