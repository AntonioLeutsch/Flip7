import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  base: './', // läuft auch in Unterordnern
  plugins: [
    svelte(),
    VitePWA({
      registerType: 'prompt', // nie mitten in einer Partie neu laden
      workbox: { globPatterns: ['**/*.{js,css,html,woff2}'] },
      manifest: {
        id: './',
        name: 'Flip 7 Zähler',
        short_name: '7 Zähler',
        description: 'Zählt Flip 7 für euch: Karten antippen, die App rechnet.',
        lang: 'de',
        start_url: './',
        scope: './',
        display: 'standalone',
        background_color: '#0b5a5e',
        theme_color: '#0b5a5e',
        categories: ['games', 'utilities'],
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
});
