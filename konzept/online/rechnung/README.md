# Rechnungen zum Online-Konzept

Benötigt nur Node. Die Skripte benutzen die echten Regeln aus `js/`, verändern dort aber nichts.

- `hof.js`: der Testspieler
- `sammeln.js TYP LÄUFE JAHRE [PREISGELD]`: spielt Höfe durch, eine Zeile je Hof. `TYP` ist `gemuetlich`, `normal` oder `ehrgeizig`
- `auswertung.js`: rechnet Tempo, Turniere, Zucht, Kaufkraft und Preisgelder durch
- `daten.jsonl`, `daten_preise.jsonl`: die gesammelten Höfe
- `ergebnis.txt`: Ausgabe der Auswertung

Die Ergebnisse schwanken von Lauf zu Lauf um wenige Prozentpunkte, weil gewürfelt wird.
