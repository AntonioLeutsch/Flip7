import { settings } from './settings.svelte.js';

let ctx;
// [Frequenz, Start, Dauer] – kleine synthetische Klänge, keine Audiodateien nötig
const TUNES = {
  draw: [[420, 0, 0.05], [620, 0.04, 0.06]],
  bust: [[220, 0, 0.16], [150, 0.14, 0.28]],
  saved: [[520, 0, 0.09], [780, 0.09, 0.16]],
  stay: [[390, 0, 0.1]],
  give: [[700, 0, 0.07], [500, 0.07, 0.1]],
  flip7: [[523, 0, 0.1], [659, 0.1, 0.1], [784, 0.2, 0.1], [1047, 0.3, 0.35]],
};

/** iOS erlaubt Ton erst nach einer Berührung. */
export function unlockSound() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC || !settings.sound) return;
  ctx ??= new AC();
  if (ctx.state !== 'running') ctx.resume().catch(() => {});
}

export function play(name) {
  if (!settings.sound || ctx?.state !== 'running' || !TUNES[name]) return;
  for (const [freq, at, len] of TUNES[name]) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const t = ctx.currentTime + at;
    osc.type = 'triangle';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.16, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + len);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + len);
  }
}
