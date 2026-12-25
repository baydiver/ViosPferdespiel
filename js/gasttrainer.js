/* Gasttrainer: Zu Beginn jeder Jahreszeit bietet genau ein Trainer mit zufälligem Fach seinen Besuch an. Er kostet eine feste Grundgebühr und nimmt ein bis fünf
   Pferde, im Schnitt drei. Gespeichert in S.gast, hängt sich an die Spielregeln an. Ohne Grafik. */
if (typeof require !== 'undefined' && typeof Game === 'undefined') globalThis.Game = require('./game.js');
(G => {
  const F = (skin, hair, style, top, extra) => ({ skin, hair, style, top, extra });
  D.gast = {
    nerv: { n: 'Mirelle Sanft', m: 'Gelassenheitstrainerin', f: F('#f0c3a2', '#a4482a', 'long', '#5b8a4a', 'ear'), t: 'Ein ruhiges Pferd ist ein sicheres Pferd. Gebt mir ein paar Tage.' },
    spr: { n: 'Bastian Hochsprung', m: 'Springtrainer', f: F('#eab893', '#4a3424', 'short', '#a8413a', 'cap'), t: 'Höher geht immer, wenn der Absprung stimmt.' },
    tempo: { n: 'Farida Blitz', m: 'Galopptrainerin', f: F('#b97b52', '#2a2027', 'braid', '#c8932b', 'none'), t: 'Schnell sind sie alle. Ich zeige ihnen, wie man schnell bleibt.' },
    ausd: { n: 'Jorin Weitweg', m: 'Distanztrainer', f: F('#e2ab85', '#6b4a3a', 'beard', '#4f7f9c', 'cap'), t: 'Wer lange laufen will, muss klug atmen.' },
    gang: { n: 'Isolde Takt', m: 'Gangtrainerin', f: F('#f6cfb8', '#d9d6d2', 'bun', '#6b4a86', 'ear'), t: 'Eins, zwei, eins, zwei. Hört ihr den Takt?' },
    ext: { n: 'Cosimo Glanz', m: 'Schautrainer', f: F('#d79c74', '#2a2027', 'slick', '#2f7d6b', 'none'), t: 'Haltung, Ausdruck, Präsenz! Die Richter sehen alles.' },
    zug: { n: 'Gerda Stemmler', m: 'Zugkrafttrainerin', f: F('#f3cdb2', '#c99a55', 'braid', '#a8512e', 'scarf'), t: 'Kraft kommt aus der Hinterhand, nicht aus dem Kopf.' },
    dressur: { n: 'Henrike von Passage', m: 'Dressurtrainerin', f: F('#f0c3a2', '#6b4a3a', 'bun', '#2c3f63', 'ear'), t: 'Leichtigkeit ist harte Arbeit. Fangen wir an.' },
    springen: { n: 'Tomasz Oxer', m: 'Parcourstrainer', f: F('#eab893', '#c99a55', 'short', '#2f5d86', 'none'), t: 'Nicht der Sprung zählt, sondern der Weg dorthin.' },
    fahren: { n: 'Alois Deichsel', m: 'Fahrtrainer', f: F('#f3cdb2', '#d9d6d2', 'mous', '#4a3a2c', 'hat'), t: 'Die Leinen reden, das Pferd hört zu.' }
  };
  const rnd = Math.random, cl = (v, a, b) => Math.max(a, Math.min(b, v)), DIR = k => G.isDir(k); G.gast = () => { const g = G.s.gast; return g && g.t === G.s.turn ? g : null; };
  // Anzahl der Pferde: 1 bis 5, um 3 herum glockenförmig (vier Münzwürfe plus eins)
  const zahl = () => 1 + [0, 0, 0, 0].reduce(a => a + (rnd() < .5 ? 1 : 0), 0);
  // Wer mitmachen darf. Richtungen erst ab drei Jahren, Jungpferde nur, was sie vom Boden aus schon üben dürfen
  G.gastWhy = (h, k) => h.guest ? 'Leihpferd' : h.away ? 'verliehen' : h.unfit ? 'Freizeitpferd' : G.isIll(h) ? 'krank' : G.age(h) < G.YOUNG ? 'noch zu klein' : G.isHand(h) && !G.handKeys(h).includes(k) ? 'noch zu jung' : h.preg && h.preg.due - G.s.turn <= 1 ? 'kurz vor der Geburt' : G.fat(h) >= G.TIRED ? 'erschöpft' : '';
  const wert = (h, k) => DIR(k) ? G.showA(h, k) : G.lvl(h, k);
  /* Wirkung: schließt gut die Hälfte der Lücke bis zum Höchstwert, so viel wie mehrere sehr gute eigene Einheiten, ohne Kraft und Energie zu kosten */
  const lernen = (h, k) => { const up = (s, f) => { h.tr[s] = +cl(h.tr[s] + Math.max(0, 1.02 * G.reif(h) - h.tr[s]) * f, 0, 1).toFixed(4); }; if (DIR(k)) { h.edu ||= {}; h.edu[k] = +(G.edu(h, k) + Math.max(0, G.eduReif(h, k) - G.edu(h, k)) * .50).toFixed(4); for (const s in D.disc[k].w) up(s, .45 * Math.min(1, D.disc[k].w[s] + .25)); } else up(k, .55); };
  G.gastVor = (h, k) => { const tr = { ...h.tr }, edu = h.edu && { ...h.edu }, a = wert(h, k); lernen(h, k); const b = wert(h, k); h.tr = tr; if (edu) h.edu = edu; else delete h.edu; return [a, b]; };
  G.gastPferde = k => G.s.horses.map(h => ({ h, why: G.gastWhy(h, k), v: G.gastVor(h, k) })).sort((a, b) => !!a.why - !!b.why || (b.v[1] - b.v[0]) - (a.v[1] - a.v[0]));
  // Grundgebühr: hängt von der Zahl der Plätze und deinem Ansehen ab, nicht davon, wie viele du nutzt
  const preis = n => Math.round((190 + 85 * n) * (1 + Math.min(2.4, G.s.rep / 850)) * (.88 + rnd() * .26) / 10) * 10;
  G.gastNeu = () => { const S = G.s, L = Object.keys(D.gast).filter(k => k !== S.gast?.k && S.horses.some(h => !G.gastWhy(h, k))); if (!L.length) return S.gast = null; const k = L[Math.floor(rnd() * L.length)], n = zahl(); return S.gast = { t: S.turn, k, n, c: preis(n), da: 0, H: [] }; };
  G.gastJa = () => { const g = G.gast(); if (!g || g.da) return 'Gerade ist kein Gasttrainer da.'; if (G.s.money < g.c) return 'Dafür reichen deine Taler nicht.'; G.pay(g.c, 'Gasttrainer'); g.da = 1; G.log(`${D.gast[g.k].n} war als ${D.gast[g.k].m} zu Gast.`); return { ok: true }; };
  G.gastNein = () => { const g = G.gast(); if (g && !g.da) g.weg = 1; };
  G.gastFrei = () => { const g = G.gast(); return g?.da ? g.n - g.H.length : 0; };
  G.gastLos = ids => { const g = G.gast(); if (!g?.da) return 'Gerade ist kein Gasttrainer da.'; const L = ids.map(i => G.find(i)).filter(h => h && !g.H.includes(h.id) && !G.gastWhy(h, g.k)).slice(0, G.gastFrei()); if (!L.length) return 'Wähle zuerst ein Pferd aus.'; return { ok: true, L: L.map(h => { const a = wert(h, g.k), v0 = G.value(h), e0 = DIR(g.k) ? G.cls(G.edu(h, g.k)) : ''; lernen(h, g.k); const b = wert(h, g.k); h.fat = cl(G.fat(h) + 6, 0, 100); h.trust = cl(h.trust + 3, 0, 100); g.H.push(h.id); return { h, a, b, v: G.value(h) - v0, e0, e1: DIR(g.k) ? G.cls(G.edu(h, g.k)) : '' }; }) }; };
  const next = G.next; G.next = () => { const ev = next(); G.gastNeu(); return ev; };
  const today = G.today; G.today = () => { const L = today(), g = G.gast(), n = G.gastFrei(); if (n && G.s.horses.some(h => !g.H.includes(h.id) && !G.gastWhy(h, g.k))) L.unshift({ p: 2, i: 'team', t: `${D.gast[g.k].n} wartet`, s: `Noch ${n} ${n === 1 ? 'Platz' : 'Plätze'} beim Gasttraining`, a: 'gastwahl', d: {} }); return L; };
})(Game);
if (typeof module !== 'undefined') module.exports = Game;
