// Reine Spiellogik ohne DOM. Der Zustand ist ein JSON-Objekt und kann jederzeit
// gespeichert werden. Karten: Zahlen als 0..12, alles andere als String.

export const MODS = ['+2', '+4', '+6', '+8', '+10', 'x2'];
export const ACTIONS = ['freeze', 'flip3', 'chance'];
export const FLIP7_BONUS = 15;
export const MAX_ROUND_SCORE = 171; // (6+7+…+12) × 2 + 30 + 15

export function buildDeck() {
  const deck = [0];
  for (let n = 1; n <= 12; n++) for (let i = 0; i < n; i++) deck.push(n);
  deck.push(...MODS);
  for (const a of ACTIONS) deck.push(a, a, a);
  return deck;
}

export function shuffle(cards, rng = Math.random) {
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
  return cards;
}

/** Punkte einer Hand: x2 verdoppelt nur die Zahlen, nicht Boni. */
export function scoreHand(numbers, mods) {
  let sum = numbers.reduce((a, b) => a + b, 0);
  if (mods.includes('x2')) sum *= 2;
  for (const m of mods) if (m !== 'x2') sum += Number(m);
  if (new Set(numbers).size >= 7) sum += FLIP7_BONUS;
  return sum;
}

export const roundScore = (p) => (p.status === 'bust' ? 0 : scoreHand(p.cards, p.mods));

export function newGame(players, { target = 200, rng = Math.random } = {}) {
  const n = players.length;
  return {
    players: players.map((p) => ({
      name: p.name, bot: p.bot || null, total: 0, history: [],
      cards: [], mods: [], actions: [], chance: false, status: 'active',
    })),
    target,
    deck: shuffle(buildDeck(), rng),
    discard: [],
    dealer: n - 1, // links vom Geber beginnt: Spieler 0
    dealt: 0,
    turn: 0,
    round: 1,
    phase: 'deal', // deal | turn | roundEnd | gameEnd
    stack: [], // offene Aufgaben, oberste zuletzt
    winner: null,
  };
}

export const activeIndexes = (s) =>
  s.players.flatMap((p, i) => (p.status === 'active' ? [i] : []));

/** Wer darf die Aktionskarte bekommen? */
export function candidates(s, task) {
  return activeIndexes(s).filter(
    (i) => task.card !== 'chance' || (i !== task.p && !s.players[i].chance));
}

function currentPlayer(s) {
  const n = s.players.length;
  for (let k = 0; k < n; k++) {
    const i = (s.turn + k) % n;
    if (s.players[i].status === 'active') return i;
  }
  return -1;
}

export function canStay(p) {
  return p.cards.length > 0 || p.mods.length > 0 || p.chance;
}

/**
 * Was passiert als Nächstes?
 *  {type:'step'}             → step() aufrufen
 *  {type:'turn', p}          → hit() oder stay()
 *  {type:'choose', p, card, options} → choose(ziel)
 *  {type:'roundEnd'|'gameEnd'}
 */
export function need(s) {
  if (s.phase === 'roundEnd' || s.phase === 'gameEnd') return { type: s.phase };
  const top = s.stack.at(-1);
  if (top?.t === 'choose') {
    const options = candidates(s, top);
    const chooserOut = s.players[top.p].status === 'bust';
    if (options.length > 1 && !chooserOut) return { type: 'choose', p: top.p, card: top.card, options };
    return { type: 'step' };
  }
  if (top || s.phase === 'deal') return { type: 'step' };
  return { type: 'turn', p: currentPlayer(s) };
}

/** Führt genau einen automatischen Schritt aus und liefert ein Ereignis für die Anzeige. */
export function step(s, rng = Math.random) {
  const top = s.stack.at(-1);
  if (top?.t === 'choose') {
    const options = candidates(s, top);
    if (options.length && s.players[top.p].status !== 'bust') return choose(s, options[0]);
    s.stack.pop();
    s.discard.push(top.card);
    return settle(s, { k: 'discard', p: top.p, card: top.card });
  }
  if (top?.t === 'flip3') {
    const out = s.players[top.p].status !== 'active';
    if (out || top.left === 0) {
      s.stack.pop();
      if (out) s.discard.push(...top.later);
      // Zurückgelegte Aktionskarten in gezogener Reihenfolge abhandeln
      else for (const card of top.later.reverse()) s.stack.push({ t: 'choose', p: top.p, card });
      return settle(s, { k: 'none' });
    }
    top.left--;
    return drawTo(s, top.p, rng, top);
  }
  // Startkarten austeilen
  const n = s.players.length;
  if (s.dealt < n) {
    const i = (s.dealer + 1 + s.dealt) % n;
    s.dealt++;
    if (s.players[i].status !== 'active') return settle(s, { k: 'none' });
    return drawTo(s, i, rng);
  }
  s.phase = 'turn';
  s.turn = (s.dealer + 1) % n;
  return settle(s, { k: 'none' });
}

