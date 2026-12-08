import Majiang, { type Game as MajiangGame } from '@kobalab/majiang-core';
import AIPlayer from '@kobalab/majiang-ai';
import { HumanPlayer } from './HumanPlayer';
import {
  extractHandTiles,
  parseDiscards,
  parseMeld,
} from './tileUtils';
import type {
  CallBadge,
  GameEndView,
  HuleResultView,
  PendingDecision,
  PingjuResultView,
  PlayerView,
  RoundEndView,
  TableSnapshot,
} from './types';
import type { GameSettings } from '../utils/storage';
import { formatPingjuReason, formatYakuName } from '../utils/yakuNames';

/** 竖屏 4 行固定展示顺序（自上而下）：上家(3) -> 对家(2) -> 下家(1) -> 自家(0)，出牌顺序自下而上 */
export const DISPLAY_PLAYER_ORDER = [3, 2, 1, 0] as const;

const PLAYER_NAMES = ['自家', '下家', '对家', '上家'];

const SAY_BADGE_MAP: Record<string, { text: string; tone: CallBadge['tone'] }> = {
  chi: { text: '吃', tone: 'sky' },
  peng: { text: '碰', tone: 'sky' },
  gang: { text: '杠', tone: 'amber' },
  lizhi: { text: '立直', tone: 'amber' },
  zimo: { text: '自摸', tone: 'rose' },
  rong: { text: '荣和', tone: 'rose' },
};

export class GameController {
  private game: MajiangGame | null = null;
  private human: HumanPlayer | null = null;
  private listeners = new Set<(snapshot: TableSnapshot) => void>();
  private settings: GameSettings;

  private badges: Record<number, CallBadge | null> = { 0: null, 1: null, 2: null, 3: null };
  private badgeTimers: Record<number, ReturnType<typeof setTimeout> | null> = {
    0: null,
    1: null,
    2: null,
    3: null,
  };
  private badgeSeq = 0;

  private latestDiscardSeat: number = -1;
  private roundEnd: RoundEndView | null = null;
  private gameEnd: GameEndView | null = null;
  private isRunning = false;

  constructor(settings: GameSettings) {
    this.settings = { ...settings };
  }

  public subscribe(listener: (snapshot: TableSnapshot) => void): () => void {
    this.listeners.add(listener);
    if (this.human) {
      listener(this.buildSnapshot());
    }
    return () => {
      this.listeners.delete(listener);
    };
  }

  public updateSettings(next: GameSettings): void {
    this.settings = { ...next };
    if (this.game) {
      this.game.dwell = next.aiDelayMs;
    }
    if (this.human) {
      this.human.setAutoRiichiDiscard(next.autoRiichiDiscard);
    }
  }

  public startNewGame(settings?: GameSettings): void {
    if (settings) {
      this.settings = { ...settings };
    }
    this.stop();

    this.roundEnd = null;
    this.gameEnd = null;
    this.latestDiscardSeat = -1;
    this.clearAllBadges();

    const rule = Majiang.rule({
      '場数': this.settings.mode === 'tonpu' ? 1 : 2,
      '赤牌': this.settings.akaDora ? { m: 1, p: 1, s: 1 } : { m: 0, p: 0, s: 0 },
    });

    const human = new HumanPlayer({
      onDecisionChange: () => this.emit(),
      onBoardUpdate: (ev) => {
        if (ev?.qipai) {
          this.roundEnd = null;
          this.latestDiscardSeat = -1;
          this.clearAllBadges();
        } else if (ev?.dapai) {
          this.latestDiscardSeat = ev.dapai.l;
        } else if (ev?.fulou) {
          this.latestDiscardSeat = -1;
        }
        this.emit();
      },
      onHule: (hule) => {
        this.handleHule(hule);
        this.emit();
      },
      onPingju: (pingju) => {
        this.handlePingju(pingju);
        this.emit();
      },
      onJieju: (paipu) => {
        this.handleJieju(paipu);
        this.emit();
      },
    });
    human.setAutoRiichiDiscard(this.settings.autoRiichiDiscard);
    this.human = human;

    const players = [human, new AIPlayer(), new AIPlayer(), new AIPlayer()];
    const game = new Majiang.Game(
      players,
      (paipu: any) => {
        this.isRunning = false;
        if (!this.gameEnd && paipu) {
          this.handleJieju(paipu);
        }
        this.emit();
      },
      rule,
      '立直麻将',
    );

    game.model.player = [...PLAYER_NAMES];
    game.dwell = this.settings.aiDelayMs;
    game.view = {
      kaiju: () => this.emit(),
      say: (name: string, l: number) => {
        const board = this.human?.model;
        if (!board) return;
        const playerId = board.player_id[l];
        this.showBadge(playerId, name);
      },
    };

    this.game = game;
    this.isRunning = true;
    game.kaiju();
    game.start();
  }

