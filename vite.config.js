import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  base: './', // läuft auch in Unterordnern, z. B. auf GitHub Pages
  plugins: [
    svelte(),
    VitePWA({
      registerType: 'prompt', // nie mitten in einer Partie neu laden
      includeAssets: ['icons/favicon.svg', 'icons/apple-touch-icon.png'],
      workbox: { globPatterns: ['**/*.{js,css,html,woff2}'] },
      manifest: {
        id: './',
        name: 'Flip 7 – Spiel & Punkteblock',
        short_name: 'Flip 7',
        description: 'Flip 7 gegen Bots oder zusammen an einem Gerät, mit Punkteblock für die echten Karten.',
        lang: 'de',
        start_url: './',
        scope: './',
        display: 'standalone',
        background_color: '#0b5a5e',
        theme_color: '#0b5a5e',
        categories: ['games', 'entertainment'],
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
});
