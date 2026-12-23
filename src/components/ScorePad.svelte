<script>
  import { load, save } from '../lib/storage.js';
  import { findWinner, scoreHand, MODS, MAX_ROUND_SCORE } from '../lib/engine.js';
  import Setup from './Setup.svelte';
  import Sheet from './Sheet.svelte';
  import Card from './Card.svelte';
  let { onback } = $props();

  // pad: {target, players:[name], rounds:[[Eintrag]], draft:[Eintrag|null]}
  // Eintrag: {pts, cards, mods, bust}
  let pad = $state(load('pad', null));
  let open = $state(-1); // Spieler, dessen Runde gerade eingetragen wird
  let entry = $state(null);
  let ending = $state(false);
  $effect(() => { save('pad', $state.snapshot(pad)); });

  const totals = $derived(pad?.players.map((_, i) => pad.rounds.reduce((a, r) => a + r[i].pts, 0)) ?? []);
  const winner = $derived(pad && pad.rounds.length ? findWinner(totals, pad.target) : null);
  const complete = $derived(pad?.draft.every(Boolean));
  const top = $derived(pad ? Math.max(pad.target, ...totals) : 0);
  const calc = $derived(entry && (entry.manual !== null ? entry.manual : scoreHand(entry.cards, entry.mods)));
  const valid = $derived(entry && Number.isInteger(calc) && calc >= 0 && calc <= MAX_ROUND_SCORE);

  // Display während des Mitschreibens wach halten
  $effect(() => {
    if (!('wakeLock' in navigator)) return;
    let lock, gone = false;
    const request = async () => {
      if (document.visibilityState !== 'visible') return;
      try {
        lock = await navigator.wakeLock.request('screen');
        if (gone) lock.release();
      } catch { /* z. B. Stromsparmodus */ }
    };
    request();
    document.addEventListener('visibilitychange', request);
    return () => {
      gone = true;
      document.removeEventListener('visibilitychange', request);
      lock?.release();
    };
  });

  function start(players, target) {
    pad = { target, players: players.map((p) => p.name), rounds: [], draft: players.map(() => null) };
  }
  function edit(i) {
    const d = pad.draft[i];
    entry = { cards: [...(d?.cards ?? [])], mods: [...(d?.mods ?? [])], manual: d?.manual ?? null };
    open = i;
  }
  function toggle(list, c) {
    entry.manual = null;
    const k = list.indexOf(c);
    if (k >= 0) list.splice(k, 1);
    else if (list !== entry.cards || list.length < 7) list.push(c);
  }
  function commit(bust) {
    pad.draft[open] = bust ? { pts: 0, bust: true } : { ...$state.snapshot(entry), pts: calc };
    const next = pad.draft.findIndex((d, i) => !d && i > open);
    if (next >= 0) edit(next);
    else open = -1;
  }
  function finish() {
    pad.rounds.push(pad.draft);
    pad.draft = pad.players.map(() => null);
  }
  function undo() {
    pad.draft = pad.rounds.pop();
  }
  function restart() {
    pad.rounds = [];
    pad.draft = pad.players.map(() => null);
    ending = false;
  }
</script>

{#if !pad}
  <Setup pad {onback} onstart={start} />
{:else}
  <main class="page pad">
    <header class="bar">
      <button class="icon" onclick={onback} aria-label="Zurück"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" /></svg></button>
      <h1>{winner !== null ? `${pad.players[winner]} gewinnt!` : `Runde ${pad.rounds.length + 1}`}</h1>
      <span class="goal">Ziel {pad.target}</span>
    </header>

    <div class="pad-grid">
      <section>
        <ul class="ledger">
          {#each pad.players as name, i}
            {const d = $derived(pad.draft[i])}
            <li><button onclick={() => edit(i)} disabled={winner !== null}>
              <strong>{name}</strong>
              <span class={["chip", { set: d }]}>{d ? (d.bust ? 'Raus' : `+${d.pts}`) : 'Eintragen'}</span>
              <b>{totals[i]}</b>
              <span class="meter"><i style="width:{(totals[i] / top) * 100}%"></i></span>
            </button></li>
          {/each}
        </ul>
        <div class="stack">
          {#if winner === null}
            <button class="btn main" disabled={!complete} onclick={finish}>Runde abschließen</button>
          {:else}
            <button class="btn main" onclick={restart}>Nochmal mit denselben Leuten</button>
          {/if}
          <div class="row">
            <button class="btn small" disabled={!pad.rounds.length} onclick={undo}>Letzte Runde ändern</button>
            <button class="btn small" onclick={() => (ending = true)}>Neuer Block</button>
          </div>
        </div>
      </section>

      {#if pad.rounds.length}
        <section>
          <h2>Verlauf</h2>
          <div class="scroll"><table>
            <thead><tr><th>Runde</th>{#each pad.players as n}<th>{n}</th>{/each}</tr></thead>
            <tbody>{#each pad.rounds as r, k}<tr><td>{k + 1}</td>{#each r as e}<td>{e.bust ? 'Raus' : e.pts}</td>{/each}</tr>{/each}</tbody>
          </table></div>
        </section>
      {/if}
    </div>
  </main>
{/if}

{#if open >= 0}
  <Sheet title={pad.players[open]} onclose={() => (open = -1)}>
    <p class="sum"><b>{valid ? calc : '–'}</b> Punkte{entry.manual === null && entry.cards.length === 7 ? ', Flip 7 mit +15' : ''}</p>
    <div class="picker">
      {#each { length: 13 }, n}
        <button aria-pressed={entry.cards.includes(n)} aria-label="Zahl {n}" onclick={() => toggle(entry.cards, n)}><Card card={n} /></button>
      {/each}
      {#each MODS as m}
        <button aria-pressed={entry.mods.includes(m)} aria-label="Bonus {m}" onclick={() => toggle(entry.mods, m)}><Card card={m} /></button>
      {/each}
    </div>
    <label class="manual">oder Punkte direkt eingeben
      <input id="manual" type="number" inputmode="numeric" min="0" max={MAX_ROUND_SCORE} step="1" bind:value={entry.manual} /></label>
    {#snippet footer()}
      <button class="btn main" disabled={!valid} onclick={() => commit(false)}>Eintragen</button>
      <button class="btn" onclick={() => commit(true)}>Raus (0)</button>
    {/snippet}
  </Sheet>
{/if}

{#if ending}
  <Sheet title="Neuen Block beginnen?" onclose={() => (ending = false)}>
    <p>Alle eingetragenen Runden werden gelöscht.</p>
    {#snippet footer()}
      <button class="btn main" onclick={restart}>Gleiche Leute</button>
      <button class="btn" onclick={() => { pad = null; ending = false; }}>Andere Leute</button>
    {/snippet}
  </Sheet>
{/if}
