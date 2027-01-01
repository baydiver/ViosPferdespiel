# ViosPferdespiel

**Pferde züchten:** ein Pferdezuchtspiel für den Browser in gemalter 3D-Grafik. Hof ausbauen, Rassen und Farben züchten, trainieren, bei Schauen und Prämierungen starten und mit den Nachbarn handeln.

## Starten

Das Spiel braucht keine Installation und keinen Build-Schritt.

- `index.html` im Browser öffnen, oder
- im Ordner `python3 -m http.server` starten und `http://localhost:8000` aufrufen.

### Auf dem Android-Handy installieren

1. `https://baydiver.github.io/ViosPferdespiel/` auf dem Handy in Chrome öffnen.
2. Oben auf den grünen Knopf **App installieren** tippen. Fehlt er: Menü mit den drei Punkten → **Zum Startbildschirm hinzufügen** → **Installieren**.

Danach startet das Spiel wie eine App, auch ohne Internet. Ein vorhandener Hof zieht mit um: im alten Spiel über das Zahnrad **Spielstände**, dort **Mehr** und **Als Datei oder Code mitnehmen**, in der App **Spielstände** und **Aus Datei oder Code laden**.

Bis zu zwölf Spielstände liegen nebeneinander im Browser (localStorage), jeder mit eigenem Namen und eigenem Fotoalbum. Als Claude-Artefakt werden alle zusätzlich im Konto gespeichert.

## So funktioniert es

