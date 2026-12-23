<script>
  import { pwa, applyUpdate } from '../lib/pwa.svelte.js';
</script>

{#if pwa.update}
  <div class="toast" role="status">
    <span>Neue Version verfügbar</span>
    <button class="btn small" onclick={applyUpdate}>Aktualisieren</button>
  </div>
{/if}
