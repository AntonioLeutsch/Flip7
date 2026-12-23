<script module>
  export const MAX_PLAYERS = 12;
  export const nameOf = (name, i) => name.trim() || `Spieler ${i + 1}`;
</script>

<script>
  // Namensliste zum Anlegen und Bearbeiten. seats: [{name, …}]
  let { seats = $bindable() } = $props();
  let list;

  function add() {
    seats.push({ name: '' });
    requestAnimationFrame(() => list.querySelector('li:last-child input').focus());
  }
  function onkeydown(e, i) {
    if (e.key !== 'Enter') return;
    e.preventDefault(); // Enter springt weiter, statt das Formular abzuschicken
    const next = list.querySelectorAll('input')[i + 1];
    next ? next.focus() : e.target.blur();
  }
</script>

<ul class="seats" bind:this={list}>
  {#each seats as p, i (p)}
    <li>
      <input id="name-{i}" aria-label="Name von Spieler {i + 1}" placeholder="Spieler {i + 1}" maxlength="14"
        autocomplete="off" autocapitalize="words" enterkeyhint="next" bind:value={p.name} onkeydown={(e) => onkeydown(e, i)} />
      <button type="button" class="icon" disabled={seats.length <= 2} onclick={() => seats.splice(i, 1)}
        aria-label="{nameOf(p.name, i)} entfernen"><svg viewBox="0 0 24 24"><path d="M6 12h12" /></svg></button>
    </li>
  {/each}
</ul>
{#if seats.length < MAX_PLAYERS}<button type="button" class="btn small" onclick={add}>Spieler hinzufügen</button>{/if}
