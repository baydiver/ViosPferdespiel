/* Landpartie: einmal je Jahreszeit fährt man mit Gästen in der Kutsche übers Land und lenkt selbst. Die Straße, die Kamera hinter der Kutsche und
   die Hindernisse stehen in landstrasse.js. Ohne Grafik. Gespeichert: S.lpT (letzte Fahrt), S.count.land */
if (typeof require !== 'undefined' && typeof Game === 'undefined') globalThis.Game = require('./aktiv.js');
(G => {
  const rnd = () => Math.random(), cl = (v, a, b) => Math.max(a, Math.min(b, v)), pick = a => a[Math.floor(rnd() * a.length)];
  /* Mittellinie der Straße: z = A sin(kx) + B sin(2kx + 1), alle 120 Meter von vorn. Dieselben Zahlen stehen im Boden-Shader in world.js (uAr 9) */
  D.strasse = { A: 5.5, B: 1.8, k: 2 * Math.PI / 120, halb: 2.6 };
  G.lpMitte = x => { const { A, B, k } = D.strasse; return A * Math.sin(k * x) + B * Math.sin(2 * k * x + 1); };
  G.lpSteig = x => { const { A, B, k } = D.strasse; return A * k * Math.cos(k * x) + 2 * B * k * Math.cos(2 * k * x + 1); };
  D.landpartie = { n: 'Landpartie mit der Kutsche', i: 'Lenk nach links und rechts durch die Blumentore. Eine Fahrt je Jahreszeit.', ziele: [
    { n: 'Zur Obstblüte', t: ['Ein Brautpaar möchte die blühenden Obstbäume sehen.', 'Zwei Schwestern feiern Geburtstag und wünschen sich eine Fahrt durch die Blüten.'] },
    { n: 'Zum Picknick am See', t: ['Eine Familie hat Decken und einen riesigen Korb dabei.', 'Zwei Freundinnen wollen zum See, die Badesachen sind schon eingepackt.'] },
    { n: 'Zum Erntefest', t: ['Der Bürgermeister will standesgemäß zum Erntefest vorfahren.', 'Großeltern zeigen ihrem Enkel, wie man früher zum Erntefest kam.'] },
    { n: 'Zum Weihnachtsmarkt', t: ['In dicke Decken gewickelt geht es zum Weihnachtsmarkt.', 'Ein Paar aus der Stadt wünscht sich eine Fahrt durch die Winterluft.'] }] };
  /* Was unterwegs kommt. r halbe Breite, die Platz braucht; kosten zieht es bei den Gästen ab; text beim Rumpeln
     bogen: das Tor, um das es geht, links oder rechts, winker: nah vorbeifahren, alles andere: ausweichen */
  D.lpDinge = {
    ballen: { r: 1.0, kosten: 12, text: 'Rums, ein Strohballen!' }, loch: { r: .80, kosten: 9, text: 'Holper! Das war ein Schlagloch.' }, ast: { r: 1.05, kosten: 10, text: 'Knacks, ein Ast!' },
    huehner: { r: .85, kosten: 10, text: 'Gegacker! Die Hühner flattern auf.' }, traktor: { r: 1.25, kosten: 14, text: 'Uff, das war eng mit dem Traktor.' },
    bogen: { gut: 7.5, text: 'Durchs Tor!' }, winker: { gut: 5, text: 'Die Leute am Weg jubeln euch zu!' }
  };
  G.lpCheck = h => { const S = G.s; return S.lpT === S.turn ? 'In dieser Jahreszeit schon gefahren' : h.guest ? 'Leihpferde bleiben zu Hause' : h.away ? `${h.name} ist verliehen` : G.isHand(h) ? 'Erst ab drei Jahren' : G.isIll(h) ? 'Erst wieder gesund werden' : h.preg && h.preg.due - S.turn <= 1 ? 'Kurz vor der Geburt lieber nicht' : G.fat(h) >= G.TIRED ? 'Zu erschöpft' : h.en < 1 ? 'Keine Energie mehr' : S.kraft < 1 ? 'Du hast keine Kraft mehr' : ''; };
  // Eintrag im Pflegemenü; Jungpferde sehen ihn noch nicht
  D.pflegeMenue[1].L.push('land'); const liste = G.pflegeListe, eintrag = G.pflegeEintrag;
  G.pflegeListe = (h, M) => liste(h, M).filter(k => k !== 'land' || !G.isHand(h));
  G.pflegeEintrag = (h, k) => k === 'land' ? { k, n: D.landpartie.n, i: D.landpartie.i, kr: 1, c: 0, da: G.s.lpT === G.s.turn, zu: G.lpCheck(h) } : eintrag(h, k);
  /* Die Strecke: Tore abwechselnd links und rechts, dazwischen wird die Seite gewechselt. Neben manchem Tor liegt auf der anderen Seite ein Hindernis,
     einmal kommt zwischen zwei rechten Toren ein Traktor entgegen. s Meter ab Start, o seitlich (minus links) */
  G.lpStrecke = () => { const N = 8, L = [], neben = ['ballen', 'loch', 'ast', 'huehner']; let s = 24, vor = '', T, Q; do { T = 1 + Math.floor(rnd() * 5); Q = [rnd() < .5 ? -1 : 1]; while (Q.length < N) Q.push(rnd() < .8 ? -Q.at(-1) : Q.at(-1)); Q[T] = Q[T + 1] = 1; } while (Q.some((q, i) => i > 1 && q === Q[i - 1] && q === Q[i - 2])); // nie dreimal dieselbe Seite
    for (let i = 0; i < N; i++) { const seite = Q[i];
      L.push({ k: 'bogen', s, o: seite * 1.35 }); if (i !== T && i !== T + 1 && rnd() < .5) { vor = pick(neben.filter(x => x !== vor)); L.push({ k: vor, s: s + .1, o: -seite * 1.45 }); } else if (rnd() < .3 && L.filter(d => d.k === 'winker').length < 2) L.push({ k: 'winker', s: s + 4.5, o: seite * 3.35 });
      const ab = 14 + rnd() * 2; if (i === T) L.push({ k: 'traktor', s: s + ab / 2 + 8, o: -1.35 }); s += ab; } return { len: s + 2, L: L.sort((a, b) => a.s - b.s) }; };
  G.lpStart = h => { const w = G.lpCheck(h); if (w) return `${h.name}: ${w}`; const S = G.s, Z = D.landpartie.ziele[S.turn % 4]; S.kraft--; h.en--; S.lpT = S.turn; const { len, L } = G.lpStrecke(), nerv = G.lvl(h, 'nerv');
    return { h, ziel: Z.n, text: pick(Z.t), len, dinge: L, laune: .45, t0: h.trust, f0: G.fat(h), n: { rumms: 0, bogen: 0, winker: 0, boegen: L.filter(d => d.k === 'bogen').length, wink: L.filter(d => d.k === 'winker').length }, scheu: cl((62 - nerv) / 60, 0, .8), schreck: 60 + rnd() * 50 }; };
  // Etwas ist passiert: k aus D.lpDinge, dazu 'wiese' mit Sekunden neben der Straße. Rückgabe: Text oder ''
  G.lpDing = (X, k, wie = 1) => { const E = D.lpDinge[k]; if (k === 'wiese') { X.laune = cl(X.laune - .035 * wie, 0, 1); return ''; } if (k === 'pfosten' || k === 'vorbei') { X.laune = cl(X.laune - (k === 'pfosten' ? .05 : .035), 0, 1); return k === 'pfosten' ? 'Knapp daneben!' : 'Am Tor vorbei!'; } if (E.gut) { X.n[k]++; X.laune = cl(X.laune + E.gut / 100, 0, 1); } else { X.n.rumms++; X.laune = cl(X.laune - E.kosten / 100, 0, 1); } return E.text; };
  G.lpEnd = (X, anteil = 1) => { const S = G.s, h = X.h, ganz = anteil > .97, q = X.laune * (ganz ? 1 : .4 * anteil), st = !ganz ? 0 : X.laune >= .82 ? 3 : X.laune >= .5 ? 2 : 1, geld = Math.round((40 + 150 * q * q + 60 * q) * (1 + Math.min(1.5, S.rep / 400)) / 5) * 5 * (ganz || anteil > .3 ? 1 : 0), rep = [0, 1, 3, 5][st] + (ganz ? X.n.winker : 0);
    if (geld) G.pay(-geld, 'Landpartie'); S.rep += rep; G.gain(h, 'zug', 0, .30 + .5 * q); G.gain(h, 'nerv', 0, .15 + .25 * q); h.fat = cl(G.fat(h) + Math.round(6 + 6 * anteil), 0, 100); h.trust = cl(h.trust + [0, 1, 2, 4][st], 0, 100); if (st > 1) G.setJoy(h, 1); S.count.land = (S.count.land || 0) + 1;
    return { st, geld, rep, trust: Math.round(h.trust - X.t0), fat: Math.round(G.fat(h) - X.f0), text: [`Ihr dreht früher um. Die Gäste sind höflich, aber ein bisschen enttäuscht.`, 'Durchgeschüttelt, aber angekommen. Beim nächsten Mal nehmen die Gäste ein Kissen mit.', 'Eine schöne Fahrt mit kleinen Abenteuern. Die Gäste winken zum Abschied.', `Wie auf Wolken! Die Gäste erzählen im ganzen Dorf von dir und ${h.name}.`][st] }; };
})(Game);
if (typeof module !== 'undefined') module.exports = Game;
