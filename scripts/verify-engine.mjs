import Majiang from '@kobalab/majiang-core';
import AIPlayer from '@kobalab/majiang-ai';

// 快速验证 majiang-core + majiang-ai 整场东风战可正常完赛
const rule = Majiang.rule({ '場数': 1 });
const players = [new AIPlayer(), new AIPlayer(), new AIPlayer(), new AIPlayer()];
let finished = false;

const game = new Majiang.Game(
  players,
  (paipu) => {
    finished = true;
    console.log('Tonpu game finished! Rounds:', paipu.log.length, 'Final defen:', paipu.defen, 'Ranks:', paipu.rank);
  },
  rule,
  'Engine Smoke Test',
);

game.do_sync();

if (!finished) {
  console.error('Game did not finish!');
  process.exit(1);
}
