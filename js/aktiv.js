/* Das Pflegemenü und seine neueren Aktivitäten. Schnell erledigt: ein Tipp, das Ergebnis steht gleich auf der Karte (Kurz putzen, Zweige, Spaziergang). Zum Mitmachen mit eigenem Handgriff: Duschen (mit dem Wasserstrahl streichen, unten anfangen) und Kunststücke (Zeichen merken und nachmachen).
   Gespeichert in h.kunst (gelernte Kunststücke). Ohne Grafik. */
if (typeof require !== 'undefined' && typeof Game === 'undefined') globalThis.Game = require('./pflege.js');
(G => {
  const rnd = () => Math.random(), cl = (v, a, b) => Math.max(a, Math.min(b, v)), pick = a => a[Math.floor(rnd() * a.length)], T = (t, h) => t.replaceAll('{n}', h.name);
  Object.assign(D.care, {
    waschen: { n: 'Duschen', i: 'Mit dem Schlauch über Beine, Schulter und Rücken. Herrlich nach dem Training und an heißen Tagen.', c: 5, gut: ['müde', 'erschöpft'], schlecht: ['scheu'], e: { top: [5, -16, 1], gut: [3, -10, 0], nix: [0, -4, 0], bad: [-3, 1, -1] },
      t: { top: ['{n} hält die Nase in den Strahl und schnaubt vor Vergnügen.'], gut: ['Frisch und sauber. {n} schüttelt sich, und du bist auch nass.'], nix: ['Halb nass, halb trocken. Für heute reicht das {n}.'], bad: ['Das kalte Wasser war {n} gar nicht geheuer.'] } },
    kunst: { n: 'Kunststücke üben', i: 'Kopf senken, lachen, Huf geben: Merke dir die Zeichen und zeige sie in derselben Reihenfolge.', c: 0, gut: ['gelangweilt', 'übermütig', 'ausgeglichen'], schlecht: ['erschöpft'], e: { top: [6, 2, 2], gut: [4, 2, 1], nix: [1, 1, 0], bad: [0, 1, 0] },
      t: { top: ['Alles in der richtigen Reihenfolge! {n} verbeugt sich vor Stolz.'], gut: ['Fast perfekt. {n} hat sichtlich Spaß am Lernen.'], nix: ['Heute gerät alles durcheinander. {n} nimmt es mit Humor.'], bad: [''] } },
    zweige: { n: 'Zweige zum Knabbern', i: 'Frische Obstbaumzweige. Knabbern beschäftigt lange und tut den Zähnen gut.', c: 0, gut: ['gelangweilt', 'ausgeglichen', 'krank'], schlecht: [], e: { top: [4, -4, 2], gut: [2, -3, 1], nix: [0, 0, 0], bad: [-1, 0, 0] },
      t: { top: ['{n} schält jeden Zweig einzeln ab und schließt dabei die Augen.', 'Zwei Stunden lang ist aus der Box von {n} nur zufriedenes Knuspern zu hören.'], gut: ['{n} knabbert die Rinde fein säuberlich ab.', 'Erst die Blätter, dann die Rinde. {n} hat zu tun.'], nix: ['{n} sortiert die Zweige einmal um und lässt sie liegen.'], bad: ['Der war bitter! {n} verzieht das Maul und schaut dich vorwurfsvoll an.'] } },
    spazieren: { n: 'Spaziergang an der Hand', i: 'Eine ruhige Runde ums Dorf. Gut für müde und für schüchterne Pferde.', c: 0, kr: 1, gut: ['müde', 'scheu', 'gelangweilt'], schlecht: ['übermütig'], e: { top: [6, -8, 1], gut: [4, -5, 1], nix: [1, -2, 0], bad: [-2, 0, 0] },
      t: { top: ['Schulter an Schulter durch die Felder. {n} braucht den Strick gar nicht.', '{n} bleibt an jeder Hecke stehen, und du hast es heute nicht eilig.'], gut: ['Eine schöne Runde. {n} geht ruhig neben dir her.', '{n} grüßt alle Nachbarn und kommt entspannt nach Hause.'], nix: ['Ihr dreht am Dorfrand wieder um. Frische Luft war es trotzdem.'], bad: ['Eine flatternde Plane! {n} will lieber nach Hause.'] } }
  });
  G.careKeys.push('waschen', 'kunst', 'zweige', 'spazieren');
  const careCheck = G.careCheck; G.careCheck = (h, k) => careCheck(h, k) || (k === 'waschen' && G.s.turn % 4 === 3 ? 'Im Winter zu kalt' : k === 'waschen' && G.age(h) < 1 ? 'Noch zu klein' : k === 'kunst' && G.age(h) < 4 ? 'Ab einem Jahr' : k === 'spazieren' && G.age(h) < 2 ? 'Noch zu klein' : '');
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

  // ---------- Kurz putzen: ohne Suche nach der Lieblingsstelle ----------
  G.putzKurz = h => { const t0 = h.trust, r = G.groom(h); return typeof r === 'string' ? r : { tier: 'gut', k: 'putz', n: 'Kurz putzen', text: T(pick(['{n} glänzt wieder.', 'Staub raus, Schweif verlesen, fertig.', 'Einmal von vorn bis hinten gebürstet. {n} schnaubt zufrieden.']), h), trust: Math.round(h.trust - t0), fat: 0, joy: 0 }; };
  // Hufe ohne eigene Szene: Steckt etwas darin, wird es gleich auf die sicherste Art erledigt
  G.hufKurz = h => { const X = G.huStart(h); if (typeof X === 'string') return X; const A = X.k ? D.hufe[X.k].a : null, w = A && G.huWahl(X, A.reduce((b, a, i) => (a.p ?? 1) > (A[b].p ?? 1) ? i : b, 0)), E = G.huFertig(X); return { tier: w && !w.good ? 'nix' : 'gut', k: 'hufk', n: 'Hufe kurz auskratzen', text: w ? w.text : T(pick(['Vier saubere Hufe, alles in Ordnung.', '{n} gibt brav einen Huf nach dem anderen.']), h), more: w?.kosten ? `Der Hufschmied bekommt ${w.kosten} Taler.` : '', trust: E.trust, fat: 0, joy: 0 }; };

  // ---------- Ein Menü für alles, in zwei Gruppen: sofort erledigt oder mit eigener Szene ----------
  D.pflegeMenue = [
    { n: 'Schnell erledigt', L: ['putz', 'hufk', 'leckerli', 'zweige', 'ball', 'futter', 'spiegel', 'spazieren', 'solarium'] },
    { n: 'Zum Mitmachen', L: ['groom', 'hufe', 'waschen', 'massage', 'kunst', 'ausritt', 'extra'] }
  ];
  D.toyT = { ball: 'Zum Anstupsen und Hinterherlaufen.', futter: 'Rollt und lässt nach und nach Futter fallen.', spiegel: 'Schaut immer jemand zurück.' };
  /* Ein Eintrag fertig für die Anzeige: { k, n Name, i Erklärung, c Kosten, zu Grund warum nicht, da erledigt, wie Aussicht, z zählt zu den zwei Dingen je Jahreszeit } */
  // Ist die Lieblingsstelle gefunden, gehört das Kraulen zum schnellen Putzen und die Suche entfällt
  G.pflegeListe = (h, M) => M.L.filter(k => k !== 'groom' || !h.krl);
  G.pflegeEintrag = (h, k) => { const S = G.s, toy = D.toys[k];
    if (k === 'groom' || k === 'putz') { const da = h.groomed === S.turn, such = k === 'groom'; return { k, n: such ? 'Lieblingsstelle suchen' : h.krl ? 'Putzen und kraulen' : 'Kurz putzen', i: such ? 'Putzen und kraulen. Ohren und Lippe verraten dir, wo es am schönsten ist.' : h.krl ? `Am liebsten hier: ${D.zone[h.krl]}.` : 'Einmal durchbürsten, damit das Fell glänzt.', kr: 1, da, zu: da ? 'Schon geputzt' : h.away ? 'verliehen' : S.kraft < 1 ? 'Keine Kraft mehr' : '' }; }
    if (k === 'hufe' || k === 'hufk') { const da = h.hufT === S.turn; return { k, n: k === 'hufk' ? 'Hufe kurz auskratzen' : 'Hufe selbst auskratzen', i: k === 'hufk' ? 'Alle vier, zügig und ordentlich. Schützt vor Verletzungen.' : 'Huf für Huf, und du entscheidest, was zu tun ist, wenn etwas darin steckt.', da, zu: da ? 'Schon ausgekratzt' : h.away ? 'verliehen' : '' }; }
    const q = toy ? 'spiel' : k, C = G.careOf(q), w = G.careCheck(h, q), da = h.care?.t === S.turn && h.care.k.includes(q) && (!toy || h.toyNow?.k === k), O = G.careOdds(h, q, toy ? k : undefined), l = toy && h.toy?.[k];
    return { k: q, toy: toy ? k : undefined, n: toy || C.n, i: toy ? D.toyT[k] + (l > 0 ? ' Lieblingsspielzeug!' : l < 0 ? ' Mag es nicht.' : l === 0 ? ' Findet es ganz nett.' : '') : C.i, c: C.c, kr: C.kr, da, zu: da ? 'erledigt' : w === 'Schon gemacht' && toy ? 'Heute gibt es schon ein Spielzeug' : w, wie: O.bad > .26 ? ['riskant', 'b'] : O.bad < .13 ? ['passt gut', 'g'] : null, z: 1 }; };
})(Game);
if (typeof module !== 'undefined') module.exports = Game;
