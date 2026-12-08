import React from 'react';
import { Tile } from './Tile';
import type { TenpaiWait } from '../engine/types';

interface TenpaiHintProps {
  waits: TenpaiWait[];
  discardLabel?: string;
  offsetUp?: boolean;
}

export const TenpaiHint: React.FC<TenpaiHintProps> = ({ waits, discardLabel, offsetUp = false }) => {
  if (waits.length === 0) return null;
  const totalRemaining = waits.reduce((sum, w) => sum + w.remaining, 0);
  const anyFuriten = waits.some((w) => w.isFuriten);

  return (
    <div
      className={[
        'pointer-events-none fixed left-2 right-2 z-20 flex justify-center transition-all',
        offsetUp ? 'bottom-[32.5%]' : 'bottom-[25.5%]',
      ].join(' ')}
    >
      <div className="animate-pop-in bg-[#0b2018]/92 border border-emerald-500/50 rounded-xl px-2.5 py-1.5 shadow-xl flex items-center gap-2 max-w-full overflow-x-auto">
        <div className="flex flex-col shrink-0 text-[10px] leading-tight">
          <span className="text-emerald-300 font-bold">
            {discardLabel ? `切${discardLabel}听` : '听牌'}
          </span>
          <span className="text-amber-300 font-semibold tabular-nums">
            余{totalRemaining}枚
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {waits.map((w) => (
            <div key={w.tile} className="flex flex-col items-center">
              <Tile code={w.tile} size="xs" dimmed={w.remaining === 0} />
              <span
                className={[
                  'text-[9px] tabular-nums font-bold leading-none mt-0.5',
                  w.remaining === 0 ? 'text-stone-500' : 'text-emerald-100',
                ].join(' ')}
              >
                {w.remaining}
              </span>
            </div>
          ))}
        </div>

        {anyFuriten && (
          <span className="shrink-0 px-1.5 py-0.5 rounded bg-rose-600/80 text-white text-[10px] font-bold">
            振听
          </span>
        )}
      </div>
    </div>
  );
};
