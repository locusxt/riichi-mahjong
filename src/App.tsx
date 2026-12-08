import React, { useEffect, useMemo, useRef, useState } from 'react';
import { GameController } from './engine/GameController';
import type { TableSnapshot } from './engine/types';
import { buildDoraSet, tileToLabel } from './engine/tileUtils';
import {
  loadSettings,
  loadStats,
  recordGameResult,
  saveSettings,
  type GameSettings,
  type GameStats,
} from './utils/storage';
import { TopBar } from './components/TopBar';
import { PlayerRow } from './components/PlayerRow';
import { ActionBar } from './components/ActionBar';
import { TenpaiHint } from './components/TenpaiHint';
import { RoundModal } from './components/RoundModal';
import { SettingsModal } from './components/SettingsModal';

interface SelectedTileState {
  index: number;
  code: string;
  isDrawnSlot: boolean;
}

export function App() {
  const [settings, setSettings] = useState<GameSettings>(() => loadSettings());
  const [stats, setStats] = useState<GameStats>(() => loadStats());
  const [settingsOpen, setSettingsOpen] = useState(false);

  const controllerRef = useRef<GameController | null>(null);
  const [snapshot, setSnapshot] = useState<TableSnapshot | null>(null);
  const [selected, setSelected] = useState<SelectedTileState | null>(null);
  const [riichiMode, setRiichiMode] = useState(false);
  const recordedGameEndRef = useRef(false);

  // 初始化引擎并启动首局
  useEffect(() => {
    const ctrl = new GameController(settings);
    controllerRef.current = ctrl;
    const unsub = ctrl.subscribe((snap) => {
      setSnapshot(snap);
    });
    ctrl.startNewGame(settings);

    return () => {
      unsub();
      ctrl.stop();
      controllerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 每当决策状态切换时重置选牌与立直模式
  useEffect(() => {
    setSelected(null);
    setRiichiMode(false);
  }, [snapshot?.pending]);

  // 终局时记录本地战绩
  useEffect(() => {
    if (snapshot?.gameEnd && !recordedGameEndRef.current) {
      recordedGameEndRef.current = true;
      const myRank = snapshot.gameEnd.rankings.find((r) => r.id === 0);
      if (myRank) {
        setStats(recordGameResult(myRank.rank - 1, myRank.score));
      }
    } else if (!snapshot?.gameEnd) {
      recordedGameEndRef.current = false;
    }
  }, [snapshot?.gameEnd]);

  const pending = snapshot?.pending ?? null;
  const isInteractiveTurn = pending?.kind === 'turn';

  const canDiscardSet = useMemo(() => {
    const set = new Set<string>();
    if (!pending) return set;
    for (const t of pending.canDiscardTiles) {
      set.add(t);
      set.add(t.slice(0, 2));
    }
    return set;
  }, [pending]);

  const canRiichiSet = useMemo(() => {
    const set = new Set<string>();
    if (!pending) return set;
    for (const t of pending.canRiichiTiles) {
      set.add(t);
      set.add(t.slice(0, 2));
    }
    return set;
  }, [pending]);

  const handleTileTap = (tileCode: string, slotIndex: number, isDrawnSlot: boolean) => {
    if (!isInteractiveTurn || !controllerRef.current) return;

    // 已选中同一张牌 -> 二次点击确认打出
    if (selected && selected.index === slotIndex && selected.code === tileCode) {
      controllerRef.current.discard(tileCode, isDrawnSlot, riichiMode);
      setSelected(null);
      setRiichiMode(false);
      return;
    }

    // 首次点击 -> 选中上浮
    setSelected({ index: slotIndex, code: tileCode, isDrawnSlot });
  };

  const handleSettingsChange = (next: GameSettings, restartRequired?: boolean) => {
    setSettings(next);
    saveSettings(next);
    controllerRef.current?.updateSettings(next);
    if (restartRequired) {
      // 仅更新配置，玩家可随时点重开生效
    }
  };

  const handleRestart = () => {
    setSelected(null);
    setRiichiMode(false);
    controllerRef.current?.startNewGame(settings);
  };

  const doraSet = useMemo(
    () => buildDoraSet(snapshot?.baopai ?? []),
    [snapshot?.baopai],
  );

  // 计算当前需要展示的听牌提示
  const activeTenpaiWaits = useMemo(() => {
    if (!settings.showTenpaiHint || !pending) return [];
    if (pending.kind === 'turn' && selected) {
      return pending.discardTenpaiMap[selected.code] ?? [];
    }
    return [];
  }, [settings.showTenpaiHint, pending, selected]);

  if (!snapshot) {
    return (
      <div className="h-[100dvh] w-full flex items-center justify-center bg-[#0f291f] text-emerald-200 text-sm">
        正在洗牌发牌...
      </div>
    );
  }

  return (
    <div className="h-[100dvh] w-full max-w-[540px] mx-auto flex flex-col bg-[#0f291f] shadow-2xl overflow-hidden relative">
      {/* 顶部紧凑状态栏 */}
      <TopBar
        zhuangfeng={snapshot.zhuangfeng}
        jushu={snapshot.jushu}
        changbang={snapshot.changbang}
        lizhibang={snapshot.lizhibang}
        remainingTiles={snapshot.remainingTiles}
        baopai={snapshot.baopai}
        onOpenSettings={() => setSettingsOpen(true)}
        onRestart={handleRestart}
      />

      {/* 竖屏均分 4 行：上家 → 对家 → 下家 → 自家（出牌顺序自下而上） */}
      <main className="flex-1 min-h-0 grid grid-rows-4 safe-bottom">
        {snapshot.players.map((p) => (
          <PlayerRow
            key={p.id}
            player={p}
            doraSet={doraSet}
            selectedIndex={p.isHuman ? selected?.index ?? null : null}
            canDiscardSet={p.isHuman ? canDiscardSet : undefined}
            canRiichiSet={p.isHuman ? canRiichiSet : undefined}
            riichiMode={p.isHuman ? riichiMode : false}
            isInteractiveTurn={p.isHuman ? isInteractiveTurn : false}
            humanXiangting={p.isHuman ? snapshot.humanXiangting : undefined}
            showShanten={settings.showShanten}
            isFuriten={p.isHuman ? Boolean(pending?.isFuriten) : false}
            onTileTap={p.isHuman ? handleTileTap : undefined}
            onClearSelection={p.isHuman ? () => setSelected(null) : undefined}
          />
        ))}
      </main>

      {/* 听牌提示条（选中某张可听牌的手牌时浮现） */}
      {activeTenpaiWaits.length > 0 && (
        <TenpaiHint
          waits={activeTenpaiWaits}
          discardLabel={selected ? tileToLabel(selected.code) : undefined}
          offsetUp={
            riichiMode ||
            Boolean(
              pending &&
                (pending.canWin ||
                  pending.canRiichiTiles.length > 0 ||
                  pending.gangOptions.length > 0 ||
                  pending.canKyushu),
            )
          }
        />
      )}

      {/* 吃/碰/杠/立直/和/过 浮动操作栏 */}
      <ActionBar
        pending={pending}
        riichiMode={riichiMode}
        onToggleRiichiMode={() => {
          setRiichiMode((prev) => !prev);
          setSelected(null);
        }}
        onWin={() => controllerRef.current?.win()}
        onKyushu={() => controllerRef.current?.kyushu()}
        onFulou={(m) => controllerRef.current?.fulou(m)}
        onGang={(m) => controllerRef.current?.gang(m)}
        onPass={() => controllerRef.current?.pass()}
      />

      {/* 和牌 / 流局 / 终局 结算弹窗 */}
      <RoundModal
        roundEnd={snapshot.roundEnd}
        gameEnd={snapshot.gameEnd}
        onContinue={() => controllerRef.current?.continueNextRound()}
        onNewGame={handleRestart}
      />

      {/* 设置与战绩弹窗 */}
      <SettingsModal
        open={settingsOpen}
        settings={settings}
        stats={stats}
        onChange={handleSettingsChange}
        onClose={() => setSettingsOpen(false)}
      />
    </div>
  );
}

export default App;
