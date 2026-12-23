import * as E from './engine.js';
import { wantsHit, pickTarget } from './bot.js';
import { load, save } from './storage.js';
import { settings } from './settings.svelte.js';
import { play } from './sound.js';

export const CARD_NAMES = { freeze: 'Freeze', flip3: 'Flip Three', chance: 'Second Chance' };
export const cardName = (c) => CARD_NAMES[c] ?? (c === 'x2' ? '×2' : String(c));

const isYou = (name) => name.trim().toLowerCase() === 'du';
/** „Mia zieht“, aber „Du ziehst“ */
export const says = (name, other, you) => `${name} ${isYou(name) ? you : other}`;
const obj = (name) => (isYou(name) ? 'dich' : name);

/** Hält eine Partie, treibt Bots und automatische Schritte mit Pausen voran. */
export class Game {
  s = $state(null);
  last = $state(null); // letztes Ereignis {k, p, card, to, id}
  message = $state('');
  busy = $state(false);
  #run = 0;
  #id = 0;

  hasSave = $state(!!load('game', null));

  start(players, target) {
    this.#open(E.newGame(players, { target }));
  }

  resume() {
    this.#open(load('game', null));
  }

  #open(state) {
    this.s = state;
    this.last = null;
    this.message = `Runde ${state.round}`;
    this.#loop();
  }

  leave() {
    this.#run++;
    this.s = null;
  }

  get need() {
    return E.need(this.s);
  }

  /** Eingaben eines Menschen */
  hit = () => this.#input('turn', () => E.hit(this.s));
  stay = () => this.#input('turn', () => E.stay(this.s));
  choose = (i) => this.#input('choose', () => E.choose(this.s, i));

  nextRound() {
    if (this.need.type !== 'roundEnd') return;
    E.nextRound(this.s);
    this.last = null;
    this.message = `Runde ${this.s.round}`;
    this.#loop();
  }

  #input(type, action) {
    if (this.busy || this.need.type !== type) return;
    this.#show(action());
    this.#loop(true);
  }

  async #loop(pauseFirst = false) {
    const run = ++this.#run;
    const wait = (f = 1) =>
      new Promise((r) => setTimeout(r, (settings.fast ? 420 : 950) * f));
    this.busy = true;
    this.#persist();
    if (pauseFirst) await wait(0.8);
    while (run === this.#run) {
      const w = this.need;
      if (w.type === 'roundEnd' || w.type === 'gameEnd') break;
      let ev;
      if (w.type === 'step') {
        ev = E.step(this.s);
      } else {
        const bot = this.s.players[w.p].bot;
        if (!bot) {
          this.message = this.#prompt(w);
          break;
        }
        if (w.type === 'choose') ev = E.choose(this.s, pickTarget(this.s, w.p, w.card, w.options));
        else ev = wantsHit(this.s, w.p) ? E.hit(this.s) : E.stay(this.s);
      }
      this.#persist();
      if (ev.k === 'none') continue;
      this.#show(ev);
      await wait(this.s.phase === 'deal' ? 0.55 : 1);
    }
    if (run === this.#run) this.busy = false;
  }

  #persist() {
    const over = this.s.phase === 'gameEnd';
    save('game', over ? null : this.s);
    this.hasSave = !over;
  }

  #prompt(w) {
    const { name } = this.s.players[w.p];
    if (w.type === 'turn') return says(name, 'ist', 'bist') + ' dran';
    return {
      freeze: `${name}: Wer wird eingefroren?`,
      flip3: `${name}: Wer muss drei Karten ziehen?`,
      chance: `${name}: Wem schenkst du die Second Chance?`,
    }[w.card];
  }

  #show(ev) {
    this.last = { ...ev, id: ++this.#id };
    play(ev.k);
    const name = (i) => this.s.players[i].name;
    const card = cardName(ev.card);
    const left = ev.left > 0 ? `, noch ${ev.left}` : '';
    this.message = {
      draw: () => `${says(name(ev.p), 'zieht', 'ziehst')} ${card}${left}`,
      bust: () => `Doppelte ${card}! ${says(name(ev.p), 'ist', 'bist')} raus`,
      saved: () => `Doppelte ${card}, aber Second Chance rettet ${obj(name(ev.p))}${left}`,
      flip7: () => `Flip 7! ${says(name(ev.p), 'beendet', 'beendest')} die Runde`,
      stay: () => says(name(ev.p), 'passt', 'passt'),
      give: () => ev.p === ev.to ? `${says(name(ev.p), 'behält', 'behältst')} ${card}` : `${card} für ${obj(name(ev.to))}`,
      discard: () => `${card} verfällt`,
    }[ev.k]();
  }
}
