<script>
  import Card from './Card.svelte';
  import Sheet from './Sheet.svelte';
  import { pwa, isIOS, isStandalone } from '../lib/pwa.svelte.js';
  let { canResume, onresume, onnew, onpad, onrules, onsettings } = $props();
  let help = $state(false);
  const fan = [3, 12, 5, 7, 9, 10, 1];

  function install() {
    if (!pwa.prompt) return (help = true);
    pwa.prompt.prompt();
    pwa.prompt = null;
  }
</script>

<main class="home">
  <div class="fan" aria-hidden="true">
    {#each fan as n, i}<div style="--i:{i - 3};z-index:{3 - Math.abs(i - 3)}"><Card card={n} /></div>{/each}
  </div>
  <div class="intro">
    <h1>Flip 7</h1>
    <p>Sieben verschiedene Zahlen sind das Ziel. Eine doppelte, und du bist raus.</p>
    <div class="actions">
      {#if canResume}
        <button class="btn main" onclick={onresume}>Partie fortsetzen</button>
        <button class="btn" onclick={onnew}>Neues Spiel</button>
      {:else}
        <button class="btn main" onclick={onnew}>Spielen</button>
      {/if}
      <button class="btn" onclick={onpad}>Punkteblock für echte Karten</button>
    </div>
    <nav>
      <button class="link" onclick={onrules}>Regeln</button>
      <button class="link" onclick={onsettings}>Einstellungen</button>
      {#if !isStandalone && (pwa.prompt || isIOS)}
        <button class="link" onclick={install}>App installieren</button>
      {/if}
    </nav>
    <small>Inoffizielles Fanprojekt, nicht mit dem Verlag verbunden.</small>
  </div>
</main>

{#if help}
  <Sheet title="Auf den Home-Bildschirm" onclose={() => (help = false)}>
    <ol>
      <li>Öffne diese Seite in Safari und tippe auf <strong>Teilen</strong> (Quadrat mit Pfeil nach oben).</li>
      <li>Wähle <strong>Zum Home-Bildschirm</strong>.</li>
      <li>Tippe auf <strong>Hinzufügen</strong>.</li>
    </ol>
    <p>Danach startet Flip 7 im Vollbild und läuft auch ohne Internet.</p>
  </Sheet>
{/if}
