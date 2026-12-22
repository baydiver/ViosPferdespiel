# ViosPferdespiel

**Pferde züchten:** ein Pferdezuchtspiel für den Browser in gemalter 3D-Grafik. Hof ausbauen, Rassen und Farben züchten, trainieren, bei Schauen und Prämierungen starten und mit den Nachbarn handeln.

## Starten

Das Spiel braucht keine Installation und keinen Build-Schritt.

- `index.html` im Browser öffnen, oder
- im Ordner `python3 -m http.server` starten und `http://localhost:8000` aufrufen.

Der Spielstand liegt im Browser (localStorage). Als Claude-Artefakt wird er zusätzlich im Konto gespeichert.

## So funktioniert es

- **Farben und Abzeichen** entstehen bei jedem Pferd neu und werden nach den Mendelschen Regeln vererbt. Zwei Füchse bekommen nur Füchse, ein Schimmelfohlen braucht einen Schimmel als Elternteil, zwei Träger der Rahmenscheckung lassen sich nicht anpaaren. Die Fohlen-Vorschau rechnet die Wahrscheinlichkeiten genau aus.
- **Pferdekörper** sind nach echten Pferden geformt: geschwungener Hals, tief ansetzende Halswirbelsäule, Weidehaltung, gelenkige Beine. Mähnen wachsen aus dem Mähnenkamm, folgen Schwerkraft und Fahrtwind und liegen am Hals an.
- **Rassen** unterscheiden sich in Körperbau und Eignung. Kaltblüter ziehen gut und springen schlecht, Vollblüter sind schnell und ziehen schlecht.
- **Zeit:** Das Spiel beginnt im Frühling von Jahr 0. Jede Runde ist eine Jahreszeit, vier sind ein Jahr. Stuten tragen rund elf Monate, rossen im Winter nicht, und Fohlen bleiben ein halbes Jahr bei der Mutter.
- **Training** besteht aus zehn Aufgaben. Perfekte Treffer zählen mehr als doppelt so viel wie gute, perfekte Serien geben bis zu 30 % extra, ohne Mitmachen gibt es nichts. Autotraining kostet eine Kleinigkeit statt Kraft und wirkt halb so gut wie eine perfekte Einheit.
- **Wert:** Der Schätzwert steigt mit Ausbildung, Erfolgen und Vertrauen und ändert sich mit Alter, Nachfrage und Jahreszeit. Jedes Pferd zeigt seinen Wertverlauf.
- **Verkaufen und Verleihen:** Den Preis legt man selbst fest. Nachbarn bieten zwischen 75 % und ganz selten 150 % vom Schätzwert. Man kann bis zu fünfmal mehr verlangen, aber bei einer Ablehnung ist das Angebot weg. Jedes Pferd geht nur an einen: Mit der Zusage entfallen alle anderen Anfragen. Verliehene Stuten sind ein halbes Jahr weg, Hengste eine Jahreszeit, tragende Stuten lassen sich nur verkaufen.
- **Auktionen** laufen in Bieterrunden, als Verkäufer oder als Bieter.

## Aufbau

| Datei | Inhalt |
| --- | --- |
| `js/data.js` | Rassen, Kreuzungen, Farbgene, Disziplinen, Nachbarn, Gebäude, Ziele |
| `js/genetics.js` | Vererbung, Farbnamen, Aussehen, Farbvorschau |
| `js/game.js` | Spielregeln: Zeit, Zucht, Markt, Leihe, Personal, Schauen, Kasse (ohne Grafik) |
| `js/ink.js` | Mal-Renderer: Sonnen- und Himmelslicht, Schattenkarten, Verschattung in Winkeln, Pinselstrich, Luftperspektive |
| `js/horse3d.js` | Pferdemodell, Fell und Bewegungen |
| `js/world.js` | Hof, Gebäude, Turnierplatz, Kamera |
| `js/ui.js` | Oberfläche, Dialoge, Speichern |
| `js/three.min.js` | three.js r160 (MIT-Lizenz) |

Neue Rassen, Gebäude oder Nachbarn lassen sich meist allein in `js/data.js` ergänzen. Ein neues Gebäude braucht dazu eine Figur in `W.setYard` in `js/world.js` und seine Wirkung in `js/game.js`.
