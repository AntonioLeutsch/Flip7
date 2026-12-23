<script>
  import { load, save } from '../lib/storage.js';
  import Names, { nameOf } from './Names.svelte';
  import Install from './Install.svelte';
  let { onstart } = $props();
  const saved = load('players', { target: 200, names: ['', '', ''] });
  let seats = $state(saved.names.map((name) => ({ name })));
  let target = $state(saved.target);

  function submit(e) {
    e.preventDefault();
    save('players', { target, names: seats.map((s) => s.name) });
    onstart(seats.map((s, i) => nameOf(s.name, i)), target);
  }
</script>

<main class="page">
  <h1>Flip 7 Zähler</h1>
  <p class="lead">Ihr spielt mit den echten Karten, die App zählt. Einfach antippen, was vor euch liegt.</p>
  <form onsubmit={submit}>
    <h2>Wer spielt mit?</h2>
    <Names bind:seats />
    <h2>Punkte zum Sieg</h2>
    <div class="segments" role="radiogroup" aria-label="Punkte zum Sieg">
      {#each [100, 200, 300] as t}
        <label><input type="radio" name="target" value={t} bind:group={target} /><span>{t}{t === 200 ? ' (Original)' : ''}</span></label>
      {/each}
    </div>
    <button class="btn main wide">Los geht’s</button>
  </form>
  <footer class="foot"><Install /><small>Inoffizielles Fanprojekt, nicht mit dem Verlag verbunden.</small></footer>
</main>
