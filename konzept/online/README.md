# Konzept: gemeinsam online spielen

**Stand:** Entwurf, 27. Dezember 2026. Liegt nur auf dem Branch `online-konzept`, im Spiel ist nichts davon enthalten, und das bleibt so, bis es ausdrücklich gewünscht ist.

**Festgelegt:** Im Mehrspieler-Modus darf jeder beliebig viele Jahreszeiten am Tag spielen. Es gibt keine Grenze, keinen Vorrat und keine Wartezeit.

Dieses Papier beschreibt, wie aus dem Pferdezuchtspiel ein Spiel mit echten Mitspielern werden kann: Handel, Auktionen, Decken und Leihen, Zuchtgemeinschaften und Turniere. Der Schwerpunkt liegt auf der Frage, wie jemand im 3. Hofjahr und jemand im 12. Hofjahr sinnvoll zusammen spielen. Dazu habe ich mit den echten Spielregeln gerechnet (Ordner `rechnung`).

| Datei | Inhalt |
|---|---|
| [1-spiel.md](1-spiel.md) | Was man online tun kann und nach welchen Regeln |
| [2-balancing.md](2-balancing.md) | Die Rechnungen und was daraus folgt |
| [3-technik.md](3-technik.md) | Server, Datenbank, Schutz vor Schummeln |
| [4-app-und-geld.md](4-app-und-geld.md) | App, Kosten, Sponsoring, rechtliche Punkte |
| [schema.sql](schema.sql) | Entwurf der Datenbank |

## Das Wichtigste in Kürze

1. **Ein Spiel, zwei Arten von Höfen.** Der bisherige Hof bleibt, wie er ist: offline, unbegrenzt schnell, frei kopierbar. Daneben gibt es einen Online-Hof als eigenen Spielstand. Er startet neu, damit niemand Pferde oder Taler aus einem veränderten Spielstand mitbringt.
2. **Unbegrenzt spielen, und es bleibt trotzdem fair.** Die Stärke der Pferde wächst nur etwa bis ins 12. bis 16. Hofjahr, danach pendelt sie auf hohem Niveau. Ein Vielspieler ist also früher dort, läuft aber nicht davon. Nach 30 Tagen gewinnen Wochenend-, Feierabend- und Vielspieler in der Rechnung annähernd gleich oft, wenn genug mitmachen oder eine Vorgabe gilt.
3. **Turniere nach der Stärke des Pferdes einteilen, nie nach dem Alter des Hofs.** Treten alle zusammen an, gewinnen junge Höfe in der Rechnung kein einziges Mal. In Gruppen nach Stärke gewinnen sie genau so oft, wie es ihrem Anteil entspricht.
4. **Hilfe von Großen ist erwünscht und ungefährlich.** Ein Hengst von einem Hof im 24. Jahr hebt das Fohlen einer Stute aus Jahr 3 auf das Niveau des großen Hofs. Trainiert werden muss es trotzdem selbst.
5. **In Zuchtgemeinschaften zählt der eigene Fortschritt.** Punkte gibt es für Fohlen, die besser sind als die letzten fünf desselben Hofs. Das gelingt in Jahr 3, 12 und 24 gleich oft.
6. **Mit Turnieren anfangen, nicht mit dem Handel.** Dabei wechselt nichts den Besitzer, Fehler richten also keinen Schaden an.

## Was du entscheiden müsstest

| Frage | Mein Vorschlag | Warum |
|---|---|---|
| Ein Spiel oder ein eigener Klon? | Ein Spiel mit Online-Hof als zweitem Modus | Jede Verbesserung müsste sonst doppelt gebaut werden. Trennen kann man später immer noch, wieder zusammenführen kaum |
| Mit wem zuerst? | Freunde mit Einladungscode | Ohne Moderation und ohne Fremde lassen sich Regeln in Ruhe ausprobieren |
| Welcher Server? | Dein Webhoster für Konten und Spielstände. Vor dem Handel mit Fremden ein kleiner gemieteter Server | Nur dort laufen die echten Spielregeln, siehe [3-technik.md](3-technik.md) |
| Geld verdienen? | Nein, nur freiwillige Unterstützung ohne Spielvorteil | Hält das Spiel fair und rechtlich einfach |

## Fahrplan

Jede Stufe ist für sich nutzbar. Man kann nach jeder aufhören.

| Stufe | Inhalt | Weiter, wenn |
|---|---|---|
| 0 | Entscheidungen oben, Zugang zum Webhoster | PHP-Version und Datenbank bekannt |
| 1 | Konto mit Name und Passwort, alle Spielstände zentral | Zwei Geräte laufen eine Woche ohne Verlust |
| 2 | Online-Hof und Turniere zwischen Freunden | Regelmäßig mindestens vier Starter |
| 3 | Decken, Verleihen, Verkaufen, Auktionen | Keine Pferde doppelt oder verschwunden |
| 4 | Zuchtgemeinschaften mit zwei bis fünf Höfen | Mindestens zwei Gemeinschaften aktiv |
| 5 | Öffnung für alle: Server mit den echten Regeln, Meldefunktion, Rechtstexte, App im Store | Eigene Entscheidung |
