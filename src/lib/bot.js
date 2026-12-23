import { roundScore, canStay, bustRisk, FLIP7_BONUS } from './engine.js';

// Ab welchem erwarteten Gewinn (in Punkten) ein Bot noch eine Karte nimmt
const NERVE = { careful: 1.5, balanced: 0, bold: -2.5 };

/** Erwartete Punkteänderung durch eine weitere Karte. */
export function expectedGain(s, p) {
  const pile = s.deck.length ? s.deck : s.discard;
  const now = roundScore(p);
  const factor = p.mods.includes('x2') ? 2 : 1;
  let sum = 0;
  for (const c of pile) {
    if (typeof c === 'number') {
      if (p.cards.includes(c)) sum -= p.chance ? 0 : now;
      else sum += c * factor + (p.cards.length === 6 ? FLIP7_BONUS : 0);
    } else if (c === 'x2') sum += p.cards.reduce((a, b) => a + b, 0);
    else if (c[0] === '+') sum += Number(c);
    else if (c === 'chance') sum += p.chance ? 0 : 3;
  }
  return sum / (pile.length || 1);
}

export function wantsHit(s, i) {
  const p = s.players[i];
  if (!canStay(p) || p.chance) return true;
  const mine = p.total + roundScore(p);
  const best = Math.max(...s.players.filter((_, j) => j !== i).map((o) => o.total + roundScore(o)));
  if (best >= s.target && mine <= best) return true; // sonst ist das Spiel verloren
  if (mine >= s.target && mine > best) return false;
  return expectedGain(s, p) > NERVE[p.bot];
}

const maxBy = (list, f) => list.reduce((a, b) => (f(b) > f(a) ? b : a));

export function pickTarget(s, i, card, options) {
  const standing = (j) => s.players[j].total + roundScore(s.players[j]);
  const others = options.filter((j) => j !== i);
  if (!others.length) return i;
  if (card === 'chance') return maxBy(others, (j) => -standing(j));
  if (card === 'freeze') return maxBy(others, standing);
  // Flip Three: mit kleiner Hand selbst nehmen, sonst dem Gefährdetsten geben
  const me = s.players[i];
  if (options.includes(i) && (me.chance || me.cards.length <= 1)) return i;
  return maxBy(others, (j) => bustRisk(s, s.players[j]) * (20 + standing(j)));
}
