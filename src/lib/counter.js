// Logik der Zähl-App: Karten antippen, Punkte ergeben sich von selbst.

export const MODS = ['+2', '+4', '+6', '+8', '+10', 'x2'];
export const FLIP7_BONUS = 15;
export const MAX_ROUND_SCORE = 171; // (6+7+…+12) × 2 + 30 + 15

/** x2 verdoppelt nur die Zahlen, nicht Boni und nicht den Flip-7-Bonus. */
export function scoreHand(numbers, mods) {
  let sum = numbers.reduce((a, b) => a + b, 0);
  if (mods.includes('x2')) sum *= 2;
  for (const m of mods) if (m !== 'x2') sum += Number(m);
  return numbers.length === 7 ? sum + FLIP7_BONUS : sum;
}

/** Index des Siegers oder null (Ziel nicht erreicht bzw. Gleichstand an der Spitze). */
export function findWinner(totals, target) {
  const max = Math.max(...totals);
  if (max < target || totals.filter((t) => t === max).length > 1) return null;
  return totals.indexOf(max);
}

/** bust: false | true (von Hand) | Zahl (die doppelte Karte) */
export const emptyHand = () => ({ cards: [], mods: [], chance: false, bust: false });
export const isBust = (h) => h.bust !== false;
export const hasEntry = (h) => h.cards.length > 0 || h.mods.length > 0 || h.chance || isBust(h);
export const handPoints = (h) => (isBust(h) ? 0 : scoreHand(h.cards, h.mods));

/** Karte hinzufügen. Liefert, was passiert ist: draw | saved | bust | flip7 | null (nichts). */
export function addCard(h, card) {
  if (isBust(h)) return null;
  if (card === 'chance') {
    if (h.chance) return null;
    h.chance = true;
  } else if (MODS.includes(card)) {
    if (h.mods.includes(card)) return null;
    h.mods.push(card);
  } else if (h.cards.includes(card)) {
    if (h.chance) {
      h.chance = false;
      return 'saved';
    }
    h.bust = card;
    return 'bust';
  } else {
    if (h.cards.length === 7) return null;
    h.cards.push(card);
    if (h.cards.length === 7) return 'flip7';
  }
  return 'draw';
}

export function removeCard(h, card) {
  if (card === 'chance') h.chance = false;
  else {
    const list = typeof card === 'number' ? h.cards : h.mods;
    const i = list.indexOf(card);
    if (i >= 0) list.splice(i, 1);
  }
}

/** Rechenweg als Text, z. B. „(12 + 5) × 2 + 4“ */
export function formula(h) {
  if (isBust(h) || h.cards.length + h.mods.length < 2) return '';
  let text = h.cards.join(' + ') || '0';
  if (h.mods.includes('x2')) text = (h.cards.length > 1 ? `(${text})` : text) + ' × 2';
  for (const m of h.mods) if (m !== 'x2') text += ` + ${m.slice(1)}`;
  if (h.cards.length === 7) text += ` + ${FLIP7_BONUS}`;
  return text;
}
