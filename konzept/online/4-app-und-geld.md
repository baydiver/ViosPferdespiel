# 4. App, Kosten und Rechtliches

Preise und Regeln: Stand der Recherche Dezember 2026. Vor einer Entscheidung bitte auf den verlinkten Seiten prüfen.

## Browser oder App?

| Weg | Kosten | Aufwand | Bemerkung |
|---|---|---|---|
| **Webseite zum Installieren** (wie jetzt) | 0 € | Keiner | Läuft auf Android, iPhone und PC, Updates sofort |
| **Google Play** | [25 US-Dollar einmalig](https://support.google.com/googleplay/android-developer/answer/6112435?hl=en) | Mittel | Dieselbe Webseite in einer App-Hülle, ein Programm für beides |
| **APK zum Herunterladen**, etwa über GitHub | 0 € | Mittel | Google verlangt künftig auch hier geprüfte Entwickler |
| **Apple App Store** | [99 US-Dollar im Jahr](https://developer.apple.com/programs/whats-included/) | Hoch | Reine Webseiten-Hüllen lehnt Apple oft ab |

**Vorschlag:** Webseite behalten. Google Play kommt dazu, wenn das Spiel für Fremde geöffnet wird. Apple erst bei echter Nachfrage, bis dahin geht dort „Zum Home-Bildschirm“.

### Was dabei zu beachten ist

- **Google Play:** Neue private Entwicklerkonten müssen vorab einen [Test mit mindestens zwölf Personen über 14 Tage](https://support.google.com/googleplay/android-developer/answer/14151465?hl=en) machen. Freunde aus Stufe 2 bis 4 können das übernehmen.
- **Eigene Domain nötig:** Die Hülle öffnet die Webseite nur dann ohne Adressleiste, wenn dort ein [Nachweis im Hauptverzeichnis der Domain](https://developer.android.com/develop/ui/views/layout/webapps/guide-trusted-web-activities-version2) liegt. Bei `baydiver.github.io` ginge das nur über ein zusätzliches Projekt. Eine eigene Domain ist einfacher und macht unabhängig von GitHub. **Achtung:** Spielstände im Browser hängen an der Adresse, vor einem Umzug muss man sie sichern oder zentral gespeichert haben.
- **APK außerhalb von Google Play:** Google führt eine [Prüfung aller Entwickler](https://support.google.com/android-developer-console/answer/16561738?hl=en) ein, seit September 2026 in vier Ländern, weltweit ab 2027. Für Hobbyprojekte gibt es ein [kostenloses Konto für bis zu 50 Geräte](https://support.google.com/android-developer-console/answer/16604405?hl=en).
- **Apple:** Apps müssen laut [Richtlinie 4.2](https://developer.apple.com/app-store/review/guidelines/) mehr sein als eine verpackte Webseite.

## Laufende Kosten

| Posten | Unter Freunden | Offen für alle |
|---|---|---|
| Spiel ausliefern | 0 €, GitHub Pages | 0 €, solange es reicht |
| Server und Datenbank | Vorhandener Webhoster | Kleiner Mietserver, etwa 5 bis 10 € im Monat |
| Domain | Unterdomain vorhanden | Etwa 1 bis 2 € im Monat |
| Sicherungen | Beim Hoster meist dabei | 1 bis 2 € im Monat |
| **Summe** | **voraussichtlich 0 € zusätzlich** | **etwa 7 bis 14 € im Monat** |

Serverpreise schwanken gerade. Bei Hetzner soll der kleinste Tarif 2026 [von 2,99 auf 5,49 € gestiegen](https://www.bitdoze.com/de/hetzner-cloud-guenstige-tarife/) und zeitweise nicht bestellbar gewesen sein. Domain und Sicherung sind meine Schätzung.

**GitHub Pages** hat eine [weiche Grenze von 100 GB im Monat](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits). Das Spiel ist rund 3 MB groß, das reicht für etwa 30.000 vollständige Ladevorgänge. Ein Online-Shop oder ein kostenpflichtiger Dienst [ist dort nicht erlaubt](https://docs.github.com/en/site-policy/github-terms/github-terms-for-additional-products-and-features), Spendenknöpfe schon.

## Unterstützung durch Spieler

**GitHub Sponsors** passt gut:
- Bei privaten Unterstützern [behält GitHub nichts ein](https://docs.github.com/en/sponsors/getting-started-with-github-sponsors/about-github-sponsors), bei Firmen bis zu 6 %.
- Deutschland gehört zu den [unterstützten Ländern](https://docs.github.com/en/site-policy/github-terms/github-sponsors-additional-terms).
- Nachteil: Wer unterstützen will, braucht ein GitHub-Konto. Für Spieler ohne Technikbezug ist das eine Hürde.

**Regeln, die ich fest einplanen würde:**
- Unterstützung bringt **nie** einen Vorteil im Spiel, höchstens ein Dankeschön am Hofschild.
- Im Spiel steht, was der Server kostet und wie viel davon gedeckt ist.
- Keine Werbung, keine Käufe im Spiel.

Bei fünf Unterstützern mit je 2 € im Monat wäre ein kleiner Server ungefähr bezahlt. Einnahmen können steuerlich relevant sein.

## Ein Spiel oder ein Klon?

| | Ein Spiel, zwei Modi | Eigener Klon |
|---|---|---|
| Neue Rassen, Szenen, Fehlerbehebungen | Einmal | Doppelt |
| Regeln je Modus verschieden | Möglich, über Einstellungen | Völlig frei |
| Risiko für den bisherigen Hof | Gering, eigener Spielstand | Keines |
| Eigener Auftritt im Store | Nein | Ja |

**Vorschlag:** Ein Spiel. Ein Klon lohnt sich erst, wenn sich die Regeln deutlich auseinanderentwickeln oder das Online-Spiel ein eigenes Publikum bekommt.

## Rechtliches (keine Rechtsberatung)

- **Impressum:** Rein private Seiten brauchen keins. Die Schwelle ist aber [niedrig und hängt nicht am Geldverdienen](https://www.ihk-muenchen.de/ratgeber/recht/internetrecht/impressum/). Sammelt man für eigene Zwecke Spenden, spricht das eher für die Pflicht. Spätestens bei Öffnung für alle oder mit Sponsoring einplanen. Dann stehen Name und Anschrift öffentlich.
- **Datenschutzerklärung:** Nötig, sobald Konten gespeichert werden.
- **Kinder:** Stützt man sich auf eine Einwilligung, müssen in Deutschland [unter 16 Jahren die Eltern zustimmen](https://www.dr-datenschutz.de/anforderungen-an-die-einwilligung-von-kindern-nach-der-dsgvo/). Je weniger Daten, desto einfacher. Deshalb keine E-Mail, kein Chat, keine Klarnamen.
- **Konto löschen** muss jederzeit im Spiel möglich sein. Gezüchtete Pferde bleiben anonym im Stammbaum anderer Höfe.

Vor der Öffnung für Fremde sollte jemand Fachkundiges kurz darüberschauen.
