import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../src/lib/engine.js';
import { wantsHit, pickTarget } from '../src/lib/bot.js';

const seeded = (a) => () => {
  a = (a + 0x6d2b79f5) | 0;
  let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
/** Spiel mit festgelegter Ziehreihenfolge */
function rigged(n, ...cards) {
  const s = E.newGame(Array.from({ length: n }, (_, i) => ({ name: 'P' + i })));
  const rest = E.buildDeck();
  for (const c of cards) rest.splice(rest.indexOf(c), 1);
  s.deck = [...rest, ...cards.reverse()];
  return s;
}
const run = (s) => { while (E.need(s).type === 'step') E.step(s); return E.need(s); };
const allCards = (s) => [
  ...s.deck, ...s.discard,
  ...s.stack.flatMap((t) => (t.t === 'flip3' ? t.later : [t.card])),
  ...s.players.flatMap((p) => [...p.cards, ...p.mods, ...p.actions, ...(p.chance ? ['chance'] : [])]),
];

test('Deck hat 94 Karten in der richtigen Verteilung', () => {
  const d = E.buildDeck();
  assert.equal(d.length, 94);
  assert.equal(d.filter((c) => c === 12).length, 12);
  assert.equal(d.filter((c) => c === 0).length, 1);
  assert.equal(d.filter((c) => c === 'freeze').length, 3);
});

test('Wertung: x2 vor Bonus, Flip-7-Bonus wird nicht verdoppelt', () => {
  assert.equal(E.scoreHand([5, 10], ['x2', '+4']), 34);
  assert.equal(E.scoreHand([0, 1, 2, 3, 4, 5, 6], ['x2']), 57);
  assert.equal(E.scoreHand([6, 7, 8, 9, 10, 11, 12], E.MODS), E.MAX_ROUND_SCORE);
});

test('Doppelte Zahl wirft raus und bringt 0 Punkte', () => {
  const s = rigged(2, 8, 5, 8);
  assert.deepEqual(run(s), { type: 'turn', p: 0 });
  assert.equal(E.hit(s).k, 'bust');
  assert.equal(E.need(s).p, 1);
  E.stay(s);
  assert.deepEqual(s.players.map((p) => p.total), [0, 5]);
});

test('Second Chance rettet einmal und beide Karten gehen auf die Ablage', () => {
  const s = rigged(2, 8, 5, 'chance', 6, 8);
  run(s); E.hit(s); E.hit(s);
  assert.equal(E.hit(s).k, 'saved');
  assert.deepEqual(s.players[0].cards, [8]);
  assert.equal(s.players[0].chance, false);
  assert.deepEqual(s.discard, [8, 'chance']);
});

test('Zweite Second Chance geht an andere Spieler, sonst auf die Ablage', () => {
  const s = rigged(3, 8, 5, 6, 'chance', 1, 2, 'chance');
  run(s); E.hit(s); E.hit(s); E.hit(s); E.hit(s);
  assert.deepEqual(run(s).options, [1, 2]);
  E.choose(s, 2);
  assert.equal(s.players[2].chance, true);

  const t = rigged(2, 'chance', 'chance', 'chance');
  run(t); E.hit(t);
  assert.equal(E.step(t).k, 'discard');
});

test('Freeze sichert die Punkte des Ziels', () => {
  const s = rigged(2, 8, 5, 'freeze');
  run(s); E.hit(s);
  assert.equal(run(s).type, 'choose');
  E.choose(s, 1);
  assert.equal(s.players[1].status, 'frozen');
  E.stay(s);
  assert.deepEqual(s.players.map((p) => p.total), [8, 5]);
});

test('Flip Three: Aktionen erst nach drei Karten', () => {
  const s = rigged(2, 8, 5, 'flip3', 'freeze', 3, 4);
  run(s); E.hit(s); E.choose(s, 1);
  assert.equal(E.step(s).later, true);
  E.step(s); E.step(s);
  const n = run(s);
  assert.equal(n.type, 'choose');
  assert.equal(n.p, 1);
  assert.equal(n.card, 'freeze');
  assert.deepEqual(s.players[1].cards, [5, 3, 4]);
});

test('Flip Three: nach dem Rauswurf verfallen zurückgelegte Aktionen', () => {
  const s = rigged(2, 8, 5, 'flip3', 'freeze', 5);
  run(s); E.hit(s); E.choose(s, 1);
  assert.deepEqual(run(s), { type: 'turn', p: 0 });
  assert.equal(s.players[1].status, 'bust');
  assert.ok(s.discard.includes('freeze'));
});

test('Flip 7 beendet die Runde sofort, alle anderen behalten ihre Punkte', () => {
  const s = rigged(2, 0, 12, 1, 11, 2, 10, 3, 9, 4, 8, 5, 7, 6);
  run(s);
  while (E.need(s).type === 'turn') E.hit(s);
  assert.equal(s.players[0].status, 'flip7');
  assert.deepEqual(s.players.map((p) => p.total), [36, 57]);
});

test('Ohne Karten kein Passen; Gleichstand ergibt keinen Sieger', () => {
  const s = rigged(2, 8, 5);
  assert.throws(() => E.stay(s));
  assert.equal(E.findWinner([210, 210, 50], 200), null);
  assert.equal(E.findWinner([210, 205], 200), 0);
  assert.equal(E.findWinner([199, 20], 200), null);
});

test('400 komplette Bot-Partien: Karten bleiben vollzählig, Partien enden', () => {
  const full = E.buildDeck().map(String).sort().join();
  for (let g = 0; g < 400; g++) {
    const rng = seeded(g);
    const n = 2 + (g % 7);
    const s = E.newGame(
      Array.from({ length: n }, (_, i) => ({ name: 'B' + i, bot: ['careful', 'balanced', 'bold'][i % 3] })), { rng });
    let steps = 0;
    for (;;) {
      assert.ok(++steps < 20000, 'Partie endet nicht');
      const w = E.need(s);
      if (w.type === 'gameEnd') break;
      if (w.type === 'roundEnd') E.nextRound(s);
      else if (w.type === 'step') E.step(s, rng);
      else if (w.type === 'choose') E.choose(s, pickTarget(s, w.p, w.card, w.options));
      else if (wantsHit(s, w.p)) E.hit(s, rng);
      else E.stay(s);
      assert.equal(allCards(s).map(String).sort().join(), full);
    }
    assert.ok(s.players[s.winner].total >= 200);
  }
});