- **Farben und Abzeichen** entstehen bei jedem Pferd neu und werden nach den Mendelschen Regeln vererbt. Zwei Füchse bekommen nur Füchse, ein Schimmelfohlen braucht einen Schimmel als Elternteil, zwei Träger der Rahmenscheckung lassen sich nicht anpaaren. Die Fohlen-Vorschau rechnet die Wahrscheinlichkeiten genau aus.
- **Pferdekörper** sind nach echten Pferden geformt: breite Stirn, runde Ganaschen, geschwungener Hals, Weidehaltung, gelenkige Beine. Die Mähne läuft ohne Lücke vom Widerrist zwischen den Ohren hindurch bis in den Schopf, folgt Schwerkraft und Fahrtwind und liegt am Hals an.
- **Zuchtmerkmale** wie Fundament, Rassetyp, Hufe, Gang- und Sprintgen, Erbkrankheiten (WFFS, CA, PSSM1) und Sommerekzem vererben sich und bestimmen den Preis mit.
- **Raritäten** brauchen mehrere Gene zugleich und entstehen meist erst über Generationen. Der Zuchtbereich zeigt, welche Gene fehlen, welche Partner sie mitbringen und wie hoch die Chance ist.
- **Zuchtwerte** zeigen, was ein Pferd vererbt (100 ist der Durchschnitt). Zu jedem Zuchtziel werden passende Partner vorgeschlagen. Jede Saison kommen neue, zufällige Pferde und Hengste, alle mit Stärken und Schwächen.
- **Risiken in der Zucht:** Nicht jede Bedeckung klappt, Erbkrankheiten bleiben ohne Gentest verborgen, zwei Träger können ein Fohlen verlieren.
- **Junge Pferde** sind Wundertüten: Ihr Talent ist nur als Spanne bekannt und steht erst mit vier Jahren fest.
- **Ausbildung:** Dressur, Springen und Fahren in den Klassen E bis S. Jedes Pferd ist für einen Weg veranlagt, oft für einen zweiten, selten für alle drei.
- **Frische und Gesundheit:** Viel und einseitiges Training macht müde, Abwechslung und Pausen lohnen sich. Übermüdete Pferde verletzen sich eher, viele Pferde bleiben ihr Leben lang gesund.
- **Pflege und Beschäftigung:** Spielzeug, Leckerli, Ausritt, Solarium, Massage und Besonderheiten je Jahreszeit. Die Wirkung hängt von Stimmung und Charakter ab und kann ausbleiben oder danebengehen. Dazu gibt es sechs Futtersorten.
- **Wetter:** Jede Jahreszeit bringt ein anderes, von der Hitzewelle bis zum Matschwinter. Es wirkt auf Gras, Erholung, Training, Gesundheit, Besucher und den Turnierboden. Die Vorhersage stimmt meistens, Vorsorge mildert die Nachteile.
- **Hofhund und Stallkatze** kommen aus dem Tierheim, haben Charakter und eigenes Aussehen (Glückskatzen gibt es nur bei Kätzinnen). Hunde bewachen Tor und Sattelkammer und lernen Tricks, Katzen halten Mäuse vom Futter fern. Bis zu sechs Hunde und acht Katzen leben auf dem Hof.
- **Spielmenü** (Zahnrad oben): mehrere Spielstände anlegen, laden, kopieren, umbenennen und löschen, als kleine Datei oder Code mitnehmen, eigene Figur, Gestüt umbenennen, Ton.
- **Rückschläge:** Koliken, Krankheiten, Verletzungen und Schäden an den Anlagen kommen vor. Versicherung, Reparaturen, Kredit und Rückbau helfen. Sehr selten, bei aktiven Pferden mit rund 1,5 % im Jahr, ist eine Verletzung bei Training oder Turnier so schwer, dass ein Pferd nur noch Freizeitpferd sein kann. Müde Pferde trifft es öfter.
- **Gnadenhof:** Pferde sterben hier nicht. Ab 18 Jahren und als Freizeitpferd dürfen sie auf den Gnadenhof, mit 25 ziehen sie von selbst um. Dort kann man sie besuchen, und manchmal kommt Post.
- **Anlagen** bauen aufeinander auf, manche brauchen zuerst eine andere.
- **Weiden:** Land kaufen und verkaufen, Parzellen ruhen lassen, nachsäen. Benachbarte offene Parzellen werden zu einer großen Weide, mit einem Zaun dazwischen bleiben es getrennte Weiden. Jedes Pferd kann einer Weide zugeteilt werden, zum Beispiel Hengste und Stuten getrennt. Jede Weide wird für sich abgegrast. Gutes Gras spart Futter und hilft bei der Erholung.
- **Geräusche:** Hufe klappern im Takt der Gangart, der Hund bellt freundlich, die Katze schnurrt, dazu gelegentlich Vögel, Wind, Regen oder ein fernes Wiehern. Im Spielmenü gibt es getrennte Regler für Effekte und Hintergrund.
- **Kraft:** Sie wächst mit Wohnhaus, Stallstiefeln, Hofquad, Hoflader, Erfahrung und Freunden. Ein Tipp auf den Blitz zeigt, woher sie kommt und was noch möglich ist.
- **Nachbarn:** Freundschaften wachsen durch Besuche, Geschenke, Hilfe und das jährliche Hoffest und lassen nach, wenn man sich nicht kümmert. Freunde geben Rabatt, packen mit an und leihen Zuchtpferde umsonst.
- **Jungpferde:** Unter drei Jahren gibt es keinen Reiter, sondern Bodenarbeit, ab zwei Jahren auch Freispringen und Freilaufen.
- **Dranbleiben:** Was ein Pferd ein ganzes Jahr nicht übt, lässt danach langsam nach, Kondition schneller als Gelerntes. Ein Rest bleibt immer, und Zurückholen geht leichter als neu lernen. Bis 85 % hält auch das Autotraining ein Pferd in Übung, für die Spitzenform darüber trainiert oder startet man selbst.
- **Wünsche:** Nachbarn suchen bestimmte Pferde, kurzfristig, mittelfristig oder über drei bis fünf Jahre. Jede Jahreszeit kommen neue. Was man nicht annimmt, ist danach wieder weg. Bezahlt wird nur bei Erfolg, je schwieriger, desto mehr. Am meisten lohnt sich, was zum eigenen Hof passt.
- **Gasttrainer:** Zu Beginn jeder Jahreszeit bietet ein Trainer mit zufälligem Fach seinen Besuch an, für eine feste Gebühr und ein bis fünf Pferde, im Schnitt drei. Du sagst Ja oder Nein und wählst die Pferde aus.
- **Generationen:** Jede neue Generation aus eigener Zucht bringt einen Titel und einen Meisterpunkt. Damit bekommt eine voll ausgebaute Anlage eine Meisterstufe mit 10 % mehr Wirkung. Die Preise steigen von Stufe zu Stufe. Das perfekte Pferd gibt es nicht: Je besser die Eltern, desto schwerer wird jeder weitere Schritt.
- **Sponsoren:** Erfolgreiche Höfe bekommen Angebote von Firmen für Futter, Reitmode, Sattlerei, Reithelme, Trainingsgeräte, Tierklinik und Stallbau. Je Bereich gilt ein Vertrag über 1, 3 oder 5 Jahre. Sponsoren zahlen kaum Geld, sie machen etwas billiger oder besser, und jedes Jahr ist ein Ziel vereinbart.
- **Sicherheitsnetz:** Niemand verliert das Spiel an Schulden. Der Unterhalt richtet sich nach den Einnahmen, und wenn das Geld nicht reicht, springt die Genossenschaft ohne Zinsen ein. Nach einem Jahr ist Zahltag: Wer dann nicht zahlen kann, gibt ein Pferd oder eine Ausbaustufe ab.
- **Bauland:** Jedes Gebäude braucht Fläche, größere Stufen mehr. Neue Parzellen werden nach und nach teurer. Im Winter finden nur so viele Pferde Platz in den Hallen, wie sie fassen.
- **Spezialhallen:** Dressur-, Spring-, Fahr-, Lauf- und Jungpferdehalle. Jede weitere kostet mehr und braucht Bauland. Sie verbessern Training und Turnierleistung in ihrer Sparte, und das Training findet sichtbar in der Halle statt.
- **Fotos und Album:** Über die Kamera beim Pferd Fotos machen, frei drehen und zoomen, ins Album kleben, speichern oder teilen. Das Album bleibt auf dem Gerät und gehört nicht zum Spielstand.
- **Jahreswertung:** Neun Gestüte sammeln übers Jahr Punkte bei Turnieren, Körungen und in der Zucht. Zum Jahreswechsel gibt es Siegerehrung, Preisgeld und Pokale.
- **Ausritt:** Unter Pflege geht es ins Gelände, mit drei zufälligen Begegnungen und Entscheidungen. Je nach Jahreszeit wartet Bach, Apfelbaum, Neuschnee oder eine Galoppwiese. Auch Distanzritte führen durch den Wald.
- **Stallüberblick:** Pferde filtern, sortieren und als Liebling markieren. „Vergleichen“ stellt zwei Pferde nebeneinander, auch ein eigenes und ein Angebot vom Markt.
- **Wunschfohlen:** Farbe, Zeichnung, Stärke oder Rasse festlegen, und das Spiel zeigt die besten Paarungen mit Chance in Prozent. Kommt das Wunschfohlen zur Welt, steigt das Ansehen.
- **Gezielt suchen:** Nach Rasse, Stärke, Farbe und Geschlecht suchen, für Kauf, Auktion, Deckhengste und Leihstuten. Das Gesuch bleibt bestehen, bis du es löschst. Neue Angebote kosten ohne Suche jedes Mal 10 Taler, mit Suche 20 Taler und in derselben Jahreszeit jedes Mal das Doppelte.
- **Markt:** Wer in einem Jahr sehr viele Pferde abgibt, drückt seine eigenen Preise.
- **Kamera:** ziehen dreht rundum, zwei Finger oder die rechte Maustaste verschieben, Mausrad oder Finger zoomen. Pferde außerhalb des Bildes stehen als Schild am Rand, ein Tipp darauf führt hin.
- **Körung und Stutbuchaufnahme:** einmal im Leben, zwischen zwei und sechs Jahren, im Frühling oder Herbst. Das Ergebnis wirkt auf Wert, Decktaxe und Auktion.
- **Turniere:** Das Starterfeld besteht aus festen Pferden der Nachbarn, die wiederkehren, besser werden und altern. Es zählen Veranlagung, Ausbildung, Vertrauen und Tagesform. Fünf perfekte und fünf gute Treffer bringen genau die Stärke des Pferdes. Fünf perfekte in Folge heben sie um 3 %, zehn in Folge um gut 17 %, ein verpatzter Ritt senkt sie um bis zu 30 %. Ein perfekter Treffer ist immer fehlerfrei, je schlechter der Treffer, desto eher gibt es Fehler. In höheren Klassen starten mehr und stärkere Gegner, dafür gibt es mehr Preisgeld. Nach drei Siegen steigt ein Pferd auf, darf aber für weniger Preisgeld weiter in niedrigeren Klassen starten.
- **Farben je Rasse** folgen den Zuchtbüchern: Friesen sind immer Rappen, Haflinger immer Füchse mit hellem Langhaar, Percherons Schimmel oder Rappen, Isländer nie getigert.
- **Größe:** Das Stockmaß wird vererbt, die Mutter hat etwas mehr Einfluss. Kleinponys teilen sich eine Box, Ponys starten in eigener Wertung. Alle Rassen lassen sich kreuzen, aber ein viel größerer Hengst ist für die Stute zu gefährlich und ein viel kleinerer braucht künstliche Besamung.
- **Ausrüstung:** Sättel, Schabracken, Zäume, Geschirr, Decken und Schutz je Pferd in vier Größen. Jedes Pferd merkt sich, was es trägt; die Anprobe zeigt es sofort in 3D, Training, Turnier und Fotos übernehmen es. Dazu Ausstattung für den Hof, Anhänger und Kutschen. Kutschfahrten bringen Geld, ein farblich passendes Gespann besonders viel.
- **Rassen** unterscheiden sich in Körperbau und Eignung. Kaltblüter ziehen gut und springen schlecht, Vollblüter sind schnell und ziehen schlecht.
- **Zeit:** Das Spiel beginnt im Frühling von Jahr 0. Jede Runde ist eine Jahreszeit, vier sind ein Jahr. Stuten tragen rund elf Monate, rossen im Winter nicht, und Fohlen bleiben ein halbes Jahr bei der Mutter.
- **Spielhilfe:** Erklärungen stehen hinter dem Fragezeichen oben im Bildschirm und gesammelt im Spielmenü. Am Ende einer Trainingseinheit steht etwas Wissenswertes: nachgeprüfte Fakten über Pferde und Rassen, alte Sprichwörter, selbst gereimte Stallsprüche und nur ab und zu ein Tipp.
- **Takt:** Der Kreis liegt um das Pferd, getippt wird aufs Pferd, im Training und im Turnier je zehnmal. Er zieht sich mal schneller, mal langsamer zusammen (orange heißt schnell, blau langsam), auch die Pausen wechseln. Am Anfang der Ausbildung und auf dem Dorffest geht es ruhig zu, kurz vor dem Höchstwert und in der Weltklasse wird es schnell, unruhig und genau.
- **Bewegung:** Jede Rasse geht anders: Barockpferde erhaben und versammelt, der Hackney mit extremer Knieaktion, Vollblüter flach und weit, Araber schwebend mit hohem Schweif. Kreuzungen liegen dazwischen. Das Pferd bleibt immer in der Bildmitte. Im Galopp und auf der Distanz wird die Landschaft mit jeder perfekten Serie schneller und verwischt, ein verpasster Takt bremst abrupt. Reißt eine Stange oder fällt ein Ball, zeigt es eine kurze Zeitlupe.
- **Training** besteht aus zehn Aufgaben. Lauter gute Treffer bringen 78 % Fortschritt, fünf perfekte und fünf gute 100 %. In einer Serie bringt jeder weitere perfekte Treffer mehr als der vorige: fünf in Folge ergeben 110 %, zehn 150 %. Ohne Mitmachen gibt es nichts. Autotraining kostet eine Kleinigkeit statt Kraft und bringt 50 %.
- **Gangprüfungen:** Pferde mit dem Gang-Gen von beiden Eltern starten in der Töltprüfung, jede Rasse in ihrem eigenen Gang (Paso Llano, Running Walk, Foxtrott und so weiter). Isländer können zusätzlich im Passrennen antreten.
- **Stärke:** In jeder Disziplin zählen Hauptwerte, Ausbildung und Hilfswerte, beim Fahren etwa Zugkraft, Gelassenheit und Gangwerk, dazu Ausdauer und Tempo. Disziplintraining übt alles ein bisschen und stumpft kaum ab, abwechselnde Einzelübungen bringen in Summe mehr. Jede Übung zeigt, wie viel sie für die stärkste Veranlagung bringt. Gute Grundlagen beschleunigen die Ausbildung.
- **Wert:** Der Schätzwert steigt mit Ausbildung, Erfolgen und Vertrauen und ändert sich mit Alter, Nachfrage und Jahreszeit. Jedes Pferd zeigt seinen Wertverlauf.
- **Verkaufen und Verleihen:** Den Preis legt man selbst fest. Nachbarn bieten zwischen 75 % und ganz selten 150 % vom Schätzwert. Man kann bis zu fünfmal mehr verlangen, aber bei einer Ablehnung ist das Angebot weg. Jedes Pferd geht nur an einen: Mit der Zusage entfallen alle anderen Anfragen. Verliehene Stuten sind ein halbes Jahr weg, Hengste eine Jahreszeit, tragende Stuten lassen sich nur verkaufen.
- **Auktionen:** Gekörte Pferde gehen in die Eliteauktion, ungekörte bringen einen deutlich niedrigeren Zufallspreis. Beides läuft in Bieterrunden, als Verkäufer oder als Bieter.

