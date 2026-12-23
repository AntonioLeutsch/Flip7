import test from 'node:test';
import assert from 'node:assert/strict';
import * as C from '../src/lib/counter.js';

const hand = (...cards) => {
  const h = C.emptyHand();
  return { h, events: cards.map((c) => C.addCard(h, c)) };
};

test('zählt Zahlen, ×2 und Boni unabhängig von der Reihenfolge', () => {
  const { h } = hand('+4', 12, 'x2', 5);
  assert.equal(C.handPoints(h), 38);
  assert.equal(C.formula(h), '(12 + 5) × 2 + 4');
});

test('doppelte Zahl ist raus, danach zählt nichts mehr', () => {
  const { h, events } = hand(9, '+10', 9, 3);
  assert.deepEqual(events, ['draw', 'draw', 'bust', null]);
  assert.equal(C.handPoints(h), 0);
  assert.equal(h.bust, 9);
});

test('doppelte Null wird ebenfalls erkannt', () => {
  assert.equal(C.isBust(hand(0, 0).h), true);
});

test('Second Chance fängt genau eine doppelte Zahl ab', () => {
  const { h, events } = hand('chance', 9, 9, 9);
  assert.deepEqual(events, ['draw', 'draw', 'saved', 'bust']);
  assert.equal(h.chance, false);
});

test('Flip 7 gibt 15 Punkte extra', () => {
  const { h, events } = hand(0, 1, 2, 3, 4, 5, 6);
  assert.equal(events.at(-1), 'flip7');
  assert.equal(C.handPoints(h), 36);
  assert.equal(C.formula(h), '0 + 1 + 2 + 3 + 4 + 5 + 6 + 15');
});

test('entfernen und leere Hand', () => {
  const { h } = hand(4, 'x2', 'chance');
  for (const c of [4, 'x2', 'chance']) C.removeCard(h, c);
  assert.equal(C.hasEntry(h), false);
  assert.equal(C.handPoints(h), 0);
});

test('Höchstwert einer Runde', () => {
  assert.equal(C.scoreHand([6, 7, 8, 9, 10, 11, 12], C.MODS), C.MAX_ROUND_SCORE);
});

test('Sieger erst ab Ziel und nur ohne Gleichstand', () => {
  assert.equal(C.findWinner([199, 20], 200), null);
  assert.equal(C.findWinner([210, 210, 50], 200), null);
  assert.equal(C.findWinner([205, 210], 200), 1);
});
