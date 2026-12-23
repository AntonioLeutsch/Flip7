# Flip 7

Inoffizielle Web-App zum Kartenspiel Flip 7, gebaut mit Vite und Svelte. Sie läuft im Browser und als installierte PWA auf iPhone, iPad und Desktop, auch offline.

- **Spielen:** 2 bis 8 Plätze, frei gemischt aus Menschen (am selben Gerät) und Bots in drei Stärken
- **Punkteblock:** für Runden mit den echten Karten, mit Kartenauswahl, Verlauf und Korrektur der letzten Runde
- Spielstände bleiben lokal auf dem Gerät (`localStorage`), es gibt keinen Server

## Entwickeln

Benötigt Node 22.12 oder neuer.

```sh
npm install
npm run dev      # Entwicklungsserver, auch im WLAN erreichbar
npm test         # Tests der Spiellogik
npm run build    # fertige App in dist/
npm run preview  # dist/ lokal ansehen (inkl. Service Worker)
```

## Veröffentlichen

`dist/` auf einen beliebigen statischen Host legen; Unterordner funktionieren. Installation und Offline-Betrieb brauchen HTTPS.

Für Vercel liegt eine `vercel.json` bei: Repository importieren, weitere Einstellungen sind nicht nötig.

Auf iPhone und iPad: Seite in Safari öffnen, **Teilen**, dann **Zum Home-Bildschirm**.

## Aufbau

- `src/lib/engine.js`: Regeln, ohne Abhängigkeit zur Oberfläche
- `src/lib/bot.js`: Entscheidungen der Bots
- `src/lib/game.svelte.js`: Ablauf, Pausen, Speichern
- `src/components/`: Oberfläche
- `scripts/icons.mjs`: erzeugt die App-Icons neu (braucht Playwright)

Die Schriften Shrikhand und Figtree stehen unter der SIL Open Font License (`src/fonts/`).
