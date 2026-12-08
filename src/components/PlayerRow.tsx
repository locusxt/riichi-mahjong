import React from 'react';
import { Tile } from './Tile';
import { WIND_LABELS } from '../utils/yakuNames';
import { isDoraTile } from '../engine/tileUtils';
import type { MeldView, PlayerView } from '../engine/types';

interface PlayerRowProps {
  player: PlayerView;
  doraSet?: Set<string>;
  /** 自家相关交互（仅 isHuman === true 时生效） */
  selectedIndex?: number | null;
  canDiscardSet?: Set<string>;
  canRiichiSet?: Set<string>;
  riichiMode?: boolean;
  isInteractiveTurn?: boolean;
  humanXiangting?: number;
  showShanten?: boolean;
  isFuriten?: boolean;
  onTileTap?: (tileCode: string, slotIndex: number, isDrawnSlot: boolean) => void;
  onClearSelection?: () => void;
}

const BADGE_STYLES = {
  amber: 'bg-amber-500 text-stone-950 border-amber-300',
  sky: 'bg-sky-500 text-white border-sky-300',
  rose: 'bg-rose-600 text-white border-rose-300',
  emerald: 'bg-emerald-500 text-stone-950 border-emerald-300',
};

const MeldGroup: React.FC<{ melds: MeldView[]; size: 'xs' | 'sm'; doraSet?: Set<string> }> = ({
  melds,
  size,
  doraSet,
}) => {
  if (melds.length === 0) return null;
  return (
    <div className="flex items-end gap-1 shrink-0">
      {melds.map((meld, mIdx) => (
        <div
          key={`${meld.raw}-${mIdx}`}
          className="flex items-end gap-[1px] bg-black/20 px-1 py-0.5 rounded"
        >
          {meld.tiles.map((t, tIdx) => (
            <div key={tIdx} className="relative flex flex-col items-center justify-end">
              {t.addedTile && (
                <Tile
                  code={t.addedTile}
                  size={size}
                  rotated
                  isDora={isDoraTile(t.addedTile, doraSet)}
                  className="-mb-1"
                />
              )}
              <Tile
                code={t.faceDown ? '_' : t.tile}
                size={size}
                rotated={t.rotated}
                isDora={!t.faceDown && isDoraTile(t.tile, doraSet)}
              />
            </div>
          ))}
        </div>
      ))}
    </div>
  );
};

