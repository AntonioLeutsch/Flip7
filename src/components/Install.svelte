<script>
  // Zeigt nur dann etwas an, wenn die App hier installierbar und noch nicht installiert ist.
  import Sheet from './Sheet.svelte';
  import { pwa, isIOS, isStandalone } from '../lib/pwa.svelte.js';
  let { kind = 'link' } = $props();
  let help = $state(false);

  function install() {
    if (!pwa.prompt) return (help = true);
    pwa.prompt.prompt();
    pwa.prompt = null;
  }
</script>

{#if !isStandalone && (pwa.prompt || isIOS)}
  <button class={kind} type="button" onclick={install}>App installieren</button>
{/if}

{#if help}
  <Sheet title="Auf den Home-Bildschirm" onclose={() => (help = false)}>
    <ol>
      <li>Öffne diese Seite in Safari und tippe auf <strong>Teilen</strong> (Quadrat mit Pfeil nach oben).</li>
      <li>Wähle <strong>Zum Home-Bildschirm</strong>.</li>
      <li>Tippe auf <strong>Hinzufügen</strong>.</li>
    </ol>
    <p>Danach startet die App im Vollbild und läuft auch ohne Internet.</p>
  </Sheet>
{/if}
