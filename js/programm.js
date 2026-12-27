/* Abwechslung im Training: Für jede Übung gibt es mehrere Programme mit eigenen Stationen, dazu oft eine kleine Aufgabe des Tages und wechselndes Licht.
   Die Bedienung bleibt gleich. Was zuletzt dran war, kommt so bald nicht wieder.
   Gespeichert in S.prog { Übung: letztes Programm } und S.aufL (letzte Aufgaben). Ohne Grafik, die Stationen baut world.js. */
if (typeof require !== 'undefined' && typeof Game === 'undefined') globalThis.Game = require('./uebung.js');
(G => {
  const rnd = () => Math.random(), pick = a => a[Math.floor(rnd() * a.length)];
  // Zehn Stationen je Programm. Der Name bestimmt, was am Weg steht und ob das Pferd hält, Schritt geht oder trabt (D.gangZu)
  D.programm = {
    nerv: [['Mutprobe', 0], ['Kinderfest', ['Losgehen', 'Luftballons', 'Fähnchen', 'Großer Ball', 'Stillstehen', 'Luftballons', 'Schirm', 'Fähnchen', 'Plane', 'Loben']], ['Wasser und Krach', ['Losgehen', 'Gießkanne', 'Pfütze', 'Rappeldosen', 'Stillstehen', 'Plane', 'Gießkanne', 'Rappeldosen', 'Pfütze', 'Loben']], ['Auf der Baustelle', ['Losgehen', 'Flatterband', 'Kegel', 'Autoreifen', 'Stillstehen', 'Holzbrücke', 'Flatterband', 'Autoreifen', 'Kegel', 'Loben']]],
    ext: [['Führen und Halten', 0], ['Kegelslalom', ['Antreten', 'Kegel', 'Kegel', 'Kegel', 'Halten', 'Antreten', 'Kegel', 'Kegel', 'Antraben', 'Aufstellen']], ['Tor und Brücke', ['Antreten', 'Weidetor', 'Halten', 'Antreten', 'Holzbrücke', 'Halten', 'Antreten', 'Weidetor', 'Im Trab folgen', 'Aufstellen']], ['Bummel durchs Dorf', ['Losgehen', 'Parkbank', 'Fahrrad', 'Stillstehen', 'Antreten', 'Strohballen', 'Antraben', 'Durchparieren', 'Halten', 'Loben']]],
    ausd: [['Feld und Wiese', 0], ['Am Bach entlang', ['Losgehen', 'Bach', 'Baumstamm', 'Holzbrücke', 'Halten', 'Antreten', 'Bach', 'Engstelle', 'Pfütze', 'Heimweg']], ['Durchs Dorf', ['Losgehen', 'Parkbank', 'Fahrrad', 'Weidetor', 'Stillstehen', 'Antreten', 'Strohballen', 'Fahrrad', 'Parkbank', 'Heimweg']], ['Waldrunde', ['Losgehen', 'Laubhaufen', 'Baumstamm', 'Engstelle', 'Laubhaufen', 'Halten', 'Antreten', 'Pfütze', 'Baumstamm', 'Heimweg']]],
    gang: [['Stangenreihe', 0], ['Cavaletti', ['Antraben', 'Cavaletti', 'Cavaletti', 'Im Takt', 'Cavaletti', 'Schwung', 'Cavaletti', 'Cavaletti', 'Im Takt', 'Loben']], ['Stangen und Kegel', ['Antraben', 'Stange', 'Kegel', 'Stange', 'Kegel', 'Im Takt', 'Stange', 'Kegel', 'Schwung', 'Loben']]],
    zug: [['Gurt und Leinen', 0], ['Fahren vom Boden', ['Auflegen', 'Antreten', 'Leinen spüren', 'Kegel', 'Kegel', 'Halten', 'Antreten', 'Kegel', 'Halten', 'Loben']], ['Holz rücken', ['Auflegen', 'Stillstehen', 'Antreten', 'Leinen spüren', 'Holzbrücke', 'Halten', 'Antreten', 'Strohballen', 'Stillstehen', 'Loben']]],
    tempo: [['Austoben', 0], ['Fangen spielen', ['Losstürmen', 'Haken schlagen', 'Volle Fahrt', 'Luftsprung', 'Lange Seite', 'Haken schlagen', 'Bocksprung', 'Volle Fahrt', 'Auslaufen', 'Verschnaufen']], ['Sprint und Pause', ['Angaloppieren', 'Sprint', 'Durchatmen', 'Sprint', 'Durchatmen', 'Lange Seite', 'Sprint', 'Durchatmen', 'Strecken', 'Auslaufen']]],
    distanz: [['Lange Strecke', 0], ['Hügelland', ['Anreiten', 'Bergauf', 'Atem holen', 'Auf der Kuppe', 'Bergab', 'Takt finden', 'Bergauf', 'Kräfte sparen', 'Zulegen', 'Ankunft']], ['Durch den Wald', ['Anreiten', 'Waldweg', 'Über Wurzeln', 'Lichtung', 'Rhythmus', 'Waldweg', 'Durchatmen', 'Locker bleiben', 'Zulegen', 'Ankunft']]],
    toelt: [['Tölt am langen Zügel', 0], ['Tempo wechseln', ['Antölten', 'Langsames Tempo', 'Verstärken', 'Zurückführen', 'Verstärken', 'Zurückführen', 'Takt halten', 'Verstärken', 'Schnelles Tempo', 'Durchparieren']], ['Schritt und Tölt', ['Antölten', 'Langsames Tempo', 'Langer Zügel', 'Antölten', 'Takt halten', 'Langer Zügel', 'Antölten', 'Verstärken', 'Zurückführen', 'Loben']]],
    rennen: [['Galopparbeit', 0], ['Tempowechsel', ['Start', 'Schnelles Stück', 'Erholen', 'Schnelles Stück', 'Erholen', 'Rhythmus', 'Schnelles Stück', 'Erholen', 'Endspurt', 'Ziellinie']], ['Finish üben', ['Start', 'Einordnen', 'Rhythmus', 'Anschluss halten', 'Luft holen', 'Lauern', 'Aufrücken', 'Lücke nutzen', 'Endspurt', 'Ziellinie']]]
  };
  // k Übung an der Hand oder Szene (rennen, distanz). Rückgabe { n Name, c Stationen oder 0 } oder null
  G.programm = k => { const L = D.programm[k]; if (!L) return null; const P = G.s.prog ||= {}, W = L.map((_, i) => i).filter(i => i !== P[k]), i = pick(W); P[k] = i; return { n: L[i][0], c: L[i][1] }; };

  /* Aufgabe des Tages: ok(q) prüft die zehn Treffer (1 perfekt, ab .7 gut, bis .3 verpasst), bald sagt, wann sie sicher geschafft oder verpasst ist */
  const perf = v => v >= 1, gut = v => v >= .7, folge = (q, f) => { let m = 0, r = 0; for (const v of q) { r = f(v) ? r + 1 : 0; m = Math.max(m, r); } return m; };
  D.aufgabe = {
    drei: { t: 'Drei perfekte Treffer in Folge', ok: q => folge(q, perf) >= 3 }, anfang: { t: 'Die ersten vier ohne Fehltritt', ok: q => q.length >= 4 && q.slice(0, 4).every(gut) }, schluss: { t: 'Der letzte Treffer perfekt', ok: q => q.length === 10 && perf(q[9]) },
    acht: { t: 'Acht gute Treffer', ok: q => q.filter(gut).length >= 8 }, paare: { t: 'Zweimal zwei perfekte hintereinander', ok: q => { let n = 0; for (let i = 1; i < q.length; i++) if (perf(q[i]) && perf(q[i - 1])) { n++; i++; } return n >= 2; } },
    steigern: { t: 'Die zweite Hälfte besser als die erste', ok: q => q.length === 10 && q.slice(5).reduce((a, b) => a + b, 0) > q.slice(0, 5).reduce((a, b) => a + b, 0) }, sieben: { t: 'Sieben gute Treffer am Stück', ok: q => folge(q, gut) >= 7 }, fuenf: { t: 'Fünf perfekte Treffer', ok: q => q.filter(perf).length >= 5 },
    mitte: { t: 'Der fünfte und sechste Treffer perfekt', ok: q => q.length > 5 && perf(q[4]) && perf(q[5]) }
  };
  G.AUFGABE = .05; // Zuschlag zum Fortschritt
  G.aufgabe = () => { const S = G.s; if (rnd() < .35) return null; const k = pick(Object.keys(D.aufgabe).filter(k => !(S.aufL || []).includes(k))); S.aufL = [k, ...(S.aufL || [])].slice(0, 4); return { k, t: D.aufgabe[k].t }; };
  G.aufgabeOk = (A, q) => !!A && D.aufgabe[A.k].ok(q);
  // Tageszeit einer Trainingseinheit: morgens tief und kühl, mittags wie immer, abends warm
  G.tageszeit = () => pick(['morgen', 'mittag', 'mittag', 'abend']);
})(Game);
if (typeof module !== 'undefined') module.exports = Game;
