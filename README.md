# Flip 7 Zähler

Inoffizielle Zähl-App für das Kartenspiel Flip 7, gebaut mit Vite und Svelte. Ihr spielt mit den echten Karten und tippt an, was vor euch liegt. Die App rechnet und führt den Spielstand.

- Zählt Zahlen, Boni, ×2 und den Flip-7-Bonus, erkennt doppelte Zahlen und berücksichtigt Second Chance
- 2 bis 12 Spieler, Namen und Mitspieler auch mitten in der Partie änderbar
- Rückgängig für jede Eingabe, Verlauf mit änderbaren Punkten
- PWA für iPhone, iPad und Desktop, auch offline. Spielstände bleiben lokal auf dem Gerät

## Entwickeln

Benötigt Node 22.12 oder neuer.

```sh
npm install
npm run dev      # Entwicklungsserver, auch im WLAN erreichbar
npm test         # Tests der Zähllogik
npm run build    # fertige App in dist/
npm run preview  # dist/ lokal ansehen (inkl. Service Worker)
```

## Veröffentlichen

Auf Vercel das Repository importieren, die `vercel.json` regelt den Rest. Jeder andere statische Host funktioniert auch (`dist/`). Installation und Offline-Betrieb brauchen HTTPS.

Auf iPhone und iPad: Seite in Safari öffnen, **Teilen**, dann **Zum Home-Bildschirm**.

Die Schriften Shrikhand und Figtree stehen unter der SIL Open Font License (`src/fonts/`).