  public stop(): void {
    this.isRunning = false;
    this.clearAllBadges();
    if (this.human) {
      this.human.destroy();
      this.human = null;
    }
    if (this.game) {
      this.game.stop();
      this.game = null;
    }
  }

  // --- UI 操作转发 ---

  public discard(tileCode: string, isDrawnSlot: boolean, declareRiichi = false): void {
    this.human?.submitDiscard(tileCode, isDrawnSlot, declareRiichi);
  }

  public win(): void {
    this.human?.submitWin();
  }

  public kyushu(): void {
    this.human?.submitKyushu();
  }

  public fulou(mianzi: string): void {
    this.human?.submitFulou(mianzi);
  }

  public gang(mianzi: string): void {
    this.human?.submitGang(mianzi);
  }

  public pass(): void {
    this.human?.submitPass();
  }

  public continueNextRound(): void {
    this.roundEnd = null;
    this.human?.submitContinueRound();
    this.emit();
  }

  // --- 内部事件处理 ---

  private showBadge(playerId: number, sayName: string): void {
    const mapped = SAY_BADGE_MAP[sayName];
    if (!mapped) return;

    if (this.badgeTimers[playerId]) {
      clearTimeout(this.badgeTimers[playerId]!);
    }

    this.badges[playerId] = {
      text: mapped.text,
      tone: mapped.tone,
      seq: ++this.badgeSeq,
    };
    this.emit();

    this.badgeTimers[playerId] = setTimeout(() => {
      this.badges[playerId] = null;
      this.badgeTimers[playerId] = null;
      this.emit();
    }, 1100);
  }

  private clearAllBadges(): void {
    for (const id of [0, 1, 2, 3]) {
      if (this.badgeTimers[id]) {
        clearTimeout(this.badgeTimers[id]!);
        this.badgeTimers[id] = null;
      }
      this.badges[id] = null;
    }
  }

  private handleHule(hule: any): void {
    const board = this.human?.model;
    if (!board) return;

    const winnerId = board.player_id[hule.l];
    const loserId = hule.baojia != null ? board.player_id[hule.baojia] : null;
    const sp = Majiang.Shoupai.fromString(hule.shoupai);
    const { handTiles, drawnTile } = extractHandTiles(sp);
    const melds = sp._fulou.map(parseMeld);

    const scoreDeltas = [0, 0, 0, 0];
    const scoresAfter = [0, 0, 0, 0];
    for (let l = 0; l < 4; l++) {
      const pid = board.player_id[l];
      const delta = hule.fenpei?.[l] ?? 0;
      scoreDeltas[pid] = delta;
      scoresAfter[pid] = (board.defen[pid] ?? 0) + delta;
    }

    const entry: HuleResultView = {
      winnerId,
      winnerName: PLAYER_NAMES[winnerId],
      winnerMenfeng: hule.l,
      loserId,
      loserName: loserId != null ? PLAYER_NAMES[loserId] : null,
      handTiles,
      winTile: drawnTile,
      melds,
      baopai: [...(board.shan?.baopai ?? [])],
      fubaopai: [...(hule.fubaopai ?? [])],
      yaku: (hule.hupai ?? []).map((y: any) => ({
        name: formatYakuName(y.name),
        fanshu: y.fanshu,
      })),
      fanshu: hule.fanshu ?? 0,
      fu: hule.fu ?? 0,
      damanguan: hule.damanguan ?? 0,
      defen: hule.defen ?? 0,
      scoreDeltas,
      scoresAfter,
    };

    this.roundEnd = {
      type: 'hule',
      hules: [entry],
    };
  }

