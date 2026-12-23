<script>
  import Sheet from './Sheet.svelte';
  import { settings, saveSettings } from '../lib/settings.svelte.js';
  let { onclose } = $props();
  const items = [
    ['sound', 'Ton', 'Klänge beim Ziehen und Punkten'],
    ['risk', 'Risiko anzeigen', 'Wahrscheinlichkeit für eine doppelte Zahl'],
    ['fast', 'Schnelle Bots', 'Kürzere Pausen zwischen den Zügen'],
  ];
</script>

<Sheet title="Einstellungen" {onclose}>
  {#each items as [key, name, text]}
    <label class="switch">
      <span><strong>{name}</strong><small>{text}</small></span>
      <input id="set-{key}" type="checkbox" role="switch" bind:checked={settings[key]} onchange={saveSettings} />
    </label>
  {/each}
</Sheet>
