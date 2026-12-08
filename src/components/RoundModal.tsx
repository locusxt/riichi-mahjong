import React from 'react';
import { Tile } from './Tile';
import type { GameEndView, MeldView, RoundEndView } from '../engine/types';
import { buildDoraSet, isDoraTile } from '../engine/tileUtils';
import { getScoreTierLabel, WIND_LABELS } from '../utils/yakuNames';

interface RoundModalProps {
  roundEnd: RoundEndView | null;
  gameEnd: GameEndView | null;
  onContinue: () => void;
  onNewGame: () => void;
}

const PLAYER_NAMES = ['自家', '下家', '对家', '上家'];

const MiniMelds: React.FC<{ melds: MeldView[]; doraSet?: Set<string> }> = ({ melds, doraSet }) => {
  if (melds.length === 0) return null;
  return (
    <div className="flex items-end gap-1 ml-1">
      {melds.map((m, idx) => (
        <div key={idx} className="flex items-end gap-[1px] bg-black/25 px-1 py-0.5 rounded">
          {m.tiles.map((t, i) => (
            <Tile
              key={i}
              code={t.faceDown ? '_' : t.tile}
              size="xs"
              rotated={t.rotated}
              isDora={!t.faceDown && isDoraTile(t.tile, doraSet)}
            />
          ))}
        </div>
      ))}
    </div>
  );
};

