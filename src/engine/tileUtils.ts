import Majiang from '@kobalab/majiang-core';
import type { Board, Shoupai } from '@kobalab/majiang-core';
import type { DiscardTile, MeldTile, MeldView, TenpaiWait } from './types';

const SUITS = ['m', 'p', 's', 'z'] as const;

/** 将牌编码标准化用于同类比较（赤5 'm0' -> 'm5'） */
export function normalizeTile(p: string): string {
  if (!p || p === '_') return '_';
  const s = p[0];
  const n = p[1] === '0' ? '5' : p[1];
  return `${s}${n}`;
}

/** 展开 Shoupai 的暗手立牌（不含刚摸的 _zimo） */
export function extractHandTiles(shoupai: Shoupai): {
  handTiles: string[];
  drawnTile: string | null;
} {
  const bing = shoupai._bingpai;
  const tiles: string[] = [];

  // 如果存在牌背（对手手牌）
  if (bing._ > 0) {
    let hiddenCount = bing._;
    const zimo = shoupai._zimo;
    let drawnTile: string | null = null;
    if (zimo) {
      drawnTile = zimo.slice(0, 2);
      if (zimo === '_') {
        hiddenCount = Math.max(0, hiddenCount - 1);
      }
    }
    for (let i = 0; i < hiddenCount; i++) {
      tiles.push('_');
    }
    return { handTiles: tiles, drawnTile };
  }

  // 明牌手牌（自家或流局/和牌摊牌）
  const zimoRaw = shoupai._zimo;
  // _zimo 可能是单张牌如 'm5' 或 'm0'，也可能是鸣牌后为 null
  const drawnTile = zimoRaw && zimoRaw.length >= 2 ? zimoRaw.slice(0, 2) : null;
  let skippedDrawn = false;

  for (const s of SUITS) {
    const arr = bing[s];
    const maxN = s === 'z' ? 7 : 9;
    let redFiveLeft = s === 'z' ? 0 : arr[0];

    for (let n = 1; n <= maxN; n++) {
      const total = arr[n];
      if (total <= 0) continue;

      for (let i = 0; i < total; i++) {
        let code = `${s}${n}`;
        if (n === 5 && redFiveLeft > 0) {
          code = `${s}0`;
          redFiveLeft--;
        }
        if (drawnTile && !skippedDrawn && code === drawnTile) {
          skippedDrawn = true;
          continue;
        }
        tiles.push(code);
      }
    }
  }

  return { handTiles: tiles, drawnTile };
}

/** 解析 majiang-core 副露字符串，例如 'm123-', 'p550+', 'z1111', 's222=2' */
export function parseMeld(raw: string): MeldView {
  const suit = raw[0];
  const body = raw.slice(1);
  const tiles: MeldTile[] = [];

  // 暗杠：例如 z1111 或 m5550（无方向符号）
  if (!/[+\-=]/.test(body) && body.length === 4) {
    const digits = body.split('');
    return {
      raw,
      tiles: [
        { tile: `${suit}${digits[0]}`, rotated: false, faceDown: true },
        { tile: `${suit}${digits[1]}`, rotated: false, faceDown: false },
        { tile: `${suit}${digits[2]}`, rotated: false, faceDown: false },
        { tile: `${suit}${digits[3]}`, rotated: false, faceDown: true },
      ],
    };
  }

  // 解析带方向符号的吃/碰/明杠/加杠
  // 格式如: '123-', '550+', '222=2'(加杠), '3333-'
  const dirMatch = body.match(/([+\-=])/);
  const dir = dirMatch ? dirMatch[1] : '-';
  const dirIndex = dirMatch ? body.indexOf(dir) : -1;

  // 加杠：方向符号后面紧跟一张牌（例如 222=2 或 550+5）
  const isKakan = dirIndex !== -1 && dirIndex === body.length - 2;
  const addedDigit = isKakan ? body[body.length - 1] : undefined;
  const baseBody = isKakan ? body.slice(0, -1) : body;

  // 找被鸣的那张牌：在 majiang-core 中，符号前面的那个数字就是从他家鸣来的牌
  // 对于吃 '123-'：总是第一张或符号前那张？注意 majiang-core 吃把鸣来的牌放在首位或用下划线标记
  // 实际上 majiang-core 的吃格式是 'm1-23' 或 'm2-13'（被吃的数字紧跟 '-'）！
  const rawChars = baseBody.split('');
  const parsed: { digit: string; isCalled: boolean }[] = [];

  for (let i = 0; i < rawChars.length; i++) {
    const ch = rawChars[i];
    if (ch === '+' || ch === '=' || ch === '-') {
      if (parsed.length > 0) {
        parsed[parsed.length - 1].isCalled = true;
      }
    } else {
      parsed.push({ digit: ch, isCalled: false });
    }
  }

  // 视觉摆放位置：上家(-)放最左，对家(=)放中间，下家(+)放最右
  const calledIdx = parsed.findIndex((x) => x.isCalled);
  const ordered = [...parsed];
  if (calledIdx !== -1) {
    const [calledItem] = ordered.splice(calledIdx, 1);
    if (dir === '-') {
      ordered.unshift(calledItem);
    } else if (dir === '+') {
      ordered.push(calledItem);
    } else {
      const mid = Math.floor(ordered.length / 2);
      ordered.splice(mid, 0, calledItem);
    }
  }

  for (const item of ordered) {
    tiles.push({
      tile: `${suit}${item.digit}`,
      rotated: item.isCalled,
      faceDown: false,
      addedTile: item.isCalled && addedDigit ? `${suit}${addedDigit}` : undefined,
    });
  }

  return { raw, tiles };
}

