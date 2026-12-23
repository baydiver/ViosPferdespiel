/* Sponsoren: Wer auf Turnieren auffällt, bekommt Angebote. Je Bereich gibt es höchstens einen Vertrag, wie im echten Sport, über 1, 3 oder 5 Jahre.
   Sponsoren zahlen kaum Geld, sie machen etwas billiger oder besser, für den ganzen Hof. Dafür ist jedes Jahr etwas vereinbart: Starts, Podestplätze oder Siege.
   Geschafft: Die Vergünstigung wächst ein Stück. Verfehlt: Sie halbiert sich im nächsten Jahr, beim zweiten Mal endet der Vertrag. Strafen gibt es nicht.
   Gespeichert in S.spons { v: Verträge je Bereich, a: Angebote, e: Erfolge [Jahreszeit, Punkte, Start, Podest, Sieg], star, i }. Ohne Grafik. */
if (typeof require !== 'undefined' && typeof Game === 'undefined') globalThis.Game = require('./game.js');
(G => {
  const rnd = Math.random, pick = a => a[Math.floor(rnd() * a.length)], cl = (v, a, b) => Math.max(a, Math.min(b, v));
  // von/bis = Vergünstigung in Prozent bei geringem und großem Erfolg, t = was sie bewirkt
  D.sponsor = {
    futter: { n: 'Futter', von: 8, bis: 25, t: p => `Futter kostet ${p} % weniger, für alle Pferde`, L: ['Haferglück', 'Mühle Siebenstern', 'Kornblume Kraftfutter', 'Wiesenduft'] },
    mode: { n: 'Reitmode', von: 8, bis: 22, t: p => `Preisgeld plus ${p} % für den Sieg, ${Math.round(p / 2)} % für Platz 2 und ${Math.round(p / 3)} % für Platz 3`, L: ['Reitmode Lindqvist', 'Schritt & Tritt', 'Jacken-Jansen', 'Atelier Volte'] },
    sattel: { n: 'Sattlerei', von: 15, bis: 40, t: p => `Ausrüstung für Pferde kostet ${p} % weniger, Anpassen ist umsonst`, L: ['Sattlerei Eichberg', 'Lederwerk Nord', 'Meister Pellegrini'] },
    helm: { n: 'Reithelme', von: 20, bis: 60, t: p => `Übernimmt ${p} % vom Startgeld`, L: ['Kopfsache', 'Helmwerk Arendt', 'Safari-Helme'] },
    training: { n: 'Trainingsgeräte', von: 3, bis: 8, t: p => `Jedes Training wirkt ${p} % besser`, L: ['Parcoursbau Kowalski', 'Stangenwald', 'Trainingswelt Ulmenhof'] },
    klinik: { n: 'Pferdeklinik', von: 10, bis: 35, t: p => `Tierarzt kostet ${p} % weniger`, L: ['Pferdeklinik am Deich', 'Kräuterhof Balsam', 'Tierärzte Rosental'] },
    hof: { n: 'Stallbau', von: 6, bis: 18, t: p => `Unterhalt der Anlagen kostet ${p} % weniger`, L: ['Holzbau Tanner', 'Stalltechnik Bruns', 'Zimmerei Grünwald'] }
  };
  const ZIEL = { s: ['Starts', 2], p: ['Plätze unter den ersten drei', 1], g: ['Siege', 1] }, X = () => G.s.spons ||= { v: {}, a: [], e: [], i: 0 };
  G.sponsoren = X; G.spZiel = o => `${o.z.n} ${o.z.n === 1 ? { s: 'Start', p: 'Platz unter den ersten drei', g: 'Sieg' }[o.z.k] : ZIEL[o.z.k][0]} im Jahr`;
  // Zahlen der letzten n Jahreszeiten: Punkte, Starts, Podest, Siege
  const bilanz = n => X().e.filter(e => e[0] > G.s.turn - n).reduce((a, e) => a.map((v, i) => v + e[i + 1]), [0, 0, 0, 0]);
  G.spErfolg = () => bilanz(8)[0]; G.spP = k => { const v = X().v[k]; return v ? Math.round(v.halb ? v.p / 2 : v.p) : 0; };

  function angebote(k) { const S = G.s, q = cl((bilanz(8)[0] - 30) / 260, 0, 1), J = bilanz(4), B = D.sponsor[k], L = B.L.slice().sort(() => rnd() - .5).slice(0, 1 + (rnd() < .65) + (rnd() < .25)), Y = [1, 3, 5].sort(() => rnd() - .5);
    return L.map((n, i) => { const jahre = Y[i], g = cl(q + (rnd() - .5) * .45, 0, 1), p = Math.max(1, Math.round((B.von + (B.bis - B.von) * g) * { 1: .85, 3: 1, 5: 1.15 }[jahre])), z = J[3] >= 2 && rnd() < .35 ? 'g' : J[2] >= 1 && rnd() < .6 ? 'p' : 's', war = { s: J[1], p: J[2], g: J[3] }[z];
      return { id: ++X().i, k, n, j: jahre, p, z: { k: z, n: cl(Math.round(war * (.55 + rnd() * .4 + g * .15)), ZIEL[z][1], { s: 14, p: 9, g: 6 }[z]) }, bis: S.turn + 2 }; }); }
  // Je bekannter der Hof, desto mehr Firmen wollen dabei sein
  G.spMax = () => Math.min(7, 1 + Math.floor(G.s.rep / 250));
  G.spAngebote = () => X().a.filter(o => !X().v[o.k]);
  G.spJa = id => { const S = G.s, o = X().a.find(o => o.id === id); if (!o) return 'Dieses Angebot gilt nicht mehr.'; if (X().v[o.k]) return `Für ${D.sponsor[o.k].n} hast du schon einen Sponsor.`; X().v[o.k] = { n: o.n, p: o.p, j: o.j, z: o.z, t0: S.turn, ende: S.turn + o.j * 4, c: { s: 0, p: 0, g: 0 }, fehl: 0 }; X().a = X().a.filter(a => a.k !== o.k); G.log(`${o.n} ist neuer Sponsor.`); return { ok: true, o }; };
  G.spNein = id => { X().a = X().a.filter(o => o.id !== id); return { ok: true }; };
  G.spJahr = v => { const s = (G.s.turn - v.t0) % 4; return G.s.turn + 4 - s; }; // Ende des laufenden Vertragsjahres

  // --- Wirkung
  const fc = G.feedCost; G.feedCost = (...a) => { const p = G.spP('futter'), c = fc(...a); return p ? Math.round(c * (1 - p / 100)) : c; };
  const sf = G.startFee; G.startFee = t => Math.round(sf(t) * (1 - G.spP('helm') / 100)); const gc = G.gearCost; G.gearCost = (h, k) => Math.round(gc(h, k) * (1 - G.spP('sattel') / 100));
  const fit = G.fitCost; Object.defineProperty(G, 'fitCost', { get: () => G.s && G.spP('sattel') ? 0 : fit }); const uk = G.upkeep; G.upkeep = () => Math.round(uk() * (1 - G.spP('hof') / 100)); G.arztRabatt = () => 1 - G.spP('klinik') / 100;
  const eff = G.eff; G.eff = (h, k) => { const o = eff(h, k), p = G.spP('training'); if (p) { o.e *= 1 + p / 100; o.L.push(['Sponsor', p]); } return o; };
  const result = G.result; G.result = Y => { const r = result(Y), S = G.s, v = X().v, pod = r.out ? 0 : r.place <= 3 ? 1 : 0, sieg = !r.out && r.place === 1 ? 1 : 0;
    if (pod && r.prize && v.mode) { const p = G.spP('mode'), x = Math.round(r.prize * p / [100, 200, 300][r.place - 1]); if (x) { G.pay(-x, 'Sponsoren'); r.extra = x; r.extraN = v.mode.n; } }
    X().e.push([S.turn, r.out ? 0 : ([5, 3, 2, 1][r.place - 1] || 0) * (Y.t + 1), 1, pod, sieg]); if (X().e.length > 90) X().e.splice(0, X().e.length - 90); for (const k in v) { const c = v[k].c; c.s++; c.p += pod; c.g += sieg; }
    if (pod) { const w = (4 - r.place) + Y.t * 2, st = X().star; if (!st || st.w <= w || S.turn - st.turn > 4) X().star = { n: Y.h.name, d: Y.d, w, turn: S.turn }; } return r; };

  // --- Jahreszeitenwechsel: Vertragsjahre abrechnen, neue Angebote
  const next = G.next; G.next = () => { const ev = next(), S = G.s, V = X().v;
    for (const k in V) { const v = V[k], alter = S.turn - v.t0; if (alter % 4 || !alter) continue; const ok = v.c[v.z.k] >= v.z.n, vor = G.spP(k); v.c = { s: 0, p: 0, g: 0 };
      if (S.turn >= v.ende) { delete V[k]; if (ok) { const o = angebote(k)[0]; Object.assign(o, { n: v.n, p: Math.min(Math.round(D.sponsor[k].bis * 1.35), Math.max(o.p, v.p + 1)), treu: 1 }); X().a = X().a.filter(a => a.k !== k); X().a.push(o); } S.rep += ok ? 5 : 0; ev.push({ k: ok ? 'good' : 'inq', t: `Der Vertrag mit ${v.n} ist ausgelaufen.${ok ? ' Ihr habt alles geschafft, und die Firma möchte gern verlängern.' : ''}` }); continue; }
      if (ok) { v.fehl = 0; v.halb = 0; v.p += Math.max(1, Math.round(v.p * .08)); v.p = Math.min(v.p, Math.round(D.sponsor[k].bis * 1.35)); S.rep += 3; ev.push({ k: 'good', t: `${v.n} ist begeistert: ${G.spZiel(v)} waren vereinbart, das hast du geschafft. Ab jetzt gibt es ${G.spP(k)} statt ${vor} %.` }); }
      else if (v.fehl) { delete V[k]; ev.push({ k: 'bad', t: `${v.n} beendet den Vertrag, das vereinbarte Ziel wurde zweimal verfehlt.` }); }
      else { v.fehl = 1; v.halb = 1; ev.push({ k: 'inq', t: `${v.n} ist etwas enttäuscht: ${G.spZiel(v)} waren vereinbart. Ein Jahr lang gibt es nur noch ${G.spP(k)} %.` }); } }
    X().a = X().a.filter(o => o.bis > S.turn && !V[o.k]); const E = G.spErfolg(), frei = Object.keys(D.sponsor).filter(k => !V[k] && !X().a.some(a => a.k === k));
    if (frei.length && S.rep >= 100 && Object.keys(V).length + new Set(X().a.map(a => a.k)).size < G.spMax() && bilanz(4)[2] > 1 && rnd() < cl((E - 25) / 260, 0, .35)) { const L = angebote(pick(frei)), st = X().star; X().a.push(...L); ev.push({ k: 'inq', t: `${st ? `${st.n} hat Eindruck gemacht. ` : ''}${L.length > 1 ? `${L.length} Firmen möchten` : `${L[0].n} möchte`} dich sponsern: ${D.sponsor[L[0].k].n}.` }); }
    return ev; };
  const today = G.today; G.today = () => { const T = today(), A = G.spAngebote(), add = (p, t, s) => { const i = T.findIndex(x => x.p < p); T.splice(i < 0 ? T.length : i, 0, { p, i: 'schau', t, s, a: 'open', d: { v: 'schau', s: 'sponsor' } }); };
    if (A.length) add(1, A.length === 1 ? 'Ein Sponsor bietet dir einen Vertrag an' : `${A.length} Angebote von Sponsoren`, [...new Set(A.map(o => D.sponsor[o.k].n))].join(', ')); for (const k in X().v) { const v = X().v[k], f = v.z.n - v.c[v.z.k]; if (f > 0 && G.spJahr(v) - G.s.turn === 1) add(1, `${v.n} wartet noch auf Erfolge`, `Es fehlen ${f} ${ZIEL[v.z.k][0]}, die letzte Jahreszeit dafür läuft`); } return T; };
})(Game);
if (typeof module !== 'undefined') module.exports = Game;
