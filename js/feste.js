/* Kleine Feste zur Jahreszeit: Eiersuche im Frühling, Seifenblasen im Sommer, Laternenritt im Herbst. Im Winter gibt es das Weihnachtsfoto (weihnachten.js).
   Freiwillig und einmal je Jahr. Die Szenen stehen in feste3d.js. Gespeichert: S.jzT (Jahreszeit des letzten Fests), S.jzE (Einladung gezeigt), S.count.jz. Ohne Grafik. */
if (typeof require !== 'undefined' && typeof Game === 'undefined') globalThis.Game = require('./avatar.js');
(G => {
  const rnd = () => Math.random(), cl = (v, a, b) => Math.max(a, Math.min(b, v)), pick = a => a[Math.floor(rnd() * a.length)];
  D.feste = [
    { k: 'ei', n: 'Eiersuche', s: 'Dein Pferd spitzt die Ohren, wo Eier liegen', frage: 'Wer kommt mit auf Eiersuche?', los: 'Körbchen holen', t: 'Die Osterglocken blühen, und irgendjemand hat bunte Eier auf dem Hof versteckt. Gehst du mit einem Pferd auf die Suche?',
      e: [['Der Hase war schlauer', 'Diesmal waren die Verstecke zu gut. {n} hat dafür die Möhren aus dem Körbchen gefunden.'], ['Ein paar Schätze', 'Das Körbchen ist nicht leer geblieben, und {n} hat beim Suchen kräftig mitgeschnuppert.'], ['Volles Körbchen!', 'Alle Eier gefunden! {n} hat genau gezeigt, wo man nachsehen muss.']] },
    { k: 'blase', n: 'Sommerfest mit Seifenblasen', s: 'Mit der Pferdenase Seifenblasen stupsen', frage: 'Wer stupst die Seifenblasen?', los: 'Zum Fest', t: 'Lampions hängen vor dem Stall, es gibt Limonade, und die Kinder pusten Seifenblasen. Welches Pferd darf mitmachen?',
      e: [['Lieber zugeschaut', '{n} fand die schillernden Kugeln erst einmal nur zum Staunen. Die Kinder hatten trotzdem Spaß.'], ['Plopp!', '{n} hat den Dreh raus und stupst eine Blase nach der anderen. Die Kinder jubeln.'], ['Star des Sommerfests', 'Kaum eine Blase kam an {n} vorbei. Vom ganzen Hof gab es Applaus.']] },
    { k: 'laterne', n: 'Laternenritt', s: 'Mit den Kindern Lichter in den Abend tragen', frage: 'Wer führt den Laternenzug an?', los: 'Laternen anzünden', t: 'Früh wird es dunkel. Die Kinder aus dem Dorf haben Laternen gebastelt und warten auf ein Pferd, das den Zug anführt. Seid ihr dabei?',
      e: [['Ein Zug im Dunkeln', 'Viele Laternen blieben aus, doch die Kinder haben einfach lauter gesungen. {n} lief brav voran.'], ['Schöner Laternenzug', 'Ein Licht nach dem anderen ging an. {n} ging so ruhig voran, dass niemand den Anschluss verlor.'], ['Der ganze Weg leuchtet', 'Jede Laterne brennt, und die Melodie klang bis ins Dorf. An diesen Abend denken alle noch lange.']] }
  ];
  const fest = () => D.feste[G.s.turn % 4] || null;
  G.jzPferde = () => G.s.horses.filter(h => !h.away && !h.guest && !G.isIll(h) && (fest()?.k !== 'laterne' || G.age(h) >= 4));
  G.jzDa = () => { const f = fest(); return f && G.s.jzT !== G.s.turn && G.jzPferde().length ? f : null; };
  // Zum Beginn der Jahreszeit wird einmal gefragt, danach steht es unter „Heute“. Ganz am Anfang des Spiels noch nicht
  G.jzFragen = () => { const S = G.s, f = G.jzDa(); if (!f || S.jzE === S.turn) return null; S.jzE = S.turn; return f; };
  const today = G.today; G.today = () => { const T = today(), f = G.s.turn > 0 && G.jzDa(); if (f) T.push({ p: 0, i: 'sonne', t: f.n, s: f.s, a: 'jahrfest', d: {} }); return T; };
  // q von 0 bis 1: wie gut es lief. Auch ohne Glück ist es ein schöner Tag
  G.jzEnde = (h, q) => { const f = G.jzDa(), S = G.s; if (!f) return null; S.jzT = S.turn; q = cl(q, 0, 1); const st = q >= .99 ? 2 : q >= .45 ? 1 : 0, rep = 1 + st * 2, t0 = h.trust; S.rep += rep; h.trust = cl(h.trust + 1 + st, 0, 100); G.setJoy(h, st ? 1 : 0); S.count.jz = (S.count.jz || 0) + 1; G.log(`${f.n} mit ${h.name}.`); return { st, n: f.n, titel: f.e[st][0], text: f.e[st][1].replaceAll('{n}', h.name), rep, trust: Math.round(h.trust - t0), joy: st ? 1 : 0 }; };

  /* Eiersuche: vier Eier in acht Verstecken [x, z, was dort steht], sechs Versuche. nah sagt, wie dicht das nächste Ei an der Stelle liegt, an der zuletzt gesucht wurde */
  D.eiOrte = [[-2.05, -1.65, 'topf'], [-1.95, .10, 'korb'], [-1.35, 1.25, 'stiefel'], [-.25, 1.55, 'kanne'], [.85, 1.45, 'blumen'], [1.95, .75, 'eimer'], [2.10, -.75, 'karre'], [1.65, -1.95, 'ballen']];
  G.eiStart = () => { const L = D.eiOrte.map((_, i) => i).sort(() => rnd() - .5).slice(0, 4); return { eier: L, offen: new Set(L), zu: new Set(), rest: 6 }; };
  G.eiNah = (X, i) => { const [x, z] = D.eiOrte[i]; let m = 99; for (const j of X.offen) if (j !== i) m = Math.min(m, Math.hypot(D.eiOrte[j][0] - x, D.eiOrte[j][1] - z)); return m < 1.45 ? 2 : m < 2.3 ? 1 : 0; };
  G.eiSuch = (X, i) => { if (X.zu.has(i) || X.rest < 1) return null; X.zu.add(i); X.rest--; const da = X.offen.delete(i), nah = X.offen.size ? G.eiNah(X, i) : -1; return { da, nah, fertig: !X.offen.size || !X.rest, n: X.eier.length - X.offen.size }; };
  // Laternen: zwölf am Weg, Abstand in Metern
  D.laternen = { n: 12, ab: 4.4, fenster: .95 };
})(Game);
if (typeof module !== 'undefined') module.exports = Game;
