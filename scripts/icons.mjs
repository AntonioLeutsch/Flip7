// Erzeugt die App-Icons. Aufruf: node scripts/icons.mjs (braucht Playwright mit Chromium)
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const font = readFileSync(new URL('../src/fonts/shrikhand.woff2', import.meta.url)).toString('base64');
const out = new URL('../public/icons/', import.meta.url).pathname;

const card = (rot, fill) => `<rect x="150" y="96" width="212" height="300" rx="34" fill="${fill}" transform="rotate(${rot} 256 470)"/>`;
const svg = (scale) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" fill="#ffc43d"/>
<g transform="translate(256 256) scale(${scale}) translate(-256 -250)">${card(-20, '#ff6b52')}${card(20, '#0b5a5e')}${card(0, '#fff3dc')}
<text x="250" y="300" font-family="Shrikhand" font-size="165" text-anchor="middle" fill="#d1392b">+7</text></g></svg>`;

const browser = await chromium.launch();
const page = await browser.newPage();
for (const [name, size, scale] of [['apple-touch-icon', 180, 1.08], ['icon-192', 192, 1.08], ['icon-512', 512, 1.08], ['maskable-512', 512, 0.82]]) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(`<style>@font-face{font-family:Shrikhand;src:url(data:font/woff2;base64,${font})}body{margin:0}svg{display:block;width:100vw}</style>${svg(scale)}`);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: `${out}${name}.png` });
}
await browser.close();
