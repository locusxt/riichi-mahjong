import React, { useState, useEffect } from 'react';
import { Tile } from './Tile';
import type { PendingDecision } from '../engine/types';

interface ActionBarProps {
  pending: PendingDecision | null;
  riichiMode: boolean;
  onToggleRiichiMode: () => void;
  onWin: () => void;
  onKyushu: () => void;
  onFulou: (mianzi: string) => void;
  onGang: (mianzi: string) => void;
  onPass: () => void;
}

/** 从面子字符串提取展示用的牌列表，如 'm123-' -> ['m1','m2','m3'] */
function extractMeldPreviewTiles(mianzi: string): string[] {
  const suit = mianzi[0];
  const digits = mianzi.slice(1).replace(/[^0-9]/g, '').split('');
  return digits.map((d) => `${suit}${d}`);
}

export const ActionBar: React.FC<ActionBarProps> = ({
  pending,
  riichiMode,
  onToggleRiichiMode,
  onWin,
  onKyushu,
  onFulou,
  onGang,
  onPass,
}) => {
  const [pickingType, setPickingType] = useState<'chi' | 'peng' | 'gang' | null>(null);

  useEffect(() => {
    setPickingType(null);
  }, [pending]);

  if (!pending || (pending.kind !== 'turn' && pending.kind !== 'reaction')) {
    return null;
  }

  const hasWin = Boolean(pending.canWin);
  const hasRiichi = pending.kind === 'turn' && pending.canRiichiTiles.length > 0;
  const hasChi = pending.chiOptions.length > 0;
  const hasPeng = pending.pengOptions.length > 0;
  const hasGang = pending.gangOptions.length > 0;
  const hasKyushu = pending.canKyushu;
  const isReaction = pending.kind === 'reaction';

  if (!hasWin && !hasRiichi && !hasChi && !hasPeng && !hasGang && !hasKyushu && !riichiMode) {
    return null;
  }

  const pickerOptions =
    pickingType === 'chi'
      ? pending.chiOptions
      : pickingType === 'peng'
        ? pending.pengOptions
        : pickingType === 'gang'
          ? pending.gangOptions
          : [];

  const handleChooseOption = (mianzi: string) => {
    const t = pickingType;
    setPickingType(null);
    if (t === 'gang') {
      onGang(mianzi);
    } else {
      onFulou(mianzi);
    }
  };

  return (
    <div className="pointer-events-none fixed left-0 right-0 bottom-[25.5%] z-30 flex flex-col items-center gap-1.5 px-2">
      {/* 多组合选择器 */}
      {pickingType && pickerOptions.length > 0 && (
        <div className="pointer-events-auto animate-pop-in bg-[#0b2018]/95 border border-amber-400/50 rounded-xl px-2.5 py-2 shadow-2xl flex flex-wrap items-center justify-center gap-2 max-w-[95vw]">
          {pickerOptions.map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => handleChooseOption(m)}
              className="flex items-center gap-0.5 bg-emerald-900/80 hover:bg-emerald-800 border border-emerald-500/50 rounded-lg px-2 py-1 active:scale-95 transition"
            >
              {extractMeldPreviewTiles(m).map((code, idx) => (
                <Tile key={idx} code={code} size="xs" />
              ))}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setPickingType(null)}
            className="px-2.5 py-1.5 rounded-lg bg-stone-700 text-stone-200 text-xs font-semibold active:scale-95"
          >
            取消
          </button>
        </div>
      )}

      {/* 立直选牌提示 */}
      {riichiMode && (
        <div className="pointer-events-auto animate-pop-in bg-amber-500/95 text-stone-950 rounded-full px-3.5 py-1 text-xs font-bold shadow-lg flex items-center gap-2">
          <span>请选择要立直宣言打出的牌</span>
          <button
            type="button"
            onClick={onToggleRiichiMode}
            className="px-2 py-0.5 rounded-full bg-stone-900 text-amber-300 text-[11px] font-bold active:scale-95"
          >
            取消立直
          </button>
        </div>
      )}

      {/* 主动作按钮栏 */}
      {!riichiMode && (
        <div className="pointer-events-auto animate-pop-in flex items-center justify-center flex-wrap gap-1.5 bg-[#0a1d15]/90 backdrop-blur-sm border border-emerald-700/60 rounded-2xl px-2.5 py-1.5 shadow-2xl">
          {isReaction && pending.triggerTile && (
            <div className="flex items-center gap-1 pr-1.5 mr-0.5 border-r border-emerald-800/80">
              <Tile code={pending.triggerTile} size="xs" />
            </div>
          )}

          {hasWin && (
            <button
              type="button"
              onClick={onWin}
              className="px-4 py-1.5 rounded-xl bg-gradient-to-b from-rose-500 to-rose-700 text-white text-sm font-black tracking-wider shadow-md border border-rose-300/60 active:scale-95 transition"
            >
              {pending.canWin === 'tsumo' ? '自摸' : '荣和'}
            </button>
          )}

          {hasRiichi && (
            <button
              type="button"
              onClick={onToggleRiichiMode}
              className="px-3.5 py-1.5 rounded-xl bg-gradient-to-b from-amber-400 to-amber-600 text-stone-950 text-sm font-black tracking-wider shadow-md border border-amber-200/70 active:scale-95 transition"
            >
              立直
            </button>
          )}

          {hasGang && (
            <button
              type="button"
              onClick={() =>
                pending.gangOptions.length === 1
                  ? onGang(pending.gangOptions[0])
                  : setPickingType(pickingType === 'gang' ? null : 'gang')
              }
              className="px-3.5 py-1.5 rounded-xl bg-amber-600/90 hover:bg-amber-500 text-white text-sm font-bold shadow-md border border-amber-300/40 active:scale-95 transition"
            >
              杠
            </button>
          )}

          {hasPeng && (
            <button
              type="button"
              onClick={() =>
                pending.pengOptions.length === 1
                  ? onFulou(pending.pengOptions[0])
                  : setPickingType(pickingType === 'peng' ? null : 'peng')
              }
              className="px-3.5 py-1.5 rounded-xl bg-sky-600/95 hover:bg-sky-500 text-white text-sm font-bold shadow-md border border-sky-300/40 active:scale-95 transition"
            >
              碰
            </button>
          )}

          {hasChi && (
            <button
              type="button"
              onClick={() =>
                pending.chiOptions.length === 1
                  ? onFulou(pending.chiOptions[0])
                  : setPickingType(pickingType === 'chi' ? null : 'chi')
              }
              className="px-3.5 py-1.5 rounded-xl bg-teal-600/95 hover:bg-teal-500 text-white text-sm font-bold shadow-md border border-teal-300/40 active:scale-95 transition"
            >
              吃
            </button>
          )}

          {hasKyushu && (
            <button
              type="button"
              onClick={onKyushu}
              className="px-3 py-1.5 rounded-xl bg-stone-600 hover:bg-stone-500 text-stone-100 text-xs font-bold active:scale-95 transition"
            >
              九种九牌
            </button>
          )}

          {isReaction && (
            <button
              type="button"
              onClick={onPass}
              className="px-3.5 py-1.5 rounded-xl bg-stone-700/90 hover:bg-stone-600 text-stone-200 text-sm font-bold border border-stone-500/40 active:scale-95 transition"
            >
              过
            </button>
          )}
        </div>
      )}
    </div>
  );
};
