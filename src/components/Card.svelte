<script>
  import { cardName } from '../lib/game.svelte.js';
  let { card, bad = false } = $props();
  const type = $derived(typeof card === 'number' ? 'num' : /^[+x]/.test(card) ? 'mod' : card);
</script>

<span class={['card', type, { bad }]} data-n={card} role="img" aria-label={cardName(card)}>
  {#if type === 'num'}
    <b>{card}</b>
  {:else if type === 'mod'}
    <b>{cardName(card)}</b>
  {:else if type === 'freeze'}
    <svg viewBox="0 0 40 40" aria-hidden="true"><g stroke="currentColor" stroke-width="3.4" stroke-linecap="round" fill="none">
      {#each [0, 60, 120] as r}<path transform="rotate({r} 20 20)" d="M20 4v32M15 7l5 5 5-5M15 33l5-5 5 5" />{/each}
    </g></svg>
    <i>Freeze</i>
  {:else if type === 'flip3'}
    <svg viewBox="0 0 40 40" aria-hidden="true"><g stroke="#c23a2b" stroke-width="1.5" fill="currentColor">
      <rect x="12" y="8" width="16" height="23" rx="3" transform="rotate(-24 20 36)" />
      <rect x="12" y="8" width="16" height="23" rx="3" />
      <rect x="12" y="8" width="16" height="23" rx="3" transform="rotate(24 20 36)" />
    </g></svg>
    <i>Flip 3</i>
  {:else}
    <svg viewBox="0 0 40 40" aria-hidden="true"><path fill="currentColor" d="M20 35C9 27 4 21 4 14.5a8.5 8.5 0 0 1 16-4 8.5 8.5 0 0 1 16 4C36 21 31 27 20 35Z" /></svg>
    <i>Chance</i>
  {/if}
</span>
