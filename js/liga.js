/* Jahreswertung: Dein Gestüt und die Nachbarn sammeln übers Jahr Punkte bei Turnieren, Körungen und in der Zucht. Hängt sich an die Spielregeln an, ohne Grafik. */
if (typeof require !== 'undefined' && typeof Game === 'undefined') globalThis.Game = require('./game.js');
(G => {
  // Was die Nachbarn in einem Jahr ohne dich ungefähr schaffen; manche Jahre laufen besser, manche schlechter
  const KRAFT = { rudi: 22, sigrun: 42, ottilie: 62, moira: 84, jack: 108, samira: 134, hinnerk: 162, leopold: 195 }, rnd = (a, b) => a + Math.random() * (b - a);
  const neu = () => ({ y: G.year(), me: 0, p: Object.fromEntries(D.npc.map(n => [n.id, 0])), f: Object.fromEntries(D.npc.map(n => [n.id, +rnd(.8, 1.22).toFixed(2)])) });
  G.liga = () => { const S = G.s; if (!S.liga?.p) S.liga = neu(); S.cups ??= []; return S.liga; };
  G.ligaPts = (place, t) => place <= 3 ? Math.round([10, 6, 4][place - 1] * (1 + t * .75)) : 0;
  G.ligaTable = () => { const L = G.liga(); return [{ me: 1, n: G.s.hof, p: L.me }, ...D.npc.map(n => ({ id: n.id, n: n.hof, w: n.name, p: Math.round(L.p[n.id] || 0) }))].sort((a, b) => b.p - a.p || !!b.me - !!a.me); };
  const mine = n => { G.liga().me += n; return n; };
  G.ligaPrize = r => ({ 1: [1500, 15], 2: [800, 8], 3: [400, 5] })[r] || [0, 0];
  const an = () => typeof Neu === 'undefined' || Neu.on('liga');
  const result = G.result; G.result = X => { const o = result(X); if (!an()) return o; const L = G.liga(); if (!o?.field) return o; o.field.slice(0, 3).forEach((f, i) => { const p = G.ligaPts(i + 1, X.t); if (f.me) { if (!o.out) o.liga = mine(p); } else if (f.npc in L.p) L.p[f.npc] += p * .25; }); return o; };
  const koer = G.koer; G.koer = h => { const x = koer(h); if (an() && x && typeof x !== 'string') x.liga = mine([0, 8, 16][x.r] || 0); return x; };
  const next = G.next; G.next = () => { if (!an()) return next(); const L = G.liga(), y0 = G.year(); for (const n of D.npc) L.p[n.id] += KRAFT[n.id] / 4 * (L.f?.[n.id] || 1) * rnd(.7, 1.3) * Math.min(1.25, 1 + y0 * .01); const ev = next(); mine(ev.filter(e => e.k === 'foal').length * 3);
    if (G.year() !== y0) { const T = G.ligaTable(), r = T.findIndex(x => x.me) + 1, [geld, rep] = G.ligaPrize(r), S = G.s; if (geld) G.pay(-geld, 'Preisgeld'); S.rep += rep; if (L.me > 0) { S.cups.unshift({ y: y0, r, p: L.me, w: T[0].me ? '' : T[0].n }); S.cups.length = Math.min(S.cups.length, 30); G.log(`Jahreswertung im Jahr ${y0}: Platz ${r} von ${T.length}.`); ev.push({ k: 'liga', y: y0, r, geld, rep, T: T.slice(0, 5).map(x => ({ ...x })), p: L.me, t: `Jahreswertung: Platz ${r} von ${T.length} Gestüten.` }); } S.liga = neu(); } return ev; };
})(Game);
if (typeof module !== 'undefined') module.exports = Game;
