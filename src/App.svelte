<script>
  import { load, save } from './lib/storage.js';
  import { MODS, MAX_ROUND_SCORE, findWinner, emptyHand, isBust, hasEntry, handPoints, addCard, removeCard, formula } from './lib/counter.js';
  import { cardName, says } from './lib/text.js';
  import { settings, saveSettings } from './lib/settings.svelte.js';
  import { play, unlockSound } from './lib/sound.js';
  import { keepAwake } from './lib/wakelock.js';
  import Card from './components/Card.svelte';
  import Setup from './components/Setup.svelte';
  import Sheet from './components/Sheet.svelte';
  import Results from './components/Results.svelte';
  import Names, { nameOf } from './components/Names.svelte';
  import Install from './components/Install.svelte';
  import UpdateToast from './components/UpdateToast.svelte';

  const UNDO_STEPS = 30;
  // 7 Spalten: 0–6, 7–12 und Second Chance, Boni und „Raus“
  const KEYS = [...Array(13).keys(), 'chance', ...MODS];

  // {target, players:[Name], rounds:[[{pts, status}]], hands:[Hand], at, result}
  const saved = load('game', null);
  let g = $state(saved?.g ?? null);
  let undos = $state.raw(saved?.undos ?? []); // frühere Zustände als JSON
  let sheet = $state(null); // menu | history | people | missing | new
  let seats = $state([]); // Arbeitskopie beim Bearbeiten der Spieler
  let note = $state('');

  $effect(() => { save('game', g && { g: $state.snapshot(g), undos }); });
  $effect(keepAwake);

  const totals = $derived(g?.players.map((_, i) => g.rounds.reduce((sum, r) => sum + r[i].pts, 0)) ?? []);
  const top = $derived(g ? Math.max(g.target, ...totals.map((t, i) => t + handPoints(g.hands[i]))) : 0);
  const hand = $derived(g?.hands[g.at]);
  const missing = $derived(g ? g.players.flatMap((_, i) => (hasEntry(g.hands[i]) ? [] : [i])) : []);
  const nextUp = $derived(missing.find((i) => i > g.at) ?? missing.find((i) => i !== g.at) ?? -1);
  const summary = $derived(g?.result && {
    round: g.rounds.length,
    target: g.target,
    winner: findWinner(totals, g.target),
    players: g.players.map((name, i) => {
      const last = g.rounds.at(-1)[i];
      return { name, total: totals[i], status: last.status, history: [last.pts] };
    }),
  });

  // Bei vielen Leuten den gewählten Spieler in Sicht scrollen
  let board = $state();
  $effect(() => {
    const el = board?.children[g?.at];
    if (el) board.scrollTo({ top: el.offsetTop - board.offsetTop - 4 });
  });

  function start(players, target) {
    undos = [];
    g = fresh(players, target);
  }
  const fresh = (players, target) =>
    ({ target, players, rounds: [], hands: players.map(emptyHand), at: 0, result: false });

  function remember() {
    undos = [...undos, JSON.stringify(g)].slice(-UNDO_STEPS);
  }
  function undo() {
    if (!undos.length) return;
    g = JSON.parse(undos.at(-1));
    undos = undos.slice(0, -1);
    note = '';
  }

  function tap(card) {
    remember();
    const ev = addCard(hand, card);
    if (!ev) return (undos = undos.slice(0, -1));
    play(ev);
    const name = g.players[g.at];
    note = {
      draw: '',
      bust: `Doppelte ${card}! ${says(name, 'ist', 'bist')} raus`,
      saved: `Doppelte ${card}, die Second Chance ist weg`,
      flip7: 'Flip 7! 15 Punkte extra',
    }[ev];
  }
  function drop(card) {
    remember();
    removeCard(hand, card);
    note = '';
  }
  function toggleBust() {
    remember();
    hand.bust = isBust(hand) ? false : true;
    note = '';
    if (isBust(hand)) play('bust');
  }
  function select(i) {
    g.at = i;
    note = '';
  }
  // Jeder Bonus steckt nur einmal im Stapel
  const taken = (key) => MODS.includes(key) && g.hands.some((h) => h.mods.includes(key));

  function finish(sure = false) {
    if (missing.length && !sure) return (sheet = 'missing');
    remember();
    g.rounds.push(g.hands.map((h) => ({
      pts: handPoints(h),
      status: isBust(h) ? 'bust' : h.cards.length === 7 ? 'flip7' : 'stay',
    })));
    g.hands = g.players.map(emptyHand);
    g.at = 0;
    g.result = true;
    note = '';
    sheet = null;
  }
  function rematch() {
    undos = [];
    g = fresh($state.snapshot(g.players), g.target);
    sheet = null;
  }
  function editPeople() {
    seats = g.players.map((name, from) => ({ name, from }));
    sheet = 'people';
  }
  /** Neue starten mit 0 Punkten; wer geht, verschwindet samt Verlauf (Rückgängig holt ihn zurück). */
  function savePeople() {
    remember();
    const pick = (list, make) => seats.map((s) => (s.from === undefined ? make() : list[s.from]));
    const at = seats.findIndex((s) => s.from === g.at);
    g.rounds = g.rounds.map((r) => pick(r, () => ({ pts: 0, status: 'stay' })));
    g.hands = pick(g.hands, emptyHand);
    g.players = seats.map((s, i) => nameOf(s.name, i));
    g.at = Math.max(0, at);
    sheet = null;
  }
  function changePoints(e, r, i) {
    const pts = e.target.valueAsNumber;
    if (Number.isInteger(pts) && pts >= 0 && pts <= MAX_ROUND_SCORE) {
      remember();
      g.rounds[r][i] = { pts, status: 'stay' };
    } else {
      e.target.value = g.rounds[r][i].pts;
    }
  }
