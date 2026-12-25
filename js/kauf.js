/* Pferde vor dem Kauf einschätzen: Am Marktplatz und in der Auktion sieht man nur ungefähre Werte. Ein Proberitt zeigt eine Disziplin genau, die Ankaufsuntersuchung die Gesundheit.
   Alles andere bleibt bis zum Kauf eine Schätzung, der wahre Wert liegt immer innerhalb der Spanne. Dazu die Stärke je Disziplin als Zahl, für alle Pferde.
   Gespeichert am Angebot: o.pr (gerittene Disziplin oder 'hand'), o.aku (untersucht). Ohne Grafik. */
if (typeof require !== 'undefined' && typeof Game === 'undefined') globalThis.Game = require('./game.js');
(G => {
  const cl = (v, a, b) => Math.max(a, Math.min(b, v)), rd = (v, n) => Math.round(v / n) * n, avg = a => (a[0] + a[1]) / 2, SK = Gen.SK;
  G.disz = Object.keys(D.disc).filter(d => !D.disc[d].young);
  /* Stärke in einer Disziplin, wie sie im Turnier zählt, aber ohne Tagesdinge wie Müdigkeit, Laune, Putzen und Bodenverhältnisse. Dazu, was mit voller Ausbildung drin wäre */
  const ruhig = f => { const wx = G.wx; G.wx = () => ({ ...wx(), wet: 0 }); try { return f(); } finally { G.wx = wx; } };
  G.staerke = (h, d) => ruhig(() => G.showA({ ...h, fat: 0, joy: null, groomed: null }, d));
  G.staerkeMax = (h, d) => ruhig(() => G.showA({ ...h, fat: 0, joy: null, groomed: null, trust: Math.max(80, h.trust), tr: Object.fromEntries(SK.map(k => [k, 1])), edu: Object.fromEntries(D.dirs.map(x => [x, G.eduCap(h, x)])) }, d));

  // ---------- Angebote: feste, aber ungenaue Schätzung je Pferd und Wert ----------
  const wurf = (h, k) => { let n = 7; for (const c of h.id + k + (h.seed || 0)) n = n * 31 + c.charCodeAt(0) | 0; const v = Math.sin(n % 99991) * 43758.5; return v - Math.floor(v); };
  const spanne = (h, k, v, b) => { const lo = Math.max(1, Math.round(v - 2 - wurf(h, k) * (b - 4))); return [lo, Math.min(110, lo + b)]; };
  const istD = k => !!D.disc[k], jung = h => G.isHand(h);
  // Was der Proberitt genau zeigt: die Disziplin und ihre beiden wichtigsten Werte. Ungerittene werden an der Hand vorgestellt
  const zeigt = o => !o.pr ? [] : o.pr === 'hand' ? ['nerv', 'gang'] : [o.pr, ...Object.entries(D.disc[o.pr].w).sort((a, b) => b[1] - a[1]).slice(0, 2).map(e => e[0])];
  // Rückgabe [von, bis, genau]
  G.schaetz = (o, k) => { const h = o.h, v = istD(k) ? G.staerke(h, k) : G.lvl(h, k); if (zeigt(o).includes(k)) return [Math.round(v), Math.round(v), 1]; return spanne(h, k, v, istD(k) ? 16 : 14); };
  G.aussicht = (o, k) => { const h = o.h; return spanne(h, 'p' + k, istD(k) ? G.staerkeMax(h, k) : G.pot(h, k), G.growing(h) ? 24 : 18); };
  G.aussichtT = ([a, b]) => { const m = (a + b) / 2; return m >= 80 ? 'überragend' : m >= 68 ? 'sehr gut' : m >= 55 ? 'gut' : m >= 42 ? 'mittel' : 'gering'; };

  G.probeKosten = o => rd(25 + G.value(o.h) * .012, 5); G.akuKosten = o => rd(60 + G.value(o.h) * .015, 5);
  G.probeCheck = (o, d) => o.pr ? 'Schon ausprobiert' : jung(o.h) !== (d === 'hand') ? 'Noch nicht angeritten' : o.h.preg && o.h.preg.due - G.s.turn <= 1 ? 'Kurz vor der Geburt' : G.s.money < G.probeKosten(o) ? 'Dafür reichen deine Taler nicht' : '';
  G.probe = (o, d) => { const w = G.probeCheck(o, d); if (w) return w; G.pay(G.probeKosten(o), 'Marktgebühr'); o.pr = d; return { ok: true, zeigt: zeigt(o) }; };
  G.aku = o => { if (o.aku) return 'Schon untersucht.'; if (G.s.money < G.akuKosten(o)) return 'Dafür reichen deine Taler nicht.'; G.pay(G.akuKosten(o), 'Tierarzt'); o.aku = 1; o.h.gt = 1; return { ok: true }; };
  // Befund: [Text, 1 gut, 0 normal, -1 schlecht]
  G.befund = h => { const f = G.frail(h), w = (v, n) => [v > .62 ? `${n}: sehr gut` : v < .38 ? `${n}: Schwächen` : `${n}: in Ordnung`, v > .62 ? 1 : v < .38 ? -1 : 0], T = G.traits(h).filter(t => G.secret.includes(t.k)), x = k => avg(h.x?.[k] || [.5, .5]); return [f < .62 ? ['Sehr robust, selten krank', 1] : f > 1.35 ? ['Anfällig, wird öfter krank', -1] : ['Allgemeine Gesundheit: unauffällig', 0], w(x('fund'), 'Beine und Fundament'), w(x('hart'), 'Hufe'), ...(T.length ? T.map(t => [`Gentest: ${t.name}`, t.pct < 0 ? -1 : 1]) : [['Gentest: keine Erbkrankheiten', 1]])]; };
})(Game);
if (typeof module !== 'undefined') module.exports = Game;
