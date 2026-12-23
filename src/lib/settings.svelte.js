import { load, save } from './storage.js';

export const settings = $state({ sound: true, ...load('settings', {}) });
export const saveSettings = () => save('settings', settings);
