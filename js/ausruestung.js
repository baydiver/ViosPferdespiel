/* Ausrüstung je Pferd: kaufen, sammeln, an- und ablegen. Was ein Pferd besitzt, steht in h.eq, was es davon trägt, in h.an { Platz: Stück oder 0 }.
   Fehlt ein Platz in h.an, sucht das Spiel für jede Disziplin das passende Stück aus. Nur Angelegtes wirkt. Schabracken sind eine Farbsammlung:
   h.eq.schab { c: getragene Farbe, F: alle Farben }. Verlässt ein Pferd den Hof, wandert alles in die Sattelkammer (S.tack). Ohne Grafik. */
if (typeof require !== 'undefined' && typeof Game === 'undefined') globalThis.Game = require('./game.js');
(G => {
  const rd = (v, s = 5) => Math.round(v / s) * s, cl = (v, a, b) => Math.max(a, Math.min(b, v)), GP = [.75, .85, 1, 1.25], T = D.gear, platz = k => T[k].p || k;
  G.PLATZ = { sattel: 'Sattel', zaum: 'Zaum', bein: 'Beine' }; // hier gibt es mehrere Stücke zur Wahl
  G.gsize = h => { const c = G.cm(h), b = (h.q.bulk[0] + h.q.bulk[1]) / 2; return c <= 127 ? 0 : c <= 148 ? 1 : b >= .72 ? 3 : 2; }; G.gsizeN = ['Shetty', 'Pony', 'Warmblut', 'Kaltblut'];
  G.gearCost = (h, k) => rd(T[k].c * (T[k].sz ? GP[G.gsize(h)] : 1));
  G.spare = (h, k, col) => G.s.tack.findIndex(t => t.k === k && (t.s === G.gsize(h) || !T[k].sz) && (k !== 'schab' || t.c === col));
  const hatFarbe = (h, k, col) => k === 'schab' ? !!h.eq?.schab?.F.includes(col) : !!h.eq?.[k]; G.gearHat = hatFarbe;
  G.gearCheck = (h, k, col) => h.guest ? 'Leihpferde bringen ihre Ausrüstung mit.' : hatFarbe(h, k, col) ? 'Hat es schon.' : T[k].g === 0 && G.isHand(h) ? 'Geritten und gefahren wird erst ab drei Jahren.' : G.spare(h, k, col) < 0 && G.s.money < G.gearCost(h, k) ? 'Dafür reichen deine Taler nicht.' : '';
  // Farbnummern eines Stücks: Stoff, Leder
  G.gearC = (h, k) => { const it = h.eq?.[k], B = T[k]; return [(it?.c ?? B.c0 ?? 0) % D.gearCol.length, (it?.l ?? B.l0 ?? 0) % D.gearLed.length]; };
  G.buyGear = (h, k, col = T[k].c0 || 0, led = T[k].l0 || 0) => { const e = G.gearCheck(h, k, col); if (e) return e; const S = G.s, i = G.spare(h, k, col), B = T[k], old = h.eq?.[k]; if (i >= 0) S.tack.splice(i, 1); else G.pay(G.gearCost(h, k), 'Ausrüstung');
    if (k === 'schab' && old) { old.F.push(col); old.c = col; } else { const it = { c: col, l: led }; if (k === 'schab') it.F = [col]; if (B.g === 0 && B.sz && G.age(h) < G.GROWN) it.y = 1; (h.eq ||= {})[k] = it; }
    // Neues wird gleich angelegt; wer selbst einen Sattel gewählt hat, behält ihn
    if (h.an && !B.p) delete h.an[k]; if (B.trust) h.trust = cl(h.trust + B.trust, 0, 100); return { ok: true, spare: i >= 0 }; };
  G.gearCol = (h, k, c, l) => { const it = h.eq?.[k]; if (!it) return; if (c !== undefined && (k !== 'schab' || it.F.includes(c))) it.c = c; if (l !== undefined) it.l = l; };
  G.fitCost = 60; G.refit = (h, k) => { const it = h.eq?.[k]; if (!it?.bad) return 'Der Sattel passt.'; if (G.s.money < G.fitCost) return 'Dafür reichen deine Taler nicht.'; G.pay(G.fitCost, 'Ausrüstung'); delete it.bad; return { ok: true }; };
  G.sellTack = i => { const S = G.s, t = S.tack[i]; if (!t) return 'Das ist nicht mehr da.'; const v = rd(T[t.k].c * (T[t.k].sz ? GP[t.s] : 1) * .4); S.tack.splice(i, 1); G.pay(-v, 'Ausrüstung'); return { ok: true, v }; };

  // Eine Dressurkandare nützt erst einem Pferd, das Klasse L geht
  const abL = D.classes.find(c => c[1] === 'L')[0], plus = (h, k, d) => k === 'kandare' && G.edu(h, 'dressur') < abL ? 0 : T[k].d?.[d] || 0; G.gearReif = (h, k) => k !== 'kandare' || G.edu(h, 'dressur') >= abL;
  const da = (h, k) => h.eq?.[k] && !h.eq[k].bad;
  const VOR = ['dress', 'spring', 'viel', 'wander', 'renn', 'trense', 'gebisslos', 'kandare', 'gama', 'band']; // bei Gleichstand
  // Was liegt an diesem Platz an? Eigene Wahl zuerst, sonst das beste Stück für die Disziplin
  G.wahl = (h, p, d) => { const w = h.an?.[p]; if (w === 0) return 0; const L = Object.keys(h.eq || {}).filter(k => T[k] && platz(k) === p && da(h, k)); if (w && L.includes(w)) return w; return L.sort((a, b) => plus(h, b, d) - plus(h, a, d) || VOR.indexOf(a) - VOR.indexOf(b))[0] || 0; };
  G.has = (h, k) => da(h, k) && (T[k].p ? G.wahl(h, T[k].p) === k : h.an?.[k] !== 0) ? 1 : 0;
  G.anlegen = (h, p, k) => { const A = h.an ||= {}; if (k === undefined) delete A[p]; else A[p] = k; if (!Object.keys(A).length) delete h.an; };
  G.allesAn = (h, an) => { if (an) { delete h.an; return; } const A = h.an = {}; for (const k in h.eq || {}) if (T[k]) A[platz(k)] = 0; };
  const angelegt = (h, d) => Object.keys(h.eq || {}).filter(k => T[k] && (T[k].p ? G.wahl(h, T[k].p, d) === k : da(h, k) && h.an?.[k] !== 0));
  G.gearB = (h, d) => { let v = 0; for (const k of angelegt(h, d)) v += plus(h, k, d); if (d === 'fahren' && G.s.out.mara) v += 3; if (G.s.wx && G.wx().wet === -1 && G.has(h, 'schuh') && !['schau', 'fohlen'].includes(d)) v += 1; return v; };
  G.gearTr = (h, k) => { const S = G.s; let m = 1; const d = D.disc[k] ? k : { gang: 'dressur', spr: 'springen', tempo: 'rennen', ausd: 'distanz', zug: 'fahren' }[k]; let b = 0; for (const q of angelegt(h, d)) if (T[q].tr && T[q].d[d]) b = Math.max(b, T[q].tr); m += b; if (S.out.longe && G.age(h) < G.GROWN) m += .10; if (S.out.cava && ['springen', 'spr', 'gang', 'dressur'].includes(k)) m += .06; return m; };
  // Welche Decke ein Pferd gerade auf der Weide trägt
  G.rug = h => { const s = G.s.turn % 4, v = G.wx().v || {}, k = h.away || h.guest ? 0 : G.has(h, 'winter') && (s === 3 || G.wx().k === 'frost') ? 'winter' : G.has(h, 'regen') && v.rain > .3 ? 'regen' : G.has(h, 'fliegen') && s === 1 && !v.rain ? 'fliegen' : 0; return k ? { k, c: D.gearCol[G.gearC(h, k)[0]][1] } : 0; };
  /* Aussehen für die 3D-Ansicht. d = Disziplin; ohne d die Anprobe, dann erscheint nur, was dem Pferd gehört. Unterwegs hilft der Stall mit
     einfachem Sattel und Zaum aus, wenn etwas fehlt. */
  G.kleid = (h, d, probe = {}) => { const C = k => D.gearCol[probe[k] ?? G.gearC(h, k)[0]][1], L = k => D.gearLed[G.gearC(h, k)[1]][1], A = h.an || {}, leih = !!d, s = G.wahl(h, 'sattel', d), z = G.wahl(h, 'zaum', d), b = G.wahl(h, 'bein', d), an = k => G.has(h, k);
    return { sattel: s || (leih && A.sattel !== 0 ? 'leih' : 0), led: s ? L(s) : '#5a3626', pad: probe.schab !== undefined || an('schab') ? C('schab') : leih && A.schab !== 0 && A.sattel !== 0 ? '#e9dfc9' : 0, fell: an('pad'), jacke: an('schab') ? C('schab') : '#2c3f63', zaum: ['schau', 'fohlen'].includes(d) && an('schau') ? 0 : z || (leih ? 'leih' : 0), bri: z ? L(z) : 0, ges: h.eq?.geschirr ? L('geschirr') : 0, bein: b ? [b === 'band' ? 2 : 1, C(b)] : 0, huf: an('schuh'), haube: an('haube') ? C('haube') : 0, brust: an('vorder') ? L('vorder') : 0, hal: ['schau', 'fohlen'].includes(d) && an('schau') ? L('schau') : an('halfter') ? C('halfter') : an('schau') ? L('schau') : 0 }; };
  // Namen dessen, was gerade angelegt ist
  G.traegt = h => angelegt(h).filter(k => k !== 'geschirr' && T[k].g !== 2);

  // Alte Spielstände: Die Farbe der Schabracke gehörte früher zum Sattel. Sie wird zu einem eigenen Stück
  const load = G.load; G.load = (...a) => { const r = load(...a); for (const h of G.s.horses) { if (!h.eq || h.eq.schab) continue; const F = [...new Set(['dress', 'spring', 'viel', 'wander', 'renn'].filter(k => h.eq[k]).map(k => h.eq[k].c || 0))]; if (F.length) h.eq.schab = { c: F[0], l: 0, F }; } return r; };
})(Game);
if (typeof module !== 'undefined') module.exports = Game;
