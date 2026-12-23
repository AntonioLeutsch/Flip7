<script>
  import Sheet from './Sheet.svelte';
  import { says } from '../lib/text.js';
  let { s, onnext, onrestart, other } = $props();
  const won = $derived(s.winner !== null);
  const rows = $derived([...s.players].sort((a, b) => b.total - a.total));
  const top = $derived(Math.max(s.target, rows[0].total));
  const tie = $derived(!won && rows[0].total >= s.target);
</script>

<Sheet title={won ? says(s.players[s.winner].name, 'gewinnt!', 'gewinnst!') : `Runde ${s.round} ist vorbei`}>
  {#if won}<div class="confetti" aria-hidden="true">{#each { length: 28 }, i}<i style="--x:{(i * 37) % 100}%;--d:{(i * 13) % 17};--h:{(i * 71) % 5}"></i>{/each}</div>{/if}
  <ol class="ranking">
    {#each rows as p}
      <li>
        <strong>{p.name}</strong>
        <span class="gain">{p.status === 'bust' ? 'Raus' : p.status === 'flip7' ? `Flip 7, +${p.history.at(-1)}` : `+${p.history.at(-1)}`}</span>
        <b>{p.total}</b>
        <span class="meter"><i style="width:{(p.total / top) * 100}%"></i></span>
      </li>
    {/each}
  </ol>
  {#if tie}<p class="hint">Gleichstand an der Spitze, also entscheidet eine weitere Runde.</p>{/if}
  {#snippet footer()}
    {#if won}
      <button class="btn main" onclick={onrestart}>Nochmal spielen</button>
      <button class="btn" onclick={other.run}>{other.label}</button>
    {:else}
      <button class="btn main" onclick={onnext}>Nächste Runde</button>
      <button class="btn" onclick={other.run}>{other.label}</button>
    {/if}
  {/snippet}
</Sheet>