export const RoundModal: React.FC<RoundModalProps> = ({
  roundEnd,
  gameEnd,
  onContinue,
  onNewGame,
}) => {
  if (gameEnd) {
    return (
      <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
        <div className="animate-pop-in w-full max-w-sm bg-[#102b20] border border-amber-400/40 rounded-2xl p-4 shadow-2xl text-stone-100">
          <h2 className="text-center text-lg font-black text-amber-300 tracking-wide mb-3">
            终局结算
          </h2>

          <div className="space-y-2 mb-4">
            {gameEnd.rankings.map((r) => (
              <div
                key={r.id}
                className={[
                  'flex items-center justify-between px-3 py-2 rounded-xl border',
                  r.id === 0
                    ? 'bg-amber-500/15 border-amber-400/50'
                    : 'bg-black/20 border-emerald-900/70',
                ].join(' ')}
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className={[
                      'w-6 h-6 rounded-full text-xs font-black flex items-center justify-center',
                      r.rank === 1
                        ? 'bg-amber-400 text-stone-950'
                        : r.rank === 2
                          ? 'bg-stone-300 text-stone-900'
                          : r.rank === 3
                            ? 'bg-amber-700 text-amber-100'
                            : 'bg-stone-700 text-stone-300',
                    ].join(' ')}
                  >
                    {r.rank}
                  </span>
                  <span className="font-bold text-sm">
                    {r.name}
                    {r.id === 0 && <span className="ml-1 text-[10px] text-amber-300">(你)</span>}
                  </span>
                </div>
                <div className="text-right tabular-nums">
                  <div className="text-sm font-bold text-amber-200">{r.score.toLocaleString()}</div>
                  <div className="text-[11px] text-emerald-300/80">
                    {Number(r.point) > 0 ? `+${r.point}` : r.point}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={onNewGame}
            className="w-full py-2.5 rounded-xl bg-gradient-to-b from-amber-400 to-amber-600 text-stone-950 font-black text-sm tracking-wider shadow-lg active:scale-[0.98] transition"
          >
            再来一局
          </button>
        </div>
      </div>
    );
  }

  if (!roundEnd) return null;

  if (roundEnd.type === 'hule' && roundEnd.hules && roundEnd.hules.length > 0) {
    const h = roundEnd.hules[0];
    const tier = getScoreTierLabel(h.fanshu, h.fu, h.damanguan);
    const doraSet = buildDoraSet([...h.baopai, ...h.fubaopai]);

    return (
      <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-3">
        <div className="animate-pop-in w-full max-w-md max-h-[88dvh] overflow-y-auto bg-[#102b20] border border-amber-400/40 rounded-2xl p-3.5 shadow-2xl text-stone-100">
          {/* 标题 */}
          <div className="flex items-center justify-between mb-2.5">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded bg-rose-600 text-white text-xs font-black">
                {h.loserId == null ? '自摸' : '荣和'}
              </span>
              <span className="text-sm font-bold">
                [{WIND_LABELS[h.winnerMenfeng]}] {h.winnerName}
              </span>
              {h.loserName && (
                <span className="text-xs text-rose-300">← 放铳: {h.loserName}</span>
              )}
            </div>
            <span className="text-lg font-black text-amber-300 tabular-nums">
              {h.defen.toLocaleString()}点
            </span>
          </div>

          {/* 和牌手牌 */}
          <div className="bg-black/25 rounded-xl p-2 mb-2.5 flex flex-wrap items-end justify-center gap-[2px]">
            {h.handTiles.map((code, idx) => (
              <Tile key={idx} code={code} size="sm" isDora={isDoraTile(code, doraSet)} />
            ))}
            {h.winTile && (
              <div className="ml-1.5">
                <Tile code={h.winTile} size="sm" latest isDora={isDoraTile(h.winTile, doraSet)} />
              </div>
            )}
            <MiniMelds melds={h.melds} doraSet={doraSet} />
          </div>

          {/* 宝牌 / 里宝牌 */}
          <div className="flex items-center justify-between bg-black/20 rounded-lg px-2.5 py-1.5 mb-2.5 text-[11px]">
            <div className="flex items-center gap-1">
              <span className="text-emerald-300/80">宝牌</span>
              {h.baopai.map((p, i) => (
                <Tile key={i} code={p} size="xs" />
              ))}
            </div>
            {h.fubaopai.length > 0 && (
              <div className="flex items-center gap-1">
                <span className="text-amber-300/80">里宝</span>
                {h.fubaopai.map((p, i) => (
                  <Tile key={i} code={p} size="xs" />
                ))}
              </div>
            )}
          </div>

          {/* 役种明细 */}
          <div className="bg-black/20 rounded-xl px-3 py-2 mb-3">
            <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-xs">
              {h.yaku.map((y, idx) => (
                <div key={idx} className="flex items-center justify-between border-b border-emerald-900/50 pb-0.5">
                  <span className="text-stone-200 truncate">{y.name}</span>
                  <span className="text-amber-300 font-bold tabular-nums shrink-0 ml-1">
                    {typeof y.fanshu === 'number' ? `${y.fanshu}番` : y.fanshu}
                  </span>
                </div>
              ))}
            </div>
            <div className="mt-2 pt-1.5 border-t border-emerald-800/70 flex items-center justify-between text-xs font-bold">
              <span className="text-emerald-200">
                {h.damanguan > 0 ? '' : `${h.fanshu}番 ${h.fu}符`}
              </span>
              {tier && <span className="text-amber-300 text-sm font-black">{tier}</span>}
            </div>
          </div>

          {/* 点数变动 */}
          <div className="grid grid-cols-4 gap-1.5 mb-3 text-center">
            {[0, 1, 2, 3].map((pid) => {
              const delta = h.scoreDeltas[pid];
              return (
                <div key={pid} className="bg-black/25 rounded-lg py-1.5 px-1">
                  <div className="text-[10px] text-emerald-200/80">{PLAYER_NAMES[pid]}</div>
                  <div className="text-xs font-bold tabular-nums">{h.scoresAfter[pid]}</div>
                  <div
                    className={[
                      'text-[10px] font-bold tabular-nums',
                      delta > 0 ? 'text-emerald-400' : delta < 0 ? 'text-rose-400' : 'text-stone-400',
                    ].join(' ')}
                  >
                    {delta > 0 ? `+${delta}` : delta === 0 ? '±0' : delta}
                  </div>
                </div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onContinue}
            className="w-full py-2.5 rounded-xl bg-gradient-to-b from-amber-400 to-amber-600 text-stone-950 font-black text-sm tracking-wider shadow-lg active:scale-[0.98] transition"
          >
            下一局
          </button>
        </div>
      </div>
    );
  }

  if (roundEnd.type === 'pingju' && roundEnd.pingju) {
    const pj = roundEnd.pingju;
    return (
      <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-3">
        <div className="animate-pop-in w-full max-w-md max-h-[85dvh] overflow-y-auto bg-[#102b20] border border-emerald-500/40 rounded-2xl p-4 shadow-2xl text-stone-100">
          <h2 className="text-center text-base font-black text-emerald-300 mb-3">
            {pj.reason}
          </h2>

          {pj.tenpaiPlayers.length > 0 ? (
            <div className="space-y-2 mb-3">
              <div className="text-[11px] text-emerald-200/80">听牌摊牌：</div>
              {pj.tenpaiPlayers.map((tp) => (
                <div key={tp.id} className="bg-black/25 rounded-xl p-2">
                  <div className="text-xs font-bold text-amber-200 mb-1">
                    [{WIND_LABELS[tp.menfeng]}] {tp.name}
                  </div>
                  <div className="flex flex-wrap items-end gap-[2px]">
                    {tp.handTiles.map((code, i) => (
                      <Tile key={i} code={code} size="xs" />
                    ))}
                    <MiniMelds melds={tp.melds} />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center text-xs text-stone-300 mb-3">全员不听</div>
          )}

          <div className="grid grid-cols-4 gap-1.5 mb-3 text-center">
            {[0, 1, 2, 3].map((pid) => {
              const delta = pj.scoreDeltas[pid];
              return (
                <div key={pid} className="bg-black/25 rounded-lg py-1.5 px-1">
                  <div className="text-[10px] text-emerald-200/80">{PLAYER_NAMES[pid]}</div>
                  <div className="text-xs font-bold tabular-nums">{pj.scoresAfter[pid]}</div>
                  <div
                    className={[
                      'text-[10px] font-bold tabular-nums',
                      delta > 0 ? 'text-emerald-400' : delta < 0 ? 'text-rose-400' : 'text-stone-400',
                    ].join(' ')}
                  >
                    {delta > 0 ? `+${delta}` : delta === 0 ? '±0' : delta}
                  </div>
                </div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onContinue}
            className="w-full py-2.5 rounded-xl bg-gradient-to-b from-amber-400 to-amber-600 text-stone-950 font-black text-sm tracking-wider shadow-lg active:scale-[0.98] transition"
          >
            下一局
          </button>
        </div>
      </div>
    );
  }

  return null;
};
