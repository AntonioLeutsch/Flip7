<script>
  import { roundScore, canStay, bustRisk } from '../lib/engine.js';
  import { settings } from '../lib/settings.svelte.js';
  import Card from './Card.svelte';
  import Results from './Results.svelte';
  import Sheet from './Sheet.svelte';
  let { game, onhome, onrestart, onrules, onsettings } = $props();

  let menu = $state(false);
  const s = $derived(game.s);
  const need = $derived(game.need);
  const over = $derived(need.type === 'roundEnd' || need.type === 'gameEnd');
  const mine = $derived(!game.busy && !over); // ein Mensch muss entscheiden
  const options = $derived(mine && need.type === 'choose' ? need.options : []);

  // Unten liegt immer die Hand des Menschen, der gerade dran ist oder es zuletzt war.
  // svelte-ignore state_referenced_locally
  let seat = $state(Math.max(0, game.s.players.findIndex((p) => !p.bot)));
  $effect(() => { if (mine) seat = need.p; });
  const me = $derived(s.players[seat]);
  const acting = $derived(need.p ?? game.last?.p);

  // Bei vielen Mitspielern den aktiven in Sicht scrollen
  let rivals;
  $effect(() => {
    if (acting === undefined) return;
    const el = rivals.querySelector('.acting');
    if (el) rivals.scrollTo({ top: el.offsetTop - rivals.offsetTop - 4 });
  });

  const STATUS = { active: '', stay: 'Passt', bust: 'Raus', frozen: 'Eingefroren', flip7: 'Flip 7!' };
  const isDup = (p, i) => p.status === 'bust' && (i === p.cards.length - 1 || p.cards[i] === p.cards.at(-1));

  function onkeydown(e) {
    if (menu || e.repeat || !mine || need.type !== 'turn' || e.target.closest('dialog, button') || e.metaKey || e.ctrlKey) return;
    if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); game.hit(); }
    if (e.key.toLowerCase() === 'p' && canStay(me)) game.stay();
  }
</script>

<svelte:window {onkeydown} />

{#snippet extras(p)}
  {#each p.mods as c}<Card card={c} />{/each}
  {#if p.chance}<Card card="chance" />{/if}
  {#each p.actions as c}<Card card={c} />{/each}
{/snippet}

<main class="table">
  <header class="bar">
    <button class="icon" onclick={() => (menu = true)} aria-label="Menü"><svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16" /></svg></button>
    <h1>Runde {s.round}</h1>
    <span class="goal">Ziel {s.target}</span>
  </header>

  <section class="rivals" bind:this={rivals} aria-label="Mitspieler">
    {#each s.players as p, i}
      {#if i !== seat}
        <button class={['tile', p.status, { acting: i === acting && !over, pick: options.includes(i) }]}
          disabled={!options.includes(i)} onclick={() => game.choose(i)}>
          <span class="who"><strong>{p.name}</strong><span>{p.total}</span></span>
          <span class="minis">
            {#each p.cards as c, k}<Card card={c} bad={isDup(p, k)} />{/each}
            {@render extras(p)}
          </span>
          <span class="state"><span>{STATUS[p.status]}</span><b>{p.status === 'bust' ? 0 : `+${roundScore(p)}`}</b></span>
        </button>
      {/if}
    {/each}
  </section>

  <section class="middle">
    <div class="deck" role="img" aria-label="Stapel mit {s.deck.length} Karten"><span>{s.deck.length}</span></div>
    <div class="shown">
      {#key game.last?.id}
        {#if game.last?.card !== undefined}<div class="flip"><Card card={game.last.card} bad={game.last.k === 'bust'} /></div>{/if}
      {/key}
    </div>
    <p class="message" aria-live="polite">{game.message}</p>
  </section>

  <section class={['hand', me.status, { acting: seat === acting && !over }]} aria-label="Karten von {me.name}">
    <div class="who">
      <strong>{me.name}</strong>
      <span>{me.total} Punkte</span>
      <b>{STATUS[me.status]} {me.status === 'bust' ? 0 : `+${roundScore(me)}`}</b>
    </div>
    <div class="slots">
      {#each { length: 7 }, i}
        <div class="slot">{#if i < me.cards.length}<Card card={me.cards[i]} bad={isDup(me, i)} />{:else}{i + 1}{/if}</div>
      {/each}
    </div>
    <div class="extras">{@render extras(me)}</div>
  </section>

  <footer class="controls">
    {#if options.length}
      {#if options.includes(seat)}
        <button class="btn main" onclick={() => game.choose(seat)}>Mich selbst</button>
      {/if}
      <p>{options.includes(seat) ? 'oder tippe oben auf jemanden' : 'Tippe oben auf jemanden'}</p>
    {:else}
      <button class="btn main" disabled={!mine} onclick={game.hit}>
        Karte ziehen
        {#if settings.risk}<small>{me.chance ? 'Du bist geschützt' : `${Math.round(bustRisk(s, me) * 100)} % Risiko`}</small>{/if}
      </button>
      <button class="btn" disabled={!mine || !canStay(me)} onclick={game.stay}>
        Passen
        <small>{roundScore(me)} Punkte sichern</small>
      </button>
    {/if}
  </footer>
</main>

{#if over && !game.busy}
  <Results {s} onnext={() => game.nextRound()} {onhome} {onrestart} />
{/if}

{#if menu}
  <Sheet title="Pause" onclose={() => (menu = false)}>
    <div class="stack">
      <button class="btn main" onclick={() => (menu = false)}>Weiterspielen</button>
      <button class="btn" onclick={() => { menu = false; onrules(); }}>Regeln</button>
      <button class="btn" onclick={() => { menu = false; onsettings(); }}>Einstellungen</button>
      <button class="btn" onclick={onhome}>Zum Startbildschirm</button>
    </div>
    <p class="hint">Der Spielstand wird automatisch gespeichert.</p>
  </Sheet>
{/if}
