import { useNavigate } from 'react-router-dom';
import { setLoggedIn } from '@/services/storage';

export default function Login() {
  const nav = useNavigate();
  const enter = () => {
    setLoggedIn(true);
    nav('/pieces');
  };

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center py-10 px-5 relative overflow-hidden"
      style={{
        background:
          'radial-gradient(ellipse 60% 50% at 50% 35%, #fbf9f4 0%, transparent 70%), #f5f2ed',
      }}
    >
      {/* 左上品牌 */}
      <div className="absolute top-7 left-8 font-display italic text-[14px] tracking-[0.04em] text-accent">
        <span className="text-accent-soft mr-[3px] align-[-1px] text-[18px]">〝</span>
        Narrative Engine
      </div>

      {/* 两枚巨型引号装饰 */}
      <div className="hidden md:block absolute top-[70px] left-[60px] font-display text-[180px] leading-none text-accent-soft opacity-[0.14] select-none pointer-events-none">
        〝
      </div>
      <div className="hidden md:block absolute bottom-[80px] right-[60px] font-display text-[180px] leading-none text-accent-soft opacity-[0.14] select-none pointer-events-none rotate-180">
        〝
      </div>

      {/* 标题 */}
      <div className="text-center mb-[42px]">
        <div className="font-display font-medium text-[58px] tracking-[-0.01em] text-ink leading-[1.1]">
          Narrative <span className="italic font-normal text-accent">Engine</span>
        </div>
        <div className="mt-[14px] font-serif text-[18px] text-ink-soft tracking-[0.08em]">
          叙 事 引 擎
        </div>
      </div>

      {/* 登入卡片 */}
      <div
        className="enter-plate relative bg-bg-elev border border-rule w-[440px] max-w-full px-14 pt-11 pb-[38px]"
        style={{ boxShadow: '0 1px 0 rgba(0,0,0,0.02), 0 20px 40px -30px rgba(42,42,40,0.25)' }}
      >
        <div className="text-center font-serif text-[14px] leading-[1.9] text-ink-soft mb-7">
          <span className="block font-display italic text-[15px] text-ink mb-1">
            想法,被倾听之后,才会清晰。
          </span>
          在这里,与一位懂文学的朋友
          <br />
          一起把模糊变成文字。
        </div>

        <button
          onClick={enter}
          className="w-full py-[13px] bg-accent text-bg-elev border-0 rounded-sm font-serif text-[14.5px] tracking-[0.14em] cursor-pointer transition-colors hover:bg-accent-hov flex items-center justify-center gap-3"
        >
          <span className="w-4 h-4 border border-current opacity-60 inline-block relative">
            <span className="absolute inset-[3px] border-l border-t border-current"></span>
          </span>
          用 GitHub 账号登录
        </button>
        <button
          onClick={enter}
          className="mt-[14px] w-full py-3 bg-transparent text-ink-soft border border-rule rounded-sm font-serif text-[13.5px] tracking-[0.12em] cursor-pointer transition-colors hover:border-accent-soft hover:text-accent"
        >
          以邮箱继续
        </button>

        <div className="mt-[26px] pt-5 border-t border-dashed border-rule text-center font-display italic text-[12px] text-ink-faded tracking-[0.06em] leading-[1.8]">
          继续即表示你同意我们
          <br />
          不会把你写下的任何一个字当作产品。
        </div>
      </div>

      <div className="mt-9 font-display italic text-[14px] text-ink-faded tracking-[0.06em] text-center">
        一个关于思考与文字的实验。
      </div>

      <div className="absolute bottom-[22px] left-0 right-0 flex justify-between px-8 font-display italic text-[11px] text-ink-faded tracking-[0.12em]">
        <span>MMXXVI · 第一卷</span>
        <span>凡 有 文 字 · 皆 有 犹 豫</span>
      </div>
    </div>
  );
}
