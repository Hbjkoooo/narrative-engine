import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import TopBar from '@/components/TopBar';
import { PRESET_STYLE_TAGS, cn } from '@/lib/utils';
import { DEFAULT_PREFS, loadPrefs, savePrefs } from '@/services/storage';
import { testConnection } from '@/services/ai';
import type { Preferences } from '@/types';

const TEMP_NOTES: Array<[number, string]> = [
  [0.3, '几乎不走神,像一位严谨的编辑。'],
  [0.6, '克制,但偶有意外。'],
  [0.9, '有脾气,会自己修辞。'],
  [1.3, '放得比较开,会冒出奇怪的比喻。'],
  [2.0, '像喝了两杯,不太负责任。'],
];

const EXTRA_STYLE_TAGS = ['白描', '书信体'];

export default function Settings() {
  const nav = useNavigate();
  const [prefs, setPrefs] = useState<Preferences>(DEFAULT_PREFS);
  const [testStatus, setTestStatus] = useState<{ state: 'idle' | 'loading' | 'ok' | 'err'; msg: string }>({
    state: 'idle',
    msg: '尚未测试',
  });
  const [saveBtn, setSaveBtn] = useState('保存偏好');

  useEffect(() => {
    setPrefs(loadPrefs());
  }, []);

  const patch = (p: Partial<Preferences>) => setPrefs((prev) => ({ ...prev, ...p }));

  const toggleDefaultTag = (t: string) => {
    const on = prefs.defaultStyleTags.includes(t);
    patch({
      defaultStyleTags: on
        ? prefs.defaultStyleTags.filter((x) => x !== t)
        : [...prefs.defaultStyleTags, t],
    });
  };

  const onTest = async () => {
    setTestStatus({ state: 'loading', msg: '正在握手…' });
    const r = await testConnection(prefs);
    setTestStatus({ state: r.ok ? 'ok' : 'err', msg: r.message });
  };

  const onSave = () => {
    savePrefs(prefs);
    setSaveBtn('✓ 已保存');
    setTimeout(() => setSaveBtn('保存偏好'), 1400);
  };

  const tempNote = TEMP_NOTES.find(([t]) => prefs.temperature <= t)?.[1] ?? '';

  const allTags = [...PRESET_STYLE_TAGS, ...EXTRA_STYLE_TAGS];

  return (
    <>
      <TopBar mode="nav" metaLabel="偏好 · preferences" />
      <div className="max-w-[820px] mx-auto px-10 pt-12 pb-[120px]">
        <header className="pb-7 border-b border-rule mb-10 relative">
          <div className="font-display italic text-[12px] text-accent tracking-[0.28em] uppercase mb-[14px]">
            卷 末 · appendix
          </div>
          <h1 className="font-display italic font-medium text-[42px] text-ink tracking-[-0.005em]">
            偏好设置
          </h1>
          <p className="mt-3 font-serif text-[14.5px] text-ink-soft leading-[1.9] max-w-[620px]">
            这里是你与引擎之间的几个约定——它用谁的声音说话、说话多还是少、保留多少克制。
            <br />
            不是控制面板,是一份可以随时修改的契约。
          </p>
          <span className="absolute top-1 right-0 font-display italic text-[12px] text-accent-soft tracking-[0.2em]">
            § I — IV
          </span>
        </header>

        {/* I. 引擎之口 */}
        <section className="mb-[52px]">
          <SectionHead num="I." title="引擎之口" note="哪家的模型,说哪门子话" />
          <div className="grid grid-cols-[160px_1fr] gap-x-9 gap-y-[22px] py-1">
            <FieldLabel label="提供方" hint="provider" />
            <select
              value={prefs.provider}
              onChange={(e) => patch({ provider: e.target.value as Preferences['provider'] })}
              className="ne-select w-full border-0 border-b border-rule bg-transparent py-2 px-[2px] font-serif text-[14.5px] text-ink outline-none transition-colors focus:border-b-accent cursor-pointer"
            >
              <option>DeepSeek</option>
              <option>OpenAI</option>
              <option>Anthropic</option>
              <option value="Custom">自定义 · custom</option>
            </select>

            <FieldLabel label="Base URL" hint="api 端点" />
            <input
              className="w-full border-0 border-b border-rule bg-transparent py-2 px-[2px] font-mono text-[13px] text-ink outline-none transition-colors focus:border-b-accent placeholder:text-ink-faded placeholder:italic"
              value={prefs.baseUrl}
              onChange={(e) => patch({ baseUrl: e.target.value })}
              placeholder="https://…"
            />

            <FieldLabel label="Model" hint="模型名" />
            <input
              className="w-full border-0 border-b border-rule bg-transparent py-2 px-[2px] font-mono text-[13px] text-ink outline-none transition-colors focus:border-b-accent placeholder:text-ink-faded placeholder:italic"
              value={prefs.model}
              onChange={(e) => patch({ model: e.target.value })}
              placeholder="model-name"
            />

            <FieldLabel label="API Key" hint="密钥,本地保存" />
            <input
              className="w-full border-0 border-b border-rule bg-transparent py-2 px-[2px] font-mono text-[13px] text-ink outline-none transition-colors focus:border-b-accent placeholder:text-ink-faded placeholder:italic"
              type="password"
              value={prefs.apiKey}
              onChange={(e) => patch({ apiKey: e.target.value })}
              placeholder="sk-…"
            />
          </div>

          <div className="flex items-center gap-[14px] mt-2 py-[14px] px-4 bg-bg-elev border border-dashed border-rule rounded-sm">
            <span
              className="w-2 h-2 rounded-full"
              style={{ background: testStatus.state === 'ok' ? '#9bb389' : '#9a9a7a' }}
            ></span>
            <span
              className={cn(
                'font-display italic text-[13px]',
                testStatus.state === 'ok' ? 'text-[#5a7a40]' : testStatus.state === 'err' ? 'text-[#a24] ' : 'text-ink-soft'
              )}
            >
              {testStatus.msg}
            </span>
            <div className="ml-auto">
              <button
                className="font-serif text-[13px] py-[7px] px-4 rounded-sm cursor-pointer transition-colors border border-rule bg-transparent text-ink-soft hover:border-accent hover:text-accent disabled:opacity-50"
                onClick={onTest}
                disabled={testStatus.state === 'loading'}
              >
                测试连接
              </button>
            </div>
          </div>
        </section>

        <div className="text-center font-display italic text-[14px] text-accent-soft tracking-[0.6em] my-5 mb-10">
          · · ·
        </div>

        {/* II. 温度 / max tokens */}
        <section className="mb-[52px]">
          <SectionHead num="II." title="它该多放松地说话" note="temperature · max tokens" />
          <div className="grid grid-cols-[160px_1fr] gap-x-9 gap-y-[22px] py-1">
            <FieldLabel label="温度" hint="越低越拘谨" />
            <div>
              <div className="flex items-center gap-4 py-2">
                <input
                  type="range"
                  className="ne-slider flex-1"
                  min={0}
                  max={1.5}
                  step={0.05}
                  value={prefs.temperature}
                  onChange={(e) => patch({ temperature: parseFloat(e.target.value) })}
                />
                <span className="font-mono text-[13px] text-ink min-w-[50px] text-right">
                  {prefs.temperature.toFixed(2)}
                </span>
              </div>
              <div className="font-display italic text-[11.5px] text-ink-faded mt-1 tracking-[0.04em]">
                {tempNote}
              </div>
            </div>

            <FieldLabel label="最长输出" hint="max tokens" />
            <div>
              <div className="flex items-center gap-4 py-2">
                <input
                  type="range"
                  className="ne-slider flex-1"
                  min={256}
                  max={4096}
                  step={128}
                  value={prefs.maxTokens}
                  onChange={(e) => patch({ maxTokens: parseInt(e.target.value, 10) })}
                />
                <span className="font-mono text-[13px] text-ink min-w-[50px] text-right">
                  {prefs.maxTokens}
                </span>
              </div>
              <div className="font-display italic text-[11.5px] text-ink-faded mt-1 tracking-[0.04em]">
                足够写一段片段,不至于滔滔不绝。
              </div>
            </div>
          </div>
        </section>

        <div className="text-center font-display italic text-[14px] text-accent-soft tracking-[0.6em] my-5 mb-10">
          · · ·
        </div>

        {/* III. 默认风格 */}
        <section className="mb-[52px]">
          <SectionHead num="III." title="默认的风格偏好" note="新篇打开时自动勾选" />
          <div className="flex flex-wrap gap-2 py-1">
            {allTags.map((t) => {
              const on = prefs.defaultStyleTags.includes(t);
              return (
                <span
                  key={t}
                  onClick={() => toggleDefaultTag(t)}
                  className={cn(
                    'py-1 px-[13px] rounded-full text-[12.5px] cursor-pointer font-serif transition-colors tracking-[0.04em] select-none',
                    on ? 'bg-accent text-bg-elev' : 'border border-rule text-ink-faded hover:text-accent hover:border-accent-soft'
                  )}
                >
                  {t}
                </span>
              );
            })}
          </div>
        </section>

        <div className="text-center font-display italic text-[14px] text-accent-soft tracking-[0.6em] my-5 mb-10">
          · · ·
        </div>

        {/* IV. 习性 */}
        <section className="mb-[52px]">
          <SectionHead num="IV." title="它的几个习性" note="关于它如何参与你的写作" />
          <ToggleRow
            on={prefs.activeAsking}
            label="主动提问"
            hint="当你迟疑时,它会先问,而不是先写。"
            onChange={(v) => patch({ activeAsking: v })}
          />
          <ToggleRow
            on={prefs.streaming}
            label="流式打字"
            hint="让它的回复像人在写,而不是一下子贴出来。"
            onChange={(v) => patch({ streaming: v })}
          />
          <ToggleRow
            on={prefs.allowFullGeneration}
            label="允许一键生成全文"
            hint="默认关闭——我们相信慢写出来的字。"
            onChange={(v) => patch({ allowFullGeneration: v })}
          />
          <ToggleRow
            on={prefs.localOnly}
            label="本地保存,不回传"
            hint="你的文字只在这台设备上。"
            onChange={(v) => patch({ localOnly: v })}
          />
        </section>

        <div className="mt-16 pt-7 border-t border-rule flex items-center gap-[14px]">
          <span className="font-display italic text-[12px] text-ink-faded tracking-[0.06em]">
            所有修改在点击保存后生效。
          </span>
          <span className="flex-1"></span>
          <button
            onClick={() => nav('/pieces')}
            className="font-serif text-[13px] py-[9px] px-[22px] rounded-sm cursor-pointer transition-colors border border-rule bg-transparent text-ink-soft hover:border-accent hover:text-accent"
          >
            取消
          </button>
          <button
            onClick={onSave}
            className="font-serif text-[13px] py-[9px] px-[22px] rounded-sm cursor-pointer transition-colors bg-accent text-bg-elev border border-accent hover:bg-accent-hov"
          >
            {saveBtn}
          </button>
        </div>
      </div>
    </>
  );
}