## Aufbau

| Datei | Inhalt |
| --- | --- |
| `js/data.js` | Rassen, Kreuzungen, Farbgene, Disziplinen, Nachbarn, Gebäude, Ziele |
| `js/gangwerk.js` | Gangbild je Rasse: Knieaktion, Schwebephase, Raumgriff, Aufrichtung |
| `js/genetics.js` | Vererbung, Farbnamen, Aussehen, Farbvorschau |
| `js/game.js` | Spielregeln: Zeit, Zucht, Markt, Leihe, Personal, Schauen, Kasse (ohne Grafik) |
| `js/ink.js` | Mal-Renderer: Sonnen- und Himmelslicht, Schattenkarten, Verschattung in Winkeln, Pinselstrich, Luftperspektive |
| `js/horse3d.js` | Pferdemodell, Fell und Bewegungen |
| `js/pets.js` | Hunde und Katzen: Körper, Fell, Bewegungen |
| `js/langhaar.js` | Mähne und Schweif kürzen oder wachsen lassen |
| `js/ehemalige.js` | Verkaufte Pferde und ihre Nachkommen bei den neuen Besitzern |
| `js/wildtiere.js` | Wolf, Rotfuchs, Manul, Nebelparder, Luchs: eigene Maße, Köpfe, Ohren, Augen und Fellzeichnung |
| `js/wunsch.js` | Wunschfohlen: beste Paarungen für Farbe, Stärke und Rasse |
| `js/ausritt.js`, `js/gelaende.js` | Ausritt: Begegnungen und Waldlandschaft |
| `js/platz.js` | Dressurviereck und Fahrplatz: Lektionen, Fahraufgaben, Wege |
| `js/liga.js` | Jahreswertung der Gestüte |
| `js/bilder.js` | Vorschaubilder für Ausrüstung und Hofausstattung |
| `js/gasttrainer.js` | Gasttrainer zu Beginn jeder Jahreszeit |
| `js/dranbleiben.js` | Nachlassen ohne Übung |
| `js/ausruestung.js` | Ausrüstung je Pferd: kaufen, sammeln, an- und ablegen |
| `js/wissen.js` | Fakten, Sprichwörter, Stallsprüche und Tipps |
| `js/wuensche.js` | Wünsche der Nachbarn |
| `js/gnadenhof.js` | Gnadenhof und Besuche |
| `js/generationen.js` | Generationen und Meisterstufen |
| `js/sponsoren.js` | Sponsoren: Angebote, Verträge, Jahresziele |
| `js/polster.js` | Sicherheitsnetz gegen Schulden |
| `js/bauland.js` | Bauland und Hallenplätze |
| `js/hallen.js`, `js/halle3d.js` | Spezialhallen: Wirkung, Gebäude und Innenräume |
| `js/foto.js` | Fotos und Album |
| `js/plaetze.js` | Mehrere Spielstände: laden, kopieren, löschen, Abgleich mit einem Konto |
| `js/packen.js` | Kompaktes Format für Spielstände |
| `js/avatar.js`, `js/figur3d.js` | Eigene Figur und alle Menschen |
| `js/weihnachten.js`, `js/weihnacht3d.js` | Weihnachtsfoto |
| `js/feste.js`, `js/feste3d.js` | Eiersuche, Seifenblasen und Laternenritt |
| `js/klang.js`, `js/toene.js` | Geräusche und die verpackten Aufnahmen, die erst nach dem Start nachgeladen werden |
| `js/world.js` | Hof, Gebäude, Wetter, Turnierplatz, Kamera |
| `js/ui.js` | Oberfläche, Dialoge, Speichern |
| `js/three.min.js` | three.js r160 (MIT-Lizenz) |

