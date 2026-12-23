<script>
  // Modales Blatt: auf dem iPhone von unten, auf iPad/Desktop mittig.
  let { title, onclose = null, children, footer = null } = $props();
  let dialog;
  $effect(() => { dialog.showModal(); });
</script>

<dialog bind:this={dialog} aria-label={title}
  oncancel={(e) => { e.preventDefault(); onclose?.(); }}
  onclick={(e) => { if (e.target === dialog) onclose?.(); }}>
  <div class="sheet">
    <header>
      <h2>{title}</h2>
      {#if onclose}<button class="icon" onclick={onclose} aria-label="Schließen">
        <svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" /></svg></button>{/if}
    </header>
    <div class="sheet-body">{@render children()}</div>
    {#if footer}<footer>{@render footer()}</footer>{/if}
  </div>
</dialog>
