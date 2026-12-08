/**
 * 将 @kobalab/majiang-core 输出的日文役名转换为中文（保留易懂术语）
 */
const YAKU_MAP: Record<string, string> = {
  '場風 東': '场风 东',
  '場風 南': '场风 南',
  '場風 西': '场风 西',
  '場風 北': '场风 北',
  '自風 東': '自风 东',
  '自風 南': '自风 南',
  '自風 西': '自风 西',
  '自風 北': '自风 北',
  '翻牌 白': '役牌 白',
  '翻牌 發': '役牌 发',
  '翻牌 中': '役牌 中',
  '門前清自摸和': '门前清自摸和',
  '立直': '立直',
  '一発': '一发',
  '槍槓': '抢杠',
  '嶺上開花': '岭上开花',
  '海底摸月': '海底摸月',
  '河底撈魚': '河底捞鱼',
  '平和': '平和',
  '断幺九': '断幺九',
  '一盃口': '一杯口',
  'ダブル立直': '两立直',
  '七対子': '七对子',
  '混全帯幺九': '混全带幺九',
  '一気通貫': '一气通贯',
  '三色同順': '三色同顺',
  '三色同刻': '三色同刻',
  '三槓子': '三杠子',
  '対々和': '对对和',
  '三暗刻': '三暗刻',
  '小三元': '小三元',
  '混老頭': '混老头',
  '二盃口': '两杯口',
  '純全帯幺九': '纯全带幺九',
  '混一色': '混一色',
  '清一色': '清一色',
  '流し満貫': '流局满贯',
  '天和': '天和',
  '地和': '地和',
  '国士無双': '国士无双',
  '国士無双十三面': '国士无双十三面',
  '四暗刻': '四暗刻',
  '四暗刻単騎': '四暗刻单骑',
  '大三元': '大三元',
  '字一色': '字一色',
  '小四喜': '小四喜',
  '大四喜': '大四喜',
  '緑一色': '绿一色',
  '清老頭': '清老头',
  '四槓子': '四杠子',
  '九蓮宝燈': '九莲宝灯',
  '純正九蓮宝燈': '纯正九莲宝灯',
  'ドラ': '宝牌',
  '赤ドラ': '赤宝牌',
  '裏ドラ': '里宝牌',
};

export function formatYakuName(jpName: string): string {
  return YAKU_MAP[jpName] ?? jpName;
}

export const WIND_LABELS = ['東', '南', '西', '北'] as const;

export function formatPingjuReason(reason: string): string {
  const map: Record<string, string> = {
    '荒牌平局': '荒牌流局',
    '九種九牌': '九种九牌流局',
    '四風連打': '四风连打流局',
    '四家立直': '四家立直流局',
    '四開槓': '四杠散了流局',
    '三家和': '三家和流局',
    '流し満貫': '流局满贯',
  };
  return map[reason] ?? reason;
}

export function getScoreTierLabel(fanshu: number, fu: number, damanguan?: number): string {
  if (damanguan && damanguan > 0) {
    return damanguan > 1 ? `${damanguan}倍役满` : '役满';
  }
  if (fanshu >= 13) return '累计役满';
  if (fanshu >= 11) return '三倍满';
  if (fanshu >= 8) return '倍满';
  if (fanshu >= 6) return '跳满';
  if (fanshu >= 5 || (fanshu === 4 && fu >= 40) || (fanshu === 3 && fu >= 70)) {
    return '满贯';
  }
  return '';
}
