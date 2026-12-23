/* Bauland: Jedes Gebäude und jede größere Stufe braucht Fläche, gerechnet in halben Parzellen. Neue Parzellen werden nach und nach teurer, so bleibt Land
   das, was den Hof begrenzt. Dazu die Hallenplätze: Im Winter finden nur so viele Pferde Platz, wie die Hallen fassen, die übrigen üben auf hartem Boden.
   Gespeichert in S.bau (gekaufte Parzellen) und S.hplatz { t, L } (wer diesen Winter in der Halle war), hängt sich an die Spielregeln an. Ohne Grafik. */
if (typeof require !== 'undefined' && typeof Game === 'undefined') { globalThis.Game = require('./game.js'); require('./hallen.js'); }
(G => {
  D.flaeche = { stall: [2, 2, 2], haus: [1, 1, 1], scheune: [1, 1, 2], automat: [0, 0, 0], fuehr: [1, 1], weide: [0, 0], solarium: [0, 0], apotheke: [0, 1], platz: [2, 1, 1], parcours: [1, 1], bahn: [3, 2], halle: [2, 1], aqua: [1, 1], fohlen: [1, 1], station: [1, 1], schule: [1, 1] };
  const START = 10, HALLE = [2, 1], sum = L => L.reduce((a, b) => a + b, 0);
  G.landWeg = () => Object.keys(D.flaeche).reduce((a, k) => a + sum(D.flaeche[k].slice(0, G.s.build[k] || 0)), 0) + G.hallen().reduce((a, h) => a + sum(HALLE.slice(0, h.l)), 0) + (G.landExtra?.() || 0);
  // Alte Spielstände bekommen so viel Land, dass alles Gebaute darauf passt und noch eine Parzelle frei ist
  const bau = () => G.s.bau ??= G.s.turn < 1 ? 0 : Math.max(0, Math.ceil((G.landWeg() - START) / 2) + 1);
  G.landDa = () => START + bau() * 2; G.landFrei = () => G.landDa() - G.landWeg();
  G.landPreis = () => Math.round(700 * Math.pow(1.24, bau()) / 50) * 50;
  G.landKauf = () => { const c = G.landPreis(); if (G.s.money < c) return 'Dafür reichen deine Taler nicht.'; G.pay(c, 'Bauland'); G.s.bau++; G.log('Eine Parzelle Bauland gekauft.'); return { ok: true, c }; };
  G.parz = n => { const v = Math.floor(n / 2), h = n % 2; return `${v || !h ? v : ''}${h ? '½' : ''}`; };
  G.landBraucht = k => D.flaeche[k]?.[G.s.build[k]] || 0; G.landHalle = k => HALLE[G.hallLv(k)] || 0;
  const zuKlein = n => n > G.landFrei() ? `Dafür fehlt Bauland. Du brauchst ${G.parz(n)} Parzelle${n > 2 ? 'n' : ''}, frei ${G.landFrei() === 2 ? 'ist' : 'sind'} ${G.parz(G.landFrei())}.` : ''; G.landWhy = k => zuKlein(G.landBraucht(k));
  const up = G.upgrade; G.upgrade = k => { const e = D.build[k].cost[G.s.build[k]] !== undefined && !G.missing(k).length && G.landWhy(k); return e || up(k); };
  const hc = G.hallCheck; G.hallCheck = k => hc(k) || zuKlein(G.landHalle(k));

  // --- Hallenplätze im Winter: Reithalle 5 oder 7, jede Spezialhalle 3 oder 5
  G.hallPlatz = () => (G.on('halle') ? [0, 5, 7][G.s.build.halle] + (G.meisterLv?.('halle') || 0) : 0) + G.hallen().reduce((a, h) => a + [0, 3, 5][h.l], 0);
  const wer = () => G.s.hplatz?.t === G.s.turn ? G.s.hplatz.L : []; G.hallVoll = () => wer().length;
  G.innen = h => !!G.on('halle') && (!h || wer().includes(h.id) || wer().length < G.hallPlatz());
  G.halleRein = h => { const S = G.s; if (S.turn % 4 !== 3 || !G.on('halle')) return; if (S.hplatz?.t !== S.turn) S.hplatz = { t: S.turn, L: [] }; const L = S.hplatz.L; if (!L.includes(h.id) && L.length < G.hallPlatz()) L.push(h.id); };
})(Game);
if (typeof module !== 'undefined') module.exports = Game;
