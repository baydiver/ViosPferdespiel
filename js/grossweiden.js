/* Große Weiden südlich des Feldwegs: so viele und so groß, wie man möchte. Jeder weitere Hektar kostet einen festen Prozentsatz mehr als der vorige.
   Eine große Weide lässt sich vergrößern und mit Zäunen in mehrere Weiden teilen, jede mit eigenem Gras und eigenen Pferden. Sie liefern außerdem Heu für große Herden.
   Gespeichert in S.gross [{ i Nummer, n Name, ha Fläche, t Teile, g Gras je Teil, o offen je Teil }], getrennt von den Hausweiden in S.land. Ohne Grafik. */
if (typeof require !== 'undefined' && typeof Game === 'undefined') globalThis.Game = require('./game.js');
(G => {
  D.gross = { preis: 1150, plus: .07, heu: 2, stufen: [2, 5, 10], mehr: [1, 5], teile: 6, namen: ['Südweide', 'Lindenweide', 'Lerchenfeld', 'Eichenkoppel', 'Mühlwiese', 'Hasenschlag', 'Sonnenhang', 'Birkenweide', 'Storchenwiese', 'Brombeerkoppel', 'Kranichfeld', 'Rosenwiese', 'Königskoppel', 'Schwalbenweide', 'Kastanienweide', 'Rehwiese', 'Mohnfeld', 'Holunderkoppel', 'Sternwiese', 'Weites Feld'] };
  const rd = (v, n) => Math.round(v / n) * n, L = () => G.s.gross || [], neu = () => G.s.gross ||= [], key = (w, j) => `G${w.i}.${j}`, voll = a => a.reduce((x, y) => x + y, 0) / a.length;
  const teil = k => { const m = /^G(\d+)\.(\d+)$/.exec(k || ''), w = m && L().find(w => w.i === +m[1]); return w && +m[2] < w.t ? [w, +m[2]] : null; }, alle = f => L().flatMap(w => Array.from({ length: w.t }, (_, j) => j).filter(j => !f || f(w, j)).map(j => key(w, j)));
  G.gross = L; G.grossTeil = teil; G.grossHa = () => L().reduce((a, w) => a + w.ha, 0);

  // ---------- Lageplan: Nur gezeichnet wird verkleinert, 125 Quadrate sind ein Hektar. Die Weiden liegen nebeneinander am Feldweg, abwechselnd rechts und links der ersten ----------
  const Z0 = 25; let sig = '', LA = {};
  G.grossLage = () => { const s = L().map(w => [w.i, w.ha, w.t]).join(); if (s === sig) return LA; sig = s; LA = {}; let li = 0, re = 0; L().forEach((w, n) => { const U = w.ha * 125, l = Math.max(9, Math.min(38, Math.sqrt(U) * .95)), b = U / l, x0 = n === 0 ? 4 - b / 2 : n % 2 ? re + 3 : li - 3 - b; if (n === 0) { li = x0; re = x0 + b; } else if (n % 2) re = x0 + b; else li = x0; for (let j = 0; j < w.t; j++) LA[key(w, j)] = [x0 + b * j / w.t, x0 + b * (j + 1) / w.t, Z0, Z0 + l]; }); return LA; };
  const flur = G.flur, ha = G.ha, eigen = G.eigen, offen = G.offen, gras = G.gras, setGras = G.setGras;
  G.flur = k => { const q = teil(k); return q ? { n: q[0].t > 1 ? `${q[0].n} ${q[1] + 1}` : q[0].n, r: G.grossLage()[k], nb: [] } : flur(k); }; G.ha = k => { const q = teil(k); return q ? q[0].ha / q[0].t : ha(k); };
  G.eigen = () => [...eigen(), ...alle()]; G.offen = () => [...offen(), ...alle((w, j) => w.o[j])]; G.gras = k => { const q = teil(k); return q ? q[0].g[q[1]] : gras(k); }; G.setGras = (k, v) => { const q = teil(k); if (q) q[0].g[q[1]] = v; else setGras(k, v); };
  // Alles auf einen Blick für Karte und 3D: Lage, Nachbarn, Gras, offen
  G.lage = () => { const R = {}, O = new Set(G.offen()); for (const k of G.eigen()) { const f = G.flur(k); R[k] = { r: f.r, nb: f.nb, g: G.gras(k), o: O.has(k), gross: !!teil(k) }; } return R; };

  // ---------- Kaufen, vergrößern, teilen, verkaufen ----------
  const summe = (n, a) => { let s = 0; for (let i = 0; i < a; i++) s += D.gross.preis * Math.pow(1 + D.gross.plus, n + i); return s; };
  G.grossPreis = a => rd(summe(G.grossHa(), a), 10);
  G.grossKauf = a => { const c = G.grossPreis(a), S = G.s; if (S.money < c) return 'Dafür reichen deine Taler nicht.'; const N = neu(), i = N.reduce((m, w) => Math.max(m, w.i), 0) + 1, frei = D.gross.namen.filter(n => !N.some(w => w.n === n)), w = { i, n: frei[0] || `Weide ${i}`, ha: a, t: 1, g: [80], o: [1] }; G.pay(c, 'Land'); N.push(w); G.log(`${w.n} gekauft, ${a} Hektar.`); return { ok: true, w, c, k: key(w, 0) }; };
  G.grossMehr = (i, a) => { const w = L().find(w => w.i === i), c = G.grossPreis(a); if (!w) return 'Diese Weide gibt es nicht.'; if (G.s.money < c) return 'Dafür reichen deine Taler nicht.'; G.pay(c, 'Land'); w.g = w.g.map(g => Math.round((g * w.ha + 80 * a) / (w.ha + a))); w.ha += a; G.log(`${w.n} um ${a} Hektar vergrößert.`); return { ok: true, w, c }; };
  G.zaunPreis = w => rd(60 + 22 * Math.sqrt(w.ha * 100) / 10 * 4, 10); G.teileMax = w => Math.min(D.gross.teile, Math.floor(w.ha));
  G.grossTeilen = (i, t) => { const w = L().find(w => w.i === i), S = G.s; if (!w || t === w.t) return 'Hier ändert sich nichts.'; if (t < 1 || t > G.teileMax(w)) return 'Jeder Teil braucht mindestens einen Hektar.'; const c = t > w.t ? G.zaunPreis(w) * (t - w.t) : 0; if (S.money < c) return 'Für den Zaun reichen deine Taler nicht.'; if (c) G.pay(c, 'Weidepflege'); const g = Math.round(voll(w.g)), o = w.o.some(Boolean) ? 1 : 0, alt = w.t; for (const h of S.horses) { const q = teil(h.field); if (q && q[0] === w) h.field = key(w, Math.min(t - 1, Math.floor(q[1] * t / alt))); } w.t = t; w.g = Array(t).fill(g); w.o = Array(t).fill(o); return { ok: true, w, c }; };
  G.grossRuhe = k => { const q = teil(k); if (!q) return G.restLand(k); q[0].o[q[1]] = q[0].o[q[1]] ? 0 : 1; return { rest: !q[0].o[q[1]] }; };
  G.grossZurueck = i => { const w = L().find(w => w.i === i); return w ? rd(summe(G.grossHa() - w.ha, w.ha) * .6, 10) : 0; };
  G.grossVerkauf = i => { const w = L().find(w => w.i === i); if (!w) return 'Diese Weide gibt es nicht.'; const v = G.grossZurueck(i); for (const h of G.s.horses) if (teil(h.field)?.[0] === w) delete h.field; G.s.gross = L().filter(x => x !== w); G.pay(-v, 'Land'); G.log(`${w.n} verkauft.`); return { ok: true, v }; };
  G.grossName = (i, n) => { const w = L().find(w => w.i === i), t = (n || '').trim().slice(0, 24); if (w && t) w.n = t; return !!(w && t); };

  // Ganze Gruppen auf einmal auf eine Weide stellen. Fohlen bleiben bei der Mutter
  D.gruppen = { stuten: ['Alle Stuten', h => h.sex === 's' && G.age(h) >= G.YOUNG], hengste: ['Alle Hengste', h => h.sex === 'h' && G.age(h) >= G.YOUNG], jung: ['Jungpferde und Fohlen', h => G.age(h) < G.YOUNG * 2 && !(G.age(h) < 6 && h.dam && G.s.horses.some(m => m.id === h.dam))], ponys: ['Alle Ponys', h => G.isPony(h) && G.age(h) >= G.YOUNG], alt: ['Die Alten', h => G.age(h) >= 72], alle: ['Alle Pferde', () => true], frei: ['Wer noch keine Weide hat', h => !h.field] };
  G.gruppe = (k, art) => { const H = G.s.horses.filter(h => !h.away && D.gruppen[art]?.[1](h)); for (const h of H) G.setField(h, k); return H.length; };

  // Heu von eigenem Land: Auf je einen Hektar kommen zwei Pferde, für die kein Heu zugekauft werden muss
  const heu = G.eigenHeu; G.eigenHeu = () => heu() + G.grossHa() * D.gross.heu;
  const upkeep = G.upkeep; G.upkeep = () => upkeep() + Math.round(G.grossHa() * 14);
  /* Zustand einer Weide auf einen Blick: s 0 bestens, 1 etwas knapp, 2 braucht Hilfe, 3 dringend; t die Gründe, wichtigster zuerst. Maßstab sind dieselben Grenzen wie in den Texten (grassT, Pferde je Hektar) */
  G.weideStand = (k, F = G.fields()) => { const g = G.gras(k), f = F.find(f => f.K.includes(k)), offen = G.offen().includes(k), L = [[g >= 60 ? 0 : g >= 45 ? 1 : g >= 28 ? 2 : 3, g >= 45 ? 'Gras wird knapp' : g >= 28 ? 'kurz gefressen' : 'kahl gefressen']]; if (f) { L.push([f.d > 6 ? 3 : f.d > 4.2 ? 2 : f.d > 3.5 ? 1 : 0, f.d > 4.2 ? 'zu viele Pferde' : 'dicht belegt']); if (f.st > 1 && f.H.some(h => h.sex === 's')) L.push([2, 'mehrere Hengste mit Stuten']); } const B = L.filter(x => x[0]).sort((a, b) => b[0] - a[0]); return { s: B[0]?.[0] || 0, t: B.map(x => x[1]), offen, n: f ? f.H.length : 0 }; };
})(Game);
if (typeof module !== 'undefined') module.exports = Game;