/** 解析牌河字符串数组 */
export function parseDiscards(paiList: string[], isLatestOwner: boolean): DiscardTile[] {
  const result: DiscardTile[] = [];
  for (let i = 0; i < paiList.length; i++) {
    const raw = paiList[i];
    const isClaimed = /[+\-=]$/.test(raw);
    const clean = raw.replace(/[+\-=]$/, '');
    const isRiichi = clean.includes('*');
    const isTsumogiri = clean.includes('_');
    const tile = clean.slice(0, 2);

    result.push({
      tile,
      isTsumogiri,
      isRiichi,
      isClaimed,
      isLatest: false,
    });
  }

  // 标记最新打出的未被鸣走的牌
  if (isLatestOwner) {
    for (let i = result.length - 1; i >= 0; i--) {
      if (!result[i].isClaimed) {
        result[i].isLatest = true;
        break;
      }
    }
  }

  return result;
}

/** 统计场上所有可见牌张数（用于计算听牌剩余枚数） */
export function countVisibleTiles(board: Board, humanMenfeng: number): Record<string, number> {
  const counts: Record<string, number> = {};
  const add = (p: string) => {
    const norm = normalizeTile(p);
    if (norm === '_') return;
    counts[norm] = (counts[norm] ?? 0) + 1;
  };

  // 1. 宝牌指示牌
  if (board.shan?.baopai) {
    for (const p of board.shan.baopai) add(p);
  }

  // 2. 四家牌河（未鸣走的，鸣走的会在对应玩家副露里算，避免重复计数）
  for (let l = 0; l < 4; l++) {
    const he = board.he[l];
    if (!he) continue;
    for (const raw of he._pai) {
      if (/[+\-=]$/.test(raw)) continue;
      add(raw.slice(0, 2));
    }
  }

  // 3. 四家副露
  for (let l = 0; l < 4; l++) {
    const sp = board.shoupai[l];
    if (!sp) continue;
    for (const m of sp._fulou) {
      const suit = m[0];
      const digits = m.slice(1).replace(/[^0-9]/g, '');
      for (const d of digits) {
        add(`${suit}${d}`);
      }
    }
  }

  // 4. 自家手牌
  const mySp = board.shoupai[humanMenfeng];
  if (mySp) {
    const { handTiles, drawnTile } = extractHandTiles(mySp);
    for (const p of handTiles) add(p);
    if (drawnTile) add(drawnTile);
  }

  return counts;
}

/** 计算某个 13 张手牌的听牌与剩余枚数 */
export function computeTenpaiWaits(
  shoupai13: Shoupai,
  board: Board,
  humanMenfeng: number,
  extraExcludedTile?: string,
): TenpaiWait[] {
  if (Majiang.Util.xiangting(shoupai13) !== 0) return [];
  const waits = Majiang.Util.tingpai(shoupai13);
  if (!waits || waits.length === 0) return [];

  const visible = countVisibleTiles(board, humanMenfeng);
  // 注意：shoupai13 是假设打出 extraExcludedTile 后的手牌，
  // visible 中包含了原 14 张手牌，所以如果打出的牌与待牌无关则不影响；
  // 实际上该牌打出后仍在牌河里可见，所以 visible 计数不变！
  void extraExcludedTile;

  const myHe = board.he[humanMenfeng];
  return waits.map((w) => {
    const norm = normalizeTile(w);
    const used = visible[norm] ?? 0;
    const remaining = Math.max(0, 4 - used);
    const isFuriten = Boolean(myHe && myHe.find(norm));
    return {
      tile: norm,
      remaining,
      isFuriten,
    };
  });
}

/** 根据宝牌指示牌计算对应的宝牌（标准化编码，如 m9 -> m1, z4 -> z1, z7 -> z5） */
export function getDoraFromIndicator(indicator: string): string | null {
  if (!indicator || indicator === '_' || indicator.length < 2) return null;
  const s = indicator[0];
  const rawN = indicator[1] === '0' ? 5 : Number(indicator[1]);
  if (Number.isNaN(rawN)) return null;

  if (s === 'm' || s === 'p' || s === 's') {
    const next = rawN === 9 ? 1 : rawN + 1;
    return `${s}${next}`;
  }
  if (s === 'z') {
    if (rawN >= 1 && rawN <= 4) {
      return `z${rawN === 4 ? 1 : rawN + 1}`;
    }
    if (rawN >= 5 && rawN <= 7) {
      return `z${rawN === 7 ? 5 : rawN + 1}`;
    }
  }
  return null;
}

/** 根据宝牌指示牌列表生成宝牌集合 */
export function buildDoraSet(baopai: string[]): Set<string> {
  const set = new Set<string>();
  for (const ind of baopai) {
    const dora = getDoraFromIndicator(ind);
    if (dora) set.add(dora);
  }
  return set;
}

/** 判断一张牌是否为宝牌（含赤宝牌） */
export function isDoraTile(code: string, doraSet?: Set<string>): boolean {
  if (!code || code === '_') return false;
  if (code[1] === '0') return true; // 赤宝牌本身就是宝牌
  if (!doraSet || doraSet.size === 0) return false;
  return doraSet.has(normalizeTile(code));
}

/** 格式化牌编码为中文可读名（例如 m1 -> 一万, z7 -> 中） */
export function tileToLabel(p: string): string {
  if (!p || p === '_') return '牌背';
  const s = p[0];
  const n = p[1];
  const nums = ['赤五', '一', '二', '三', '四', '五', '六', '七', '八', '九'];
  if (s === 'm') return `${nums[Number(n)]}万`;
  if (s === 'p') return `${nums[Number(n)]}筒`;
  if (s === 's') return `${nums[Number(n)]}索`;
  const honors = ['', '东', '南', '西', '北', '白', '发', '中'];
  return honors[Number(n)] ?? p;
}
