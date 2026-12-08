declare module '@kobalab/majiang-core' {
  export interface Rule {
    [key: string]: any;
  }

  export class Shoupai {
    _bingpai: {
      _: number;
      m: number[];
      p: number[];
      s: number[];
      z: number[];
    };
    _fulou: string[];
    _zimo: string | null;
    _lizhi: boolean;
    constructor(qipai?: string[]);
    static fromString(paistr?: string): Shoupai;
    clone(): Shoupai;
    toString(): string;
    zimo(p: string, check?: boolean): Shoupai;
    dapai(p: string, check?: boolean): Shoupai;
    fulou(m: string, check?: boolean): Shoupai;
    gang(m: string, check?: boolean): Shoupai;
    get_dapai(check?: boolean): string[] | null;
    get_chi_mianzi(p: string, check?: boolean): string[] | null;
    get_peng_mianzi(p: string): string[] | null;
    get_gang_mianzi(p?: string): string[] | null;
    readonly menqian: boolean;
    readonly lizhi: boolean;
  }

  export class He {
    _pai: string[];
    _find: Record<string, boolean>;
    dapai(p: string): He;
    fulou(m: string): He;
    find(p: string): boolean | undefined;
  }

  export class Board {
    title: string;
    player: string[];
    qijia: number;
    zhuangfeng: number;
    jushu: number;
    changbang: number;
    lizhibang: number;
    defen: number[];
    shan: {
      paishu: number;
      baopai: string[];
      fubaopai?: string[];
    } | null;
    shoupai: Shoupai[];
    he: He[];
    player_id: number[];
    lunban: number;
    menfeng(id: number): number;
  }

  export class Player {
    _id: number;
    _rule: Rule;
    _model: Board;
    _menfeng: number;
    _diyizimo: boolean;
    _n_gang: number;
    _neng_rong: boolean;
    _callback?: (reply?: any) => void;
    _view: any;
    readonly shoupai: Shoupai;
    readonly he: He;
    readonly shan: Board['shan'];
    readonly hulepai: string[];
    readonly model: Board;
    view: any;
    constructor();
    action(msg: any, callback?: (reply?: any) => void): void;
    kaiju(kaiju: any): void;
    qipai(qipai: any): void;
    zimo(zimo: any, gangzimo?: boolean): void;
    dapai(dapai: any): void;
    fulou(fulou: any): void;
    gang(gang: any): void;
    kaigang(kaigang: any): void;
    hule(hule: any): void;
    pingju(pingju: any): void;
    jieju(paipu: any): void;
    action_kaiju(kaiju: any): void;
    action_qipai(qipai: any): void;
    action_zimo(zimo: any, gangzimo?: boolean): void;
    action_dapai(dapai: any): void;
    action_fulou(fulou: any): void;
    action_gang(gang: any): void;
    action_hule(hule: any): void;
    action_pingju(pingju: any): void;
    action_jieju(paipu: any): void;
    get_dapai(shoupai: Shoupai): string[] | null;
    get_chi_mianzi(shoupai: Shoupai, p: string): string[] | null;
    get_peng_mianzi(shoupai: Shoupai, p: string): string[] | null;
    get_gang_mianzi(shoupai: Shoupai, p?: string): string[] | null;
    allow_lizhi(shoupai: Shoupai, p?: string): string[] | boolean;
    allow_hule(shoupai: Shoupai, p?: string | null, hupai?: boolean): boolean;
    allow_pingju(shoupai: Shoupai): boolean;
    allow_no_daopai(shoupai: Shoupai): boolean;
  }

  export class Game {
    model: any;
    view: any;
    dwell: number;
    wait: number;
    speed: number;
    constructor(players: Player[], callback?: (paipu: any) => void, rule?: Rule, title?: string);
    kaiju(qijia?: number): void;
    start(): void;
    stop(callback?: () => void): void;
    do_sync(): Game;
    static get_dapai(rule: Rule, shoupai: Shoupai): string[] | null;
  }

  export const Util: {
    xiangting(shoupai: Shoupai): number;
    tingpai(shoupai: Shoupai): string[];
    hule(shoupai: Shoupai, rongpai: string | null, param: any): any;
  };

  export function rule(param?: Record<string, any>): Rule;

  const Majiang: {
    rule: typeof rule;
    Shoupai: typeof Shoupai;
    He: typeof He;
    Board: typeof Board;
    Player: typeof Player;
    Game: typeof Game;
    Util: typeof Util;
  };
  export default Majiang;
}

declare module '@kobalab/majiang-ai' {
  import type { Player } from '@kobalab/majiang-core';
  export default class AIPlayer extends Player {
    constructor();
  }
}
