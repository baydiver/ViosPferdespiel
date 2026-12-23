/* Wissenswertes am Ende von Training, Turnier und Pflege: echte Fakten, alte Sprichwörter, selbst gereimte Stallsprüche und ab und zu ein Tipp.
   Nichts wiederholt sich, bevor alles einmal dran war. Gespeichert in S.wiss. Die Fakten sind nachgeprüft (Guinness World Records, Zuchtverbände, Museen,
   Fachartikel); wo Quellen voneinander abweichen, steht bewusst "rund", "gut" oder "soll". Ohne Grafik. */
if (typeof require !== 'undefined' && typeof Game === 'undefined') globalThis.Game = require('./game.js');
(G => {
  // f = Fakt, mit Rasse b passt er zu Pferden dieser Rasse
  const F = [
    ['Der Hengst Fusaichi Pegasus wechselte im Jahr 2000 für rund 70 Millionen Dollar den Besitzer. Mehr wurde nie für ein Pferd bezahlt.', 'vollblut'],
    ['Das teuerste Pferd einer Auktion hieß The Green Monkey: 16 Millionen Dollar im Jahr 2006. Ein Rennen gewonnen hat er nie.', 'vollblut'],
    ['Das schnellste offiziell gemessene Rennpferd, Winning Brew, lief 2008 gut 70 km/h. In der Stadt wäre das ein teures Foto geworden.', 'vollblut'],
    ['Old Billy zog in England Lastkähne und soll 62 Jahre alt geworden sein. Er gilt als ältestes Pferd aller Zeiten.'],
    ['Das größte bekannte Pferd war Sampson, ein Shire Horse von 1846: rund 2,19 Meter hoch, gemessen am Widerrist.', 'shire'],
    ['Das kleinste bekannte Pferd hieß Thumbelina und war 44,5 Zentimeter hoch, kleiner als mancher Hund.'],
    ['1949 sprang der Hengst Huaso in Chile über 2,47 Meter. Diesen Hochsprungrekord hat bis heute kein Pferd überboten.'],
    ['Den weitesten Sprung über Wasser schaffte 1975 in Johannesburg ein Pferd namens Something: 8,40 Meter.'],
    ['Secretariat gewann 1973 die Belmont Stakes mit 31 Längen Vorsprung. Seine Zeit ist dort bis heute unerreicht.', 'vollblut'],
    ['Bei Olympia 1956 trug die Stute Halla ihren verletzten Reiter Hans Günter Winkler fehlerfrei durch den Parcours, zu zweimal Gold.'],
    ['Halla gewann drei olympische Goldmedaillen im Springen. Das hat kein anderes Pferd geschafft.'],
    ['Der Kluge Hans konnte angeblich rechnen. 1907 kam heraus: Er las die Antwort an winzigen Bewegungen der Menschen ab. Eigentlich noch viel klüger.'],
    ['Beim Palio in Siena gewinnt das Pferd, nicht der Reiter. Es darf auch allein ins Ziel laufen, zuletzt klappte das 2023.'],
    ['Reiten gehört zu den ganz wenigen olympischen Sportarten, in denen Frauen und Männer direkt gegeneinander antreten.'],
    ['Ein Pferd hat mehr als eine Pferdestärke. Für kurze Zeit schafft es fast 15 PS, auf Dauer etwa eine.'],
    ['Alexander der Große benannte eine ganze Stadt nach seinem Pferd: Bukephala, nach dem Hengst Bukephalos.'],
    ['Pferde können nicht erbrechen. Der Muskel am Mageneingang lässt Futter nur in eine Richtung durch.'],
    ['Pferde atmen nur durch die Nase. Durch das Maul geht es nicht, auch nicht im schnellsten Galopp.'],
    ['Pferde dösen im Stehen, weil Sehnen und Bänder ihre Beine feststellen. Zum Träumen müssen sie sich aber hinlegen.'],
    ['Pferdeaugen gehören zu den größten aller Landtiere. Damit überblicken sie fast den ganzen Kreis um sich herum.'],
    ['Direkt vor der Stirn und genau hinter sich sieht ein Pferd nichts. Deshalb nähert man sich besser schräg von vorn.'],
    ['Pferde erkennen, ob ein Mensch wütend schaut. In einer Studie schlug ihr Herz bei bösen Gesichtern schneller, selbst auf Fotos.'],
    ['Der Magen eines Pferdes ist für seine Größe winzig. Deshalb frisst es lieber viele kleine Portionen, bis zu 17 Stunden am Tag.'],
    ['Ein Pferd trinkt rund 40 Liter Wasser am Tag, das sind etwa vier volle Eimer. Bei Hitze auch mehr.'],
    ['Eine Stute ist rund 340 Tage tragend, also gut elf Monate. Große Pferde brauchen meist etwas länger als Ponys.'],
    ['Ein Fohlen steht meist schon eine Stunde nach der Geburt auf eigenen Beinen. Wackelig, aber es zählt.'],
    ['Fast alle Schimmel kommen dunkel zur Welt und werden erst mit den Jahren weiß.'],
    ['Die Veränderung im Erbgut, die Schimmel weiß werden lässt, ist über 2.000 Jahre alt und in ganz verschiedenen Rassen dieselbe.'],
    ['Hauspferde haben 64 Chromosomen, Przewalski-Pferde 66. Trotzdem können sie gemeinsam Fohlen bekommen.'],
    ['Przewalski-Pferde waren in freier Natur seit den 1960er-Jahren verschwunden. Seit 1992 leben sie wieder in der Mongolei.'],
    ['Eohippus, das Urpferdchen, war vor rund 55 Millionen Jahren kaum größer als ein Fuchs und hatte vorn vier Zehen.'],
    ['Alle heutigen Hauspferde stammen von Pferden ab, die vor gut 4.000 Jahren in der Steppe zwischen Wolga und Don lebten.'],
    ['In Ruhe schlägt ein Pferdeherz nur etwa 28- bis 44-mal in der Minute, im schnellen Galopp bis zu 240-mal.'],
    ['Ein Huf wächst rund einen Zentimeter im Monat. Etwa einmal im Jahr hat ein Pferd also komplett neue Hufe.'],
    ['Ein Pony ist kein junges Pferd, sondern ein kleines: Bis 148 Zentimeter gilt es im Sport als Pony.'],
    ['Hengste und Wallache haben meist vier Zähne mehr als Stuten, die Hakenzähne.'],
    ['Ein Maultier hat einen Esel als Vater und ein Pferd als Mutter. Beim Maulesel ist es genau umgekehrt.'],
    ['Die langen Tasthaare am Maul sind ein eigenes Sinnesorgan. Damit erkundet ein Pferd sein Futter und schützt sein Gesicht.'],
    ['Eine Herde schläft nie komplett zur gleichen Zeit. Die Pferde wechseln sich ab, und ein paar halten immer Wache.'],
    ['Die nächsten Verwandten der Pferde sind Esel und Zebras, danach kommen Nashörner und Tapire. Das Flusspferd gehört nicht dazu.'],
    ['Der Name Philipp kommt aus dem Griechischen und bedeutet Pferdefreund.'],
    ['Der Springer beim Schach heißt in vielen Sprachen einfach Pferd, zum Beispiel auf Spanisch und Russisch.'],
    ['Der heilige Leonhard gilt als Schutzpatron von Pferden und Vieh. Zur Leonhardifahrt in Bad Tölz kommen jeden November geschmückte Gespanne.'],
    ['Island hat schon vor rund tausend Jahren die Einfuhr von Pferden verboten. Wer als Isländer ausreist, darf nie wieder zurück.', 'islaender'],
    ['Dass Isländer tölten können, liegt an einer kleinen Veränderung in einem einzigen Gen. Forscher nennen es den Gangartschalter.', 'islaender'],
    ['Knabstrupper heißen nach dem dänischen Gut Knabstrup. Dort begann 1812 alles mit einer einzigen gefleckten Stute.', 'knab'],
    ['Die Stammmutter der Knabstrupper hieß Flæbehoppen, zu Deutsch etwa Flæbes Stute. Flæbe war der Metzger, der sie verkauft hatte.', 'knab'],
    ['Haflinger heißen nach dem Dorf Hafling bei Meran. Alle gehen auf einen einzigen Hengst zurück: 249 Folie, geboren 1874.', 'haflinger'],
    ['Im Stammvater aller Haflinger steckt ein Araber: El Bedavi war der Vater von 249 Folie.', 'haflinger'],
    ['Lipizzaner heißen nach dem Gestüt Lipica im heutigen Slowenien, gegründet 1580.', 'lipizzaner'],
    ['Lipizzaner kommen schwarz, braun oder mausgrau zur Welt. Weiß sind sie meist erst mit sieben bis zehn Jahren.', 'lipizzaner'],
    ['1913 standen im Stammbuch der Friesen nur noch drei Zuchthengste. Heute sind wieder Zehntausende registriert.', 'friese'],
    ['1935 ritten Turkmenen auf Achal-Tekkinern von Aschgabat bis Moskau: rund 4.300 Kilometer in 84 Tagen, quer durch die Wüste.', 'achal'],
    ['Das Fell mancher Achal-Tekkiner glänzt wie Metall. Deshalb nennt man sie auch die goldenen Pferde.', 'achal'],
    ['Jedes Englische Vollblut stammt von drei Hengsten ab: Byerley Turk, Darley Arabian und Godolphin Arabian.', 'vollblut'],
    ['Rund 95 von 100 Vollbluthengsten stammen in direkter Vaterlinie von einem einzigen Hengst ab, von Darley Arabian.', 'vollblut'],
    ['Das Quarter Horse heißt so, weil es auf der Viertelmeile, das sind 400 Meter, fast jedes andere Pferd abhängt.', 'quarter'],
    ['Appaloosa kommt vermutlich vom Fluss Palouse in Nordamerika. Dort züchtete das Volk der Nez Percé gefleckte Pferde.', 'appaloosa'],
    ['Percherons heißen nach der Landschaft Perche in Nordfrankreich.', 'percheron'],
    ['Noriker heißen nach Noricum, einer römischen Provinz in den Alpen.', 'noriker'],
    ['Noriker gibt es in erstaunlich vielen Farben, sogar als Tiger und als Mohrenkopf mit dunklem Kopf.', 'noriker'],
    ['Alle drei Jahre treffen sich in St. Märgen rund 200 Schwarzwälder Füchse zum Rossfest.', 'schwarzwald'],
    ['Schwarzwälder Kaltblüter sind fast immer Füchse mit heller Mähne. Deshalb nennt man sie auch Schwarzwälder Fuchs.', 'schwarzwald'],
    ['Ein Shetlandpony kann das Doppelte seines eigenen Gewichts ziehen.', 'shetty'],
    ['Die Mähne der Fjordpferde ist innen dunkel und außen hell. Den dunklen Streifen nennen Norweger Midtstol.', 'fjord'],
    ['Eine alte Legende erzählt, Connemara-Ponys stammten von spanischen Pferden ab, die nach einem Schiffbruch an Land schwammen.', 'connemara'],
    ['Die meisten Curly Horses gehen auf drei lockige Pferde zurück, die eine Familie 1898 in den Bergen von Nevada entdeckte.', 'curly'],
    ['Das Rocky Mountain Horse kommt gar nicht aus den Rocky Mountains, sondern aus Kentucky, weit im Osten der USA.', 'rocky'],
    ['Der Tinker wurde vom fahrenden Volk in Irland und Großbritannien gezüchtet: stark genug für den Wagen, brav genug für die Kinder.', 'tinker'],
    ['Trakehner heißen nach dem Gestüt Trakehnen, 1732 vom preußischen König gegründet. Ihr Brandzeichen ist eine Elchschaufel.', 'trakehner'],
    ['Das Landgestüt Celle, die Wiege der Hannoveraner, wurde 1735 gegründet. Den Anfang machten zwölf schwarze Hengste aus Holstein.', 'hannover'],
    ['Die Geschichte der Holsteiner reicht bis 1225 zurück. Damals durfte das Kloster Uetersen seine Pferde auf die Weiden treiben.', 'holsteiner'],
    ['Der Andalusier heißt offiziell Pura Raza Española, reine spanische Rasse.', 'pre'],
    ['Als 1580 die Zucht der Lipizzaner begann, kamen die Hengste aus Andalusien.', 'pre'],
    ['Araber stecken in sehr vielen Rassen, zum Beispiel im Englischen Vollblut und im Haflinger.', 'araber'],
    ['Das erste Stutbuch für Shire Horses erschien 1878. Damals zogen sie in England Pflüge, Brauereiwagen und Lastkähne.', 'shire']
  ];
  const ALT = ['Einem geschenkten Gaul schaut man nicht ins Maul. Am Gebiss erkennt man nämlich sein Alter.', 'Das Glück der Erde liegt auf dem Rücken der Pferde.', 'Das Pferd, das den Hafer verdient, bekommt ihn nicht.', 'Das Auge des Herrn macht das Vieh fett.', 'Man soll das Pferd nicht beim Schwanz aufzäumen.', 'Immer langsam mit den jungen Pferden!', 'Man hat schon Pferde vor der Apotheke kotzen sehen. In Wahrheit können sie das gar nicht.',
    'Mit guten Freunden kann man Pferde stehlen.', 'Wer gut schmiert, der gut fährt.', 'Übung macht den Meister.', 'Es ist noch kein Meister vom Himmel gefallen.', 'Kräht der Hahn auf dem Mist, ändert sich das Wetter, oder es bleibt, wie es ist.', 'Ist der Mai kühl und nass, füllt es dem Bauern Scheun und Fass.', 'Abendrot, Schönwetterbot. Morgenrot, Schlechtwetter droht.', 'Wenn Schwalben niedrig fliegen, werden wir Regen kriegen.', 'Regnet es am Siebenschläfertag, es noch sieben Wochen regnen mag.'];
  const REIM = ['Legt das Pony an die Ohren, hast du das Gespräch verloren.', 'Wälzt das Pferd sich frisch geputzt, hat das Bürsten nichts genutzt.', 'Klapperts leis im Futtereimer, kommen alle, vorher keiner.', 'Strahlt der Schimmel blütenrein, liegt er bald im Matsch, wie fein.', 'Hängt das Halfter nicht am Haken, hilft kein Suchen und kein Klagen.', 'Wiehert es vor deinem Tor, steht die Futterzeit bevor.', 'Kommt das Pferd nicht, wenn du rufst, weiß es, dass du Arbeit suchst.', 'Steht das Pony lang im Klee, passt der Gurt nicht mehr, o weh.',
    'Ist das Heu im Juni drin, geht der Winter leicht dahin.', 'Gähnt das Pferd beim Unterricht, war die Stunde spannend nicht.', 'Wird der Winterpelz zu dicht, findet man die Augen nicht.', 'Schnaubt das Ross dir ins Gesicht, trocken bleibst du davon nicht.', 'Ist der Apfel noch versteckt, hat das Pferd ihn längst entdeckt.', 'Wer dem Pferd die Zeit nur schenkt, wird vom Pferd auch mitgelenkt.', 'Bockt das Pferd im Februar, war der Hafer wunderbar.', 'Scharrt der Huf am Wassertrog, war es das Pferd, das dich betrog: Voll war er, nun ist er leer, und das Pferd will immer mehr.'];
  // Tipps, k = wo sie passen
  const TIPP = [['training', 'Perfekte Treffer in Folge lohnen sich immer mehr, je länger die Serie wird.'], ['training', 'Wechsle zwischen verschiedenen Einzelübungen ab. Das bringt zusammen mehr als immer dieselbe Disziplin.'], ['training', 'Ein müdes Pferd lernt weniger. Eine Jahreszeit Pause wirkt Wunder.'], ['training', 'Was ein Jahr lang nicht geübt wird, lässt nach. Eine Einheit zwischendurch genügt.'], ['training', 'Ein orange Kreis zieht sich schnell zusammen, ein blauer langsam.'], ['training', 'Eine passende Reithalle bringt bei jeder Einheit etwas extra.'],
    ['turnier', 'Ein perfekter Treffer ist immer fehlerfrei.'], ['turnier', 'In einer niedrigeren Klasse gewinnt es sich leichter, dafür gibt es weniger Preisgeld.'], ['turnier', 'Ausgeruht und frisch geputzt startet es sich besser.'], ['turnier', 'Ein gelassenes Pferd hat seltener einen schlechten Tag.'], ['turnier', 'Manche Pferde mögen nassen Boden, andere gar nicht. Ein Blick aufs Wetter lohnt sich.'],
    ['pflege', 'Jedes Pferd hat Vorlieben. Was es mag, macht es besonders froh.'], ['pflege', 'Ein Beisteller bringt Ruhe in die ganze Herde.'], ['pflege', 'Vertrauen zahlt sich überall aus, im Training wie im Turnier.']];
  G.wissenAlle = { F, ALT, REIM, TIPP };
  const rnd = Math.random, ART = { f: 'Wusstest du schon?', a: 'Alte Weisheit', r: 'Stallspruch', t: 'Tipp' };
  // Nächster Eintrag einer Liste, der noch nicht dran war; ist alles gezeigt, geht es von vorn los
  const neu = (art, L, ok) => { const S = G.s, W = S.wiss ||= {}, seen = W[art] ||= []; let I = L.map((_, i) => i).filter(i => !seen.includes(i) && (!ok || ok(L[i]))); if (!I.length) { if (ok) return null; W[art] = seen.slice(-Math.floor(L.length * .6)); I = L.map((_, i) => i).filter(i => !W[art].includes(i)); } const i = I[Math.floor(rnd() * I.length)]; W[art].push(i); return L[i]; };
  G.wissen = (k, h) => { const S = G.s, W = S.wiss ||= {}; W.n = (W.n || 0) + 1; const x = rnd(), gibt = t => ({ art: ART.t, t: t[1], k: 't' });
    // Ein Tipp höchstens jedes fünfte Mal und jeder nur einmal, danach sind sie selten
    if (W.n - (W.tn || 0) >= 5) { const t = neu('t', TIPP, e => e[0] === k); if (t) { W.tn = W.n; return gibt(t); } if (rnd() < .05) { W.t = []; } }
    if (x < .13) return { art: ART.a, t: neu('a', ALT), k: 'a' }; if (x < .28) return { art: ART.r, t: neu('r', REIM), k: 'r' };
    const eig = h && rnd() < .55 ? neu('f', F, e => e[1] === h.breed) : null, f = eig || neu('f', F); return { art: ART.f, t: f[0], k: 'f', b: f[1] }; };
})(Game);
if (typeof module !== 'undefined') module.exports = Game;