export const PlayerRow: React.FC<PlayerRowProps> = ({
  player,
  doraSet,
  selectedIndex = null,
  canDiscardSet,
  canRiichiSet,
  riichiMode = false,
  isInteractiveTurn = false,
  humanXiangting,
  showShanten = false,
  isFuriten = false,
  onTileTap,
  onClearSelection,
}) => {
  const windLabel = WIND_LABELS[player.menfeng] ?? '東';
  const visibleDiscards = player.discards.filter((d) => !d.isClaimed);

  const shantenText =
    !showShanten || humanXiangting === undefined
      ? null
      : humanXiangting <= 0
        ? '听牌'
        : `${humanXiangting}向听`;

  return (
    <section
      onClick={player.isHuman ? onClearSelection : undefined}
      className={[
        'relative h-full min-h-0 flex flex-col justify-between px-2 py-1 border-b border-emerald-900/70 transition-colors duration-200 overflow-hidden',
        player.isHuman
          ? 'bg-gradient-to-b from-[#153b2c] to-[#102d22] border-b-0'
          : 'bg-[#123326]/90',
        player.isTurn
          ? 'border-l-[3px] border-l-amber-400 bg-[#194533]/95'
          : 'border-l-[3px] border-l-transparent',
      ].join(' ')}
    >
      {/* 1. 行头信息条：风位 + 名称 + 点数 + 立直棒 + 副露 */}
      <div className="flex items-center justify-between gap-1.5 shrink-0">
        <div className="flex items-center gap-1.5 min-w-0">
          <span
            className={[
              'w-5 h-5 rounded text-[11px] font-bold flex items-center justify-center shrink-0',
              player.isDealer
                ? 'bg-rose-600 text-white shadow-sm'
                : 'bg-emerald-950 text-emerald-200 border border-emerald-700/70',
            ].join(' ')}
          >
            {windLabel}
          </span>
          <span className="text-xs font-semibold text-stone-100 truncate">
            {player.name}
          </span>
          <span className="text-xs font-bold tabular-nums text-amber-200">
            {player.score.toLocaleString()}
          </span>

          {player.isRiichi && (
            <span className="px-1.5 py-0.2 rounded-full bg-amber-400/20 border border-amber-400 text-amber-300 text-[10px] font-bold flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
              立直
            </span>
          )}

          {player.isHuman && shantenText && (
            <span
              className={[
                'px-1.5 py-0.2 rounded text-[10px] font-semibold',
                humanXiangting !== undefined && humanXiangting <= 0
                  ? 'bg-emerald-500/25 text-emerald-200 border border-emerald-400/40'
                  : 'bg-black/25 text-emerald-200/75',
              ].join(' ')}
            >
              {shantenText}
            </span>
          )}

          {player.isHuman && isFuriten && (
            <span className="px-1.5 py-0.2 rounded bg-rose-500/25 border border-rose-400/50 text-rose-200 text-[10px] font-bold">
              振听
            </span>
          )}
        </div>

        {/* 副露区靠右展示 */}
        <MeldGroup melds={player.melds} size="xs" doraSet={doraSet} />
      </div>

      {/* 2. 牌河区 (Discards) — 放大牌河尺寸提升竖屏可读性 */}
      <div className="flex-1 min-h-0 flex items-center overflow-hidden py-0.5">
        <div className="flex flex-wrap content-center items-end gap-[2.5px] w-full">
          {visibleDiscards.length === 0 ? (
            <span className="text-[10px] text-emerald-200/30 pl-0.5">暂无舍牌</span>
          ) : (
            visibleDiscards.map((d, idx) => (
              <Tile
                key={`${d.tile}-${idx}`}
                code={d.tile}
                size={player.isHuman ? 'discardSelf' : 'discard'}
                rotated={d.isRiichi}
                dimmed={d.isTsumogiri}
                latest={d.isLatest}
                isDora={isDoraTile(d.tile, doraSet)}
              />
            ))
          )}
        </div>
      </div>

      {/* 3. 手牌区 */}
      {player.isHuman ? (
        <div
          className="shrink-0 pt-1 pb-0.5 flex items-end justify-center gap-[2px] w-full"
          onClick={(e) => e.stopPropagation()}
        >
          {player.handTiles.map((code, idx) => {
            const allowed =
              isInteractiveTurn &&
              (riichiMode
                ? Boolean(canRiichiSet?.has(code))
                : Boolean(canDiscardSet?.has(code)));
            const isRiichiCandidate =
              !riichiMode && isInteractiveTurn && Boolean(canRiichiSet?.has(code));

            return (
              <div key={`h-${idx}`} className="flex-1 max-w-[38px] flex justify-center">
                <Tile
                  code={code}
                  size="hand"
                  selected={selectedIndex === idx}
                  dimmed={isInteractiveTurn && !allowed}
                  isDora={isDoraTile(code, doraSet)}
                  riichiCandidate={isRiichiCandidate}
                  disabled={!allowed}
                  onClick={() => onTileTap?.(code, idx, false)}
                />
              </div>
            );
          })}

          {player.drawnTile && (
            <div className="flex-1 max-w-[38px] flex justify-center ml-1.5">
              {(() => {
                const code = player.drawnTile;
                const drawnSlotIdx = player.handTiles.length;
                const allowed =
                  isInteractiveTurn &&
                  (riichiMode
                    ? Boolean(canRiichiSet?.has(code) || canRiichiSet?.has(`${code}_`))
                    : Boolean(canDiscardSet?.has(code) || canDiscardSet?.has(`${code}_`)));
                const isRiichiCandidate =
                  !riichiMode &&
                  isInteractiveTurn &&
                  Boolean(canRiichiSet?.has(code) || canRiichiSet?.has(`${code}_`));

                return (
                  <Tile
                    code={code}
                    size="hand"
                    selected={selectedIndex === drawnSlotIdx}
                    dimmed={isInteractiveTurn && !allowed}
                    isDora={isDoraTile(code, doraSet)}
                    riichiCandidate={isRiichiCandidate}
                    disabled={!allowed}
                    onClick={() => onTileTap?.(code, drawnSlotIdx, true)}
                  />
                );
              })()}
            </div>
          )}
        </div>
      ) : (
        /* 对手手牌：超紧凑条状排布，把更多空间留给牌河 */
        <div className="shrink-0 flex items-center gap-[1.5px] pt-0.5 overflow-hidden">
          {player.handTiles.map((code, idx) => (
            <Tile
              key={`oh-${idx}`}
              code={code}
              size="xxs"
              isDora={isDoraTile(code, doraSet)}
            />
          ))}
          {player.drawnTile && (
            <div className="ml-1">
              <Tile
                code={player.drawnTile}
                size="xxs"
                isDora={isDoraTile(player.drawnTile, doraSet)}
              />
            </div>
          )}
        </div>
      )}

      {/* 动作气泡提示 */}
      {player.callBadge && (
        <div
          key={player.callBadge.seq}
          className={[
            'animate-pop-in pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 z-20',
            'px-3 py-1 rounded-full border-2 text-sm font-black tracking-widest shadow-lg',
            BADGE_STYLES[player.callBadge.tone],
          ].join(' ')}
        >
          {player.callBadge.text}
        </div>
      )}
    </section>
  );
};
