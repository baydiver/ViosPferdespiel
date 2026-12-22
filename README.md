# ViosPferdespiel

**Pferde züchten:** ein Pferdezuchtspiel für den Browser in gezeichneter 3D-Grafik. Hof ausbauen, Rassen und Farben züchten, trainieren, bei Schauen und Prämierungen starten und mit den Nachbarn handeln.

## Starten

Das Spiel braucht keine Installation und keinen Build-Schritt.

- `index.html` im Browser öffnen, oder
- im Ordner `python3 -m http.server` starten und `http://localhost:8000` aufrufen.

Der Spielstand liegt im Browser (localStorage). Als Claude-Artefakt wird er zusätzlich im Konto gespeichert.

## Aufbau

| Datei | Inhalt |
| --- | --- |
| `js/data.js` | Rassen, Kreuzungen, Farbgene, Disziplinen, Nachbarn, Gebäude, Ziele |
| `js/genetics.js` | Vererbung, Farbnamen, Aussehen, Farbvorschau |
| `js/game.js` | Spielregeln: Zeit, Zucht, Markt, Leihe, Personal, Schauen, Kasse (ohne Grafik) |
| `js/ink.js` | Zeichen-Renderer: Tuschelinien, Schraffur, Papier |
| `js/horse3d.js` | Pferdemodell, Fell und Bewegungen |
| `js/world.js` | Hof, Gebäude, Turnierplatz, Kamera |
| `js/ui.js` | Oberfläche, Dialoge, Speichern |
| `js/three.min.js` | three.js r160 (MIT-Lizenz) |

Neue Rassen, Gebäude oder Nachbarn lassen sich meist allein in `js/data.js` ergänzen. Ein neues Gebäude braucht dazu eine Figur in `W.setYard` in `js/world.js` und seine Wirkung in `js/game.js`.
