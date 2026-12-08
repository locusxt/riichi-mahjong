export interface GameSettings {
  /** 'tonpu' = 东风战, 'hanchan' = 半庄战 */
  mode: 'tonpu' | 'hanchan';
  /** 是否开启赤宝牌 (红5) */
  akaDora: boolean;
  /** AI 思考延迟(ms): 180 = 快, 420 = 标准, 750 = 慢 */
  aiDelayMs: number;
  /** 是否显示听牌与剩余枚数提示 */
  showTenpaiHint: boolean;
  /** 是否显示当前向听数（默认关闭） */
  showShanten: boolean;
  /** 立直后是否自动摸切 (遇到自摸/暗杠仍会暂停) */
  autoRiichiDiscard: boolean;
}

export interface GameStats {
  gamesPlayed: number;
  ranks: [number, number, number, number];
  bestScore: number;
}

const SETTINGS_KEY = 'riichi_portrait_settings_v1';
const STATS_KEY = 'riichi_portrait_stats_v1';

export const DEFAULT_SETTINGS: GameSettings = {
  mode: 'tonpu',
  akaDora: true,
  aiDelayMs: 400,
  showTenpaiHint: true,
  showShanten: false,
  autoRiichiDiscard: false,
};

export const DEFAULT_STATS: GameStats = {
  gamesPlayed: 0,
  ranks: [0, 0, 0, 0],
  bestScore: 25000,
};

export function loadSettings(): GameSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(settings: GameSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // ignore quota errors
  }
}

export function loadStats(): GameStats {
  try {
    const raw = localStorage.getItem(STATS_KEY);
    if (!raw) return { ...DEFAULT_STATS, ranks: [0, 0, 0, 0] };
    const parsed = JSON.parse(raw);
    return {
      gamesPlayed: Number(parsed.gamesPlayed) || 0,
      ranks: Array.isArray(parsed.ranks) && parsed.ranks.length === 4
        ? (parsed.ranks as [number, number, number, number])
        : [0, 0, 0, 0],
      bestScore: Number(parsed.bestScore) || 25000,
    };
  } catch {
    return { ...DEFAULT_STATS, ranks: [0, 0, 0, 0] };
  }
}

export function recordGameResult(rankIndex: number, finalScore: number): GameStats {
  const stats = loadStats();
  stats.gamesPlayed += 1;
  if (rankIndex >= 0 && rankIndex < 4) {
    stats.ranks[rankIndex] += 1;
  }
  if (finalScore > stats.bestScore) {
    stats.bestScore = finalScore;
  }
  try {
    localStorage.setItem(STATS_KEY, JSON.stringify(stats));
  } catch {
    // ignore
  }
  return stats;
}
