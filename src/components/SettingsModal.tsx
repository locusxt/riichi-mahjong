import React from 'react';
import type { GameSettings, GameStats } from '../utils/storage';

interface SettingsModalProps {
  open: boolean;
  settings: GameSettings;
  stats: GameStats;
  onChange: (next: GameSettings, restartRequired?: boolean) => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  open,
  settings,
  stats,
  onChange,
  onClose,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="animate-pop-in w-full max-w-sm bg-[#102b20] border border-emerald-700/70 rounded-2xl p-4 shadow-2xl text-stone-100 space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h2 className="text-base font-black text-amber-300">游戏设置</h2>
          <button
            type="button"
            onClick={onClose}
            className="px-2.5 py-1 rounded-lg bg-emerald-900/80 text-xs font-bold text-emerald-100"
          >
            完成
          </button>
        </div>

        {/* 场数模式 */}
        <div className="space-y-1.5">
          <div className="text-xs text-emerald-200/80 font-semibold">对局模式（新局生效）</div>
          <div className="grid grid-cols-2 gap-2">
            {(['tonpu', 'hanchan'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => onChange({ ...settings, mode: m }, true)}
                className={[
                  'py-1.5 rounded-xl text-xs font-bold border transition',
                  settings.mode === m
                    ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                    : 'bg-black/20 border-emerald-900 text-stone-300',
                ].join(' ')}
              >
                {m === 'tonpu' ? '东风战' : '半庄战'}
              </button>
            ))}
          </div>
        </div>

        {/* AI 速度 */}
        <div className="space-y-1.5">
          <div className="text-xs text-emerald-200/80 font-semibold">AI 出牌节奏</div>
          <div className="grid grid-cols-3 gap-2">
            {[
              { label: '快', ms: 160 },
              { label: '标准', ms: 400 },
              { label: '慢', ms: 750 },
            ].map((opt) => (
              <button
                key={opt.ms}
                type="button"
                onClick={() => onChange({ ...settings, aiDelayMs: opt.ms }, false)}
                className={[
                  'py-1.5 rounded-xl text-xs font-bold border transition',
                  settings.aiDelayMs === opt.ms
                    ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                    : 'bg-black/20 border-emerald-900 text-stone-300',
                ].join(' ')}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* 开关项 */}
        <div className="space-y-2 text-xs">
          <label className="flex items-center justify-between bg-black/20 px-3 py-2 rounded-xl cursor-pointer">
            <span>赤宝牌（红五，新局生效）</span>
            <input
              type="checkbox"
              checked={settings.akaDora}
              onChange={(e) => onChange({ ...settings, akaDora: e.target.checked }, true)}
              className="accent-amber-400 w-4 h-4"
            />
          </label>

          <label className="flex items-center justify-between bg-black/20 px-3 py-2 rounded-xl cursor-pointer">
            <span>听牌与剩余枚数提示</span>
            <input
              type="checkbox"
              checked={settings.showTenpaiHint}
              onChange={(e) => onChange({ ...settings, showTenpaiHint: e.target.checked }, false)}
              className="accent-amber-400 w-4 h-4"
            />
          </label>

          <label className="flex items-center justify-between bg-black/20 px-3 py-2 rounded-xl cursor-pointer">
            <span>显示当前向听数</span>
            <input
              type="checkbox"
              checked={settings.showShanten}
              onChange={(e) => onChange({ ...settings, showShanten: e.target.checked }, false)}
              className="accent-amber-400 w-4 h-4"
            />
          </label>

          <label className="flex items-center justify-between bg-black/20 px-3 py-2 rounded-xl cursor-pointer">
            <span>立直后自动摸切（遇自摸/暗杠会暂停）</span>
            <input
              type="checkbox"
              checked={settings.autoRiichiDiscard}
              onChange={(e) =>
                onChange({ ...settings, autoRiichiDiscard: e.target.checked }, false)
              }
              className="accent-amber-400 w-4 h-4"
            />
          </label>
        </div>

        {/* 本地战绩 */}
        <div className="pt-2 border-t border-emerald-900/80">
          <div className="text-xs text-emerald-200/80 font-semibold mb-1.5">
            本地战绩（共 {stats.gamesPlayed} 场 · 最高 {stats.bestScore.toLocaleString()}）
          </div>
          <div className="grid grid-cols-4 gap-1.5 text-center text-[11px]">
            {['1位', '2位', '3位', '4位'].map((label, idx) => (
              <div key={label} className="bg-black/25 rounded-lg py-1">
                <div className="text-emerald-300/75">{label}</div>
                <div className="font-bold text-amber-200 tabular-nums">{stats.ranks[idx]}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
