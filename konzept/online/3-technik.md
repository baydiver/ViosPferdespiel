# 3. Technik

## Ausgangslage

Das Spiel besteht aus einfachen Dateien ohne Bauschritt. Die Regeln (Zucht, Turnier, Wirtschaft) sind von der Grafik getrennt und laufen auch ohne Browser. Darauf beruhen die Rechnungen in diesem Ordner, und darauf kann ein Server aufbauen.

Die Fassung als Claude-Artefakt darf keine fremden Server ansprechen. **Online gibt es daher nur auf der Webseite und in einer App.**

## Zwei Ausbaustufen des Servers

| | **A: Webhoster** (PHP und MySQL) | **B: Eigener kleiner Server** (Node und MySQL) |
|---|---|---|
| Reicht für | Stufe 1 bis 4 unter Freunden | Alles, auch mit Fremden |
| Regeln | Server prüft auf Plausibilität | Server rechnet selbst, mit denselben Dateien wie das Spiel |
| Schummeln | Für Geübte möglich | Sehr schwer |
| Pflege | Macht der Hoster | Updates und Sicherungen selbst |
| Kosten | Vermutlich im vorhandenen Paket enthalten | Einige Euro im Monat |

**Vorschlag:** Mit A anfangen. Datenbank und Schnittstelle bleiben beim Wechsel zu B gleich, nur das Programm dazwischen wird ausgetauscht. Wechseln, bevor Fremde miteinander handeln.

## Aufbau

```
Webseite oder App  ──HTTPS──►  kleines Programm (PHP, später Node)  ──►  MySQL
  Spiel wie heute                Anmeldung, Prüfung, Buchungen             siehe schema.sql
```

Das Spiel spricht nie direkt mit der Datenbank. Deren Zugangsdaten stehen nur in einer Datei auf dem Server, nie im öffentlichen Projekt.

## Schnittstelle

| Stufe | Aufruf | Zweck |
|---|---|---|
| 1 | `POST /konto`, `POST /anmelden`, `POST /abmelden`, `DELETE /konto` | Konto |
| 1 | `GET /spielstand`, `PUT /spielstand/{platz}`, `DELETE /spielstand/{platz}` | Zentral speichern |
| 2 | `POST /hof`, `GET /hof`, `POST /hof/jahreszeit` | Online-Hof |
| 2 | `GET /turnier`, `POST /turnier/{id}/start`, `GET /turnier/{id}/ergebnis` | Turniere |
| 3 | `GET /markt`, `POST /angebot`, `POST /angebot/{id}/kaufen`, `POST /angebot/{id}/bieten` | Handel |
| 4 | `POST /gemeinschaft`, `POST /gemeinschaft/beitreten`, `GET /gemeinschaft` | Zuchtgemeinschaft |

Für Stufe 1 ist im Spiel schon eine Andockstelle vorhanden: `js/plaetze.js` kann Spielstände statt im Gerät an einem anderen Ort ablegen.

## Damit nichts verloren geht oder doppelt da ist

- **Pferd und Taler wechseln in einem Schritt.** Entweder beides gelingt oder nichts.
- **Jeder Vorgang hat eine Nummer.** Bricht das Netz ab und das Spiel sendet erneut, zählt er nur einmal.
- **Taler werden beim Bieten zurückgelegt**, damit niemand mehr bietet, als er hat.
- **Jeder Stand hat eine laufende Nummer.** Spielt man auf zwei Geräten, wird der neuere nicht überschrieben, sondern das Spiel fragt nach.
- **Tägliche Sicherung** und ein Kontobuch, mit dem sich jeder Fehler nachvollziehen lässt.

Der [Datenbankentwurf](schema.sql) ist in einer MariaDB angelegt und geprüft: Ein sechstes Mitglied oder eine doppelte Buchung werden schon dort abgewiesen.

## Schutz vor Schummeln

| Risiko | Stufe A | Stufe B |
|---|---|---|
| Taler oder Pferde erfinden | Grenzen je Jahreszeit, Kontobuch | Unmöglich, der Server rechnet |
| Zufall wiederholen, bis das Fohlen passt | Ergebnis wird sofort zentral gespeichert, kein Zurückladen | Server würfelt |
| Hilfsprogramm fürs Tippen | Wirkung höchstens 5 % | Ebenso |
| Programm, das Jahreszeiten durchklickt | Bringt kein Geld, siehe [Balancing](2-balancing.md) | Ebenso |
| Zweitkonten | Einladungscode, Handel erst ab dem 2. Hofjahr | Dazu Preisgrenzen und Hinweise bei auffälligen Paaren |

## Reicht die Leistung?

Gemessen auf einem Kern dieses Testrechners:

- Eine Jahreszeit eines Hofs im 12. Jahr dauert samt Laden und Speichern knapp 50 Millisekunden, das sind etwa **20 je Sekunde**.
- Es gibt keine Grenze für Jahreszeiten. Selbst wenn 1.000 Spieler täglich je 40 spielen, sind das rund 33 Minuten Rechenzeit **am Tag** auf einem Kern.
- Aufrufe eines Hofs werden nacheinander bearbeitet. Das ist keine Begrenzung, es verhindert nur, dass sich zwei Geräte in die Quere kommen.
- Ein Spielstand ist als JSON rund 100.000 Zeichen groß. Das gepackte Format aus dem Spiel schaffte in früheren Messungen etwa ein Drittel davon. 1.000 Höfe brauchen also grob 35 bis 100 MB.

Ein kleiner Server genügt lange. Eng wird es eher bei der Zeit für Betreuung und Meldungen.

**Turniere und Auktionen beenden:** Beim Webhoster per Zeitplan (Cronjob) oder ohne ihn, indem der nächste Aufruf fällige Ereignisse abschließt.

## Konten ohne E-Mail

Vorschlag: Name, Passwort und ein **Notfallcode**, den man sich einmal aufschreibt. Keine E-Mail-Adresse, also weniger persönliche Daten und kein Mailversand. Nachteil: Wer Passwort und Code verliert, kommt nicht mehr hinein. Der lokale Spielstand auf dem Gerät bleibt davon unberührt.

## Was ich zum Start brauche

1. Name des Hosters und PHP-Version (im Kundenbereich ablesbar)
2. Ob MySQL oder MariaDB, und welche Version
3. Die Adresse, unter der das Programm liegen soll, zum Beispiel eine Unterdomain

**Keine Passwörter in den Chat.** Die Zugangsdaten trägst du selbst in eine Datei auf dem Server ein, ich liefere die Vorlage und eine Anleitung.