function draw(s, rng) {
  if (!s.deck.length) {
    s.deck = shuffle(s.discard, rng);
    s.discard = [];
  }
  return s.deck.pop();
}

function drawTo(s, i, rng, flip = null) {
  const p = s.players[i];
  const card = draw(s, rng);
  const ev = { k: 'draw', p: i, card };
  if (flip) ev.left = flip.left;
  if (typeof card === 'number') {
    if (p.cards.includes(card)) {
      if (p.chance) {
        p.chance = false;
        s.discard.push(card, 'chance');
        ev.k = 'saved';
      } else {
        p.cards.push(card);
        p.status = 'bust';
        ev.k = 'bust';
      }
    } else {
      p.cards.push(card);
      if (p.cards.length === 7) {
        p.status = 'flip7';
        ev.k = 'flip7';
      }
    }
  } else if (MODS.includes(card)) {
    p.mods.push(card);
  } else if (card === 'chance' && !p.chance) {
    p.chance = true;
  } else if (flip && card !== 'chance') {
    flip.later.push(card); // erst nach den drei Karten ausführen
    ev.later = true;
  } else {
    s.stack.push({ t: 'choose', p: i, card });
  }
  return settle(s, ev);
}

export function hit(s, rng = Math.random) {
  const i = currentPlayer(s);
  s.turn = (i + 1) % s.players.length;
  return drawTo(s, i, rng);
}

export function stay(s) {
  const i = currentPlayer(s);
  if (!canStay(s.players[i])) throw new Error('Ohne Karten kann man nicht passen');
  s.players[i].status = 'stay';
  s.turn = (i + 1) % s.players.length;
  return settle(s, { k: 'stay', p: i });
}

export function choose(s, to) {
  const task = s.stack.at(-1);
  if (task?.t !== 'choose' || !candidates(s, task).includes(to)) throw new Error('Ungültiges Ziel');
  s.stack.pop();
  const target = s.players[to];
  if (task.card === 'chance') {
    target.chance = true;
  } else {
    target.actions.push(task.card);
    if (task.card === 'freeze') target.status = 'frozen';
    else s.stack.push({ t: 'flip3', p: to, left: 3, later: [] });
  }
  return settle(s, { k: 'give', p: task.p, card: task.card, to });
}

/** Prüft nach jeder Aktion, ob die Runde vorbei ist. */
function settle(s, ev) {
  const flip7 = s.players.some((p) => p.status === 'flip7');
  if (!flip7 && activeIndexes(s).length) return ev;
  for (const t of s.stack) s.discard.push(...(t.t === 'flip3' ? t.later : [t.card]));
  s.stack = [];
  for (const p of s.players) {
    const pts = roundScore(p);
    p.history.push(pts);
    p.total += pts;
  }
  s.winner = findWinner(s.players.map((p) => p.total), s.target);
  s.phase = s.winner === null ? 'roundEnd' : 'gameEnd';
  return ev;
}

/** Index des Siegers oder null (Ziel nicht erreicht bzw. Gleichstand an der Spitze). */
export function findWinner(totals, target) {
  const max = Math.max(...totals);
  if (max < target || totals.filter((t) => t === max).length > 1) return null;
  return totals.indexOf(max);
}

export function nextRound(s) {
  for (const p of s.players) {
    s.discard.push(...p.cards, ...p.mods, ...p.actions);
    if (p.chance) s.discard.push('chance');
    Object.assign(p, { cards: [], mods: [], actions: [], chance: false, status: 'active' });
  }
  s.dealer = (s.dealer + 1) % s.players.length;
  s.round++;
  s.dealt = 0;
  s.phase = 'deal';
}

/** Wahrscheinlichkeit, dass die nächste Karte den Spieler rauswirft (0..1). */
export function bustRisk(s, p) {
  if (p.chance) return 0;
  const pile = s.deck.length ? s.deck : s.discard;
  return pile.filter((c) => p.cards.includes(c)).length / (pile.length || 1);
}
