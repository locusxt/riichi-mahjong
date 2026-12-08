import React from 'react';

export interface TileProps {
  /** 标准牌编码: m0-m9, p0-p9, s0-s9, z1-z7, '_' 表示牌背 */
  code: string;
  /** 尺寸预设 */
  size?: 'xxs' | 'xs' | 'sm' | 'discardSelf' | 'discard' | 'md' | 'hand';
  /** 横置（立直宣言牌或副露鸣牌） */
  rotated?: boolean;
  /** 选中上浮态 */
  selected?: boolean;
  /** 暗淡态（摸切或立直不可切牌） */
  dimmed?: boolean;
  /** 场上最新打出的牌 */
  latest?: boolean;
  /** 是否为宝牌（含赤宝牌），显示流光特效 */
  isDora?: boolean;
  /** 可立直宣言牌高亮角标 */
  riichiCandidate?: boolean;
  /** 不可点击 */
  disabled?: boolean;
  onClick?: () => void;
  className?: string;
}

const KANJI_NUMS = ['五', '一', '二', '三', '四', '五', '六', '七', '八', '九'];
const HONORS: Record<string, { char: string; color: string }> = {
  '1': { char: '東', color: '#1e293b' },
  '2': { char: '南', color: '#1e293b' },
  '3': { char: '西', color: '#1e293b' },
  '4': { char: '北', color: '#1e293b' },
  '5': { char: '白', color: '#94a3b8' },
  '6': { char: '發', color: '#15803d' },
  '7': { char: '中', color: '#dc2626' },
};

/** 筒子圆点坐标 (viewBox 0 0 60 84) */
function renderPinzu(num: number, isRed: boolean): React.ReactNode {
  const red = '#dc2626';
  const blue = '#1d4ed8';
  const green = '#15803d';
  const c = (col: string) => (isRed ? red : col);

  const Pip = ({ cx, cy, r = 7.5, fill }: { cx: number; cy: number; r?: number; fill: string }) => (
    <g>
      <circle cx={cx} cy={cy} r={r} fill={fill} />
      <circle cx={cx} cy={cy} r={r * 0.56} fill="none" stroke="#fffdf7" strokeWidth={r * 0.22} />
      <circle cx={cx} cy={cy} r={r * 0.2} fill="#fffdf7" />
    </g>
  );

  switch (num) {
    case 1:
      return (
        <g>
          <circle cx={30} cy={42} r={19} fill={c(red)} />
          <circle cx={30} cy={42} r={14} fill="none" stroke="#fffdf7" strokeWidth="2.4" strokeDasharray="4 2.5" />
          <circle cx={30} cy={42} r={7.5} fill={c(green)} stroke="#fffdf7" strokeWidth="1.8" />
          <circle cx={30} cy={42} r={2.5} fill="#fffdf7" />
        </g>
      );
    case 2:
      return (
        <g>
          <Pip cx={30} cy={24} r={10} fill={c(green)} />
          <Pip cx={30} cy={60} r={10} fill={c(blue)} />
        </g>
      );
    case 3:
      return (
        <g>
          <Pip cx={18} cy={20} r={8.5} fill={c(blue)} />
          <Pip cx={30} cy={42} r={8.5} fill={c(red)} />
          <Pip cx={42} cy={64} r={8.5} fill={c(green)} />
        </g>
      );
    case 4:
      return (
        <g>
          <Pip cx={18} cy={24} r={9} fill={c(blue)} />
          <Pip cx={42} cy={24} r={9} fill={c(green)} />
          <Pip cx={18} cy={60} r={9} fill={c(green)} />
          <Pip cx={42} cy={60} r={9} fill={c(blue)} />
        </g>
      );
    case 5:
      return (
        <g>
          <Pip cx={17} cy={20} r={8} fill={c(blue)} />
          <Pip cx={43} cy={20} r={8} fill={c(green)} />
          <Pip cx={30} cy={42} r={8} fill={red} />
          <Pip cx={17} cy={64} r={8} fill={c(green)} />
          <Pip cx={43} cy={64} r={8} fill={c(blue)} />
        </g>
      );
    case 6:
      return (
        <g>
          <Pip cx={18} cy={18} r={7.8} fill={c(green)} />
          <Pip cx={42} cy={18} r={7.8} fill={c(green)} />
          <Pip cx={18} cy={45} r={7.8} fill={c(red)} />
          <Pip cx={42} cy={45} r={7.8} fill={c(red)} />
          <Pip cx={18} cy={66} r={7.8} fill={c(red)} />
          <Pip cx={42} cy={66} r={7.8} fill={c(red)} />
        </g>
      );
    case 7:
      return (
        <g>
          <Pip cx={15} cy={16} r={6.8} fill={c(green)} />
          <Pip cx={30} cy={22} r={6.8} fill={c(green)} />
          <Pip cx={45} cy={28} r={6.8} fill={c(green)} />
          <Pip cx={18} cy={49} r={7.2} fill={c(red)} />
          <Pip cx={42} cy={49} r={7.2} fill={c(red)} />
          <Pip cx={18} cy={68} r={7.2} fill={c(red)} />
          <Pip cx={42} cy={68} r={7.2} fill={c(red)} />
        </g>
      );
    case 8:
      return (
        <g>
          {[16, 33, 51, 68].map((y, idx) => (
            <React.Fragment key={idx}>
              <Pip cx={18} cy={y} r={7} fill={c(blue)} />
              <Pip cx={42} cy={y} r={7} fill={c(blue)} />
            </React.Fragment>
          ))}
        </g>
      );
    case 9:
      return (
        <g>
          {[17, 42, 67].map((y, rowIdx) =>
            [14, 30, 46].map((x, colIdx) => (
              <Pip
                key={`${rowIdx}-${colIdx}`}
                cx={x}
                cy={y}
                r={6.6}
                fill={c(rowIdx === 0 ? green : rowIdx === 1 ? red : blue)}
              />
            )),
          )}
        </g>
      );
    default:
      return null;
  }
}

