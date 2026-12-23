# Arbeitsweise in diesem Repository

- Das Spiel ist auf Deutsch. Texte im Spiel sind kurz, freundlich und duzen.
- Jede neue Funktion bekommt einen eigenen Zweig und einen eigenen Pull Request nach `main`. Nach bestandenen Tests wird er selbst zusammengeführt, und zwar mit "Squash and merge", damit jede Neuerung genau ein Commit ist.
- Jede Neuerung bekommt einen Eintrag in `js/neu.js` und wird im Code mit `Neu.on('schlüssel')` abgefragt. So lässt sie sich im Spielmenü unter „Neuerungen“ ausschalten. Ausgeschaltet muss alles wieder wie vorher funktionieren, das gehört zu den Tests.
- Neuerungen bleiben voneinander unabhängig: eigene Datei, wo es geht, und Einbindungen in vorhandene Dateien auf eigenen Zeilen. So lässt sich jede einzeln zurücknehmen.
- Spielstände müssen weiter ladbar bleiben, auch nach dem Zurücknehmen einer Neuerung. Neue Felder im Spielstand sind immer optional und bekommen beim Laden einen Standardwert.
- `main` ist sofort live auf GitHub Pages. Neue Dateien gehören auch in die Liste `FILES` in `sw.js`, sonst fehlen sie ohne Internet.
- Das Spiel bleibt ohne Build-Schritt. `js/data.js`, `js/genetics.js` und `js/game.js` kommen ohne Grafik aus und lassen sich mit Node testen.
