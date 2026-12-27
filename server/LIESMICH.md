# Online-Variante

Konten, zentrale Spielstände und die gemeinsame Welt: Markt, Turniere zwischen Spielern und Zuchtgemeinschaften. **Nicht Teil des veröffentlichten Spiels**, dieser Zweig wird nur zusammengeführt, wenn das ausdrücklich gewünscht ist.

| Datei | Zweck |
|---|---|
| `api/index.php` | Konten und Spielstände, ab PHP 8.0 mit MariaDB ab 10.5 oder MySQL 8. Legt fehlende Tabellen selbst an |
| `api/welt.php` | Online-Hof, Postfach, Markt, Turniere, Zuchtgemeinschaften |
| `seiten/` | „Konto löschen“ im Browser (verlangt Google Play) und ein Entwurf für den Datenschutz |
| `zugang.beispiel.php` | Vorlage für die Zugangsdaten. Die echte Datei liegt neben `httpdocs` in `pferdehof-geheim/zugang.php` |
| `pruefen.php` | Prüfseite: Ist der Server bereit? Danach löschen |
| `test.js`, `test_welt.js` | 59 und gut 110 Prüfungen, nur gegen eine Testdatenbank |
| `../js/online.js`, `../js/welt.js`, `../js/weltui.js` | Abgleich, Regeln und Oberfläche im Spiel |
| `../werkzeug/bauen.js` | Baut die verkleinerte Fassung für Webseite und App |
| `../app/` | Gerüst für die Android-App |

## Aufbau auf dem Server

```
pferdehof-geheim/zugang.php
httpdocs/ponyhof/            Inhalt von dist/web (Spiel, api, Seiten)
```

Aktualisieren: neue Dateien über die alten kopieren, `zugang.php` bleibt. Neue Tabellen entstehen beim ersten Aufruf, vorhandene Konten bleiben erhalten.

## Regeln in Kürze

**Turniere:** alle acht Stunden eine Runde (6, 14 und 22 Uhr Winterzeit, im Sommer eine Stunde später). Je Hof und Disziplin ein Pferd, Klasse frei wählbar. In der Klasse werden Gruppen bis acht nach Stärke gebildet. Wer Platz 1 bis 3 erreicht und dabei mindestens ein Pferd schlägt, startet mit diesem Pferd in dieser Disziplin nur noch in höheren Klassen. Das hängt am Pferd und gilt auch nach einem Verkauf. Kleine Gruppen füllen echte Ritte der letzten 14 Tage auf, bei großem Abstand gibt es eine Vorgabe.

**Markt:** Verkauf, Auktion (24 Stunden, geheimes Höchstgebot), Decken (zehn Portionen, Hengst bleibt zu Hause), Leihe und Beritt (zwei Jahreszeiten, höchstens sieben Tage), Gesuche. Ab dem zweiten Hofjahr, Preise nur im Rahmen des Schätzwerts, 5 % Gebühr.

**Zuchtgemeinschaft:** zwei bis fünf Höfe mit Einladungscode, Hengststation, alle zwei Wochen ein gewähltes Zuchtziel, Zuchtbuch mit Ehrentafel, gemeinsame Kasse.

Alle Zahlen stehen oben in `welt.php` und lassen sich in der Tabelle `regel` ändern, ohne neue Fassung des Spiels.

## Grundsätze

- Gespielt und gespeichert wird immer zuerst auf dem Gerät. Ohne Netz geht alles weiter und wird später nachgeholt.
- Was andere betrifft, wird zusammen mit dem neuen Spielstand in einem Schritt gespeichert. Entweder beides oder nichts.
- Pferde und Taler für andere liegen im Postfach, bis deren Spielstand den Empfang bestätigt. So kommt alles genau einmal an.
- Fristen brauchen keinen Zeitplan beim Hoster, der nächste Aufruf schließt sie ab.
- Keine E-Mail-Adresse. Wer das Passwort vergisst, braucht den Notfallcode.
- Passwörter (Argon2id), Notfallcodes und Anmeldeschlüssel liegen nur als Prüfwert in der Datenbank.

## Was der Server prüft und was nicht

Er verhindert: fremde oder verdoppelte Pferde, doppelte Käufe, Preise außerhalb des Rahmens, zweite Starts, Starts in zu niedriger Klasse, unmögliche Gen- und Anlagewerte, Schulden durch Käufe.

Er vertraut noch darauf, dass das Spiel ehrlich rechnet: Stärke, Schätzwert, Taler im eigenen Hof und Zucht. Wer das Programm auf seinem Gerät verändert, kann hier schummeln. **Unter Freunden genügt das. Bevor Fremde mitspielen, muss der Server selbst rechnen.** Die Regeldateien laufen ohne Grafik auch unter Node, der Weg steht im Konzept (Zweig `online-konzept`).

## Noch offen aus dem Konzept

Rollen in der Gemeinschaft, Patenschaften, Hofbesuche, Einsteigerhalle bei Auktionen, Auf- und Abstieg zwischen Ligen, Hinweise auf Zweitkonten, eine Seite zum Bearbeiten gemeldeter Namen (sie stehen in der Tabelle `hinweis`).

## Testen

```
node server/test.js http://localhost:8399/ponyhof/api/index.php
node server/test_welt.js http://localhost:8399/ponyhof/api/index.php /pfad/pferdehof-geheim/zugang.php
```
