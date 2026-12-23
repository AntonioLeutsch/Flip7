<script>
  import { cardName } from '../lib/text.js';
  let { card, bad = false } = $props();
  const type = $derived(typeof card === 'number' ? 'num' : /^[+x]/.test(card) ? 'mod' : card);
</script>

<span class={['card', type, { bad }]} data-n={card} role="img" aria-label={cardName(card)}>
  {#if type === 'num'}
    <b>{card}</b>
  {:else if type === 'mod'}
    <b>{cardName(card)}</b>
  {:else}
    <svg viewBox="0 0 40 40" aria-hidden="true"><path fill="currentColor" d="M20 35C9 27 4 21 4 14.5a8.5 8.5 0 0 1 16-4 8.5 8.5 0 0 1 16 4C36 21 31 27 20 35Z" /></svg>
    <i>Chance</i>
  {/if}
</span>