  private handlePingju(pingju: any): void {
    const board = this.human?.model;
    if (!board) return;

    const scoreDeltas = [0, 0, 0, 0];
    const scoresAfter = [0, 0, 0, 0];
    const tenpaiPlayers: PingjuResultView['tenpaiPlayers'] = [];

    for (let l = 0; l < 4; l++) {
      const pid = board.player_id[l];
      const delta = pingju.fenpei?.[l] ?? 0;
      scoreDeltas[pid] = delta;
      scoresAfter[pid] = (board.defen[pid] ?? 0) + delta;

      if (pingju.shoupai?.[l]) {
        const sp = Majiang.Shoupai.fromString(pingju.shoupai[l]);
        const { handTiles, drawnTile } = extractHandTiles(sp);
        const allTiles = drawnTile ? [...handTiles, drawnTile] : handTiles;
        tenpaiPlayers.push({
          id: pid,
          name: PLAYER_NAMES[pid],
          menfeng: l,
          handTiles: allTiles,
          melds: sp._fulou.map(parseMeld),
        });
      }
    }

    this.roundEnd = {
      type: 'pingju',
      pingju: {
        reason: formatPingjuReason(pingju.name ?? '荒牌平局'),
        tenpaiPlayers,
        scoreDeltas,
        scoresAfter,
      },
    };
  }

  private handleJieju(paipu: any): void {
    const defen: number[] = paipu.defen ?? [25000, 25000, 25000, 25000];
    const rankArr: number[] = paipu.rank ?? [1, 2, 3, 4];
    const pointArr: string[] = paipu.point ?? ['0', '0', '0', '0'];

    const rankings = [0, 1, 2, 3]
      .map((id) => ({
        rank: rankArr[id] ?? 1,
        id,
        name: PLAYER_NAMES[id],
        score: defen[id] ?? 0,
        point: String(pointArr[id] ?? '0'),
      }))
      .sort((a, b) => a.rank - b.rank);

    this.roundEnd = null;
    this.gameEnd = { rankings };
  }

  private emit(): void {
    if (!this.human) return;
    const snapshot = this.buildSnapshot();
    for (const listener of this.listeners) {
      listener(snapshot);
    }
  }

  public buildSnapshot(): TableSnapshot {
    const board = this.human?.model;
    if (!board || !board.shan) {
      return {
        zhuangfeng: 0,
        jushu: 0,
        changbang: 0,
        lizhibang: 0,
        remainingTiles: 70,
        baopai: [],
        players: DISPLAY_PLAYER_ORDER.map((id) => ({
          id,
          name: PLAYER_NAMES[id],
          menfeng: id,
          score: 25000,
          isHuman: id === 0,
          isDealer: id === 0,
          isTurn: false,
          isRiichi: false,
          handTiles: [],
          drawnTile: null,
          melds: [],
          discards: [],
          callBadge: null,
        })),
        pending: null,
        roundEnd: this.roundEnd,
        gameEnd: this.gameEnd,
        humanXiangting: 8,
        isRunning: this.isRunning,
      };
    }

    const players: PlayerView[] = DISPLAY_PLAYER_ORDER.map((id) => {
      const l = board.menfeng(id);
      const sp = board.shoupai[l];
      const he = board.he[l];
      const { handTiles, drawnTile } = sp
        ? extractHandTiles(sp)
        : { handTiles: [], drawnTile: null };
      const melds = sp ? sp._fulou.map(parseMeld) : [];
      const discards = he ? parseDiscards(he._pai, l === this.latestDiscardSeat) : [];

      return {
        id,
        name: PLAYER_NAMES[id],
        menfeng: l,
        score: board.defen[id] ?? 25000,
        isHuman: id === 0,
        isDealer: l === 0,
        isTurn: board.lunban === l,
        isRiichi: Boolean(sp?._lizhi),
        handTiles,
        drawnTile,
        melds,
        discards,
        callBadge: this.badges[id],
      };
    });

    const humanMenfeng = board.menfeng(0);
    const humanSp = board.shoupai[humanMenfeng];
    const humanXiangting = humanSp ? Majiang.Util.xiangting(humanSp) : 8;

    return {
      zhuangfeng: board.zhuangfeng,
      jushu: board.jushu,
      changbang: board.changbang,
      lizhibang: board.lizhibang,
      remainingTiles: board.shan.paishu,
      baopai: [...board.shan.baopai],
      players,
      pending: this.human?.getPendingDecision() ?? null,
      roundEnd: this.roundEnd,
      gameEnd: this.gameEnd,
      humanXiangting,
      isRunning: this.isRunning,
    };
  }
}
