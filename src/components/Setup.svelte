<script>
  import { load, save } from '../lib/storage.js';
  let { onback, onstart, pad = false } = $props();
  // svelte-ignore state_referenced_locally
  const key = pad ? 'padSetup' : 'setup';
  const NAMES = ['Mia', 'Ben', 'Lena', 'Paul', 'Ida', 'Tom', 'Zoe', 'Max'];
  const MAX = NAMES.length;
  // svelte-ignore state_referenced_locally
  const saved = load(key, {
    target: 200,
    players: pad
      ? [{ name: '' }, { name: '' }, { name: '' }]
      : [{ name: 'Du', bot: '' }, { name: 'Mia', bot: 'balanced' }, { name: 'Ben', bot: 'bold' }],
  });
  let players = $state(saved.players);
  let target = $state(saved.target);
  const ready = $derived(players.length >= 2 && (pad || players.some((p) => !p.bot)));

  function add() {
    const free = NAMES.find((n) => !players.some((p) => p.name === n)) ?? '';
    players.push(pad ? { name: '' } : { name: free, bot: 'balanced' });
  }

  function submit(e) {
    e.preventDefault();
    if (!ready) return;
    const list = players.map((p, i) => ({ name: p.name.trim() || `Spieler ${i + 1}`, bot: p.bot || null }));
    save(key, { target, players });
    onstart(list, target);
  }
</script>

<main class="page">
  <header class="bar">
    <button class="icon" onclick={onback} aria-label="Zurück"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" /></svg></button>
    <h1>{pad ? 'Punkteblock' : 'Neues Spiel'}</h1>
  </header>
  <form onsubmit={submit}>
    <h2>Wer spielt mit?</h2>
    <ul class="seats">
      {#each players as p, i (p)}
        <li>
          <input id="name-{i}" aria-label="Name von Spieler {i + 1}" placeholder="Spieler {i + 1}"
            maxlength="14" autocomplete="off" enterkeyhint="done" bind:value={p.name} />
          {#if !pad}
            <select id="type-{i}" aria-label="Art von Spieler {i + 1}" bind:value={p.bot}>
              <option value="">Mensch</option>
              <option value="careful">Bot vorsichtig</option>
              <option value="balanced">Bot normal</option>
              <option value="bold">Bot mutig</option>
            </select>
          {/if}
          <button type="button" class="icon" disabled={players.length <= 2} onclick={() => players.splice(i, 1)}
            aria-label="Spieler {i + 1} entfernen"><svg viewBox="0 0 24 24"><path d="M6 12h12" /></svg></button>
        </li>
      {/each}
    </ul>
    {#if players.length < MAX}<button type="button" class="btn small" onclick={add}>Spieler hinzufügen</button>{/if}
    {#if !pad}<p class="hint">Mehrere Menschen spielen reihum am selben Gerät. Alle Karten liegen offen, ihr müsst also nichts verdecken.</p>{/if}

    <h2>Punkte zum Sieg</h2>
    <div class="segments" role="radiogroup" aria-label="Punkte zum Sieg">
      {#each [100, 200, 300] as t}
        <label><input type="radio" name="target" value={t} bind:group={target} /><span>{t}{t === 200 ? ' (Original)' : ''}</span></label>
      {/each}
    </div>
    <button class="btn main wide" disabled={!ready}>{pad ? 'Block starten' : 'Karten austeilen'}</button>
    {#if !ready}<p class="hint">Mindestens ein Mensch muss mitspielen.</p>{/if}
  </form>
</main>