Neue Rassen, Gebäude oder Nachbarn lassen sich meist allein in `js/data.js` ergänzen. Ein neues Gebäude braucht dazu eine Figur in `W.setYard` in `js/world.js` und seine Wirkung in `js/game.js`.

## Eine Neuerung zurücknehmen

Jede Neuerung hat einen eigenen Pull Request. Gefällt dir eine nicht, nimmst du nur diese zurück, alles andere bleibt:

1. Auf GitHub oben **Pull requests** öffnen und auf **Closed** tippen.
2. Die Neuerung auswählen und unten auf **Revert** tippen.
3. Den neuen Pull Request mit **Create pull request** anlegen und mit **Merge pull request** bestätigen.

Nach ein bis zwei Minuten ist das Spiel wieder ohne diese Neuerung online. Dein Spielstand bleibt erhalten. Im Browser klappt das auch auf dem Handy.

Bauen schon spätere Neuerungen darauf auf, meldet GitHub manchmal einen Konflikt. Dann hilft Claude: „Nimm die Neuerung X zurück“ genügt.

## Tonquellen

Alle Aufnahmen wurden gekürzt, gefiltert, in der Lautstärke angepasst und neu gespeichert. Zusammengestellt mit Hilfe von [Sounds for Luanti](https://github.com/AntumLuanti/mod-sounds) und [ESC-50](https://github.com/karolpiczak/ESC-50), verwendet wurden nur Aufnahmen mit freier Lizenz.

| Geräusch | Aufnahme von | Lizenz |
| --- | --- | --- |
| Wiehern | [GoodListener](https://freesound.org/s/322443/) | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) |
| Wiehern | [foxen10](https://freesound.org/s/149024/) | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| Hufschläge | [Alan McKinney (alanmcki)](https://freesound.org/s/403026/) | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) |
| Hufschläge | [Alan McKinney (alanmcki)](https://freesound.org/s/403025/) | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) |
| Schnauben | [madklown](https://freesound.org/s/184503/) | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| Bellen | [ivolipa](https://freesound.org/s/328730/) | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| Bellen, klein | [moffet](https://freesound.org/s/583142/) | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| Miauen | [blimp66](https://freesound.org/s/397661/) | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) |
| Miauen | [tuberatanka](https://freesound.org/s/110011/) | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| Hahn | [poorenglishjuggler](https://freesound.org/s/269496/) | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| Vögel | [Jc Guan](https://soundbible.com/340-Bird-Song.html) | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| Grille | [GB01](https://freesound.org/s/530477/) | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| Kuh | [JosephSardin](https://freesound.org/s/177253/) | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| Donner | [bajko](https://freesound.org/s/399656/) | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| Regen | [Zepp2010](https://freesound.org/s/163264/) | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| Wind | [Jonathan Shaw (InspectorJ)](https://opengameart.org/node/101110) | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) |
| Applaus | [snakebarney](https://freesound.org/s/138114/) | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| Jubel | [AlaskaRobotics](https://freesound.org/s/221567/) | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
