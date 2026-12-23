import { registerSW } from 'virtual:pwa-register';

export const pwa = $state({ update: false, prompt: null });

const update = registerSW({ onNeedRefresh: () => (pwa.update = true) });
export const applyUpdate = () => update(true);

export const isStandalone =
  matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
// iPadOS gibt sich als Mac aus
export const isIOS =
  /iPhone|iPad|iPod/.test(navigator.userAgent) ||
  (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  pwa.prompt = e;
});
addEventListener('appinstalled', () => (pwa.prompt = null));
