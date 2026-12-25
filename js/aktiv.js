/* Drei Pflegeaktivitäten zum Mitmachen, jede mit eigenem Handgriff: Duschen (mit dem Wasserstrahl streichen, unten anfangen), Kunststücke (Zeichen merken und nachmachen), Einflechten (Strähnen in Schwung wischen).
   Gespeichert in h.kunst (gelernte Kunststücke) und h.zopf (Jahreszeit, in der die Mähne eingeflochten ist). Ohne Grafik. */
if (typeof require !== 'undefined' && typeof Game === 'undefined') globalThis.Game = require('./pflege.js');
(G => {
  const rnd = () => Math.random(), cl = (v, a, b) => Math.max(a, Math.min(b, v)), pick = a => a[Math.floor(rnd() * a.length)], T = (t, h) => t.replaceAll('{n}', h.name);
  Object.assign(D.care, {
    waschen: { n: 'Duschen', i: 'Mit dem Schlauch über Beine, Schulter und Rücken. Herrlich nach dem Training und an heißen Tagen.', c: 5, gut: ['müde', 'erschöpft'], schlecht: ['scheu'], e: { top: [5, -16, 1], gut: [3, -10, 0], nix: [0, -4, 0], bad: [-3, 1, -1] },
      t: { top: ['{n} hält die Nase in den Strahl und schnaubt vor Vergnügen.'], gut: ['Frisch und sauber. {n} schüttelt sich, und du bist auch nass.'], nix: ['Halb nass, halb trocken. Für heute reicht das {n}.'], bad: ['Das kalte Wasser war {n} gar nicht geheuer.'] } },
    kunst: { n: 'Kunststücke üben', i: 'Kopf senken, lachen, Huf geben: Merke dir die Zeichen und zeige sie in derselben Reihenfolge.', c: 0, gut: ['gelangweilt', 'übermütig', 'ausgeglichen'], schlecht: ['erschöpft'], e: { top: [6, 2, 2], gut: [4, 2, 1], nix: [1, 1, 0], bad: [0, 1, 0] },
      t: { top: ['Alles in der richtigen Reihenfolge! {n} verbeugt sich vor Stolz.'], gut: ['Fast perfekt. {n} hat sichtlich Spaß am Lernen.'], nix: ['Heute gerät alles durcheinander. {n} nimmt es mit Humor.'], bad: [''] } },
    zopf: { n: 'Mähne einflechten', i: 'Strähne für Strähne. Sieht festlich aus und macht bei Schauen und in der Dressur Eindruck.', c: 0, gut: ['ausgeglichen', 'müde'], schlecht: ['übermütig'], e: { top: [3, -4, 1], gut: [2, -3, 0], nix: [0, 0, 0], bad: [0, 0, 0] },
      t: { top: ['Ein Zopf wie aus dem Bilderbuch. {n} trägt den Kopf gleich ein Stück höher.'], gut: ['Ein schöner Zopf, nur eine Strähne steht ab.'], nix: ['Das sieht eher nach Vogelnest aus. {n} schüttelt es wieder heraus.'], bad: [''] } }
  });
  G.careKeys.push('waschen', 'kunst', 'zopf');
  const careCheck = G.careCheck; G.careCheck = (h, k) => careCheck(h, k) || (k === 'waschen' && G.s.turn % 4 === 3 ? 'Im Winter zu kalt' : k === 'waschen' && G.age(h) < 1 ? 'Noch zu klein' : k === 'kunst' && G.age(h) < 4 ? 'Ab einem Jahr' : k === 'zopf' && Gen.avg(h.q.stand || [0, 0]) > .45 ? 'Mit Stehmähne geht das nicht' : k === 'zopf' && (G.age(h) < 4 || Gen.avg(h.q.mane) < .1) ? 'Dafür ist die Mähne zu kurz' : '');
  const start = (h, k) => { const w = G.careCheck(h, k); if (w) return `${h.name}: ${w}`; const S = G.s, C = D.care[k]; if (C.c) G.pay(C.c, 'Beschäftigung und Erholung'); if (h.care?.t !== S.turn) h.care = { t: S.turn, k: [] }; h.care.k.push(k); h.careT = S.turn; return { h, k, t0: h.trust, f0: G.fat(h) }; };
  // Ergebnis in derselben Form wie bei allen anderen Pflegeaktionen
  const ende = (X, tier, more) => { const h = X.h, C = D.care[X.k], [tr, fa, jo] = C.e[tier]; h.trust = cl(h.trust + tr, 0, 100); h.fat = cl(G.fat(h) + fa, 0, 100); if (jo) G.setJoy(h, jo); G.s.count.care = (G.s.count.care || 0) + 1; return { tier, k: X.k, n: C.n, text: T(pick(C.t[tier]), h), trust: Math.round(h.trust - X.t0), fat: Math.round(G.fat(h) - X.f0), joy: jo, more }; };

  // ---------- Duschen: Beginnt der kalte Strahl am Rücken, erschrickt das Pferd. Richtig ist von unten nach oben ----------
  D.dusche = { bein: ['hufvl', 'vorarm', 'hufhl'], rumpf: ['schulter', 'brust', 'hals', 'ruecken', 'bauch', 'kruppe', 'keule'] };
  G.duStart = h => { const X = start(h, 'waschen'); return typeof X === 'string' ? X : Object.assign(X, { nass: {}, warm: 0, schreck: 0, fertig: false }); };
  // dt Sekunden Wasser auf Stelle k; Rückgabe: 'schreck', 'fertig' (Stelle sauber) oder nichts
  G.duNass = (X, k, dt) => { const B = D.dusche.bein, L = [...B, ...D.dusche.rumpf]; if (!L.includes(k) || X.fertig || X.nass[k] >= 1) return ''; if (!B.includes(k) && X.warm < 1) { X.ko = (X.ko || 0) + dt; if (X.ko > .12) { X.ko = -1.4; X.schreck++; X.h.trust = cl(X.h.trust - 1, 0, 100); return 'schreck'; } return ''; } X.nass[k] = (X.nass[k] || 0) + dt / .55; if (X.nass[k] < 1) return ''; X.nass[k] = 1; if (B.includes(k)) X.warm++; X.fertig = L.every(q => X.nass[q] >= 1); return 'fertig'; };
  G.duAnteil = X => [...D.dusche.bein, ...D.dusche.rumpf].reduce((a, k) => a + Math.min(1, X.nass[k] || 0), 0) / 10;
  G.duEnde = X => ende(X, X.schreck > 1 ? 'nix' : X.fertig ? X.schreck ? 'gut' : 'top' : G.duAnteil(X) > .5 ? 'gut' : 'nix', X.schreck ? 'Tipp: Kaltes Wasser immer zuerst an die Beine, dann langsam nach oben.' : '');

  // ---------- Kunststücke: drei Runden, jede Folge wird um ein Zeichen länger ----------
  D.zeichen = { senk: 'Kopf senken', lach: 'Lachen', huf: 'Huf geben', hoch: 'Stolz schauen' }; D.kunst = ['Küsschen geben', 'Auf Kommando lachen', 'Winken mit dem Huf', 'Sich verbeugen', 'Dich umarmen'];
  const folge = n => { const Z = Object.keys(D.zeichen), L = []; while (L.length < n) { const z = pick(Z); if (z !== L.at(-1) || rnd() < .15) L.push(z); } return L; };
  G.kuStart = h => { const X = start(h, 'kunst'); return typeof X === 'string' ? X : Object.assign(X, { runde: 0, folge: folge(3), i: 0, ok: 0, fehler: 0, fertig: false }); };
  // Rückgabe: 'weiter', 'runde' (Folge geschafft), 'falsch', 'ende'
  G.kuTipp = (X, z) => { if (X.fertig) return 'ende'; if (z !== X.folge[X.i]) { X.fehler++; X.i = 0; if (X.fehler > 1) { X.fertig = true; } return 'falsch'; } if (++X.i < X.folge.length) return 'weiter'; X.ok++; X.runde++; X.i = 0; if (X.runde > 2) X.fertig = true; else X.folge = folge(3 + X.runde); return 'runde'; };
  G.kuEnde = X => { const h = X.h, tier = X.ok > 2 ? 'top' : X.ok > 0 ? 'gut' : 'nix', n = h.kunst || 0; let more = ''; if (tier === 'top' && n < D.kunst.length) { h.kunst = n + 1; G.s.rep += 2; more = `Neues Kunststück: ${D.kunst[n]}. Ansehen +2.`; } return ende(X, tier, more); };

  // ---------- Einflechten: Die Strähne, die leuchtet, wandert zur Mitte ----------
  G.zoStart = h => { const X = start(h, 'zopf'); return typeof X === 'string' ? X : Object.assign(X, { i: 0, n: 10, fehler: 0, seite: rnd() < .5 ? 1 : -1, bild: [] }); };
  // richtung 1 nach rechts, -1 nach links: Die linke Strähne wird nach rechts gelegt und umgekehrt
  G.zoTipp = (X, richtung) => { const gut = richtung === -X.seite; if (!gut) X.fehler++; X.bild.push(gut ? X.seite : 0); X.i++; X.seite = rnd() < .22 ? X.seite : -X.seite; X.fertig = X.i >= X.n; return gut; };
  G.zoEnde = X => { const tier = X.fertig && X.fehler < 2 ? 'top' : X.fertig && X.fehler < 4 ? 'gut' : 'nix'; if (tier !== 'nix') X.h.zopf = G.s.turn; return ende(X, tier, tier === 'nix' ? '' : 'Bis zum Ende der Jahreszeit eingeflochten: Schau, Dressur und Körung laufen besser.'); };
  G.geflochten = h => h.zopf === G.s.turn;
  const showA = G.showA; G.showA = (h, d) => showA(h, d) + (G.geflochten(h) && ['schau', 'fohlen', 'dressur'].includes(d) ? 1.4 : 0);
  const koMarks = G.koMarks; G.koMarks = h => { const L = koMarks(h); return G.geflochten(h) ? L.map(([n, w, v, ...r], i) => [n, w, v + (i ? 0 : .3), ...r]) : L; };

  // ---------- Ein Menü für alles: Gruppen und Einträge. art: schnell zeigt das Ergebnis gleich auf der Karte, mit heißt zum Mitmachen ----------
  D.pflegeMenue = [
    { n: 'Körperpflege', L: [['groom', 'mit'], ['hufe', 'mit'], ['waschen', 'mit'], ['massage', 'mit'], ['solarium', 'schnell'], ['zopf', 'mit']] },
    { n: 'Spielen und Naschen', L: [['kunst', 'mit'], ['ball', 'schnell'], ['futter', 'schnell'], ['spiegel', 'schnell'], ['leckerli', 'schnell']] },
    { n: 'Etwas unternehmen', L: [['ausritt', 'mit'], ['extra', 'mit']] }
  ];
  D.toyT = { ball: 'Zum Anstupsen und Hinterherlaufen.', futter: 'Rollt und lässt nach und nach Futter fallen.', spiegel: 'Schaut immer jemand zurück.' };
  /* Ein Eintrag fertig für die Anzeige: { k, art, n Name, i Erklärung, c Kosten, zu Grund warum nicht, da erledigt, wie Aussicht, z zählt zu den zwei Dingen je Jahreszeit } */
  G.pflegeEintrag = (h, k, art) => { const S = G.s, toy = D.toys[k];
    if (k === 'groom') { const da = h.groomed === S.turn; return { k, art, n: h.krl ? 'Putzen und kraulen' : 'Putzen und Lieblingsstelle suchen', i: h.krl ? `Am liebsten hier: ${D.zone[h.krl]}.` : 'Achte auf Ohren und Lippe, dann verrät dir jedes Pferd seine Stelle.', kr: 1, da, zu: da ? 'erledigt' : h.away ? 'verliehen' : S.kraft < 1 ? 'Keine Kraft mehr' : '' }; }
    if (k === 'hufe') { const da = h.hufT === S.turn; return { k, art, n: 'Hufe auskratzen', i: 'Gepflegte Hufe schützen vor Verletzungen. Manchmal steckt etwas darin.', da, zu: da ? 'erledigt' : h.away ? 'verliehen' : '' }; }
    const q = toy ? 'spiel' : k, C = G.careOf(q), w = G.careCheck(h, q), da = h.care?.t === S.turn && h.care.k.includes(q) && (!toy || h.toyNow?.k === k), O = G.careOdds(h, q, toy ? k : undefined), l = toy && h.toy?.[k];
    return { k: q, toy: toy ? k : undefined, art, n: toy || C.n, i: toy ? D.toyT[k] + (l > 0 ? ' Lieblingsspielzeug!' : l < 0 ? ' Mag es nicht.' : l === 0 ? ' Findet es ganz nett.' : '') : C.i, c: C.c, kr: C.kr, da, zu: da ? 'erledigt' : w === 'Schon gemacht' && toy ? 'Heute gibt es schon ein Spielzeug' : w, wie: O.bad > .26 ? ['riskant', 'b'] : O.bad < .13 ? ['passt gut', 'g'] : null, z: 1 }; };
})(Game);
if (typeof module !== 'undefined') module.exports = Game;
