import Majiang from '@kobalab/majiang-core';
import type { PendingDecision, TenpaiWait } from './types';
import { computeTenpaiWaits, normalizeTile } from './tileUtils';

export interface HumanDecisionHandlers {
  onDecisionChange: (decision: PendingDecision | null) => void;
  onHule: (hule: any) => void;
  onPingju: (pingju: any) => void;
  onJieju: (paipu: any) => void;
  onBoardUpdate: (event?: any) => void;
}

export class HumanPlayer extends Majiang.Player {
  private handlers: HumanDecisionHandlers;
  private pendingCallback: ((reply?: any) => void) | null = null;
  private pendingDecision: PendingDecision | null = null;
  private autoRiichiDiscard = false;
  private autoDiscardTimer: ReturnType<typeof setTimeout> | null = null;

  constructor(handlers: HumanDecisionHandlers) {
    super();
    this.handlers = handlers;
  }

  public setAutoRiichiDiscard(enabled: boolean): void {
    this.autoRiichiDiscard = enabled;
  }

  public destroy(): void {
    if (this.autoDiscardTimer) {
      clearTimeout(this.autoDiscardTimer);
      this.autoDiscardTimer = null;
    }
    this.pendingCallback = null;
    this.pendingDecision = null;
  }

  public getPendingDecision(): PendingDecision | null {
    return this.pendingDecision;
  }

  private setPending(decision: PendingDecision | null): void {
    this.pendingDecision = decision;
    this.handlers.onDecisionChange(decision);
  }

  private resolveCallback(reply?: any): void {
    const cb = this.pendingCallback;
    this.pendingCallback = null;
    this.setPending(null);
    if (cb) cb(reply);
  }

  // --- 外部 UI 调用的方法 ---

  public submitDiscard(tileCode: string, isDrawnSlot: boolean, declareRiichi = false): void {
    if (!this.pendingCallback || !this.pendingDecision) return;
    if (this.pendingDecision.kind !== 'turn') return;

    const allowed = this.pendingDecision.canDiscardTiles;
    const tsumogiriCode = `${tileCode}_`;
    let finalCode = isDrawnSlot && allowed.includes(tsumogiriCode)
      ? tsumogiriCode
      : allowed.includes(tileCode)
        ? tileCode
        : allowed.includes(tsumogiriCode)
          ? tsumogiriCode
          : tileCode;

    if (declareRiichi) {
      finalCode = `${finalCode}*`;
    }
    this.resolveCallback({ dapai: finalCode });
  }

  public submitWin(): void {
    if (!this.pendingCallback || !this.pendingDecision?.canWin) return;
    this.resolveCallback({ hule: '-' });
  }

  public submitKyushu(): void {
    if (!this.pendingCallback || !this.pendingDecision?.canKyushu) return;
    this.resolveCallback({ daopai: '-' });
  }

  public submitFulou(mianzi: string): void {
    if (!this.pendingCallback || !this.pendingDecision) return;
    if (this.pendingDecision.kind === 'reaction') {
      this.resolveCallback({ fulou: mianzi });
    }
  }

  public submitGang(mianzi: string): void {
    if (!this.pendingCallback || !this.pendingDecision) return;
    if (this.pendingDecision.kind === 'turn') {
      this.resolveCallback({ gang: mianzi });
    } else if (this.pendingDecision.kind === 'reaction') {
      this.resolveCallback({ fulou: mianzi });
    }
  }

  public submitPass(): void {
    if (!this.pendingCallback) return;
    this.resolveCallback();
  }

  public submitContinueRound(): void {
    if (!this.pendingCallback) return;
    this.resolveCallback();
  }

  // --- 覆写 Majiang.Player 生命周期钩子 ---

  override qipai(qipai: any): void {
    super.qipai(qipai);
    this.handlers.onBoardUpdate({ qipai });
  }

  override zimo(zimo: any, gangzimo?: boolean): void {
    super.zimo(zimo, gangzimo);
    this.handlers.onBoardUpdate(gangzimo ? { gangzimo: zimo } : { zimo });
  }