function SectionHead({ num, title, note }: { num: string; title: string; note: string }) {
  return (
    <div className="flex items-baseline gap-[14px] mb-5">
      <span className="font-display italic text-[13px] text-accent-soft tracking-[0.1em] min-w-[28px]">
        {num}
      </span>
      <span className="font-display font-medium text-[22px] text-ink">{title}</span>
      <span className="ml-auto font-display italic text-[12px] text-ink-faded tracking-[0.06em]">
        {note}
      </span>
    </div>
  );
}

function FieldLabel({ label, hint }: { label: string; hint: string }) {
  return (
    <label className="font-serif text-sm text-ink-soft pt-2 tracking-[0.04em]">
      {label}
      <span className="block font-display italic text-[11.5px] text-ink-faded mt-[3px] tracking-[0.02em]">
        {hint}
      </span>
    </label>
  );
}

function ToggleRow({
  on,
  label,
  hint,
  onChange,
}: {
  on: boolean;
  label: string;
  hint: string;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center gap-[14px] py-2">
      <div
        onClick={() => onChange(!on)}
        className={cn(
          'w-9 h-5 rounded-full relative cursor-pointer transition-colors flex-shrink-0',
          on ? 'bg-accent' : 'bg-rule'
        )}
      >
        <span
          className="absolute top-[2px] w-4 h-4 bg-bg-elev rounded-full transition-all"
          style={{ left: on ? 18 : 2, boxShadow: '0 1px 2px rgba(0,0,0,0.15)' }}
        ></span>
      </div>
      <div>
        <div className="font-serif text-[13.5px] text-ink-soft">{label}</div>
        <div className="font-display italic text-[11.5px] text-ink-faded mt-[2px] tracking-[0.04em]">
          {hint}
        </div>
      </div>
    </div>
  );
}
