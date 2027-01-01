/* Mähne und Schweif: je Pferd kürzen oder wachsen lassen. Kürzen wirkt sofort, wachsen dauert, denn Langhaar schafft rund zwei Zentimeter im Monat, der Schweif etwas mehr.
   Gespeichert nur bei Abweichung in h.haar: m und s Länge jetzt (1 = typisch lang für dieses Pferd), zm und zs gewünschte Länge. Ohne Grafik, gezeichnet wird in horse3d.js. */
if (typeof require !== 'undefined' && typeof Game === 'undefined') globalThis.Game = require('./game.js');
(G => {
  // [Länge, Name]. Bis STEH steht die Mähne aufrecht
  D.haarM = [[.2, 'Stehend'], [.5, 'Kurz'], [.75, 'Halblang'], [1, 'Lang'], [1.4, 'Sehr lang']]; D.haarS = [[.62, 'Kurz'], [.8, 'Halblang'], [1, 'Lang'], [1.25, 'Sehr lang']];
  const STEH = .35, MONAT = [2, 2.3], mix = (a, b, t) => a + (b - a) * t, r2 = v => Math.round(v * 100) / 100;
  // Fjordpferde und andere mit aufrechter Mähne starten bei der Stehmähne
  const norm = h => ({ m: Gen.stand(h) ? .2 : 1, s: 1 });
  G.haar = h => { const N = norm(h), H = h.haar || {}, m = H.m ?? N.m, s = H.s ?? N.s; return { m, s, zm: H.zm ?? m, zs: H.zs ?? s, norm: N }; };
  // Länge in Zentimetern, wie sie das Modell zeigt
  G.haarCm = (h, teil, v) => { const q = Gen.avg(h.q.mane), cm = G.cm(h) / 150; return Math.max(teil === 'm' ? 5 : 20, Math.round((teil === 'm' ? mix(13, 62, q) : mix(75, 115, Math.max(q, .4))) * cm * v)); };
  const jeZeit = (h, teil) => MONAT[teil === 'm' ? 0 : 1] * 3 / G.haarCm(h, teil, 1);
  G.haarZeit = (h, teil, ziel) => { const H = G.haar(h), d = ziel - H[teil]; return d <= .001 ? 0 : Math.ceil(d / jeZeit(h, teil) - 1e-6); }; // Jahreszeiten bis zur Wunschlänge
  G.haarCheck = h => h.guest ? 'Bei Leihpferden entscheidet der Besitzer.' : h.away ? `${h.name} ist gerade verliehen.` : G.age(h) < 4 ? `${h.name} trägt noch das weiche Fohlenhaar. Ab einem Jahr geht es los.` : '';
  const ablegen = (h, H) => { const N = H.norm, o = {}; if (H.m !== N.m) o.m = r2(H.m); if (H.s !== N.s) o.s = r2(H.s); if (H.zm !== H.m) o.zm = H.zm; if (H.zs !== H.s) o.zs = H.zs; if (Object.keys(o).length) h.haar = o; else delete h.haar; };
  G.haarSet = (h, zm, zs) => { const w = G.haarCheck(h); if (w) return w; const H = G.haar(h), o = { schnitt: [], wuchs: 0 }; for (const [t, z] of [['m', zm], ['s', zs]]) { if (z < H[t] - .001) { H[t] = z; o.schnitt.push(t); } H['z' + t] = z; o.wuchs = Math.max(o.wuchs, G.haarZeit({ ...h, haar: { ...h.haar, [t]: H[t] } }, t, z)); } ablegen(h, H); return o; };
  const next = G.next; G.next = () => { const ev = next(); for (const h of G.s.horses) if (h.haar) { const H = G.haar(h); for (const t of ['m', 's']) if (H[t] < H['z' + t]) H[t] = Math.min(H['z' + t], H[t] + jeZeit(h, t)); ablegen(h, H); } return ev; };
  // Aussehen: Fohlen behalten ihren Flaum, bis er liegt
  const look = Gen.look; Gen.look = (h, age = 20) => { const l = look(h, age); if (!h.haar || l.shape.foal > .5) return l; const H = G.haar(h), q = v => Math.round(v * 20) / 20; l.shape.stand = H.m < STEH ? 1 : 0; if (H.m >= STEH && q(H.m) !== 1) l.shape.ml = q(H.m); if (q(H.s) !== 1) l.shape.sl = q(H.s); return l; };
})(Game);
if (typeof module !== 'undefined') module.exports = Game;