  override dapai(dapai: any): void {
    super.dapai(dapai);
    this.handlers.onBoardUpdate({ dapai });
  }

  override fulou(fulou: any): void {
    super.fulou(fulou);
    this.handlers.onBoardUpdate({ fulou });
  }

  override gang(gang: any): void {
    super.gang(gang);
    this.handlers.onBoardUpdate({ gang });
  }

  override kaigang(kaigang: any): void {
    super.kaigang(kaigang);
    this.handlers.onBoardUpdate({ kaigang });
  }

  override hule(hule: any): void {
    super.hule(hule);
    this.handlers.onHule(hule);
  }

  override pingju(pingju: any): void {
    super.pingju(pingju);
    this.handlers.onPingju(pingju);
  }

  override jieju(paipu: any): void {
    super.jieju(paipu);
    this.handlers.onJieju(paipu);
  }

  // --- 覆写 Majiang.Player 决策回调 ---

  override action_kaiju(): void {
    this._callback?.();
  }

  override action_qipai(): void {
    this._callback?.();
  }

  override action_zimo(zimo: any, gangzimo?: boolean): void {
    if (zimo.l !== this._menfeng) {
      this._callback?.();
      return;
    }

    const canWin = this.allow_hule(this.shoupai, null, Boolean(gangzimo)) ? 'tsumo' : null;
    const canKyushu = this.allow_pingju(this.shoupai);
    const gangOptions = this.get_gang_mianzi(this.shoupai) || [];
    const canDiscardTiles = this.get_dapai(this.shoupai) || [];
    const rawLizhi = this.allow_lizhi(this.shoupai);
    const canRiichiTiles = Array.isArray(rawLizhi) ? rawLizhi : [];

    // 若已立直、开启了自动摸切且无自摸/暗杠机会，则短暂延迟后自动摸切
    if (
      this.autoRiichiDiscard &&
      this.shoupai.lizhi &&
      !canWin &&
      gangOptions.length === 0 &&
      canDiscardTiles.length === 1
    ) {
      const cb = this._callback;
      const autoTile = canDiscardTiles[0];
      this.autoDiscardTimer = setTimeout(() => {
        this.autoDiscardTimer = null;
        cb?.({ dapai: autoTile });
      }, 240);
      return;
    }

    const discardTenpaiMap = this.buildDiscardTenpaiMap(canDiscardTiles);
    this.pendingCallback = this._callback ?? null;
    this.setPending({
      kind: 'turn',
      canDiscardTiles,
      canRiichiTiles,
      canWin,
      canKyushu,
      chiOptions: [],
      pengOptions: [],
      gangOptions,
      isFuriten: !this._neng_rong,
      discardTenpaiMap,
      currentTenpaiWaits: [],
    });
  }

  override action_dapai(dapai: any): void {
    if (dapai.l === this._menfeng) {
      this._callback?.();
      return;
    }

    const d = ['', '+', '=', '-'][(4 + dapai.l - this._menfeng) % 4];
    const p = dapai.p.slice(0, 2) + d;

    const canWin = this.allow_hule(this.shoupai, p) ? 'ron' : null;
    const chiOptions = this.get_chi_mianzi(this.shoupai, p) || [];
    const pengOptions = this.get_peng_mianzi(this.shoupai, p) || [];
    const gangOptions = this.get_gang_mianzi(this.shoupai, p) || [];

    if (!canWin && chiOptions.length === 0 && pengOptions.length === 0 && gangOptions.length === 0) {
      this._callback?.();
      return;
    }

    const currentTenpaiWaits = computeTenpaiWaits(this.shoupai, this._model, this._menfeng);
    this.pendingCallback = this._callback ?? null;
    this.setPending({
      kind: 'reaction',
      canDiscardTiles: [],
      canRiichiTiles: [],
      canWin,
      canKyushu: false,
      chiOptions,
      pengOptions,
      gangOptions,
      triggerTile: dapai.p.slice(0, 2),
      isFuriten: !this._neng_rong,
      discardTenpaiMap: {},
      currentTenpaiWaits,
    });
  }

