# Online-Konto

Konten und zentrale Spielstände für „Pferde züchten“. **Noch nicht im veröffentlichten Spiel**, dieser Branch wird erst zusammengeführt, wenn das ausdrücklich gewünscht ist.

| Datei | Zweck |
|---|---|
| `api/index.php` | Das ganze Server-Programm, ab PHP 8.0 mit MySQL oder MariaDB. Legt fehlende Tabellen selbst an |
| `zugang.beispiel.php` | Vorlage für die Zugangsdaten. Die echte Datei liegt neben `httpdocs` in `pferdehof-geheim/zugang.php` |
| `pruefen.php` | Prüfseite: Ist der Server bereit? Danach löschen |
| `test.js` | 59 Prüfungen für Server und Abgleich, nur gegen eine Testdatenbank |
| `../js/online.js` | Anmeldung und Abgleich im Spiel |

## Aufbau auf dem Server

```
pferdehof-geheim/zugang.php
httpdocs/ponyhof/            das Spiel (index.html, js, css, img, sw.js, manifest.webmanifest)
httpdocs/ponyhof/api/        index.php aus server/api
```

## Grundsätze

- Gespielt und gespeichert wird immer zuerst auf dem Gerät. Ohne Netz geht alles weiter und wird später nachgeholt.
- Jeder Hof im Konto hat eine laufende Nummer. Hat ein anderes Gerät dazwischen gespeichert, wird nichts überschrieben, das Spiel fragt nach und hebt den anderen Stand als Kopie auf.
- Keine E-Mail-Adresse. Wer das Passwort vergisst, braucht den Notfallcode.
- Passwörter (Argon2id), Notfallcodes und Anmeldeschlüssel liegen nur als Prüfwert in der Datenbank.
- Fehlversuche werden gebremst. Von der Adresse des Absenders wird nur ein Prüfwert gespeichert, der nach höchstens einer Stunde nicht mehr gilt.
- Der Handel zwischen Spielern kommt später, siehe Branch `online-konzept`.

## Testen

`node server/test.js http://localhost:8399/ponyhof/api/index.php`
