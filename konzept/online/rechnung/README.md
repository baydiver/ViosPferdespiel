# Rechnungen zum Online-Konzept

Benötigt nur Node. Die Skripte benutzen die echten Regeln aus `js/`, verändern dort aber nichts.

- `hof.js`: der Testspieler
- `sammeln.js TYP LÄUFE JAHRE [PREISGELD]`: spielt Höfe durch, eine Zeile je Hof. `TYP` ist `gemuetlich`, `normal` oder `ehrgeizig`
- `auswertung.js`: rechnet Turniere, Zucht, Kaufkraft und Preisgelder durch
- `lang.js`, `auswertung_lang.js`: Höfe über 60 Jahre ohne jede Tempogrenze, Turniere zwischen Viel- und Wochenendspielern, reines Weiterklicken
- `daten.jsonl`, `daten_preise.jsonl`: die gesammelten Höfe
- `ergebnis.txt`, `ergebnis_lang.txt`: Ausgaben der Auswertungen

Die Ergebnisse schwanken von Lauf zu Lauf um wenige Prozentpunkte, weil gewürfelt wird.
