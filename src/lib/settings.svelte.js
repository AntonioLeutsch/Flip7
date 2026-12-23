import { load, save } from './storage.js';

export const settings = $state({ sound: true, risk: true, fast: false, ...load('settings', {}) });
export const saveSettings = () => save('settings', settings);
