import { Link } from 'react-router-dom';
import TopBar from '@/components/TopBar';

export default function About() {
  return (
    <>
      <TopBar mode="nav" metaLabel="序 · preface" />
      <div className="max-w-[720px] mx-auto pt-[70px] pb-[140px] px-10 font-serif">
        {/* 题花 */}
        <section className="text-center pb-[50px] mb-[50px] border-b border-rule relative">
          <span
            className="absolute left-1/2 -translate-x-1/2 text-accent-soft text-[18px] px-[14px] bg-bg"
            style={{ bottom: -10 }}
          >
            ❧
          </span>
          <div className="font-display italic text-[12px] tracking-[0.36em] text-accent uppercase mb-4">
            关 于 这 个 工 具
          </div>
          <h1 className="font-display italic font-medium text-[52px] text-ink leading-[1.1] tracking-[-0.01em]">
            写慢一点
          </h1>
          <div className="mt-[14px] font-display italic text-[16px] text-ink-soft tracking-[0.04em]">
            — on the slow, patient craft of writing —
          </div>
          <div className="mt-7 font-display italic text-[12px] text-ink-faded tracking-[0.2em]">
            作 者 自 述 · MMXXVI
          </div>
        </section>

        {/* 引首 */}
        <div className="px-10 mb-12 text-center font-display italic text-[19px] leading-[1.8] text-ink-soft relative">
          <span className="text-accent-soft opacity-50 text-[48px] leading-none align-[-16px] mr-1">〝</span>
          一个人真正想说什么,<br />往往需要另一个人把它问出来。
          <span className="text-accent-soft opacity-50 text-[48px] leading-none align-[-16px] ml-1">〞</span>
          <span className="block mt-3 text-[12.5px] text-ink-faded tracking-[0.12em] italic">
            — 本工具的全部前提
          </span>
        </div>

        <article className="text-[16px] leading-[2.0] text-ink">
          <p className="!indent-0" style={{ textIndent: 0 }}>
            <span className="font-display italic font-medium text-[56px] float-left leading-none pr-[10px] pt-[6px] text-accent">
              这
            </span>
            个工具的出发点,其实是对另一类工具的不满。
          </p>
          <p className="indent-[2em] mb-[0.4em]">
            近几年流行的 AI 写作,几乎都在同一件事上比赛——如何让生成更快、字更多、效率更高。你输入一个标题,它给你一整篇文章。你输入一段提示,它替你写完整封邮件。这些工具很聪明,也很方便,但它们解决的是"把字填满"这件事。
          </p>
          <p className="indent-[2em] mb-[0.4em]">
            我们关心的不是填满,是另一件事——
            <span className="italic text-accent">你到底想说什么</span>。
          </p>

          <div className="my-8 py-1 pl-6 border-l-2 border-accent font-display italic text-[19px] leading-[1.7] text-ink" style={{ textIndent: 0 }}>
            填满是容易的。清晰是难的。而清晰几乎总是在和另一个人对话时,才一点一点出现。
          </div>

          <H2 num="I." text="一个耐心的旁观者" />
          <p className="indent-[2em] mb-[0.4em]">
            我们希望做一个工具,它不抢着替你写,它先听你讲。它会在你模糊的时候追问,在你笃定的时候退开,在你写下一句话后,指出这句话里其实藏着你没意识到的那个情绪。
          </p>
          <p className="indent-[2em] mb-[0.4em]">
            所以,引擎不会在打开时问你"今天要写什么主题",也不会给你一份"五种开头模板"。它只会有一张空白的纸,和一个愿意倾听的影子——像一位懂文学的朋友,像一位温和的编辑,像罗杰斯学派的那种心理师,把问题退还给你自己。
          </p>

          <H2 num="II." text="让你始终是作者" />
          <p className="indent-[2em] mb-[0.4em]">
            编辑器一直在右边。左边是对话,右边是文字。这个布局是整个产品里我们最坚持的一件事——
            <span className="italic text-accent">文字不是从对话框里喷出来的,是你和引擎一起,一段一段,放到纸上的。</span>
          </p>
          <p className="indent-[2em] mb-[0.4em]">
            当引擎提出一段文字时,它会像一张小卡片一样浮在对话里,而不是直接塞进你的稿子。你可以看一眼、改一改、拒绝它,或者决定——"好,这段我要"——再把它追加到右边。这个动作很重要。它意味着每一段进入你稿子里的话,都是你挑进去的,不是被写进去的。
          </p>

          <H2 num="III." text="关于这个名字" />
          <p className="indent-[2em] mb-[0.4em]">
            Narrative Engine,叙事引擎。它叫引擎,不叫 Writer,不叫 Copilot。引擎的意思是——它是一种动力,是一种让事情开始转动的东西。但方向盘不在它手上。
          </p>

          <div className="my-8 py-1 pl-6 border-l-2 border-accent font-display italic text-[19px] leading-[1.7] text-ink" style={{ textIndent: 0 }}>
            我们相信,一篇好文章不是被"生成"的,
            <br />
            是被"想清楚的"。
          </div>

          <H2 num="IV." text="给谁用" />
          <p className="indent-[2em] mb-[0.4em]">
            这个工具不适合写报告、邮件、工作文档——那些东西有更快的方案。它适合写那种一直想写但写不出来的东西:关于某个人,关于一段不太愿意回想的日子,关于一个你说不清楚但总在心里打转的感受。
          </p>
          <p className="indent-[2em] mb-[0.4em]">
            换句话说,它不是让你写得更多,是让你更有勇气写那几件一直没写下来的。
          </p>

          <p
            className="mt-9 text-ink-soft italic font-display"
            style={{ textIndent: 0 }}
          >
            如果你打开它,写了一小段,然后关掉,什么也没发布、没分享、没保存到云端——对我们来说,这也是它完成了工作。
          </p>

          <div className="text-center text-accent-soft font-display text-[15px] tracking-[0.8em] mt-7">
            · · · ❧ · · ·
          </div>

          <div className="mt-16 pt-8 border-t border-dashed border-rule flex justify-between items-baseline font-display italic text-[12.5px] text-ink-faded tracking-[0.12em]">
            <span className="text-[14px] text-ink-soft">— 编者</span>
            <span>叙事引擎 · 第 I 卷 · MMXXVI 春</span>
          </div>

          <div className="mt-[50px] text-center">
            <Link
              to="/pieces"
              className="inline-block py-[11px] px-7 bg-accent text-bg-elev font-serif text-[14px] tracking-[0.16em] rounded-sm transition-colors hover:bg-accent-hov"
            >
              回到我的短篇
            </Link>
            <span className="block mt-[14px] font-display italic text-[12px] text-ink-faded tracking-[0.1em]">
              或 新 开 一 篇 · begin anew
            </span>
          </div>
        </article>
      </div>
    </>
  );
}

function H2({ num, text }: { num: string; text: string }) {
  return (
    <h2 className="font-display italic font-medium text-[24px] text-accent mt-11 mb-[18px] tracking-[-0.005em]">
      <span className="inline-block mr-3 text-accent-soft text-[16px] tracking-[0.1em] align-[3px]">
        {num}
      </span>
      {text}
    </h2>
  );
}