/** 索子竹节 (viewBox 0 0 60 84) */
function renderSouzu(num: number, isRed: boolean): React.ReactNode {
  const green = '#15803d';
  const red = '#dc2626';
  const blue = '#1e3a8a';
  const c = (col: string) => (isRed ? red : col);

  const Stick = ({
    x,
    y,
    h = 22,
    w = 7,
    fill,
    rotate = 0,
  }: {
    x: number;
    y: number;
    h?: number;
    w?: number;
    fill: string;
    rotate?: number;
  }) => (
    <g transform={rotate ? `rotate(${rotate} ${x} ${y})` : undefined}>
      <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={w / 2} fill={fill} />
      <line x1={x - w / 2 + 1} y1={y} x2={x + w / 2 - 1} y2={y} stroke="#fffdf7" strokeWidth="1.6" />
      <circle cx={x} cy={y - h / 4} r={1.1} fill="#fffdf7" />
      <circle cx={x} cy={y + h / 4} r={1.1} fill="#fffdf7" />
    </g>
  );

  switch (num) {
    case 1:
      // 简约几何幺鸡徽章
      return (
        <g>
          <ellipse cx={30} cy={47} rx={14} ry={17} fill={c(green)} />
          <circle cx={30} cy={25} r={8.5} fill={c(red)} />
          <polygon points="36,24 44,27 36,30" fill="#f59e0b" />
          <circle cx={32} cy={23.5} r={2} fill="#fffdf7" />
          <path d="M21 44 Q30 35 39 44 Q30 56 21 44 Z" fill="#fffdf7" opacity="0.85" />
          <path d="M24 62 L20 72 M30 63 L30 73 M36 62 L40 72" stroke={c(red)} strokeWidth="3" strokeLinecap="round" />
        </g>
      );
    case 2:
      return (
        <g>
          <Stick x={30} y={24} h={24} w={8} fill={c(blue)} />
          <Stick x={30} y={60} h={24} w={8} fill={c(green)} />
        </g>
      );
    case 3:
      return (
        <g>
          <Stick x={30} y={23} h={24} w={8} fill={c(blue)} />
          <Stick x={18} y={60} h={24} w={8} fill={c(green)} />
          <Stick x={42} y={60} h={24} w={8} fill={c(green)} />
        </g>
      );
    case 4:
      return (
        <g>
          <Stick x={18} y={24} h={24} w={8} fill={c(green)} />
          <Stick x={42} y={24} h={24} w={8} fill={c(blue)} />
          <Stick x={18} y={60} h={24} w={8} fill={c(blue)} />
          <Stick x={42} y={60} h={24} w={8} fill={c(green)} />
        </g>
      );
    case 5:
      return (
        <g>
          <Stick x={16} y={24} h={23} w={7.5} fill={c(green)} />
          <Stick x={44} y={24} h={23} w={7.5} fill={c(green)} />
          <Stick x={30} y={42} h={23} w={7.5} fill={red} />
          <Stick x={16} y={60} h={23} w={7.5} fill={c(green)} />
          <Stick x={44} y={60} h={23} w={7.5} fill={c(green)} />
        </g>
      );
    case 6:
      return (
        <g>
          {[16, 30, 44].map((x) => (
            <React.Fragment key={x}>
              <Stick x={x} y={24} h={24} w={7} fill={c(green)} />
              <Stick x={x} y={60} h={24} w={7} fill={c(green)} />
            </React.Fragment>
          ))}
        </g>
      );
    case 7:
      return (
        <g>
          <Stick x={30} y={17} h={18} w={7} fill={red} />
          {[16, 30, 44].map((x) => (
            <React.Fragment key={x}>
              <Stick x={x} y={43} h={20} w={7} fill={c(green)} />
              <Stick x={x} y={66} h={20} w={7} fill={c(blue)} />
            </React.Fragment>
          ))}
        </g>
      );
    case 8:
      return (
        <g>
          <Stick x={16} y={24} h={22} w={6.5} fill={c(green)} />
          <Stick x={44} y={24} h={22} w={6.5} fill={c(green)} />
          <Stick x={23} y={26} h={20} w={6} fill={c(green)} rotate={-25} />
          <Stick x={37} y={26} h={20} w={6} fill={c(green)} rotate={25} />
          <Stick x={16} y={60} h={22} w={6.5} fill={c(green)} />
          <Stick x={44} y={60} h={22} w={6.5} fill={c(green)} />
          <Stick x={23} y={58} h={20} w={6} fill={c(green)} rotate={25} />
          <Stick x={37} y={58} h={20} w={6} fill={c(green)} rotate={-25} />
        </g>
      );
    case 9:
      return (
        <g>
          {[17, 42, 67].map((y, r) =>
            [16, 30, 44].map((x, col) => (
              <Stick
                key={`${r}-${col}`}
                x={x}
                y={y}
                h={19}
                w={6.8}
                fill={c(col === 1 ? red : green)}
              />
            )),
          )}
        </g>
      );
    default:
      return null;
  }
}