  override action_fulou(fulou: any): void {
    if (fulou.l !== this._menfeng) {
      this._callback?.();
      return;
    }
    // 明杠后不打牌，等待岭上摸牌
    if (/^[mpsz]\d{4}/.test(fulou.m)) {
      this._callback?.();
      return;
    }

    const canDiscardTiles = this.get_dapai(this.shoupai) || [];
    const discardTenpaiMap = this.buildDiscardTenpaiMap(canDiscardTiles);

    this.pendingCallback = this._callback ?? null;
    this.setPending({
      kind: 'turn',
      canDiscardTiles,
      canRiichiTiles: [],
      canWin: null,
      canKyushu: false,
      chiOptions: [],
      pengOptions: [],
      gangOptions: [],
      isFuriten: !this._neng_rong,
      discardTenpaiMap,
      currentTenpaiWaits: [],
    });
  }

  override action_gang(gang: any): void {
    if (gang.l === this._menfeng) {
      this._callback?.();
      return;
    }

    // 暗杠不可抢杠（国士十三面特例暂由 majiang-core 统一判定）
    if (/^[mpsz]\d{4}$/.test(gang.m)) {
      this._callback?.();
      return;
    }

    const d = ['', '+', '=', '-'][(4 + gang.l - this._menfeng) % 4];
    const p = gang.m[0] + gang.m.slice(-1) + d;
    const canWin = this.allow_hule(this.shoupai, p, true) ? 'ron' : null;

    if (!canWin) {
      this._callback?.();
      return;
    }

    this.pendingCallback = this._callback ?? null;
    this.setPending({
      kind: 'reaction',
      canDiscardTiles: [],
      canRiichiTiles: [],
      canWin,
      canKyushu: false,
      chiOptions: [],
      pengOptions: [],
      gangOptions: [],
      triggerTile: gang.m[0] + gang.m.slice(-1),
      isFuriten: !this._neng_rong,
      discardTenpaiMap: {},
      currentTenpaiWaits: computeTenpaiWaits(this.shoupai, this._model, this._menfeng),
    });
  }

  override action_hule(): void {
    this.pendingCallback = this._callback ?? null;
    this.setPending({
      kind: 'round_end',
      canDiscardTiles: [],
      canRiichiTiles: [],
      canWin: null,
      canKyushu: false,
      chiOptions: [],
      pengOptions: [],
      gangOptions: [],
      isFuriten: false,
      discardTenpaiMap: {},
      currentTenpaiWaits: [],
    });
  }

  override action_pingju(): void {
    this.pendingCallback = this._callback ?? null;
    this.setPending({
      kind: 'round_end',
      canDiscardTiles: [],
      canRiichiTiles: [],
      canWin: null,
      canKyushu: false,
      chiOptions: [],
      pengOptions: [],
      gangOptions: [],
      isFuriten: false,
      discardTenpaiMap: {},
      currentTenpaiWaits: [],
    });
  }

  override action_jieju(): void {
    this._callback?.();
  }

  // --- 计算切牌后的听牌信息 ---

  private buildDiscardTenpaiMap(canDiscardTiles: string[]): Record<string, TenpaiWait[]> {
    const map: Record<string, TenpaiWait[]> = {};
    const seen = new Set<string>();

    for (const raw of canDiscardTiles) {
      const code = raw.slice(0, 2);
      const norm = normalizeTile(code);
      if (seen.has(norm)) {
        if (map[norm]) map[code] = map[norm];
        continue;
      }
      seen.add(norm);

      try {
        const cloned = this.shoupai.clone();
        cloned.dapai(code, false);
        const waits = computeTenpaiWaits(cloned, this._model, this._menfeng, code);
        if (waits.length > 0) {
          map[code] = waits;
          map[norm] = waits;
        }
      } catch {
        // ignore invalid clone discard
      }
    }

    return map;
  }
}
