/** Display anlassen, solange die App sichtbar ist. Gibt eine Aufräumfunktion zurück. */
export function keepAwake() {
  if (!('wakeLock' in navigator)) return;
  let lock;
  let gone = false;
  const request = async () => {
    if (document.visibilityState !== 'visible') return;
    try {
      lock = await navigator.wakeLock.request('screen');
      if (gone) lock.release();
    } catch { /* z. B. Stromsparmodus */ }
  };
  request();
  document.addEventListener('visibilitychange', request);
  return () => {
    gone = true;
    document.removeEventListener('visibilitychange', request);
    lock?.release();
  };
}
