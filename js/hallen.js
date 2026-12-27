/* Spezialhallen: Reithallen mit eigener Ausrichtung, jede weitere kostet mehr und braucht Bauland. Gespeichert in S.hallen, hängt sich an die Spielregeln an. Ohne Grafik. */
if (typeof require !== 'undefined' && typeof Game === 'undefined') globalThis.Game = require('./game.js');
(G => {
  // k = was hier besser trainiert wird, d = Turnierdisziplin mit Punkten, need = Voraussetzung, x = Besonderheit je Stufe
  D.hallen = {
    dressur: { n: 'Dressurhalle', t: 'Viereck mit Buchstaben, große Spiegel und weicher Sand.', k: ['dressur', 'gang', 'ext'], d: ['dressur', 'schau', 'toelt'], need: [['halle', 1], ['platz', 2]], x: '' },
    spring: { n: 'Springhalle', t: 'Federnder Boden und ein Parcours, der jede Woche umgebaut wird.', k: ['springen', 'spr'], d: ['springen'], need: [['halle', 1], ['parcours', 1]], x: '' },
    fahr: { n: 'Fahrhalle', t: 'Breites Tor, Kegel und viel Platz zum Wenden.', k: ['fahren', 'zug'], d: ['fahren'], need: [['halle', 1], ['platz', 2]], x: l => `Kutschfahrten bringen ${l * 10} % mehr` },
    lauf: { n: 'Laufhalle', t: 'Lange Gerade mit Zeitmessung und Laufband.', k: ['tempo', 'ausd'], d: ['rennen', 'distanz', 'pass'], need: [['halle', 1], ['bahn', 1]], x: l => `Erholung +${l * 3} je Jahreszeit für alle Pferde` },
    jung: { n: 'Jungpferdehalle', t: 'Ruhe, runde Ecken und viel Spielzeug zum Kennenlernen.', k: ['nerv'], d: ['fohlen'], need: [['halle', 1], ['fohlen', 1]], x: l => `Bodenarbeit unter drei Jahren +${l * 25} %, Vertrauen +${l} je Einheit` }
  };
  const COST = [5200, 12500], cl = (v, a, b) => Math.max(a, Math.min(b, v)); const MEHR = [1, 1.4, 1.9, 2.6, 3.5], preis = (l, i) => COST[l] === undefined ? undefined : Math.round(COST[l] * MEHR[Math.min(4, Math.max(0, i))] / 100) * 100;
  G.hallen = () => G.s.hallen ||= []; G.hallLv = k => G.hallen().find(h => h.k === k)?.l || 0; G.hallCost = k => { const i = G.hallen().findIndex(h => h.k === k); return preis(G.hallLv(k), i < 0 ? G.hallen().length : i); };
  G.hallEff = (k, l) => { const H = D.hallen[k]; return [`Training +${l * 20} %`, k === 'jung' ? '' : `Turnier +${l} ${l === 1 ? 'Punkt' : 'Punkte'}`, H.x ? H.x(l) : ''].filter(Boolean).join(', '); };
  G.hallMissing = k => D.hallen[k].need.filter(([b, n]) => G.s.build[b] < n);
  G.hallCheck = k => { const c = G.hallCost(k), m = G.hallMissing(k); return c === undefined ? 'Schon voll ausgebaut.' : m.length ? `Braucht zuerst: ${m.map(([b, n]) => D.build[b].name + (n > 1 ? ` Stufe ${n}` : '')).join(' und ')}.` : G.s.money < c ? 'Dafür reichen deine Taler nicht.' : ''; };
  G.hallBuild = k => { const e = G.hallCheck(k); if (e) return e; const H = G.hallen(), h = H.find(h => h.k === k); G.pay(G.hallCost(k), 'Ausbau'); if (h) h.l++; else H.push({ k, l: 1 }); G.log(`${D.hallen[k].n} ${h ? 'ausgebaut' : 'gebaut'}.`); return { ok: true, i: H.findIndex(h => h.k === k) }; };
  G.hallBack = k => Math.round(preis(G.hallLv(k) - 1, G.hallen().findIndex(h => h.k === k)) * .4 / 10) * 10; G.hallDown = k => { const H = G.hallen(), h = H.find(h => h.k === k); if (!h) return 'Hier steht nichts.'; G.pay(-G.hallBack(k), 'Rückbau'); if (--h.l < 1) H.splice(H.indexOf(h), 1); return { ok: true }; };
  // Welche Halle zu einem Training passt; sonst bei schlechtem Wetter und im Winter die normale Reithalle
  G.hallFor = (h, k) => { const hand = G.isHand(h) && G.hallLv('jung'), b = hand ? 'jung' : Object.keys(D.hallen).find(q => q !== 'jung' && G.hallLv(q) && D.hallen[q].k.includes(k)) || (k === 'nerv' && G.hallLv('jung') ? 'jung' : ''); if (b) return { k: b, l: G.hallLv(b) }; const v = G.wx().v || {}; return G.on('halle') && (G.s.turn % 4 === 3 || v.rain > .3 || v.snow > .3) ? { k: 'reit', l: G.on('halle') } : null; };
  const eff = G.eff; G.eff = (h, k) => { const o = eff(h, k); for (const { k: b, l } of G.hallen()) { const hit = b === 'jung' ? G.isHand(h) || k === 'nerv' : D.hallen[b].k.includes(k); if (!hit) continue; const m = b === 'jung' && G.isHand(h) ? .25 * l : .20 * l; o.e *= 1 + m; o.L.push([D.hallen[b].n, Math.round(m * 100)]); } return o; };
  const gearB = G.gearB; G.gearB = (h, d) => gearB(h, d) + G.hallen().reduce((a, x) => a + (D.hallen[x.k].d.includes(d) ? x.l : 0), 0);
  const train = G.train; G.train = (h, k, q) => { const o = train(h, k, q), l = G.isHand(h) ? G.hallLv('jung') : 0; if (l) h.trust = cl(h.trust + l, 0, 100); return o; };
  const rides = G.rides; G.rides = () => { const R = rides(), l = G.hallLv('fahr'); if (l) for (const [, t] of R) if (t.pay) t.pay = Math.round(t.pay * (1 + .1 * l) / 5) * 5; return R; };
  const upkeep = G.upkeep; G.upkeep = () => upkeep() + G.hallen().reduce((a, h) => a + h.l * 55, 0);
  const next = G.next; G.next = () => { const ev = next(), l = G.hallLv('lauf'); if (l) for (const h of G.s.horses) h.fat = Math.max(0, G.fat(h) - 3 * l); return ev; };
})(Game);
if (typeof module !== 'undefined') module.exports = Game;