function renderFace(code: string): React.ReactNode {
  const suit = code[0];
  const rawDigit = code[1];
  const isRed = rawDigit === '0';
  const num = isRed ? 5 : Number(rawDigit);

  if (suit === 'm') {
    const color = isRed ? '#dc2626' : '#1e293b';
    return (
      <g>
        <text
          x="30"
          y="33"
          textAnchor="middle"
          fontSize="26"
          fontWeight="800"
          fill={color}
          fontFamily="serif"
        >
          {KANJI_NUMS[num]}
        </text>
        <text
          x="30"
          y="69"
          textAnchor="middle"
          fontSize="30"
          fontWeight="800"
          fill="#dc2626"
          fontFamily="serif"
        >
          萬
        </text>
        {isRed && <circle cx="49" cy="14" r="3.5" fill="#dc2626" />}
      </g>
    );
  }

  if (suit === 'p') {
    return (
      <g>
        {renderPinzu(num, isRed)}
        {isRed && <circle cx="50" cy="12" r="3" fill="#dc2626" />}
      </g>
    );
  }

  if (suit === 's') {
    return (
      <g>
        {renderSouzu(num, isRed)}
        {isRed && <circle cx="50" cy="12" r="3" fill="#dc2626" />}
      </g>
    );
  }

  if (suit === 'z') {
    if (rawDigit === '5') {
      // 白板
      return (
        <rect
          x="12"
          y="14"
          width="36"
          height="56"
          rx="4"
          fill="none"
          stroke="#2563eb"
          strokeWidth="3.5"
        />
      );
    }
    const info = HONORS[rawDigit] ?? { char: '?', color: '#1e293b' };
    return (
      <text
        x="30"
        y="56"
        textAnchor="middle"
        fontSize="40"
        fontWeight="900"
        fill={info.color}
        fontFamily="serif"
      >
        {info.char}
      </text>
    );
  }

  return null;
}

