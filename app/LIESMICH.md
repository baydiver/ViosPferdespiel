# Android-App

Gerüst mit [Capacitor](https://capacitorjs.com): Das Spiel liegt vollständig in der App, über das Netz läuft nur der Server für Konten und gemeinsame Welt. Geprüft ist bisher, dass die Spieldateien gebaut werden und der Server Aufrufe aus der App annimmt. **Eine fertige App-Datei ist noch nicht gebaut.**

1. `appId` in `capacitor.config.json` festlegen, zum Beispiel nach der eigenen Domain (`de.meinedomain.pferdehof`). Nach der ersten Veröffentlichung lässt sie sich nicht mehr ändern.
2. In `zugang.php` auf dem Server die App freigeben: `'herkunft' => ['https://localhost'],`
3. Spieldateien bauen: `npm install --prefix werkzeug` und `node werkzeug/bauen.js --app --server https://meine-adresse/api/index.php`
4. Im Ordner `app`: `npm install`, `npx cap add android`, `npx cap sync android`, dann in Android Studio öffnen.

## Was Google Play verlangt

- Datenschutzerklärung unter einer öffentlichen Adresse (Entwurf: `server/seiten/datenschutz-entwurf.html`)
- Konto löschen in der App und zusätzlich über eine Internetseite (`server/seiten/konto-loeschen.html`)
- bei neuen privaten Entwicklerkonten ein Test mit mindestens zwölf Personen über 14 Tage

## Vor der Veröffentlichung bedenken

- Das Spiel braucht keine Webseite zum Spielen, aber eine Adresse für den Server und die beiden Seiten oben.
- Was in der App steckt, lässt sich untersuchen, auch verkleinert. Geheim bleibt nur, was auf dem Server läuft.
- three.js (MIT), die Schriften (OFL) und die Geräusche (CC BY und CC0) dürfen in einer App mit geschlossenem Quellcode verwendet werden, die Namen müssen genannt bleiben. Im Spiel stehen die Geräusche unter „Ton“.
