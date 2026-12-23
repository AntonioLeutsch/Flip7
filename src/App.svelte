<script>
  import { Game } from './lib/game.svelte.js';
  import { unlockSound } from './lib/sound.js';
  import { pwa, applyUpdate } from './lib/pwa.svelte.js';
  import Home from './components/Home.svelte';
  import Setup from './components/Setup.svelte';
  import Table from './components/Table.svelte';
  import ScorePad from './components/ScorePad.svelte';
  import Rules from './components/Rules.svelte';
  import Settings from './components/Settings.svelte';

  const game = new Game();
  let screen = $state('home');
  let sheet = $state(null);

  function go(to) {
    screen = to;
    scrollTo(0, 0);
  }
</script>

<svelte:window onpointerdown={unlockSound} onkeydown={unlockSound} />

{#if screen === 'home'}
  <Home
    canResume={game.hasSave}
    onresume={() => { game.resume(); go('table'); }}
    onnew={() => go('setup')}
    onpad={() => go('pad')}
    onrules={() => (sheet = 'rules')}
    onsettings={() => (sheet = 'settings')} />
{:else if screen === 'setup'}
  <Setup
    onback={() => go('home')}
    onstart={(players, target) => { game.start(players, target); go('table'); }} />
{:else if screen === 'table'}
  <Table {game}
    onhome={() => { go('home'); game.leave(); }}
    onrestart={() => { go('setup'); game.leave(); }}
    onrules={() => (sheet = 'rules')}
    onsettings={() => (sheet = 'settings')} />
{:else}
  <ScorePad onback={() => go('home')} />
{/if}

{#if sheet === 'rules'}<Rules onclose={() => (sheet = null)} />{/if}
{#if sheet === 'settings'}<Settings onclose={() => (sheet = null)} />{/if}

{#if pwa.update && screen !== 'table'}
  <div class="toast" role="status">
    <span>Neue Version verfügbar</span>
    <button class="btn small" onclick={applyUpdate}>Aktualisieren</button>
  </div>
{/if}
