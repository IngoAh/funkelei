# Funkelei-Expedition

Ausgrabungs- und Brutspiel für Kinder mit 118 eigenen Wesen in 18 Typen. Läuft ohne Backend.

## Lokal starten
Node 22 oder neuer: `npm install`, dann `npm run dev`. Regeltests: `npm test`.

## Auf GitHub Pages veröffentlichen
1. Neues Repository auf GitHub anlegen.
2. Den **Inhalt** dieses Ordners hochladen (mit dem versteckten Ordner `.github`), Branch `main`.
3. Im Repository: Settings → Pages → Source: **GitHub Actions**.
4. Unter "Actions" den Lauf abwarten (ggf. "Run workflow"). Danach steht dort die Adresse.

## Gut zu wissen
- Der Spielstand liegt im Browser des Tablets. Wer die Browserdaten löscht, verliert ihn.
- Tageslimit und Brutzeiten richten sich nach der Uhr des Geräts.
- Wesen und Namen: `src/data.js`. Zeiten, Glitzer-Chance, Wandstärke: `src/data.js` und `src/logic.js`.