</script>

<svelte:window onpointerdown={unlockSound} onkeydown={unlockSound} />

{#if !g}
  <Setup onstart={start} />
{:else}
  <main class="counter">
    <header class="bar">
      <button class="icon" onclick={() => (sheet = 'menu')} aria-label="Menü"><svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16" /></svg></button>
      <h1>Runde {g.rounds.length + 1}</h1>
      <span class="goal">Ziel {g.target}</span>
      <button class="icon" onclick={undo} disabled={!undos.length} aria-label="Rückgängig"><svg viewBox="0 0 24 24"><path d="M9 5L4 10l5 5M4 10h10a6 6 0 0 1 0 12h-3" transform="translate(0 -1.5)" /></svg></button>
    </header>

    <section class="board" bind:this={board} aria-label="Spielstand">
      {#each g.players as name, i}
        {const h = $derived(g.hands[i])}
        <button class="player" aria-pressed={i === g.at} onclick={() => select(i)}>
          <strong>{name}</strong>
          <b>{totals[i]}</b>
          <span class={['now', { out: isBust(h) }]}>{isBust(h) ? 'Raus' : hasEntry(h) ? `+${handPoints(h)}` : 'offen'}</span>
          <span class="meter"><i style="width:{(totals[i] / top) * 100}%"></i><i class="plus" style="width:{(handPoints(h) / top) * 100}%"></i></span>
        </button>
      {/each}
    </section>

    <section class="entry" aria-label="Karten von {g.players[g.at]}">
      <div class="live">
        <strong>{g.players[g.at]}</strong>
        <output>{isBust(hand) ? 'Raus' : handPoints(hand)}</output>
      </div>
      <p class="calc" aria-live="polite">{note || formula(hand) || (hasEntry(hand) ? '' : 'Tippe die Karten an, die vor dir liegen')}</p>
      <div class="laid">
        {#each [...hand.cards, ...hand.mods, ...(hand.chance ? ['chance'] : [])] as c (c)}
          <button onclick={() => drop(c)} disabled={isBust(hand)} aria-label="{cardName(c)} entfernen"><Card card={c} bad={hand.bust === c} /></button>
        {/each}
      </div>
      <div class="keys">
        {#each KEYS as k}
          <button class={['key', typeof k === 'number' ? 'num' : k === 'chance' ? 'heart' : 'mod', { on: hand.cards.includes(k) || hand.mods.includes(k) || (k === 'chance' && hand.chance) }]}
            disabled={isBust(hand) || taken(k)} onclick={() => tap(k)}
            aria-label={typeof k === 'number' ? `Karte ${k}` : cardName(k)}>
            {#if k === 'chance'}<svg viewBox="0 0 40 40"><path fill="currentColor" d="M20 35C9 27 4 21 4 14.5a8.5 8.5 0 0 1 16-4 8.5 8.5 0 0 1 16 4C36 21 31 27 20 35Z" /></svg>{:else}{cardName(k)}{/if}
          </button>
        {/each}
        <button class="key bust" aria-pressed={isBust(hand)} onclick={toggleBust}>Raus</button>
      </div>
    </section>

    <footer class="controls">
      {#if nextUp >= 0}
        <button class="btn main" onclick={() => select(nextUp)}>Weiter: {g.players[nextUp]}</button>
        <button class="btn" onclick={() => finish()}>Runde werten</button>
      {:else}
        <button class="btn main" onclick={() => finish()}>Runde werten</button>
      {/if}
    </footer>
  </main>
{/if}

{#if summary && !sheet}
  <Results s={summary} onnext={() => (g.result = false)} onrestart={rematch} other={{ label: 'Korrigieren', run: undo }} />
{/if}

{#if sheet === 'menu'}
  <Sheet title="Menü" onclose={() => (sheet = null)}>
    <div class="stack">
      <button class="btn" disabled={!g.rounds.length} onclick={() => (sheet = 'history')}>Verlauf ansehen und ändern</button>
      <button class="btn" onclick={editPeople}>Spieler bearbeiten</button>
      <button class="btn" onclick={() => (sheet = 'new')}>Neues Spiel</button>
      <Install kind="btn" />
    </div>
    <label class="switch"><strong>Ton</strong>
      <input id="set-sound" type="checkbox" role="switch" bind:checked={settings.sound} onchange={saveSettings} /></label>
  </Sheet>
{:else if sheet === 'history'}
  <Sheet title="Verlauf" onclose={() => (sheet = null)}>
    <p class="hint">Tippe auf eine Zahl, um sie zu ändern.</p>
    <div class="scroll"><table>
      <thead><tr><th>Runde</th>{#each g.players as n}<th>{n}</th>{/each}</tr></thead>
      <tbody>{#each g.rounds as r, k}<tr><td>{k + 1}</td>{#each r as e, i}
        <td><input id="r{k}-{i}" type="number" inputmode="numeric" min="0" max={MAX_ROUND_SCORE} value={e.pts}
          aria-label="Runde {k + 1}, {g.players[i]}" onchange={(ev) => changePoints(ev, k, i)} /></td>{/each}</tr>{/each}</tbody>
      <tfoot><tr><td>Summe</td>{#each totals as t}<td>{t}</td>{/each}</tr></tfoot>
    </table></div>
  </Sheet>
{:else if sheet === 'people'}
  <Sheet title="Spieler" onclose={() => (sheet = null)}>
    <Names bind:seats />
    <p class="hint">Wer neu dazukommt, startet mit 0 Punkten.</p>
    {#snippet footer()}<button class="btn main" onclick={savePeople}>Übernehmen</button>{/snippet}
  </Sheet>
{:else if sheet === 'missing'}
  <Sheet title="Runde werten?" onclose={() => (sheet = null)}>
    <p>Noch ohne Karten: <strong>{missing.map((i) => g.players[i]).join(', ')}</strong>. Das zählt als 0 Punkte.</p>
    {#snippet footer()}
      <button class="btn main" onclick={() => { select(missing[0]); sheet = null; }}>Karten eintragen</button>
      <button class="btn" onclick={() => finish(true)}>Trotzdem werten</button>
    {/snippet}
  </Sheet>
{:else if sheet === 'new'}
  <Sheet title="Neues Spiel?" onclose={() => (sheet = null)}>
    <p>Der aktuelle Spielstand wird gelöscht.</p>
    {#snippet footer()}
      <button class="btn main" onclick={rematch}>Gleiche Leute</button>
      <button class="btn" onclick={() => { g = null; undos = []; sheet = null; }}>Andere Leute</button>
    {/snippet}
  </Sheet>
{/if}

<UpdateToast />
