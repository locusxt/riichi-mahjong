export interface DiscardTile {
  /** 标准牌编码如 'm1', 'p0'(赤5筒), 'z7' */
  tile: string;
  /** 是否摸切 */
  isTsumogiri: boolean;
  /** 是否立直宣言牌 */
  isRiichi: boolean;
  /** 是否已被他家鸣走 */
  isClaimed: boolean;
  /** 是否是场上最新打出的一张牌 */
  isLatest: boolean;
}

export interface MeldTile {
  tile: string;
  /** 横置（吃/碰/明杠中来自他家的那张） */
  rotated: boolean;
  /** 暗杠中的牌背 */
  faceDown: boolean;
  /** 加杠中叠在横置牌上方的牌 */
  addedTile?: string;
}

export interface MeldView {
  raw: string;
  tiles: MeldTile[];
}

export interface PlayerView {
  /** 玩家固定 ID: 0=自家, 1=下家, 2=对家, 3=上家 */
  id: number;
  name: string;
  /** 当前局门风: 0=東, 1=南, 2=西, 3=北 */
  menfeng: number;
  score: number;
  isHuman: boolean;
  isDealer: boolean;
  isTurn: boolean;
  isRiichi: boolean;
  /** 手牌立牌（不含刚摸的牌；对手为 '_' 牌背数组，结算时可明牌） */
  handTiles: string[];
  /** 刚摸到还未打出的牌（位于手牌右侧带空隙） */
  drawnTile: string | null;
  /** 副露列表 */
  melds: MeldView[];
  /** 牌河（仅展示未被鸣走的舍牌） */
  discards: DiscardTile[];
  /** 当前动作气泡提示（如 ポン / チー / リーチ） */
  callBadge: CallBadge | null;
}

export interface CallBadge {
  text: string;
  tone: 'amber' | 'sky' | 'rose' | 'emerald';
  seq: number;
}

export interface TenpaiWait {
  tile: string;
  remaining: number;
  isFuriten: boolean;
}

export interface PendingDecision {
  kind: 'turn' | 'reaction' | 'round_end' | 'game_end';
  /** 允许打出的牌（如 ['m1','p0',...]） */
  canDiscardTiles: string[];
  /** 允许立直宣言时打出的牌 */
  canRiichiTiles: string[];
  /** 可自摸 / 荣和 */
  canWin: 'tsumo' | 'ron' | null;
  /** 可九种九牌流局 */
  canKyushu: boolean;
  /** 可吃的面子列表（如 ['m123-', 'm345-']） */
  chiOptions: string[];
  /** 可碰的面子列表 */
  pengOptions: string[];
  /** 可杠的面子列表（暗杠/加杠/明杠） */
  gangOptions: string[];
  /** 反应阶段被触发的那张牌 */
  triggerTile?: string;
  /** 当前是否振听 */
  isFuriten: boolean;
  /** 打出某张牌后的听牌信息映射：tileCode -> waits */
  discardTenpaiMap: Record<string, TenpaiWait[]>;
  /** 当前已听牌时的听牌列表 */
  currentTenpaiWaits: TenpaiWait[];
}

export interface YakuEntry {
  name: string;
  fanshu: number | string;
}

export interface HuleResultView {
  winnerId: number;
  winnerName: string;
  winnerMenfeng: number;
  loserId: number | null; // null 表示自摸
  loserName: string | null;
  handTiles: string[];
  winTile: string | null;
  melds: MeldView[];
  baopai: string[];
  fubaopai: string[];
  yaku: YakuEntry[];
  fanshu: number;
  fu: number;
  damanguan: number;
  defen: number;
  /** 按 playerId (0..3) 索引的本局点数变化 */
  scoreDeltas: number[];
  /** 按 playerId (0..3) 索引的结算后点数 */
  scoresAfter: number[];
}

export interface PingjuResultView {
  reason: string;
  /** 按 playerId (0..3) 索引 */
  tenpaiPlayers: {
    id: number;
    name: string;
    menfeng: number;
    handTiles: string[];
    melds: MeldView[];
  }[];
  scoreDeltas: number[];
  scoresAfter: number[];
}

export interface RoundEndView {
  type: 'hule' | 'pingju';
  hules?: HuleResultView[];
  pingju?: PingjuResultView;
}

export interface GameEndView {
  rankings: {
    rank: number;
    id: number;
    name: string;
    score: number;
    point: string;
  }[];
}

export interface TableSnapshot {
  /** 场风: 0=東, 1=南, 2=西, 3=北 */
  zhuangfeng: number;
  /** 局数: 0..3 (對應 1..4 局) */
  jushu: number;
  changbang: number;
  lizhibang: number;
  remainingTiles: number;
  baopai: string[];
  /** 按固定展示顺序（下家1 -> 对家2 -> 上家3 -> 自家0）排列的 4 位玩家 */
  players: PlayerView[];
  pending: PendingDecision | null;
  roundEnd: RoundEndView | null;
  gameEnd: GameEndView | null;
  /** 自家当前向听数（-1=和牌, 0=听牌, 1+=向听） */
  humanXiangting: number;
  isRunning: boolean;
}
