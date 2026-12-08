import React from 'react';
import { Tile } from './Tile';
import { WIND_LABELS } from '../utils/yakuNames';

interface TopBarProps {
  zhuangfeng: number;
  jushu: number;
  changbang: number;
  lizhibang: number;
  remainingTiles: number;
  baopai: string[];
  onOpenSettings: () => void;
  onRestart: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  zhuangfeng,
  jushu,
  changbang,
  lizhibang,
  remainingTiles,
  baopai,
  onOpenSettings,
  onRestart,
}) => {
  const wind = WIND_LABELS[zhuangfeng] ?? '東';
  const doraSlots = Array.from({ length: 5 }, (_, i) => baopai[i] ?? '_');

  return (
    <header className="safe-top shrink-0 bg-[#0b2018] border-b border-emerald-900/80 px-2.5 py-1.5 flex items-center justify-between gap-2 text-xs">
      {/* 局数与场况 */}
      <div className="flex items-center gap-2 min-w-0">
        <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold tracking-wide border border-amber-400/30 shrink-0">
          {wind}{jushu + 1}局
        </span>

        <div className="flex items-center gap-1.5 text-[11px] text-emerald-100/80 tabular-nums shrink-0">
          {changbang > 0 && (
            <span className="px-1.5 py-0.5 rounded bg-emerald-950/90 border border-emerald-800/70">
              {changbang}本
            </span>
          )}
          {lizhibang > 0 && (
            <span className="px-1.5 py-0.5 rounded bg-rose-950/80 text-rose-200 border border-rose-700/60">
              供{lizhibang}
            </span>
          )}
          <span className="text-emerald-200/90 font-medium">余{remainingTiles}</span>
        </div>
      </div>

      {/* 宝牌指示牌 */}
      <div className="flex items-center gap-0.5 shrink-0" title="宝牌指示牌">
        <span className="text-[10px] text-amber-300/80 font-semibold mr-0.5 hidden sm:inline">指示</span>
        {doraSlots.map((code, idx) => (
          <Tile
            key={idx}
            code={code}
            size="xs"
            className={code !== '_' ? 'ring-1 ring-amber-400/80' : ''}
          />
        ))}
      </div>

      {/* 操作按钮 */}
      <div className="flex items-center gap-1 shrink-0">
        <button
          type="button"
          onClick={onRestart}
          className="px-2 py-1 rounded bg-emerald-900/70 hover:bg-emerald-800 text-emerald-100 text-[11px] font-medium active:scale-95 transition"
        >
          重开
        </button>
        <button
          type="button"
          onClick={onOpenSettings}
          aria-label="设置"
          className="px-2 py-1 rounded bg-emerald-900/70 hover:bg-emerald-800 text-emerald-100 text-[11px] font-medium active:scale-95 transition"
        >
          设置
        </button>
      </div>
    </header>
  );
};
