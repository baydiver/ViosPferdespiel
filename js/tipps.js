/* Besuch bei den Nachbarn: was erzählt wird und welchen Tipp es zum Abschied gibt. Drei Quellen: Rezepte für bekannte Kreuzungen (D.crosses),
   das Fachgebiet des Nachbarn und allgemeine Zuchtregeln. Alles, was dran war, merkt sich S.tp.g in der Reihenfolge des Erzählens. Ein Tipp kommt erst
   wieder, wenn der Nachbar nichts Neues mehr weiß, dann der am längsten vergessene. So hört man an einem Tag auch bei acht Besuchen nichts doppelt.
   Erzählte Rezepte stehen in S.tp.x, das Zuchtbuch der Kreuzungen nennt den Nachbarn. Neue Tipps immer hinten anhängen, gemerkt wird die Nummer.
   Die Fakten sind nachgeprüft, die Spielregeln entsprechen game.js und genetics.js. Ohne Grafik. */
if (typeof require !== 'undefined' && typeof Game === 'undefined') globalThis.Game = require('./game.js');
(G => {
  // Rezepte: [Satz, was man darüber wissen möchte]
  const KREUZ = {
    angloaraber: ['Aus Araber und Englischem Vollblut wird ein Anglo-Araber.', 'Ausdauer vom einen, Tempo vom anderen, das ergibt ein feines Pferd für lange Strecken.'],
    warlander: ['Aus Friese und Andalusier wird ein Warlander.', 'Zwei stolze Hälse, eine wallende Mähne. Als eigene Rasse gezüchtet werden sie seit den Neunzigerjahren, zuerst in Australien.'],
    arabofriese: ['Aus Araber und Friese wird ein Arabo-Friese.', 'In den Niederlanden wollte man damit Friesen, denen auf langen Fahrprüfungen nicht die Puste ausgeht.'],
    edelblut: ['Aus Haflinger und Araber wird ein Edelbluthaflinger.', 'Leichter und eleganter als ein Haflinger.'],
    quarab: ['Aus Quarter Horse und Araber wird ein Quarab.', 'Der kurze Sprint trifft auf den langen Atem.'],
    araloosa: ['Aus Appaloosa und Araber wird ein Araloosa.', 'Mit etwas Glück kommt ein getupftes Fohlen mit feinem Araberkopf heraus.'],
    hispano: ['Aus Andalusier und Araber wird ein Hispano-Araber.', 'In Spanien hat diese Rasse ein eigenes Zuchtbuch und wird besonders geschützt, weil es nur wenige gibt.'],
    appendix: ['Aus Quarter Horse und Englischem Vollblut wird ein Appendix Quarter.', 'Der Name kommt vom Anhang des amerikanischen Zuchtbuchs. Dort werden sie eingetragen.'],
    irishsport: ['Aus Connemara-Pony und Englischem Vollblut wird ein Irisches Sportpony.', 'Trittsicher und mutig am Sprung.'],
    drumhorse: ['Aus Shire Horse und Tinker wird ein Drum Horse.', 'Die Stute sollte dabei das Shire Horse sein, andersherum ist der Hengst zu groß. Benannt sind sie nach den Pferden, die in London die silbernen Kesselpauken tragen.'],
    azteke: ['Aus Andalusier und Quarter Horse wird ein Azteke.', 'In Mexiko züchtet man sie seit 1972, für die Arbeit mit Rindern und für die Dressur.'],
    sugarbush: ['Aus Percheron und Appaloosa wird ein Sugarbush Draft.', 'Ein amerikanischer Kutschbetrieb wollte Zugpferde, nach denen sich alle umdrehen. Kräftig und getupft, das wirkt.'],
    morab: ['Aus Morgan und Araber wird ein Morab.', 'Den Namen soll sich der Zeitungsverleger William Randolph Hearst ausgedacht haben. Er züchtete sie für die Arbeit auf seiner Ranch.'],
    moriesian: ['Aus Morgan und Friese wird ein Moriesian.', 'Viel Mähne, viel Schwung und ein freundliches Wesen.'],
    welara: ['Aus Welsh Cob und Araber wird ein Welara.', 'Lady Wentworth hat in England vor gut hundert Jahren damit angefangen.'],
    lusoaraber: ['Aus Lusitano und Araber wird ein Luso-Araber.', 'Wendig und ausdauernd zugleich.'],
    arabberber: ['Aus Araber und Berber wird ein Araber-Berber.', 'In Marokko reitet man sie bei den großen Reiterspielen, der Tbourida.'],
    showhorse: ['Aus American Saddlebred und Araber wird ein National Show Horse.', 'Seit 1981 führen die Amerikaner dafür ein eigenes Register. Viel Hals und viel Knieaktion.'],
    yorkshire: ['Aus Cleveland Bay und Englischem Vollblut wird ein Yorkshire Coach Horse.', 'Diese eleganten Kutschpferde sind ausgestorben, das Zuchtbuch schloss 1936. Vielleicht wird ja bald wieder eins geboren.'],
    aegidienberger: ['Aus Isländer und Paso Peruano wird ein Aegidienberger.', 'Beide tölten von Natur aus, und das Fohlen auch. Die Rasse kommt aus einem Ort am Siebengebirge.'],
    georgian: ['Aus American Saddlebred und Friese wird ein Georgian Grande.', 'Statt des Friesen geht auch ein Kaltblut, etwa Percheron oder Clydesdale.'],
    walkaloosa: ['Aus Appaloosa und Tennessee Walker wird ein Walkaloosa.', 'Getupft und butterweich zu sitzen, wenn man in der zweiten Generation auf den Extragang achtet.'],
    nezperce: ['Aus Appaloosa und Achal-Tekkiner wird ein Nez-Perce-Pferd.', 'Das Volk der Nez Percé züchtet damit das schlanke Pferd seiner Vorfahren neu.'],
    poa: ['Aus Appaloosa und Shetlandpony wird ein Pony of the Americas.', 'Die Stute muss der Appaloosa sein, und ohne Deckstation wird das nichts. Mit einem Welsh-Mountain-Pony geht es auch.'],
    budjonny: ['Aus Don-Pferd und Englischem Vollblut wird ein Budjonny-Pferd.', 'Früher ein Kavalleriepferd, heute ein Sportler, oft mit goldenem Schimmer.'],
    spanishnorman: ['Aus Percheron und Andalusier wird ein Spanish-Norman.', 'So sollen die Ritterpferde der Normannen ausgesehen haben.'],
    walkingpony: ['Aus Tennessee Walker und Welsh-Mountain-Pony wird ein American Walking Pony.', 'Der weiche Gang im kleinen Format. Weil die Größen weit auseinanderliegen, braucht es eine Deckstation.'],
    spotteddraft: ['Aus Percheron und Paint Horse wird ein Spotted Draft.', 'Auch andere Kaltblüter sind erlaubt, solange mindestens die Hälfte Kaltblut bleibt.'],
    polopony: ['Aus Criollo und Englischem Vollblut wird ein Argentinisches Polopony.', 'Der Criollo bringt die Härte, das Vollblut das Tempo.'],
    hackneypony: ['Aus Hackney und Fell-Pony wird ein Hackney-Pony.', 'Christopher Wilson hat das um 1872 in Nordengland vorgemacht.'],
    partbredshetty: ['Aus Shetlandpony und Falabella wird ein Deutsches Part-Bred Shetlandpony.', 'Kleiner geht es kaum. Die Mutter sollte das Shetlandpony sein.'],
    kleinreitpferd: ['Aus Deutschem Reitpony und Hannoveraner wird ein Kleines Deutsches Reitpferd.', 'Holsteiner, Oldenburger, Trakehner, Vollblut und Araber gehen auch.'],
    friesiansport: ['Aus Friese und Englischem Vollblut wird ein Friesian Sporthorse.', 'Auch viele Warmblüter sind erlaubt. Ein Viertel Friese muss es am Ende mindestens sein.'],
    barock: ['Aus Friese und Lipizzaner wird ein Barock-Reitpferd.', 'Auch Knabstrupper, Kladruber und Orlow-Traber passen dazu. Das Zuchtbuch ist offen.'],
    welshpart: ['Aus Welsh Cob und Englischem Vollblut wird ein Welsh Partbred.', 'Ein Achtel Welsh genügt schon. Der Rest darf fast alles sein.']
  };
  // Fachgebiet und Tonfall der Nachbarn. Hinnerk ist wortkarg, der Graf siezt, Rudi will Geschäfte machen
  const EIGEN = {
    ottilie: ['Haflinger sind Füchse mit hellem Langhaar. Mit einem Rappen gepaart ist die helle Mähne erst einmal weg. Bei den Enkeln kann sie wiederkommen.', 'Comtois tragen oft das Silber-Gen. Einem Fuchs siehst du es nicht an, er gibt es trotzdem weiter.',
      'Ab zwölf nehmen Stuten schlechter auf. Mit der guten also nicht zu lange warten.', 'Gib der Stute Zuchtfutter, bevor du sie decken lässt. Dann klappt es eher.', 'Im Frühling und Sommer nehmen die Stuten am besten auf, im Herbst schon schlechter. Und im Winter rossen sie gar nicht.',
      'Stichelhaar findest du oft bei Belgiern und Ardennern. Ein Elternteil mit dem Gen genügt.', 'Behalte deine besten Stutfohlen. Einen Hengst kann man sich leihen, eine gute Stutenlinie nicht.', 'Bei schweren Pferden frage ich immer nach dem Gentest. Die Muskelkrankheit PSSM1 sieht man einem Fohlen nicht an.'],
    hinnerk: ['Fuchs mal Fuchs gibt Fuchs. Immer.', 'Zur Körung geht es nur einmal im Leben. Also erst hin, wenn er so weit ist.', 'Vor dem Kauf zur Ankaufsuntersuchung. Spart Tränen.', 'Such einen Hengst, der kann, was der Stute fehlt.', 'Müde Stuten nehmen schlecht auf. Erst ausruhen, dann decken.',
      'Guter Hengst kostet mehr. Schlechtes Fohlen frisst genauso viel.', 'Nasser Boden, müde Beine. Bei Regen lieber in die Halle.', 'Holsteiner fürs Springen. Weiß hier jeder.', 'WFFS heißt der Erbfehler bei Warmblütern. Ein Träger ist gesund. Zwei Träger paart man nicht. Also testen.'],
    samira: ['Schimmel werden dunkel geboren und mit jedem Jahr heller. Ein Araberfohlen verrät dir noch lange nicht, wie es einmal aussieht.', 'Aus zwei dunklen Eltern fällt niemals ein Schimmel. Einer von beiden muss selbst einer sein.',
      'Der Achal-Tekkiner glänzt wie Metall. Beim Fohlen siehst du den Glanz erst, wenn beide Eltern das Gen weitergeben.', 'Auch manches Donpferd trägt den goldenen Glanz in sich.', 'Fehlt deinem Stall die Ausdauer, dann denk an einen Achal-Tekkiner oder einen Shagya.',
      'Bei Arabern gibt es die Kleinhirnschwäche CA. Zwei Träger darfst du nicht miteinander paaren. Ein Gentest gibt dir Ruhe.', 'Ein Schimmel trägt unter dem Weiß seine Geburtsfarbe. Er vererbt sie, als wäre nichts gewesen.', 'Ein geschlossenes Zuchtbuch lässt kein fremdes Blut hinein. Kreuzen darfst du trotzdem, vielleicht passt das Fohlen in ein anderes Zuchtbuch.'],
    leopold: ['Aus zwei Rappen fällt niemals ein Brauner. Höchstens einmal ein Fuchs, dann wird man bei Tisch darüber sprechen.', 'Lipizzaner sind fast immer Schimmel. Ein brauner Hengst gilt in der Hofreitschule in Wien als Glücksbringer. Verkaufen Sie ihn also nicht.',
      'Camargue-Pferde geben ihr Schimmel-Gen an jedes Fohlen weiter, gleich mit wem Sie sie paaren.', 'Kreuzen Sie einen Friesen mit einem Braunen, wird das Fohlen meist braun. Man muss das mögen.', 'Für eine eigene Rasse verlangt der Verband zwei gezüchtete Generationen, 15 Ansehen und 500 Taler. Adelstitel waren früher teurer.',
      'Für die Dressur sehen Sie sich Lipizzaner, Andalusier und Lusitanos an. Gangwerk hat man, oder man hat es nicht.', 'Cleveland Bays sind braun, immer. Mit einem anderen Pferd gepaart bekommen Sie auch nie einen Rappen, es sei denn, in der übernächsten Generation.', 'Ich notiere mir zu jeder Stute, welcher Hengst ihr gutgetan hat. Eine gelungene Paarung darf man wiederholen.'],
    moira: ['Palomino mal Palomino ist ein Glücksspiel: ein Viertel Füchse, die Hälfte Palominos, ein Viertel Cremellos. Nimm einen Fuchs und einen Cremello, dann wird fast jedes Fohlen ein Palomino.', 'Ein gescheckter Elternteil reicht, dann ist im Schnitt mindestens jedes zweite Fohlen ein Schecke.',
      'Cream macht aus einem Fuchs einen Palomino und aus einem Braunen einen Buckskin. Doppelt wird das Fohlen fast weiß, mit rosa Haut und blauen Augen.', 'Buckskins und Falben sehen sich ähnlich. Schau auf den Rücken: Der Falbe hat einen Aalstrich.', 'Connemaras bringen oft das Cream-Gen mit. Das wissen viele nicht.',
      'Ist der Hengst zu klein für die Stute, hilft die Besamung in der Deckstation. Ist er zu groß, lass es bleiben.', 'Stichelhaarige bleiben ihr Leben lang so. Wird das Fell jedes Jahr heller, hast du einen Schimmel.', 'Shires, Suffolks und Tinker bringt so leicht nichts aus der Ruhe. Das vererben sie auch.'],
    jack: ['Zwei Overos paart man nicht, doppelt verträgt sich dieses Gen nicht. Mit einem einfarbigen Partner ist alles gut.', 'Locken vom Curly Horse? Ein Elternteil genügt, Partner.', 'Beim Appaloosa reicht ein Elternteil mit dem Tiger-Gen. Wie viel Weiß es wird, entscheidet ein zweites Gen.',
      'Das Rocky Mountain Horse mit dunklem Fell und heller Mähne? Ein Rappe mit Silber-Gen.', 'Du suchst Champagnerfarben? Sieh dir das American Cream Draft an. Rosige Haut und bernsteinfarbene Augen.', 'Ein Gentest zeigt dir, ob ein Pferd eher Sprinter oder Dauerläufer ist. Meine Quarter Horses sind fast alle Sprinter.',
      'Mustangs sind eine Wundertüte. Da steckt fast jede Farbe drin, und manchmal kommt sie erst beim Fohlen heraus.', 'Ein Smoky Black sieht aus wie ein Rappe, hat aber ein Cream-Gen. Mit einem Fuchs kann daraus ein Palomino werden.'],
    sigrun: ['Zum Tölten braucht ein Pferd das Gang-Gen von beiden Eltern. Kreuzt du einen Isländer mit einem Dreigänger, töltet das Fohlen meistens nicht.', 'Rappen mit Silber-Gen nennen wir windfarben. Dunkles Fell, helle Mähne, wie Wolken vor dem Sturm.', 'Fjordpferde sind alle Falben. Kreuzt du eins, wird auch das Fohlen ein Falbe.',
      'Mausfalben sind Rappen mit Falb-Gen. Bei Koniks sind es fast alle.', 'Den Mushroom-Ton gibt es bei Shetlandponys, und nur an Füchsen. Beide Eltern müssen das Gen weitergeben.', 'Ein Weißtiger hat das Tiger-Gen doppelt. Jedes seiner Fohlen bekommt es mit. Bei Knabstruppern lohnt es sich, danach zu suchen.',
      'Zwei Kleinponys teilen sich einen Platz im Stall. So bekommst du mehr Pferde unter.', 'Isländer, Paso, Tennessee Walker, Rocky Mountain Horse und Missouri Foxtrotter tragen fast alle das Gang-Gen. Untereinander gekreuzt haben auch die Fohlen gute Chancen auf den Extragang.'],
    rudi: ['Im Frühling sind Pferde am meisten wert, im Winter am wenigsten. Von mir hast du das nicht.', 'Zwei Pferde in gleicher Farbe und Größe sind ein Gespann. Die Kutsche verdient damit die Hälfte mehr.', 'Macht dir einer ein Angebot, verlang ruhig mehr. Aber überreiz es nicht, sonst ist er weg.',
      'Ein niedriger Startpreis lockt mehr Bieter an. Tut weh, wirkt aber.', 'Verkauf kein rohes Pferd. Ein paar Klassen Ausbildung, und die Leute zahlen richtig.', 'Seltene Farben bringen mehr. Champagner, Perlino, Silberfalbe. Klingt teuer, ist es auch.', 'Bring einen Hengst erst zur Körung und dann auf den Markt. Mit Prämie, versteht sich.', 'Schau zuerst auf die Hufe und dann aufs Gesicht. Verkäufer zeigen es dir immer andersrum.']
  };
  // Für alle Nachbarn, ohne Anrede formuliert, weil der Graf siezt
  const ALLE = ['Ein junges Pferd ist wie ein Brief, der noch zu ist. Wie viel Talent darin steckt, weiß man erst mit vier Jahren genau.', 'Fremdes Blut macht Fohlen vitaler. Enge Verwandtschaft schwächt sie.', 'Bei anerkannten Kreuzungen zählt der Blutanteil. Auch ein Fohlen aus der dritten Generation gehört dazu, wenn er noch passt.', 'Bei einer Kreuzung ist es egal, wer Vater und wer Mutter ist. Nur die Größe muss passen.',
    'Sind beide Eltern von derselben Kreuzung, bleibt sie erhalten: Aus zwei Warlandern wird wieder ein Warlander.', 'Auch aus einer unbekannten Mischung kann etwas werden. Ab der zweiten Generation lässt sich damit eine eigene Rasse gründen, mit eigenem Namen.',
    'In eine eigene Rasse darf neues Blut, solange der Partner nur Rassen mitbringt, die schon darin stecken.', 'Eine eigene Rasse braucht mehrere Linien. Sonst sind nach wenigen Generationen alle miteinander verwandt.', 'Die Mutter bestimmt die Größe des Fohlens etwas stärker als der Vater.',
    'Zwei Braune können ein Fuchsfohlen bekommen, wenn beide das Fuchs-Gen verdeckt tragen.', 'Vollgeschwister können ganz verschieden ausfallen. Jedes Fohlen würfelt neu.', 'Vor dem Decken lohnt ein Blick auf die Großeltern. Steht auf beiden Seiten derselbe Name, besser weitersuchen.',
    'Der beste eigene Hengst nützt wenig, wenn er mit allen Stuten verwandt ist. Dann bringt ein fremder mehr.', 'Blaue Augen zeigen sich meist erst, wenn beide Eltern das Gen weitergeben.', 'Der Zuchtwert sagt, was ein Pferd vererbt. Wie gut es selbst geritten ist, steht da nicht drin.', 'Mit sieben bis acht Jahren sind Pferde am stärksten. Vorher ist noch Luft nach oben.'
  ];
  // Was es zu erzählen gibt; der erste Text je Nachbar steht in D.npc
  const BESUCH = {
    ottilie: ['Ottilie zeigt dir das Hochzeitsbild ihrer Eltern. In der Mitte steht ein Noriker.', 'Ihr schält Äpfel. Die Hälfte landet bei den Pferden, bevor der Teig fertig ist.', 'Ottilie strickt Ohrenmützen. Der Haflinger vor dem Fenster sieht nicht überzeugt aus.', 'Auf der Bank vor dem Haus zählt ihr die Kühe am Hang. Eine davon ist ein Pony.'],
    hinnerk: ['Hinnerk stellt zwei Becher Tee hin. Nach zwanzig Minuten sagt er: „Wetter.“ Du nickst.', 'Ihr repariert zusammen einen Zaun. Am Ende klopft er dir auf die Schulter, das ist viel.', 'Hinnerk führt dir einen Junghengst vor. „Der wird was“, sagt er. Es ist seine längste Rede seit Wochen.', 'Auf dem Deich weht es dir fast die Mütze weg. Hinnerk findet es windstill.'],
    samira: ['Samira liest dir ein Gedicht über eine Stute vor, die schneller war als der Mond.', 'Ihr sitzt im warmen Sand am Reitplatz und schaut den Fohlen beim Wettrennen zu.', 'Samira lässt dich blind über drei Pferdehälse streichen. Beim zweiten errätst du den Araber.', 'Es gibt Datteln. Die junge Stute hinter dir findet, ihr hättet teilen sollen.'],
    leopold: ['Der Graf spielt dir etwas am Flügel vor. Draußen hebt ein Lipizzaner im Takt die Beine.', 'Man reicht Gebäck. Der Graf erklärt, welches Pferd auf welchem Gemälde beleidigt war.', 'Du darfst die Kutsche von 1780 ansehen. Anfassen darfst du sie nicht.', 'Der Graf stellt dir seinen ältesten Hengst vor. Der Hengst nickt, der Graf auch.'],
    moira: ['Moiras Schaf hat sich mit dem Tinker angefreundet. Seitdem will es auch gebürstet werden.', 'Ihr tanzt in der Scheune, bis das Radio aufgibt. Die Shire-Stute schaut durchs Fenster zu.', 'Moira erzählt von ihrer Großmutter, die auf einem Connemara zur Trauung geritten ist, durch den Fluss.', 'Es regnet, die Sonne scheint, es regnet. Moira nennt das einen schönen Tag.'],
    jack: ['Am Lagerfeuer gibt es Bohnen. Sein Wallach frisst lieber Jacks Hut.', 'Jack lässt dich ein Kalb aus der Herde holen. Das Quarter Horse macht alles allein, du musst nur oben bleiben.', 'Jack bringt dir einen Knoten bei. Eine Stunde später bringt er dir bei, wie man ihn wieder löst.', 'Ihr sitzt auf dem Zaun und sagt abwechselnd „Yep“.'],
    sigrun: ['Sigrún kocht Fischsuppe. Draußen steht der Regen waagerecht, die Pferde schlafen.', 'Ihr sucht drei Isländer im Nebel. Gefunden habt ihr am Ende vier.', 'Sigrún erzählt vom Elfenhügel hinter dem Stall. Die Pferde gehen immer außen herum.', 'Ihr sitzt in der heißen Quelle, der Schnee fällt euch auf den Kopf. Ein Pony klaut dein Handtuch.'],
    rudi: ['Rudi zeigt dir ein garantiert zwölf Jahre altes Pferd. Es ist schon seit fünf Jahren zwölf.', 'Rudi will dir seinen Anhänger verkaufen. Und den Hund. Und den Stuhl, auf dem du sitzt.', 'Rudi lädt dich auf eine Bratwurst ein. Bezahlt hast am Ende du.', 'Rudi feilscht mit sich selbst, zur Übung. Er verliert knapp.']
  };
  G.tippsAlle = { KREUZ, EIGEN, ALLE, BESUCH };
  const rnd = Math.random, pick = L => L[Math.floor(rnd() * L.length)], mein = b => G.s.horses.filter(h => !h.guest && h.breed === b);
  // Ein Paar aus dem eigenen Stall, mit dem es sofort losgehen könnte
  const paar = c => { for (const [a, b] of [[c.a, c.b], [c.b, c.a]]) for (const m of mein(a)) if (m.sex === 's' && G.age(m) >= G.ADULT && G.age(m) <= 84) for (const h of mein(b)) if (h.sex === 'h' && G.age(h) >= G.ADULT && G.age(h) <= 84 && !G.fitSize(m, h).stop) return [m, h]; return null; };
  function rezept(c, n) { const S = G.s, [a, b] = KREUZ[c.id], p = paar(c), h = !p && [...mein(c.a), ...mein(c.b)][0]; (S.tp.x ||= {})[c.id] ||= n; return { k: 'x:' + c.id, x: c.id, tip: `${p ? `${p[0].name} und ${p[1].name} würden gut zusammenpassen. ` : h ? `Bei ${h.name} fällt mir etwas ein. ` : ''}${a} ${b}` }; }
  G.besuchText = n => { const S = G.s, T = S.tp ||= {}, B = T.b ||= {}, L = [G.npcChat(n), ...BESUCH[n]], i = B[n] = ((B[n] ?? -1) + 1) % L.length; return L[i]; };
  G.tipp = n => {
    const S = G.s, T = S.tp ||= {}, g = T.g ||= [], N = D.npcBy[n], neu = L => L.filter(k => !g.includes(k)), offen = D.crosses.filter(c => !S.dex.b.includes(c.id)), kennt = c => [...c.A, ...c.B].some(b => N.breeds.includes(b)), X = L => L.map(c => 'x:' + c.id);
    const merk = k => { const i = g.indexOf(k); if (i >= 0) g.splice(i, 1); g.push(k); if (g.length > 200) g.shift(); };
    const sag = k => { merk(k); if (k[0] === 'x') return rezept(D.crosses.find(c => 'x:' + c.id === k), n); return { k, tip: k[0] === 'a' ? ALLE[+k.slice(1)] : EIGEN[n][+k.slice(n.length)] }; };
    // Was gerade gefragt ist, erzählt vor allem der Händler, und jede Neuigkeit nur einmal
    if (S.trend && rnd() < (n === 'rudi' ? .5 : .12)) { const k = 'm:' + S.trend.k + S.trend.v; if (!g.includes(k)) { merk(k); return { k, tip: `Gerade gefragt: ${G.trendText()}. Solche Pferde bringen im Moment rund 30 % mehr.` }; } }
    // Kreuzungen zuerst mit den Rassen dieses Nachbarn, gern passend zu einem Pferd aus dem eigenen Stall
    let K = neu(X(offen.filter(kennt))); if (!K.length || N.breeds[0] === '*') K = neu(X(offen)); const da = K.filter(k => { const c = D.crosses.find(c => 'x:' + c.id === k); return mein(c.a).length || mein(c.b).length; }); if (da.length && rnd() < .6) K = da;
    const E = neu(EIGEN[n].map((_, i) => n + i)), A = neu(ALLE.map((_, i) => 'a' + i)), r = rnd(), Q = r < .48 ? [K, E, A] : r < .82 ? [E, K, A] : [A, E, K], q = Q.find(L => L.length); if (q) return sag(pick(q));
    return sag(pick([...X(offen), ...EIGEN[n].map((_, i) => n + i), ...ALLE.map((_, i) => 'a' + i)].sort((a, b) => g.indexOf(a) - g.indexOf(b)).slice(0, 5)));
  };
  // Von wem stammt das Rezept einer noch nicht gezüchteten Kreuzung?
  G.rezeptVon = id => { const n = G.s.tp?.x?.[id]; return n && D.npcBy[n] ? D.npcBy[n].name : ''; };
})(Game);
if (typeof module !== 'undefined') module.exports = Game;