const SIZE_CLASSES: Record<NonNullable<TileProps['size']>, string> = {
  xxs: 'w-[12px] h-[17px]',
  xs: 'w-[18px] h-[25px]',
  sm: 'w-[22px] h-[31px]',
  discardSelf: 'w-[24px] h-[34px] sm:w-[27px] sm:h-[38px]',
  discard: 'w-[27px] h-[38px] sm:w-[30px] sm:h-[42px]',
  md: 'w-[28px] h-[39px]',
  hand: 'w-full aspect-[60/84] max-w-[38px]',
};

const ROTATED_SIZE_CLASSES: Record<NonNullable<TileProps['size']>, string> = {
  xxs: 'w-[17px] h-[12px]',
  xs: 'w-[25px] h-[18px]',
  sm: 'w-[31px] h-[22px]',
  discardSelf: 'w-[34px] h-[24px] sm:w-[38px] sm:h-[27px]',
  discard: 'w-[38px] h-[27px] sm:w-[42px] sm:h-[30px]',
  md: 'w-[39px] h-[28px]',
  hand: 'w-[36px] h-[26px]',
};

export const Tile: React.FC<TileProps> = React.memo(
  ({
    code,
    size = 'sm',
    rotated = false,
    selected = false,
    dimmed = false,
    latest = false,
    isDora = false,
    riichiCandidate = false,
    disabled = false,
    onClick,
    className = '',
  }) => {
    const isBack = !code || code === '_';
    const showDora = isDora && !isBack;
    const sizeCls = rotated ? ROTATED_SIZE_CLASSES[size] : SIZE_CLASSES[size];

    const InteractiveTag = onClick ? 'button' : 'div';

    return (
      <InteractiveTag
        type={onClick ? 'button' : undefined}
        disabled={onClick ? disabled : undefined}
        onClick={onClick}
        className={[
          'relative inline-flex items-center justify-center shrink-0 rounded-[4px] transition-transform duration-150',
          sizeCls,
          selected ? '-translate-y-2.5 ring-2 ring-amber-400 shadow-lg shadow-amber-500/30 z-10' : '',
          showDora && !selected ? 'dora-tile-ring' : '',
          latest ? 'tile-latest z-10' : '',
          dimmed ? 'opacity-65 saturate-75' : '',
          onClick && !disabled ? 'cursor-pointer active:scale-95' : 'cursor-default',
          className,
        ]
          .filter(Boolean)
          .join(' ')}
      >
        <svg
          viewBox={rotated ? '0 0 84 60' : '0 0 60 84'}
          className="w-full h-full block drop-shadow-[0_1.5px_1.5px_rgba(0,0,0,0.45)]"
        >
          <g transform={rotated ? 'translate(84 0) rotate(90)' : undefined}>
            {isBack ? (
              <>
                <rect x="1" y="1" width="58" height="82" rx="7" fill="#d97706" stroke="#92400e" strokeWidth="2" />
                <rect x="4" y="4" width="52" height="72" rx="5" fill="#f59e0b" />
                <rect x="8" y="8" width="44" height="64" rx="3" fill="none" stroke="#fef3c7" strokeWidth="1.5" opacity="0.55" />
              </>
            ) : (
              <>
                {/* 牌背底厚 */}
                <rect
                  x="1"
                  y="1"
                  width="58"
                  height="82"
                  rx="7"
                  fill={showDora ? '#f59e0b' : '#d6c7a9'}
                  stroke={showDora ? '#b45309' : '#78716c'}
                  strokeWidth={showDora ? '2' : '1.6'}
                />
                {/* 牌面象牙白（宝牌微带暖金底色） */}
                <rect
                  x="2.5"
                  y="2"
                  width="55"
                  height="76"
                  rx="6"
                  fill={showDora ? '#fffbeb' : '#fffdf7'}
                />
                {renderFace(code)}
              </>
            )}
          </g>
        </svg>

        {showDora && <span className="dora-shimmer" aria-hidden="true" />}

        {showDora && size !== 'xxs' && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-0.5 -left-0.5 text-[8px] leading-none text-amber-500 drop-shadow-[0_0_2px_rgba(255,255,255,0.9)]"
          >
            ✦
          </span>
        )}

        {riichiCandidate && !disabled && (
          <span className="absolute -top-1 right-0.5 w-2 h-2 rounded-full bg-amber-400 ring-1 ring-stone-900" />
        )}
      </InteractiveTag>
    );
  },
);
